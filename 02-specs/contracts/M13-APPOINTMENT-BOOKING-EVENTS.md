# CONTRACT-M13-APPOINTMENT-BOOKING-EVENTS — Hợp đồng Lịch hẹn, Giữ chỗ Tài nguyên & Khoảng Bận Capacity (`C13`)

> Hợp đồng liên module công khai của `M13` (`Documentation-Only`), chuẩn hóa theo [CONTRACT.md](../templates/CONTRACT.md), [Master v1.9](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`3.8.1 L991–1028`, `5.18 L2879–2880`), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md), [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..06`, `INV-09`, `INV-13..16`, `INV-23`, `INV-25..28`) và Biên bản Quyết định [wave1-2-grill-me-decisions-20261118.md](../../03-planning/audits/wave1-2-grill-me-decisions-20261118.md) (`DEC-20261118-WAVE1-2-GRILL-ME`: `GM-03`, `GM-04`, `GM-05`, `GM-07`).

---

## 1. Thông tin & Đặc tả Tổng quát (`12` Phần Bắt buộc)

- **Contract ID & Version:** `CONTRACT-M13-APPOINTMENT-BOOKING-EVENTS-v1.0` (`schema_version: "1.0"`)
- **Producer Owner:** `M13` ([M13-APPOINTMENTS-RESOURCES.md](../modules/M13-APPOINTMENTS-RESOURCES.md))
- **Consumers:** `M02` (tự động thỏa `Deals.next_action_at` khi `Confirmed`, cập nhật `Deals.next_action_state` & tự sinh `M02.Activities (MEETING)` khi `Completed / NoShow`), `M03` (gắn ngữ cảnh `APPOINTMENT` trên hội thoại Inbox qua `C03-P02` & phản hồi `M13_APPOINTMENT` qua `C03-P03`), **`M04`** ([C04](M04-JOURNEY-ARBITRATION-EVENTS.md) — thoát kịch bản Lead tải tài liệu khi đặt lịch thành công theo `Master L614`, giữ nhắc lịch hẹn `fire-at-due` tại `M13` `GM-03`), `M14` (bàn giao 2 pha khi nhân sự `OFFBOARD / BRANCH_TRANSFER / ROLE_CHANGE` cho bucket `APPOINTMENT` tại `M14-F06`), `M16` (đọc khoảng bận `CRM_APPOINTMENT | RESOURCE_MAINTENANCE` cho `M16-F07` chống trừ kép nghỉ phép `M22`, và hoàn tất cuộc hẹn từ `My Work` `W-F03`), `M19` / `M20` / `M23` (kiểm lịch `System_Calendars`, `Quiet Hours`, `EvaluateOutboundCompliance`, gửi nhắc hẹn đến hạn qua `C19`, audit override nhân sự), `M24` (đồng bộ Read Model `MY_WORK_SUMMARY`, `CUSTOMER_360_TIMELINE` phục vụ `C01.QueryFederatedTimeline360`, `Command_Palette_Index`, thông báo nội bộ `M24-F05` & Bulk Guard `M24-F03`), cộng **`M08`** ([C08](M08-START-AUTHORIZATION.md) — `2-Way Synced Wave 3`) & **`M18`** ([C18](M18-METRIC-FACTS-EXPORT.md) — `2-Way Synced Wave 5`).
- **Source Requirements:** `FR20`, `M13-F01..07`, `M13-AC01..04`, `CEO-U21`, `RV04` (`9.13 L3786`), `RV03` (`9.13 L3785` — ranh giới notice gia hạn thuộc `M08`, `M13` không gán default offset sai basis), `CX-U18`, `FR25`, `FR34`, `UC06`, `UC08`, `UC20`, `WF05`, `ENTITY-L2777`, `ENTITY-L2863`, `ENTITY-L2879`, `ENTITY-L2880`, `ENTITY-L2924`, `ADR-001..005`, `ADR-009`, `INV-01..06`, `INV-09`, `INV-13..16`, `INV-23`, `INV-25..28`, `DEC-20261118-WAVE1-2-GRILL-ME` (`GM-03`, `GM-04`, `GM-05`, `GM-07`).
- **Status:** `Reviewed (v1.0 — Đã chốt trọn gói BLK-M13-01..03 tại GM-03/04/05/07 theo DEC-20261118-WAVE1-2-GRILL-ME; Chủ dự án phê duyệt nâng Reviewed toàn Wave 2 ngày 2026-11-18; Documentation-Only)`
- **Approved_Scope:** `Wave 2 — Module 8 (M13 + C13 Reviewed; Documentation-Only — application_tests: Not Run)`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `DEC-20261118-WAVE1-2-GRILL-ME (GM-03, GM-04, GM-05, GM-07); CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT; OWNER-SIGNOFF-WAVE2-REVIEWED-20261118; DEC-20261122-WAVE3-GRILL-ME; CR-20261122-WAVE3-BACKSYNC-CLOSING; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT`
- **Approved_At:** `2026-11-18`
- **Breaking-Change Policy:** Chỉ mở rộng additive trong cùng major version `1.x`; mọi thay đổi xóa trường, thu hẹp enum hoặc đổi ngữ nghĩa khoảng thời gian `[start_at, end_at)` / công thức chống trừ kép `M22` bắt buộc mở `CR-*` cho toàn bộ Consumer chịu ảnh hưởng và nâng major version.

| Phần | Quy chuẩn bắt buộc |
|---|---|
| `Meaning` | Cung cấp bề mặt chính tắc duy nhất để: (1) truy vấn lịch rảnh và các khoảng bận đã che thông tin chéo workspace của nhân sự & tài nguyên dùng chung (`C13-P01`); (2) tạo/giữ chỗ tạm (`Hold`) hoặc xác nhận trực tiếp cuộc hẹn kèm khóa tài nguyên vật lý (`C13-P02`); (3) xác nhận từ `Hold` (kiểm inline `hold_expires_at > now()`), đổi lịch hoặc hủy lịch kèm hủy tức thì `100%` lời nhắc cũ trong DB (`C13-P03`); (4) ghi nhận kết quả `COMPLETED / NO_SHOW` từ Lịch, Deal hoặc `My Work` phát sự kiện tự sinh `M02.Activities (MEETING)` (`C13-P04`); (5) cấp khoảng bận cam kết cho `M16-F07` tính `net_available_minutes` **tuyệt đối không trộn nghỉ phép `M22`** (`C13-P05`); và (6) thực thi bàn giao 2 pha khi nhân sự nghỉ việc/điều chuyển (`C13-P06`). |
| `Actor/scope` | `Principal` loại `USER` hoặc `SERVICE_PRINCIPAL` (chặn cứng `PORTAL_CLIENT` gọi trực tiếp các lệnh ghi tài nguyên nội bộ); mọi giao dịch chạy dưới `M14.BindDbTransactionContext` đủ **`6` GUC Canonical** (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) kèm `branch_id`, `legal_entity_id`, `business_line_id`. Tài nguyên dùng chung (`M13.Resources` thuộc `Nhóm B-Catalog` có `workspace_id IS NULL`) kiểm tra xung đột ở cấp `(tenant_id, resource_id)` nhưng che hoàn toàn PII/tiêu đề của workspace ngoài quyền caller. |
| `Preconditions` | `M14.EvaluateAccessDecision = ALLOW` trên `APPOINTMENT` / `RESOURCE_BOOKING` và trên thực thể chủ thể gắn kèm (`subject_type` / `subject_id`); `end_at > start_at` theo chuẩn nửa mở `[start_at, end_at)` lưu UTC; với `CUTOVER_INFLIGHT` yêu cầu quyền `DATA_MIGRATION_ADMIN / OPS_MANAGER`; tính năng GPS `M13-F07` khóa cứng `ENABLE_M13_GPS_CHECKIN_P2 = OFF` trong toàn bộ `SL03` (`GM-03`). |
| `Input` | Mọi lệnh ghi yêu cầu `tenant_id`, `workspace_id`, `idempotency_key` (`1..128` ký tự), `correlation_id`, `expected_permission_version` và (khi cập nhật) `expected_row_version` + `expected_schedule_version`; chi tiết Compact Field-Map JSON tại Mục 2. |
| `Output` | DTO công khai tách biệt khỏi hàng DB nội bộ: trả `appointment_id`, `appointment_code`, `status`, `schedule_version`, `row_version`, `start_at`, `end_at`, `resource_booking_summaries[]`, `cancelled_stale_reminder_count`, `data_freshness_status` và `processed_at`. |
| `Errors` | `400 INVALID_TIME_RANGE` (`end_at <= start_at`), `401/403 PERMISSION_VERSION_STALE`, `404 SUBJECT_OR_APPOINTMENT_NOT_FOUND` (Non-Disclosure cho truy cập ngoài scope), `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` (chặn cứng không cho override khi vượt sức chứa phòng/thiết bị/studio/ekip vật lý), `409 HOLD_ALREADY_EXPIRED` (`RV04` kiểm inline `hold_expires_at <= now()`), `409 STAFF_SCHEDULE_CONFLICT_OVERRIDEABLE` (cho phép `Manager / Điều phối` override có `override_reason`), `409 VERSION_CONFLICT` / `409 IDEMPOTENCY_PAYLOAD_MISMATCH`, `403 FEATURE_FLAG_DISABLED` (gọi GPS `P2` ở `SL03`), `422 OVERRIDE_REASON_REQUIRED` / `422 INVALID_STATE_TRANSITION`. |
| `Concurrency` | Optimistic CAS bằng `(expected_row_version, expected_schedule_version)` trên `Appointments`; khóa loại trừ vật lý `EXCLUDE USING gist (tenant_id WITH =, resource_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&)` cho tài nguyên đơn chiếc `EXCLUSIVE_SINGLE` kết hợp khóa dòng ngắn `SELECT ... FOR UPDATE` trên `M13.Resources` để kiểm tra tổng `booked_quantity <= physical_capacity` và kiểm inline `status = 'HOLD' AND hold_expires_at > now()` ngay lúc `Confirm` (`RV04`). Request thua cuộc nhận `409 Conflict` và UI giữ nguyên `Draft`. |
| `Idempotency` | Khóa `UNIQUE (tenant_id, workspace_id, actor_id, idempotency_key)` kèm `request_payload_sha256` (TTL lưu tối thiểu `72 giờ`): cùng key + cùng hash trả lại kết quả cũ (`200 OK`, không nhân bản booking/outbox); cùng key + khác hash trả `409 IDEMPOTENCY_PAYLOAD_MISMATCH`. |
| `Transaction` | Toàn bộ cập nhật `Appointments` + `Appointment_Participants` + `Resource_Bookings` + `Appointment_Reminders` (hủy `100%` nhắc cũ khi đổi/hủy lịch theo `M13-AC03`) + `Appointment_Lifecycle_Events (Nhóm C)` + chèn sự kiện vào `M23.Internal_Outbox_Events (Lane 2)` nằm gọn trong **`1` giao dịch PostgreSQL ACID nguyên tử** (`INV-06`). Gửi tin nhắc khách ra ngoài (`C19.EnqueueOutboundIntent`) chỉ diễn ra khi đến hạn `fire_due_at` và sau commit. |
| `Compatibility` | Tất cả sự kiện mang `schema_version: "1.0"` và `schedule_version` tăng đơn điệu để Consumer (`M02`, `M16`, `M24`) bỏ qua sự kiện đến trễ (`incoming.schedule_version < projected_schedule_version`); thêm trường mới chỉ ở dạng optional. |
| `Audit/privacy` | Gắn `correlation_id` xuyên suốt; mọi lệnh Manager override xung đột lịch nhân sự bắt buộc ghi `M23.Audit_Logs` (`Redact-Before-Insert`); tên giả `"Provisional #..."` bị chặn trộn vào mẫu nhắc lịch khách (`GM-04` `OM-G06`); xóa PII đa chủ thể trên `Appointment_Outcomes` thực thi trên `Lane 3` bằng khóa dòng `SELECT ... FOR UPDATE` giữ nguyên `content_sha256` gốc + tính `redacted_content_sha256` (`INV-27`, `GM-05`). |
| `Tests` | Ma trận `C13-T01..T12` tại Mục 4 tách bạch ca thành công (`200 OK`) với ca đua lệnh/từ chối (`409 Conflict` / `403` / `422`) theo `INV-28`; toàn bộ trạng thái giữ nguyên **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Cổng / Lệnh (`Ports / Commands` — Compact Field-Map JSON + Ví dụ)

### 2.1. `C13-P01 — QueryAvailabilityAndCalendarSlots` (`Query` — `M13-F01`)

Truy vấn danh sách khung giờ rảnh và khoảng bận của nhân sự nội bộ và/hoặc tài nguyên vật lý trong cửa sổ `[window_start_utc, window_end_utc)`. Đối với tài nguyên dùng chung chéo workspace (`M13.Resources.workspace_id IS NULL`), các booking thuộc workspace mà caller không có quyền `C14` bắt buộc trả về dưới dạng che ẩn danh (`visibility_mode = "MASKED_SHARED_RESOURCE_BUSY"`, `display_label = "Busy (Shared Resource)"`, `appointment_id = null`, `subject_id = null`).

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "QueryAvailabilityAndCalendarSlotsInput",
  "tenant_id": "uuid (required, trusted from M14.BindDbTransactionContext)",
  "workspace_id": "uuid (required, caller AGENCY workspace)",
  "principal_ids": "uuid[] (optional, 0..50 internal user IDs)",
  "resource_ids": "uuid[] (optional, 0..50 room/equipment/studio/crew IDs)",
  "window_start_utc": "string (required, ISO-8601 UTC)",
  "window_end_utc": "string (required, ISO-8601 UTC, > window_start_utc, max span 31 days)",
  "slot_duration_minutes": "integer (optional, 15..480, default 60)",
  "respect_business_calendar": "boolean (optional, default true via M23.ComputeBusinessCalendarShift)",
  "expected_permission_version": "integer (required >= 1)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "QueryAvailabilityAndCalendarSlotsOutput",
  "display_timezone": "string (required, e.g. Asia/Ho_Chi_Minh)",
  "data_freshness_status": "string (required, FRESH|CALENDAR_POLICY_MISSING|EXTERNAL_SYNC_DISABLED_OR_STALE)",
  "busy_intervals": [
    {
      "target_kind": "string (required, PRINCIPAL|RESOURCE)",
      "target_id": "uuid (required)",
      "start_at": "string (required, ISO-8601 UTC, inclusive)",
      "end_at": "string (required, ISO-8601 UTC, exclusive)",
      "booking_state": "string (required, HOLD|CONFIRMED|CALENDAR_OFF_HOURS|RESOURCE_MAINTENANCE)",
      "visibility_mode": "string (required, FULL_AUTHORIZED|MASKED_SHARED_RESOURCE_BUSY|MASKED_PEER_BUSY)",
      "display_label": "string (required, masked when cross-workspace)",
      "appointment_id": "uuid|null (null when masked)",
      "subject_type": "string|null (null when masked)",
      "subject_id": "uuid|null (null when masked)",
      "remaining_capacity": "integer|null (for POOLED_CAPACITY resources)"
    }
  ],
  "suggested_free_slots": [
    {
      "start_at": "string (required, ISO-8601 UTC)",
      "end_at": "string (required, ISO-8601 UTC)"
    }
  ]
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "principal_ids": ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"],
  "resource_ids": ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"],
  "window_start_utc": "2026-11-19T01:00:00Z",
  "window_end_utc": "2026-11-19T11:00:00Z",
  "slot_duration_minutes": 60,
  "respect_business_calendar": true,
  "expected_permission_version": 4,
  "correlation_id": "33333333-3333-4333-8333-333333333333"
}
```

### 2.2. `C13-P02 — CreateOrHoldAppointmentBooking` (`Command` — `M13-F02`, `M13-F03`, `M13-F04`)

Tạo cuộc hẹn ở chế độ giữ chỗ tạm (`HOLD_TENTATIVE` kèm `hold_ttl_minutes`) hoặc xác nhận ngay (`DIRECT_CONFIRM`), đồng thời đặt khóa tài nguyên nguyên tử trên `M13.Resource_Bookings`. Hỗ trợ chế độ chuyển đổi dữ liệu sống `intake_mode = "CUTOVER_INFLIGHT"` (`suppress_automation_on_cutover = true` theo `GM-05`).

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "CreateOrHoldAppointmentBookingInput",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required, AGENCY)",
  "branch_id": "uuid (required)",
  "legal_entity_id": "uuid (required)",
  "business_line_id": "uuid|null (optional)",
  "idempotency_key": "string (required, 1..128 chars)",
  "booking_intent_mode": "string (required, HOLD_TENTATIVE|DIRECT_CONFIRM)",
  "intake_mode": "string (optional, LIVE|CUTOVER_INFLIGHT|BACKFILL_HISTORY, default LIVE)",
  "suppress_automation_on_cutover": "boolean (optional, default false; forced true when intake_mode != LIVE)",
  "appointment_type": "string (required, DISCOVERY|DEMO_CONSULTATION|KICKOFF|SHOOT_PRODUCTION|CLIENT_ACCEPTANCE_MEETING|ONBOARDING_REVIEW|GENERAL)",
  "title": "string (required, 1..255 chars)",
  "subject_type": "string (required, LEAD|DEAL|PROJECT|DELIVERABLE|CONTRACT|TICKET|CONTACT|ACCOUNT)",
  "subject_id": "uuid (required)",
  "contact_id": "uuid|null (optional when internal/project-only, required for customer-facing meetings)",
  "account_id": "uuid|null (optional, verified via M01.CheckContactAccountRole when both present)",
  "source_conversation_id": "uuid|null (optional, links subject_type=APPOINTMENT context via C03-P02)",
  "expected_conversation_version": "integer|null (required >= 1 when source_conversation_id != null for C03-P02 CAS)",
  "owner_id": "uuid (required, primary host principal)",
  "start_at": "string (required, ISO-8601 UTC)",
  "end_at": "string (required, ISO-8601 UTC, > start_at)",
  "timezone": "string (required, IANA timezone, default Asia/Ho_Chi_Minh)",
  "location_mode": "string (required, IN_PERSON_ROOM|ONLINE_MEETING|CLIENT_ONSITE|STUDIO_FIELD)",
  "location_text_or_url": "string|null (optional, <= 500 chars)",
  "hold_ttl_minutes": "integer|null (optional, 5..1440, Safe Default 30 when HOLD_TENTATIVE)",
  "attendee_headcount": "integer (optional >= 1, checked against room physical_capacity)",
  "participant_refs": [
    {
      "participant_kind": "string (required, INTERNAL_USER|EXTERNAL_CONTACT)",
      "principal_or_contact_id": "uuid (required)",
      "participant_role": "string (required, HOST|REQUIRED_STAFF|OPTIONAL_STAFF|CLIENT_ATTENDEE)"
    }
  ],
  "resource_requests": [
    {
      "resource_id": "uuid (required)",
      "requested_quantity": "integer (required >= 1, must be 1 for EXCLUSIVE_SINGLE)"
    }
  ],
  "allow_staff_conflict_override": "boolean (optional, default false; only Manager/Coordinator allowed)",
  "staff_conflict_override_reason": "string|null (required when allow_staff_conflict_override == true)",
  "expected_permission_version": "integer (required >= 1)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "CreateOrHoldAppointmentBookingOutput",
  "appointment_id": "uuid (required)",
  "appointment_code": "string (required, e.g. APT-20261118-0042)",
  "status": "string (required, TENTATIVE|CONFIRMED)",
  "schedule_version": "integer (required, 1 on create)",
  "row_version": "integer (required, 1 on create)",
  "hold_expires_at": "string|null (ISO-8601 UTC when status == TENTATIVE)",
  "resource_booking_summaries": [
    {
      "resource_booking_id": "uuid (required)",
      "resource_id": "uuid (required)",
      "booking_status": "string (required, HOLD|CONFIRMED)",
      "booked_quantity": "integer (required >= 1)"
    }
  ],
  "scheduled_reminder_count": "integer (required >= 0)",
  "staff_conflict_overridden": "boolean (required)",
  "processed_at": "string (required, ISO-8601 UTC)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "branch_id": "22222222-2222-4222-8222-222222222201",
  "legal_entity_id": "22222222-2222-4222-8222-222222222202",
  "business_line_id": null,
  "idempotency_key": "m13-book-20261118-0001",
  "booking_intent_mode": "DIRECT_CONFIRM",
  "intake_mode": "LIVE",
  "suppress_automation_on_cutover": false,
  "appointment_type": "DISCOVERY",
  "title": "Họp khảo sát chiến dịch Q4 với khách Minh Anh",
  "subject_type": "DEAL",
  "subject_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "account_id": null,
  "source_conversation_id": null,
  "expected_conversation_version": null,
  "owner_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "start_at": "2026-11-20T02:00:00Z",
  "end_at": "2026-11-20T03:00:00Z",
  "timezone": "Asia/Ho_Chi_Minh",
  "location_mode": "IN_PERSON_ROOM",
  "location_text_or_url": "Phòng họp tầng 3",
  "hold_ttl_minutes": null,
  "attendee_headcount": 4,
  "participant_refs": [
    {
      "participant_kind": "INTERNAL_USER",
      "principal_or_contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      "participant_role": "HOST"
    },
    {
      "participant_kind": "EXTERNAL_CONTACT",
      "principal_or_contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      "participant_role": "CLIENT_ATTENDEE"
    }
  ],
  "resource_requests": [
    {
      "resource_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      "requested_quantity": 1
    }
  ],
  "allow_staff_conflict_override": false,
  "staff_conflict_override_reason": null,
  "expected_permission_version": 4,
  "correlation_id": "33333333-3333-4333-8333-333333333333"
}
```

### 2.3. `C13-P03 — ConfirmRescheduleOrCancelAppointment` (`Command` — `M13-F04`, `M13-F05`, `RV04`, `M13-AC03`)

Xử lý 3 thao tác chuyển đổi vòng đời lịch hẹn: (1) `CONFIRM_HOLD` (bắt buộc kiểm inline `status = 'HOLD' AND hold_expires_at > now()` dưới khóa nguyên tử PG — từ chối `409 HOLD_ALREADY_EXPIRED` nếu đã quá hạn dù cron sweeper chưa quét); (2) `RESCHEDULE` (đổi giờ/phòng, tăng `schedule_version + 1`, hủy tức thì `100%` lời nhắc cũ trong `M13.Appointment_Reminders` và xếp lời nhắc mới); (3) `CANCEL` (bắt buộc `reason_code`, giải phóng toàn bộ `Resource_Bookings` và hủy tức thì `100%` lời nhắc chưa gửi).

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "ConfirmRescheduleOrCancelAppointmentInput",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required)",
  "appointment_id": "uuid (required)",
  "mutation_action": "string (required, CONFIRM_HOLD|RESCHEDULE|CANCEL)",
  "expected_row_version": "integer (required >= 1)",
  "expected_schedule_version": "integer (required >= 1)",
  "new_start_at": "string|null (required when mutation_action == RESCHEDULE, ISO-8601 UTC)",
  "new_end_at": "string|null (required when mutation_action == RESCHEDULE, ISO-8601 UTC, > new_start_at)",
  "new_resource_requests": "object[]|null (optional replacement resource_requests when RESCHEDULE)",
  "reason_code": "string|null (required when RESCHEDULE or CANCEL, validated against M23.Shared_Dictionaries)",
  "reason_note": "string|null (optional, <= 500 chars)",
  "allow_staff_conflict_override": "boolean (optional, default false; Manager/Coordinator only)",
  "staff_conflict_override_reason": "string|null (required when allow_staff_conflict_override == true)",
  "idempotency_key": "string (required, 1..128 chars)",
  "expected_permission_version": "integer (required >= 1)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "ConfirmRescheduleOrCancelAppointmentOutput",
  "appointment_id": "uuid (required)",
  "previous_status": "string (required, TENTATIVE|CONFIRMED)",
  "new_status": "string (required, CONFIRMED|CANCELLED)",
  "schedule_version": "integer (required >= 1)",
  "row_version": "integer (required >= 2)",
  "cancelled_stale_reminder_count": "integer (required >= 0, 100% of prior schedule_version pending reminders)",
  "newly_scheduled_reminder_count": "integer (required >= 0)",
  "released_resource_booking_count": "integer (required >= 0)",
  "processed_at": "string (required, ISO-8601 UTC)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "appointment_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  "mutation_action": "RESCHEDULE",
  "expected_row_version": 1,
  "expected_schedule_version": 1,
  "new_start_at": "2026-11-21T07:00:00Z",
  "new_end_at": "2026-11-21T08:00:00Z",
  "new_resource_requests": null,
  "reason_code": "CLIENT_REQUESTED_TIME_CHANGE",
  "reason_note": "Khách xin dời sang chiều thứ Sáu",
  "allow_staff_conflict_override": false,
  "staff_conflict_override_reason": null,
  "idempotency_key": "m13-resched-20261118-0009",
  "expected_permission_version": 4,
  "correlation_id": "33333333-3333-4333-8333-333333333333"
}
```

