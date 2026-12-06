# Đặc tả Module M13 — Lịch hẹn & Đặt Tài nguyên (`Appointments & Resource Booking`)

> Đặc tả chi tiết chuẩn hóa cho `02-specs/modules/M13-APPOINTMENTS-RESOURCES.md` (`Documentation-Only`), truy vết từ [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v1.9`), [INVARIANTS.md](../../01-architecture/INVARIANTS.md), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md) và Biên bản Quyết định [wave1-2-grill-me-decisions-20261118.md](../../03-planning/audits/wave1-2-grill-me-decisions-20261118.md) (`DEC-20261118-WAVE1-2-GRILL-ME`).

---

## 1. Manifest

- **Module:** `M13` — Lịch hẹn & Đặt Tài nguyên (`Resources`, `Appointments`, `Appointment_Participants`, `Resource_Bookings`, `Appointment_Reminders`, `Appointment_Outcomes`, `Field_Checkin_Evidences`, `Appointment_Lifecycle_Events`)
- **Baseline:** `Master v2.0` ([CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md)) — `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` — Nguồn mục/dòng: `3.8.1 L991–1028; 3.10.1 L1142–1158; 4.x L2060–2195; 5.18/5.19 L2777, L2863, L2879–2880, L2924; 9.x L3708, L3752, L3769, L3785–3786; L4760`
- **Status:** `Reviewed` *(Đã chốt trọn gói `BLK-M13-01..03` tại `GM-03`, `GM-04`, `GM-05`, `GM-07` theo `DEC-20261118-WAVE1-2-GRILL-ME`, hoàn tất User Flow 2 tầng `UF-M13-01..04` & `5` chuẩn BA v2; Chủ dự án phê duyệt nâng `Reviewed` toàn Wave 2 ngày `2026-11-18`; giữ nguyên giai đoạn `Documentation-Only`)*
- **Approved_Scope:** `Wave 2 — Module 8 (M13 + C13 Reviewed; giữ Fail-Closed / Safe Default cho GAP-07, GAP-16, W-O03, GAP-M13-01..03; khóa cứng P2 OFF cho GPS M13-F07 tại SL03; Documentation-Only — application_tests: Not Run)`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `ADR-001..009; DEC-20261118-WAVE1-2-GRILL-ME (GM-03, GM-04, GM-05, GM-07); CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT; OWNER-SIGNOFF-WAVE2-REVIEWED-20261118; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT`
- **Approved_At:** `2026-11-18`
- **Implementation_Complexity:** `L` *(8 bảng Schema-Complete theo `INV-15`; phương án cắt gọn `MVP Thin-Slice` ở `SL03` theo `GM-07` [`DEC-20261118-WAVE1-2-GRILL-ME`]: kích hoạt `7` bảng lõi trên `1` cụm PostgreSQL duy nhất với `EXCLUDE USING gist tstzrange` + khóa dòng `Resources`, kiểm inline `hold_expires_at > now()`, hàng đợi nhắc hẹn `fire-at-due` trong DB, tự thỏa `Deals.next_action_at` & tự sinh `M02.Activities` và chế độ `CUTOVER_INFLIGHT`; tắt qua Feature Flag bảng `Field_Checkin_Evidences` [`ENABLE_M13_GPS_CHECKIN_P2 = OFF`] và đồng bộ lịch ngoài Google/M365 [`ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF`] sang sau `SL03` / `SL06+`)*.
- **Domain Owner & Roles:** `Operations / Delivery Coordinator & Sales Director` | Technical Reviewer: `Solution Architect & DB Lead`
- **Owned Entities / Commands / Events / Projections:**
  - *Owned SSoT Tables (`8` bảng tách chuẩn `ADR-004`):* `Resources`, `Appointments`, `Appointment_Participants`, `Resource_Bookings`, `Appointment_Reminders`, `Appointment_Outcomes`, `Field_Checkin_Evidences`, `Appointment_Lifecycle_Events`.
  - *Public Ports (`C13`):* `QueryAvailabilityAndCalendarSlots` (`C13-P01`), `CreateOrHoldAppointmentBooking` (`C13-P02`), `ConfirmRescheduleOrCancelAppointment` (`C13-P03`), `RecordAppointmentOutcome` (`C13-P04`), `ListBookedIntervalsForCapacity` (`C13-P05`), `ListOpenAppointmentsForPrincipal` / `TransferAppointmentOwnership` (`C13-P06`).
  - *Published Events (`M23-F12 Lane 2`):* `M13.AppointmentTentativeOrHoldCreated`, `M13.AppointmentConfirmed`, `M13.AppointmentRescheduledOrCancelled`, `M13.AppointmentOutcomeRecorded`, `M13.ResourceHoldExpiredOrReleased`.
- **Consumers & Public Contract Links:** Phát hành [M13-APPOINTMENT-BOOKING-EVENTS.md](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md) (`C13 v1.0`) tới `M02`, `M03`, `M04` ([C04](../contracts/M04-JOURNEY-ARBITRATION-EVENTS.md) — thoát kịch bản Lead tải tài liệu khi đặt lịch thành công theo `Master L614`, giữ nhắc lịch hẹn `fire-at-due` tại `M13` `GM-03`), `M08` ([C08](../contracts/M08-START-AUTHORIZATION.md)), `M14`, `M16`, `M18` ([C18](../contracts/M18-METRIC-FACTS-EXPORT.md) — `2-Way Synced Wave 5`), `M19`, `M20`, `M23`, `M24`; tiêu thụ [C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md), [C02](../contracts/M02-DEAL-WON-HANDOFF.md), [C03](../contracts/M03-INBOX-TRIAGE-HANDOFF.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C16](../contracts/M16-TASK-CORE-COMMANDS.md), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md).
- **Core / Industry-Pack Boundary & Capability Closure:**
  - *Core `P0` (`SL03+`):* Lịch rảnh nội bộ, đặt lịch gắn khách/Deal/Project, đặt phòng/thiết bị/studio/ekip dùng chung có `Hold` & `Confirm` chống đụng lịch nguyên tử, nhắc/đổi/hủy lịch `fire-at-due` hủy `100%` nhắc cũ, và ghi nhận kết quả `COMPLETED / NO_SHOW` liên thông `My Work` & `M02`.
  - *Capability `P1` (`SL06+`):* Đồng bộ lịch ngoài Google Calendar / Microsoft 365 qua `M19` — khóa mặc định `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF` (`[OPEN-GAP: GAP-M13-02]`).
  - *Capability `P2` (Sau `SL03`):* Check-in tọa độ GPS thực địa tự nguyện (`M13-F07`) — khóa cứng `ENABLE_M13_GPS_CHECKIN_P2 = OFF` ở cả UI, API và Worker trong toàn bộ `SL03` (`GM-03`, `[OPEN-GAP: GAP-M13-03]`).
- **Read First / Read On Demand:**
  - *Read first:* [INVARIANTS.md](../../01-architecture/INVARIANTS.md), [INDEX.md](../../01-architecture/INDEX.md), [GLOSSARY.md](../../01-architecture/GLOSSARY.md), [CONTRACTS-REGISTRY.md](../CONTRACTS-REGISTRY.md), [WAVE-2-PLAN.md](../../03-planning/waves/WAVE-2-PLAN.md), [M13-COMPLETION-PLAN.md](../../03-planning/modules/M13-COMPLETION-PLAN.md), [m13-research-20261118.md](../../03-planning/research/m13-research-20261118.md)
  - *Read on demand:* [wave1-2-grill-me-decisions-20261118.md](../../03-planning/audits/wave1-2-grill-me-decisions-20261118.md), `ADR-001..009`, `C01`, `C02`, `C03`, `C13`, `C14`, `C16`, `C19`, `C20`, `C23`, `C24`, `Master v1.9` (`L991–1028`, `L2879–2880`, `L3708`, `L3785–3786`)
- **Allowed Write Paths:** `Documentation-Only` (`02-specs/modules/M13-APPOINTMENTS-RESOURCES.md`, `02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md`; `application_write_scope: null`).

---

## 2. Requirement trace

Bảng dưới đây bao phủ **`100%` (`12/12`) ID sở hữu của `M13`** trong `03-planning/trace/requirements.json` cùng các ID nhóm `missing_owner`, thực thể, bất biến và GAP liên quan (`GAP-03`). Toàn bộ ca kiểm thử tại cột `Test` ánh xạ 1-1 sang Mục `## 6.2` với trạng thái `Not Run`.

| ID nguồn | Source anchor/line | Ý nghĩa | Owner/consumer | Hành vi / Contract | Priority | Applicability | Test | Evidence |
|---|---|---|---|---|---|---|---|---|
| `FR20` | Master `3.8.1 L993–1014` (`[MASTER]`) | Đặt lịch với khách, kiểm tra lịch rảnh, đặt phòng/thiết bị/ekip dùng chung, giữ chỗ tạm/xác nhận/đổi/hủy/nhắc lịch, ghi nhận `Completed / No-show`, check-in GPS tùy chọn `P2` | Primary Owner: `M13` / Consumers: `M02`, `M03`, `M14`, `M16`, `M19`, `M20`, `M23`, `M24` | `### 3.1` → `### 3.7`, `C13-P01..P06` | `P0` *(GPS `P2`)* | `SL03+` *(GPS khóa `OFF` ở `SL03`)* | `M13-T01`, `M13-T04`, `M13-T09`, `M13-T12`, `M13-T13` | `Not Run` |
| `M13-F01` | Master `3.8.1 L1001` (`[MASTER]` + `[PROPOSED]` `GM-03`) | Quản lý lịch rảnh và calendar theo `[start_at, end_at)` lưu UTC, tôn trọng `M23.System_Calendars`, che chi tiết chéo workspace (`Busy Shared Resource`) | Primary Owner: `M13` / Consumers: `M02`, `M03`, `M16`, `M24` | `### 3.1 M13-F01`, `C13-P01`, `C13-P05` | `P0` *(Sync ngoài `P1`)* | `SL03+` | `M13-T01`, `M13-T02`, `M13-T03`, `M13-T15` | `Not Run` |
| `M13-F02` | Master `3.8.1 L1002` (`[MASTER]` + `[PROPOSED]` `GM-03/04/05`) | Đặt lịch hẹn nhanh (`<= 4` trường) gắn `Contact/Account/Lead/Deal/Project/Deliverable/Contract/Ticket`; lịch `Confirmed` tự thỏa `M02.Deals.next_action_at`; hỗ trợ `CUTOVER_INFLIGHT` | Primary Owner: `M13` / Consumers: `M02`, `M03`, `M08`, `M16`, `M24` | `### 3.2 M13-F02`, `C13-P02`, `M13.AppointmentConfirmed` | `P0` | `SL03+` | `M13-T04`, `M13-T12`, `M13-T16`, `M13-T20` | `Not Run` |
| `M13-F03` | Master `3.8.1 L1003` (`[MASTER]`) | Đặt phòng họp, thiết bị, studio, bể ekip dùng chung (`Resources` `Nhóm B-Catalog`, tách `EXCLUSIVE_SINGLE` vs `POOLED_CAPACITY`) | Primary Owner: `M13` / Consumers: `M16`, `M24` | `### 3.3 M13-F03`, `C13-P02`, `Resource_Bookings` | `P0` | `SL03+` | `M13-T03`, `M13-T05A`, `M13-T05B`, `M13-T07` | `Not Run` |
| `M13-F04` | Master `3.8.1 L1004` (`[MASTER]` + `[PROPOSED]` `GM-03`) | Giữ chỗ tạm (`Hold`), kiểm inline `hold_expires_at > now()` lúc `Confirm` (`RV04`), chặn cứng `409` sức chứa vật lý vs cho Manager override trùng lịch nhân sự kèm lý do & audit | Primary Owner: `M13` / Consumers: `M16`, `M23`, `M24` | `### 3.4 M13-F04`, `UF-M13-02`, `C13-P02`, `C13-P03` | `P0` | `SL03+` | `M13-T05A`, `M13-T05B`, `M13-T06A`, `M13-T06B`, `M13-T07`, `M13-T08` | `Not Run` |
| `M13-F05` | Master `3.8.1 L1005` (`[MASTER]` + `[PROPOSED]` `GM-03/04`) | Nhắc lịch `fire-at-due` trong `M13.Appointment_Reminders`, đổi/hủy lịch hủy tức thì `100%` lời nhắc cũ trong DB (`M13-AC03`), tôn trọng `Quiet Hours` (`M23-F10`) & `C20`, chặn trộn `"Provisional #..."` | Primary Owner: `M13` / Consumers: `M02`, `M03`, `M19`, `M20`, `M23`, `M24` | `### 3.5 M13-F05`, `UF-M13-03`, `C13-P03`, `M13.AppointmentRescheduledOrCancelled` | `P0` | `SL03+` | `M13-T09`, `M13-T10`, `M13-T11` | `Not Run` |
| `M13-F06` | Master `3.8.1 L1006` (`[MASTER]` + `[PROPOSED]` `GM-03/05`) | Ghi nhận kết quả bất biến `COMPLETED / NO_SHOW` từ Lịch, Deal hoặc `My Work` (`W-F03`); tự động phát sự kiện sinh `M02.Activities (MEETING)`; scrub `Lane 3` `SELECT ... FOR UPDATE` | Primary Owner: `M13` / Consumers: `M02`, `M08`, `M16`, `M18`, `M20`, `M24` | `### 3.6 M13-F06`, `UF-M13-04`, `C13-P04`, `M13.AppointmentOutcomeRecorded` | `P0` | `SL03+` | `M13-T12`, `M13-T14`, `M13-T18A`, `M13-T18B` | `Not Run` |
| `M13-F07` | Master `3.8.1 L1007` (`[MASTER]` + `[PROPOSED]` `GM-03/07`) | Check-in tọa độ GPS thực địa tự nguyện (`P2`): khóa cứng `ENABLE_M13_GPS_CHECKIN_P2 = OFF` toàn bộ `SL03`; khi bật sau `SL03` chỉ lấy điểm trong ca làm việc, có nhánh từ chối/bằng chứng thay thế | Primary Owner: `M13` / Consumers: `M20`, `M23` | `### 3.7 M13-F07`, `UF-M13-04`, `Field_Checkin_Evidences` | `P2` | Khóa `OFF` tại `SL03`; mở sau `SL03` khi đóng `GAP-M13-03` | `M13-T13`, `M13-T14` | `Not Run` |
| `M13-AC01` | Master `3.8.1 L1024` (`[MASTER]`) | Hai nhân sự đặt cùng phòng hoặc thiết bị một khung giờ thì chỉ tối đa một yêu cầu thành công (`200 OK` vs `409 Conflict`) | Primary Owner: `M13` / Consumer: `M13` | `### 3.3`, `### 3.4`, `C13-P02` | `P0` | `SL03+` | `M13-T05A`, `M13-T05B` | `Not Run` |
| `M13-AC02` | Master `3.8.1 L1025` (`[MASTER]`) | Đặt giữ chỗ hết TTL mà không xác nhận sẽ giải phóng slot đúng hạn và ghi lịch sử (`EXPIRED`) | Primary Owner: `M13` / Consumers: `M16`, `M24` | `### 3.4`, `M13.ResourceHoldExpiredOrReleased` | `P0` | `SL03+` | `M13-T06A`, `M13-T06B` | `Not Run` |
| `M13-AC03` | Master `3.8.1 L1026` (`[MASTER]` + `[PROPOSED]` `GM-03`) | Đổi lịch hủy `100%` lời nhắc cũ và tạo lời nhắc mới đúng múi giờ/lịch làm việc | Primary Owner: `M13` / Consumers: `M19`, `M23`, `M24` | `### 3.5`, `UF-M13-03`, `C13-P03` | `P0` | `SL03+` | `M13-T09`, `M13-T10` | `Not Run` |
| `M13-AC04` | Master `3.8.1 L1027` (`[MASTER]`) | Không có dữ liệu GPS không làm thất bại hoàn tất cuộc hẹn khi có bằng chứng thay thế hợp lệ; cấm tự suy `NO_SHOW` | Primary Owner: `M13` / Consumer: `M02`, `M16` | `### 3.6`, `### 3.7`, `C13-P04` | `P0` / `P2` | `SL03+` | `M13-T13`, `M13-T14` | `Not Run` |
| `CEO-U21` | Master `9.9 L3708` (`[MASTER]` + `[PROPOSED]` owner `M13` `GAP-03`) | Hai booking đồng thời cho ekip/studio độc quyền: chỉ 1 lệnh thắng, lệnh kia nhận xung đột rõ ràng; cấm override vượt sức chứa vật lý | Owner: `M13` *(đề xuất GAP-03)* / Consumers: `M16`, `M24` | `### 3.3`, `### 3.4`, `UF-M13-02`, `C13-P02` | `P0` | `SL03+` | `M13-T05A`, `M13-T05B`, `M13-T07` | `Not Run` |
| `RV04` | Master `9.13 L3786` (`[MASTER]` + `[PROPOSED]` owner `M13` `GM-03`) | Hold booking hết hạn nhưng cron sweeper chưa chạy, hai người cùng bấm `Confirm` / đặt mới: kiểm inline `hold_expires_at > now()` từ chối hold quá hạn | Owner: `M13` *(đề xuất GAP-03)* / Consumer: `M13` | `### 3.4`, `UF-M13-02`, `C13-P03` | `P0` | `SL03+` | `M13-T06A`, `M13-T06B` | `Not Run` |
| `RV03` / `CX-U18` | Master `9.13 L3785`, `9.10 L3769` (`[MASTER]`) | Ranh giới vòng đời hợp đồng & thông báo gia hạn (ví dụ notice 60 ngày, đổi điều khoản) thuộc `M08` (Wave 3); `M13` chỉ đặt lịch họp review/nhắc theo tham số `M08`/`AM` truyền sang, tuyệt đối không hardcode 45/60 ngày hay gán default offset sai basis | Primary Owner: `M08` *(Wave 3)* / Consumer thực thi lịch họp: `M13` | `### 3.2`, `C13-P02` (`subject_type = 'CONTRACT'`) | `P0` | `SL04+` *(khi `M08` mở)* | `M13-T16` | `Not Run` |
| `FR25` | Master `3.10.1 L1142–1158` (`[MASTER]` + `[PROPOSED]` `ADR-009`, `GM-03`) | Nguồn khoảng bận lịch hẹn & bảo trì tài nguyên từ `M13` phục vụ lập kế hoạch công suất `M16-F07` (`excludes_hr_leave = true`, chống trừ kép ngày nghỉ phép `M22`) | Owner: `M16` / Producer khoảng bận: `M13` | `### 3.1`, `C13-P05`, `M13.AppointmentConfirmed`, `M13.ResourceHoldExpiredOrReleased` | `P0` | `SL03+` | `M13-T15` | `Not Run` |
| `FR34` | Master `3.12 L1360`, `5.18 L2777, L2863` (`[MASTER]`) | Kiểm tra `M20.EvaluateOutboundCompliance` (`Consent_Logs`, `M20.Endpoint_Suppressions`) trước khi bắn nhắc lịch SMS/Zalo/Email cho khách | Owner: `M20` / Consumer bắt buộc: `M13` | `### 3.5`, `C20`, `C19` | `P0` | `SL03+` | `M13-T11` | `Not Run` |
| `UC06` / `UC08` / `UC20` / `WF05` | Master `4.x L2140–2195`, `3.14 L1560` (`[MASTER]`) | Đặt lịch họp Kickoff dự án (`UC06`), họp nghiệm thu Deliverable (`UC08`), bàn giao cuộc hẹn mở khi nhân sự nghỉ việc (`UC20` / `M14-F06`) & hoàn tất cuộc hẹn từ `My Work` (`W-F03` / `WF05`) | Cross-module (`M16`, `M14`, `M13`) | `### 3.2`, `### 3.6`, `C13-P02`, `C13-P04`, `C13-P06` | `P0` | `SL03+` | `M13-T12`, `M13-T16`, `M13-T17` | `Not Run` |
| `ENTITY-L2879` / `ENTITY-L2880` / `ENTITY-L2924` | Master `5.18 L2879–2880`, `5.19 L2924` (`[MASTER]`) | Cụm thực thể `Appointments`, `Resources`, `Resource_Bookings` (tách thành `8` bảng chuẩn `ADR-004`) và liên kết `M16.Task_Links (APPOINTMENT)` | Primary Owner: `M13` (`Task_Links` thuộc `M16`) | `### 4.1`, `### 4.2`, `C13` | `P0` | `SL03+` | `M13-T04`, `M13-T05A`, `M13-T12` | `Not Run` |
| `INV-26` / `INV-27` / `INV-28` | `INVARIANTS.md L57–59`, `GM-05` (`[PROPOSED]`) | Ranh giới gửi ngoài qua `C19` (`INV-26`); scrub đa chủ thể trên `Appointment_Outcomes` bằng khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` + sổ bù `Legal_Hold` (`INV-27`); tách `200 OK` vs `409` (`INV-28`) | Platform Guard (`M13` tuân thủ) | `### 3.5`, `### 3.6`, `### 4.2`, `### 6.1`, `### 6.2` | `P0` | `SL03+` | `M13-T05A`, `M13-T05B`, `M13-T18A`, `M13-T18B` | `Not Run` |
| `GAP-07` / `GAP-16` / `W-O03` / `GAP-M13-01..03` | `03-planning/GAPS.md` (`[OPEN-GAP]`) | Policy lịch chuẩn/`Quiet Hours`, TTL giữ chỗ & offset nhắc lịch (`GAP-M13-01`), đồng bộ lịch ngoài `P1` (`GAP-M13-02`), chính sách geofence & retention GPS `P2` (`GAP-M13-03`) | Ops / Privacy / Integration / Chủ dự án (`M13` giữ `Fail-Closed`) | `### 4.3`, `### 6.1` | `P0` / `P1` / `P2` | `SL03+` | `M13-T02`, `M13-T10`, `M13-T13`, `M13-T19` | `Not Run` |

---

## 3. Hành vi

### 3.0A. Tổng quan Cơ chế Hoạt động & Hành trình Người dùng của Module

#### 3.0A.1. Kiến trúc Luồng Xử lý & Cổng Nền tảng

`M13` là nguồn sự thật duy nhất (`SSoT`) quản lý lịch hẹn kinh doanh/triển khai và cấp phát tài nguyên hữu hạn (phòng họp, studio, thiết bị quay dựng, bể ekip dùng chung) trong toàn hệ thống. Mọi giao dịch trên `M13` bắt buộc chạy qua `M14.BindDbTransactionContext` với đủ `6` GUC chuẩn, tra cứu giờ làm việc/`Quiet Hours` từ `M23.ComputeBusinessCalendarShift` (`INV-23`), giữ hàng đợi nhắc lịch `fire-at-due` nội bộ tại `M13.Appointment_Reminders` trước khi ủy thác gửi tin ra ngoài qua `M20.EvaluateOutboundCompliance` + `M19.EnqueueOutboundIntent`, và phát sự kiện miền qua `M23.PublishInternalOutboxEvent` (`Lane 2`) để đồng bộ tức thì với `M02`, `M03`, `M16`, `M24`.

```mermaid
flowchart TD
  subgraph SG_CALLERS["Bề mặt Gọi & Module Liên kết"]
    UI_M13["Màn hình Lịch M13 & Quản lý Phòng/Thiết bị"]
    UI_M02["Ngăn kéo Nhanh trên Lead / Deal (M02)"]
    UI_M03["Khung Ngữ cảnh Hội thoại Inbox (M03)"]
    UI_M16["Danh sách Việc của Tôi - My Work (M16 / M24)"]
  end

  subgraph SG_M13_CORE["Lõi Nghiệp vụ M13 (1 Cụm PostgreSQL ACID - GM-07)"]
    F01["M13-F01: Lịch rảnh & Che Busy Chéo Workspace (C13-P01 / P05)"]
    F02_03["M13-F02 & F03: Đặt lịch & Khóa Tài nguyên (C13-P02)"]
    F04["M13-F04: Kiểm Inline Hold TTL, Chặn 409 Vật lý vs Override Nhân sự"]
    F05["M13-F05: Đổi/Hủy lịch & Hàng đợi Nhắc Fire-at-Due (C13-P03)"]
    F06_07["M13-F06 & F07: Kết quả Completed/No-Show & Khóa GPS P2 OFF (C13-P04)"]
  end

  subgraph SG_PLATFORM["Cổng Nền tảng & Hạ lưu Tiêu thụ"]
    P_M14_23["M14 (6 GUC, ACL, Handover) & M23 (System_Calendars, Audit_Logs, Lane 2)"]
    P_M20_19["M20 (Consent, Suppression, Lane 3 Scrub) & M19 (Outbound Intents)"]
    P_DOWN["M02 (Deals.next_action_at & Activities) + M16-F07 (Capacity) + M24-F05/06"]
  end

  UI_M13 --> F01
  UI_M02 --> F02_03
  UI_M03 --> F02_03
  UI_M16 --> F06_07
  F01 --> F02_03 --> F04 --> F05 --> F06_07
  F01 <--> P_M14_23
  F04 <--> P_M14_23
  F05 --> P_M20_19
  F02_03 -. "C13 Events (Lane 2)" .-> P_DOWN
  F05 -. "C13 Events (Lane 2)" .-> P_DOWN
  F06_07 -. "C13 Events (Lane 2)" .-> P_DOWN
```

#### 3.0A.2. Hành trình Người dùng Tổng quan (`Tầng 1 — UF-M13-01`) & Bảng Truy vết

Hành trình tổng quan `UF-M13-01` bao quát từ bước xem lịch rảnh có che thông tin chéo workspace, đặt nhanh cuộc hẹn gắn Deal/Project, phân xử xung đột tài nguyên vật lý vs nhân sự, đổi/hủy lịch hủy `100%` lời nhắc cũ cho đến bước ghi nhận kết quả tự sinh `M02.Activities`:

```mermaid
flowchart TD
  subgraph SG_BOOKER["Vai trò: Sales / AM / Điều phối viên (AGENCY Workspace)"]
    S00(["Bắt đầu: Mở ngăn kéo Đặt lịch từ Deal, Lead, Project hoặc Calendar"]) --> S01["S01: Xem slot rảnh C13-P01 (tài nguyên chéo workspace chỉ hiện Busy Shared Resource)"]
    S01 --> S02["S02: Nhập nhanh <= 4 trường & chọn Phòng / Thiết bị / Nhân sự tham gia"]
    S05["S05: Giữ nguyên Draft trên form, gợi ý slot trống kế tiếp hoặc đổi phòng"] --> S02
    S08["S08: Đổi / Hủy lịch (chọn lý do chuẩn) hoặc Ghi nhận Completed / No-Show"]
  end

  subgraph SG_MGR["Vai trò: Sales / Delivery Manager (Xử lý xung đột lịch nhân sự)"]
    W01{{"W01: Xem cảnh báo trùng lịch cá nhân nhân sự & duyệt Override kèm lý do"}}
    W01 -- "Từ chối Override" --> S05
  end

  subgraph SG_SYS["Hệ thống: M13 & Cổng Nền tảng (C14, C19, C20, C23, C24)"]
    S02 --> G01{"G01: Đủ quyền C14 trên Subject & hợp lệ Scope?"}
    G01 -- "Ngoài Scope / Thiếu quyền" --> B01[["B01: Từ chối 404/403 Non-Disclosure (không tiết lộ lịch ẩn)"]]
    G01 -- "Đủ quyền" --> G02{"G02: Kiểm nguyên tử PG (GiST / FOR UPDATE & hold_expires_at > now())"}
    G02 -- "Vượt sức chứa vật lý hoặc Hold đã hết hạn" --> B02[["B02: Chặn cứng 409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED / HOLD_ALREADY_EXPIRED"]]
    B02 --> S05
    G02 -- "Đủ sức chứa vật lý nhưng trùng lịch nhân sự" --> W01
    G02 -- "Không xung đột" --> S06["S06: Ghi CONFIRMED (hoặc TENTATIVE Hold) + xếp lịch nhắc fire-at-due"]
    W01 -- "Duyệt Override + ghi M23.Audit_Logs" --> S06
    S06 -. "Bàn giao: M13.AppointmentConfirmed (Lane 2)" .-> S07["S07: Tự thỏa M02 Deals.next_action_at (SCHEDULED) & hiện trên My Work"]
    S07 --> S08
    S08 --> S09["S09: Hủy tức thì 100% nhắc cũ trong DB (nếu đổi/hủy) hoặc ghi Appointment_Outcomes"]
  end

  S09 -. "Bàn giao: M13.AppointmentOutcomeRecorded -> tự sinh M02.Activities (MEETING)" .-> S99(["Kết thúc: Đồng bộ Timeline 360 & nhắc tạo hành động tiếp theo"])
```

| Flow / Bước | Vai trò & Bề mặt | M13-Fyy / UC / Rule / Contract | Nhãn nguồn & decision_ref | Ca nghiệm thu |
|---|---|---|---|---|
| `UF-M13-01 / S01..B01` | Sales / AM / Điều phối trên Lịch `M13` hoặc ngăn kéo `M02`/`M03` | `M13-F01`, `M13-F02`, `R-M13-F01-01..03`, `C13-P01`, `C14` | `[MASTER]` + `[PROPOSED]` (`DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) | `M13-T01`, `M13-T02`, `M13-T03`, `M13-T16` |
| `UF-M13-01 / S02..S07` | Sales / AM & Manager duyệt override nhân sự | `M13-F02`, `M13-F03`, `M13-F04`, `R-M13-F02-02`, `R-M13-F04-01..03`, `C13-P02` | `[MASTER]` + `[PROPOSED]` (`DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`, `GM-04`) | `M13-T04`, `M13-T05A`, `M13-T05B`, `M13-T07`, `M13-T08`, `M13-T12` |
| `UF-M13-01 / S08..S99` | Sales / AM / Nhân sự trên `My Work` (`W-F03`) & Worker `M13` | `M13-F05`, `M13-F06`, `M13-F07`, `R-M13-F05-01`, `R-M13-F06-01`, `C13-P03`, `C13-P04` | `[MASTER]` + `[PROPOSED]` (`DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`, `GM-05`) | `M13-T09`, `M13-T12`, `M13-T13`, `M13-T14` |
| `UF-M13-02` *(Tầng 2 — Mục `3.4`)* | Điều phối / Sales / Manager xử lý đua lệnh `Hold -> Confirm` (`RV04`) & xung đột sức chứa | `M13-F03`, `M13-F04`, `CEO-U21`, `RV04`, `R-M13-F04-01..04`, `C13-P02`, `C13-P03` | `[MASTER]` + `[PROPOSED]` (`DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) | `M13-T05A`, `M13-T05B`, `M13-T06A`, `M13-T06B`, `M13-T07`, `M13-T08` |
| `UF-M13-03` *(Tầng 2 — Mục `3.5`)* | Sales / CS đổi hoặc hủy lịch & Worker `Appointment_Reminders` `fire-at-due` | `M13-F05`, `M13-AC03`, `FR34`, `R-M13-F05-01..04`, `C13-P03`, `C19`, `C20`, `C23` | `[MASTER]` + `[PROPOSED]` (`DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`, `GM-04`) + `[OPEN-GAP: GAP-M13-01]` | `M13-T09`, `M13-T10`, `M13-T11` |
| `UF-M13-04` *(Tầng 2 — Mục `3.6`)* | Sales / Nhân sự thực thi ghi nhận kết quả từ `My Work` / Deal, nhánh không phạt thiếu GPS & scrub `Lane 3` | `M13-F06`, `M13-F07`, `M13-AC04`, `W-F03`, `R-M13-F06-01..03`, `R-M13-F07-01..02`, `C13-P04` | `[MASTER]` + `[PROPOSED]` (`DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`, `GM-05`) + `[OPEN-GAP: GAP-M13-03]` | `M13-T12`, `M13-T13`, `M13-T14`, `M13-T18A`, `M13-T18B` |

### 3.0B. Mô hình Máy trạng thái Cốt lõi

`M13` vận hành 2 máy trạng thái gắn kết chặt chẽ trong cùng giao dịch PostgreSQL: vòng đời cuộc hẹn (`Appointments.status`) và vòng đời khóa tài nguyên vật lý (`Resource_Bookings.status`). Nghiêm cấm cập nhật cột `status` tự do qua `PATCH`; mọi chuyển đổi phải đi qua command chuẩn có kiểm `expected_row_version` và `expected_schedule_version`.

```mermaid
stateDiagram-v2
  [*] --> TENTATIVE : CreateOrHoldAppointmentBooking (HOLD_TENTATIVE)
  [*] --> CONFIRMED : CreateOrHoldAppointmentBooking (DIRECT_CONFIRM / CUTOVER_INFLIGHT)
  TENTATIVE --> CONFIRMED : ConfirmHold (hold_expires_at > now() & capacity OK)
  TENTATIVE --> CANCELLED : CancelAppointment / HoldTTL_Expired_No_Confirm
  CONFIRMED --> CONFIRMED : Reschedule (schedule_version + 1 & cancel 100% old reminders)
  CONFIRMED --> COMPLETED : RecordAppointmentOutcome (COMPLETED)
  CONFIRMED --> NO_SHOW : RecordAppointmentOutcome (NO_SHOW + no_show_party)
  CONFIRMED --> CANCELLED : CancelAppointment (reason_code required & release bookings)
  COMPLETED --> [*]
  NO_SHOW --> [*]
  CANCELLED --> [*]
```

```mermaid
stateDiagram-v2
  [*] --> HOLD : Reserve with hold_expires_at
  [*] --> CONFIRMED : Direct Confirm within physical_capacity
  HOLD --> CONFIRMED : Inline check status == HOLD and hold_expires_at > now()
  HOLD --> EXPIRED : Inline rejection on late Confirm or Sweeper after hold_expires_at
  HOLD --> RELEASED : Cancel or Reschedule before expiry
  CONFIRMED --> RELEASED : Cancel or Reschedule to another slot/resource
  CONFIRMED --> COMPLETED : Linked Appointment Outcome Recorded
  EXPIRED --> [*]
  RELEASED --> [*]
  COMPLETED --> [*]
```

| Thực thể | Chuyển trạng thái hợp lệ | Chuyển trạng thái bị cấm (`422 INVALID_STATE_TRANSITION` / `409`) | Tác nhân & Điều kiện khóa |
|---|---|---|---|
| `Appointments` | `TENTATIVE -> CONFIRMED`, `TENTATIVE -> CANCELLED`, `CONFIRMED -> CONFIRMED (Reschedule)`, `CONFIRMED -> COMPLETED`, `CONFIRMED -> NO_SHOW`, `CONFIRMED -> CANCELLED` | `CANCELLED -> CONFIRMED`, `COMPLETED -> CANCELLED`, `NO_SHOW -> COMPLETED` *(sửa sai sau chốt chỉ qua tạo lịch mới hoặc biên bản đính chính có audit)*, `TENTATIVE -> COMPLETED` *(chưa Confirm không được chốt hoàn tất)* | `Owner / Host / Coordinator / Manager` có quyền `C14` + khớp `(expected_row_version, expected_schedule_version)` |
| `Resource_Bookings` | `HOLD -> CONFIRMED`, `HOLD -> EXPIRED`, `HOLD -> RELEASED`, `CONFIRMED -> RELEASED`, `CONFIRMED -> COMPLETED` | `EXPIRED -> CONFIRMED` (`RV04` chặn `409 HOLD_ALREADY_EXPIRED`), `RELEASED -> CONFIRMED` | Đồng bộ nguyên tử theo lệnh trên `Appointments` hoặc Sweeper nền |

---

### 3.1. `M13-F01` — Quản lý Lịch rảnh, Calendar Nội bộ & Cung cấp Khoảng bận Capacity

- **Mục tiêu & Phạm vi:** Tổng hợp lịch rảnh/bận chính xác theo khoảng nửa mở `[start_at, end_at)` lưu UTC cho nhân sự nội bộ và tài nguyên dùng chung (`P0` chạy `100%` trên PostgreSQL theo `GM-07`; đồng bộ lịch ngoài Google/M365 `P1` tắt mặc định qua cờ `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF`), bảo vệ Non-Disclosure cho tài nguyên chia sẻ chéo workspace (`Master L1021, L2880`), và cung cấp khoảng bận cam kết cho `M16-F07` mà không trừ kép ngày nghỉ phép `M22` (`FR25`, `ADR-009`, `GM-03`).
- **Tác nhân & Kích hoạt:** Sales / AM / Điều phối viên / PM mở màn hình Calendar hoặc ngăn kéo đặt lịch gọi `C13-P01 QueryAvailabilityAndCalendarSlots`; module `M16-F07` gọi `C13-P05 ListBookedIntervalsForCapacity`.
- **Tiền điều kiện & Đầu vào bắt buộc:** Phiên giao dịch đã bind đủ `6` GUC `M14.BindDbTransactionContext`; `window_end_utc > window_start_utc` (tối đa `31` ngày/lần truy vấn tương tác); truyền danh sách `principal_ids[]` và/hoặc `resource_ids[]`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Đối chiếu Lịch chuẩn Công ty (`INV-23`):** Hệ thống gọi `M23.ComputeBusinessCalendarShift` theo `branch_id` / `workspace_id` để lấy khung giờ làm việc và ngày nghỉ lễ. Nếu chưa có `System_Calendars = ACTIVE` (`[OPEN-GAP: GAP-16]`, `[OPEN-GAP: W-O03]`), hệ thống vẫn trả các booking hiện hữu lưu UTC hiển thị theo `Asia/Ho_Chi_Minh` kèm `data_freshness_status = 'CALENDAR_POLICY_MISSING'` để UI hiện banner cảnh báo rõ ràng (không tự giả định ca làm việc ngầm).
  2. **Tổng hợp Khoảng bận & Che Dữ liệu Chéo Workspace (`Master L1021, L2880`):** Với `Resources` dùng chung toàn tenant (`Nhóm B-Catalog`, `workspace_id IS NULL`), truy vấn lấy toàn bộ dòng `Resource_Bookings` đang có hiệu lực (`status = 'CONFIRMED'` hoặc `status = 'HOLD' AND hold_expires_at > now()`) giao với cửa sổ truy vấn. Nếu một booking thuộc `workspace_id` khác hoặc `Appointments` mà caller không đạt `M14.EvaluateAccessDecision = ALLOW`, hệ thống **bắt buộc che toàn bộ thông tin nhạy cảm**, trả về `visibility_mode = 'MASKED_SHARED_RESOURCE_BUSY'`, `display_label = 'Busy (Shared Resource)'`, `appointment_id = null`, `subject_id = null`.
  3. **Cung cấp Khoảng bận cho `M16-F07` Chống Trừ Kép (`FR25`, `ADR-009`, `GM-03`):** Tại cổng `C13-P05 ListBookedIntervalsForCapacity`, `M13` chỉ xuất các khoảng bận thuộc `interval_source IN ('CRM_APPOINTMENT', 'RESOURCE_MAINTENANCE')` kèm cờ `excludes_hr_leave = true` để `M16-F07` lấy `M14-F07.gross_available_hours_after_hr_leave` trừ đi giờ họp `M13` mà không bao giờ trừ lặp đơn nghỉ phép `M22`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Truy vấn chỉ đọc (`Read-Only`), không giữ khóa ghi và không phát sự kiện Outbox; kết quả gắn `data_freshness_status` tường minh.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER]` (`3.8.1 L994`, `INV-23`) **Ubiquitous:** `M13-F01` phải lưu trữ mọi mốc thời gian ở chuẩn UTC theo khoảng nửa mở `[start_at, end_at)` (`end_at > start_at`) và quy đổi hiển thị theo múi giờ cấu hình (`Asia/Ho_Chi_Minh` mặc định) kết hợp `M23.System_Calendars` (`R-M13-F01-01`, Test: `M13-T01`).
  - `[MASTER]` + `[PROPOSED]` (`3.8.1 L1021`, `5.18 L2880`, `INV-01`, `INV-02`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **When** nhân sự truy vấn lịch của một tài nguyên dùng chung (`Resources.workspace_id IS NULL`) đang có lịch đặt thuộc workspace hoặc hồ sơ ngoài phạm vi quyền `C14` của người gọi, `M13-F01` phải trả về khoảng thời gian bận với nhãn ẩn danh `"Busy (Shared Resource)"` và ẩn hoàn toàn tên khách, tiêu đề, `appointment_id` cũng như `subject_id` (`R-M13-F01-02`, Test: `M13-T03`).
  - `[MASTER]` + `[PROPOSED]` (`3.10.1 L1148 FR25`, `ADR-009`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **When** cấp dữ liệu khoảng bận qua `C13-P05 ListBookedIntervalsForCapacity` cho `M16-F07`, `M13-F01` chỉ được trả về khoảng bận cuộc hẹn CRM và bảo trì tài nguyên (`excludes_hr_leave = true`), tuyệt đối không trộn lịch nghỉ phép từ `M22` để chống trừ kép công suất nhân sự (`R-M13-F01-03`, Test: `M13-T15`).
  - `[OPEN-GAP: GAP-16]` `[OPEN-GAP: W-O03]` `[OPEN-GAP: GAP-M13-02]` **If** `M23.System_Calendars` chưa có bản ghi `ACTIVE` hoặc cờ `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF`, `M13-F01` phải trả về `data_freshness_status` tương ứng (`CALENDAR_POLICY_MISSING` / `EXTERNAL_SYNC_DISABLED_OR_STALE`) và vẫn cho phép xem các booking nội bộ hiện có theo chuẩn `Fail-Closed` (`R-M13-F01-04`, Test: `M13-T02`, `M13-T19`).

---

### 3.2. `M13-F02` — Đặt Lịch hẹn Gắn Khách hàng, Lead, Deal hoặc Dự án

- **Mục tiêu & Phạm vi:** Cho phép tạo nhanh cuộc hẹn (`<= 4` trường đầu vào trên UI theo `GM-04`) gắn chặt với thực thể nghiệp vụ hợp lệ (`LEAD`, `DEAL`, `PROJECT`, `DELIVERABLE`, `CONTRACT`, `TICKET`, `CONTACT`, `ACCOUNT`), tự động thỏa mãn nghĩa vụ `Deals.next_action_at` trên `M02` khi cuộc hẹn đạt `CONFIRMED` (`GM-03` — xóa bỏ hoàn toàn việc bắt Sales tạo thêm `M16.Tasks` giả), và hỗ trợ nạp lịch hẹn đang chạy sống `CUTOVER_INFLIGHT` (`GM-05`).
- **Tác nhân & Kích hoạt:** Sales / AM / CS / PM gọi `C13-P02 CreateOrHoldAppointmentBooking` từ ngăn kéo Lead/Deal (`M02`), khung hội thoại Inbox (`M03`), màn hình Project (`M16`) hoặc màn hình Calendar (`M13`); Admin di chuyển dữ liệu chạy `intake_mode = 'CUTOVER_INFLIGHT'`.
- **Tiền điều kiện & Đầu vào bắt buộc:** Caller đạt `M14.EvaluateAccessDecision = ALLOW` cho cả hành động tạo `APPOINTMENT` lẫn quyền đọc/tác nghiệp trên `(subject_type, subject_id)`; nếu truyền đồng thời `contact_id` và `account_id` (lịch B2B) thì bắt buộc xác thực liên kết qua `M01.CheckContactAccountRole` (`CX-U01`).
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Kiểm tra Chủ thể & Scope Pháp nhân/Chi nhánh:** Đối chiếu `(subject_type, subject_id)` tồn tại trong cùng `(tenant_id, workspace_id)` (nếu không tồn tại hoặc ngoài quyền thì trả `404 SUBJECT_OR_APPOINTMENT_NOT_FOUND` theo chuẩn Non-Disclosure). Nếu gắn từ hội thoại Inbox (`source_conversation_id IS NOT NULL`), sau khi tạo lịch hệ thống đồng bộ liên kết `subject_type = 'APPOINTMENT'`, `target_entity_id = appointment_id` kèm **`expected_conversation_version`** sang `M03.LinkOrUnlinkBusinessSubject` (`C03-P02` — kiểm CAS `409 CONVERSATION_VERSION_CONFLICT`; riêng tham số `caller_module = 'M13_APPOINTMENT'` dùng khi gửi phản hồi liên miền qua `C03-P03 SendScopedMessageFromDomain`). Đối với lịch họp rà soát gia hạn hợp đồng (`subject_type = 'CONTRACT'`, `CX-U18`, `RV03`), `M13` chỉ nhận mốc thời gian do `AM` hoặc `M08` truyền sang, tuyệt đối không tự hardcode mốc 45/60 ngày hay gán default offset sai basis.
  2. **Ghi nhận Lịch hẹn & Đồng bộ Tự động `Deals.next_action_at` (`GM-03`):** Tạo dòng `Appointments` (`TENTATIVE` nếu `HOLD_TENTATIVE`, `CONFIRMED` nếu `DIRECT_CONFIRM`), `Appointment_Participants` và `Appointment_Lifecycle_Events (Nhóm C)`. Ngay khi đạt `CONFIRMED`, phát sự kiện `M13.AppointmentConfirmed` qua `M23-F12 (Lane 2)` để `M02` tự động cập nhật `Deals.next_action_at = least(coalesce(next_action_at, start_at), start_at)` và `Deals.next_action_state = 'SCHEDULED'` trên `Deal OPEN` mà không ép nhân viên tạo Task trung gian.
  3. **Xử lý Chế độ Chuyển đổi Dữ liệu Sống (`CUTOVER_INFLIGHT` — `GM-05`):** Khi `intake_mode = 'CUTOVER_INFLIGHT'`, cưỡng bức `suppress_automation_on_cutover = true` để tắt bắn tin nhắn *"Xác nhận lịch mới"* trùng lặp ra ngoài cho khách, nhưng vẫn liên kết thỏa ân hạn `72 giờ` `Deals.next_action_at` của các Deal cutover đang mở và đánh dấu tách biệt khỏi mẫu số khách mới tháng Go-Live (`[OPEN-GAP: O01]`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Chống tạo trùng bằng `UNIQUE (tenant_id, workspace_id, actor_id, idempotency_key)` kèm kiểm tra `request_payload_sha256`; ghi `Appointments` + `Appointment_Lifecycle_Events` + `M23.Internal_Outbox_Events` nguyên tử trong `1` giao dịch PostgreSQL (`INV-06`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER]` (`3.8.1 L1002`, `CX-U01`, `INV-02`) **If** người gọi không có quyền truy cập trên `(subject_type, subject_id)` hoặc cặp `(contact_id, account_id)` không có liên kết hợp lệ trên `M01.CheckContactAccountRole`, `M13-F02` phải từ chối lệnh (`404 SUBJECT_OR_APPOINTMENT_NOT_FOUND` hoặc `422 INVALID_CONTACT_ACCOUNT_LINK`) và không tạo lịch mồ côi (`R-M13-F02-01`, Test: `M13-T16`).
  - `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`, `INV-04`, `ADR-009`) **When** một lịch hẹn gắn với `Deal OPEN` đạt trạng thái `CONFIRMED`, `M13-F02` phải phát `M13.AppointmentConfirmed` để tự động thỏa mãn nghĩa vụ `Deals.next_action_at` (`next_action_state = 'SCHEDULED'`) trên `M02` và nghiêm cấm ép người dùng tạo thêm bản ghi `M16.Tasks` giả cho cùng cuộc hẹn (`R-M13-F02-02`, Test: `M13-T04`, `M13-T12`).
  - `[MASTER]` (`9.10 L3769 CX-U18`, `9.13 L3785 RV03`) **Ubiquitous:** `M13-F02` không được hardcode số ngày báo trước gia hạn hợp đồng (như 45 hay 60 ngày) hoặc gán default offset sai basis vòng đời hợp đồng; điều khoản thời hạn thông báo thuộc quyền sở hữu của `M08` (Wave 3) và `M13` chỉ đặt lịch họp review theo tham số được truyền sang (`R-M13-F02-03`, Test: `M13-T16`).
  - `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-05`) **While** nạp lịch hẹn ở chế độ `intake_mode = 'CUTOVER_INFLIGHT'` hoặc `BACKFILL_HISTORY`, `M13-F02` phải bật cứng `suppress_automation_on_cutover = true` để chặn gửi thông báo xác nhận đầu vào trùng lặp cho khách hàng và không cộng vào mẫu số chuyển đổi khách mới tháng Go-Live (`R-M13-F02-04`, Test: `M13-T20`).

