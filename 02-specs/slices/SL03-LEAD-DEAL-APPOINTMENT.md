# SL03 — Quản lý Lead, Cơ hội Bán hàng, Lịch hẹn & Nền BI Cốt lõi (`Lead, Deal, Appointment & Core BI`)

> **Tuyên bố Trạng thái (`Documentation-Only`):** Đặc tả lát cắt triển khai chuẩn hóa `Wave 6 Bước 22 — Đợt 22A` (bám sát Baseline `Master v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), kết nối đồng bộ [M02-LEAD-DEAL-PIPELINE.md](../modules/M02-LEAD-DEAL-PIPELINE.md), [M13-APPOINTMENTS-RESOURCES.md](../modules/M13-APPOINTMENTS-RESOURCES.md), [M18-BI-REPORTING-EXPANSION.md](../modules/M18-BI-REPORTING-EXPANSION.md) (`M18-F01..04, F11`), [M01-CDP-IDENTITY-MERGE.md](../modules/M01-CDP-IDENTITY-MERGE.md), [M03-OMNICHANNEL-INBOX.md](../modules/M03-OMNICHANNEL-INBOX.md), [M16-WORK-PROJECTS-TASK-CORE.md](../modules/M16-WORK-PROJECTS-TASK-CORE.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) và [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md). Kho đang ở giai đoạn tài liệu thuần túy (**`application_write_scope: null`**, **`application_tests: Not Run`**); chưa sinh mã nguồn ứng dụng, chưa chạy SQL migration hay kiểm thử phần mềm thật.

---

## 1. Manifest

| Hạng mục | Giá trị Chuẩn hóa (`Wave 6 Bước 22 — Đợt 22A`) |
|---|---|
| **Slice ID & Tên** | `SL03` — Quản lý Lead, Cơ hội Bán hàng, Lịch hẹn & Nền BI Cốt lõi (`Lead, Deal, Appointment & Core BI`) |
| **Baseline** | [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`) |
| **Status** | `Reviewed (Conditional)` |
| **Approved_Scope** | `Wave 6 Step 22 SL03 Lead/Deal/Appointment & Core BI (M02 + M13 + M18 6/11 + M24 Bulk; Safe Default Pilot 60m/2-cycle, hold_ttl=30m, FAST_TRACK_APPROVED 2-tier; Policy/P1/P2 Fail-Closed pending Luong C v5)` |
| **Approved_By** | `Chủ dự án (Project Owner)` |
| **Decision_Ref** | `DEC-20261216-WAVE6-STEP22-GRILL-ME (GM6-22-01..05); OWNER-SIGNOFF-WAVE6-STEP22-SLICES-20261216; DEC-20261118-WAVE1-2-GRILL-ME (GM-03..09B)` |
| **Approved_At** | `2026-12-16` |
| **Decision_Basis** | `DEC-20261118-WAVE1-2-GRILL-ME (GM-03, GM-04, GM-05, GM-07, GM-09A, GM-09B)`; `DEC-20261204-M18-GRILL-ME`; `DEC-20261205-WAVE5-GRILL-ME (GM5-04, GM5-05, GM5-08, GM5-09)`; `DEC-20261205-STEP20B1-GRILL-ME (ADR-010, UX-IA)`; `DEC-20261206-WAVE6-STEP21-GRILL-ME (GM6-21-06, GM6-21-07)` |
| **Phụ thuộc Lát cắt Trước** | `SL00` (`SL00-SHARED-KERNEL-FOUNDATION.md` — Shared Kernel `6-GUC FORCE RLS`, Dual Outbox, `3` pool `SKIP LOCKED`, `hmac_key_version='v1'`), [SL01-INTERNAL-WORK.md](SL01-INTERNAL-WORK.md) (`M16` Task Core & `My Work`) và [SL02-OMNICHANNEL-INTAKE-INBOX.md](SL02-OMNICHANNEL-INTAKE-INBOX.md) (`M01` CDP, `M03` Inbox, `M19` Mock/Live Adapter, `M20` Privacy) |
| **Module Chủ quản & Phối hợp** | **Chủ quản (`SSoT`):** [M02-LEAD-DEAL-PIPELINE.md](../modules/M02-LEAD-DEAL-PIPELINE.md), [M13-APPOINTMENTS-RESOURCES.md](../modules/M13-APPOINTMENTS-RESOURCES.md), [M18-BI-REPORTING-EXPANSION.md](../modules/M18-BI-REPORTING-EXPANSION.md) (`M18-F01..04, F11` lõi). **Phối hợp:** [M01-CDP-IDENTITY-MERGE.md](../modules/M01-CDP-IDENTITY-MERGE.md) (`C01-P01/P03`), [M03-OMNICHANNEL-INBOX.md](../modules/M03-OMNICHANNEL-INBOX.md) (`C03-P02/P03`), [M16-WORK-PROJECTS-TASK-CORE.md](../modules/M16-WORK-PROJECTS-TASK-CORE.md) (`My Work`, `C16-P01`), [M14-ORG-ACCESS-DELEGATION.md](../modules/M14-ORG-ACCESS-DELEGATION.md), [M20-PRIVACY-CONSENT-RETENTION.md](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) (`F04/F07/F09/F10/F11/F12`), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) (`F03` Bulk có kiểm soát, `F05/F06/F07`) |
| **Public Contracts & ADRs** | [C02](../contracts/M02-DEAL-WON-HANDOFF.md), [C13](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md), [C18](../contracts/M18-METRIC-FACTS-EXPORT.md), [C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md), [C03](../contracts/M03-INBOX-TRIAGE-HANDOFF.md), [C16](../contracts/M16-TASK-CORE-COMMANDS.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md); [ADR-002..010](../../01-architecture/INDEX.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) |
| **Quy mô Bảng PG-First** | **`M02`:** `11–12/13` bảng active (`11` bảng lõi theo `M02#L608` + giữ DDL `Deal_Buying_Group_Refs` sẵn sàng cho `L-T09`/`C02-T05B`, tắt `Pipeline_Entity_Tags` — *xem đối soát minh bạch `[X3]` tại Mục `4.2`*). **`M13`:** `7/8` bảng active (khóa cứng `Field_Checkin_Evidences` `P2 OFF`). **`M18`:** `6/11` bảng lõi active (`+1` `Report_Snapshots` ở `SL05`, `+2` ở `SL07A`, `+2` ở `SL07B`). Tổng cộng phần `SL03` là `24–25` bảng mới (+ `2` bảng `M24` Bulk `Bulk_Command_Batches/Items` khi mở Bulk có chọn lọc); tổng lũy kế tham chiếu `SL00–SL03` trên [RAID.md](../../03-planning/RAID.md) (`ASM-SZ-05/10`) là **`~71` bảng active** (nâng từ `~58 -> ~65 -> ~71`, *xem đối soát `[X4]` tại Mục `4.2`*) trên **`1` cụm Managed PostgreSQL `16`** |
| **Capability Flags** | `[PROPOSED]` `SL03_PIPELINE_APPOINTMENT_CORE_BI = ON`; `M07_QUOTE_GATE_ENABLED = OFF` (mở bắc cầu `FAST_TRACK_APPROVED` `2` cấp -> tự động khóa khi bật ở `SL04`); `ENABLE_M02_AUTO_ROUTE = OFF`; `ENABLE_M02_AUTO_RECYCLE_MQL = OFF`; `ENABLE_M02_AI_SCORING = OFF`; `C02-P07` khóa tới `SL07A+`; `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF` (`SL06+`); `ENABLE_M13_GPS_CHECKIN_P2 = OFF` (khóa cứng toàn `SL03`); `ENABLE_M18_ATTRIBUTION_ENGINE_P1 / SCHEDULED_REPORTS_P1 / CLOSED_LOOP_ADS_EXPORT_P1 / ADHOC_QUERY_BUILDER_P1 = OFF`; `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2 / CH_EXPORT_SHADOW_P2 / ENABLE_M14_SCORECARD_P2 = OFF` |
| **Tuyên bố Kiểm chứng** | `Documentation-Only` • `application_write_scope: null` • `application_tests: Not Run` • Toàn bộ ca kiểm thử tại Mục `6` đang ở trạng thái **`Not Run`** |

---

## 2. Phạm vi, Ranh giới SSoT & Feature Flag Closure

### 2.1. Giá trị Kinh doanh, Cơ chế Khóa `GM-03/04/05/07/09A/09B` & Ranh giới `SSoT`

1. **Giá trị cốt lõi của `SL03` (`[MASTER]` `3.2`, `3.8`, `3.11`, `Ch.8`; `[PROPOSED]` `GM-03/04/05/07/09A/09B`):**
   - Khép kín luồng bán hàng thực chiến từ đầu phễu tới chốt cơ hội (`Lead -> Deal -> Appointment -> Fast-Track Won -> Executive Core BI`) mà không ép nhân sự quay về Excel: Lead từ `M03` (`SL02`) hoặc `WEB_FORM` (`M19`) đi vào `Lead_Queues` (che PII trước `Claim CAS`), phân tách rành mạch phễu `B2B` (`Discovery -> Proposal -> Negotiation -> Won/Lost`) vs `B2C` (`Offer -> Won/Lost`), đặt lịch nhanh `<= 4` trường (`M13`) tự đồng bộ `Deals.next_action_at` & chốt kết quả trực tiếp trên `My Work` (`M16`), đồng thời ghi nhận sự kiện chuẩn về `M18` để hiển thị Dashboard `4` rổ kinh tế, `4` bộ đếm thô `O01` và Cockpit Chất lượng Dữ liệu `Data_Quality_Issues`.