### 2.4. `C13-P04 — RecordAppointmentOutcome` (`Command` — `M13-F06`, `M13-F07`, `W-F03 My Work`)

Ghi nhận kết quả bất biến `COMPLETED` hoặc `NO_SHOW` cho cuộc hẹn đã `CONFIRMED` (được gọi trực tiếp từ màn hình Lịch `M13`, ngăn kéo Deal `M02`, hoặc danh sách `My Work` `W-F03` trên `M16`/`M24` cho hạng mục `source_type = CRM_APPOINTMENT`). Thiếu dữ liệu GPS tuyệt đối không bao giờ tự suy là `NO_SHOW` (`M13-AC04`); tính năng đính kèm tọa độ GPS `P2` bị từ chối `403 FEATURE_FLAG_DISABLED` trong toàn bộ `SL03` (`GM-03`).

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "RecordAppointmentOutcomeInput",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required)",
  "appointment_id": "uuid (required)",
  "caller_surface": "string (required, M13_CALENDAR|M02_SALES|M16_MY_WORK)",
  "expected_row_version": "integer (required >= 1)",
  "outcome_status": "string (required, COMPLETED|NO_SHOW)",
  "no_show_party": "string|null (required when outcome_status == NO_SHOW: CLIENT|INTERNAL_STAFF|BOTH)",
  "actual_start_at": "string|null (optional, ISO-8601 UTC)",
  "actual_end_at": "string|null (optional, ISO-8601 UTC)",
  "outcome_summary_text": "string (required, 1..4000 chars, hashed into immutable content_sha256)",
  "alternative_evidence_asset_id": "uuid|null (optional, M23.Assets with scan_status == CLEAN)",
  "gps_checkin_payload_p2": "object|null (must be null in SL03 while ENABLE_M13_GPS_CHECKIN_P2 == OFF)",
  "idempotency_key": "string (required, 1..128 chars)",
  "expected_permission_version": "integer (required >= 1)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "RecordAppointmentOutcomeOutput",
  "appointment_id": "uuid (required)",
  "appointment_outcome_id": "uuid (required)",
  "status": "string (required, COMPLETED|NO_SHOW)",
  "content_sha256": "string (required, 64-char hex SHA-256)",
  "row_version": "integer (required >= 2)",
  "emitted_event_type": "string (required, M13.AppointmentOutcomeRecorded)",
  "processed_at": "string (required, ISO-8601 UTC)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "appointment_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  "caller_surface": "M16_MY_WORK",
  "expected_row_version": 2,
  "outcome_status": "COMPLETED",
  "no_show_party": null,
  "actual_start_at": "2026-11-21T07:02:00Z",
  "actual_end_at": "2026-11-21T07:55:00Z",
  "outcome_summary_text": "Đã chốt phạm vi gói sản xuất video Q4; khách yêu cầu gửi báo giá chi tiết trước thứ Ba.",
  "alternative_evidence_asset_id": null,
  "gps_checkin_payload_p2": null,
  "idempotency_key": "m13-outcome-20261121-0001",
  "expected_permission_version": 4,
  "correlation_id": "33333333-3333-4333-8333-333333333333"
}
```

### 2.5. `C13-P05 — ListBookedIntervalsForCapacity` (`Query` — `M16-F07` Consumer, `ADR-009`)

Cổng chuyên dụng để `M16-F07` tính `net_available_minutes` của nhân sự và tài nguyên dự án. **Quy tắc bất biến chống trừ kép (`ADR-009`, `GM-03`):** Cổng này **chỉ** trả về các khoảng bận của cuộc hẹn CRM (`CRM_APPOINTMENT` đang `CONFIRMED` hoặc `TENTATIVE` còn hạn `hold_expires_at > now()`) và lịch bảo trì tài nguyên (`RESOURCE_MAINTENANCE`), **tuyệt đối KHÔNG bao gồm lịch nghỉ phép/ca làm việc `M22`** (`excludes_hr_leave = true`) vì `M14-F07.GetCapacityCostSnapshots` đã trừ phép nhân sự trong `gross_available_hours_after_hr_leave`.

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "ListBookedIntervalsForCapacityInput",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required)",
  "principal_ids": "uuid[] (optional, 0..100 user IDs)",
  "resource_ids": "uuid[] (optional, 0..100 resource IDs)",
  "period_start_utc": "string (required, ISO-8601 UTC)",
  "period_end_utc": "string (required, ISO-8601 UTC, > period_start_utc)",
  "include_active_holds": "boolean (optional, default true for hold_expires_at > now())",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "ListBookedIntervalsForCapacityOutput",
  "excludes_hr_leave": "boolean (required, always true per ADR-009)",
  "committed_intervals": [
    {
      "subject_kind": "string (required, PRINCIPAL|RESOURCE)",
      "subject_id": "uuid (required)",
      "interval_source": "string (required, CRM_APPOINTMENT|RESOURCE_MAINTENANCE)",
      "booking_status": "string (required, TENTATIVE_HOLD|CONFIRMED)",
      "start_at": "string (required, ISO-8601 UTC)",
      "end_at": "string (required, ISO-8601 UTC)",
      "booked_minutes": "integer (required >= 1)",
      "appointment_id": "uuid|null (present when CRM_APPOINTMENT)"
    }
  ]
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "principal_ids": ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"],
  "resource_ids": [],
  "period_start_utc": "2026-11-23T00:00:00Z",
  "period_end_utc": "2026-11-30T00:00:00Z",
  "include_active_holds": true,
  "correlation_id": "33333333-3333-4333-8333-333333333333"
}
```

