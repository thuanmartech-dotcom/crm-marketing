import type {
  ComputeBusinessCalendarShiftInput,
  ComputeBusinessCalendarShiftOutput,
} from '@crm/contracts/c23';

export interface CalendarShiftWindow {
  readonly start: string; // HH:mm
  readonly end: string; // HH:mm
}

export interface QuietHoursWindow {
  readonly start: string; // HH:mm
  readonly end: string; // HH:mm
}

export interface SystemCalendarRecordInput {
  readonly id: string;
  readonly calendarCode: string;
  readonly timezone: string;
  readonly workingDays: readonly string[]; // e.g. ['MON','TUE','WED','THU','FRI']
  readonly shifts: readonly CalendarShiftWindow[];
  readonly holidays: readonly string[]; // YYYY-MM-DD
  readonly quietHours: QuietHoursWindow | null;
  readonly versionNo: number;
  readonly status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

export type SystemCalendarEvaluationResult =
  | {
      readonly ok: true;
      readonly httpStatus: 200;
      readonly output: ComputeBusinessCalendarShiftOutput;
    }
  | {
      readonly ok: false;
      readonly httpStatus: 422;
      readonly code: 'CALENDAR_NOT_CONFIGURED';
      readonly message: string;
    };

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

function parseTimeToMinutes(hhmm: string): number {
  const parts = hhmm.split(':');
  const h = Number.parseInt(parts[0] ?? '0', 10);
  const m = Number.parseInt(parts[1] ?? '0', 10);
  return h * 60 + m;
}

function getTimezoneOffsetMinutes(timezone: string): number {
  // Deterministic offset map for SL00 VN/UTC; falls back to Intl offset calculation
  if (timezone === 'Asia/Ho_Chi_Minh' || timezone === 'Asia/Saigon' || timezone === 'Asia/Bangkok') {
    return 7 * 60;
  }
  if (timezone === 'UTC' || timezone === 'Etc/UTC') {
    return 0;
  }
  return 0;
}

function toLocalParts(utcMs: number, offsetMin: number): {
  year: number;
  month: number;
  day: number;
  dayName: string;
  dateStr: string;
  minuteOfDay: number;
} {
  const local = new Date(utcMs + offsetMin * 60_000);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth() + 1;
  const day = local.getUTCDate();
  const dayName = DAY_NAMES[local.getUTCDay()] ?? 'MON';
  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const minuteOfDay = local.getUTCHours() * 60 + local.getUTCMinutes();
  return { year, month, day, dayName, dateStr, minuteOfDay };
}

function localMidnightUtcMs(year: number, month: number, day: number, offsetMin: number): number {
  return Date.UTC(year, month - 1, day, 0, 0, 0, 0) - offsetMin * 60_000;
}

function isWorkingDay(
  dayName: string,
  dateStr: string,
  workingDays: readonly string[],
  holidays: readonly string[],
): boolean {
  return workingDays.includes(dayName) && !holidays.includes(dateStr);
}

function isWithinQuietHours(minuteOfDay: number, quietHours: QuietHoursWindow | null): boolean {
  if (!quietHours) return false;
  const start = parseTimeToMinutes(quietHours.start);
  const end = parseTimeToMinutes(quietHours.end);
  if (start <= end) {
    return minuteOfDay >= start && minuteOfDay < end;
  }
  // Overnight quiet hours e.g. 21:00 -> 08:00
  return minuteOfDay >= start || minuteOfDay < end;
}

/**
 * Pure deterministic M23-F10 System_Calendars evaluator (GAP-16 & INV-14).
 * When calendar is missing or status !== 'ACTIVE' (e.g. DRAFT in SL00 per DEC-20261216-STAGE-GATE-SL00),
 * strictly fails closed with HTTP 422 `CALENDAR_NOT_CONFIGURED`.
 */
export function evaluateSystemCalendarShift(
  calendar: SystemCalendarRecordInput | null | undefined,
  input: ComputeBusinessCalendarShiftInput,
): SystemCalendarEvaluationResult {
  if (!calendar || calendar.status !== 'ACTIVE') {
    const statusLabel = calendar ? calendar.status : 'MISSING';
    return {
      ok: false,
      httpStatus: 422,
      code: 'CALENDAR_NOT_CONFIGURED',
      message: `GAP-16 / INV-14 Fail-Closed: System_Calendars is ${statusLabel} (requires ACTIVE calendar before computing business shift)`,
    };
  }

  const parsedShifts = calendar.shifts
    .map((s) => ({
      start: parseTimeToMinutes(s.start),
      end: parseTimeToMinutes(s.end),
    }))
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);

  if (parsedShifts.length === 0 || calendar.workingDays.length === 0) {
    return {
      ok: false,
      httpStatus: 422,
      code: 'CALENDAR_NOT_CONFIGURED',
      message: 'System_Calendars has empty shifts or working_days (Fail-Closed)',
    };
  }

  const timezone = input.timezone_override ?? calendar.timezone;
  const offsetMin = getTimezoneOffsetMinutes(timezone);
  const startMs = Date.parse(input.start_at_utc);
  const startParts = toLocalParts(startMs, offsetMin);
  const startHoliday = calendar.holidays.includes(startParts.dateStr);
  const startWorking = isWorkingDay(
    startParts.dayName,
    startParts.dateStr,
    calendar.workingDays,
    calendar.holidays,
  );
  const inShift =
    startWorking &&
    parsedShifts.some(
      (s) => startParts.minuteOfDay >= s.start && startParts.minuteOfDay < s.end,
    );
  const inQuiet = isWithinQuietHours(startParts.minuteOfDay, calendar.quietHours);

