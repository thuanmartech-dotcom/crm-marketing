# M13 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Kế hoạch điều phối thực thi đặc tả cho `M13` theo [MODULE-COMPLETION-PLAN.md](../templates/MODULE-COMPLETION-PLAN.md) và [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md). Đây là **kế hoạch điều phối**, không thay thế [Master v1.9](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và chỉ mở Pha 2–4 sau khi `M01 → M03 → M02` khép dứt điểm theo kỷ luật *"1 module / 1 phiên sạch"*.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M13` — `Lịch hẹn & Đặt Tài nguyên` *(Appointments, Resources, Resource_Bookings Hold/Confirm, Lịch rảnh, Nhắc hẹn tôn trọng M23-F10 System_Calendars, Outcome & GPS Check-in P2)*
- **Kế hoạch Wave chủ quản:** [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md) *(Module số `4` — cuối Wave 2 trong chuỗi `M01 → M03 → M02 → M13`)*
- **Gói ngữ cảnh Protocol v2:** `C:\Users\SONY\.gemini\antigravity\brain\3a2a17ee-70f4-4c6a-8283-8c6e4ae1dfd9\scratch\context-M13.md` *(đã tái sinh & `--verify-packet` đạt `context_valid = true, issues = []` ngay đầu phiên **Bước B** ngày `2026-11-18`; `token_telemetry = UNKNOWN`)*
- **Trạng thái hoàn thành đặc tả:** `Reviewed` *(Đã hoàn tất `02-specs/modules/M13-APPOINTMENTS-RESOURCES.md` + `02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13`) đạt `100%` `UF-M13-01..04` & `5` chuẩn BA v2 theo `DEC-20261118-WAVE1-2-GRILL-ME` [`GM-03/04/05/07`], lập hồ sơ [m13-research-20261118.md](../research/m13-research-20261118.md), và đóng sạch [CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md) với `[PENDING-BACKSYNC] = 0`; Chủ dự án phê duyệt nâng `Reviewed` toàn Wave 2 ngày `2026-11-18`)*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). Tuyệt đối không tự mở khóa policy reminder/calendar (`GAP-07`, `GAP-16`, `W-O03`) và không kéo `M08` (Wave 3) vào Wave 2.

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`12` owned IDs — `requirements.json`):** `FR20`, `M13-F01`, `M13-F02`, `M13-F03`, `M13-F04`, `M13-F05`, `M13-F06`, `M13-F07`, `M13-AC01`, `M13-AC02`, `M13-AC03`, `M13-AC04`.
- **Nhóm `missing_owner` liên quan cần quét truy vết (`4` IDs — `GAP-03`):** `CEO-U21` *(hai booking đồng thời cho ekip độc quyền)*, `CX-U18` & `RV03` *(lưu ý ranh giới vòng đời hợp đồng & notice 60 ngày thuộc `M08` Wave 3 — `M13` chỉ nhận mốc review từ `AM`/`M08`, không hardcode 45/60 ngày hay gán default offset sai basis)*, `RV04` *(hold booking hết hạn chưa sweep, hai người confirm)*.
- **Mục & Dải dòng Master v1.9:**
  - `3.8.1 FR20 Lịch hẹn và check-in` & `ĐẶC TẢ MODULE M13 — Lịch hẹn và tài nguyên`: `L991–L1028`
  - `3.10.1 Capacity` (`FR25`) & `5.18/5.19` (`Appointments`, `Resources`, `Resource_Bookings`, `Task_Links`): `L1142–L1158`, `L2879–L2880`, `L2924`
  - `9.9 / 9.13 Nghiệm thu` (`CEO-U21`, `RV03`, `RV04`): `L3708`, `L3785–L3786`