### 2.6. `C13-P06 — ListOpenAppointmentsForPrincipal & TransferAppointmentOwnership` (`Query / Command` — `M14-F06` Offboarding Handover)

Khép kín vòng đời bàn giao 2 pha của `M14-F06` cho bucket `APPOINTMENT` (`C14 §2.6`): khi nhận `M14.UserOffboardingLocked`, chuyển tạm các cuộc hẹn tương lai đang mở (`TENTATIVE | CONFIRMED`) của nhân sự rời đi sang người giám hộ (`CUSTODIAN_HOLD`) mà không tự ý hủy lịch khách; khi nhận `M14.WorkHandoverAssigned`, bàn giao chính thức `owner_id` và vai trò `HOST` sang người kế nhiệm (`RECIPIENT_ASSIGNED`).

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "TransferAppointmentOwnershipInput",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required)",
  "operation_mode": "string (required, LIST_OPEN|CUSTODIAN_HOLD|RECIPIENT_ASSIGNED)",
  "offboarding_case_id": "uuid (required)",
  "from_principal_id": "uuid (required)",
  "to_principal_id": "uuid|null (required when CUSTODIAN_HOLD or RECIPIENT_ASSIGNED)",
  "appointment_ids": "uuid[]|null (optional subset when RECIPIENT_ASSIGNED)",
  "idempotency_key": "string (required, 1..128 chars)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "_schema": "TransferAppointmentOwnershipOutput",
  "offboarding_case_id": "uuid (required)",
  "open_appointment_count": "integer (required >= 0)",
  "transferred_appointment_ids": "uuid[] (required)",
  "handover_state": "string (required, LISTED|HELD_BY_CUSTODIAN|TRANSFERRED_TO_RECIPIENT)",
  "processed_at": "string (required, ISO-8601 UTC)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "operation_mode": "CUSTODIAN_HOLD",
  "offboarding_case_id": "ffffffff-ffff-4fff-8fff-ffffffffffff",
  "from_principal_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "to_principal_id": "99999999-9999-4999-8999-999999999999",
  "appointment_ids": null,
  "idempotency_key": "m14-handover-apt-20261118-01",
  "correlation_id": "33333333-3333-4333-8333-333333333333"
}
```

---

## 3. Domain Events (`Published` & `Subscribed`)

### 3.1. Event Envelope Chuẩn (`ADR-005` — Phát qua `M23.PublishInternalOutboxEvent` trên `Lane 2`)

Mọi Published Event của `M13` tuân thủ đủ `6` trường envelope bắt buộc (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) và không nhúng PII thô chưa kiểm quyền vào thông báo đẩy.

```json
{
  "event_id": "uuid (required, unique per emitted event)",
  "event_type": "string (required, M13.AppointmentConfirmed|M13.AppointmentOutcomeRecorded|...)",
  "schema_version": "string (required, 1.0)",
  "tenant_id": "uuid (required)",
  "occurred_at": "string (required, ISO-8601 UTC)",
  "correlation_id": "uuid (required)",
  "payload": {
    "workspace_id": "uuid (required)",
    "branch_id": "uuid (required)",
    "legal_entity_id": "uuid (required)",
    "appointment_id": "uuid (required)",
    "appointment_code": "string (required)",
    "appointment_type": "string (required)",
    "status": "string (required)",
    "schedule_version": "integer (required >= 1)",
    "intake_mode": "string (required, LIVE|CUTOVER_INFLIGHT|BACKFILL_HISTORY)",
    "subject_type": "string (required, LEAD|DEAL|PROJECT|DELIVERABLE|CONTRACT|TICKET|CONTACT|ACCOUNT)",
    "subject_id": "uuid (required)",
    "contact_id": "uuid|null",
    "account_id": "uuid|null",
    "owner_id": "uuid (required)",
    "start_at": "string (required, ISO-8601 UTC)",
    "end_at": "string (required, ISO-8601 UTC)",
    "hold_expires_at": "string|null (ISO-8601 UTC when AppointmentTentativeOrHoldCreated)",
    "resource_ids": "uuid[] (optional, booked/released resource IDs)",
    "resource_booking_ids": "uuid[] (optional, affected booking IDs when ResourceHoldExpiredOrReleased)",
    "mutation_action": "string|null (RESCHEDULE|CANCEL when AppointmentRescheduledOrCancelled)",
    "previous_start_at": "string|null (ISO-8601 UTC when RESCHEDULE)",
    "reason_code": "string|null (reschedule/cancel reason)",
    "cancelled_stale_reminder_count": "integer|null (>= 0 when AppointmentRescheduledOrCancelled)",
    "release_reason": "string|null (HOLD_TTL_EXPIRED|CANCELLED|RESCHEDULED when ResourceHoldExpiredOrReleased)",
    "outcome_status": "string|null (COMPLETED|NO_SHOW when AppointmentOutcomeRecorded)",
    "no_show_party": "string|null (CLIENT|INTERNAL_STAFF|BOTH when outcome_status == NO_SHOW)",
    "actual_start_at": "string|null (ISO-8601 UTC)",
    "actual_end_at": "string|null (ISO-8601 UTC)",
    "content_sha256": "string|null (char(64) immutable outcome hash when AppointmentOutcomeRecorded)",
    "appointment_outcome_id": "uuid|null"
  }
}
```

- **Ví dụ Event Payload (`Example`):**
```json
{
  "event_id": "44444444-4444-4444-8444-444444444444",
  "event_type": "M13.AppointmentConfirmed",
  "schema_version": "1.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "occurred_at": "2026-11-18T08:00:00Z",
  "correlation_id": "33333333-3333-4333-8333-333333333333",
  "payload": {
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "branch_id": "22222222-2222-4222-8222-222222222201",
    "legal_entity_id": "22222222-2222-4222-8222-222222222202",
    "appointment_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    "appointment_code": "APT-20261118-0042",
    "appointment_type": "DISCOVERY",
    "status": "CONFIRMED",
    "schedule_version": 1,
    "intake_mode": "LIVE",
    "subject_type": "DEAL",
    "subject_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "account_id": null,
    "owner_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "start_at": "2026-11-20T02:00:00Z",
    "end_at": "2026-11-20T03:00:00Z",
    "hold_expires_at": null,
    "resource_ids": ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"],
    "resource_booking_ids": [],
    "mutation_action": null,
    "previous_start_at": null,
    "reason_code": null,
    "cancelled_stale_reminder_count": null,
    "release_reason": null,
    "outcome_status": null,
    "no_show_party": null,
    "actual_start_at": null,
    "actual_end_at": null,
    "content_sha256": null,
    "appointment_outcome_id": null
  }
}
```

### 3.2. Danh sách Published Events (`5` Event Streams trên `M23-F12 Lane 2`)

| Event Name | Trigger | Outbox Lane (`ADR-005`) | Payload Trọng yếu | Consumers Bắt buộc |
|---|---|---|---|---|
| `M13.AppointmentTentativeOrHoldCreated` | Tạo cuộc hẹn `TENTATIVE` kèm `Resource_Bookings (HOLD)` tại `C13-P02` | `M23-F12 (Lane 2)` | `appointment_id`, `subject_type`, `subject_id`, `owner_id`, `start_at`, `end_at`, `hold_expires_at`, `resource_ids[]`, `schedule_version` | `M16` (`M16-F07` capacity projection), `M24` (`M24-F05` thông báo nội bộ, `M24-F06` `MY_WORK_SUMMARY` / `Command_Palette_Index`) |
| `M13.AppointmentConfirmed` | Tạo `DIRECT_CONFIRM` (`C13-P02`) hoặc `CONFIRM_HOLD` thành công (`C13-P03`) | `M23-F12 (Lane 2)` | `appointment_id`, `subject_type`, `subject_id`, `contact_id`, `account_id`, `owner_id`, `start_at`, `end_at`, `schedule_version`, `intake_mode` | `M02` (**tự động gán `Deals.next_action_at = min(existing, start_at)` & `next_action_state = 'SCHEDULED'`** trên `Deal OPEN` theo `GM-03`), `M03` (đồng bộ chip lịch hẹn hội thoại), **`M04` (`C04` — thoát ngay kịch bản Lead tải tài liệu khi đặt lịch thành công theo `Master L614` & gọi `C19-P07` hủy tin chờ gửi, giữ nhắc lịch hẹn `fire-at-due` tại `M13` `GM-03`)**, `M08` *(khớp lịch Kickoff Onboarding theo `Success_Plans.kickoff_appointment_id == payload.appointment_id` không phụ thuộc `appointment_type` theo `GM3-06`)*, `M16`, `M24` (`M24-F05`, `M24-F06` `MY_WORK_SUMMARY` & `CUSTOMER_360_TIMELINE`) |
| `M13.AppointmentRescheduledOrCancelled` | Đổi lịch (`RESCHEDULE`) hoặc hủy lịch (`CANCEL`) tại `C13-P03` (sau khi đã hủy `100%` nhắc cũ trong DB) | `M23-F12 (Lane 2)` | `appointment_id`, `mutation_action` (`RESCHEDULE \| CANCEL`), `subject_type`, `subject_id`, `previous_start_at`, `start_at`, `end_at`, `reason_code`, `schedule_version`, `cancelled_stale_reminder_count` | `M02` (tính lại `Deals.next_action_at`; nếu `CANCEL` làm hết sạch Task mở & lịch `Confirmed` tương lai thì chuyển `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'`), `M03`, `M16`, `M24` (`M24-F05/F06`) |
| `M13.AppointmentOutcomeRecorded` | Ghi nhận kết quả `COMPLETED` hoặc `NO_SHOW` tại `C13-P04` | `M23-F12 (Lane 2)` | `appointment_id`, `appointment_outcome_id`, `outcome_status` (`COMPLETED \| NO_SHOW`), `no_show_party`, `subject_type`, `subject_id`, `contact_id`, `account_id`, `owner_id`, `actual_start_at`, `actual_end_at`, `content_sha256` | `M02` (**tự động sinh `M02.Activities (activity_type = 'MEETING')`** chống nhập liệu kép và cập nhật `Deals.next_action_state` theo `GM-03`), `M16` / `M24` (`My Work` đóng mục `CRM_APPOINTMENT` & cập nhật `CUSTOMER_360_TIMELINE`), **`M08`** (`C08` — `2-Way Synced Wave 3`) & **`M18`** (`C18` — `2-Way Synced Wave 5` — thống kê tỷ lệ `COMPLETED` vs `NO_SHOW` & `Outcome_Events`) |
| `M13.ResourceHoldExpiredOrReleased` | Worker dọn nền hoặc lệnh `Confirm/Cancel` đánh dấu `Resource_Bookings` hết hạn (`EXPIRED`) / nhả chỗ (`RELEASED`) | `M23-F12 (Lane 2)` | `appointment_id`, `resource_booking_ids[]`, `resource_ids[]`, `release_reason` (`HOLD_TTL_EXPIRED \| CANCELLED \| RESCHEDULED`), `occurred_at` | `M16` (`M16-F07` nhả khoảng bận tạm), `M24` (`M24-F05` báo chủ lịch giữ chỗ hết hạn, `M24-F06` làm mới lịch rảnh) |