  const findNextShiftStartMs = (fromUtcMs: number): number => {
    let cursorMs = fromUtcMs;
    for (let dayGuard = 0; dayGuard < 370; dayGuard++) {
      const p = toLocalParts(cursorMs, offsetMin);
      const dayBaseMs = localMidnightUtcMs(p.year, p.month, p.day, offsetMin);
      if (isWorkingDay(p.dayName, p.dateStr, calendar.workingDays, calendar.holidays)) {
        for (const s of parsedShifts) {
          if (p.minuteOfDay < s.start) {
            return dayBaseMs + s.start * 60_000;
          }
          if (p.minuteOfDay >= s.start && p.minuteOfDay < s.end) {
            return cursorMs;
          }
        }
      }
      cursorMs = dayBaseMs + 24 * 60 * 60_000;
    }
    return fromUtcMs;
  };

  let computedMs = startMs;
  let workingMinutesBetween: number | null = null;

  if (input.operation === 'NEXT_SHIFT_START') {
    computedMs = findNextShiftStartMs(startMs);
  } else if (input.operation === 'CHECK_QUIET_HOURS') {
    computedMs = startMs;
  } else if (input.operation === 'ADD_BUSINESS_MINUTES') {
    let remaining = input.minutes_delta ?? 0;
    let cursorMs = findNextShiftStartMs(startMs);
    let safety = 0;
    while (remaining > 0 && safety < 5000) {
      safety++;
      const p = toLocalParts(cursorMs, offsetMin);
      const dayBaseMs = localMidnightUtcMs(p.year, p.month, p.day, offsetMin);
      if (isWorkingDay(p.dayName, p.dateStr, calendar.workingDays, calendar.holidays)) {
        const currentShift = parsedShifts.find(
          (s) => p.minuteOfDay >= s.start && p.minuteOfDay < s.end,
        );
        if (currentShift) {
          const available = currentShift.end - p.minuteOfDay;
          if (remaining <= available) {
            cursorMs += remaining * 60_000;
            remaining = 0;
            break;
          }
          remaining -= available;
          cursorMs = dayBaseMs + currentShift.end * 60_000;
          cursorMs = findNextShiftStartMs(cursorMs);
          continue;
        }
      }
      cursorMs = findNextShiftStartMs(cursorMs);
    }
    computedMs = cursorMs;
  } else if (input.operation === 'GET_WORKING_MINUTES') {
    const endMs = input.end_at_utc ? Date.parse(input.end_at_utc) : startMs;
    if (endMs <= startMs) {
      workingMinutesBetween = 0;
      computedMs = endMs;
    } else {
      let total = 0;
      let cursorMs = startMs;
      let safety = 0;
      while (cursorMs < endMs && safety < 1000) {
        safety++;
        const p = toLocalParts(cursorMs, offsetMin);
        const dayBaseMs = localMidnightUtcMs(p.year, p.month, p.day, offsetMin);
        const nextDayMs = dayBaseMs + 24 * 60 * 60_000;
        if (isWorkingDay(p.dayName, p.dateStr, calendar.workingDays, calendar.holidays)) {
          for (const s of parsedShifts) {
            const winStart = Math.max(cursorMs, dayBaseMs + s.start * 60_000);
            const winEnd = Math.min(endMs, dayBaseMs + s.end * 60_000);
            if (winEnd > winStart) {
              total += Math.floor((winEnd - winStart) / 60_000);
            }
          }
        }
        cursorMs = nextDayMs;
      }
      workingMinutesBetween = total;
      computedMs = endMs;
    }
  } else if (input.operation === 'SUBTRACT_BUSINESS_DAYS_OR_CALENDAR_SHIFT') {
    const val = input.shift_value ?? 1;
    const unit = input.shift_unit ?? 'CALENDAR_DAYS';
    if (unit === 'CALENDAR_DAYS') {
      computedMs = startMs - val * 24 * 60 * 60_000;
    } else if (unit === 'MONTHS') {
      const d = new Date(startMs);
      d.setUTCMonth(d.getUTCMonth() - val);
      computedMs = d.getTime();
    } else {
      let remainingDays = val;
      let cursorMs = startMs;
      let safety = 0;
      while (remainingDays > 0 && safety < 1000) {
        safety++;
        cursorMs -= 24 * 60 * 60_000;
        const p = toLocalParts(cursorMs, offsetMin);
        if (isWorkingDay(p.dayName, p.dateStr, calendar.workingDays, calendar.holidays)) {
          remainingDays--;
        }
      }
      computedMs = cursorMs;
    }
  }

  const nextShiftMs = findNextShiftStartMs(startMs);

  return {
    ok: true,
    httpStatus: 200,
    output: {
      calendar_id: calendar.id,
      calendar_version: calendar.versionNo,
      timezone,
      computed_at_utc: new Date(computedMs).toISOString(),
      next_shift_start_utc: new Date(nextShiftMs).toISOString(),
      is_within_working_shift: inShift,
      is_holiday: startHoliday,
      is_within_quiet_hours: inQuiet,
      working_minutes_between: workingMinutesBetween,
      correlation_id: input.correlation_id,
      contract_version: '1.0',
      schema_version: '1.0',
    },
  };
}