2. **Các Quy tắc Nghiệp vụ & Kiến trúc Đã Khóa Cứng tại `SL03`:**
   - **`M02` (SSoT Lead & Deal Pipeline):**
     - **`Lead_Queues` & `Claim CAS`:** Che cứng SĐT (`090***1234`) & Email (`a***@domain.com`) trước `Claim`; tranh chấp đồng thời chỉ `1` winner nhận `200 OK`, loser nhận `409 CONFLICT_ALREADY_CLAIMED` không lộ PII; tách bạch `NO_CAPACITY != INVALID`; tái chế `RECYCLED` giữ nguyên `1` bản ghi `Leads` gốc và tăng `Lead_Transitions.episode_seq`.
     - **Chuyển đổi `ConvertLeadToDeal` (`C02-P03`):** Cấm `UNKNOWN` business model; khách `B2C` tuyệt đối không tạo `Account` giả; dùng `conversion_key` (cấm `UNIQUE(lead_id)`) để hỗ trợ multi-deal theo `opportunity_intent_key`.
     - **`Discovery = 0.00` (`[PROPOSED]` `GM-04`):** Cho phép `service_amount = "0.00"` và `media_amount = "0.00"` tại stage `Discovery` (`B2B`) để giảm ma sát nhập liệu; bắt buộc `(service_amount + media_amount) > 0` từ stage `Proposal` (`B2B`) hoặc `Offer / Won` (`B2C`) — vi phạm chặn **`422 COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL`**.
     - **`Safe Default Pilot` SLA Lead (`[PROPOSED]` `GM-09A`, `[OPEN-GAP: GAP-M02-01]`):** SLA chạm Lead ngoài Inbox = **`60 phút`** giờ hành chính (`M23.System_Calendars`), tối đa **`max_auto_reclaim_cycles = 2` vòng** thu hồi tự động trước khi đẩy vào `MANAGER_ESCALATION` Queue; worker `Lead_SLA_Trackers` chạy **`1` giao dịch PostgreSQL ACID nguyên tử (`SELECT ... FOR UPDATE SKIP LOCKED` + `M23-F12 Lane 2`)**. Nếu thiếu `System_Calendars = ACTIVE`, giữ `PENDING_POLICY` không thu hồi/quá hạn giả.
     - **Cổng bắc cầu `FAST_TRACK_APPROVED` `2` cấp (`[PROPOSED]` `GM-09B`, `[OPEN-GAP: GAP-M02-05]`):** Khi `M07 Quote` chưa lên sóng ở `SL03`, mọi `Deal Won` bắt buộc đính kèm `fast_track_quote_asset_id` là file PDF đã quét sạch (`M23.Assets.scan_status = 'CLEAN'`) + duyệt Cấp 1 `Sales Manager`, và Cấp 2 `CEO / Owner` khi vượt ngưỡng `M23-F04` ở chế độ `TEAM` (`Maker != Checker`). **Tự động khóa cổng này ngay khi bật `M07_QUOTE_GATE_ENABLED = ON` ở `SL04+`**, bảo toàn các Deal đã `WON` trước thời điểm cắt (`Grandfathering`).
     - **`CUTOVER_INFLIGHT` (`[PROPOSED]` `GM-05`):** Cho phép nạp Deal đang đàm phán thẳng vào `Discovery / Proposal / Negotiation / OnHold` kèm ân hạn `cutover_next_action_grace_until = +72h`, `suppress_automation_on_cutover = true`, tách khỏi mẫu số bán mới `O01`.
     - **Đồng bộ `M13` & `M16` (`GM-03/04`):** Lịch `M13 Confirmed` tự làm xanh `Deals.next_action_at` (`next_action_state = 'SCHEDULED'`); khi `M13` chốt `COMPLETED / NO_SHOW` tự sinh `M02.Activities (MEETING)` và nếu không còn lịch/task mở kế tiếp sẽ chuyển `next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'` (tách biệt với quá hạn thật).
   - **`M13` (SSoT Lịch hẹn & Tài nguyên Dùng chung):**
     - **Giữ chỗ `Safe Default hold_ttl_minutes = 30`** (`<= 1440`, `[OPEN-GAP: GAP-M13-01]`) kiểm inline **`hold_expires_at > now()`** ngay trong transaction `Confirm` (không phụ thuộc sweeper nền `RV04`).
     - **Chống đụng lịch vật lý bằng PostgreSQL `btree_gist`:** Ràng buộc `EXCLUDE USING gist (tenant_id WITH =, resource_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&) WHERE (status = 'CONFIRMED' AND capacity_mode_snapshot = 'EXCLUSIVE_SINGLE')` trên `Resource_Bookings` kết hợp `SELECT ... FOR UPDATE` trên `Resources`.
     - **Phân tách `409` vật lý vs `Manager Override` nhân sự (`GM-03`):** Đụng sức chứa vật lý phòng/studio/thiết bị bị **chặn cứng `409`** (cấm override); đụng lịch nhân sự cho phép `Manager` override có lý do bắt buộc + ghi `Audit_Logs`.
     - **Hàng đợi nhắc `fire-at-due` (`M13.Appointment_Reminders`):** Đổi giờ hoặc hủy lịch bắt buộc hủy **`100%` dòng nhắc `SCHEDULED` cũ trong cùng `1` DB transaction** (`M13-AC03`).
     - **Non-Disclosure chéo workspace & `C13-P05`:** Phòng/tài nguyên dùng chung (`workspace_id NULL`) có lịch của workspace khác chỉ hiển thị khối xám **`"Busy (Shared Resource)"`** (`appointment_id = null`; truy cập trực tiếp trả `404`); `C13-P05 ListBookedIntervalsForCapacity` trả cờ `excludes_hr_leave = true` để phối hợp `M16-F07` chống trừ trùng phép năm.
     - **Khóa cứng `P1/P2` tại `SL03`:** Tắt `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF` (hoãn sang `SL06+`) và khóa cứng `ENABLE_M13_GPS_CHECKIN_P2 = OFF` toàn bộ `SL03` (thiếu GPS tuyệt đối không suy là `NO_SHOW` `M13-AC04`).
   - **`M18` (`M18-F01..04, F11` — Nền BI Cốt lõi `6/11` bảng active tại `SL03`):**
     - Sở hữu `KPI_Definitions` (`Nhóm B-Gov`, cấm raw SQL, sửa công thức tăng `formula_version + 1` duyệt `M23-F04`), `KPI_Targets` (`HIGHER/LOWER/TARGET_RANGE`, mẫu số `0 = UNAVAILABLE_ZERO_DENOMINATOR`, `< 30` mẫu gắn `LOW_SAMPLE_WARNING`), `Metric_Facts` (`Nhóm C` Monthly `RANGE` Partition, `NULL != 0`), `Touchpoints` (`Nhóm C` không partition theo `ADR-010`, `MISSING_TRACKING_UNKNOWN != DIRECT_OBSERVED`), `Outcome_Events` (`Nhóm C` — ở `SL03` bắt `DEAL_WON`, mở rộng `CASH_COLLECTED / REFUND_REVERSAL` ở `SL05`), và `Data_Quality_Issues` (cảnh báo nhẹ ở `SL03`, cấm đóng bằng điền giả `0` `422 FAKE_ZERO_RESOLUTION_FORBIDDEN`, tạo Task `C16-P01` với `initial_lifecycle = 'DRAFT'` khi `sla_due_at IS NULL`).
     - Cô lập cứng **`4` rổ kinh tế** (`CAC` loại `100%` `CLIENT_MEDIA_PASS_THROUGH`), cấm nhãn `"AI Forecast"`, `O01` hiển thị **`4` bộ đếm thô tách biệt** (`Active_Serving`, `Newly_Signed`, `Cash_Paying`, `Raw_vs_Deduped_Leads`) loại `CUTOVER_INFLIGHT`, và `[OPEN-GAP: GAP-M18-01]` giữ `composite_health_score = NULL`.
     - Phân kỳ phần còn lại của `M18`: hoãn `Report_Snapshots` (`M18-F06/F08`) sang `SL05` (`+1 = 7` bảng), `Attribution_Credits` & `Report_Schedules` (`M18-F05/F10`) sang `SL07A` (`+2 = 9` bảng), `Platform_Export_Intents` & `Adhoc_Report_Queries` (`M18-F07/F09`) sang `SL07B` (`+2 = 11` bảng).

### 2.2. Ma trận Chức năng & ID Master (`In-Scope / Deferred / Gated`)