---

### 3.3. `M13-F03` — Đặt Phòng họp, Thiết bị, Studio & Bể Ekip Dùng chung

- **Mục tiêu & Phạm vi:** Quản lý danh mục tài nguyên hữu hạn (`Resources` thuộc `Nhóm B-Catalog`) và cấp phát bản ghi đặt chỗ (`Resource_Bookings` thuộc `Nhóm A`) cho cả tài nguyên đơn chiếc độc quyền (`EXCLUSIVE_SINGLE`: phòng họp, phòng studio, máy quay định danh theo serial) lẫn tài nguyên gộp theo số lượng (`POOLED_CAPACITY`: bộ đèn, thiết bị thu âm lưu động, bể ekip sản xuất theo ca), bảo toàn định danh tài nguyên dùng chung qua nhiều workspace trong cùng `tenant_id` (`Master L1021, L2880`).
- **Tác nhân & Kích hoạt:** `Workspace / Branch Admin` cấu hình `M13.Resources` (bao gồm cửa sổ bảo trì `maintenance_windows_json`); Sales / AM / Điều phối viên gửi `resource_requests[]` trong `C13-P02` hoặc `C13-P03`.
- **Tiền điều kiện & Đầu vào bắt buộc:** `Resources.status = 'ACTIVE'` (không nằm trong `archived_at IS NOT NULL` hoặc khung `RESOURCE_MAINTENANCE`); `requested_quantity >= 1` (`= 1` đối với `EXCLUSIVE_SINGLE`); nếu đặt phòng họp có `physical_capacity` chỗ ngồi và truyền `attendee_headcount` thì bắt buộc `attendee_headcount <= physical_capacity`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Phân loại Mô hình Sức chứa (`EXCLUSIVE_SINGLE` vs `POOLED_CAPACITY`):** Mỗi dòng `Resources` khai báo `capacity_mode` và `physical_capacity >= 1`. Tài nguyên dùng chung toàn công ty đặt `workspace_id = NULL` (chia sẻ xuyên các `AGENCY` workspace cùng `tenant_id`), trong khi tài nguyên riêng của một chi nhánh/workspace gắn `branch_id` / `workspace_id` tương ứng.
  2. **Khóa Cấp phát Nguyên tử trên PostgreSQL (`GM-03`, `GM-07`):** Trước khi ghi `Resource_Bookings`, giao dịch DB thực hiện `SELECT id, capacity_mode, physical_capacity FROM Resources WHERE tenant_id = $1 AND id = ANY($2) ORDER BY id FOR UPDATE` (sắp xếp theo `id` tăng dần để triệt tiêu hoàn toàn deadlock khi đặt gói nhiều thiết bị cùng lúc!). Hệ thống tính tổng `SUM(booked_quantity)` của mọi dòng `Resource_Bookings` giao với `tstzrange(start_at, end_at, '[)')` đang ở `status = 'CONFIRMED'` hoặc `(status = 'HOLD' AND hold_expires_at > now())`, đồng thời bổ sung ràng buộc tầng lưu trữ `EXCLUDE USING gist` cho các bản ghi `CONFIRMED` của `EXCLUSIVE_SINGLE`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Khóa dòng `Resources` theo thứ tự `ORDER BY id` + GiST exclusion constraint đảm bảo 2 giao dịch đặt trùng giờ cho cùng phòng/ekip độc quyền luôn tuần tự hóa sạch sẽ: đúng 1 giao dịch thắng (`200 OK`), giao dịch còn lại nhận `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` (`M13-AC01`, `CEO-U21`, `INV-28`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER]` (`3.8.1 L1003, L1024`, `9.9 L3708 CEO-U21`) **When** hai hoặc nhiều yêu cầu đặt chỗ cạnh tranh cùng khung giờ `[start_at, end_at)` làm tổng `booked_quantity` (tính cả `CONFIRMED` và `HOLD` còn hạn `hold_expires_at > now()`) vượt quá `Resources.physical_capacity` hoặc vượt sức chứa chỗ ngồi phòng họp (`attendee_headcount > physical_capacity`), `M13-F03` chỉ được cho phép tối đa các yêu cầu nằm trong sức chứa thành công và phải từ chối yêu cầu vượt ngưỡng với `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` (`R-M13-F03-01`, Test: `M13-T05A`, `M13-T05B`, `M13-T07`).
  - `[MASTER]` (`3.8.1 L1021`, `5.18 L2880`) **Ubiquitous:** Tài nguyên dùng chung (`Resources.workspace_id IS NULL`) phải giữ một định danh duy nhất trên toàn `tenant_id` và kiểm tra xung đột xuyên qua mọi `workspace_id` trong cùng `tenant_id` để ngăn chặn hai workspace đặt đè cùng một phòng họp hoặc ekip vật lý (`R-M13-F03-02`, Test: `M13-T03`, `M13-T05B`).

---

### 3.4. `M13-F04` — Giữ chỗ Tạm (`Hold`), Xác nhận Inline & Phân xử Xung đột Vật lý vs Nhân sự

- **Mục tiêu & Phạm vi:** Cho phép giữ chỗ tạm có thời hạn (`TENTATIVE` + `HOLD` kèm `hold_expires_at`) khi đang chốt giờ với khách, đóng kín lỗ hổng đua lệnh khi cron sweeper chạy trễ bằng kiểm tra inline `hold_expires_at > now()` ngay lúc `Confirm` (`RV04`, `GM-03`), và tách bạch rạch ròi giữa **chặn cứng `409` sức chứa vật lý** với **quyền Manager override có kiểm toán khi trùng lịch nhân sự** (`GM-03`, `Master L1021`).
- **Tác nhân & Kích hoạt:** Sales / AM / Điều phối viên gọi `C13-P02 (HOLD_TENTATIVE)` rồi gọi `C13-P03 (CONFIRM_HOLD)`; `Sales / Delivery Manager` thực hiện xác nhận có `allow_staff_conflict_override = true`; Worker nền `HoldExpirySweeper` dọn các bản ghi `HOLD` quá hạn.
- **Tiền điều kiện & Đầu vào bắt buộc:** Khi giữ chỗ tạm, `hold_ttl_minutes` nằm trong giới hạn policy (`Safe Default [PROPOSED] = 30 phút`, tối đa `1440 phút` theo `[OPEN-GAP: GAP-M13-01]`). Khi `CONFIRM_HOLD`, truyền `expected_row_version` và `expected_schedule_version`; nếu truyền `allow_staff_conflict_override = true` thì caller bắt buộc có quyền Manager/Coordinator trên `M14` và `staff_conflict_override_reason` không rỗng.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Kiểm Inline `hold_expires_at > now()` Lúc `Confirm` (`RV04`, `GM-03`):** Khi nhận lệnh `CONFIRM_HOLD`, hệ thống khóa dòng `Resources` (`ORDER BY id FOR UPDATE`) và dòng `Appointments` (`FOR UPDATE`), kiểm tra trực tiếp mệnh đề `Resource_Bookings.status = 'HOLD' AND Resource_Bookings.hold_expires_at > now()`. Nếu `hold_expires_at <= now()` (kể cả khi worker dọn nền chưa chạy tới), giao dịch lập tức đánh dấu bản ghi hold cũ sang `EXPIRED` (ghi sự kiện vòng đời + nhả slot cho người khác) và trả mã lỗi `409 HOLD_ALREADY_EXPIRED` giữ nguyên bản nháp trên màn hình để nhân viên chọn lại giờ.
  2. **Chặn Cứng Sức chứa Vật lý vs Override Trùng lịch Nhân sự (`GM-03`, `CEO-U21`):**
     - Nếu bất kỳ phòng họp, studio, thiết bị hay bể ekip vật lý nào không đủ `physical_capacity` tại khung giờ yêu cầu: **chặn cứng `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` đối với MỌI vai trò** (kể cả Manager hay CEO — vật lý không thể nhân đôi).
     - Nếu tài nguyên vật lý đủ chỗ nhưng một hoặc nhiều nhân sự nội bộ (`INTERNAL_USER` có `participant_role IN ('HOST', 'REQUIRED_STAFF')`) đã có lịch `CONFIRMED` chồng lấn: với nhân viên thường hoặc khi `allow_staff_conflict_override = false`, trả `409 STAFF_SCHEDULE_CONFLICT_OVERRIDEABLE` kèm danh sách khoảng bận; khi `Manager / Điều phối` gửi `allow_staff_conflict_override = true` kèm `staff_conflict_override_reason`, hệ thống cho phép lưu `CONFIRMED`, gắn `staff_conflict_overridden = true` và ghi bản ghi kiểm toán bất biến vào `M23.Audit_Logs`.
  3. **Worker Dọn Nền `HoldExpirySweeper` (`M13-AC02`, `GM-07`):** Chạy định kỳ trong `1` giao dịch PostgreSQL ngắn (`SELECT ... FROM Resource_Bookings WHERE status = 'HOLD' AND hold_expires_at <= now() FOR UPDATE SKIP LOCKED LIMIT 100`), chuyển sang `EXPIRED` (và chuyển `Appointments` `TENTATIVE` tương ứng sang `CANCELLED` với `reason_code = 'HOLD_TTL_EXPIRED'`), đồng thời phát `M13.ResourceHoldExpiredOrReleased` trên `Lane 2`. Vì không mở kết nối mạng ngoài trong lúc giữ khóa DB, sweeper không sinh trạng thái lơ lửng cần 3 pha `http_attempted_at`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Khóa dòng `Resources` + kiểm inline `hold_expires_at > now()` loại bỏ `100%` race condition giữa `Confirm` muộn, đặt mới của người thứ hai và `HoldExpirySweeper` (`RV04`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER]` + `[PROPOSED]` (`3.8.1 L1004, L1025`, `9.13 L3786 RV04`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **When** người dùng gửi lệnh `CONFIRM_HOLD` tại thời điểm `now() >= hold_expires_at` (dù cron sweeper chưa kịp quét), `M13-F04` phải kiểm inline `hold_expires_at > now()` dưới khóa nguyên tử PostgreSQL, từ chối xác nhận với mã `409 HOLD_ALREADY_EXPIRED` và giải phóng slot đó cho yêu cầu hợp lệ khác (`R-M13-F04-01`, Test: `M13-T06A`, `M13-T06B`).
  - `[MASTER]` + `[PROPOSED]` (`3.8.1 L1021`, `9.9 L3708 CEO-U21`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **If** yêu cầu đặt hoặc xác nhận lịch vượt sức chứa vật lý của phòng họp/thiết bị/studio, `M13-F04` phải chặn cứng `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED` không cho phép bất kỳ vai trò nào override (`R-M13-F04-02`, Test: `M13-T07`).
  - `[MASTER]` + `[PROPOSED]` (`3.8.1 L1021`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **Where** chỉ phát sinh trùng lịch cá nhân của nhân sự tham gia trong khi tài nguyên vật lý vẫn đủ chỗ, `M13-F04` phải cảnh báo `409 STAFF_SCHEDULE_CONFLICT_OVERRIDEABLE` đối với nhân viên thường và chỉ cho phép `Manager / Điều phối` ghi đè khi truyền `allow_staff_conflict_override = true` kèm `staff_conflict_override_reason` bắt buộc và ghi vào `M23.Audit_Logs` (`R-M13-F04-03`, Test: `M13-T08`).
  - `[MASTER]` (`3.8.1 L1025 M13-AC02`, `[OPEN-GAP: GAP-M13-01]`) **When** một bản ghi `HOLD` vượt quá `hold_expires_at` mà chưa được xác nhận, `HoldExpirySweeper` phải chuyển trạng thái sang `EXPIRED`, ghi `Appointment_Lifecycle_Events` và phát `M13.ResourceHoldExpiredOrReleased` (`R-M13-F04-04`, Test: `M13-T06A`).

#### Luồng chi tiết Tầng 2 (`UF-M13-02`): Giữ chỗ Nguyên tử, Đua lệnh `Confirm` khi `Hold` hết hạn (`RV04`) & Phân xử Sức chứa Vật lý vs Nhân sự

```mermaid
flowchart TD
  subgraph SG_U2_ACT["Vai trò: Sales / Điều phối viên (A & B cạnh tranh cùng khung giờ)"]
    U2_S00(["Bắt đầu: Gửi lệnh C13-P02 hoặc C13-P03 (CONFIRM_HOLD)"]) --> U2_S01["U2_S01: Khóa dòng Resources (ORDER BY id FOR UPDATE) trong Tx ngắn"]
    U2_S04["U2_S04: Bảo toàn nguyên vẹn Draft trên UI, gợi ý slot trống liền kề"]
  end

  subgraph SG_U2_MGR["Vai trò: Sales / Delivery Manager (Chỉ xử lý trùng lịch nhân sự)"]
    U2_W01{{"U2_W01: Xem chi tiết trùng lịch nhân sự & nhập staff_conflict_override_reason"}}
    U2_W01 -- "Không duyệt" --> U2_S04
  end

  subgraph SG_U2_SYS["Hệ thống: M13 Atomic Lock Gate (PostgreSQL)"]
    U2_S01 --> U2_G01{"U2_G01: Là lệnh CONFIRM_HOLD trên bản ghi HOLD cũ?"}
    U2_G01 -- "Có & hold_expires_at <= now() (RV04)" --> U2_B01[["U2_B01: Đánh dấu EXPIRED & trả 409 HOLD_ALREADY_EXPIRED (nhường slot cho người sau)"]]
    U2_B01 --> U2_S04
    U2_G01 -- "Hợp lệ hoặc Đặt mới" --> U2_G02{"U2_G02: Tổng booked_quantity (CONFIRMED + HOLD còn hạn) <= physical_capacity?"}
    U2_G02 -- "Vượt sức chứa vật lý / Đụng phòng" --> U2_B02[["U2_B02: Chặn cứng 409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED (cấm mọi Override)"]]
    U2_B02 --> U2_S04
    U2_G02 -- "Đủ sức chứa vật lý" --> U2_G03{"U2_G03: Có nhân sự HOST/REQUIRED_STAFF trùng lịch CONFIRMED khác?"}
    U2_G03 -- "Trùng lịch & chưa có Manager Override" --> U2_B03["U2_B03: Trả 409 STAFF_SCHEDULE_CONFLICT_OVERRIDEABLE & chuyển Manager"]
    U2_B03 --> U2_W01
    U2_G03 -- "Không trùng lịch nhân sự" --> U2_S05["U2_S05: Ghi CONFIRMED + phát M13.AppointmentConfirmed (Lane 2)"]
    U2_W01 -- "Manager duyệt kèm lý do" --> U2_S06["U2_S06: Ghi M23.Audit_Logs + gắn staff_conflict_overridden = true"]
    U2_S06 --> U2_S05
  end

  U2_S05 --> U2_S99(["Kết thúc: 200 OK - Slot được khóa an toàn 100%"])
```

---

### 3.5. `M13-F05` — Nhắc lịch `Fire-at-Due`, Đổi lịch & Hủy lịch (`M13-AC03`)

- **Mục tiêu & Phạm vi:** Quản lý hàng đợi nhắc lịch ngay tại bảng `M13.Appointment_Reminders` theo mô hình **`fire-at-due`** (`GM-03`), đảm bảo khi đổi lịch (`RESCHEDULE`) hoặc hủy lịch (`CANCEL`) hệ thống hủy tức thì **`100%` lời nhắc cũ** ngay trong cùng giao dịch PostgreSQL (`M13-AC03`) mà không cần can thiệp ngược vào `C19.CancelStaleDomainOutboundIntents`; đồng thời tôn trọng tuyệt đối `Quiet Hours` của `M23.System_Calendars` (`INV-23`), cổng tuân thủ `M20.EvaluateOutboundCompliance` (`FR34`) và quy tắc cấm trộn tên giả `"Provisional #..."` (`GM-04`).
- **Tác nhân & Kích hoạt:** Sales / AM / CS / Điều phối viên gọi `C13-P03 (RESCHEDULE | CANCEL)` kèm `reason_code` chuẩn từ `M23.Shared_Dictionaries`; Worker nội bộ `DueReminderDispatchWorker` quét các dòng `Appointment_Reminders` đến hạn `fire_due_at <= now()`.
- **Tiền điều kiện & Đầu vào bắt buộc:** Cuộc hẹn đang ở `TENTATIVE` (chỉ `CANCEL`) hoặc `CONFIRMED` (`RESCHEDULE | CANCEL`), khớp `(expected_row_version, expected_schedule_version)`, có `reason_code` hợp lệ. Để worker tự động gửi nhắc khách qua kênh ngoài, bắt buộc có `M23.Policy_Versions = ACTIVE` cho lịch nhắc và `M23.System_Calendars = ACTIVE` (`[OPEN-GAP: GAP-07]`, `[OPEN-GAP: W-O03]`, `[OPEN-GAP: GAP-M13-01]`).
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Đổi lịch (`RESCHEDULE`) & Hủy lịch (`CANCEL`) Nguyên tử `100%` (`M13-AC03`, `GM-03`):**
     - Trong cùng `1` giao dịch PostgreSQL ACID: tăng `Appointments.schedule_version = schedule_version + 1`, thực thi câu lệnh `UPDATE Appointment_Reminders SET status = 'CANCELLED_BY_RESCHEDULE_OR_CANCEL', updated_at = now() WHERE tenant_id = $1 AND workspace_id = $2 AND appointment_id = $3 AND status = 'SCHEDULED' AND schedule_version < $new_schedule_version`, giải phóng các dòng `Resource_Bookings` cũ sang `RELEASED` (và đặt khóa nguyên tử mới nếu `RESCHEDULE`), tạo các dòng `Appointment_Reminders (SCHEDULED)` mới gắn `schedule_version` mới (nếu `RESCHEDULE` và không bật `suppress_automation_on_cutover`), rồi phát `M13.AppointmentRescheduledOrCancelled` trên `Lane 2`.
     - Khi `M02` nhận `M13.AppointmentRescheduledOrCancelled`: nếu là `RESCHEDULE` thì cập nhật lại `Deals.next_action_at`; nếu là `CANCEL` làm `Deal OPEN` không còn bất kỳ Task mở hay lịch `M13 Confirmed` tương lai nào, `M02` chuyển `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'` để nhắc tạo bước tiếp theo mà không báo quá hạn giả (`GM-03`, `GM-04`).
  2. **Worker Đẩy Nhắc Đến hạn (`DueReminderDispatchWorker` — `Fire-at-Due`):**
     - Quét `Appointment_Reminders` có `status = 'SCHEDULED' AND fire_due_at <= now()` bằng `SELECT ... FOR UPDATE SKIP LOCKED`. Kiểm tra lại ngay dưới khóa: nếu `Appointments.status != 'CONFIRMED'` hoặc `Appointments.schedule_version != reminder.schedule_version` thì hủy an toàn không gửi.
     - Kiểm tra `M23.ComputeBusinessCalendarShift`: nếu thời điểm hiện tại rơi vào `Quiet Hours` thì dời `fire_due_at` sang đầu khung giờ cho phép kế tiếp (nếu đầu khung giờ đó đã `>= Appointments.start_at` thì đánh dấu `SKIPPED_QUIET_HOURS_OR_NO_POLICY` không gửi nhắc trễ vô nghĩa).
     - Với lời nhắc gửi khách hàng (`recipient_kind = 'EXTERNAL_CONTACT'`): gọi `M20.EvaluateOutboundCompliance` (kiểm `M20.Endpoint_Suppressions` & `message_category = 'TRANSACTIONAL_TICKET_OR_APPOINTMENT'` theo `FR34`); nếu hợp lệ, kết xuất mẫu từ `M23.Shared_Templates` (nếu tên khách đang là `"Provisional #..."` thì tự thay bằng lời chào an toàn `"Quý khách"` theo `GM-04` `OM-G06`) và gọi `M19.EnqueueOutboundIntent` (`Lane 2`, để `M19` thực thi gửi mạng ngoài có `lease_token` fencing 3 pha `INV-26`). Với nhân sự nội bộ (`INTERNAL_STAFF`), đẩy sang `M24.EnqueueInternalNotificationDispatch`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Khóa `(appointment_id, schedule_version, reminder_offset_minutes, recipient_kind, recipient_id)` chống tạo lời nhắc trùng; mọi lệnh gửi mạng ngoài ủy thác sang `C19` (`INV-26`) kèm `idempotency_key = "m13-rem-" || reminder_id`.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER]` + `[PROPOSED]` (`3.8.1 L1022, L1026 M13-AC03`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **When** cuộc hẹn bị đổi giờ (`RESCHEDULE`) hoặc hủy (`CANCEL`), `M13-F05` phải tăng `schedule_version` và hủy tức thì `100%` bản ghi `Appointment_Reminders` ở `schedule_version` cũ ngay trong cùng giao dịch PostgreSQL trước khi tạo lịch nhắc mới (`R-M13-F05-01`, Test: `M13-T09`).
  - `[MASTER]` (`3.8.1 L1022`, `FR34`, `INV-23`) **When** đến hạn `fire_due_at` của lời nhắc khách hàng, `M13-F05` phải kiểm tra đồng thời khung `Quiet Hours` trên `M23.ComputeBusinessCalendarShift` và cổng `M20.EvaluateOutboundCompliance`; nếu vi phạm chặn gửi thì đánh dấu `SUPPRESSED_BY_PRIVACY` không đẩy sang `M19` (`R-M13-F05-02`, Test: `M13-T10`, `M13-T11`).
  - `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-04`, `OM-G06`) **If** hồ sơ `Contact` nhận thông báo xác nhận/đổi/hủy/nhắc lịch đang mang nhãn định danh tạm `"Provisional #..."`, `M13-F05` phải chặn trộn chuỗi tạm này vào nội dung gửi khách và thay thế bằng danh xưng trung tính an toàn (`"Quý khách"`) (`R-M13-F05-03`, Test: `M13-T11`).
  - `[OPEN-GAP: GAP-07]` `[OPEN-GAP: W-O03]` `[OPEN-GAP: GAP-M13-01]` **If** chưa có `M23.Policy_Versions = ACTIVE` cho lịch nhắc hoặc chưa kích hoạt `M23.System_Calendars = ACTIVE`, `M13-F05` phải khóa bắn nhắc tự động ra kênh ngoài theo chuẩn `Fail-Closed` (`SKIPPED_QUIET_HOURS_OR_NO_POLICY`) và hiển thị trạng thái chưa cấu hình trên UI (`R-M13-F05-04`, Test: `M13-T10`).

#### Luồng chi tiết Tầng 2 (`UF-M13-03`): Đổi / Hủy lịch & Hủy Tức thì `100%` Lời nhắc Cũ theo Mô hình `Fire-at-Due` (`M13-AC03`)

```mermaid
flowchart TD
  subgraph SG_U3_USER["Vai trò: Sales / AM / CS (Đổi hoặc Hủy lịch hẹn)"]
    U3_S00(["Bắt đầu: Bấm Đổi lịch hoặc Hủy lịch trên cuộc hẹn CONFIRMED"]) --> U3_S01["U3_S01: Chọn khung giờ mới (nếu Reschedule) & bắt buộc chọn reason_code"]
    U3_S03["U3_S03: Giữ nguyên Draft thay đổi khi lệch expected_version hoặc đụng phòng mới"] --> U3_S01
  end

  subgraph SG_U3_TX["Hệ thống: Giao dịch PostgreSQL Nguyên tử tại M13 (C13-P03)"]
    U3_S01 --> U3_G01{"U3_G01: Khớp expected_row_version & slot mới đủ sức chứa?"}
    U3_G01 -- "Stale version / Đụng phòng 409" --> U3_S03
    U3_G01 -- "Hợp lệ" --> U3_S04["U3_S04: Tăng schedule_version + 1, nhả Resource_Bookings cũ & hủy 100% Appointment_Reminders cũ"]
    U3_S04 --> U3_G02{"U3_G02: Là lệnh RESCHEDULE hay CANCEL?"}
    U3_G02 -- "CANCEL" --> U3_S05["U3_S05: Chuyển CANCELLED + phát M13.AppointmentRescheduledOrCancelled"]
    U3_G02 -- "RESCHEDULE" --> U3_S06["U3_S06: Khóa slot mới + xếp Appointment_Reminders mới (SCHEDULED) ở schedule_version mới"]
  end

  subgraph SG_U3_WORKER["Hệ thống: DueReminderDispatchWorker (Khi đến mốc fire_due_at)"]
    U3_S06 --> U3_G03{"U3_G03: Đến fire_due_at: kiểm System_Calendars Quiet Hours & C20 Compliance?"}
    U3_G03 -- "Thiếu Policy ACTIVE / Bị Suppressed" --> U3_B01[["U3_B01: Ghi SKIPPED / SUPPRESSED_BY_PRIVACY (không gửi lậu ra M19)"]]
    U3_G03 -- "Rơi vào Quiet Hours" --> U3_S07["U3_S07: Lùi fire_due_at sang đầu ca làm việc hợp lệ kế tiếp (hoặc bỏ qua nếu quá start_at)"]
    U3_G03 -- "Hợp lệ & đã lọc bỏ Provisional #" --> U3_S08["U3_S08: Gọi C19.EnqueueOutboundIntent (khách) & C24 Notification (nhân sự)"]
  end

  U3_S05 -. "M02 cập nhật Deals.next_action_state" .-> U3_S99(["Kết thúc: 0 lời nhắc cũ lọt ra ngoài & đồng bộ phễu M02"])
  U3_S08 --> U3_S99
```

---

### 3.6. `M13-F06` — Ghi nhận Kết quả Cuộc hẹn (`Completed` / `No-Show`) & Liên thông `My Work` / `M02`

- **Mục tiêu & Phạm vi:** Ghi nhận kết quả bất biến sau cuộc hẹn (`COMPLETED` hoặc `NO_SHOW` kèm bên vắng mặt `no_show_party`) ngay từ màn hình Calendar `M13`, ngăn kéo Deal `M02` hoặc danh sách công việc cá nhân `My Work` (`W-F03` `source_type = 'CRM_APPOINTMENT'` theo `ADR-009`), tự động phát sự kiện sinh bản ghi `M02.Activities (activity_type = 'MEETING')` xóa bỏ nhập liệu kép cho Sales (`GM-03`), và bảo vệ quyền xóa PII đa chủ thể trên `Appointment_Outcomes` bằng khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` (`GM-05`, `INV-27`).
- **Tác nhân & Kích hoạt:** `Host / Owner / Required Staff / Coordinator` gọi `C13-P04 RecordAppointmentOutcome` (`caller_surface: M13_CALENDAR | M02_SALES | M16_MY_WORK`); Worker `privacy_erasure_system_role` tiêu thụ `M20.SubjectErasureExecuted` và `M20.LegalHoldChanged` trên `Lane 3`.
- **Tiền điều kiện & Đầu vào bắt buộc:** `Appointments.status = 'CONFIRMED'`, khớp `expected_row_version`, `outcome_summary_text` không rỗng (`1..4000` ký tự); nếu `outcome_status = 'NO_SHOW'` bắt buộc chọn `no_show_party` (`CLIENT | INTERNAL_STAFF | BOTH`); nếu đính kèm tệp ảnh/biên bản `alternative_evidence_asset_id` thì tệp phải qua `M23.Assets` đạt `scan_status = 'CLEAN'`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Ghi nhận Bất biến & Băm Nguyên bản (`Appointment_Outcomes`):** Chèn bản ghi `Appointment_Outcomes` (`Nhóm A Content-Immutable` — DB trigger chặn `app_runtime_role` và `worker_runtime_role` thực hiện `UPDATE/DELETE` nội dung đã chốt), tính `content_sha256` nguyên bản, chuyển `Appointments.status` sang `COMPLETED` hoặc `NO_SHOW`, chuyển các `Resource_Bookings` liên kết sang `COMPLETED` (hoặc `RELEASED` nếu kết thúc sớm), hủy mọi `Appointment_Reminders` còn sót, và phát `M13.AppointmentOutcomeRecorded` trên `Lane 2`.
  2. **Tự động Sinh `M02.Activities` & Cập nhật `Deals.next_action_state` (`GM-03`, `GM-04`):** Khi `M02` nhận `M13.AppointmentOutcomeRecorded` cho cuộc hẹn gắn `LEAD` hoặc `DEAL`, `M02` tự động tạo `M02.Activities (activity_type = 'MEETING', is_substantial_contact = (outcome_status == 'COMPLETED'))` theo khóa idempotent `provider_event_id = "m13-outcome-" || appointment_outcome_id`, đồng thời nếu `Deal OPEN` chưa có cuộc hẹn `Confirmed` hay `M16.Tasks` kế tiếp thì đặt `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'` để nhắc Sales lên bước tiếp theo.
  3. **Scrub PII Đa Chủ thể Khóa Dòng `SELECT ... FOR UPDATE` trên `Lane 3` (`GM-05`, `INV-27`, đóng `GAP-M16-07`):** Khi nhận `M20.SubjectErasureExecuted`, duy nhất role `privacy_erasure_system_role` chạy trên `Lane 3` mở giao dịch ngắn thực thi `SELECT ... FROM Appointment_Outcomes WHERE ... FOR UPDATE`:
     - Nếu `cardinality(active_legal_hold_ids) > 0`: nối `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]` để tự động quét xóa bù ngay khi nhận `M20.LegalHoldChanged` làm `cardinality(active_legal_hold_ids) == 0`.
     - Nếu `cardinality(active_legal_hold_ids) == 0` và chưa có `deletion_ledger_id` trong `redacted_deletion_ledger_ids`: tuần tự che PII của chủ thể cần xóa trong `outcome_summary_text`, nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, giữ nguyên bất biến `content_sha256` gốc và tính lại `redacted_content_sha256` (nghiêm cấm dùng cờ khóa 1 lần `privacy_redacted_at IS NULL`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** `UNIQUE (tenant_id, workspace_id, appointment_id)` trên `Appointment_Outcomes` + `expected_row_version` đảm bảo mỗi cuộc hẹn chỉ chốt kết quả 1 lần; lệnh lặp cùng `idempotency_key` trả `200 OK` cũ.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER]` + `[PROPOSED]` (`3.8.1 L1006`, `ADR-009`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`) **When** người dùng ghi nhận kết quả `COMPLETED` hoặc `NO_SHOW` qua `C13-P04` (từ Lịch, Deal hoặc `My Work`), `M13-F06` phải lưu `Appointment_Outcomes` kèm `content_sha256` bất biến và phát `M13.AppointmentOutcomeRecorded` để `M02` tự động sinh `M02.Activities (MEETING)` mà không bắt người dùng nhập tay lần hai (`R-M13-F06-01`, Test: `M13-T12`).
  - `[MASTER]` (`3.8.1 L1027 M13-AC04`) **Ubiquitous:** Thiếu dữ liệu tọa độ GPS không bao giờ được làm thất bại lệnh ghi nhận `COMPLETED` hoặc bị hệ thống tự động suy diễn thành `NO_SHOW` (`R-M13-F06-02`, Test: `M13-T14`).
  - `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-05`, `INV-27`) **When** xử lý xóa dữ liệu cá nhân đa chủ thể trên `Appointment_Outcomes` (và `Field_Checkin_Evidences`), `privacy_erasure_system_role` trên `Lane 3` bắt buộc lấy khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn, theo dõi từng lệnh qua `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc, tính lại `redacted_content_sha256`, và xếp hàng `pending_erasure_ledger_ids[]` nếu bản ghi đang vướng `active_legal_hold_ids` (`R-M13-F06-03`, Test: `M13-T18A`, `M13-T18B`).

#### Luồng chi tiết Tầng 2 (`UF-M13-04`): Ghi nhận Kết quả từ `My Work` / Deal, Nhánh Bằng chứng Thay thế Không Phạt GPS (`M13-AC04`) & Scrub `Lane 3`

```mermaid
flowchart TD
  subgraph SG_U4_ACT["Vai trò: Sales / Nhân sự Thực thi (Trên My Work W-F03, Deal hoặc Lịch)"]
    U4_S00(["Bắt đầu: Bấm Hoàn tất hoặc Báo No-Show cho mục CRM_APPOINTMENT"]) --> U4_S01["U4_S01: Chọn COMPLETED / NO_SHOW, nhập biên bản tóm tắt (+ đính kèm ảnh CLEAN nếu cần)"]
    U4_S03["U4_S03: Bảo toàn nguyên vẹn nội dung biên bản nháp khi lỗi mạng hoặc lệch version"] --> U4_S01
  end

  subgraph SG_U4_M13["Hệ thống: M13 Outcome Gate (C13-P04)"]
    U4_S01 --> U4_G01{"U4_G01: Gửi kèm gps_checkin_payload_p2 khi ENABLE_M13_GPS_CHECKIN_P2 == OFF?"}
    U4_G01 -- "Có gửi GPS trái cờ SL03" --> U4_B01[["U4_B01: Chặn 403 FEATURE_FLAG_DISABLED (không lưu tọa độ lậu)"]]
    U4_B01 --> U4_S03
    U4_G01 -- "Hợp lệ (gps == null ở SL03, không phạt thiếu GPS theo M13-AC04)" --> U4_G02{"U4_G02: Trạng thái == CONFIRMED & khớp expected_row_version?"}
    U4_G02 -- "Lệch version 409" --> U4_S03
    U4_G02 -- "Hợp lệ" --> U4_S04["U4_S04: Chèn Appointment_Outcomes (content_sha256 bất biến) & chốt Appointments"]
    U4_S04 -. "Bàn giao C13: M13.AppointmentOutcomeRecorded (Lane 2)" .-> U4_S05["U4_S05: M02 tự sinh Activities (MEETING) & đóng mục trên My Work (M24-F06)"]
  end

  subgraph SG_U4_PRIV["Hệ thống: Lane 3 Privacy Erasure Worker (M20 -> M13 INV-27)"]
    U4_S05 -. "Khi có M20.SubjectErasureExecuted" .-> U4_G03{"U4_G03: Khóa dòng SELECT ... FOR UPDATE & kiểm active_legal_hold_ids?"}
    U4_G03 -- "Đang giữ Legal_Hold (> 0)" --> U4_W01{{"U4_W01: Ghi vào pending_erasure_ledger_ids[] chờ tự xóa bù khi gỡ Hold"}}
    U4_G03 -- "Hold == 0" --> U4_S06["U4_S06: Scrub PII tuần tự, giữ content_sha256 gốc & cập nhật redacted_content_sha256"]
  end

  U4_S05 --> U4_S99(["Kết thúc: Kết quả cuộc hẹn đồng bộ không cần nhập kép"])