### 3.3. Danh sách Subscribed Events

| Nguồn & Event | Idempotency Key | Hành vi Tiêu thụ Bắt buộc tại `M13` | Lỗi / DLQ |
|---|---|---|---|
| `M01.ContactMerged`, `M01.ContactUnmerged` | `merge_journal_id` | Chuyển `Appointments.contact_id` và `Appointment_Participants.contact_id` từ `merged_contact_id` sang `survivor_id` (lưu tham chiếu trước gộp trong `Appointment_Lifecycle_Events`); khi `ContactUnmerged` gắn cờ `reassign_review_required = true` cho cuộc hẹn tạo sau `merged_at`. | `M23-F12 DLQ` |
| `M02.DealStageOrHoldChanged`, `M02.DealLostOrReopened` | `event_id` | Khi `Deal` chuyển `LOST`, giữ nguyên lịch sử cuộc hẹn cũ và gắn cảnh báo `SUBJECT_CLOSED_REVIEW_NEEDED` trên cuộc hẹn tương lai đang mở để Sales xác nhận hủy hoặc giữ (cấm xóa ngầm). | `M23-F12 DLQ` |
| `M14.PermissionVersionBumped` | `(principal_id, new_permission_version)` | Cắt quyền truy cập phiên cũ lệch `permission_version` khi đọc/ghi lịch hẹn hoặc tải ảnh bằng chứng qua Gateway. | `M23-F12 DLQ` |
| `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | `(offboarding_case_id, item_id, handover_phase)` | Thực thi `C13-P06`: khóa phiên nhân sự rời đi, chuyển tạm cuộc hẹn mở tương lai sang `Custodian` (`CUSTODIAN_HOLD`) rồi giao `Recipient` (`RECIPIENT_ASSIGNED`) khi `item_category = 'APPOINTMENT'`. | `M23-F12 DLQ` |
| `M19.OutboundDispatchResulted`, `M19.MessageReceiptUpdated` | `outbound_intent_id` / `message_status_event_id` | Cập nhật trạng thái biên nhận gửi lời nhắc khách hàng trên `Appointment_Reminders` (`DISPATCH_ACCEPTED / DELIVERED / FAILED_DELIVERY`, không retry mù nếu `UNKNOWN_OUTCOME` theo `INV-08`). | `M23-F12 DLQ` |
| `M20.SubjectErasureExecuted` | `deletion_ledger_id` | Trên `Lane 3`, role `privacy_erasure_system_role` lấy khóa dòng **`SELECT ... FOR UPDATE` trong giao dịch ngắn** trên `Appointments`, `Appointment_Outcomes`, `Field_Checkin_Evidences` khớp `erased_subject_refs[]`: hủy `Appointment_Reminders` chưa gửi; nếu `cardinality(active_legal_hold_ids) == 0` thì scrub PII, nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc và tính lại `redacted_content_sha256` (`INV-27`, `GM-05`); nếu đang giữ `Legal_Hold` thì ghi vào `pending_erasure_ledger_ids[]`. | `M23-F12 DLQ` + Alert `M20` |
| `M20.LegalHoldChanged` | `(legal_hold_id, action, version)` | Thêm/gỡ `legal_hold_id` trong `active_legal_hold_ids[]` khi `target_scope_type IN ('TENANT', 'WORKSPACE', 'CONTACT', 'ACCOUNT', 'LEAD', 'DEAL', 'PROJECT', 'APPOINTMENT')`; ngay khi `cardinality(active_legal_hold_ids)` về `0` và `cardinality(pending_erasure_ledger_ids) > 0`, tự động kích hoạt quét xóa bù trên `Lane 3` (`GM-05`). | `M23-F12 DLQ` |
| `M20.EndpointSuppressed` | `suppression_id` | Đánh dấu mọi dòng `Appointment_Reminders` chưa gửi nhắm tới endpoint bị chặn sang `SUPPRESSED_BY_PRIVACY` trước khi đến hạn `fire_due_at`. | `M23-F12 DLQ` |
| `M23.AssetScanStatusUpdated` | `asset_version_id` | Mở khóa hiển thị `alternative_evidence_asset_id` khi `scan_status = 'CLEAN'`; nếu `INFECTED` thì cô lập liên kết và cảnh báo chủ cuộc hẹn nộp lại bằng chứng sạch. | `M23-F12 DLQ` |
| `M23.FeatureFlagUpdated` | `(flag_key, scope_id, version)` | Đồng bộ tức thì cổng đóng/mở `ENABLE_M13_GPS_CHECKIN_P2` (`OFF` toàn `SL03`) và `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1` (`OFF` toàn `SL03`) ở cả API lẫn Worker (`RV20`). | `M23-F12 DLQ` |

---

## 4. Ma trận Kiểm thử Contract (`Not Run`)

| Mã Test | Loại (`Positive / Negative / Replay / Race`) | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Status / Evidence |
|---|---|---|---|---|
| `C13-T01` | `Positive` | Phòng họp dùng chung (`Resources.workspace_id IS NULL`) có lịch `CONFIRMED` ở `Workspace A`; user ở `Workspace B` gọi `C13-P01 QueryAvailabilityAndCalendarSlots` | `200 OK`: trả khoảng bận với `visibility_mode = "MASKED_SHARED_RESOURCE_BUSY"`, `display_label = "Busy (Shared Resource)"`, `appointment_id = null`, không rò rỉ khách/Deal của `Workspace A` | `Not Run` |
| `C13-T02` | `Positive` | Gọi `C13-P02 CreateOrHoldAppointmentBooking` (`DIRECT_CONFIRM`) hợp lệ gắn `Deal OPEN` và 1 phòng họp trống | `200 OK`: tạo `Appointments (CONFIRMED)` + `Resource_Bookings (CONFIRMED)` + phát `M13.AppointmentConfirmed` để `M02` gán `Deals.next_action_at` (`SCHEDULED`) | `Not Run` |
| `C13-T03` | `Race` | Hai request đồng thời gọi `C13-P02` đặt cùng Studio `EXCLUSIVE_SINGLE` khung `14:00–16:00` (`CEO-U21`, `M13-AC01`, `INV-28`) | Đúng `1` request nhận `200 OK`; request thua cuộc nhận `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` (không tạo double-booking) | `Not Run` |
| `C13-T04` | `Race` | Bản ghi `HOLD` hết hạn lúc `10:30:00`, cron sweeper chưa chạy lúc `10:30:05`; User A gọi `C13-P03 (CONFIRM_HOLD)` đua với User B gọi `C13-P02 (DIRECT_CONFIRM)` (`RV04`, `INV-28`) | Kiểm inline `hold_expires_at > now()` từ chối User A với `409 HOLD_ALREADY_EXPIRED` (đổi hold cũ sang `EXPIRED`); User B nhận `200 OK` | `Not Run` |
| `C13-T05` | `Negative` | Manager truyền `allow_staff_conflict_override = true` để ép đặt `10` người vào phòng họp `physical_capacity = 6` | Từ chối cứng `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` (cấm override sức chứa vật lý dưới mọi vai trò theo `GM-03`) | `Not Run` |
| `C13-T06` | `Positive` | Cuộc hẹn trùng lịch cá nhân của 1 nhân sự nhưng phòng họp còn đủ chỗ; Manager gọi `C13-P02` với `allow_staff_conflict_override = true` và `staff_conflict_override_reason` hợp lệ | `200 OK`: tạo lịch thành công với `staff_conflict_overridden = true` và ghi bản ghi bất biến vào `M23.Audit_Logs` | `Not Run` |
| `C13-T07` | `Positive` | Cuộc hẹn `CONFIRMED` đang có `2` dòng `Appointment_Reminders (SCHEDULED)` ở `schedule_version = 1`; gọi `C13-P03 (RESCHEDULE)` sang ngày mới (`M13-AC03`) | `200 OK`: tăng `schedule_version = 2`, trả `cancelled_stale_reminder_count = 2` trong cùng giao dịch DB, xếp lời nhắc mới cho `v2` và phát `M13.AppointmentRescheduledOrCancelled` | `Not Run` |
| `C13-T08` | `Replay` | Gửi lại `C13-P02` với cùng `idempotency_key` + cùng body (ca A) và cùng `idempotency_key` + khác `start_at` (ca B) | Ca A trả lại `200 OK` cùng `appointment_id` không nhân bản; Ca B bị chặn `409 IDEMPOTENCY_PAYLOAD_MISMATCH` | `Not Run` |
| `C13-T09` | `Positive` | Nhân sự gọi `C13-P04 RecordAppointmentOutcome (COMPLETED)` từ `My Work` (`caller_surface = "M16_MY_WORK"`) không kèm GPS (`M13-AC04`) | `200 OK`: ghi `Appointment_Outcomes` kèm `content_sha256` bất biến và phát `M13.AppointmentOutcomeRecorded` để `M02` tự sinh `M02.Activities (MEETING)` | `Not Run` |
| `C13-T10` | `Negative` | Gọi `C13-P04` truyền `gps_checkin_payload_p2 != null` trong giai đoạn `SL03` khi `ENABLE_M13_GPS_CHECKIN_P2 = OFF` (`GM-03`) | Từ chối `403 FEATURE_FLAG_DISABLED` (không lưu tọa độ lậu) | `Not Run` |
| `C13-T11` | `Positive` | `M16-F07` gọi `C13-P05 ListBookedIntervalsForCapacity` cho nhân sự vừa có cuộc hẹn `CONFIRMED` (`2h`) vừa có đơn nghỉ phép `M22` (`8h`) | `200 OK`: `excludes_hr_leave = true`, chỉ trả khoảng bận `2h` của `CRM_APPOINTMENT`, không trả lặp `8h` phép `M22` (`ADR-009`) | `Not Run` |
| `C13-T12` | `Positive` | Nhận `M14.UserOffboardingLocked` rồi `M14.WorkHandoverAssigned` qua `C13-P06` cho nhân sự đang đứng tên `3` cuộc hẹn tương lai | `200 OK`: chuyển `3` cuộc hẹn qua `CUSTODIAN_HOLD` sang `RECIPIENT_ASSIGNED` bảo toàn lịch hẹn khách, `0` cuộc hẹn bị hủy ngầm | `Not Run` |