- **ADR & Contract đầu vào bắt buộc:** `ADR-001..005`, `ADR-009` (ranh giới `M16-F07` tính `net_available_minutes` không trừ kép phép `M22` & `W-F03 My Work` `CRM_APPOINTMENT`), `C14` (`WORKHANDOVER_ASSIGNED` đã có bucket `APPOINTMENT`; `M14-F07` cung cấp `gross_available_hours_after_hr_leave`), `C16` (`M16-F07`, `W-F03`, `Task_Links` `APPOINTMENT`), `C20` (consent nhắc hẹn & `SubjectErasure`), `C23` (`M23-F10` `ComputeBusinessCalendarShift` / `System_Calendars` `Quiet Hours` — `INV-23`), `C24` (`M24-F03` `domain_module = M13`, `M24-F05` thông báo, `M24-F06` Read Model `My Work`), cộng **`C01`, `C03`, `C02`** của Wave 2.
- **Ngưỡng áp dụng `INV-26..28` cho `M13`:**
  - **`INV-26`:** **Áp dụng bắt buộc** nếu `M13` chạy worker sweep Hold hết hạn (`M13-F03/F04`), đồng bộ lịch ngoài (Google/M365 Calendar sync nếu có ở `M19`), hoặc worker nhắc hẹn có pha nhả DB lock -> bắt buộc `lease_token` fencing CAS & bảng Reaper 8 nhánh; mọi gửi tin nhắc hẹn SMS/Zalo/Email qua kênh ngoài ủy thác sang `M19` (`C19`) / `M24-F05` (`C24`).
  - **`INV-27`:** **Áp dụng bắt buộc** cho bảng sự kiện/kết quả/bằng chứng bất biến (`Appointment_Outcomes`, `Field_Checkin_Evidences` / notes đính kèm): cấm `privacy_redacted_at IS NULL`; bắt buộc `redacted_deletion_ledger_ids uuid[]`, `pending_erasure_ledger_ids uuid[]`, `privacy_redaction_count`, `active_legal_hold_ids uuid[]`, giữ nguyên hash gốc & tách `redacted_*_sha256`, lấy khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `Lane 3` khi tuân thủ `M20.SubjectErasureExecuted` (`erased_subject_refs[]`).
  - **`INV-28`:** **Áp dụng bắt buộc**: tách riêng `200 OK` vs `409 Conflict` trong ma trận `## 6.2` (`M13-AC01` booking cạnh tranh, `RV04` double-confirm hold vừa hết hạn, reschedule stale `expected_version`, confirm quá sức chứa vật lý) và đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md`.

---

## 3. Đầu ra Cần Hoàn thành *(Khi đến phiên `M13`)*

- [x] **Đặc tả Module:** [M13-APPOINTMENTS-RESOURCES.md](../../02-specs/modules/M13-APPOINTMENTS-RESOURCES.md) (đủ `6` mục chuẩn, `9` cột trace cho `12/12` owned + `missing_owner`, `7` chức năng `M13-F01..F07` mỗi mục `6` phần con, `UF-M13-01..04`, `5` chuẩn BA v2, tách `8` bảng `ADR-004` `Nhóm A/B-Catalog/C`, `10` cột test matrix `Not Run`).
- [x] **Phân tích & Chốt Public Contract (`C13`):**
  - Đã tạo và khóa bề mặt [M13-APPOINTMENT-BOOKING-EVENTS.md](../../02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md) (`C13 v1.0` — `6` cổng `C13-P01..P06` & `5` sự kiện `Lane 2`, chống trừ kép phép `M22` tại `C13-P05`, tự thỏa `Deals.next_action_at` & tự sinh `M02.Activities`, hủy `100%` nhắc cũ `fire-at-due`) và đồng bộ [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md) + [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).
- [x] **Change Proposals Trực tiếp Liên quan:** Đã mở, áp dụng đồng bộ `100%` và archive [CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md) (`C14/M14`, `C20/M20`, `C23/M23`, `C24/M24`, `ADR-004/005`; `[PENDING-BACKSYNC] = 0`; đóng chính thức `GAP-M16-07` & `ISS-03`).
- [x] **Đồng bộ Kho & Đăng ký:** [GAPS.md](../GAPS.md) (`GAP-M13-01..03` đủ 7 trường + đóng `GAP-M16-07`), [RAID.md](../RAID.md) (đóng `ISS-03`), [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) (`MDQ-12`), [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding & Research`) | Tái sinh & verify `context-M13.md`; lập hồ sơ [m13-research-20261118.md](../research/m13-research-20261118.md) | `Completed (2026-11-18)` | Phiên Bước B |
| 2 | Pha 2 (`Clarify`) | Toàn bộ `BLK-M13-01..03` đã được Chủ dự án chốt tại `GM-03/04/05/07` (`DEC-20261118-WAVE1-2-GRILL-ME`) | `Completed (2026-11-18)` | Bàn giao không hỏi lại |
| 3 | Pha 3 (`Author`) | Soạn `M13-APPOINTMENTS-RESOURCES.md`, `C13`, đăng ký `GAP-M13-01..03` & áp dụng/archive `CR-20261118-WAVE2` | `Completed (2026-11-18)` | `[PENDING-BACKSYNC] = 0` |
| 4 | Pha 4 (`Analyze & Verify`) | Fresh-Context Re-Audit toàn Wave 2 (`M01 ↔ M03 ↔ M02 ↔ M13 ↔ Wave 1`); chạy `--build-registry` + `4` lệnh `05-tools/` | `Completed (2026-11-18)` | `all_passed = true` |
| 5 | Kết phiên (`Handoff`) | Đóng sổ Wave 2 tại [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md), [02-specs/README.md](../../02-specs/README.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md) & nâng `Reviewed` toàn Wave 2 | `Completed (2026-11-18)` | Đã phê duyệt `Reviewed` toàn Wave 2 (`Documentation-Only`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

- **Kế thừa GAP mở `GAP-07`, `GAP-16`, `W-O03`:** Khi thiếu `System_Calendars = ACTIVE` hoặc `Policy_Versions = ACTIVE` cho reminder/hold timeout, `M13` vận hành theo cơ chế `Fail-Closed` (lưu UTC, hiển thị `Asia/Ho_Chi_Minh`, không tự bật timer nhắc ngoài giờ hay auto-expire ngoài policy; vẫn cho đặt lịch thủ công có kiểm conflict).

| ID Chặn | Vấn đề / Quyết định | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Kết quả Đã Chốt (`GM-03` — `DEC-20261118-WAVE1-2-GRILL-ME`) | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M13-01` | **Phụ thuộc đầu vào `M01`, `M03`, `M02`:** `M13` gắn lịch hẹn lên Contact/Account (`C01`), Lead/Deal (`C02`) và nhắc hẹn/trao đổi đa kênh (`C03`). | `Dependency` | Bước A (`M01`, `M03`, `M02`) | Cả `3` cụm `M01/C01`, `M03/C03`, `M02/C02` đã hoàn tất chuẩn Nhóm A, đóng sạch `CR-20261117-M02` và gắn sẵn nhãn `APPOINTMENT` / hook `Deals.next_action_at`. | `Closed (2026-11-18 — Step A)` |
| `BLK-M13-02` | **Quyết định tạo & khóa bề mặt Public Contract `C13` (`M13-APPOINTMENT-BOOKING-EVENTS.md`):** Khép `6` giao điểm (`M16-F07`, `W-F03`, `M02`, `M03`, `M14-F06`, `M24`). | `Decision` | Chủ dự án (`GM-03`) | Chốt bắt buộc tách `C13`, sửa `M13_PROJECT` ở `C03` thành `M16_PROJECT_DELIVERY \| M13_APPOINTMENT`, lịch `Confirmed` tự thỏa `Deals.next_action_at`, `Completed/NoShow` tự sinh `M02.Activities`, giữ reminder `fire-at-due` tại `M13.Appointment_Reminders`, và mở `01` CR gom trên `C14/C20/C23/C24` ở Bước B. | `Closed (Approved GM-03)` |
| `BLK-M13-03` | **Cơ chế Sweep Hold TTL (`RV04`), Override Sức chứa (`L1021`) & Ranh giới Check-in GPS `P2` (`M13-F07`):** | `Decision` | Chủ dự án (`GM-03`) | Chốt kiểm inline `hold_expires_at > now()` bằng khóa nguyên tử PG lúc `Confirm` (`RV04`); chặn cứng `409` vượt sức chứa vật lý phòng/thiết bị nhưng cho `Manager / Điều phối` override có lý do khi trùng lịch nhân sự (`CEO-U21`); giữ cứng GPS `M13-F07` ở `P2 OFF` trong `SL03`. | `Closed (Approved GM-03)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

Module `M13` chỉ hoàn thành khi đạt đủ:
1. Bao phủ `100%` (`12/12`) owned IDs và nhóm `missing_owner` thuộc `M13` (`GAP-03`); không trừ kép ngày nghỉ phép `M22` khi phối hợp `M14-F07` + `M23-F10` + `M16-F07`.
2. Quyết định về `C13` đã chốt & đồng bộ [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md) + [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md); không còn mục `Open` nào trong `Blocking Register`; mọi CR đồng bộ vào `M16`/`M24` (nếu có) đã đóng sạch (`[PENDING-BACKSYNC] = 0`).
3. Toàn bộ GAP mở (`GAP-07`, `GAP-16`, `W-O03` và `GAP-M13-*` mới nếu phát sinh) giữ `Fail-Closed` trong [GAPS.md](../GAPS.md).
4. Vượt qua `--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py` với `application_tests: "Not Run"`.