```

---

### 3.7. `M13-F07` — Check-in Tọa độ GPS Thực địa Tùy chọn (`P2 — Khóa Cứng OFF trong SL03`)

- **Mục tiêu & Phạm vi:** Định nghĩa ranh giới an toàn quyền riêng tư và chống lạm dụng giám sát đối với tính năng Check-in hiện trường (`P2`): **giữ cứng ở trạng thái `ENABLE_M13_GPS_CHECKIN_P2 = OFF` xuyên suốt toàn bộ lát cắt `SL03`** (`GM-03`, `GM-07`). Trong thiết kế Schema-Complete (`INV-15`), khi và chỉ khi Chủ dự án mở cờ `P2` sau `SL03`, hệ thống chỉ thu thập tọa độ **1 điểm tại thời điểm nhân sự chủ động bấm Check-in trong khung giờ hẹn**, tuyệt đối cấm theo dõi vị trí nền liên tục và luôn bảo đảm nhánh bằng chứng thay thế không phạt nhân sự (`M13-AC04`).
- **Tác nhân & Kích hoạt:** Nhân sự đi hiện trường (khảo sát địa điểm, quay chụp ngoại cảnh) thao tác trên ứng dụng di động khi cờ `ENABLE_M13_GPS_CHECKIN_P2 = ON` (sau `SL03`); `Delivery / Sales Manager` xác nhận bằng chứng thay thế nếu nhân sự từ chối cấp quyền GPS hoặc sóng GPS sai lệch.
- **Tiền điều kiện & Đầu vào bắt buộc:** Cờ `M23.Feature_Flag_Configs (ENABLE_M13_GPS_CHECKIN_P2) = ON`, đã có `M20.Retention_Policies (domain = 'GPS_LOCATION') = ACTIVE` và thông số `geofence_tolerance_meters` đã phê duyệt (`[OPEN-GAP: GAP-M13-03]`, `[OPEN-GAP: GAP-M20-02]`). Trong `SL03`, mọi lệnh chạm endpoint GPS đều bị từ chối ngay ở cửa ngõ.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Cổng Khóa Feature Flag tại `SL03` (`GM-03`, `GM-07`, `RV20`):** Khi `ENABLE_M13_GPS_CHECKIN_P2 = OFF`, nút Check-in GPS ẩn hoàn toàn trên UI và cổng API trả `403 FEATURE_FLAG_DISABLED` nếu có request gọi thẳng.
  2. **Nguyên tắc Bảo vệ Quyền riêng tư & Nhánh Thay thế Khi Bật `P2` Sau `SL03` (`Master 3.8.1 L1018–1027`, `M13-AC04`):**
     - Chỉ cho phép ghi `Field_Checkin_Evidences` trong cửa sổ `[start_at - pre_checkin_grace, end_at + post_checkin_grace]` của cuộc hẹn `CONFIRMED` khi người dùng bấm xác nhận rõ ràng (`checkin_mode = 'GPS_POINT_VOLUNTARY'`).
     - Nếu thiết bị không có GPS, sai số lớn hoặc nhân sự từ chối chia sẻ vị trí: nhân sự chọn `checkin_mode = 'REFUSED_OR_UNAVAILABLE_FALLBACK'`, nhập `refusal_or_mismatch_reason` và đính kèm `alternative_evidence_asset_id` (ảnh chụp biên bản/hiện trường đạt `M23.Assets = CLEAN`) để Manager xác nhận — hệ thống ghi nhận cuộc hẹn `COMPLETED` bình thường, tuyệt đối không tự đánh dấu `NO_SHOW`.
     - Dữ liệu tọa độ gắn `retention_expires_at` để worker `M20-F06` tự động ẩn danh/xóa khi hết hạn lưu giữ (ngoài `Legal_Hold`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Khóa `idempotency_key` theo lượt check-in; tuân thủ cùng cơ chế khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` (`INV-27`) khi xóa dữ liệu chủ thể.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME` `GM-03`, `GM-07`, `RV20`, `[OPEN-GAP: GAP-M13-03]`) **While** cờ `ENABLE_M13_GPS_CHECKIN_P2 = OFF` (mặc định cứng trong toàn bộ `SL03`) hoặc `M20.Retention_Policies (GPS_LOCATION)` chưa đạt `ACTIVE`, `M13-F07` phải đóng hoàn toàn UI/API thu thập tọa độ GPS (`403 FEATURE_FLAG_DISABLED`) theo chuẩn `Fail-Closed` (`R-M13-F07-01`, Test: `M13-T13`).
  - `[MASTER]` (`3.8.1 L1018–1027`, `M13-AC04`) **Where** tính năng `M13-F07` được bật ở giai đoạn sau `SL03`, `M13-F07` chỉ được thu thập tọa độ điểm tại thời điểm thao tác trong khung giờ làm việc (cấm theo dõi nền liên tục) và phải cho phép hoàn tất cuộc hẹn qua nhánh bằng chứng thay thế + xác nhận của Manager khi người dùng từ chối hoặc thiếu GPS (`R-M13-F07-02`, Test: `M13-T14`).

---

## 4. Data/API

### 4.1. Mô hình Dữ liệu Logic (`ERD Scoped`) & Kiểm soát Phạm vi (`C14` `6` GUCs)

- Toàn bộ bảng `Nhóm A` của `M13` bắt buộc mang đầy đủ cột phạm vi chuẩn theo `ADR-004`: **`tenant_id uuid NN`**, **`workspace_id uuid NN`**, **`branch_id uuid NN`**, **`legal_entity_id uuid NN`** (ở giai đoạn hiện tại dùng `default_legal_entity_id` thống nhất của `1` pháp nhân `2` chi nhánh theo `GM-08`, giữ nguyên cột để sẵn sàng mở rộng), và **`business_line_id uuid NULL`**. Riêng bảng `Resources` thuộc **`Nhóm B-Catalog`** cho phép `workspace_id uuid NULL` để định danh tài nguyên vật lý dùng chung xuyên các workspace trong cùng `tenant_id` (`Master L1021, L2880`).
- Mọi kết nối DB thực thi dưới `M14.BindDbTransactionContext` thiết lập đủ **`6` GUC Canonical**: `app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode` kèm `FORCE ROW LEVEL SECURITY` (`INV-13`).

```mermaid
erDiagram
  Resources ||--o{ Resource_Bookings : "cấp phát slot nguyên tử"
  Appointments ||--o{ Appointment_Participants : "danh sách người dự & override"
  Appointments ||--o{ Resource_Bookings : "giữ chỗ HOLD / CONFIRMED"
  Appointments ||--o{ Appointment_Reminders : "hàng đợi nhắc fire-at-due"
  Appointments ||--o| Appointment_Outcomes : "kết quả bất biến COMPLETED / NO_SHOW"
  Appointments ||--o{ Field_Checkin_Evidences : "bằng chứng thực địa P2 OFF ở SL03"
  Appointments ||--o{ Appointment_Lifecycle_Events : "Nhóm C sổ sự kiện vòng đời"
```

### 4.2. Từ điển Thực thể & Phân nhóm Kế thừa (`ADR-004` — `1 bảng = 1 dòng`)

Tách toàn bộ thực thể của `M13` thành **`8` bảng độc lập (`1 bảng = 1 dòng`)** tuân thủ nghiêm ngặt `ADR-004` và `INV-27` (ở lát cắt `SL03` kích hoạt `7` bảng đầu và giữ bảng số `7` `Field_Checkin_Evidences` khóa sau cờ `P2 OFF` theo `GM-07`):

| # | Tên bảng độc lập (M13) | Mã ENTITY & Nguồn | Các cột chuyên biệt & Kiểu dữ liệu | Nhóm kế thừa & Ràng buộc (ADR-004) |
|---|---|---|---|---|
| 1 | `Resources` | `ENTITY-L2880` (`[MASTER]` `5.18 L2880`, `3.8.1 L1003, L1021`) | `resource_code varchar(64) NN`, `name varchar(255) NN`, `resource_type varchar(32) NN` (`ROOM \| STUDIO \| EQUIPMENT \| CREW_POOL`), `capacity_mode varchar(24) NN` (`EXCLUSIVE_SINGLE \| POOLED_CAPACITY`), `physical_capacity int NN CHECK (physical_capacity >= 1)`, `location_branch_id uuid NULL`, `maintenance_windows_json jsonb NOT NULL DEFAULT '[]'`, `status varchar(24) NN` (`ACTIVE \| INACTIVE_MAINTENANCE`) | **`Nhóm B-Catalog`**: kế thừa `id`, `tenant_id NN`, `workspace_id uuid NULL` *(chia sẻ chéo workspace trong cùng tenant)*, `branch_id NULL`, `legal_entity_id NULL`, `business_line_id NULL`, `created_at/by`, `updated_at/by`, `row_version`, `archived_at`; `UNIQUE (tenant_id, id)` & `UNIQUE (tenant_id, resource_code)`. |
| 2 | `Appointments` | `ENTITY-L2879` (`[MASTER]` `5.18 L2879` + `[PROPOSED]` `GM-03/05`) | `appointment_code varchar(40) NN`, `appointment_type varchar(40) NN`, `title varchar(255) NN`, `subject_type varchar(32) NN` (`LEAD \| DEAL \| PROJECT \| DELIVERABLE \| CONTRACT \| TICKET \| CONTACT \| ACCOUNT`), `subject_id uuid NN`, `contact_id uuid NULL`, `account_id uuid NULL`, `source_conversation_id uuid NULL`, `owner_id uuid NN`, `start_at timestamptz NN`, `end_at timestamptz NN CHECK (end_at > start_at)`, `timezone varchar(64) NN`, `location_mode varchar(32) NN`, `location_text_or_url varchar(500) NULL`, `attendee_headcount int NN DEFAULT 1`, `status varchar(24) NN` (`TENTATIVE \| CONFIRMED \| COMPLETED \| NO_SHOW \| CANCELLED`), `schedule_version int NN DEFAULT 1`, `hold_expires_at timestamptz NULL`, `cancel_or_reschedule_reason_code varchar(64) NULL`, `intake_mode varchar(24) NN DEFAULT 'LIVE'` (`LIVE \| CUTOVER_INFLIGHT \| BACKFILL_HISTORY`), `suppress_automation_on_cutover boolean NN DEFAULT false`, `reassign_review_required boolean NN DEFAULT false`, `idempotency_key varchar(128) NN`, `request_payload_sha256 char(64) NN`, `active_legal_hold_ids uuid[] NN DEFAULT '{}'`, `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'`, `redacted_deletion_ledger_ids uuid[] NN DEFAULT '{}'`, `privacy_redaction_count int NN DEFAULT 0`, `privacy_redacted_at timestamptz NULL` | **`Nhóm A`**: đủ `12` cột chuẩn (`tenant_id NN`, `workspace_id NN`, `branch_id NN`, `legal_entity_id NN`, `business_line_id NULL`, `row_version bigint NN`, `archived_at`); `UNIQUE (tenant_id, workspace_id, id)` & `UNIQUE (tenant_id, workspace_id, appointment_code)`. Scrub PII mô tả/địa điểm trên `Lane 3` bằng `SELECT ... FOR UPDATE`. |
| 3 | `Appointment_Participants` | Tách chuẩn `ADR-004` từ `ENTITY-L2879` (`[PROPOSED]` `GM-03`) | `appointment_id uuid NN`, `participant_kind varchar(24) NN` (`INTERNAL_USER \| EXTERNAL_CONTACT`), `user_id uuid NULL`, `contact_id uuid NULL`, `CHECK ((user_id IS NOT NULL) <> (contact_id IS NOT NULL))`, `participant_role varchar(24) NN` (`HOST \| REQUIRED_STAFF \| OPTIONAL_STAFF \| CLIENT_ATTENDEE`), `attendance_status varchar(24) NN DEFAULT 'INVITED'` (`INVITED \| ACCEPTED \| DECLINED \| ATTENDED \| NO_SHOW`), `staff_conflict_overridden boolean NN DEFAULT false`, `override_by_manager_id uuid NULL`, `override_reason varchar(500) NULL` | **`Nhóm A`**: `UNIQUE (tenant_id, workspace_id, appointment_id, user_id) WHERE user_id IS NOT NULL` & `UNIQUE (tenant_id, workspace_id, appointment_id, contact_id) WHERE contact_id IS NOT NULL`; FK `(tenant_id, workspace_id, appointment_id)` tham chiếu `Appointments`. |
| 4 | `Resource_Bookings` | `ENTITY-L2880` (`[MASTER]` `5.18 L2880` + `[PROPOSED]` `GM-03`) | `appointment_id uuid NN`, `resource_id uuid NN`, `capacity_mode_snapshot varchar(24) NN` (`EXCLUSIVE_SINGLE \| POOLED_CAPACITY`), `booked_quantity int NN CHECK (booked_quantity >= 1)`, `start_at timestamptz NN`, `end_at timestamptz NN CHECK (end_at > start_at)`, `status varchar(24) NN` (`HOLD \| CONFIRMED \| EXPIRED \| RELEASED \| COMPLETED`), `hold_expires_at timestamptz NULL` | **`Nhóm A`**: gắn `workspace_id NN` của cuộc hẹn đặt chỗ, FK `(tenant_id, resource_id)` tham chiếu `Resources`; `EXCLUDE USING gist (tenant_id WITH =, resource_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&) WHERE (status = 'CONFIRMED' AND capacity_mode_snapshot = 'EXCLUSIVE_SINGLE')` + khóa dòng `Resources` kiểm inline `hold_expires_at > now()` & `POOLED_CAPACITY`. |
| 5 | `Appointment_Reminders` | Tách từ `Master 3.8.1 L1005, L1022` (`[PROPOSED]` `GM-03` `fire-at-due`) | `appointment_id uuid NN`, `schedule_version int NN`, `reminder_offset_minutes int NN`, `recipient_kind varchar(24) NN` (`EXTERNAL_CONTACT \| INTERNAL_STAFF`), `recipient_id uuid NN`, `channel varchar(32) NN` (`IN_APP \| EMAIL \| ZALO \| SMS`), `fire_due_at timestamptz NN`, `status varchar(40) NN` (`SCHEDULED \| CANCELLED_BY_RESCHEDULE_OR_CANCEL \| DISPATCHED_TO_OUTBOX \| DISPATCH_ACCEPTED \| DELIVERED \| FAILED_DELIVERY \| SKIPPED_QUIET_HOURS_OR_NO_POLICY \| SUPPRESSED_BY_PRIVACY`), `outbound_intent_id uuid NULL` | **`Nhóm A`**: `UNIQUE (tenant_id, workspace_id, appointment_id, schedule_version, reminder_offset_minutes, recipient_kind, recipient_id, channel)`; chỉ số `INDEX (status, fire_due_at) WHERE status = 'SCHEDULED'`. Hủy `100%` dòng `SCHEDULED` của `schedule_version` cũ ngay trong Tx đổi/hủy lịch (`M13-AC03`). |
| 6 | `Appointment_Outcomes` | Tách từ `Master 3.8.1 L1006, L1009` (`[MASTER]` + `[PROPOSED]` `INV-27`, `GM-05`) | `appointment_id uuid NN`, `outcome_status varchar(24) NN` (`COMPLETED \| NO_SHOW`), `no_show_party varchar(24) NULL` (`CLIENT \| INTERNAL_STAFF \| BOTH`), `actual_start_at timestamptz NULL`, `actual_end_at timestamptz NULL`, `outcome_summary_text text NN`, `alternative_evidence_asset_id uuid NULL`, `recorded_from_surface varchar(24) NN`, `content_sha256 char(64) NN` *(băm gốc bất biến)*, `redacted_content_sha256 char(64) NULL`, `redacted_deletion_ledger_ids uuid[] NN DEFAULT '{}'`, `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'`, `privacy_redaction_count int NN DEFAULT 0`, `privacy_redacted_at timestamptz NULL`, `active_legal_hold_ids uuid[] NN DEFAULT '{}'` | **`Nhóm A` (`Content-Immutable` + Ngoại lệ `INV-27`)**: `UNIQUE (tenant_id, workspace_id, appointment_id)`; trigger cấm `app_runtime_role`/`worker_runtime_role` sửa/xóa nội dung đã chốt; chỉ `privacy_erasure_system_role` trên `Lane 3` được scrub PII dưới khóa dòng `SELECT ... FOR UPDATE` giữ nguyên `content_sha256` gốc. |
| 7 | `Field_Checkin_Evidences` | Tách từ `Master 3.8.1 L1007, L1011` (`[MASTER]` + `[PROPOSED]` `P2 OFF` tại `SL03` `GM-03`) | `appointment_id uuid NN`, `captured_by_user_id uuid NN`, `checkin_mode varchar(40) NN` (`GPS_POINT_VOLUNTARY \| REFUSED_OR_UNAVAILABLE_FALLBACK`), `latitude_point numeric(9,6) NULL`, `longitude_point numeric(9,6) NULL`, `accuracy_meters numeric(8,2) NULL`, `refusal_or_mismatch_reason varchar(500) NULL`, `alternative_evidence_asset_id uuid NULL`, `manager_verified_by_id uuid NULL`, `retention_expires_at timestamptz NULL`, `content_sha256 char(64) NN`, `redacted_content_sha256 char(64) NULL`, `redacted_deletion_ledger_ids uuid[] NN DEFAULT '{}'`, `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'`, `privacy_redaction_count int NN DEFAULT 0`, `privacy_redacted_at timestamptz NULL`, `active_legal_hold_ids uuid[] NN DEFAULT '{}'` | **`Nhóm A` (`Content-Immutable` + Ngoại lệ `INV-27` — Khóa `P2 OFF` toàn `SL03`)**: chịu chính sách lưu giữ `M20.Retention_Policies (GPS_LOCATION)` và khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` khi xóa dữ liệu chủ thể. |
| 8 | `Appointment_Lifecycle_Events` | Tách sổ sự kiện bất biến từ `ENTITY-L2879` (`ADR-004`) | `appointment_id uuid NN`, `schedule_version int NN`, `event_kind varchar(40) NN` (`CREATED_HOLD \| CONFIRMED \| STAFF_CONFLICT_OVERRIDDEN \| RESCHEDULED \| CANCELLED \| HOLD_EXPIRED \| OUTCOME_RECORDED \| HANDOVER_TRANSFERRED`), `actor_principal_id uuid NN`, `reason_code varchar(64) NULL`, `metadata_redacted_json jsonb NOT NULL DEFAULT '{}'`, `occurred_at timestamptz NN`, `received_at timestamptz NN`, `correlation_id uuid NN` | **`Nhóm C` (`Append-Only Immutable Ledger`)**: chỉ kế thừa cột tạo mới bất biến (`id`, `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`, `created_at`, `created_by`, `occurred_at`, `received_at`, `correlation_id`); áp dụng `Redact-Before-Insert` và tước quyền sửa/xóa của runtime roles. |

### 4.3. Tham số Mở & Chính sách (`7` Trường Phân loại Khớp `03-planning/GAPS.md`)

| ID GAP | Tham số / Chính sách Mở | Chặn thiết kế? | Chặn triển khai? | Chặn kích hoạt? | Phạm vi bị chặn | Hành vi khi thiếu cấu hình (`Fail-Closed` / `Safe Default`) | Người quyết định | Điều kiện đóng |
|---|---|---|---|---|---|---|---|---|
| `GAP-07` | Offer timeout, lịch chuẩn, reminder & review due chưa có policy `ACTIVE` | `Không` | `Không` | `Có` | Automation nhắc hẹn theo lịch (`W-O03`) | `Fail-Closed`: tắt bắn nhắc tự động ra kênh ngoài và hiển thị trạng thái chưa cấu hình trên UI | Ops | Phê duyệt `M23.Policy_Versions = ACTIVE` cho lịch & reminder |
| `GAP-16` / `W-O03` | Danh mục chuẩn dùng chung (`M23-F11`), lịch chuẩn công ty & khung `Quiet Hours` mặc định (`M23-F10`) | `Không` | `Có *(lịch/danh mục)*` | `Có` | Kích hoạt `M23-F10/11` & bắn nhắc ngoài giờ | `Fail-Closed`: lưu UTC, hiển thị `Asia/Ho_Chi_Minh`, gắn `CALENDAR_POLICY_MISSING` và khóa nhắc ngoài giờ khi thiếu `System_Calendars = ACTIVE` | Ops Lead + BA | Phê duyệt bộ danh mục lý do đổi/hủy lịch & `System_Calendars = ACTIVE` |
| `GAP-M13-01` | `appointment_hold_ttl_and_reminder_schedule_policy`: trần TTL giữ chỗ mặc định/tối đa & các mốc offset nhắc lịch trước giờ hẹn | `Không` | `Không *(đã chốt kiểm inline hold & fire-at-due tại GM-03)*` | `Có *(bật timer nhắc tự động & tinh chỉnh TTL)*` | Kích hoạt tự động bắn nhắc lịch khách hàng qua kênh ngoài & tinh chỉnh TTL giữ chỗ tại `M23.Policy_Versions` | `Fail-Closed` cho nhắc ngoài giờ khi thiếu policy `ACTIVE`; `Safe Default [PROPOSED] hold_ttl_minutes = 30` (trần `<= 1440`) kiểm inline `hold_expires_at > now()` lúc `Confirm` | Ops Lead + Sales Director + Delivery Lead | Phê duyệt `Policy_Versions = ACTIVE` cho TTL giữ chỗ, lịch nhắc & kích hoạt `System_Calendars` (`W-O03`) |
| `GAP-M13-02` | `external_calendar_sync_authority_and_privacy_policy`: chế độ đồng bộ lịch hai chiều `P1` với Google Calendar / Microsoft 365 & xử lý `410 GONE` | `Không` | `Có *(chỉ chặn connector Calendar Sync P1 ở SL06+; không chặn P0 SL03)*` | `Có` | Kích hoạt đồng bộ lịch ngoài Google Calendar / Microsoft 365 (`P1` — hoãn sang `SL06+` theo `GM-07`) | `Fail-Closed`: khóa `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF`, vận hành `100%` lịch & tài nguyên trên PostgreSQL `M13` | Integration Owner + Privacy Owner + Ops Lead | Hoàn tất PoC connector lịch ngoài tại `M19`, duyệt `Processing_Records = ACTIVE` (`M20`) & bật cờ `P1` ở `SL06+` |
| `GAP-M13-03` | `field_gps_checkin_geofence_and_retention_policy`: bán kính sai số geofence, loại lịch áp dụng & thời hạn lưu giữ `GPS_LOCATION` (`P2`) | `Không` | `Có *(chỉ chặn P2 GPS — đã khóa cứng P2 OFF tại SL03)*` | `Có` | Kích hoạt tính năng Check-in tọa độ GPS thực địa `M13-F07` (`P2 OFF` toàn bộ `SL03` theo `GM-03`) | `Fail-Closed`: khóa cứng `ENABLE_M13_GPS_CHECKIN_P2 = OFF` ở cả UI/API trong `SL03`; ghi nhận kết quả bằng biên bản/ảnh thay thế, cấm tự suy `NO_SHOW` (`M13-AC04`) | Chủ dự án + Privacy Owner + Ops Lead | Phê duyệt `Retention_Policies (GPS_LOCATION) = ACTIVE` tại `M20`, thông số geofence & mở cờ `P2` sau `SL03` |

### 4.4. Giao diện Command / Query / Error Envelope & Public Contracts

- **Public Contract phát hành:** [M13-APPOINTMENT-BOOKING-EVENTS.md](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md) (`C13 v1.0`).
- **Public Contracts tiêu thụ:** [C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md) (`CheckContactAccountRole`, `LookupAuthorizedProfileBatch`), [C03](../contracts/M03-INBOX-TRIAGE-HANDOFF.md) (`LinkOrUnlinkBusinessSubject` truyền `expected_conversation_version`, và `SendScopedMessageFromDomain` với `caller_module = 'M13_APPOINTMENT'`), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) (`BindDbTransactionContext`, `EvaluateAccessDecision`, `CompileScopeFilter`), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md) (`EnqueueOutboundIntent`), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`EvaluateOutboundCompliance`, `EvaluateAssetDownloadPrivacyGate`), [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`ComputeBusinessCalendarShift`, `PublishInternalOutboxEvent`, `RegisterAssetVersion`, `LookupPolicyVersion`), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`ExecuteDryRunAndCommitBulkCommand`, `EnqueueInternalNotificationDispatch`).
- **Lệnh & Truy vấn Nội bộ / Quản trị Danh mục Tài nguyên của `M13`:**

| Command / Query | Actor & Quyền (`M14`) | Đầu vào chính | Đầu ra / Trạng thái | Mã lỗi & Non-disclosure | Idempotency & Concurrency |
|---|---|---|---|---|---|
| `CreateOrUpdateSharedResource` | `WORKSPACE_ADMIN` / `OPS_COORDINATOR` (`RESOURCE:CREATE \| UPDATE \| ARCHIVE`) | `resource_code`, `resource_type`, `capacity_mode`, `physical_capacity`, `workspace_id \| null`, `maintenance_windows_json` | `200/201` DTO `Resources` | `403`, `409 RESOURCE_CODE_EXISTS`, `422 CAPACITY_SHRINK_BELOW_ACTIVE_BOOKINGS` *(cấm hạ `physical_capacity` thấp hơn số booking tương lai đang `CONFIRMED`)* | `idempotency_key` + `expected_row_version` |
| `ExecuteBulkAppointmentAction` *(gọi từ `C24` `M24-F03`)* | `SALES_MANAGER` / `OPS_COORDINATOR` | `phase` (`DRY_RUN \| COMMIT`), `command_type` (`ASSIGN_OWNER \| ADD_TAG \| REMOVE_TAG \| CLOSE_NON_FINANCIAL`), `items[]` kèm `expected_version` | Kết quả từng dòng (`200` / `409` / `403`) | Cấm tuyệt đối Bulk `DIRECT_CONFIRM` vượt sức chứa vật lý, Bulk override nhân sự hoặc Bulk tạo kết quả `COMPLETED/NO_SHOW` giả (`422 BULK_COMMAND_FORBIDDEN` — `INV-25`) | `batch_id` + `expected_row_version` từng dòng |
| `GetAppointmentDetailWithMasking` | `USER` (`AGENCY`) có quyền `C14` | `appointment_id` | Chi tiết cuộc hẹn, danh sách người dự, trạng thái phòng/nhắc lịch & biên bản `Appointment_Outcomes` | Ngoài scope trả `404 SUBJECT_OR_APPOINTMENT_NOT_FOUND` (Non-Disclosure) | Read-only kiểm `expected_permission_version` |

### 4.5. Ma trận Phân quyền Nghiệp vụ & Che Trường Nhạy cảm (`Role × Action × Scope × Field Masking`)

| Vai trò Nghiệp vụ | Hành động / Command | Phạm vi (Scope) | Trường che (Field Masking) & Non-Disclosure | Điều kiện Duyệt kép / Ngoại lệ (`M23`) |
|---|---|---|---|---|
| `Sales / AM / CS` (`AGENCY`) | Xem lịch rảnh (`C13-P01`), Đặt/Giữ chỗ (`C13-P02`), Đổi/Hủy (`C13-P03`), Ghi kết quả (`C13-P04`) | `Own` hoặc `Team / Entity_Team_Grants` trên `Lead / Deal / Project` gắn kèm | Với lịch cá nhân đồng nghiệp khác team hoặc phòng dùng chung đang được đặt bởi hồ sơ ngoài quyền: chỉ thấy khoảng giờ `"Busy"` / `"Busy (Shared Resource)"`, che `100%` tên khách, SĐT, tiêu đề & ghi chú; bị chặn `409` khi trùng lịch nhân sự khác | Không được phép bật `allow_staff_conflict_override`; cấm override sức chứa vật lý |
| `Sales Manager / Delivery Manager / Điều phối` (`AGENCY`) | Toàn bộ quyền tác nghiệp + Duyệt Override trùng lịch nhân sự (`C13-P02/P03`) + Bulk `ASSIGN_OWNER / CANCEL` có `DRY_RUN` + Quản lý `Resources` | `Team / Branch / Workspace` theo grant `M14` | Đối với `Resources` chia sẻ chéo workspace (`workspace_id IS NULL`), nếu không có grant sang workspace bạn vẫn bị che tên khách/Deal của workspace bạn (`Non-Disclosure`) | Override trùng lịch nhân sự bắt buộc nhập `staff_conflict_override_reason` + ghi `M23.Audit_Logs`; **vẫn bị chặn cứng `409` khi vượt sức chứa vật lý** |
| `Nhân sự Thực thi / Ekip Quay dựng` (`AGENCY`) | Xem lịch được phân công (`My Work`), Ghi nhận `COMPLETED / NO_SHOW` (`C13-P04`) & nộp ảnh hiện trường thay thế | `Assigned Appointments` (các cuộc hẹn mà user là `HOST / REQUIRED_STAFF / OPTIONAL_STAFF`) | Che giá trị thương mại của `Deal`/`Contract` gốc (theo `M02 4.5`), che SĐT thô của khách nếu chỉ tham gia hỗ trợ kỹ thuật nội bộ không có quyền liên hệ khách | Thiếu GPS không bị phạt `NO_SHOW` (`M13-AC04`); ảnh hiện trường bắt buộc qua `M23.Assets = CLEAN` |
| `Nhân sự Workspace B` *(cùng `tenant_id` với `Workspace A`)* | Truy vấn lịch phòng/studio dùng chung (`C13-P01`) hoặc thử đặt đè khung giờ đã kín (`C13-P02`) | Chỉ trong `Workspace B` + đọc trạng thái rảnh/bận của `Resources (workspace_id IS NULL)` | Trả `"Busy (Shared Resource)"` (`appointment_id = null`, `subject_id = null`); nếu đoán mò `appointment_id` của `Workspace A` để đọc/sửa thì nhận `404` Non-Disclosure (`INV-01`, `INV-02`) | N/A |
| `Data Migration / Ops Admin` (`AGENCY`) | Nạp lịch hẹn chuyển đổi `CUTOVER_INFLIGHT` / `BACKFILL_HISTORY` | `Branch / Workspace` được phân quyền di chuyển dữ liệu | Không được xuất thô PII ra ngoài nếu không đi qua chuỗi duyệt `M23-F07` (`INV-24`) | Bắt buộc bật `suppress_automation_on_cutover = true` |
| `PORTAL_CLIENT` (`CLIENT Workspace`) | Xem thông tin mốc họp nghiệm thu đã được `AM` publish tường minh qua Portal (`SL08` sau này) | Chỉ đúng `Deliverable / Project` được cấp grant hợp lệ | **Chặn cứng `403/404` truy cập trực tiếp `C13` nội bộ**, ẩn `100%` danh sách phòng nội bộ, lịch nhân sự Agency, ghi chú nội bộ và lý do override | Cấm đọc các bảng `Nhóm B-Governance-Sensitive` theo `ADR-002/004` |

---

## 5. UI/operations

- **Màn hình & Hành động chính:**
  1. *Ngăn kéo Đặt lịch Nhanh (`Quick Booking Drawer` nhúng trên `M02 Lead/Deal`, `M03 Inbox`, `M16 Project`):* Chọn nhanh khung giờ rảnh gợi ý, gắn phòng/thiết bị và bấm `Xác nhận` hoặc `Giữ chỗ 30 phút` ngay tại chỗ không rời màn hình bán hàng.
  2. *Bảng Điều phối Lịch & Tài nguyên (`Unified Calendar & Resource Timeline`):* Chế độ xem Ngày/Tuần theo trục Nhân sự và trục Phòng họp/Studio/Thiết bị (hiển thị tách biệt màu `CONFIRMED`, `HOLD` có đồng hồ đếm ngược `hold_expires_at`, `RESOURCE_MAINTENANCE` và khối xám `"Busy (Shared Resource)"`).
  3. *Hộp thoại Chốt Kết quả (`Outcome Quick Modal` nhúng trên `My Work` `W-F03` & Lịch):* Chốt `Completed` / `No-Show` trong `2` chạm kèm gợi ý tạo lịch hẹn/Task bước kế tiếp nếu Deal vẫn đang `OPEN`.
- **4 Trạng thái UI bắt buộc:**
  - `Empty`: Hiển thị khung lịch trống kèm nút *"Đặt lịch hẹn đầu tiên"*; nếu `data_freshness_status = 'CALENDAR_POLICY_MISSING'` (`GAP-16`, `W-O03`), hiển thị thanh thông báo vàng *"Chưa kích hoạt Lịch làm việc & Quiet Hours chuẩn — hệ thống đang hiển thị theo giờ Asia/Ho_Chi_Minh và tạm khóa gửi nhắc tự động ngoài giờ"*.
  - `Loading`: Skeleton lưới lịch theo khung giờ, khóa nút bấm chống double-submit cùng `idempotency_key`.
  - `Error`: Khi gặp `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED`, `409 HOLD_ALREADY_EXPIRED` hoặc `409 STAFF_SCHEDULE_CONFLICT_OVERRIDEABLE`, **giữ nguyên `100%` dữ liệu nháp người dùng vừa nhập (`Draft Preservation`)**, tô đỏ đúng tài nguyên/nhân sự bị đụng kèm 3 nút gợi ý slot trống gần nhất (hoặc nút *"Xin Manager duyệt trùng lịch nhân sự"* nếu chỉ trùng lịch người).
  - `Permission Denied`: Trả màn hình không tìm thấy đối tượng (`404 Non-Disclosure`) khi mở link cuộc hẹn ngoài scope; che hoàn toàn thông tin cuộc hẹn chéo workspace trên thanh timeline phòng họp chung.
- **Kiểm toán Ma sát Nhập liệu & Chống quay về Google Calendar / Excel (`Progressive Disclosure` — `GM-03`, `GM-04`):**
  - **Bước tạo nhanh từ ngăn kéo `Lead / Deal / Inbox` chỉ yêu cầu tối đa `<= 4` trường thao tác:** (1) `Tiêu đề` *(tự điền sẵn từ tên Deal/Khách, cho sửa nhanh)*, (2) `Khung giờ [start_at, end_at)` *(chọn 1 chạm từ các ô gợi ý rảnh)*, (3) `Hình thức` (`Online` / `Phòng họp` / `Tại khách`), và (4) `Phòng hoặc Nhân sự đi cùng` *(tùy chọn, mặc định chủ Deal là `HOST`)*. Toàn bộ `subject_type`, `subject_id`, `contact_id`, `account_id`, `branch_id`, `legal_entity_id`, `timezone` được tự động kế thừa ngầm từ hồ sơ gốc.
  - **Triệt tiêu nhập liệu kép:** Đặt xong lịch `CONFIRMED` tự động làm xanh nghĩa vụ `Deals.next_action_at` trên `M02`; bấm `Completed / No-Show` tự động ghi `M02.Activities (MEETING)` — nhân viên Sales không bao giờ phải cập nhật ở 2 nơi.
- **Danh mục Biểu mẫu, Chứng từ & Mẫu Tin nhắn Xuất bản (`Templates & Merge Variables` — `GM-04`):**
  - Sử dụng `4` mã mẫu chuẩn quản lý phiên bản trên `M23.Shared_Templates`: `M13_TPL_BOOKING_CONFIRMED`, `M13_TPL_BOOKING_RESCHEDULED`, `M13_TPL_BOOKING_CANCELLED`, `M13_TPL_APPOINTMENT_REMINDER` (kèm tệp lịch `.ics` chuẩn RFC 5545 chỉ chứa tiêu đề công khai, giờ hẹn, địa điểm/link họp — tuyệt đối không nhúng ghi chú nội bộ CRM vào `.ics`).
  - **Quy tắc Snapshot & Chặn Trộn Tên Giả (`OM-G06`, `GM-04`):** Các biến trộn gồm `{{customer_greeting_name}}`, `{{appointment_local_time}}`, `{{timezone_label}}`, `{{location_or_meeting_url}}`, `{{host_display_name}}`, `{{reschedule_or_cancel_reason_public}}`. Nếu `Contact.full_name` đang là chuỗi định danh tạm dạng `"Provisional #..."` hoặc `NULL`, bộ kết xuất **bắt buộc chặn xuất chuỗi tạm** và tự động fallback `{{customer_greeting_name}} = "Quý khách"`; nếu `location_text_or_url` bị `NULL` đối với lịch `IN_PERSON_ROOM`, lấy tên hiển thị công khai của `Resources.name` (hoặc chặn gửi mẫu thiếu địa điểm để nhân viên bổ sung).
- **Độ tươi dữ liệu, Log, Alert, Runbook & Khôi phục (`DR Startup Fence`):**
  - *Độ tươi & Cảnh báo:* Trạng thái phòng/thiết bị trên `C13-P01` và `C13-P02/P03` đọc trực tiếp từ PostgreSQL Primary (`0s` lag cho khóa xung đột); projection `My Work` (`M24-F06`) cập nhật qua `Lane 2` mục tiêu `p95 < 5 giây`. Cảnh báo về Ops nếu `HoldExpirySweeper` hoặc `DueReminderDispatchWorker` trễ `> 5 phút` (lưu ý: dù `HoldExpirySweeper` trễ, bước kiểm inline `hold_expires_at > now()` tại `C13-P03` vẫn bảo đảm `0` ca xác nhận lọt hold quá hạn).
  - *Khôi phục Thảm họa (`DR Startup Fence` 5 bước — `M23-F12`, `ADR-007`):* Sau khi PITR khôi phục DB, `DueReminderDispatchWorker` bị khóa cứng cho tới khi hoàn tất Bước 2 (`M14` revoke/offboard replay) và Bước 3 (`M20.VerifyPostRestoreComplianceGate` đối chiếu 6 bảng PITR độc lập để chuyển mọi dòng `Appointment_Reminders` của chủ thể đã xóa/chặn sang `SUPPRESSED_BY_PRIVACY` trước khi mở lại worker gửi tin).

---

## 6. Migration và gate

### 6.1. Chiến lược Migration, Backfill, Feature Flag Closure & Phục hồi

- **Nâng cấp Kỹ thuật, Kiến trúc `PostgreSQL-First` (`GM-07`), Khóa Dòng `Lane 3` (`GM-05`) & Feature Flag Closure:**
  1. *Clean Install & `PostgreSQL-First` cho `SL03`:* Cài đặt extension `btree_gist` trên cụm PostgreSQL duy nhất (`GM-07`) để thực thi ràng buộc loại trừ `EXCLUDE USING gist` trên `Resource_Bookings`; kích hoạt `7` bảng tác nghiệp lõi và giữ bảng `Field_Checkin_Evidences` đóng băng sau cờ `ENABLE_M13_GPS_CHECKIN_P2 = OFF` (không cần Redis lock rời hay dịch vụ lập lịch bên ngoài). Mọi nâng cấp schema về sau tuân thủ `Expand -> Migrate -> Contract` không phá vỡ (`INV-15`).
  2. *Đóng `GAP-M16-07` bằng Chuẩn Khóa Dòng `SELECT ... FOR UPDATE` trên `Lane 3`:* Trên `Appointments`, `Appointment_Outcomes` và `Field_Checkin_Evidences`, cấu hình quyền DB để duy nhất `privacy_erasure_system_role` (`NOBYPASSRLS`, `NOSUPERUSER`) chạy trên `Lane 3` được phép scrub PII dưới khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn, bảo toàn `content_sha256` gốc, tính lại `redacted_content_sha256` và quét xóa bù `pending_erasure_ledger_ids[]` ngay khi `M20.LegalHoldChanged` giải phóng hold cuối cùng.
  3. *Feature Flag Closure (`M23-F09`, `RV20`):* Khi tắt `ENABLE_M13_GPS_CHECKIN_P2` hoặc `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1`, hệ thống khóa đồng bộ cả UI, cổng API lẫn background worker liên quan.
- **Quy tắc Chuyển đổi Dữ liệu Đang Chạy Sống (`In-flight Business Cutover & Legacy Cleansing` — `GM-05`, `RSK-04`):**
  1. *Phân luồng Lịch sử vs Đang mở theo Mốc `T_cutover`:* Các cuộc hẹn có `end_at < T_cutover` từ Google Calendar / Excel cũ nạp bằng `intake_mode = 'BACKFILL_HISTORY'` (chốt thẳng trạng thái `COMPLETED / CANCELLED / NO_SHOW`, không tạo `Resource_Bookings` active và không sinh `Appointment_Reminders`).
  2. *Nạp Lịch hẹn Tương lai Đang Mở (`CUTOVER_INFLIGHT`):* Các cuộc hẹn đã chốt với khách có `end_at >= T_cutover` nạp qua wizard có bước `DRY_RUN` với `intake_mode = 'CUTOVER_INFLIGHT'` và **`suppress_automation_on_cutover = true`** (tuyệt đối không bắn lại Email/ZNS *"Xác nhận đặt lịch mới"* gây phiền khách, chỉ nạp các mốc `Appointment_Reminders` tương lai còn cách `> 2 giờ` nếu policy đã bật).
  3. *Xử lý Xung đột Phòng/Nhân sự & Hồ sơ Cũ Thiếu Trường:* Nếu tệp Excel/Google Calendar cũ có 2 cuộc hẹn tương lai đụng cùng 1 phòng vật lý `EXCLUSIVE_SINGLE`, công cụ Cutover **không ghi đè mù và không làm gãy cả batch**: cuộc hẹn thứ nhất giữ phòng `CONFIRMED`, cuộc hẹn đụng phòng được nạp ở `TENTATIVE` (chưa gắn phòng vật lý) và đẩy vào **Hàng đợi Điều phối viên Rà soát Sau Cutover (`Coordinator Cutover Conflict Queue`)** để xếp phòng thay thế. Nếu nhân sự đứng tên lịch cũ đã nghỉ việc, tự động gán về `Custodian` của chi nhánh theo `M14-F06`. Các lịch `CONFIRMED` nạp qua `CUTOVER_INFLIGHT` gắn với Deal cutover đang mở tự động thỏa mãn ân hạn `72 giờ` `Deals.next_action_at` của `M02` mà không tính vào mẫu số tỷ lệ chuyển đổi khách mới tháng Go-Live (`[OPEN-GAP: O01]`).

### 6.2. Test Applicability Matrix (`10` Cột Chuẩn — Giữ `Not Run`)

Tuân thủ nghiêm ngặt `INV-16` và `INV-28`: tách riêng ca thành công (`200 OK`) khỏi ca xung đột/đua lệnh (`409 Conflict`); toàn bộ kiểm thử phần mềm ứng dụng giữ nguyên `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`, `Status / Evidence = Not Run`.

| Mã Test | Severity | Capability / Priority | Applicability | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Fixture | Build | Actual | Status / Evidence |
|---|---|---|---|---|---|---|---|---|---|
| `M13-T01` | `High` | `M13-F01` / `P0` | `SL03+` | Có `M23.System_Calendars = ACTIVE` (`08:30–17:30 Asia/Ho_Chi_Minh`) và 1 lịch hẹn `10:00–11:00`; gọi `C13-P01 QueryAvailabilityAndCalendarSlots` | `200 OK`: trả khoảng bận chuẩn `[03:00Z, 04:00Z)`, hai ca sát biên `10:00–11:00` và `11:00–12:00` không báo trùng giả, `data_freshness_status = "FRESH"` | `Synthetic-M13-CAL-01` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T02` | `Medium` | `M13-F01`, `GAP-16`, `W-O03` / `P0` | `SL03+` | Workspace chưa có `M23.System_Calendars = ACTIVE`; gọi `C13-P01` xem lịch rảnh | `200 OK` (`Fail-Closed`): vẫn trả các booking nội bộ hiện có theo UTC/`Asia/Ho_Chi_Minh` nhưng gắn `data_freshness_status = "CALENDAR_POLICY_MISSING"` để UI hiện cảnh báo | `Synthetic-M13-CAL-02` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T03` | `Blocker` | `M13-F01`, `M13-F03` / `P0` | `SL03+` | Phòng Studio chung (`Resources.workspace_id IS NULL`) đang có lịch `CONFIRMED` của `Workspace A`; nhân sự thuộc `Workspace B` (cùng `tenant_id`, không có grant sang `A`) gọi `C13-P01` và thử đọc chi tiết `appointment_id` của `A` | Trên `C13-P01` trả `visibility_mode = "MASKED_SHARED_RESOURCE_BUSY"`, `display_label = "Busy (Shared Resource)"`, `appointment_id = null`; khi gọi đọc trực tiếp `appointment_id` của `A` nhận `404 SUBJECT_OR_APPOINTMENT_NOT_FOUND` (Non-Disclosure) | `Synthetic-M13-MASK-03` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T04` | `Critical` | `M13-F02`, `GM-03` / `P0` | `SL03+` | `Deal OPEN` trên `M02` đang ở `next_action_state = "UNSCHEDULED_NEEDS_FOLLOWUP"`; Sales tạo nhanh lịch `DIRECT_CONFIRM` (`<= 4` trường) gắn Deal qua `C13-P02` | `200 OK`: tạo `Appointments (CONFIRMED)` + phát `M13.AppointmentConfirmed` (`Lane 2`); `M02` tự động gán `Deals.next_action_at = start_at` & `next_action_state = "SCHEDULED"` không cần tạo `M16.Tasks` giả | `Synthetic-M13-DEAL-04` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T05A` | `Critical` | `M13-F03`, `M13-AC01`, `CEO-U21` / `P0` | `SL03+` | Studio `EXCLUSIVE_SINGLE` đang trống khung `14:00–16:00`; Điều phối viên 1 gửi lệnh `C13-P02 (DIRECT_CONFIRM)` hợp lệ (`INV-28` ca thành công) | `200 OK`: khóa dòng `Resources` và tạo `Resource_Bookings (CONFIRMED)` thành công | `Synthetic-M13-RACE-05` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T05B` | `Blocker` | `M13-F03`, `M13-AC01`, `CEO-U21` / `P0` | `SL03+` | Cùng tích tắc với `M13-T05A` (hoặc từ `Workspace B` cùng tenant), Điều phối viên 2 gửi lệnh `C13-P02` đặt đúng Studio đó khung `15:00–17:00` giao nhau (`INV-28` ca xung đột) | `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED`: DB từ chối tạo double-booking và UI bảo toàn nguyên vẹn `Draft` để chọn phòng/giờ khác | `Synthetic-M13-RACE-05` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T06A` | `Critical` | `M13-F04`, `M13-AC02`, `RV04` / `P0` | `SL03+` | User A giữ chỗ `HOLD` đến `10:30:00`; lúc `10:25:00` (còn hạn `hold_expires_at > now()`) User A gọi `C13-P03 (CONFIRM_HOLD)` hợp lệ (`INV-28` ca thành công) | `200 OK`: chuyển `Appointments` và `Resource_Bookings` từ `HOLD/TENTATIVE` sang `CONFIRMED` nguyên tử | `Synthetic-M13-HOLD-06` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T06B` | `Blocker` | `M13-F04`, `M13-AC02`, `RV04` / `P0` | `SL03+` | User A giữ chỗ `HOLD` hết hạn lúc `10:30:00` nhưng cron sweeper chưa chạy lúc `10:30:05`; User A gọi `C13-P03 (CONFIRM_HOLD)` đua với User B gọi `C13-P02` đặt mới đúng slot đó (`INV-28` ca xung đột) | Kiểm inline `hold_expires_at > now()` từ chối User A với `409 HOLD_ALREADY_EXPIRED` (đổi hold cũ sang `EXPIRED` + phát `M13.ResourceHoldExpiredOrReleased`), đồng thời cấp slot `200 OK` cho User B | `Synthetic-M13-HOLD-06` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T07` | `Blocker` | `M13-F03`, `M13-F04`, `GM-03` / `P0` | `SL03+` | Phòng họp có `physical_capacity = 6` (hoặc bể thiết bị còn `1` bộ đèn); `Sales Manager` truyền `allow_staff_conflict_override = true` thử ép đặt `8` người (hoặc `2` bộ đèn) | `409 RESOURCE_PHYSICAL_CAPACITY_EXCEEDED`: chặn cứng tuyệt đối không cho bất kỳ vai trò nào override sức chứa vật lý | `Synthetic-M13-CAP-07` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T08` | `High` | `M13-F04`, `GM-03` / `P0` | `SL03+` | Phòng họp còn trống nhưng nhân sự `REQUIRED_STAFF` trùng lịch `CONFIRMED` khác: (a) Sales thường đặt; (b) Manager đặt kèm `allow_staff_conflict_override = true` nhưng để trống lý do; (c) Manager đặt kèm `staff_conflict_override_reason` hợp lệ | (a) `409 STAFF_SCHEDULE_CONFLICT_OVERRIDEABLE`; (b) `422 OVERRIDE_REASON_REQUIRED`; (c) `200 OK` gắn `staff_conflict_overridden = true` và ghi bản ghi bất biến vào `M23.Audit_Logs` | `Synthetic-M13-OVR-08` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T09` | `Blocker` | `M13-F05`, `M13-AC03`, `GM-03` / `P0` | `SL03+` | Lịch `CONFIRMED` lúc `09:00` ngày mai có `2` dòng `Appointment_Reminders (SCHEDULED)` ở `schedule_version = 1`; gọi `C13-P03 (RESCHEDULE)` dời sang `15:00` ngày kia | `200 OK`: trong cùng 1 Tx DB tăng `schedule_version = 2`, chuyển tức thì cả `2/2` (`100%`) lời nhắc cũ sang `CANCELLED_BY_RESCHEDULE_OR_CANCEL`, tạo lời nhắc mới cho `v2` và phát `M13.AppointmentRescheduledOrCancelled`; mốc `09:00` cũ có `0` tin nhắc phát ra | `Synthetic-M13-REM-09` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T10` | `High` | `M13-F05`, `GAP-07`, `W-O03`, `GAP-M13-01` / `P0` | `SL03+` | Đến hạn `fire_due_at = 22:30` rơi vào `Quiet Hours` của `M23.System_Calendars` (ca A) hoặc workspace chưa có `Policy_Versions = ACTIVE` (ca B) | Ca A: lùi `fire_due_at` sang đầu ca sáng kế tiếp (hoặc đánh dấu `SKIPPED_QUIET_HOURS_OR_NO_POLICY` nếu đã quá `start_at`); Ca B: `Fail-Closed` không đẩy lệnh gửi tự động sang `M19` | `Synthetic-M13-QH-10` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T11` | `Critical` | `M13-F05`, `FR34`, `GM-04` / `P0` | `SL03+` | Đến hạn nhắc khách hàng: (a) SĐT khách nằm trong `M20.Endpoint_Suppressions`; (b) SĐT hợp lệ nhưng `Contact.full_name = "Provisional #8821"` | (a) Đánh dấu `SUPPRESSED_BY_PRIVACY`, không gọi `C19.EnqueueOutboundIntent`; (b) Chặn trộn chuỗi `"Provisional #8821"` và thay bằng `"Quý khách"` trước khi đẩy sang `C19` | `Synthetic-M13-CMP-11` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T12` | `Critical` | `M13-F06`, `W-F03`, `GM-03` / `P0` | `SL03+` | Nhân sự bấm chốt `COMPLETED` cho cuộc hẹn gắn `Deal OPEN` ngay từ màn hình `My Work` (`C13-P04`, `caller_surface = "M16_MY_WORK"`) | `200 OK`: lưu `Appointment_Outcomes` kèm `content_sha256` bất biến + phát `M13.AppointmentOutcomeRecorded`; `M02` tự động sinh `M02.Activities (activity_type = 'MEETING')` và chuyển `Deals.next_action_state = "UNSCHEDULED_NEEDS_FOLLOWUP"` nếu chưa có lịch/Task mới | `Synthetic-M13-OUT-12` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T13` | `Critical` | `M13-F07`, `GM-03`, `GAP-M13-03` / `P2` | `SL03` (`Flag OFF`) | Trong lát cắt `SL03` khi `ENABLE_M13_GPS_CHECKIN_P2 = OFF`, client gửi request kèm `gps_checkin_payload_p2` lên `C13-P04` | `403 FEATURE_FLAG_DISABLED`: từ chối ngay ở cửa ngõ API, không ghi bất kỳ dòng nào vào `Field_Checkin_Evidences` | `Synthetic-M13-GPS-13` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T14` | `Critical` | `M13-F06`, `M13-F07`, `M13-AC04` / `P0` & `P2` | `SL03+` | Hoàn tất cuộc hẹn thực địa không có dữ liệu GPS (ở `SL03` hoặc khi bật `P2` nhưng nhân sự chọn từ chối GPS kèm ảnh biên bản `M23.Assets = CLEAN`) | `200 OK`: cuộc hẹn chuyển `COMPLETED` hợp lệ, tuyệt đối không bị tự động suy diễn thành `NO_SHOW` | `Synthetic-M13-NOGPS-14` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T15` | `Critical` | `M13-F01`, `FR25`, `ADR-009`, `GM-03` / `P0` | `SL03+` | Nhân sự có `8h` nghỉ phép trên `M22` (đã trừ trong `M14-F07.gross_available_hours_after_hr_leave`) và `2h` họp `CONFIRMED` trên `M13`; `M16-F07` gọi `C13-P05 ListBookedIntervalsForCapacity` | `200 OK`: trả `excludes_hr_leave = true` và chỉ trả đúng `120 phút` của `CRM_APPOINTMENT`, đảm bảo `M16-F07` không trừ kép `8h` phép `M22` | `Synthetic-M13-CAP-15` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T16` | `High` | `M13-F02`, `CX-U01`, `CX-U18`, `RV03` / `P0` | `SL03+` | (a) Đặt lịch B2B với `contact_id` không có vai trò tại `account_id` trên `M01.CheckContactAccountRole`; (b) Đặt lịch họp review hợp đồng từ tham số `M08`/`AM` truyền sang | (a) Từ chối `422 INVALID_CONTACT_ACCOUNT_LINK`; (b) Tạo lịch đúng mốc được truyền mà không hardcode 45/60 ngày hay gán default offset sai basis trong `M13` | `Synthetic-M13-SUBJ-16` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T17` | `High` | `C13-P06`, `UC20`, `M14-F06` / `P0` | `SL03+` | Nhân sự đang đứng tên `4` cuộc hẹn `CONFIRMED` tương lai bị khóa `M14.UserOffboardingLocked` rồi phân công qua `M14.WorkHandoverAssigned` | `200 OK`: chuyển an toàn `4` cuộc hẹn qua `CUSTODIAN_HOLD` sang `RECIPIENT_ASSIGNED`, giữ nguyên lịch hẹn khách và không hủy ngầm | `Synthetic-M13-OFFB-17` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T18A` | `Blocker` | `M13-F06`, `INV-27`, `GM-05` / `P0` | `SL03+` | Một bản ghi `Appointment_Outcomes` (`active_legal_hold_ids = '{}'`) chứa PII của cả Khách A và Khách B; hai lệnh `M20.SubjectErasureExecuted` (`ledger_A`, `ledger_B`) chạy đồng thời trên `Lane 3` | Khóa dòng `SELECT ... FOR UPDATE` tuần tự hóa 2 lượt scrub: cả `ledger_A` và `ledger_B` đều nằm trong `redacted_deletion_ledger_ids`, giữ nguyên `content_sha256` gốc và cập nhật `redacted_content_sha256` chính xác không mất dấu | `Synthetic-M13-ERS-18` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T18B` | `Critical` | `M13-F06`, `INV-27`, `GM-05` / `P0` | `SL03+` | Bản ghi `Appointment_Outcomes` đang có `active_legal_hold_ids = '{hold_1}'` khi nhận `M20.SubjectErasureExecuted (ledger_C)`, sau đó nhận `M20.LegalHoldChanged` gỡ `hold_1` | Lúc đang giữ hold: chưa xóa nội dung, ghi `ledger_C` vào `pending_erasure_ledger_ids[]`; ngay khi `hold_1` được gỡ làm `cardinality == 0`, worker `Lane 3` tự động quét xóa bù `ledger_C` hoàn tất | `Synthetic-M13-HOLD-ERS-18` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T19` | `High` | `M24-F03`, `INV-25`, `GAP-M13-02` / `P0` | `SL03+` | Gọi `M24.ExecuteDryRunAndCommitBulkCommand` trên `M13` để: (a) Bulk hủy lịch có `reason_code` qua `DRY_RUN -> COMMIT`; (b) Thử Bulk tạo kết quả `COMPLETED` giả hoặc Bulk override sức chứa; (c) Thử kích hoạt sync lịch ngoài khi `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF` | (a) Thành công cho các dòng khớp `expected_version`; (b) Bị chặn `422 BULK_COMMAND_FORBIDDEN`; (c) Bị chặn `403 FEATURE_FLAG_DISABLED` | `Synthetic-M13-BULK-19` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M13-T20` | `High` | `M13-F02`, `6.1`, `GM-05` / `P0` | `SL03` (`Cutover`) | Nạp tệp lịch hẹn tương lai từ Google Calendar/Excel qua `intake_mode = "CUTOVER_INFLIGHT"` (trong đó có 2 dòng đụng cùng 1 phòng họp `EXCLUSIVE_SINGLE`) | Tự bật `suppress_automation_on_cutover = true` (không bắn lại tin xác nhận mới cho khách), thỏa ân hạn `72h` `Deals.next_action_at` không cộng vào mẫu số `O01`, dòng thứ nhất giữ phòng `CONFIRMED` và dòng đụng phòng vào `Coordinator Cutover Conflict Queue` (`TENTATIVE`) không làm gãy batch | `Synthetic-M13-CUT-20` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