| Module | Chức năng & Mã Master | Phân loại tại `SL03` | Phạm vi Thực thi & Quy tắc Khóa Cứng tại `SL03` |
|---|---|---|---|
| **`M02`** | `M02-F01..F07` (`BR01`, `FR04`, `FR05`, `FR06`, `M02-AC01..04`, `UC01..03`) | `In-Scope (Core P0)` | `Lead_Queues` che PII trước `Claim CAS`; `Safe Default SLA 60p / <= 2 vòng` `1`-tx PG ACID; `RECYCLED` giữ 1 `Leads` gốc + `episode_seq`; `Convert` đa Deal (`conversion_key`), `B2C` không tạo `Account`, `B2B` kiểm vai trò qua `C01-P03`; `Discovery = 0.00`, `Proposal/Offer > 0`; `OnHold` giữ nguyên stage & đếm `accumulated_hold_seconds`; `FAST_TRACK_APPROVED` `2` cấp PDF `CLEAN`; đồng bộ `M13`/`M16` `next_action_state`; `Activities` `INV-27` |
| **`M02`** | Auto-Router đa chiều, Auto-Recycle MQL Scheduler, AI Lead Scoring `FR12`, `C02-P07` AI Draft, `Pipeline_Entity_Tags`, UX Buying Group đa vai trò | `Deferred / Gated (OFF -> SL04–SL07A)` | Tắt `ENABLE_M02_AUTO_ROUTE = OFF`, `ENABLE_M02_AUTO_RECYCLE_MQL = OFF`, `ENABLE_M02_AI_SCORING = OFF`, `Pipeline_Entity_Tags` tắt cờ; khóa `C02-P07` cho `M06` tới `SL07A+`; hoãn UX ma trận Buying Group đa vai trò sang `SL04+` (*xem `[X3]` Mục `4.2`*) |
| **`M13`** | `M13-F01..F06` (`FR20`, `M13-AC01..03`, `CEO-U21`, `RV04`, `FR25`, `FR34`, `UC06/08/20`, `WF05`) | `In-Scope (Core P0)` | Lịch rảnh nội bộ `C13-P01`, đặt nhanh `<= 4` trường (`Quick Booking Drawer`), `HOLD 30p` kiểm inline `hold_expires_at > now()`, khóa phòng `EXCLUDE USING gist`, `409` vật lý vs Manager override lịch người, nhắc `fire-at-due` hủy `100%` trong 1 Tx DB, chốt `COMPLETED/NO_SHOW` từ `My Work` (`M16`), che `"Busy (Shared Resource)"`, `excludes_hr_leave = true` (`C13-P05`), xóa PII `INV-27` trên `Appointment_Outcomes` |
| **`M13`** | `M13-F01/02` (Calendar Sync `P1`), `M13-F07` (GPS Check-in `P2`, `M13-AC04`) | `Deferred / Gated (OFF)` | Tắt `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF` (`SL06+`, `403 FEATURE_FLAG_DISABLED`); khóa cứng `ENABLE_M13_GPS_CHECKIN_P2 = OFF` toàn bộ `SL03` (`403 FEATURE_FLAG_DISABLED`, thiếu GPS cấm suy `NO_SHOW`) |
| **`M18`** | `M18-F01` (`FR28`, `CR09`, `BR06`), `M18-F02` (`M18-AC04`, `RV19`), `M18-F03` (`FR28/29`, `M18-AC01`, `NFR08`, `U20`, `CMO-U19/23`), `M18-F04` (`M18-AC02`, `Ch.8`, `O01`, `GAP-M18-01`), `M18-F11` (`MDQ-03`, `Master 8.3`) | `In-Scope (Core P0 — 6/11 bảng)` | Từ điển `KPI_Definitions`, `KPI_Targets`, thu nhận idempotent `Metric_Facts / Touchpoints / Outcome_Events (DEAL_WON)`, Dashboard cơ bản cô lập `4` rổ kinh tế (`CAC` loại `CLIENT_MEDIA_PASS_THROUGH`), `O01` `4` bộ đếm thô tách `CUTOVER_INFLIGHT`, `GAP-M18-01` giữ `composite_health_score = NULL`, và `Data_Quality_Issues` cảnh báo nhẹ + tạo Task `C16` (`DRAFT` khi `sla_due_at IS NULL`) |
| **`M18`** | `M18-F06/F08` (`Report_Snapshots`, P&L `4` lớp), `M18-F05/F10` (`Attribution`, `Schedules`), `M18-F07/F09` (`Closed-Loop Ads`, `Ad-hoc AST`), `P2` | `Deferred / Gated (SL05 / SL07A / SL07B / P2)` | Hoãn `Report_Snapshots` (`+1`) sang `SL05`; hoãn `Attribution_Credits` & `Report_Schedules` (`+2`) sang `SL07A`; hoãn `Platform_Export_Intents` & `Adhoc_Report_Queries` (`+2`) sang `SL07B`; giữ `4` cờ `P1 = OFF` (`422 CAPABILITY_DISABLED`) & `3` cờ `P2 = OFF` |
| **`M24`** | `M24-F03` (Bulk Actions có chọn lọc `DRY_RUN -> COMMIT`), `M24-F06` (`TODAY_SALES_QUEUE`), `M24-F05/F07` | `In-Scope (Scoped Support)` | Mở Bulk `DRY_RUN -> COMMIT` chỉ cho `ASSIGN_OWNER \| ADD_TAG \| REMOVE_TAG \| CLOSE_NON_FINANCIAL` trên miền được phép; **cấm tuyệt đối Bulk chốt/đóng `DEAL` hay tác động `11` miền nhạy cảm (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`, `INV-25`)** |

### 2.3. Feature Flag Closure & `Safe Default Pilot`

| Tên Cờ / Cấu hình (`M23-F09`) | Trạng thái tại `SL03` | Hành vi Bắt buộc khi Gọi Trái Cờ (`Negative Gate`) | Lát cắt Mở dự kiến |
|---|---|---|---|
| `M07_QUOTE_GATE_ENABLED` | **`OFF`** *(Bắc cầu `SL03`)* | Mở cổng `FAST_TRACK_APPROVED` `2` cấp (`Sales Manager` + `CEO` khi vượt ngưỡng `M23-F04`) kèm PDF `CLEAN` (`GM-09B`); **tự động khóa ngay khi chuyển `ON` ở `SL04`** (Grandfathering Deal đã `WON`) | `SL04` (`ON`) |
| `ENABLE_M02_AUTO_ROUTE` | **`OFF`** | Không tự phân bổ Lead; đẩy mọi Lead hợp lệ vào `Lead_Queues` để Sales `Claim CAS` hoặc Manager `Assign` tay (`[OPEN-GAP: GAP-M02-02]`) | `SL06–SL07` |
| `ENABLE_M02_AUTO_RECYCLE_MQL` | **`OFF`** | Không chạy scheduler tự chuyển `Dormant / Recycled MQL` hàng loạt (`[OPEN-GAP: GAP-M02-03]`) | `SL06–SL07` |
| `ENABLE_M02_AI_SCORING` | **`OFF`** | Ẩn `100%` điểm AI `FR12` trên Kanban & Sales Today (`422 CAPABILITY_DISABLED`, `RV20`); mở Rule Score thuần PG ở `SL07A` | `SL07A` |
| `C02-P07` (`CreateAiApprovedActivity`) | **`LOCKED (SL07A+)`** | Khóa ở `SL03`; chỉ mở cho `M06 SERVICE_PRINCIPAL` từ `SL07A+` (`403` cho mọi caller khác; cấm sửa `Leads.status`/`Deals.stage_code`, `GM5-04`) | `SL07A` |
| `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1` | **`OFF`** | Trả **`403 FEATURE_FLAG_DISABLED`**; vận hành `100%` lịch nội bộ trên PostgreSQL (`[OPEN-GAP: GAP-M13-02]`) | `SL06+` |
| `ENABLE_M13_GPS_CHECKIN_P2` | **`OFF` (Khóa cứng toàn `SL03`)** | UI/API/Worker trả **`403 FEATURE_FLAG_DISABLED`**; bảng `Field_Checkin_Evidences` khóa tắt; thiếu GPS tuyệt đối không suy `NO_SHOW` (`M13-AC04`, `[OPEN-GAP: GAP-M13-03]`) | `Post-SL07 (P2)` |
| `ENABLE_M18_ATTRIBUTION_ENGINE_P1` & `ENABLE_M18_SCHEDULED_REPORTS_P1` | **`OFF`** | Trả `422 CAPABILITY_DISABLED` (và `422 ATTRIBUTION_POLICY_DRAFT_FAIL_CLOSED` khi `O07 = DRAFT`); giữ `Attribution_Credits` & `Report_Schedules` khóa tắt | `SL07A` |
| `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1` & `ENABLE_M18_ADHOC_QUERY_BUILDER_P1` | **`OFF`** | Trả `422 CAPABILITY_DISABLED`; giữ `Platform_Export_Intents` & `Adhoc_Report_Queries` khóa tắt chờ `PoC` (`[OPEN-GAP: GAP-M18-03]`) & `TIA 60 ngày` (`[OPEN-GAP: GAP-M20-07]`) | `SL07B` |
| `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2`, `ENABLE_M18_CH_EXPORT_SHADOW_P2`, `ENABLE_M14_SCORECARD_P2` | **`OFF`** | Khóa cứng `P2 OFF` (`422 CAPABILITY_DISABLED`) | `Post-SL07 (P2)` |

---

## 3. Luồng Nghiệp vụ End-to-End, Hành trình Người dùng & Tích hợp Liên Module

### 3.1. Sơ đồ User Flow End-to-End Phân vai (`UF-SL03-01`)

Sơ đồ dưới đây mô tả khép kín hành trình đa vai trò tại `SL03` từ lúc `Lead` chảy từ `SL02` (`M03`) / `WEB_FORM` vào `Lead_Queues`, qua `Sales Today` & `Pipeline Kanban`, đặt lịch `M13 Quick Booking`, chốt kết quả trên `My Work` (`M16`), duyệt cổng `FAST_TRACK_APPROVED` `2` cấp, cho tới tổng hợp `M18` Dashboard & `Data_Quality_Issues` (`UF-SL03-01`):

```mermaid
flowchart TD
  subgraph SG_M03_M02_QUEUE["Nguon SL02 / Web Form & Hang doi Lead_Queues (M02)"]
    S00(["Bat dau: M03.ConversationTriaged (episode_no) hoac WEB_FORM M19 -> C02-P01"])
    S01["S01: Ghi Leads vao Lead_Queues (Che SDT 090***1234 & Email) + Mo Lead_SLA_Trackers 60p Safe Default"]
    G01{"G01: Sales bam Claim CAS (200 OK) hay trung (409) hay qua 60p x 2 vong?"}
    S02["S02: 409 CONFLICT_ALREADY_CLAIMED (Khong lo PII) -> Tai lai hang doi, giu 100% nhap khac"]
    W01{{"W01: Worker 1-tx PG ACID (SKIP LOCKED) thu hoi <= 2 vong -> Day MANAGER_ESCALATION Queue"}}
  end

  subgraph SG_SALES_PIPELINE["Vai tro: Sales & AM (AGENCY /app/today & /app/pipeline)"]
    S03["S03: Sales mo SDT theo quyen, Log goi 2 cham (Alt+C) + Tu dong tao Task C16 hoac ConvertLeadToDeal (C02-P03)"]
    G02{"G02: B2B co >= 1 vai tro C01-P03 hop le & Stage tu Proposal tro di co tien > 0?"}
    S04["S04: 422 MISSING_BUYING_ROLE / COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL -> GIU 100% Draft, hoan tac keo the Kanban"]
    S05["S05: Mo Deal o Discovery (0.00 VND) -> Nang len Proposal / Negotiation (> 0 VND; Sales nhom khac bi che BOPLA)"]
  end

  subgraph SG_M13_BOOKING["Vai tro: Sales, Manager & Ekip (M13 Quick Booking & M16 My Work)"]
    S06["S06: Mo Quick Booking Drawer <= 4 truong (Alt+B), goi C13-P01 (Phong dung chung khac WS chi hien Busy Shared Resource)"]
    S07["S07: Tao HOLD 30p hoac Confirm (C13-P02/P03 kiem inline hold_expires_at > now() + GiST Resource_Bookings)"]
    G03{"G03: Dung phong vat ly (409 cung) hay dung lich nhan su (409 co the Manager Override)?"}
    S08["S08: 409 Conflict -> GIU 100% Draft form + goi y 3 gio ranh; neu dung nhan su, Manager Override co ly do + Audit"]
    S09["S09: AppointmentConfirmed -> Xanh hoa Deals.next_action_at (SCHEDULED) & lap Appointment_Reminders (doi/huy -> huy 100% nhac cu trong 1 Tx)"]
    S10["S10: Tren My Work (M16), chot C13-P04 COMPLETED/NO_SHOW -> Sinh M02.Activities (MEETING) & cap nhat UNSCHEDULED_NEEDS_FOLLOWUP"]
  end

  subgraph SG_APPROVER_BI["Vai tro: Sales Manager, CEO & Data Steward (M23-F04 & M18 Core BI)"]
    S11["S11: Sales dinh kem bao gia PDF CLEAN (M23.Assets) gui chot Deal Won qua cong FAST_TRACK_APPROVED (SL03)"]
    W02{{"W02: Cho duyet M23-F04 (Cap 1 Sales Manager; Cap 2 CEO neu vuot nguong TEAM mode, Maker != Checker)"}}
    G04{"G04: Duoc phe duyet va PDF CLEAN hop le?"}
    B01[["B01: Tu choi / 422 ASSET_NOT_CLEAN -> Giu Deal o Negotiation, GIU 100% nhap ho so, Sales sua & nop lai"]]
    S12["S12: Commit Deal Won -> Phat M02.DealWonHandedOff (Lane 2) -> M18 thu nhan Metric_Facts & Outcome_Events (DEAL_WON)"]
    S13["S13: CEO/CMO xem Dashboard 4 ro kinh te + 4 bo dem O01 (tach CUTOVER_INFLIGHT, Health = NULL GAP-M18-01); Steward mo Task C16 DRAFT tu Data_Quality_Issues"]
    S99(["Ket thuc SL03: Deal Won & du lieu BI sach, san sang ban giao sang SL04 M07/M08"])
  end

  S00 --> S01 --> G01
  G01 -- "409 Conflict" --> S02 --> S01
  G01 -- "Qua 60p x 2 vong" --> W01 --> S03
  G01 -- "200 OK Claim" --> S03 --> G02
  G02 -- "Thieu vai tro B2B / Tien = 0 tu Proposal" --> S04 --> S05
  G02 -- "Hop le" --> S05 --> S06 --> S07 --> G03
  G03 -- "409 Trung phong/nguoi" --> S08 --> S07
  G03 -- "200 Confirmed" --> S09 --> S10 --> S11 --> W02 --> G04
  G04 -- "Bi tu choi / Asset chua CLEAN" --> B01 --> S11
  G04 -- "APPROVED (200 OK)" --> S12 --> S13 --> S99
  S12 -. "Ban giao: M02.DealWonHandedOff -> SL04 M07/M08" .-> S99
```

> *Trạng thái hiển thị sơ đồ (`user-flow.md`): Chưa kiểm tra bản render.*

### 3.2. Bảng Khớp nối `Handoff Out <-> Trigger In` & Truy vết User Flow (`5` Cột)

#### A. Bảng Khớp nối Liên Module (`Handoff Out <-> Trigger In`)

| Điểm Bàn giao Ra (`Handoff Out`) | Tín hiệu / Contract Truyền tải | Điểm Tiếp nhận (`Trigger In`) & Người Xử lý | Bảo toàn `Draft` & Người Gỡ kẹt nếu Tắc |
|---|---|---|---|
| `SL02` `M03` `Triage` (`UF-M03-02`) hoặc `M19` `WEB_FORM` | `M03.ConversationTriaged (episode_no)` / `M19.InboundEventPersisted` $\rightarrow$ `C02-P01 IntakeLeadFromChannel` | `M02` `Lead_Queues` trên `/app/today` & `/app/pipeline` (`Sales`, che PII trước `Claim`) | Quá `60p x 2 vòng` đẩy `MANAGER_ESCALATION` Queue cho `Sales Manager` phân công tay |
| `M02` `Sales` nhấn `Đặt lịch (Alt+B)` (`UF-M02-03`) | `C13-P01` $\rightarrow$ `C13-P02 CreateOrHoldAppointmentBooking` (`HOLD 30p` / `Confirm`) | `M13` khóa phòng `GiST` + phát `M13.AppointmentConfirmed` quay về `M02` xanh hóa `Deals.next_action_at` & hiện trên `My Work` (`M16`) | Đụng phòng/người trả `409` **giữ `100%` Draft** + `3` khung giờ rảnh; đụng nhân sự `Manager` được override có lý do + audit |
| `M16` `My Work` chốt lịch hẹn (`UF-M13-03`) | `C13-P04 RecordAppointmentOutcome` (`COMPLETED \| NO_SHOW`) $\rightarrow$ `M13.AppointmentOutcomeRecorded` | `M02` tự ghi `M02.Activities (MEETING)` và chuyển `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'` nếu hết việc kế tiếp | Sales tự tạo bước tiếp theo (`Alt+B` / Task `C16`) để không đọng Deal không chủ |
| `M02` `Sales` chốt `Deal Won` (`SL03` bắc cầu) | `M23.Assets (CLEAN)` + `C23.EvaluateApprovalMatrix (M23-F04)` $\rightarrow$ `M02.DealWonHandedOff` | `M18` ghi `Outcome_Events (DEAL_WON)` & `Metric_Facts` (`Lane 2`); **`SL04` (`M07/M08`)** tiêu thụ bàn giao thương mại | Từ chối duyệt hoặc `422 ASSET_NOT_CLEAN` giữ nguyên Deal ở `Negotiation` + giữ Draft; `Sales Manager / CEO` phê duyệt lại |
| `M18` phát hiện lỗi chất lượng dữ liệu (`UF-M18-03`) | `C18-P08` $\rightarrow$ `C16-P01 CreateTaskByBusinessKey` (`initial_lifecycle = 'DRAFT'` khi `sla_due_at IS NULL`) | `M16` `My Work` của `Data Steward` / `Ops Lead` | Cấm đóng `Data_Quality_Issues` bằng điền giả `0` (`422`); `Data Steward` sửa nguồn gốc rồi xác nhận đóng |

#### B. Bảng Truy vết User Flow (`5` Cột Khớp Mã Test tại Mục `6`)

| Flow / Bước | Vai trò & Bề mặt | Chức năng / Rule / Contract | Nhãn nguồn & `decision_ref` | Ca nghiệm thu (`## 6`) |
|---|---|---|---|---|
| `UF-SL03-01 / S01–S02, W01` | `Sales`, `Sales Manager` (`/app/today`, `Lead_Queues`) | `M02-F01/02/03/07`, `FR04/05`, `C02-P01`, `C02-P02`, `Lead_SLA_Trackers` (`60p / <= 2 vòng` `1`-tx PG ACID) | `[MASTER]` (`3.2`) + `[PROPOSED]` (`GM-04`, `GM-09A`) + `[OPEN-GAP: GAP-M02-01, GAP-M02-02]` | `SL03-T01`, `SL03-T04`, `L-T01..L-T04`, `L-T05A`, `L-T05B`, `L-T06`, `C02-T01`, `C02-T02`, `C02-T03A`, `C02-T03B` |
| `UF-SL03-01 / S03–S05` | `Sales`, `AM` (`/app/pipeline` `Z3`) | `M02-F04/05/06`, `FR06`, `M02-AC01..04`, `C02-P03`, `C01-P03`, `Discovery = 0.00`, `BOPLA` masking | `[MASTER]` (`3.2`) + `[PROPOSED]` (`GM-04`, `UX-IA`) + `[OPEN-GAP: GAP-M02-04]` | `SL03-T03`, `SL03-T07`, `SL03-T10`, `L-T07..L-T09`, `L-T10A`, `L-T10B`, `L-T11`, `L-T12A`, `L-T12B`, `L-T12C`, `C02-T04`, `C02-T05A`, `C02-T05B`, `C02-T06`, `C02-T07A`, `C02-T07B` |
| `UF-SL03-01 / S06–S10` | `Sales`, `Manager`, `Ekip` (`Quick Booking` `Z4`, `My Work` `M16`) | `M13-F01..06`, `FR20`, `RV04`, `M13-AC01..03`, `C13-P01..P06`, `GiST`, `fire-at-due`, `excludes_hr_leave = true` | `[MASTER]` (`3.8`) + `[PROPOSED]` (`GM-03`, `GM-07`) + `[OPEN-GAP: GAP-M13-01]` | `SL03-T02`, `SL03-T06`, `SL03-T10`, `M13-T01..M13-T04`, `M13-T07..M13-T17`, `C13-T01..C13-T12`, `SL03-UAT02` |
| `UF-SL03-01 / S11–S12, W02, B01` | `Sales`, `Sales Manager`, `CEO / Owner` (`M23-F04`) | `M02-F05/06`, `FAST_TRACK_APPROVED` `2` cấp PDF `CLEAN`, `M02.DealWonHandedOff`, `C23.EvaluateApprovalMatrix` | `[PROPOSED]` (`GM-09B`, `INV-05`, `INV-14`) + `[OPEN-GAP: GAP-M02-05]` | `SL03-T05`, `L-T15..L-T18`, `C02-T08..C02-T12`, `SL03-UAT01` |
| `UF-SL03-01 / S13` | `CEO`, `CMO`, `Data Steward` (`/app/reports`, `M18-F01..04, F11`) | `FR28/29`, `M18-AC01..04`, `O01`, `C18-P01..P04`, `C18-P08`, `C16-P01`, `4` rổ kinh tế, `NULL != 0` | `[MASTER]` (`3.11`, `Ch.8`) + `[PROPOSED]` (`DEC-20261204-M18-GRILL-ME`, `GM5-05`) + `[OPEN-GAP: O01, GAP-M18-01, GAP-M18-02]` | `SL03-T08`, `SL03-T09`, `M18-T01`, `M18-T02`, `M18-T05`, `M18-T08`, `M18-T18..M18-T22`, `C18-CT01..C18-CT06`, `C18-CT18A`, `C18-CT18B`, `SL03-UAT03` |
| Chạy nền (`INV-27`, `CUTOVER_INFLIGHT`, Flags `OFF`) | `Privacy Owner`, `Lane 3`, `Ops Admin` | `M20.SubjectErasureExecuted` (`M02.Activities`, `M13.Appointment_Outcomes`), `GM-05`, `M23-F09`, `M24-F03` | `[PROPOSED]` (`GM-05`, `GM-07`, `GM5-04/08`, `INV-25/27`) + `[OPEN-GAP: GAP-M13-02, GAP-M13-03, GAP-M18-03, O07]` | `SL03-T11`, `SL03-T12`, `M13-T18A`, `M13-T18B`, `M13-T19`, `M13-T20`, `L-T20A`, `L-T20B`, `L-T21`, `L-T22`, `L-T23A`, `L-T23B`, `L-T24`, `SL03-UAT03` |

### 3.3. Sơ đồ Sequence Chuỗi Transaction, `6-GUC`, `INV-26`, `M23-F12` & `INV-27`

```mermaid
sequenceDiagram
  actor Sales as Sales / AM
  actor Approver as Sales Manager / CEO
  participant API as M02 / M13 / M18 API
  participant DB as PostgreSQL 16 (6-GUC FORCE RLS + btree_gist)
  participant Outbox as M23-F12 Outbox Worker (Lane 2)
  participant M20 as M20 Erasure Worker (Lane 3)

  Note over API,DB: Pha A - Worker SLA Lead 1-tx PG ACID (INV-26 DB-only)
  API->>DB: BEGIN + set_config(6 GUCs) + SELECT Lead_SLA_Trackers FOR UPDATE SKIP LOCKED
  API->>DB: Tang reclaim_cycle_no (<= 2) hoac day MANAGER_ESCALATION + INSERT Lead_Transitions + M23-F12
  DB-->>API: COMMIT Atomic (Khong goi HTTP ngoai trong Tx)

  Note over Sales,DB: Pha B - Quick Booking M13 (HOLD 30p -> Confirm GiST -> Cancel 100% nhac cu)
  Sales->>API: C13-P03 ConfirmOrRescheduleAppointment(appointment_id, schedule_version)
  API->>DB: BEGIN + set_config(6 GUCs) + Kiem inline hold_expires_at > now() + SELECT Resources FOR UPDATE
  API->>DB: INSERT/UPDATE Resource_Bookings (EXCLUDE USING gist) + Huy 100% Appointment_Reminders SCHEDULED cu + Tao nhac moi + M23-F12
  alt Trung phong vat ly hoac het han hold_expires_at
    DB-->>API: ROLLBACK (23P01 exclusion_violation / HOLD_EXPIRED)
    API-->>Sales: 409 Conflict (Giu 100% Draft + 3 khung gio ranh)
  else Hop le
    DB-->>API: COMMIT Atomic
    API-->>Sales: 200 OK (CONFIRMED)
    Outbox->>DB: M13.AppointmentConfirmed -> Cap nhat M02.Deals.next_action_at = SCHEDULED
  end

  Note over Sales,Outbox: Pha C - Chot Deal Won FAST_TRACK_APPROVED (2 cap PDF CLEAN) -> M18 Core BI
  Sales->>API: SubmitDealWonFastTrack(fast_track_quote_asset_id CLEAN)
  API->>DB: Kiem M23.Assets.scan_status = CLEAN + Mo Approval_Requests (M23-F04)
  Approver->>API: RecordApprovalDecision(APPROVED, Maker != Checker)
  API->>DB: BEGIN + set_config(6 GUCs) + CAS Deals (WON) + INSERT Deal_Stage_History + M23-F12(M02.DealWonHandedOff)
  DB-->>API: COMMIT Atomic
  Outbox->>DB: M18-F03 Idempotent INSERT Metric_Facts + Outcome_Events(DEAL_WON)

  Note over M20,DB: Pha D - Xoa PII da chu the (INV-27, privacy_erasure_system_role)
  M20->>DB: BEGIN (privacy_erasure_pool, Lane 3, 6 GUCs) + SELECT ... FOR UPDATE (M02.Activities & M13.Appointment_Outcomes)
  M20->>DB: Ngoai hold & chua co deletion_ledger_id -> Scrub + redacted_deletion_ledger_ids[] + redacted_content_sha256 (Giu content_sha256 goc); dang hold -> pending_erasure_ledger_ids[]
  DB-->>M20: COMMIT ngan
```

---

## 4. Hợp đồng Công khai, Dữ liệu Tối thiểu PG-First & Trật tự Migration

### 4.1. Public Ports & Domain Events Active tại `SL03`

| Contract | Public Ports Active tại `SL03` *(và phần Hoãn/Khóa)* | Domain Events Published (`M23-F12 Lane 2`) | Ghi chú Bảo vệ & Ràng buộc |
|---|---|---|---|
| **[C02](../contracts/M02-DEAL-WON-HANDOFF.md)** (`M02`) | **Active (`6/7`):** `C02-P01 IntakeLeadFromChannel`, `C02-P02 ClaimOrReassignLead`, `C02-P03 ConvertLeadToDeal`, `C02-P04 QueryAuthorizedPipelineContext`, `C02-P05 ListOpenPipelineItemsForPrincipal`, `C02-P06 TransferPipelineOwnership`. **Khóa tới `SL07A+` (`1/7`):** `C02-P07 CreateAiApprovedActivity` | `M02.LeadCreated`, `M02.LeadAssignedOrClaimed`, `M02.LeadStatusOrHandoverChanged`, `M02.LeadConvertedToDeal`, `M02.DealStageOrHoldChanged`, `M02.DealWonHandedOff`, `M02.DealLostOrReopened`, `M02.ActivityRecorded` (`8/8`) | `BOPLA` cắt `service_amount / media_amount / total_amount` (`commercial_amounts_masked = true`) với Sales khác nhóm/CS/Marketing Ops; cấm Bulk đóng Deal (`403`) |
| **[C13](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md)** (`M13`) | **Active (`6/6`):** `C13-P01 QueryAvailabilityAndCalendarSlots`, `C13-P02 CreateOrHoldAppointmentBooking`, `C13-P03 ConfirmRescheduleOrCancelAppointment`, `C13-P04 RecordAppointmentOutcome`, `C13-P05 ListBookedIntervalsForCapacity` *(`excludes_hr_leave = true`)*, `C13-P06 ListOpenAppointmentsForPrincipal / TransferAppointmentOwnership` | `M13.AppointmentTentativeOrHoldCreated`, `M13.AppointmentConfirmed`, `M13.AppointmentRescheduledOrCancelled`, `M13.AppointmentOutcomeRecorded`, `M13.ResourceHoldExpiredOrReleased` (`5/5`) | Che `"Busy (Shared Resource)"` chéo workspace (`appointment_id = null`, `404` truy cập trực tiếp); kiểm inline `hold_expires_at > now()`; khóa cứng `P1` Calendar Sync & `P2` GPS |
| **[C18](../contracts/M18-METRIC-FACTS-EXPORT.md)** (`M18` lõi `SL03`) | **Active tại `SL03`:** `C18-P01 QueryMetricDictionaryAndTargets`, `C18-P02 ManageKpiDefinitionAndTargetLifecycle`, `C18-P03 IngestOrRestateCanonicalMetricFact`, `C18-P04 QueryAuthorizedExecutiveAndPnlReport` *(nhánh `EXECUTIVE_DASHBOARD \| ACCOUNT_HEALTH_4D`)*, `C18-P06` *(chỉ nhánh `QUERY_P0_SOURCE_COVERAGE`)*, `C18-P08 ManageDataQualityIssueAndTransferBiOwnership`. **Hoãn `SL05`:** `C18-P04 (PNL_4_LAYER \| PUBLISHED_SNAPSHOT_VIEW)`, `C18-P05 ManageReportSnapshotAndRestatement`, `C18-P07 (TRIGGER_ON_DEMAND_SAFE_EXPORT)`. **Hoãn `SL07A/SL07B`:** `C18-P06 (COMPUTE_P1_ATTRIBUTION \| ENQUEUE_OUTCOME_EXPORT)`, `C18-P07 (SCHEDULE \| ADHOC_QUERY)` | **Active `SL03` (`3/6`):** `M18.KpiDefinitionOrTargetActivated`, `M18.AccountCompositeHealthAggregated`, `M18.DataQualityIssueLifecycleChanged`. *(Hoãn `M18.ReportSnapshotPublishedOrRestated` sang `SL05`; `ScheduledReportDeliveryExecuted` sang `SL07A`; `ClosedLoopConversionExportStatusChanged` sang `SL07B`)* | Tiêu thụ `14` sự kiện Wave 2 (`C01:3, C02:8, C03:2, C13:1`) + nền tảng Wave 1/1.5 (`26`); `CAC` loại `CLIENT_MEDIA_PASS_THROUGH`; `NULL != 0`; `composite_health_score = NULL` (`[OPEN-GAP: GAP-M18-01]`) |
| **[C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md)** / **[C03](../contracts/M03-INBOX-TRIAGE-HANDOFF.md)** / **[C16](../contracts/M16-TASK-CORE-COMMANDS.md)** / **[C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)** / **[C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)** | `C01-P01/P03` (kiểm vai trò `B2B`); `C03-P02/P03` (gắn `Lead/Deal/Appointment` & gửi tin bằng `LINKED_SUBJECT_OWNER`); `C16-P01` (Task gọi lại / Task `DQ` `DRAFT` khi `sla_due_at IS NULL`); `C23-P02/P04/P05` (`FAST_TRACK_APPROVED` + PDF `CLEAN` + `System_Calendars`); `C24-P01` (Bulk có chọn lọc, khóa `DEAL`) | Nền tảng `M01.*`, `M03.*`, `M16.*`, `M23.*`, `M24.*` | Không mở thêm field mới phá vỡ hợp đồng `C16/C01/C03` đã khóa `Reviewed` |

### 4.2. Ma trận Bảng `ADR-004` & Đối soát Số học Minh bạch (`[X3]` & `[X4]`)

#### A. Danh mục Đầy đủ `13` Bảng `M02`, `8` Bảng `M13` & `11` Bảng `M18`

| Module | # | Tên bảng | Nhóm `ADR-004` | Trạng thái tại `SL03` | Cột & Ràng buộc Trọng tâm tại `SL03` |
|---|---:|---|---|---|---|
| **`M02`** | 1 | `Leads` | `Nhóm A` | **Active `SL03`** | `source_episode_no`, `intake_mode`, `suppress_automation_on_cutover`, `previous_lead_id`, `content_sha256`, `redacted_content_sha256`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, `UNIQUE (tenant_id, workspace_id, source_channel, source_id, source_episode_no) WHERE source_id IS NOT NULL` |
| **`M02`** | 2 | `Lead_Queues` | `Nhóm A` | **Active `SL03`** | `queue_kind (POOL \| MANAGER_ESCALATION \| NOCAPACITY_OVERFLOW)`, `manager_user_id NN` |
| **`M02`** | 3 | `Lead_Assignments` | `Nhóm A` | **Active `SL03`** | Partial unique active per lead (`CAS Claim`) |
| **`M02`** | 4 | `Lead_SLA_Trackers` | `Nhóm A` | **Active `SL03`** | `m03_sla_episode_id`, `reclaim_cycle_no (<= 2)`, `1`-tx PG ACID `FOR UPDATE SKIP LOCKED` |
| **`M02`** | 5 | `Lead_Transitions` | `Nhóm C` | **Active `SL03`** | Append-Only, `Redact-Before-Insert`, `episode_seq`, `transition_seq` |
| **`M02`** | 6 | `Conversion_Records` | `Nhóm A` | **Active `SL03`** | `conversion_key`, `opportunity_intent_key` (cấm `UNIQUE(lead_id)` hỗ trợ multi-deal) |
| **`M02`** | 7 | `Pipelines` | `Nhóm B-Catalog` | **Active `SL03`** | `B2B \| B2C`, `definition_version` |
| **`M02`** | 8 | `Pipeline_Stages` | `Nhóm B-Catalog` | **Active `SL03`** | `stage_category (OPEN \| WON \| LOST)`, `is_probability_calibrated` (`UNVERIFIED_BASELINE` khi chưa hiệu chỉnh) |
| **`M02`** | 9 | `Deals` | `Nhóm A` | **Active `SL03`** | `intake_mode`, `suppress_automation_on_cutover`, `cutover_next_action_grace_until (+72h)`, `commercial_gate_mode`, `fast_track_quote_asset_id`, `fast_track_approval_tier`, `downstream_contract_exists`, `service_amount`, `media_amount` (`Discovery = 0.00`, `> 0` từ `Proposal/Offer`), `is_paid`, `next_action_at`, `next_action_state (SCHEDULED \| UNSCHEDULED_NEEDS_FOLLOWUP)`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` |
| **`M02`** | 10 | `Deal_Stage_History` | `Nhóm C` | **Active `SL03`** | Append-Only, `Redact-Before-Insert`, `hold_interval_seconds` |
| **`M02`** | 11 | `Activities` | `Nhóm A` *(Content-Immutable + `INV-27`)* | **Active `SL03`** | `activity_type`, `is_substantial_contact`, `ai_draft_payload`, `ai_verified_by`, `content_sha256`, `redacted_content_sha256`, `redacted_deletion_ledger_ids[]`, `pending_erasure_ledger_ids[]`, `active_legal_hold_ids[]` (`SELECT ... FOR UPDATE` trên `Lane 3`, cấm dùng điều kiện `privacy_redacted_at IS NULL`) |
| **`M02`** | 12 | `Deal_Buying_Group_Refs` | `Nhóm A` | **DDL Sẵn sàng (`[X3]`) / Hoãn UX đa vai trò sang `SL04+`** | `deal_buying_role_code`, `c01_account_role_code` — *xem giải trình xử lý `[X3]` ngay bên dưới* |
| **`M02`** | 13 | `Pipeline_Entity_Tags` | `Nhóm A` | **Tắt cờ `OFF` (`SL04–SL07`)** | Phục vụ `M24-F03` `ADD_TAG \| REMOVE_TAG` mở rộng |
| **`M13`** | 1 | `Resources` | `Nhóm B-Catalog` | **Active `SL03`** | `workspace_id NULL` chia sẻ chéo workspace, `capacity_mode (EXCLUSIVE_SINGLE \| POOLED_CAPACITY)`, `physical_capacity` |
| **`M13`** | 2 | `Appointments` | `Nhóm A` | **Active `SL03`** | `subject_type/id`, `schedule_version`, `hold_expires_at` (`30p`), `intake_mode`, `suppress_automation_on_cutover`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, `redacted_deletion_ledger_ids[]` |
| **`M13`** | 3 | `Appointment_Participants` | `Nhóm A` | **Active `SL03`** | `staff_conflict_overridden`, `override_by_manager_id`, `override_reason` |
| **`M13`** | 4 | `Resource_Bookings` | `Nhóm A` | **Active `SL03`** | `EXCLUDE USING gist (tenant_id WITH =, resource_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&) WHERE (status = 'CONFIRMED' AND capacity_mode_snapshot = 'EXCLUSIVE_SINGLE')` |
| **`M13`** | 5 | `Appointment_Reminders` | `Nhóm A` | **Active `SL03`** | `fire-at-due`, `schedule_version`, `fire_due_at`, hủy `100%` dòng `SCHEDULED` cũ trong cùng `1` Tx đổi/hủy |
| **`M13`** | 6 | `Appointment_Outcomes` | `Nhóm A` *(Content-Immutable + `INV-27`)* | **Active `SL03`** | `outcome_status (COMPLETED \| NO_SHOW)`, `content_sha256`, `redacted_content_sha256`, `redacted_deletion_ledger_ids[]`, `pending_erasure_ledger_ids[]`, `active_legal_hold_ids[]` (`SELECT ... FOR UPDATE` trên `Lane 3`) |
| **`M13`** | 7 | `Appointment_Lifecycle_Events` | `Nhóm C` | **Active `SL03`** | Append-Only, `Redact-Before-Insert`, `0` PII |
| **`M13`** | 8 | `Field_Checkin_Evidences` | `Nhóm A` *(Content-Immutable + `INV-27`)* | **Khóa cứng `P2 OFF` toàn `SL03`** | Khóa sau `ENABLE_M13_GPS_CHECKIN_P2 = OFF` (`[OPEN-GAP: GAP-M13-03]`) |
| **`M18`** | 1 | `KPI_Definitions` | `Nhóm B-Gov` | **Active `SL03`** | `workspace_id NULL` / `legal_entity_id NULL`, RLS chỉ `AGENCY\|SYSTEM`, `formula_ast_json` (0 raw SQL), `economic_scope`, `basis_kind`, `direction`, `min_sample_size DEFAULT 30` |
| **`M18`** | 2 | `KPI_Targets` | `Nhóm A` | **Active `SL03`** | `metric_id`, `formula_version`, `target_value`, `target_range_min/max` |
| **`M18`** | 3 | `Metric_Facts` | `Nhóm C` *(Monthly `RANGE` Partition)* | **Active `SL03`** | Append-Only, `Redact-Before-Insert`, `legal_entity_id NN`, `is_effective_partition_source`, `metric_value NULL != 0`, `provider_delay_ms`, `agent_net_response_ms` |
| **`M18`** | 4 | `Touchpoints` | `Nhóm C` *(KHÔNG partition `ADR-010`)* | **Active `SL03`** | Append-Only, `Redact-Before-Insert`, `channel_classification`, `sanitized_utm_json`, `click_id_hmac` (`MISSING_TRACKING_UNKNOWN != DIRECT_OBSERVED`) |
| **`M18`** | 5 | `Outcome_Events` | `Nhóm C` | **Active `SL03`** | Append-Only, `milestone_kind` (`SL03` bắt `LEAD_QUALIFIED \| DEAL_WON`; `SL05` mở `CASH_COLLECTED \| REFUND_REVERSAL`) |
| **`M18`** | 6 | `Data_Quality_Issues` | `Nhóm A` | **Active `SL03` (Cảnh báo nhẹ)** | `issue_dedup_key`, `spawned_c16_task_id`, `sla_due_at`, `active_legal_hold_ids[]` (cấm đóng bằng điền giả `0`) |
| **`M18`** | 7 | `Report_Snapshots` | `Nhóm A` *(Content-Immutable + `INV-27`)* | **Hoãn sang `SL05` (`+1 = 7`)** | Phục vụ `M18-F06 / F08` đóng băng báo cáo & P&L `4` lớp |
| **`M18`** | 8 | `Attribution_Credits` | `Nhóm C` | **Hoãn sang `SL07A` (`+2 = 9`)** | Khóa sau `ENABLE_M18_ATTRIBUTION_ENGINE_P1 = OFF` (`[OPEN-GAP: O07]`) |
| **`M18`** | 9 | `Report_Schedules` | `Nhóm A` | **Hoãn sang `SL07A` (`+2 = 9`)** | Khóa sau `ENABLE_M18_SCHEDULED_REPORTS_P1 = OFF` (`[OPEN-GAP: GAP-M18-03]`) |
| **`M18`** | 10 | `Platform_Export_Intents` | `Nhóm A` | **Hoãn sang `SL07B` (`+2 = 11`)** | Khóa sau `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1 = OFF` (`[OPEN-GAP: GAP-M18-03]`) |
| **`M18`** | 11 | `Adhoc_Report_Queries` | `Nhóm A` | **Hoãn sang `SL07B` (`+2 = 11`)** | Khóa sau `ENABLE_M18_ADHOC_QUERY_BUILDER_P1 = OFF` (`AST JSONB`, 0 raw SQL) |

#### B. Đối soát Minh bạch `[X3]` (`Deal_Buying_Group_Refs`) & `[X4]` (Lũy kế Bảng `SL00–SL03`)

- **Xử lý minh bạch xung đột `[X3 — M02.Deal_Buying_Group_Refs]` (`M02#L608` vs `M02#L506 / L-T09 / C02-T05B`):**
  - Trong tệp `M02` đã khóa `Reviewed`, dòng `M02#L608` xếp `Deal_Buying_Group_Refs` vào nhóm tắt cờ tại `SL03` (giữ `11/13` bảng lõi), trong khi `M02#L506`, `M02-F05` và ca nghiệm thu `L-T09` / `C02-T05B` lại bắt buộc mọi Deal `B2B` phải có tối thiểu `>= 1` vai trò người mua hợp lệ đối soát qua `C01-P03 CheckContactAccountRole` (thiếu chặn `422 MISSING_BUYING_ROLE`).
  - **Phương án dung hòa không phá vỡ spec đã khóa (`0` chạm `M02/C02`):** Tại `SL03`, hệ thống thực thi đầy đủ kiểm soát `>= 1` vai trò người mua `B2B` thông qua `Deals.buyer_contact_id` đối soát sống với `C01-P03`, **đồng thời cấp sẵn DDL bảng `Deal_Buying_Group_Refs` (`1` dòng primary role phản chiếu cho `L-T09` / `C02-T05B`) và chỉ hoãn phần UX ma trận Buying Group đa vai trò nâng cao sang `SL04+`** (còn `Pipeline_Entity_Tags` giữ tắt hoàn toàn). Như vậy `M02` chạy `11` bảng nghiệp vụ thường trực (`+1` bảng tham chiếu DDL sẵn sàng = `11–12/13`), bảo toàn `100%` cả `M02#L608` lẫn `L-T09`/`C02-T05B`.
- **Đối soát số học lũy kế `[X4 — SL00–SL03]` (`~58 -> ~65 -> ~71` trên [RAID.md](../../03-planning/RAID.md) `ASM-SZ-05/10`):**
  - **Lịch sử định chuẩn trên `RAID.md` & Biên bản `/grill-me`:**
    1. Mốc Wave 1–2 ban đầu (`wave1-2-grill-me#L112`, trước khi tách `M13` & `M18`): **`~58` bảng active**.
    2. Mốc sau khi bổ sung `M13` (`+7` bảng active, `RAID.md ASM-SZ-05`): `58 + 7 =` **`~65` bảng active**.
    3. Mốc sau khi phân pha `M18` lõi (`+6` bảng active tại `SL03`, `wave5-grill-me#L120` & `RAID.md ASM-SZ-10`): `65 + 6 =` **`~71` bảng active** (trên tổng lộ trình `SL00–SL05: ~136–137`, `SL06: ~142–143`, toàn hệ `24/24` module = `347` bảng logic chuẩn `ADR-004`).
  - **Giải trình chênh lệch giữa con số tham chiếu `~71` (`Runtime-Active` tinh gọn) và `DDL Provisioned` chi tiết qua `SL00 -> SL03`:** Khi cộng dồn phần chi tiết hóa các bảng phụ không thể tắt của `SL02` (`[X1] +1` `M01.Contact_Import_Batches`, `[X2] +3` bảng phụ `M03`) và `[X3] +1` DDL `Deal_Buying_Group_Refs` (+ `2` bảng `M24` Bulk `Bulk_Command_Batches/Items` mở ở `SL03+`), tổng số bảng vật lý kích hoạt ở cụm `SL03` là **`M02 (11–12) + M13 (7) + M18 (6) = 24–25` bảng** (`+2` bảng `M24` Bulk). Toàn bộ khối lượng bảng của `SL00–SL03` đều nằm an toàn trên **`1` cụm Managed PostgreSQL `16`** duy nhất (`0` Redis/ES/ClickHouse rời theo `ADR-010`).

### 4.3. Trật tự Migration (`Expand -> Migrate -> Contract`), Physical FKs, UI Lõi & Observability

1. **Trật tự Migration (`Expand -> Migrate -> Contract`):**
   - **Bước 1 (Extension & Tiền đề):** Xác nhận PostgreSQL extension **`btree_gist`** đã cài từ `SL00` (`ADR-010`) phục vụ ràng buộc `EXCLUDE USING gist` của `M13.Resource_Bookings`; xác nhận hoàn tất `SL00`, `SL01` (`M16`) và `SL02` (`M01`, `M03` cùng `21` bảng nền tảng `M19/M23/M24`, bao gồm `M23.Assets` & `M23.Asset_Versions`).
   - **Bước 2 (`M02` `11–12` bảng):** `Pipelines`, `Pipeline_Stages` $\rightarrow$ `Lead_Queues` (`manager_user_id NN`) $\rightarrow$ `Leads`, `Lead_Assignments`, `Lead_SLA_Trackers`, `Lead_Transitions` (`Nhóm C`) $\rightarrow$ `Conversion_Records`, `Deals`, `Deal_Stage_History` (`Nhóm C`), `Activities` (`Nhóm A Content-Immutable` + `INV-27`), `Deal_Buying_Group_Refs` (DDL sẵn sàng `[X3]`).
   - **Bước 3 (`M13` `7` bảng):** `Resources` $\rightarrow$ `Appointments` $\rightarrow$ `Appointment_Participants`, `Resource_Bookings` (`EXCLUDE USING gist`), `Appointment_Reminders`, `Appointment_Outcomes` (`Nhóm A Content-Immutable` + `INV-27`), `Appointment_Lifecycle_Events` (`Nhóm C`). *(Không kích hoạt `Field_Checkin_Evidences` `P2 OFF`).*
   - **Bước 4 (`M18` `6` bảng lõi `SL03`):** `KPI_Definitions` (`Nhóm B-Gov`) $\rightarrow$ `KPI_Targets` $\rightarrow$ **`Metric_Facts` (`Nhóm C` có Declarative Monthly `RANGE` Partitioning trên `occurred_at`, đưa cột phân vùng vào PK & UNIQUE khử trùng theo `ADR-010`)**, **`Touchpoints` (`Nhóm C`, TUYỆT ĐỐI KHÔNG partition theo `ADR-010`)**, `Outcome_Events` (`Nhóm C`), `Data_Quality_Issues`.
   - **Bước 5 (`M24-F03` Bulk Actions — `+2` bảng mở DDL từ hàng đợi `SL00`):** Tạo `M24.Bulk_Command_Batches` và `M24.Bulk_Command_Items` (`Nhóm A`, bật `FORCE RLS` 6-GUC, chạy `DRY_RUN -> COMMIT` trên `Lane 3`, khóa cứng bất biến `INV-25` cấm đóng/chốt `DEAL` hàng loạt và cấm tác động `11` miền nhạy cảm với mã `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`).
   - **Bước 6 (`Physical Composite FKs` tại `SL03`):** Gắn Composite FKs `M02.Leads/Deals -> M01.Contacts/Accounts`, `M03.Business_Subjects.(lead_id, deal_id, appointment_id) -> M02.Leads/Deals & M13.Appointments`, `M13.Appointments -> M01.Contacts / M02.Leads / M02.Deals`, `M02.Deals.fast_track_quote_asset_id -> M23.Assets`, `M18.Data_Quality_Issues.spawned_c16_task_id -> M16.Tasks`.
2. **Màn hình Lõi từ [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md):**
   - **Màn hình #2 — `Hôm nay (Today Hub), Lead/Deal Pipeline & Quick Booking` (`/app/today`, `/app/pipeline`, `/app/calendar`, `Archetype L2`):**
     - `Z1`: Chuyển tab *Ưu tiên Bán hàng (`Sales Today M02`)* vs *Việc của tôi (`My Work M16`)*; chọn phễu `B2B` vs `B2C`; nút `+ Tạo Lead <= 3 trường (Alt+N)` mặc định `VN (+84)`; mở `Lead_Queues` che SĐT (`090***1234`); nút *Cập nhật lô Dry-Run (`M24-F03`)* khóa tuyệt đối không cho đóng/chốt `DEAL`.
     - `Z2`: Dải `4` hộp hành động (`GET /v1/sales/today` từ `M24-F06 TODAY_SALES_QUEUE`): `Lead Chờ Chạm SLA 60p`, `Task & Lịch hẹn M13 Hôm nay`, `Cần đặt lịch tiếp (UNSCHEDULED_NEEDS_FOLLOWUP — tách khỏi quá hạn giả)`, `Deal OnHold`.
     - `Z3`: `DualFunnelKanban` (`Discovery = 0 đ`, `Proposal > 0 đ`, `Negotiation`, `OnHold` giữ cột kèm đếm giờ dừng, `Won/Lost` hiện rõ cổng `SL03 Fast-Track + PDF CLEAN` vs `SL04+ M07 Quote`). **BOPLA cứng:** Sales khác nhóm, CS & Marketing Ops bị cắt `service_amount / media_amount / total_amount = null` (`commercial_amounts_masked = true`); ẩn `100%` điểm AI `FR12` ở `SL03`.
     - `Z4`: `QuickBookingDrawer` (`<= 4` trường trượt phải bằng `Alt+B`): Tiêu đề tự điền, Hình thức, `3` khung giờ rảnh gợi ý 1 chạm, Tài nguyên (lịch workspace khác che thành `"Busy (Shared Resource)"`); hỗ trợ `HOLD 30 phút` hoặc `Confirm`; gặp `409` **giữ `100%` Draft** + tô đỏ phòng/nhân sự trùng + gợi ý `3` khung giờ rảnh gần nhất.
     - `Z5`: Thanh trạng thái Offline PWA trên Mobile `< 768px` chỉ cho phép lưu tạm ghi chú cuộc gọi kèm `op_id` chống trùng khi có mạng lại (cấm chốt `Won` offline).
3. **Bảo toàn Bất biến `INV-26`, `INV-27` & Chỉ số Quan trắc (`Observability`):**
   - **`INV-26` (Internal DB-Only `1`-tx ACID):** Worker `Lead_SLA_Trackers` và `HoldExpirySweeper` không gọi HTTP ra ngoài trong DB transaction; chạy `SELECT ... FOR UPDATE SKIP LOCKED` + phát `M23-F12` nguyên tử. Mọi nhắc lịch ra kênh ngoài (nếu bật sau này) đi qua `M19.Outbound_Intents` 3 pha CAS.
   - **`INV-27` (Xóa PII Đa chủ thể trên `Lane 3`):** Worker `privacy_erasure_system_role` (`privacy_erasure_pool`, `NOBYPASSRLS`) lấy khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn trên **`M02.Activities`** và **`M13.Appointment_Outcomes`** với điều kiện `cardinality(active_legal_hold_ids) = 0 AND NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])`, nối `redacted_deletion_ledger_ids[]`, cập nhật `redacted_content_sha256` và **giữ nguyên `content_sha256` gốc**; vướng hold ghi vào `pending_erasure_ledger_ids[]` để quét bù. Tước `100%` quyền sửa/xóa trên các bảng `Nhóm C` (`Lead_Transitions`, `Deal_Stage_History`, `Appointment_Lifecycle_Events`, `Metric_Facts`, `Touchpoints`, `Outcome_Events`).
   - **Chỉ số Quan trắc Tối thiểu:** `lead_claim_cas_conflict_total`, `lead_sla_reclaim_total` & `manager_escalation_queue_size`, `m13_gist_conflict_total`, `m13_hold_expired_inline_total`, `m13_reminder_cancelled_on_reschedule_ratio` (bắt buộc `100%`), `m18_metric_ingest_lag_ms`, `m18_dq_open_issues_count`.

---

## 5. Chuyển đổi Vận hành (Cutover), Kịch bản Day-in-the-Life UAT & Quay lui Nghiệp vụ (Business Rollback)

### 5.1. Quy tắc `CUTOVER_INFLIGHT` Chi tiết (`GM-05` — Trích từ `M02 §6.1`, `M13 §6.1`, `M18 §6.1`)

1. **`M02` Cutover Lead & Deal Đang Đàm Phán (`M02 §6.1`):**
   - Cho phép nạp thẳng các Deal đang chạy từ Excel vào đúng giai đoạn thực tế (`Discovery / Proposal / Negotiation / OnHold`) với `intake_mode = 'CUTOVER_INFLIGHT'`, tự động cấp ân hạn **`cutover_next_action_grace_until = T_cutover + 72h`** để Sales cập nhật lịch hẹn/bước tiếp theo mà không bị báo đỏ quá hạn giả ngày đầu.
   - Bắt buộc đặt `suppress_automation_on_cutover = true` (tắt `100%` cảnh báo/SLA reclaim hàng loạt) và loại hoàn toàn khỏi mẫu số hiệu suất bán mới `O01`.
   - Mọi Lead/Deal lịch sử đứng tên nhân sự đã nghỉ việc được gán về `Branch Manager / Custodian` (`M14-F06`) để phân bổ có kiểm soát.
2. **`M13` Cutover Lịch Hẹn & Phòng Dùng Chung (`M13 §6.1`):**
   - Lịch hẹn có **`end_at < T_cutover`** nạp với `intake_mode = 'BACKFILL_HISTORY'`, chốt thẳng trạng thái cuối (`COMPLETED / CANCELLED / NO_SHOW`), tuyệt đối **không tạo `Resource_Bookings` hay `Appointment_Reminders`**.
   - Lịch hẹn tương lai **`end_at >= T_cutover`** bắt buộc chạy `DRY_RUN -> COMMIT` với `intake_mode = 'CUTOVER_INFLIGHT'` và `suppress_automation_on_cutover = true`, chỉ nạp hàng đợi nhắc cho các lịch còn cách **`> 2 giờ`**.
   - **Xử lý đụng phòng `EXCLUSIVE_SINGLE` trong file cutover:** Không làm gãy toàn bộ batch — lịch ưu tiên 1 giữ `CONFIRMED`, lịch trùng thứ 2 tự động hạ xuống `TENTATIVE` và đẩy vào **`Coordinator Cutover Conflict Queue`** cho `Resource Coordinator` xử lý thủ công.
   - Lịch `CONFIRMED` cutover tự động thỏa ân hạn `72h` trên `M02.Deals.next_action_at` mà không cộng vào mẫu số bán mới `O01`.
3. **`M18` Cutover Số Liệu Nền BI (`M18 §6.1`):**
   - Mọi bản ghi lịch sử nạp vào `Metric_Facts / Touchpoints / Outcome_Events` bắt buộc gắn `source_intake_mode = 'CUTOVER_INFLIGHT' | 'HISTORICAL_BACKFILL_SILENT'`, tách cứng khỏi mẫu số bán mới & `O01`.
   - Khóa cứng `0` lệnh phát sinh trên `Platform_Export_Intents` / `Report_Schedules` trong quá trình nạp lịch sử; bắt buộc chạy `Dry-run` (tuyệt đối không điền consent giả `U18`) và đối soát biên bản số dư đầu kỳ (`CUTOVER_OPENING_BASELINE`) do `Finance Lead + CMO` xác nhận trước khi mở Dashboard.

### 5.2. Kịch bản `Day-in-the-Life Business UAT` Đa vai trò (`3` Kịch bản)

1. **`SL03-UAT01` — Một ngày Sales Today, Lead Queue, Pipeline Kanban & Chốt Deal Won `FAST_TRACK_APPROVED`:**
   - *Bối cảnh:* `2` `Sales` (thuộc `2` nhóm khác nhau), `1` `Sales Manager`, `1` `CEO / Owner` ở chế độ `TEAM`.
   - *Diễn biến:* Lead từ `SL02` `M03.ConversationTriaged` chảy vào `Lead_Queues` (che SĐT/Email) $\rightarrow$ `2` Sales cùng bấm `Claim` (`1` người `200 OK`, người kia `409` không lộ PII) $\rightarrow$ Sales Log cuộc gọi 2 chạm (`Alt+C`) và Convert sang Deal `B2B` tại `Discovery = 0.00 VND` (kiểm `C01-P03` vai trò người mua hợp lệ) $\rightarrow$ Sales kéo thẻ sang `Proposal` khi tiền vẫn `0.00` bị chặn `422 COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL` & hoàn tác vị trí thẻ giữ Draft $\rightarrow$ Sales nhập `service_amount + media_amount > 0` $\rightarrow$ Sales nhóm 2 xem danh sách xác nhận tiền bị che sạch (`BOPLA`) $\rightarrow$ Sales đính kèm PDF báo giá `CLEAN` gửi chốt Won vượt ngưỡng `TEAM` $\rightarrow$ `Sales Manager` duyệt Cấp 1 & `CEO` duyệt Cấp 2 (`M23-F04`, `Maker != Checker`) $\rightarrow$ Deal `WON` phát `M02.DealWonHandedOff`.
2. **`SL03-UAT02` — Một ngày Đặt lịch Nhanh `M13`, Phòng Dùng chung & Chốt Kết quả trên `My Work` (`M16`):**
   - *Bối cảnh:* `Sales Chi nhánh HCM`, `AM Chi nhánh HN` (cùng dùng `Phòng Studio A` shared), `Sales Manager`.
   - *Diễn biến:* `AM HN` đã đặt `CONFIRMED` `Phòng Studio A` lúc `14:00–15:00` $\rightarrow$ `Sales HCM` mở `Quick Booking Drawer` (`Alt+B`, `<= 4` trường) thấy khung `14:00–15:00` hiển thị trung tính `"Busy (Shared Resource)"` (`appointment_id = null`, thử gọi URL trực tiếp nhận `404`) $\rightarrow$ `Sales HCM` cố tạo đụng giờ nhận `409` nhưng **giữ `100%` Draft** + `3` khung giờ rảnh gợi ý $\rightarrow$ chọn khung mới `HOLD 30p`, kiểm tình huống quá `30p` bị chặn inline `hold_expires_at > now()`, tạo lại `HOLD` mới & `Confirm` (thử thêm nhánh `Manager Override` đụng lịch nhân sự có lý do + audit) $\rightarrow$ xác nhận `Deals.next_action_at` xanh hóa (`SCHEDULED`) $\rightarrow$ đổi lịch sang `16:00` xác nhận `100%` `Appointment_Reminders` cũ bị hủy trong cùng Tx DB $\rightarrow$ chốt `COMPLETED` trực tiếp từ `My Work` (`M16`) sinh `M02.Activities (MEETING)` và chuyển Deal sang `UNSCHEDULED_NEEDS_FOLLOWUP`.
3. **`SL03-UAT03` — Một ngày Điều hành trên `M18` Core BI, `Data_Quality_Issues` & Tuân thủ `INV-27`:**
   - *Bối cảnh:* `CEO`, `CMO`, `Data Steward`, `Privacy Owner`.
   - *Diễn biến:* `CEO/CMO` mở Dashboard `M18-F04` xác minh `CAC` loại `100%` `CLIENT_MEDIA_PASS_THROUGH`, `O01` hiện đủ `4` bộ đếm thô tách `CUTOVER_INFLIGHT`, `composite_health_score = NULL` (`[OPEN-GAP: GAP-M18-01]`), mẫu số `0` hiện `UNAVAILABLE_ZERO_DENOMINATOR`, `< 30` mẫu hiện `LOW_SAMPLE_WARNING` và không có nhãn `"AI Forecast"` $\rightarrow$ `Data Steward` mở `Data_Quality_Issues` thử đóng bằng điền giả `0` bị chặn `422 FAKE_ZERO_RESOLUTION_FORBIDDEN`, bấm tạo Task `C16-P01` (`DRAFT` vì `sla_due_at IS NULL`) $\rightarrow$ `Privacy Owner` phát `M20.SubjectErasureExecuted` lên `M02.Activities` & `M13.Appointment_Outcomes` kiểm chứng `SELECT ... FOR UPDATE` (`Lane 3`, giữ `content_sha256`, quét bù `pending_erasure_ledger_ids[]` sau khi gỡ hold).

### 5.3. Quy trình Quay lui Nghiệp vụ Phi Hủy Dữ liệu (`Business Rollback`)

- **Nguyên tắc bất di bất dịch:** Tuyệt đối **không `DROP` bảng**, không xóa cứng `Leads`, `Deals`, `Appointments`, `Lead_Transitions`, `Deal_Stage_History`, `Appointment_Lifecycle_Events`, `Metric_Facts`, `Touchpoints` hay `Outcome_Events`.
- **Các bước quay lui an toàn khi phát sinh sự cố vận hành `SL03`:**
  1. **Tạm dừng tự động hóa & khóa chốt mới:** Tạm dừng worker `Lead_SLA_Trackers` và `Appointment_Reminders` qua cờ `M23-F09`; chuyển `/app/pipeline` sang chế độ tra cứu Read-Only nếu phát sinh lệch quy trình duyệt `FAST_TRACK_APPROVED`.
  2. **Xuất sổ theo dõi song song có audit:** Xuất danh sách Lead `OPEN`, Deal đang đàm phán và lịch hẹn tương lai `>= now()` qua luồng `M23-F07 -> SEC03` (giữ đầy đủ `BOPLA` masking theo vai trò) để `Sales Director` & `Resource Coordinator` điều phối tiếp không rơi rớt khách.
  3. **Bảo toàn bất biến lịch sử & DR Restore:** Mọi bảng `Nhóm C` Append-Only giữ nguyên đối chiếu kiểm toán; nếu buộc restore DB, chạy đủ `5` bước `Post-Restore DR Startup Fence` (`ADR-007`) để chuyển toàn bộ `Appointment_Reminders` & `Internal_Notifications` quá hạn sang `EXPIRED_DR_SKIPPED` trước khi mở lại traffic.

---

## 6. Test Applicability Matrix & Kịch bản Kiểm chứng (`Not Run`)

> **Trạng thái kiểm chứng hiện hành (`INV-16`, `AGENTS.md`):** Kho chưa có mã nguồn ứng dụng (`Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`). Toàn bộ bảng kiểm thử dưới đây mang trạng thái **`Not Run`**.

### 6.1. Ma trận Áp dụng Bộ Test Nguồn (`M02`, `C02`, `M13`, `C13`, `M18`, `C18`)

| Nguồn Spec / Contract | Nhóm Mã Test Nguồn *(Đúng Namespace)* | Phạm vi Kiểm chứng tại `SL03` | Status |
|---|---|---|---|
| **[M02 §6.2](../modules/M02-LEAD-DEAL-PIPELINE.md)** (`30` ca) | `L-T01..L-T04`, `L-T05A`, `L-T05B`, `L-T06..L-T09`, `L-T10A`, `L-T10B`, `L-T11`, `L-T12A`, `L-T12B`, `L-T12C`, `L-T13..L-T19`, `L-T20A`, `L-T20B`, `L-T21`, `L-T22`, `L-T23A`, `L-T23B`, `L-T24` | Core `P0` bắt buộc tại `SL03`: `Lead_Queues` che PII & `Claim CAS`, `Lead_SLA_Trackers` `60p / <= 2 vòng`, `RECYCLED` `episode_seq`, `Convert` đa Deal & `B2B` `C01-P03` (`L-T09`), `Discovery = 0.00` vs `Proposal > 0`, `OnHold`, `FAST_TRACK_APPROVED` `2` cấp PDF `CLEAN` & khóa khi bật `M07`, `CUTOVER_INFLIGHT +72h`, `INV-27` xóa PII `Activities`; các ca Auto-Route / Auto-Recycle / AI Scoring chạy **Negative Gate `OFF`** | `Not Run` |
| **[C02 §4](../contracts/M02-DEAL-WON-HANDOFF.md)** (`19` ca) | `C02-T01`, `C02-T02`, `C02-T03A`, `C02-T03B`, `C02-T04`, `C02-T05A`, `C02-T05B`, `C02-T06`, `C02-T07A`, `C02-T07B`, `C02-T08..C02-T12`, `C02-T13A`, `C02-T13B`, `C02-T14`, `C02-T15` *(namespace `C02-T*`)* | Hợp đồng công khai `C02-P01..P06` (gồm `C02-T05B` đối soát vai trò `B2B` `C01-P03`, `BOPLA` masking tiền Deal, offboarding handover) và Negative Gate khóa `C02-P07` (`C02-T15`) tới `SL07A+` | `Not Run` |
| **[M13 §6.2](../modules/M13-APPOINTMENTS-RESOURCES.md)** (`23` ca) | `M13-T01..M13-T04`, `M13-T05A`, `M13-T05B`, `M13-T06A`, `M13-T06B`, `M13-T07..M13-T17`, `M13-T18A`, `M13-T18B`, `M13-T19`, `M13-T20` | Core `P0` tại `SL03`: `HOLD 30p` kiểm inline `hold_expires_at > now()`, `EXCLUDE USING gist`, `409` vật lý vs `Manager Override` nhân sự, hủy `100%` `Appointment_Reminders` trong 1 Tx, chốt `COMPLETED/NO_SHOW` từ `My Work`, che `"Busy (Shared Resource)"`, `CUTOVER_INFLIGHT`, `INV-27` trên `Appointment_Outcomes`; Negative Gate `403` cho Calendar Sync `P1` (`M13-T19`) và GPS Check-in `P2` (`M13-T18A`, `M13-T18B`, `M13-AC04`) | `Not Run` |
| **[C13 §4](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md)** (`12` ca) | `C13-T01..C13-T12` *(namespace `C13-T*`)* | Hợp đồng công khai `C13-P01..P06` (`excludes_hr_leave = true` trên `C13-P05`, `409` GiST, `404` Non-Disclosure, handover `C13-P06`) | `Not Run` |
| **[M18 §6.2](../modules/M18-BI-REPORTING-EXPANSION.md)** (`SL03` Core vs `Deferred`) | **Áp dụng `SL03` (`9` ca):** `M18-T01`, `M18-T02`, `M18-T05`, `M18-T08`, `M18-T18..M18-T22`. **Hoãn `SL05` (`9` ca):** `M18-T03`, `M18-T04`, `M18-T06`, `M18-T07`, `M18-T09`, `M18-T11` *(export lẻ)*, `M18-T12`, `M18-T16`, `M18-T17`. **Hoãn `SL07A/B` (`4` ca):** `M18-T10`, `M18-T13..M18-T15` | Kiểm lõi `SL03`: `KPI_Definitions` (`formula_version + 1`, cấm raw SQL), `KPI_Targets` (`UNAVAILABLE_ZERO_DENOMINATOR`, `< 30` `LOW_SAMPLE_WARNING`), `Metric_Facts / Touchpoints / Outcome_Events (DEAL_WON)`, `4` rổ kinh tế (`CAC` loại Media Pass-Through), `O01` `4` bộ đếm, `GAP-M18-01` `composite_health_score = NULL`, `Data_Quality_Issues` cấm điền giả `0` + Task `C16 DRAFT`; các cờ `P1/P2` chạy Negative Gate `422` | `Not Run` |
| **[C18 §4](../contracts/M18-METRIC-FACTS-EXPORT.md)** (`19` ca) | `C18-CT01..C18-CT17`, `C18-CT18A`, `C18-CT18B` *(namespace `C18-CT*`)* | Áp dụng các ca `C18-P01..P04` (Dashboard/Health), `C18-P06 (QUERY_P0_SOURCE_COVERAGE)`, `C18-P08` (`SL03`); các ca `C18-P05`, `PNL_4_LAYER`, `SL07A/B` chạy Negative Gate hoặc hoãn đúng lát cắt `SL05 / SL07A / SL07B` | `Not Run` |

### 6.2. Kịch bản Kiểm chứng Tích hợp Đặc thù Lát cắt `SL03` (`SL03-T01..T12` & `SL03-UAT01..03`)

*(Tuân thủ `INV-28`: tách riêng tường minh nhánh thành công `200 OK` và nhánh tranh chấp/xung đột `409 Conflict`.)*

| Mã Test | Kịch bản & Thiết lập Kiểm chứng | Kết quả Bắt buộc (`Expected`) | Status |
|---|---|---|---|
| `SL03-T01` | Hai `Sales` cùng mở `Lead_Queues` (xác nhận che SĐT/Email trước `Claim`) và bấm `Claim` đồng thời trên cùng `Lead` (`INV-28`); kèm kiểm tra `NO_CAPACITY != INVALID` và `RECYCLED` giữ `1` `Leads` gốc | Đúng `1` Sales thắng nhận **`200 OK`** (mở PII theo quyền, tạo `1` `Lead_Assignments` active); Sales còn lại nhận **`409 CONFLICT_ALREADY_CLAIMED`** không lộ PII; tái chế tăng `Lead_Transitions.episode_seq` mà không tạo trùng `Leads` | `Not Run` |
| `SL03-T02` | Đặt lịch `M13` trên cùng phòng `EXCLUSIVE_SINGLE`: (a) `2` giao dịch `Confirm` trùng khung giờ đồng thời (`INV-28`); (b) `Confirm` khi `HOLD 30p` vừa hết hạn (`hold_expires_at <= now()`, sweeper nền chưa chạy `RV04`); (c) đụng lịch nhân sự và `Manager` thực hiện `Override` | (a) Đúng `1` lệnh **`200 OK`**, lệnh thứ 2 bị `EXCLUDE USING gist` chặn cứng **`409 RESOURCE_BOOKING_CONFLICT`** (cấm override phòng vật lý, giữ `100%` Draft + `3` gợi ý giờ rảnh); (b) kiểm inline từ chối **`409 HOLD_EXPIRED`**; (c) `Manager Override` lịch nhân sự thành công **`200 OK`** khi có `override_reason` + ghi `Audit_Logs` | `Not Run` |
| `SL03-T03` | Chuyển đổi `C02-P03 ConvertLeadToDeal` (`B2B` vs `B2C`, hỗ trợ multi-deal bằng `conversion_key`), giữ `Discovery = 0.00 VND`, sau đó kéo sang `Proposal` (`B2B`) / `Offer` (`B2C`) với tiền `= 0.00` rồi nhập `> 0.00` | `B2C` không tạo `Account` giả; multi-deal tạo nhiều Deal từ cùng `lead_id` qua `conversion_key` khác nhau; `Discovery = 0.00` trả **`200 OK`**; chuyển `Proposal/Offer` với tổng tiền `= 0` bị chặn **`422 COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL`** (hoàn tác kéo thẻ & giữ Draft); nhập `> 0` thành công **`200 OK`** | `Not Run` |
| `SL03-T04` | Kiểm `Lead_SLA_Trackers` `Safe Default Pilot` (`60 phút / <= 2 vòng`, `1`-tx PG ACID `FOR UPDATE SKIP LOCKED` `INV-26`) trong 2 trường hợp: `System_Calendars = ACTIVE` và `System_Calendars = DRAFT` | Khi `ACTIVE`: quá `60p` làm việc thu hồi tự động tối đa `2` vòng, vòng 3 đẩy `MANAGER_ESCALATION` Queue trong đúng `1` Tx DB kèm `Lead_Transitions` & `M23-F12`; khi `DRAFT`: giữ `PENDING_POLICY`, không thu hồi hay báo quá hạn giả | `Not Run` |
| `SL03-T05` | Chốt `Deal Won` ở `SL03` qua `FAST_TRACK_APPROVED` (`GM-09B`): (a) thiếu PDF hoặc PDF `PENDING/QUARANTINED`; (b) PDF `CLEAN` + `Sales Manager` duyệt Cấp 1 (và `CEO` duyệt Cấp 2 vượt ngưỡng `TEAM`, chặn self-approval `403`); (c) bật cờ `M07_QUOTE_GATE_ENABLED = ON` (`SL04`) và thử chốt lại bằng Fast-Track | (a) chặn `422 ASSET_NOT_CLEAN`; (b) đủ duyệt `Maker != Checker` trả **`200 OK`** & phát `M02.DealWonHandedOff`; (c) khóa cứng cổng Fast-Track cho Deal mới trong khi các Deal đã `WON` trước đó vẫn được bảo toàn (`Grandfathering`) | `Not Run` |
| `SL03-T06` | Tạo lịch `M13` `CONFIRMED` gắn Deal (`M02.Deals.next_action_at` chuyển `SCHEDULED`) kèm `Appointment_Reminders` `[1440, 60]` phút $\rightarrow$ Reschedule/Cancel lịch $\rightarrow$ Chốt `COMPLETED / NO_SHOW` trên `My Work` (`M16`) | Đổi/hủy lịch hủy **`100%`** dòng `Appointment_Reminders` `SCHEDULED` cũ trong cùng `1` Tx DB (`M13-AC03`); chốt kết quả tự sinh `M02.Activities (MEETING)` và nếu hết task/lịch kế tiếp chuyển `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'` | `Not Run` |
| `SL03-T07` | Xác minh giải pháp `[X3]` cho Deal `B2B` (`L-T09` / `C02-T05B`): tạo/chuyển đổi Deal `B2B` với `buyer_contact_id` không có vai trò active tại `C01-P03` vs có vai trò hợp lệ (`DECISION_MAKER`) | Thiếu vai trò hợp lệ tại `C01-P03` bị chặn **`422 MISSING_BUYING_ROLE`**; có vai trò hợp lệ trả **`200 OK`** và ghi nhận nhất quán trên `Deals.buyer_contact_id` + dòng primary của `Deal_Buying_Group_Refs` | `Not Run` |
| `SL03-T08` | Đẩy chuỗi sự kiện `M02/M03/M13` vào `M18-F03` (gồm cả `DEAL_WON`, `CLIENT_MEDIA_PASS_THROUGH`, nguồn thiếu UTM, mẫu số `0`, cỡ mẫu `< 30`, bản ghi `CUTOVER_INFLIGHT` và replay trùng `event_id`) rồi truy vấn `C18-P04` | Thu nhận idempotent không cộng trùng; `CAC` loại `100%` `CLIENT_MEDIA_PASS_THROUGH`; thiếu UTM gắn `MISSING_TRACKING_UNKNOWN` (không gộp `DIRECT_OBSERVED`); `NULL != 0`; mẫu số `0` trả `UNAVAILABLE_ZERO_DENOMINATOR`; `< 30` gắn `LOW_SAMPLE_WARNING`; `O01` hiện đủ `4` bộ đếm thô loại `CUTOVER_INFLIGHT`; `composite_health_score = NULL` (`GAP-M18-01`) | `Not Run` |
| `SL03-T09` | Tạo bản ghi `M18.Data_Quality_Issues` có `sla_due_at IS NULL`, thử đóng bằng điền giá trị giả `0`, rồi bấm tạo Task khắc phục qua `C18-P08 -> C16-P01` | Đóng bằng điền giả `0` bị chặn **`422 FAKE_ZERO_RESOLUTION_FORBIDDEN`**; tạo Task `C16-P01` idempotent thành công với `initial_lifecycle = 'DRAFT'` (vì `sla_due_at IS NULL`), `0` sửa đổi phá vỡ hợp đồng `C16` | `Not Run` |
| `SL03-T10` | Kiểm `BOPLA`, Non-Disclosure & `C13-P05`: (a) Sales khác nhóm/CS/Marketing Ops gọi `C02-P04` xem Deal; (b) User Workspace B gọi `C13-P01` trên phòng dùng chung có lịch của Workspace A & thử đọc trực tiếp `appointment_id`; (c) gọi `C13-P05 ListBookedIntervalsForCapacity` | (a) Cắt `service_amount / media_amount / total_amount = null` (`commercial_amounts_masked = true`); (b) `C13-P01` che thành **`"Busy (Shared Resource)"`** (`appointment_id = null`), đọc trực tiếp trả **`404 RESOURCE_NOT_FOUND_OR_DENIED`**; (c) `C13-P05` trả `excludes_hr_leave = true` | `Not Run` |
| `SL03-T11` | (a) Chạy `CUTOVER_INFLIGHT` `M02` (`+72h`), `M13` (`< T_cutover` `BACKFILL_HISTORY`, `>= T_cutover` 2 lịch đụng phòng chung) & `M18` (`HISTORICAL_BACKFILL_SILENT`); (b) Phát `M20.SubjectErasureExecuted` lên `M02.Activities` & `M13.Appointment_Outcomes` cả đang `Legal_Hold` lẫn sau gỡ hold (`INV-27`) | (a) Deal cutover có ân hạn `72h` tách mẫu số `O01`; `M13` lịch quá khứ `0` booking/reminder, lịch tương lai trùng phòng dòng 1 `CONFIRMED` & dòng 2 `TENTATIVE` đẩy `Coordinator Cutover Conflict Queue` không gãy batch; `M18` `0` lệnh export; (b) Worker `Lane 3` khóa `SELECT ... FOR UPDATE`, ghi `pending_erasure_ledger_ids[]` khi đang hold, quét xóa bù khi gỡ hold, nối `redacted_deletion_ledger_ids[]` (cấm dùng `privacy_redacted_at IS NULL`) và **giữ nguyên `content_sha256` gốc** | `Not Run` |
| `SL03-T12` | Negative Gate toàn bộ Feature Flags `OFF` & `INV-25` tại `SL03`: gọi `M02` Auto-Route / Auto-Recycle / AI Scoring / `C02-P07`, `M13` Calendar Sync `P1` / GPS Check-in `P2` (kiểm thêm thiếu GPS không suy `NO_SHOW`), `M18` `Attribution / Schedules / Ads Export / Ad-hoc AST / P2`, và `M24-F03` Bulk đóng `DEAL` | `M13` `P1/P2` trả **`403 FEATURE_FLAG_DISABLED`** (thiếu GPS không tạo `NO_SHOW`); `C02-P07` trả `403`; Bulk đóng `DEAL` trả **`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`**; các cờ `M02/M18` `OFF` trả `422 CAPABILITY_DISABLED` | `Not Run` |
| `SL03-UAT01` | Diễn tập `Day-in-the-Life` #1: `Lead_Queues` (che PII) $\rightarrow$ `Claim CAS` $\rightarrow$ `Convert` (`Discovery = 0.00`) $\rightarrow$ `Proposal > 0` $\rightarrow$ `BOPLA` $\rightarrow$ `FAST_TRACK_APPROVED` `2` cấp PDF `CLEAN` $\rightarrow$ `Deal Won` | Khép kín trên `/app/today` & `/app/pipeline` (`L2`), bảo toàn `Draft` khi `409/422`, đủ audit `Nhóm C` | `Not Run` |
| `SL03-UAT02` | Diễn tập `Day-in-the-Life` #2: `Quick Booking <= 4` trường $\rightarrow$ `"Busy (Shared Resource)"` & `409` giữ Draft + `3` giờ rảnh $\rightarrow$ `HOLD 30p` & `Manager Override` $\rightarrow$ Đổi giờ hủy `100%` nhắc cũ $\rightarrow$ Chốt trên `My Work` (`M16`) | Không đụng phòng vật lý, xanh hóa `Deals.next_action_at`, sinh `M02.Activities (MEETING)` tự động | `Not Run` |
| `SL03-UAT03` | Diễn tập `Day-in-the-Life` #3: Dashboard `M18` `4` rổ / `O01` `4` bộ đếm / `Health = NULL` $\rightarrow$ `Data_Quality_Issues` cấm điền giả `0` & mở Task `C16 DRAFT` $\rightarrow$ Xóa PII `INV-27` (`M02.Activities` & `M13.Appointment_Outcomes`) | Không lệch `CAC`, không tự chấm điểm giả, bảo toàn `content_sha256` gốc | `Not Run` |

---

## 7. Danh sách Gate Sẵn sàng (`Ready / Exit Criteria`) & Blocking Gaps

### 7.1. Cổng Sẵn sàng (`Ready / Stage-Gate SL03` — Trước Code & Trước Go-Live)

1. **Cổng Mở Code `SL03` (`Stage-Gate SL03-Dev`):**
   - Đã hoàn tất `Stage-Gate SL00`, `SL01` và `SL02` (Mock Adapter đạt chuẩn + `ADR-010` `5` CI Gates trên `PostgreSQL 16` kèm extension `btree_gist`).
   - Phê duyệt chuyển giai đoạn khỏi `Documentation-Only` (`[OPEN-GAP: GAP-01]`), chốt Physical DDL + OpenAPI cho `M02 (11–12)` + `M13 (7)` + `M18 (6, gồm Monthly RANGE Partition trên Metric_Facts)` (`[OPEN-GAP: GAP-04]`) và test harness thật (`[OPEN-GAP: GAP-10]`).
2. **Cổng Go-Live Nghiệp vụ `SL03` (`Stage-Gate SL03-Live`):**
   - Kích hoạt `M23.System_Calendars = ACTIVE` (`[OPEN-GAP: GAP-16]`, `[OPEN-GAP: W-O03]`) để đồng hồ `Safe Default Lead SLA 60p` (`[OPEN-GAP: GAP-M02-01]`) và khung nhắc lịch `M13` (`[OPEN-GAP: GAP-M13-01]`) hoạt động đúng giờ hành chính.
   - Nhập con số ngưỡng giá trị lớn Cấp 2 (`CEO / Owner`) cho cổng bắc cầu `FAST_TRACK_APPROVED` trong `M23.Approval_Matrix_Rules = ACTIVE` (`[OPEN-GAP: GAP-M02-05]`).
   - Nạp danh mục tài nguyên vật lý `M13.Resources`, danh sách `Lead_Queues` (`manager_user_id NN`) & chạy sạch `CUTOVER_INFLIGHT` (`Dry-run` + `CUTOVER_OPENING_BASELINE` có `Finance Lead + CMO` ký xác nhận).

### 7.2. Bảng `[OPEN-GAP]` Liên quan `SL03` (Khớp Chính xác [GAPS.md](../../03-planning/GAPS.md))

> **Lưu ý GAP Đã Đóng (Không còn là Blocker Mở):** `GAP-02` & `GAP-18` (đóng tại [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md)), `GAP-15` & `GAP-M14-03` (`O08a`: `2` chi nhánh / `1` pháp nhân, đóng tại `GM-08`), và `GAP-M16-07` (`INV-27` khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` + `pending_erasure_ledger_ids[]`, đóng tại `GM-05` & Bước `20b`).

| Mã GAP Mở | Mức độ Chặn tại `SL03` | Hành vi `Fail-Closed` / `Safe Default` Đã Khóa | Chủ Sở hữu Chốt |
|---|---|---|---|
| `[OPEN-GAP: GAP-01]`, `[OPEN-GAP: GAP-04]`, `[OPEN-GAP: GAP-10]` | **Chặn Triển khai Code & Migration** | Giữ `Documentation-Only` (`application_write_scope: null`, `Not Run`) tới khi ký `Stage-Gate` & chốt Physical DDL (`btree_gist`, Monthly Partition `Metric_Facts`) | Chủ dự án + Tech/DB Lead |
| `[OPEN-GAP: GAP-16]`, `[OPEN-GAP: W-O03]`, `[OPEN-GAP: GAP-07]`, `[OPEN-GAP: GAP-M02-01]`, `[OPEN-GAP: GAP-M13-01]` | **Chặn Kích hoạt SLA / Reminder Live** | `Safe Default Pilot` (`GM-09A`, `GM-03`): chạm Lead `60p / <= 2 vòng`, `hold_ttl = 30p` kiểm inline `hold_expires_at > now()`, nhắc `[1440, 60]` phút; thiếu `System_Calendars = ACTIVE` giữ `PENDING_POLICY` & khóa nhắc ngoài giờ | Ops Lead + Sales Director + Delivery Lead |
| `[OPEN-GAP: GAP-M02-05]` | **Chặn Cấu hình Ngưỡng Tiền Cấp 2 Live `SL03`** | `Safe Default` (`GM-09B`): bắt buộc PDF `CLEAN` + `Sales Manager` duyệt Cấp 1 (và `CEO / Owner` Cấp 2 khi vượt ngưỡng hoặc chưa khai báo ngưỡng trần ở `TEAM`); tự khóa khi bật `M07` ở `SL04` | Chủ dự án + Sales Director + Finance Lead |
| `[OPEN-GAP: O01]`, `[OPEN-GAP: GAP-M18-01]`, `[OPEN-GAP: GAP-M18-02]` | **Chặn Thẻ Đạt Mục tiêu `50 khách/tháng`, Điểm Health Gộp & SLA `DQ`** | `Fail-Closed`: `O01` hiện đủ `4` bộ đếm thô tách `CUTOVER_INFLIGHT`; `composite_health_score = NULL`; `Data_Quality_Issues` giữ `sla_due_at = NULL` (tạo Task `C16 DRAFT`) & khóa cứng `k-anonymity >= 5` HR cho `SL05` | Chủ dự án + CEO + CMO + Data Steward + HR/Finance Lead (`Luồng C v5`) |
| `[OPEN-GAP: GAP-M02-02]`, `[OPEN-GAP: GAP-M02-03]`, `[OPEN-GAP: GAP-M02-04]` | **Không chặn `SL03 P0`** *(Hoãn sang `SL06–SL07`)* | Khóa tắt Auto-Router, Auto-Recycle MQL & forecast dùng xác suất chưa hiệu chỉnh (`UNVERIFIED_BASELINE`); giữ `Lead_Queues` + `Claim CAS` & không tự chuyển `OnHold -> Lost` | Sales Director + CMO + Ops Lead + Finance |
| `[OPEN-GAP: GAP-M13-02]`, `[OPEN-GAP: GAP-M13-03]` | **Không chặn `SL03 P0`** *(Hoãn `SL06+` / Khóa cứng `P2 OFF`)* | `ENABLE_M13_EXTERNAL_CALENDAR_SYNC_P1 = OFF` (`SL06+`) & `ENABLE_M13_GPS_CHECKIN_P2 = OFF` toàn `SL03` (`403 FEATURE_FLAG_DISABLED`; thiếu GPS cấm suy `NO_SHOW`) | Integration Owner + Privacy Owner + Ops Lead |
| `[OPEN-GAP: O07]`, `[OPEN-GAP: GAP-M18-03]`, `[OPEN-GAP: GAP-M14-02]`, `[OPEN-GAP: GAP-M14-05]`, `[OPEN-GAP: GAP-17]`, `[OPEN-GAP: GAP-12]` | **Không chặn `SL03 P0`** *(Gated cho `SL05 / SL07A / SL07B`)* | Khóa `4` cờ `M18 P1 = OFF` & `3` cờ `P2 = OFF`; `CLIENT = AGGREGATE_ONLY`; `min_sample_size = 30` (`LOW_SAMPLE_WARNING`); không cam kết `RPO/RTO` hay timeline 90 ngày khi chưa chốt ngân sách | Chủ dự án + CMO + Finance + Tech/Privacy Owner (`Luồng C v5`) |

### 7.3. Tiêu chí `Done Milestone SL03` (Khi Chuyển sang Giai đoạn Code Sau này)

- Toàn bộ ca kiểm thử `SL03` (các ca `M02/C02/M13/C13/M18/C18` áp dụng + `SL03-T01..T12` + `SL03-UAT01..03`) có bằng chứng chạy thật trên `PostgreSQL 16` (`Testcontainers`, nạp `btree_gist`, `NOBYPASSRLS`) và vượt đủ `5` CI Gates của `ADR-010` (hiện toàn bộ là **`Not Run`**).
- `3` kịch bản `Day-in-the-Life Business UAT` (`SL03-UAT01..03`) được `Sales Director`, `CMO`, `Resource Coordinator` và `Data Steward` ký nghiệm thu trên màn hình `#2` (`/app/today`, `/app/pipeline`, `/app/calendar`) & Dashboard `M18` kèm bằng chứng Negative Gate toàn bộ cờ `OFF` (`Auto-Route`, `Recycle`, `AI Scoring`, `C02-P07`, `Calendar Sync P1`, `GPS P2`, `M18 P1/P2`, `Bulk Close Deal 403`).
- Diễn tập thành công `CUTOVER_INFLIGHT` (`M02 +72h`, `M13` xử lý trùng phòng không gãy batch, `M18` `CUTOVER_OPENING_BASELINE`) và `Business Rollback` + `DR Startup Fence` `5` bước có `Alert Owner` trực vận hành. **Không đồng nhất `Done SL03` với hoàn tất `Quote/Contract/Finance` (`SL04–SL05`) hay toàn bộ `M18` (`SL05 / SL07A / SL07B`).**
