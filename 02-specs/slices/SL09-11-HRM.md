# SL09–11 — Quản trị Nhân sự, Chấm công và Tính lương Theo 3 Giai đoạn (`SL09 HR-A -> SL10 HR-B -> SL11 HR-C`)

> **Tuyên bố Trạng thái (`Documentation-Only`):** Đặc tả lát cắt triển khai `SL09–11` thuộc `Wave 6 — Bước 22 (Đợt 22B)` (`Status: Reviewed (Conditional)`), nâng chuẩn từ đặc tả legacy `SL09-11` và truy vết trực tiếp về [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (**`Master v2.0`**, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), đồng bộ `1:1` với các đặc tả đã khóa `Reviewed` / `Reviewed (Conditional)`: [M22](../modules/M22-HUMAN-RESOURCES.md), [C22](../contracts/M22-HRM-PAYROLL-EVENTS.md), [M09](../modules/M09-AR-RECEIPTS-RECONCILIATION.md), [C09](../contracts/M09-ALLOCATION-REFUND-EVENTS.md), [M10](../modules/M10-COMMISSIONS-PAYOUTS.md), [C10](../contracts/M10-COMMISSION-PAYOUT-ROUTE.md), [M13](../modules/M13-APPOINTMENTS-RESOURCES.md), [C13](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md), [M14](../modules/M14-ORG-ACCESS-DELEGATION.md), [M16](../modules/M16-WORK-PROJECTS-TASK-CORE.md), [M18](../modules/M18-BI-REPORTING-EXPANSION.md), [M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) và [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md). **Ghi nhận phạm vi:** HRM đã được chấp thuận tích hợp vào tài liệu; các gate trong lát cắt này là điều kiện triển khai theo từng giai đoạn, không yêu cầu duyệt lại quyết định phạm vi. **Phạm vi ghi ứng dụng:** `application_write_scope: null`; toàn bộ ca kiểm thử hiện ở trạng thái **`application_tests: Not Run`**.

---

## 1. Manifest

| Hạng mục | Giá trị Chuẩn hóa (`Wave 6 Bước 22 — Đợt 22B`) |
|---|---|
| **Slice ID & Tên** | `SL09–11` — Quản trị Nhân sự, Chấm công và Tính lương Theo `3` Giai đoạn (`SL09 / HR-A` -> `SL10 / HR-B` -> `SL11 / HR-C`; `HR-D` ngoài phạm vi) |
| **Baseline** | [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` — Mục `3.16`, `4.25`, `5.22`, `6.8`, `7.9`, `8.7`, `9.18`, `A.9`, `Phụ lục J`) |
| **Status** | `Reviewed (Conditional)` |
| **Approved_Scope** | `Wave 6 Step 22 SL09-11 HRM 3-Phase Rollout (SL09 HR-A [23] -> SL10 HR-B [+1] -> SL11 HR-C [+11], 35 M22 Tables, 7 Flags OFF, 5 Legal/Payroll Firewalls GM6-21-03, 8-step Excel Cutover & >= 2 Parallel Run cycles; H-O01..10 Fail-Closed pending wave6-partner-hrm-questionnaire-20261206.md)` |
| **Approved_By** | `Chủ dự án (Project Owner)` |
| **Decision_Ref** | `DEC-20261216-WAVE6-STEP22-GRILL-ME (GM6-22-01..05); OWNER-SIGNOFF-WAVE6-STEP22-SLICES-20261216; DEC-20261206-WAVE6-STEP21-GRILL-ME (GM6-21-03)` |
| **Approved_At** | `2026-12-16` |
| **Decision_Basis** | `DEC-20261206-WAVE6-STEP21-GRILL-ME` (`GM6-21-01`, `GM6-21-03`, `GM6-21-04`, `GM6-21-05`, `GM6-21-06`, `GM6-21-07`), `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`, `DEC-20261205-STEP20B1-GRILL-ME` (`ADR-010`, `UX-IA-DESIGN-SYSTEM`), `DEC-20261122-WAVE3-GRILL-ME` (`GM3-04`, `GM3-05`) |
| **Phụ thuộc Lát cắt Trước** | **Pha 1 (`SL09 HR-A`) & Pha 2 (`SL10 HR-B`):** Cần kiểm soát nền tảng `M14` (identity/authority/offboarding), `M16` (checklist), `M19` (outbox/import/device), `M20` (privacy/retention/hold/`INV-27`), `M23` (`M23-F03/04/07/09/10/12`), `M24` (`worker_lane3_pool`) từ [SL00](SL00-SHARED-KERNEL-FOUNDATION.md), [SL01](SL01-INTERNAL-WORK.md) & `C13-P05` từ [SL03](SL03-LEAD-DEAL-APPOINTMENT.md) — **không đòi hỏi mọi module CRM kinh doanh hoàn thiện trước pilot `HR-A`**. **Pha 3 (`SL11 HR-C`):** Phụ thuộc trực tiếp [SL05](SL05-FINANCE-COMMISSION-BUDGET-PL.md) (`M09` sổ kỳ `PAYROLL_DISBURSEMENT`, `M10` `C10-P04` XOR, `M18-F08` P&L Lớp 3). |
| **Module Chủ quản & Phối hợp** | **Chủ quản trực tiếp:** [M22-HUMAN-RESOURCES.md](../modules/M22-HUMAN-RESOURCES.md) (`35` bảng). **Phối hợp liên miền:** [M09](../modules/M09-AR-RECEIPTS-RECONCILIATION.md), [M10](../modules/M10-COMMISSIONS-PAYOUTS.md), [M13](../modules/M13-APPOINTMENTS-RESOURCES.md), [M14](../modules/M14-ORG-ACCESS-DELEGATION.md), [M16](../modules/M16-WORK-PROJECTS-TASK-CORE.md), [M18](../modules/M18-BI-REPORTING-EXPANSION.md), [M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md). **Chặn cứng `100%`:** [M06](../modules/M06-AI-COPILOT-GOVERNED.md) (`403`) & `/portal/*` (`404`). |
| **Public Contracts & ADRs** | [C22](../contracts/M22-HRM-PAYROLL-EVENTS.md), [C09](../contracts/M09-ALLOCATION-REFUND-EVENTS.md), [C10](../contracts/M10-COMMISSION-PAYOUT-ROUTE.md), [C13](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C16](../contracts/M16-TASK-CORE-COMMANDS.md), [C18](../contracts/M18-METRIC-FACTS-EXPORT.md), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md), [C06](../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md) *(chặn `403`)*; [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..28`), [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md)..[ADR-007](../../01-architecture/decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) |
| **Quy mô Bảng PG-First** | **`35` bảng `M22`** (`22 Nhóm A` + `6 Nhóm A Content-Immutable INV-27` + `1 Nhóm B-Governance-Sensitive` + `6 Nhóm C Append-Only`) phân `3` pha: **`SL09 / HR-A: 23` \| `SL10 / HR-B: +1` (`24/35`) \| `SL11 / HR-C: +11` (`35/35`)** (`HR-D = 0` bảng; `0` bảng mới thêm từ `SL00–SL05`); khớp [RAID.md](../../03-planning/RAID.md) `ASM-SZ-10` (`347` bảng toàn kho `24/24` module) |
| **Capability Flags** | **`7` Feature Flags `M23-F09` khóa cứng `OFF` suốt `SL00–SL08` (`422 CAPABILITY_DISABLED`):** (`6` cờ `M22`: `ENABLE_M22_HR_A_CORE`, `ENABLE_M22_HR_B_SHIFT_OT`, `ENABLE_M22_HR_B_DEVICE_SYNC`, `ENABLE_M22_HR_C_PAYROLL_INTERNAL`, `ENABLE_M22_HR_C_PAYROLL_EXTERNAL` [`INTERNAL XOR EXTERNAL` theo `(legal_entity_id, payroll_period_code)`], `ENABLE_M22_HR_C_BANK_API_PAYOUT` [`OFF` mặc định, đi từ `BANK_FILE_EXPORT` trước]) + (`1` cờ `M10`: `ENABLE_M10_M22_PAYROLL_ROUTE` [`OFF` tới `SL11`]) |
| **Tuyên bố Kiểm chứng** | `Documentation-Only` (`application_write_scope: null`, `Build: N/A (Docs-Only)`, `Actual: Not Run / No Repo`, `application_tests: Not Run`) |

---

## 2. Phạm vi, Ranh giới SSoT & Feature Flag Closure

### 2.1. Giá trị Nghiệp vụ `3` Pha & `5` Tường lửa Pháp lý / Lương (`GM6-21-03`)

1. **Lộ trình `3` Pha có Kiểm soát (`SL09 HR-A -> SL10 HR-B -> SL11 HR-C`, `HR-D = 0`):**
   - **`SL09 / HR-A` (`23` bảng) — Thay Excel hồ sơ, hợp đồng, phép & công cơ bản:** Thiết lập SSoT cho hồ sơ nhân sự (`Employees != M14.Users != M01.Contacts`), tổ chức, hợp đồng/phụ lục, chứng chỉ/tài liệu `SEC03`, sổ phép, lịch làm việc kế thừa `M23-F10` (`INV-23`), chấm công Excel/thủ công, sửa công, khóa kỳ công, onboarding/offboarding `2` pha, tài sản, thưởng/kỷ luật, ESS hồ sơ và chuyển đổi Excel `8` bước. Payroll tiếp tục chạy công cụ hiện tại tới `SL11 HR-C`.
   - **`SL10 / HR-B` (`+1` bảng -> `24/35`) — Công nâng cao:** Mở `Overtime_Requests`, nâng cấp `Shift_Assignments` (ca đêm/đổi ca) và mở nhận log `M19 BIOMETRIC_DEVICE` vào `Attendance_Raw_Events` (có thể bật ca/OT độc lập không chờ thiết bị chấm công); tuyệt đối không dùng log thô làm công tính lương.
   - **`SL11 / HR-C` (`+11` bảng -> `35/35`) — Payroll có kiểm soát:** Chọn `INTERNAL` hoặc `EXTERNAL` theo từng `(legal_entity_id, payroll_period_code)` (`EXTERNAL` kiểm mapping/output/reconcile bằng chứng thực tế, không ép xây engine nội bộ), tính/duyệt/khóa bảng lương bất biến, tuyến chi hoa hồng `M10 XOR M22`, phát hành phiếu lương `SEC03`, và chi lương `BANK_FILE_EXPORT` trước Bank API. `HR-D` (tuyển dụng, đào tạo, đánh giá, phúc lợi) nằm ngoài phạm vi và tạo **`0` bảng**.
2. **`5` Tường lửa Pháp lý / Lương Tuyệt đối (`GM6-21-03`):**
   - **Tường lửa 1 — `INTERNAL XOR EXTERNAL`, `>= 2` Kỳ Parallel Run & `BANK_FILE_EXPORT` trước Bank API:** Mỗi `(legal_entity_id, payroll_period_code)` chỉ chạy đúng `1` mô hình (`INTERNAL XOR EXTERNAL`); bắt buộc **tối thiểu `2` kỳ chạy song song liên tiếp khớp `100%` kết quả duyệt và chỉ `1` nguồn thực hiện chi** trước Go-Live `HR-C`; đi từ `BANK_FILE_EXPORT` trước khi đánh giá Bank API (`allow_auto_retry = false`, `UNKNOWN_OUTCOME` khóa chống double pay `INV-26`, `C19-P02/P07`, `C09-P08 FOR KEY SHARE PAYROLL_DISBURSEMENT`, `C09-P06 -> C22-P01`).
   - **Tường lửa 2 — Chặn `100%` `M06` AI, `/portal/*`, `SEC06`, `Break-Glass`, Sinh trắc học/GPS & Bulk Action:** `M06_AI_SERVICE_PRINCIPAL` (`AI_AGENT`) trả cứng `403 HRM_AI_ACCESS_FORBIDDEN` (`C06-CT02`, `C20-P02` chặn `HRM_PAYROLL / NATIONAL_ID_CCCD / BANK_ACCOUNT_OR_PAYMENT` với `AI_*`); `/portal/*` (`PORTAL_CLIENT`) trả cứng `404 RESOURCE_NOT_FOUND_OR_DENIED`; `TECH_ADMIN (SEC06)` trả `403`; `Break-Glass (M23-F03)` bị chặn khi `hr_payroll_explicitly_approved = false`; thiết bị chấm công chỉ nhận `device_employee_key / time / status`, cấm lưu template mặt/vân tay hoặc GPS ngoài scope (`H-O08`); `M24-F03` Bulk Action trả `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` trên chi lương/PII (`INV-25`).
   - **Tường lửa 3 — Tuân thủ BLLĐ `2019` Điều `102/104/127.2`:** Khóa cứng **`422 BASE_SALARY_DEDUCTION_FORBIDDEN`** cấm tự khấu trừ vào lương cơ bản đối với clawback hoa hồng (`M10`, `H-T34`), quyết định kỷ luật (`BR-H13`, `H-T28/42`) hay thiếu/hỏng tài sản (`BR-H20`, `H-T42`).
   - **Tường lửa 4 — Độc quyền `M10 XOR M22` & Tách cứng Ngân hàng Công ty vs Cá nhân:** `C10-P04` khóa cứng độc quyền tuyến `M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE` (`409 PAYOUT_ROUTE_ALREADY_RESERVED`, `H-T33`); `M22.Employee_Bank_Accounts` tách tuyệt đối khỏi `M09.Bank_Accounts` (`GAP-M14-04`, `MDQ-15`).
   - **Tường lửa 5 — Chống `self-approval`, Phân quyền `C22-P02` & `k-anonymity >= 5`:** Cấm tuyệt đối `self-approval` ở `TEAM` (`H-O05`); bàn giao `C22-P02` cho `6` nhóm HR cấm auto-approve và `Payroll_Disputes` chỉ được giao vai trò có quyền Payroll; `M22.HrPayrollCostSummaryPublished` đẩy sang `M18-F08` P&L Lớp 3 (tự động loại trừ `100%` `M17 LABOR_TIME`, `GM3-05`) bắt buộc áp `k-anonymity >= 5` (`< 5` người trả `MASKED_SMALL_COHORT_HR_PRIVACY`, `H-T44`).

### 2.2. Ma trận Chức năng `3` Pha & Phủ `100%` (`135/135`) Owned IDs + `8` `missing_owner`

Toàn bộ `135/135` owned IDs của `M22` được truy vết khép kín theo từng pha dưới đây (`FR42`, `M22-F01..M22-F28`, `UC-H01..UC-H16`, `BR-H01..BR-H24`, `H-NFR01..H-NFR08`, `H-O01..H-O10`, `H-T01..H-T48`), cùng `8/8` `missing_owner` IDs (`CMO-U14`, `CR11`, `CX-U21`, `O03`, `OC09`, `RV10`, `RV15`, `U18`):

| Pha | Chức năng `M22-F01..M22-F28` (Tường minh Từng Mã) | Use Cases (`UC-H01..16`), Business Rules (`BR-H01..24`) & `H-NFR01..08` | Cờ `M23-F09` & Ghi chú Kích hoạt |
|---|---|---|---|
| **Pha 1: `SL09 / HR-A`** *(Hồ sơ, HĐ, Phép, Công cơ bản, ESS, Excel Cutover — `FR42`)* | `M22-F01`, `M22-F02`, `M22-F03`, `M22-F04`, `M22-F05`, `M22-F06`, `M22-F07`, `M22-F08`, `M22-F11`, `M22-F13`, `M22-F21`, `M22-F22`, `M22-F23`, `M22-F24` *(phần A)*, `M22-F25` *(phần A)*, `M22-F26`, `M22-F27` *(phần A)*, `M22-F28` *(phần A)* | `UC-H01`, `UC-H02`, `UC-H03`, `UC-H04`, `UC-H05`, `UC-H07`, `UC-H08`, `UC-H12`, `UC-H14`, `UC-H15`, `UC-H16`; `BR-H01`, `BR-H02`, `BR-H03`, `BR-H04`, `BR-H05`, `BR-H06`, `BR-H07`, `BR-H08`, `BR-H09`, `BR-H11`, `BR-H17`, `BR-H19`, `BR-H20`, `BR-H21`, `BR-H22`, `BR-H23`, `BR-H24`; `H-NFR01`, `H-NFR02`, `H-NFR03`, `H-NFR04`, `H-NFR05`, `H-NFR06`, `H-NFR07`, `H-NFR08`; `missing_owner`: `CMO-U14`, `CX-U21`, `O03`, `OC09`, `RV10`, `RV15`, `U18` | `ENABLE_M22_HR_A_CORE = ON` tại `SL09` (tắt ở `SL00–SL08`); chặn payroll, ca nâng cao, device & bank; payroll dùng công cụ cũ tới `HR-C`. |
| **Pha 2: `SL10 / HR-B`** *(Ca nâng cao, Thiết bị & Tăng ca OT)* | `M22-F09`, `M22-F10`, `M22-F12` + `M22-F28` *(adapter thiết bị `M19`)* | `UC-H05` *(ca nâng cao)*, `UC-H06`, `UC-H07` *(OT)*; `BR-H07`, `BR-H08`, `BR-H10`, `BR-H24`; `H-NFR06`, `H-NFR08`; `missing_owner`: `CR11` | `ENABLE_M22_HR_B_SHIFT_OT` mở độc lập không chờ thiết bị; `ENABLE_M22_HR_B_DEVICE_SYNC = OFF` cho tới khi pass PoC `GAP-M19-10`. |
| **Pha 3: `SL11 / HR-C`** *(Payroll có kiểm soát, Hoa hồng `M10`, Phiếu & Chi lương)* | `M22-F14`, `M22-F15`, `M22-F16`, `M22-F17`, `M22-F18`, `M22-F19`, `M22-F20` + mở rộng phần C của `M22-F24`, `M22-F25`, `M22-F27`, `M22-F28` | `UC-H09`, `UC-H10`, `UC-H11`, `UC-H12` *(payslip/dispute)*, `UC-H13`, `UC-H15` *(P&L Lớp 3)*; `BR-H12`, `BR-H13`, `BR-H14`, `BR-H15`, `BR-H16`, `BR-H17`, `BR-H18`, `BR-H21`, `BR-H23`, `BR-H24`; `H-NFR01..08`; `missing_owner`: `CR11`, `OC09` | `ENABLE_M22_HR_C_PAYROLL_INTERNAL XOR ENABLE_M22_HR_C_PAYROLL_EXTERNAL`; `ENABLE_M10_M22_PAYROLL_ROUTE` chỉ bật ở `SL11`; `ENABLE_M22_HR_C_BANK_API_PAYOUT = OFF` (đi từ `BANK_FILE_EXPORT` trước). |
| **Ngoài phạm vi (`HR-D`)** | Tuyển dụng, đào tạo, đánh giá, phúc lợi (`0` chức năng, `0` bảng) | Không thuộc cam kết `SL09–11` | Không tạo bảng hay cờ ở `SL09–11`. |

### 2.3. Feature Flag Closure, `Safe Default` & Chính sách `Fail-Closed`

1. **Đóng kín `100%` `7` cờ trong `SL00–SL08` (`M23-F09`, `RV20`):** Toàn bộ `7` cờ (`ENABLE_M22_HR_A_CORE`, `ENABLE_M22_HR_B_SHIFT_OT`, `ENABLE_M22_HR_B_DEVICE_SYNC`, `ENABLE_M22_HR_C_PAYROLL_INTERNAL`, `ENABLE_M22_HR_C_PAYROLL_EXTERNAL`, `ENABLE_M22_HR_C_BANK_API_PAYOUT`, `ENABLE_M10_M22_PAYROLL_ROUTE`) khóa cứng `OFF` trong `SL00–SL08` (`422 CAPABILITY_DISABLED` thống nhất UI/API/worker/export, `0` làm gãy FK CRM). Tại `SL11`, cố bật đồng thời `INTERNAL` và `EXTERNAL` cho cùng `(legal_entity_id, payroll_period_code)` bị từ chối `422`.
2. **`Safe Default` & `Fail-Closed` Trọng yếu:**
   - **Quy mô kiểm chuẩn (`H-O01`, `H-NFR03`):** Profile đề xuất `100` nhân viên, `12` tháng công, `20` phiên đồng thời, `1` pháp nhân / `2` chi nhánh (`O08a`): `p95` list/profile `< 2s`, import `1.000` dòng `< 60s` trên `worker_lane3_pool`; không suy `45` user CRM bằng `45` nhân viên thật.
   - **Không suy tham số pháp lý & `Exported/Published != Paid`:** Toàn bộ `HR_Policy_Versions` thuế/BH/proration/phép/OT khóa `DRAFT` trả `422 HR_POLICY_VERSION_NOT_ACTIVE` khi thiếu policy `ACTIVE` (không chia cứng `30` ngày, không suy tỷ lệ từ tài liệu cũ/ảnh). `Exported/Published` không bao giờ tự đồng nghĩa `Paid`; chứng từ đối soát sao kê `CLEAN` là căn cứ duy nhất chốt `Settled`.

---

## 3. Luồng Nghiệp vụ End-to-End, Hành trình Người dùng & Tích hợp Liên Module

### 3.1. Sơ đồ Hành trình Người dùng End-to-End (`UF-SL09-11-01`)

Sơ đồ dưới đây mô tả xuyên suốt `3` giai đoạn `SL09 HR-A -> SL10 HR-B -> SL11 HR-C`, từ chuyển đổi Excel `8` bước, quản trị hồ sơ/phép/công/OT, bàn giao offboarding `2` pha `C22-P02`, tính/duyệt/khóa bảng lương `INTERNAL XOR EXTERNAL`, claim hoa hồng `M10 XOR M22`, chi lương `BANK_FILE_EXPORT / M19`, đến `M18-F08` P&L Lớp 3 (`k-anonymity >= 5`) và `5` tường lửa ngoại lệ bảo toàn `Draft`.

```mermaid
flowchart TD
  subgraph SG_HRA["Pha 1 — SL09 / HR-A: HR Admin, Manager & ESS (/app/hrm)"]
    A1(["Bắt đầu SL09: Excel Cutover 8 bước (is_historical_cutover = true, leading zero, Dry-run -> Totals -> Commit) -> Excel cũ Read-Only"])
    A2["M22-F01..04: Employees / Employments / Assignments / HĐLĐ & Tài liệu SEC03 (tách Employee != M14 User != M01 Contact)"]
    A3["M22-F05..08/11: Sổ phép (FOR UPDATE) & Công cơ bản (kế thừa M23-F10) -> Phát hr.availability.changed.v1 (C13-P05 excludes_hr_leave = true)"]
    A4{{"M22-F13: Đối soát & Khóa kỳ công Attendance_Periods (input_hash; chặn 409 nếu còn ngoại lệ mở) -> Phát hr.attendance.locked.v1"}}
    A5["M22-F21..23: Onboarding M16 & Offboarding 2 pha (hr.offboarding.effective.v1 -> M14-F06 + C22-P02 6 nhóm HR; thiếu tài sản không trừ lương)"]
  end

  subgraph SG_HRB["Pha 2 — SL10 / HR-B: Ca Nâng cao, Thiết bị M19 & OT"]
    B1["M22-F09: Shift_Assignments ca đêm 22:00-06:00 (UTC + timezone) & Đổi ca chống trùng"]
    B2["M22-F10: M19 BIOMETRIC_DEVICE -> Attendance_Raw_Events (không sinh trắc/GPS ngoài scope; quarantine unmapped/clock skew)"]
    B3{{"M22-F12: Overtime_Requests (Tách Plan vs Actual xác nhận; chặn trùng phép/ca/vượt trần OT)"}}
  end

  subgraph SG_HRC["Pha 3 — SL11 / HR-C: Payroll, Hoa hồng M10 XOR M22 & Chi lương"]
    C1["M22-F14..16: Chọn INTERNAL XOR EXTERNAL -> Tính/Import Payroll_Runs trên Attendance Locked + Policy Snapshot (deterministic)"]
    C2["M22-F18: Claim hoa hồng M22_PAYROLL_ROUTE qua C10-P04 (khóa độc quyền M10 XOR M22; cấm trừ lương cơ bản BLLĐ 2019)"]
    C3{{"M22-F17: Duyệt kép M23-F04 (Maker != Checker, kiểm approval_snapshot_hash) -> Locked -> Phát hr.payroll.locked.v1"}}
    C4["M22-F19: Phát hành Payslips (Published qua SEC03; thông báo mobile sạch số tiền) & Payroll_Disputes (không sửa kỳ khóa)"]
    C5["M22-F20: C09-P08 FOR KEY SHARE (PAYROLL_DISBURSEMENT) -> Lô chi BANK_FILE_EXPORT (trước Bank API; allow_auto_retry = false) -> Reconcile từng dòng -> hr.salary.settled.v1"]
    C6(["Hoàn tất & Đồng bộ: C09-P06 gọi C22-P01 đóng kỳ PAYROLL_DISBURSEMENT & M22.HrPayrollCostSummaryPublished sang M18-F08 P&L Lớp 3 (k-anonymity >=5, loại M17 LABOR_TIME)"])
  end

  subgraph SG_FW["5 Tường lửa Pháp lý/Lương, Ngoại lệ Fail-Closed & Bảo toàn Draft"]
    E1[["403 M06 AI (HRM_AI_ACCESS_FORBIDDEN) / SEC06 / Break-Glass / Self-Approval / Bulk M24-F03; 404 /portal/* & chéo người"]]
    E2[["409 VERSION_CONFLICT, PAYOUT_ROUTE_ALREADY_RESERVED, PAYMENT_ITEM_LOCKED_UNKNOWN_OUTCOME / 422 CAPABILITY_DISABLED, BASE_SALARY_DEDUCTION_FORBIDDEN, HR_POLICY_VERSION_NOT_ACTIVE / 503 DR Fence -> Giữ 100% Draft"]]
  end

  A1 --> A2
  A2 --> A3
  A3 --> A4
  A2 --> A5
  A3 -->|"Mở SL10 HR-B"| B1
  B1 --> B2
  B2 --> B3
  B3 --> A4
  A4 -->|"Mở SL11 HR-C (>=2 kỳ Parallel Run)"| C1
  C1 --> C2
  C2 --> C3
  C3 --> C4
  C3 --> C5
  C5 --> C6
  A3 -->|"Thiếu policy / Stale 409 / Tự duyệt 403"| E2
  C2 -->|"Đua tuyến 409 / Clawback lương cơ bản 422"| E2
  C3 -->|"Snapshot cũ 409 / Net < 0 / SoD 403"| E2
  C5 -->|"Timeout Bank -> UNKNOWN_OUTCOME (Cấm retry mù)"| E2
  C4 -->|"M06 AI / Portal / Xem phiếu người khác"| E1
```

> *Trạng thái hiển thị sơ đồ (`user-flow.md`): **Chưa kiểm tra bản render** (giai đoạn `Documentation-Only`).*

### 3.2. Bảng Khớp nối `Handoff Out <-> Trigger In` & Truy vết User Flow (`5` Cột)

#### A. Bảng Khớp nối Liên Module (`Handoff Out <-> Trigger In`)

| Điểm Bàn giao Ra (`Handoff Out`) | Tín hiệu / Contract Truyền tải | Điểm Tiếp nhận (`Trigger In`) & Vai trò Xử lý | Kiểm soát `BOPLA` / Bảo toàn `Draft` & Người Gỡ kẹt |
|---|---|---|---|
| `M22` Thay đổi Tổ chức & Nghỉ phép (`SL09+`) | `hr.employment.changed.v1` & `hr.availability.changed.v1` (Zero-PII: chỉ khoảng vắng & backup, sạch lý do riêng tư/lương) | `M14` (`M14-F07` tính `gross_available_hours_after_hr_leave`; đổi org không tự mở quyền `H-T04`), `M13` (`C13-P05` luôn trả `excludes_hr_leave = true` chống trừ kép phép), `M24` | Cấm đưa lý do sức khỏe/lương lên bus; `409 VERSION_CONFLICT` giữ `100% Draft`; gỡ kẹt: `HR Approver / Line Manager`. |
| `M22` Nghỉ việc & Bàn giao `2` Pha (`SL09+`) | `hr.offboarding.effective.v1` & `C22-P02 ListAndTransferOpenHrApprovals` (`6` nhóm HR: `LEAVE_REQUEST \| ATTENDANCE_CORRECTION \| OVERTIME_REQUEST \| PAYROLL_DISPUTE \| LIFECYCLE_CHECKLIST \| ASSET_CUSTODY`) | `M14-F06` (thu hồi phiên đúng `effective_at`, bàn giao `2` pha), `M10` (giữ quyền hưởng lịch sử), `M16`, `M24` | Cấm auto-approve; `Payroll_Disputes` chỉ giao vai trò có quyền Payroll (`REJECTED_RECIPIENT_LACKS_SCOPE`); thiếu tài sản mở exception riêng, cấm giữ lương (`BR-H20`); gỡ kẹt: `HR Admin / Payroll Approver`. |
| `M22` Khóa Công & Chi phí Lương (`SL09/SL11`) | `hr.attendance.locked.v1` & `M22.HrPayrollCostSummaryPublished` (`k-anonymity >= 5`, nhóm `< 5 -> MASKED_SMALL_COHORT_HR_PRIVACY`) | `M18` (`M18-F08` P&L Lớp 3 tự động loại trừ `100%` `M17 LABOR_TIME` chống cộng trùng `GM3-05`), `M24` | Cấm xuất chi tiết từng cá nhân sang BI; mọi xuất file qua `INV-24` (`M23-F07 -> M24-F08 -> SEC03`); gỡ kẹt: `CFO / HR Lead`. |
| `M22` Khóa Lương & Claim Hoa hồng (`SL11`) | `C10-P04` (`M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE`), `hr.payroll.locked.v1` (`m22_payroll_run_locked = true`), `hr.salary.settled.v1` | `M10` (`C10-P04 SETTLE_PAYOUT`), `M24` | Khóa cứng `409 PAYOUT_ROUTE_ALREADY_RESERVED` khi đua tuyến & `422 BASE_SALARY_DEDUCTION_FORBIDDEN` (`BLLĐ 2019`); `ENABLE_M10_M22_PAYROLL_ROUTE = OFF` tới `SL11`; gỡ kẹt: `Payroll Approver / CFO`. |
| `M22` Chi lương & Đóng Sổ kỳ (`SL11`) | `C09-P08` (`FOR KEY SHARE PAYROLL_DISBURSEMENT`), `C19-P02` (`m22_payout`, `allow_auto_retry = false`, `domain_send_guard`) / `C19-P07` (`PAYROLL_BATCH_CANCELLED_PRE_SOCKET`), `C09-P06 -> C22-P01 CheckPayrollPeriodCloseReadiness` | `M09` (chỉ lấy `FOR UPDATE` tại `CLOSE_PERIOD`), `M19` (`PAYROLL_BANK`), `M20` (`C20-P02` + DPA đã ký) | `C22-P01` kiểm `4` bộ đếm chặn không giữ DB lock; `UNKNOWN_OUTCOME` chặn retry mù (`409 PAYMENT_ITEM_LOCKED_UNKNOWN_OUTCOME`) & chặn đóng kỳ tới khi đối soát sao kê `CLEAN`; gỡ kẹt: `Finance Checker / CFO`. |

#### B. Bảng Truy vết User Flow (`5` Cột Khớp Mã Test tại Mục `6`)

| Flow / Bước | Vai trò & Bề mặt | Chức năng / Rule / Contract | Nhãn nguồn & `decision_ref` | Ca nghiệm thu (`## 6`) |
|---|---|---|---|---|
| `UF-SL09-11-01 / A1–A5, E1–E2` | `HR Admin`, `HR Approver`, `Line Manager`, `Employee ESS` (`/app/hrm`) | `M22-F01..08`, `M22-F11`, `M22-F13`, `M22-F21..28` (A), `UC-H01..05/07/08/12/14/15/16`, `BR-H01..09/11/17/19..24`, `C22-P02`, `C13-P05` | `[MASTER]` (`3.16`, `4.25`, `5.22`, `6.8`, `7.9`, `9.18`) + `[PROPOSED]` (`GM6-21-03`, `ADR-010`) + `[OPEN-GAP: H-O01, H-O02, H-O03, H-O04, H-O05, H-O08, H-O09, H-O10]` | `H-T01..H-T14`, `H-T19..H-T20`, `H-T23`, `H-T24` *(fixture)*, `H-T35` *(fixture)*, `H-T39..H-T48`, `C22-CT03..CT05`, `C22-CT07`, `C22-CT10`, `C13-T11`, `SL09-11-T01..T05`, `SL09-11-UAT01` |
| `UF-SL09-11-01 / B1–B3, E2` | `HR Operator`, `Line Manager`, `Integration Ops` (`/app/hrm`) | `M22-F09`, `M22-F10`, `M22-F12`, `M22-F28` (B), `UC-H05/06/07`, `BR-H07/08/10/24`, `C19` (`BIOMETRIC_DEVICE`) | `[MASTER]` (`3.16`, `5.22`, `6.8`, `9.18`) + `[PROPOSED]` (`GM6-21-03`, `ADR-005`) + `[OPEN-GAP: H-O04, H-O08, GAP-M19-10]` | `H-T15..H-T18`, `H-T21..H-T22`, `H-T48`, `SL09-11-T06`, `SL09-11-T07`, `SL09-11-UAT02` |
| `UF-SL09-11-01 / C1–C6, E1–E2` | `Payroll Operator`, `Payroll Approver`, `Finance Checker`, `CFO`, `ESS` (`/app/hrm`, `/app/finance`, `/app/reports`) | `M22-F14..20`, `M22-F24/25/27/28` (C), `UC-H09..13/15`, `BR-H12..18/21/23/24`, `C22-P01`, `C10-P04`, `C09-P06/08`, `C19-P02/07`, `C18` P&L Lớp 3 | `[MASTER]` (`3.16`, `4.25`, `5.22`, `6.8`, `8.7`, `9.18`, `Phụ lục J`) + `[PROPOSED]` (`GM6-21-03`, `GM3-04`, `GM3-05`, `INV-26`, `INV-27`, `INV-28`) + `[OPEN-GAP: H-O06, H-O07, GAP-M10-04, GAP-M09-02, GAP-M09-04, GAP-M14-04, GAP-M18-02]` | `H-T24` *(live)*, `H-T25..H-T38`, `H-T43` *(live bank)*, `H-T44`, `H-T47`, `H-T48`, `C22-CT01..CT03`, `C22-CT05..CT10`, `C06-CT02`, `C18-CT05..CT06`, `SL09-11-T08..T14`, `SL09-11-UAT03` |

### 3.3. Sơ đồ Trình tự Giao dịch (`SL11 HR-C`: `M10 XOR M22`, `C09-P08 FOR KEY SHARE`, `UNKNOWN_OUTCOME` & `C22-P01`)

```mermaid
sequenceDiagram
  actor Payroll as Payroll Operator / Approver
  actor Finance as Finance Checker / CFO
  participant API as API M22 / M10 / M09
  participant PG as PostgreSQL 16 (6-GUC + FORCE RLS)
  participant M19 as M19 Outbox (allow_auto_retry=false)

  Payroll->>API: POST /hr/v1/commission-links/reserve (C10-P04, Idempotency-Key)
  API->>PG: BEGIN + 6-GUC -> Lock Commission_Payout_Reservations (M10 XOR M22)
  alt Da giu cho boi M10_DIRECT_FINANCE
    PG-->>API: ROLLBACK (409 PAYOUT_ROUTE_ALREADY_RESERVED)
  else Claim thanh cong
    PG-->>API: COMMIT Atomic (200 OK) -> Commission_Payroll_Links = RESERVED
  end

  Payroll->>API: POST /hr/v1/payroll-runs/{id}/lock (M23-F04 Maker!=Checker, approval_snapshot_hash)
  API->>PG: BEGIN + C09-P08 SELECT Finance_Periods (PAYROLL_DISBURSEMENT) FOR KEY SHARE -> Lock Payroll_Runs + Outbox hr.payroll.locked.v1
  PG-->>API: COMMIT Atomic (200 OK)

  Finance->>API: POST /hr/v1/salary-payment-batches (BANK_FILE_EXPORT / M19_BANK_API)
  API->>PG: Kiem Employee_Bank_Accounts = VERIFIED + INSERT Salary_Payment_Items (Nhom C, transition_seq=1)
  opt Kenh M19_BANK_API (chi sau PoC + C20-P02 DPA)
    API->>M19: C19-P02 EnqueueOutboundIntent (m22_payout, allow_auto_retry=false, domain_send_guard)
    alt Timeout sau http_attempted_at (INV-26)
      M19-->>API: M19.OutboundDispatchResulted (UNKNOWN_OUTCOME)
      API->>PG: Append Salary_Payment_Items (transition_seq+1, item_status=UNKNOWN; chan retry 409)
    else Huy batch truoc socket
      API->>M19: C19-P07 CancelStaleDomainOutboundIntents (PAYROLL_BATCH_CANCELLED_PRE_SOCKET)
    end
  end

  Finance->>API: POST /v1/finance-periods/{id}/close (C09-P06 PAYROLL_DISBURSEMENT)
  API->>PG: Goi C22-P01 CheckPayrollPeriodCloseReadiness (0 DB lock) -> Neu 4 bo dem = 0 moi lay FOR UPDATE dong ky
  PG-->>Finance: 200 OK (hoac 409 PERIOD_CLOSE_PENDING_PREREQUISITES) & phat M22.HrPayrollCostSummaryPublished (k-anonymity >= 5) sang M18-F08
```

---

## 4. Hợp đồng Công khai, Dữ liệu Tối thiểu PG-First & Trật tự Migration

### 4.1. Public Ports, `24` Endpoints (`/hr/v1/*`) & Domain Events Active Theo Pha

| Hợp đồng | Ports & Endpoints (`SL09 / SL10 / SL11`) | Published / Subscribed Events (`M23-F12 Lane 2`, Zero-PII) | Ghi chú Đồng bộ & Khóa Concurrency |
|---|---|---|---|
| **[C22](../contracts/M22-HRM-PAYROLL-EVENTS.md)** | `C22-P01 CheckPayrollPeriodCloseReadiness` (`Query RO`, `0` DB lock, kiểm `4` bộ đếm chặn cho `C09-P06` tại `SL11`), `C22-P02 ListAndTransferOpenHrApprovals` (`RW`, `LIST_OPEN_ITEMS \| PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER` trên `6` nhóm HR cho `M14-F06` từ `SL09`), cùng `12` nhóm / `23` logical endpoints Master `/hr/v1/*` (`CONTRACT-L3055..L3066`) + `1` companion endpoint `[PROPOSED]` `POST /hr/v1/commission-links/{id}/release` = **`24` endpoints**. | **`7` Published Events (`Zero-PII Bus`):** (1) `hr.employment.changed.v1`, (2) `hr.availability.changed.v1`, (3) `hr.attendance.locked.v1`, (4) `hr.payroll.locked.v1`, (5) `hr.salary.settled.v1`, (6) `hr.offboarding.effective.v1`, (7) `M22.HrPayrollCostSummaryPublished` (`k-anonymity >= 5`). **`21` Subscribed Events** (`M09:1, M10:4, M14:3, M16:1, M19:4, M20:3, M23:4, M24:1`). | `expected_row_version` CAS, `Leave_Accounts FOR UPDATE`, `UNIQUE` idempotency trọn đời trên `Nhóm C`, `worker_lane3_pool` |
| **[C10](../contracts/M10-COMMISSION-PAYOUT-ROUTE.md) & [C09](../contracts/M09-ALLOCATION-REFUND-EVENTS.md) (`SL11`)** | `C10-P04` (`RESERVE / RELEASE / SETTLE`, `M10 XOR M22`, `ENABLE_M10_M22_PAYROLL_ROUTE = OFF` tới `SL11`), `C09-P08` (`FOR KEY SHARE PAYROLL_DISBURSEMENT`), `C09-P06` (`CLOSE_PERIOD -> C22-P01`). | Tiêu thụ `M10.CommissionAdjustmentPosted` (`422 BASE_SALARY_DEDUCTION_FORBIDDEN` nếu yêu cầu trừ lương cơ bản) & `M09.FinancePeriodClosed`. | Đã đồng bộ `2` chiều tại Wave 6 Bước `21` (`CR-20261206-STEP21-M21-M22-ALIGNMENT`) |
| **[C13](../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C18](../contracts/M18-METRIC-FACTS-EXPORT.md), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md)** | `C13-P05 ListBookedIntervalsForCapacity` (`excludes_hr_leave = true`, `C13-T11` chống trừ kép phép `M22`), `C14` (`6-GUC`, `M14-F06/07`, `Break-Glass` đòi `hr_payroll_explicitly_approved = true`, `PORTAL_CLIENT -> 404`), `C18` (`M18-F08` P&L Lớp 3 loại `M17 LABOR_TIME` + `k-anonymity >= 5`), `C19-P02` (`m22_payout`, `allow_auto_retry = false`) & `C19-P07` (`PAYROLL_BATCH_CANCELLED_PRE_SOCKET`). | `C19` đẩy `M19.InboundEventPersisted (BIOMETRIC_DEVICE / PAYROLL_BANK)` & `M19.OutboundDispatchResulted`; `C20` kiểm `C20-P02` (chặn `AI_*`, bắt buộc DPA cho Bank `MDQ-07`). | `INV-26` fencing CAS `3` pha thuộc `M19.Outbound_Intents` qua `m19_outbound_intent_id` |

### 4.2. Ma trận Đầy đủ `35` Bảng Vật lý `M22` Theo `3` Pha DDL (`23 + 1 + 11 = 35`) & Đối soát `RAID.md` (`ASM-SZ-10`)

Toàn bộ `35` bảng vận hành trên `1` cụm Managed PostgreSQL `16` (`ADR-010`, `6-GUC FORCE RLS`, `btree_gist`, `numeric(18,2)` finite `CHECK` & `VND % 1 = 0`). **Chú thích `4` bảng đa pha khởi tạo DDL từ `SL09 HR-A`:** `Employee_Bank_Accounts`, `HR_Policy_Versions`, `Attendance_Raw_Events`, `Shift_Assignments` tạo cấu trúc từ `SL09` (thuộc `23` bảng nền) và mở rộng hành vi tại `SL10`/`SL11` theo cờ `M23-F09`.

| Pha DDL | Số bảng mới (Lũy kế) | Danh sách Nguyên văn Đầy đủ Bảng & Phân nhóm `ADR-004` (`22 A + 6 A Content-Immutable INV-27 + 1 B-Gov + 6 C`) |
|---|---:|---|
| **Pha 1: `SL09 / HR-A`** | **`23`** (`23/35`) | **`15` `Nhóm A`:** `Employees`, `Employee_Bank_Accounts` *(đa pha: tạo `SL09`, chi lương `SL11`; tách cứng `M09.Bank_Accounts`)*, `Employments`, `Employee_Assignments` *(`EXCLUDE USING gist`)*, `Credentials`, `Work_Calendars` *(kế thừa `M23-F10`)*, `Shift_Assignments` *(đa pha: tạo `SL09`, ca đêm/đổi ca `SL10`; `EXCLUDE USING gist`)*, `Leave_Accounts`, `Leave_Requests`, `Attendance_Days`, `Attendance_Corrections`, `Attendance_Periods`, `Employee_Lifecycles`, `Asset_Custodies`, `HR_Import_Batches`. **`4` `Nhóm A Content-Immutable (INV-27)`:** `Employment_Contracts`, `Contract_Amendments`, `Employee_Documents`, `HR_Decisions`. **`1` `Nhóm B-Governance-Sensitive`:** `HR_Policy_Versions` *(đa pha `SL09–11`; RLS `app.current_workspace_type IN ('AGENCY','SYSTEM')`)*. **`3` `Nhóm C Append-Only` (`REVOKE UPDATE, DELETE`):** `Leave_Entries`, `Attendance_Raw_Events` *(đa pha: Excel/thủ công `SL09`, `M19 BIOMETRIC_DEVICE` `SL10`)*, `HR_Import_Rows`. |
| **Pha 2: `SL10 / HR-B`** | **`+1`** (`24/35`) | **`1` `Nhóm A`:** `Overtime_Requests` *(đồng thời mở rộng hành vi ca đêm/đổi ca trên `Shift_Assignments` & nhận log thiết bị `M19` vào `Attendance_Raw_Events`)*. |
| **Pha 3: `SL11 / HR-C`** | **`+11`** (`35/35`) | **`6` `Nhóm A`:** `Compensation_Assignments` *(`EXCLUDE USING gist`)*, `Pay_Components`, `Employee_Deductions`, `Payroll_Runs`, `Commission_Payroll_Links`, `Salary_Payment_Batches`. **`2` `Nhóm A Content-Immutable (INV-27)`:** `Payslips`, `Payroll_Disputes`. **`3` `Nhóm C Append-Only`:** `Advance_Ledger`, `Payroll_Lines`, `Salary_Payment_Items` *(event-versioned `transition_seq`, `allow_auto_retry = false`)*. |
| **Ngoài phạm vi (`HR-D`)** | **`0`** | `0` bảng (Tuyển dụng, đào tạo, đánh giá, phúc lợi nằm ngoài cam kết `SL09–11`). |

#### Đối soát Số học Minh bạch với [RAID.md](../../03-planning/RAID.md) (`ASM-SZ-10`)

| Thành phần Quy hoạch (`RAID ASM-SZ-10`) | Số bảng (`347` Toàn kho) | Ghi chú Đối soát tại `SL09–11` |
|---|---:|---|
| Wave 1–5 (`22` module: `291` bảng active/gated `SL00–SL07B` + `9` bảng `P2 OFF` toàn kho Wave 1–5 [`5` Wave 5 + `4` Wave 1–4]) + `SL08` (`M21: 12` bảng) | `312` | `0` bảng mới thêm từ `SL00–SL05` (dùng chung `M09.Finance_Periods PAYROLL_DISBURSEMENT`, `M23-F10 System_Calendars`, `M14`). |
| **`SL09–11` (`M22` — `35` bảng: `23 + 1 + 11`)** | **`+35`** | `SL09 HR-A: 23` + `SL10 HR-B: +1` + `SL11 HR-C: +11` = đúng **`35`** bảng (`6` bảng `INV-27` chạy `Lane 3 SELECT ... FOR UPDATE`, `6` bảng `Nhóm C` tước `UPDATE/DELETE`). |
| **Tổng cộng toàn kho (`24/24` module)** | **`347`** | Khớp `100%` với `RAID.md ASM-SZ-10` & `INDEX.md`, không cộng trùng bảng giữa các pha. |

### 4.3. Trật tự Migration `3` Pha, Màn hình `UX-IA` & Observability

1. **Trật tự Migration PG-First (`Expand -> Migrate -> Contract` `INV-15`, `migration_owner_role`):**
   - **Migration Pha 1 (`SL09`):** Tạo `23` bảng nền `HR-A` (`HR_Policy_Versions` trước, rồi `Employees/Employments/Contracts/Documents`, `Work_Calendars/Shift_Assignments`, `Leave_*`, `Attendance_*`, `Lifecycles/Asset_Custodies/HR_Decisions`, `HR_Import_*`), bật `6-GUC FORCE RLS`, `btree_gist` (`Employee_Assignments`, `Shift_Assignments`), `REVOKE UPDATE, DELETE` trên `3` bảng `Nhóm C`.
   - **Migration Pha 2 (`SL10`):** Tạo `Overtime_Requests`, bật `ENABLE_M22_HR_B_SHIFT_OT`, mở `ENABLE_M22_HR_B_DEVICE_SYNC` chỉ sau PoC `M19 BIOMETRIC_DEVICE`.
   - **Migration Pha 3 (`SL11`):** Tạo `11` bảng payroll `HR-C` (`Pay_Components/Compensation_Assignments/Employee_Deductions/Advance_Ledger`, `Payroll_Runs/Payroll_Lines/Commission_Payroll_Links`, `Payslips/Payroll_Disputes`, `Salary_Payment_Batches/Salary_Payment_Items`), `REVOKE UPDATE, DELETE` trên `3` bảng `Nhóm C` mới, giữ `ENABLE_M22_HR_C_BANK_API_PAYOUT = OFF` cho tới sau sandbox PoC riêng.
2. **Màn hình `UX-IA` ([UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md)):** Toàn bộ nằm trong Shell 1 **`/app/hrm`** (mục menu `#13`), tách biệt thẩm quyền dữ liệu với CRM kinh doanh; Mobile ESS tối ưu cho xin phép nửa ngày, sửa công remote không GPS và xem phiếu lương `Published` qua `SEC03` (**thông báo đẩy/email/khóa màn hình cấm tuyệt đối số tiền gross/net, STK đầy đủ [chỉ `****last4`], CCCD hoặc lý do sức khỏe**); chặn cứng `404` trên `/portal/*` và `403` cho `M06 AI` / `TECH_ADMIN (SEC06)`.
3. **Observability (`H-NFR01..08`, sạch `100%` CCCD/STK/lương):** Theo dõi `5` nhóm cảnh báo có owner (`H-NFR06`): (a) `Salary_Payment_Items = UNKNOWN` quá SLA đối soát (`+15` phút đề xuất); (b) Lỗi thu hồi phiên/bàn giao `hr.offboarding.effective.v1`; (c) Thiết bị `BIOMETRIC_DEVICE` offline/clock skew/coverage gap; (d) Lô `HR_Import_Batches` lỗi hoặc `M23-F12` DLQ tồn đọng; (e) Truy cập trái phép `403/404` bất thường vào HR/Payroll (`M23-F08`).

---

## 5. Chuyển đổi Vận hành (Cutover), Kịch bản Day-in-the-Life UAT & Quay lui Nghiệp vụ (Business Rollback)

### 5.1. Quy trình Excel Cutover `8` Bước (`Master 5.22.3`), `>= 2` Kỳ Parallel Run & Đào tạo

1. **Đủ `8` Bước Chuyển đổi Excel (`HR-A` — `M22-F26`, `UC-H16`, `H-O02`):**
   - **Bước 1 (Kiểm kê & Bản sao Chỉ đọc):** HR kiểm kê toàn bộ file/sheet Excel gốc, chủ sở hữu, kỳ dữ liệu; công cụ chỉ đọc bản sao, không sửa file gốc.
   - **Bước 2 (Chuẩn hóa & Làm sạch):** Chuẩn hóa `employee_code`, `legal_entity_id`, ngày `dd/mm/yyyy`, **bảo toàn `leading zero`** cho mã nhân viên/SĐT/STK (`00123`), phân biệt rõ `blank != 0 != unknown`, đọc `cached_value` không thực thi macro/formula và trung hòa CSV formula injection (`H-T45`).
   - **Bước 3 (Staging Tách Miền & Cách ly Lịch sử Lương):** Tách `5` miền (`Nhân viên`, `Hợp đồng`, `Số dư phép mở đầu`, `Công`, `Lương lịch sử`), toàn bộ gắn cờ **`is_historical_cutover = true` (`OC09`)**: tắt `100%` nhắc việc/email live và **tuyệt đối không phát sinh `Salary_Payment_Batches` hay lệnh chuyển tiền ngân hàng mới từ lương lịch sử**.
   - **Bước 4 (Dry-run & Duyệt Trùng Thủ công):** Báo chính xác `CREATED / UPDATED / SKIPPED / REJECTED / DUPLICATE_CANDIDATE` + lỗi từng dòng trong `HR_Import_Rows` sạch PII; `HR Steward` rà soát merge thủ công, cấm bỏ qua âm thầm (`U18`).
   - **Bước 5 (Đối soát Tổng & Số dư Phép Mở đầu):** Đối soát khớp tuyệt đối headcount theo trạng thái/pháp nhân, hợp đồng, số dư phép mở đầu nạp vào `Leave_Entries (CREDIT_OPENING)` có chứng cứ, tổng công và tổng lương lịch sử; `0` sai lệch chưa giải thích.
   - **Bước 6 (Chốt `cutover_at`, Delta & Commit Idempotent):** Chốt `cutover_at` đóng băng ghi mới, duyệt tường minh biến động `delta`, chụp backup staging trước khi `Commit` idempotent (`H-T46`), lưu tệp gốc trong `M23.Assets` theo retention `M20`.
   - **Bước 7 (Hậu kiểm Mẫu & Rollback Có Điều kiện):** Hậu kiểm ngẫu nhiên và totals sau commit; chỉ đảo ngược batch bằng compensating command khi `has_downstream_usage = false` (khi đã có duyệt phép/công phải dùng bút toán điều chỉnh `H-T46`).
   - **Bước 8 (Chốt SSoT & Read-Only Excel):** Ngay sau nghiệm thu `HR-A`, toàn bộ tệp Excel vận hành cũ chuyển sang chế độ **chỉ đọc (`Read-Only`)** chấm dứt ghi song song; payroll tiếp tục chạy công cụ hiện hữu tới `HR-C`.
2. **Chạy Song song Bắt buộc cho `SL11 / HR-C`:** Trước khi chuyển SSoT payroll sang `SL11 HR-C`, bắt buộc chạy song song **tối thiểu `2` kỳ lương liên tiếp khớp `100%` kết quả duyệt và tuyệt đối chỉ `1` nguồn thực hiện chi tiền**; đi từ `BANK_FILE_EXPORT` trước khi đánh giá Bank API qua sandbox PoC riêng.
3. **Đào tạo Trước Enable:** Tổ chức đào tạo theo màn hình & quy trình thực tế cho `4` nhóm vai trò (`HR`, `Line Manager`, `Employee ESS`, `Finance`) trước khi bật từng profile `HR-A / HR-B / HR-C`.

### 5.2. Kịch bản Nghiệm thu Liên phòng ban (`Day-in-the-Life Business UAT` — `SL09-11-UAT01..03`)

1. **`SL09-11-UAT01` — `SL09 / HR-A` Thay Excel Hồ sơ, Phép, Công Cơ bản & Offboarding `2` Pha (`HR -> Manager -> Employee -> IT`):**
   - *Diễn biến:* Chạy `Dry-run` tệp Excel thật (bảo toàn `leading zero`, phân biệt `blank != 0`) $\rightarrow$ HR đối soát `0` sai lệch chưa giải thích và `Commit` $\rightarrow$ activate nhân viên & hợp đồng (upload chưa ký không tự `Sign`, phụ lục không ghi đè) $\rightarrow$ nhân viên xin phép nửa ngày trên mobile ESS (trừ đúng lịch `M23-F10`, phát `hr.availability.changed.v1` không trừ kép `C13-P05`) $\rightarrow$ Manager duyệt $\rightarrow$ nhập công Excel + gửi sửa công remote không GPS có chứng cứ & duyệt đúng revision (`409` nếu stale) $\rightarrow$ khóa kỳ công `Attendance_Periods` (chặn nếu còn ngoại lệ mở) & xuất $\rightarrow$ chạy offboarding nhân sự có đơn phép/sửa công mở (kiểm bàn giao `C22-P02`, revoke phiên `M14-F06` đúng `effective_at`, thiếu tài sản mở exception riêng không giữ lương). Payroll tiếp tục công cụ hiện tại.
   - *Tiêu chí ký nhận:* `0` sai lệch đối soát Excel; `0` mở quyền CRM khi đổi org; `0` rò dữ liệu sang `/portal/*` hay `M06 AI`.
2. **`SL09-11-UAT02` — `SL10 / HR-B` Ca Đêm, Log Offline Thiết bị & Tăng ca OT (`Operator -> Employee -> Manager -> HR Approver`):**
   - *Diễn biến:* Xếp ca đêm `22:00–06:00` có nghỉ giữa ca `60` phút (gắn đúng `shift_date` ngày bắt đầu, tính `7.00` giờ không sinh giờ âm) $\rightarrow$ thiết bị `M19 BIOMETRIC_DEVICE` (sạch sinh trắc/GPS) mất mạng `24h` rồi gửi bù hàng loạt log kèm `1` bản ghi clock skew & `1` mã nhân viên chưa map (không mất log, vào quarantine có owner, không dùng raw log tính lương trực tiếp) $\rightarrow$ nhân viên đăng ký kế hoạch OT `3` giờ, thực làm `2` giờ, Manager xác nhận thanh toán `1` giờ (`confirmed_payable_minutes = 60`; thử tạo OT trùng phép bị chặn `409/422`) $\rightarrow$ đối soát & khóa kỳ công.
   - *Tiêu chí ký nhận:* Giờ ca đêm/OT khớp tuyệt đối quy tắc duyệt; log offline/clock skew xử lý minh bạch; không có thiết bị vẫn vận hành trọn vẹn bằng file.
3. **`SL09-11-UAT03` — `SL11 / HR-C` Payroll `INTERNAL/EXTERNAL`, `M10 XOR M22`, Chi lương `UNKNOWN_OUTCOME` & P&L Lớp 3 (`Payroll -> Finance -> CFO -> ESS`):**
   - *Diễn biến:* Từ `Attendance_Periods = Locked` + `HR_Policy_Versions = ACTIVE`, chọn `INTERNAL` (hoặc import approved `EXTERNAL` run) tính bảng lương deterministic $\rightarrow$ claim hoa hồng qua `C10-P04` (`M10 XOR M22`, thử đua hai tuyến trả `409`; thử trừ clawback vào lương cơ bản trả `422 BASE_SALARY_DEDUCTION_FORBIDDEN`) $\rightarrow$ `Payroll Approver` duyệt kép `Maker != Checker` khớp `approval_snapshot_hash` và `Lock` $\rightarrow$ phát hành `Payslips` qua `SEC03` (mobile push sạch số tiền, nhân viên A không mở được phiếu B) $\rightarrow$ lập `Salary_Payment_Batches` (`BANK_FILE_EXPORT`, bank đã `VERIFIED`, `Exported != Paid`) $\rightarrow$ nhập đối soát `1` dòng `PartiallySettled`, `1` dòng `UNKNOWN` (khóa retry `409`, chặn `C22-P01` đóng kỳ) rồi đối soát sao kê `CLEAN` chốt `Settled` phát `hr.salary.settled.v1` $\rightarrow$ kiểm chứng `C09-P06 -> C22-P01` đóng kỳ `PAYROLL_DISBURSEMENT` & `M18-F08` P&L Lớp 3 loại `100%` `M17 LABOR_TIME` và che nhóm `< 5` người (`MASKED_SMALL_COHORT_HR_PRIVACY`).
   - *Tiêu chí ký nhận:* Khớp `100%` qua `>= 2` kỳ chạy song song chỉ `1` nguồn chi; `0` double pay; `0` vi phạm BLLĐ `2019`; `0` rò lương nhóm `< 5` người.

### 5.3. Quy trình Quay lui Nghiệp vụ (`Business Rollback`) & `DR 5-step Fence`

1. **Quy trình Quay lui Bất biến (`SL09–11` — Bảo toàn `100%` Legacy):**
   - **(1)** Dừng ngay mọi writer / import / export mới bằng `M23-F09` Feature Flag; **(2)** Ghi nhận toàn bộ command/batch đang chạy; **(3)** Đối soát mọi hiệu ứng đã xảy ra (đặc biệt lệnh chuyển tiền ngân hàng và `M10` settlement); **(4)** Chỉ khôi phục theo runbook **bảo toàn `100%` external payment evidence**, và với mọi batch đã phát sinh downstream bắt buộc dùng **compensating correction** (`Payroll_Runs (ADJUSTMENT)` / `Leave_Entries` bù trừ, cấm `DELETE/UPDATE` `6` bảng `Nhóm C`); **(5) QUY TẮC TUYỆT ĐỐI:** **Cấm restore DB để giả rằng một giao dịch ngân hàng đã gửi chưa từng xảy ra.**
2. **Hàng rào `DR 5-step Fence` Hậu Khôi phục (`ADR-007`, `H-NFR04`, `H-T48`):**
   - **(1)** Bật cứng `MAINTENANCE_COMPLIANCE_LOCK = ON` (`503` mọi lệnh ghi HR/Payroll/Chi lương, UI giữ `Draft`); **(2)** Khôi phục `M14.Principal_Permission_Versions` nhảy `acl_epoch` cắt sạch phiên nhân sự đã offboard sau mốc backup (`401`); **(3)** Chạy `M20.VerifyPostRestoreComplianceGate` tái áp `Deletion_Ledger` & `active_legal_hold_ids[]` + scrub bù `INV-27` trên `6` bảng `Nhóm A Content-Immutable`; **(4)** Khóa đối soát toàn bộ lệnh `PAYROLL_DISBURSEMENT` tại `M19` có `http_attempted_at IS NOT NULL` sang `UNKNOWN` (`0` phát lại gây double pay `INV-26`); **(5)** Đối soát khớp `100%` totals (headcount, số dư phép, công khóa, tổng gross/net/settled, `Audit_Logs`) rồi mới gỡ `503` mở lại `M23-F12` Outbox.

---

## 6. Test Applicability Matrix & Kịch bản Kiểm chứng (`Not Run`)

> **Tuyên bố Trạng thái Trung thực (`Documentation-Only`, `INV-16`, `INV-28`):** Release Manifest dưới đây liệt kê tường minh toàn bộ **`48/48` mã `H-T01..H-T48`** (khớp `1:1` `M22 §6.2` & quy định `fixture/live` của `SL09–11`), cùng `C22-CT01..10`, `SL09-11-T01..14` và `SL09-11-UAT01..03`. Toàn bộ hiện giữ **`Build = N/A (Docs-Only)`**, **`Actual = Not Run / No Repo`** và **`Status / Evidence = Not Run`**. Ca kiểm thiết bị chỉ được đánh `N/A` khi release profile ghi rõ không bật connector, có owner & lý do — tuyệt đối không biến thành `Pass`; controls tiền/quyền không được miễn chỉ vì phần khác chưa bật.

### 6.1. Release Manifest `48` Ca Kiểm thử Nguồn `H-T01..H-T48` & Contract Tests Kế thừa (`100% Not Run`)

| Mã Test | Pha / Applicability (`Fixture vs Live`) | Chức năng & Trọng tâm Kiểm chứng (`M22`) | Build / Actual | Status / Evidence |
|---|---|---|---|---|
| `H-T01` | `SL09` (`HR-A Live`) | `M22-F01`: Trùng `employee_code` cùng tenant trả `409`, khác tenant tạo `201` dưới `6-GUC FORCE RLS` (`RV15`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T02` | `SL09` (`HR-A Live`) | `M22-F01`: Hồ sơ chưa có `M14.Users` lưu `Draft`, tái tuyển giữ nguyên `employee_id` và tạo `Employment` mới. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T03` | `SL09` (`HR-A Live`) | `M22-F02`: Chồng khoảng `PRIMARY` bị chặn `409 ASSIGNMENT_OVERLAP_CONFLICT` (`GiST`); `CONCURRENT` lưu hợp lệ. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T04` | `SL09` (`HR-A Live`) | `M22-F02`: Điều chuyển phòng ban (`hr.employment.changed.v1`) tuyệt đối không tự mở quyền CRM trên `M14` (`INV-02`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T05` | `SL09` (`HR-A Live`) | `M22-F03`: Hợp đồng không xác định hạn (`end_date NULL`) lưu sạch; nhắc hết hạn đúng policy `1` lần qua `C16`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T06` | `SL09` (`HR-A Live`) | `M22-F03`: Upload dự thảo không tự `Sign`; phụ lục `Contract_Amendments` không ghi đè bản ký cũ (`content_sha256`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T07` | `SL09` (`HR-A Live`) | `M22-F04`: Chứng chỉ chưa duyệt giữ `PendingVerification`; tệp mã độc bị cách ly; URL chéo người bị `SEC03` chặn `403/404`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T08` | `SL09` (`HR-A Live`) | `M22-F05`: Sổ phép `Leave_Entries` tích lũy/chuyển năm theo policy version; đổi policy không tính lại kỳ đã khóa. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T09` | `SL09` (`HR-A Live`) | `M22-F05/06`: Thiếu policy trả `422`; `2` lệnh xin phép đua số dư dùng `Leave_Accounts FOR UPDATE` (`1` thắng `201`, `1` nhận `409`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T10` | `SL09` (`HR-A Live`) | `M22-F06`: Mobile ESS xin nghỉ nửa ngày trùng lễ (`M23-F10`) tính đúng `preview_quantity`, không trừ nhầm cả ngày (`H-NFR05`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T11` | `SL09` (`HR-A Live`) | `M22-F06`: Replay duyệt/hủy ghi đúng `1` bút toán; manager vắng thiếu delegation giữ `Submitted` (cấm auto-approve). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T12` | `SL09` (`HR-A Live`) | `M22-F07`: Thiếu `Work_Calendars` hiện `MISSING_CALENDAR` (không tự đánh vắng); sửa lịch kỳ khóa trả `409 PERIOD_LOCKED`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T13` | `SL09` (`HR-A Live`) | `M22-F08`: Import Excel phân biệt `blank != 0`, báo lỗi từng dòng/cột và cấm nhập âm thầm (`U18`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T14` | `SL09` (`HR-A Live`) | `M22-F08`: Import lặp cùng tệp Excel `100` lần tạo đúng `1` tập `Attendance_Raw_Events`, `0` nhân công (`H-NFR02`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T15` | `SL10` (`HR-B Live`) | `M22-F09`: Ca qua đêm `22:00–06:00` nghỉ `60` phút gắn đúng ngày bắt đầu, tính `7.00` giờ (không sinh giờ âm). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T16` | `SL10` (`HR-B Live`) | `M22-F09`: Đổi ca trùng lịch trả `409 SHIFT_OVERLAP_CONFLICT`; sửa ca trong kỳ công khóa buộc dùng amendment. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T17` | `SL10` (`HR-B Live / N/A có owner nếu OFF`) | `M22-F10`: Log thiết bị `M19` lặp/out-of-order/unmapped chống trùng raw, vào `QUARANTINED_UNMAPPED_EMPLOYEE` (`CR11`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T18` | `SL10` (`HR-B Live / N/A có owner nếu OFF`) | `M22-F10`: Thiết bị offline `24h` gửi bù log + clock skew không mất bản ghi, giữ nguyên `raw_punch_utc`, bật `CLOCK_SKEW_FLAGGED`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T19` | `SL09` (`HR-A Live`) | `M22-F11`: Sửa công remote không GPS chấp nhận chứng cứ thay thế; tự duyệt bản thân bị chặn `403 AUTH_SELF_APPROVAL_BLOCKED`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T20` | `SL09` (`HR-A Live`) | `M22-F11`: Duyệt sửa công với `expected_row_version` cũ bị chặn `409 VERSION_CONFLICT` giữ nguyên `Draft` (`INV-28`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T21` | `SL10` (`HR-B Live`) | `M22-F12`: Tách kế hoạch OT `3h` vs thực làm `2h` vs xác nhận trả `1h` (`confirmed_payable_minutes = 60`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T22` | `SL10` (`HR-B Live`) | `M22-F12`: Đơn OT trùng phép/ca chính hoặc vượt trần OT bị chặn `409/422 OT_OVERLAP_OR_CAP_EXCEEDED`, `0` cộng trùng giờ. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T23` | `SL09` (`HR-A Live`) | `M22-F13`: Khóa `Attendance_Periods` khi còn sửa công `Submitted` bị chặn `409 ATTENDANCE_EXCEPTIONS_PENDING` trừ khi có duyệt `M23-F04`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T24` | **`SL09 (fixture) / SL11 (live)`** | `M22-F13`: Chống sửa kỳ công đã có consumer `Payroll_Runs = Locked` (kiểm bằng contract fixture ở `SL09`, live ở `SL11`; hậu khóa tạo adjustment). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T25` | `SL11` (`HR-C Live`) | `M22-F14`: Thiếu rate trả `422 MISSING_COMPENSATION_RATE` (không `= 0`); tăng lương giữa kỳ ngày `16` tách đúng `2` đoạn. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T26` | `SL11` (`HR-C Live`) | `M22-F14`: Đổi `HR_Policy_Versions` BHXH/thuế giữ nguyên `100%` kỳ lương đã khóa, chỉ áp dụng cho kỳ mở mới. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T27` | `SL11` (`HR-C Live`) | `M22-F15`: `EMPLOYER_CONTRIBUTION` không trừ `Net`; thu hồi `Advance_Ledger` đúng `1` lần khi tính lặp. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T28` | `SL11` (`HR-C Live`) | `M22-F15/23`: `Net < 0` mở `NEGATIVE_NET_REVIEW_REQUIRED` chặn khóa; kỷ luật `HR_Decisions` không tự sinh khấu trừ lương. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T29` | `SL11` (`HR-C Live`) | `M22-F16`: Chạy `calculate` `10` lần trên cùng input snapshot cho kết quả `deterministic` khớp `100%` `numeric(18,2)`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T30` | `SL11` (`HR-C Live`) | `M22-F16`: Nhân viên vào/nghỉ giữa kỳ, nghỉ không lương & truy lĩnh áp đúng `proration` đã duyệt (không chia cứng `30` ngày). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T31` | `SL11` (`HR-C Live`) | `M22-F17`: Tự duyệt bảng lương ở `TEAM` trả `403 AUTH_SELF_APPROVAL_BLOCKED`; duyệt snapshot cũ trả `409 PAYROLL_SNAPSHOT_STALE`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T32` | `SL11` (`HR-C Live`) | `M22-F17`: Sửa trực tiếp `Payroll_Runs = Locked` trả `422 PAYROLL_RUN_LOCKED_IMMUTABLE`; sửa sau khóa bằng `ADJUSTMENT` có `supersedes_id`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T33` | `SL11` (`HR-C Live`) | `M22-F18`: Đua `C10-P04` giữa `M10_DIRECT_FINANCE` vs `M22_PAYROLL_ROUTE` (`1` thắng `200`, `1` nhận `409`), replay `100` lần `0` chi trùng. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T34` | `SL11` (`HR-C Live`) | `M22-F18`: Clawback hoa hồng / nhân viên nghỉ việc giữ quyền hưởng lịch sử & chặn trừ lương cơ bản `422 BASE_SALARY_DEDUCTION_FORBIDDEN` (`BLLĐ 2019`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T35` | **`SL09 (fixture) / SL11 (live)`** | `M22-F19`: Chặn mở tài liệu/phiếu người khác (`403/404`), thông báo mobile sạch số tiền, chỉ thấy `Published` (fixture `SL09` chưa tuyên bố payroll chạy; live `SL11`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T36` | `SL11` (`HR-C Live`) | `M22-F19`: Mở `Payroll_Disputes` ghi đủ lịch sử phản hồi và `dispute_owner_id`; `Payslips` & `Payroll_Runs` khóa giữ bất biến `100%`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T37` | `SL11` (`HR-C Live`) | `M22-F20`: `Exported != Paid`; đối soát thiếu tiền chuyển `PartiallySettled` giữ phần dư và `C22-P01` chặn đóng kỳ. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T38` | `SL11` (`HR-C Live`) | `M22-F20`: Timeout bank sau `http_attempted_at` khóa `UNKNOWN`, chặn retry `409 PAYMENT_ITEM_LOCKED_UNKNOWN_OUTCOME`, chốt `Settled` khi sao kê khớp `0` double pay (`INV-26`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T39` | `SL09` (`HR-A Live`) | `M22-F21`: Hết thử việc & `100%` checklist `M16` gửi nhắc việc, không tự tăng lương, không tự active HĐ hay mở grant `M14` (`INV-05`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T40` | `SL09` (`HR-A Live`) | `M22-F22`: Offboarding đúng `effective_at` revoke phiên `M14-F06`, dừng job chờ, chuyển `6` nhóm HR qua `C22-P02` (`CX-U21`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T41` | `SL09` (`HR-A Live`) | `M22-F22`: Tái tuyển giữ `employee_id`/lịch sử `M10`, tạo `Employment` mới, `0` tự hồi sinh quyền CRM cũ. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T42` | `SL09` (`HR-A Live`) | `M22-F23`: Thiếu laptop mở `DAMAGED_OR_MISSING_EXCEPTION` độc lập (cấm giữ/trừ lương); kỷ luật không trừ lương; thưởng cần duyệt `M23-F04`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T43` | **`SL09 / SL11 (live bank)`** | `M22-F24`: ESS đổi `Employee_Bank_Accounts` giữ `PENDING_VERIFICATION` (email không lộ STK đầy đủ); tự sửa `rate_amount`/`manager` trả `403`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T44` | **`SL09–11`** (`Xuyên suốt`) | `M22-F25`: Phòng ban `< 5` nhân sự trả `MASKED_SMALL_COHORT_HR_PRIVACY` (`k-anonymity >= 5`); P&L Lớp 3 `M18-F08` loại `M17 LABOR_TIME`; export `INV-24`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T45` | `SL09` (`HR-A Live`) | `M22-F26`: Dry-run Excel `1.000` dòng giữ `00123`, vô hiệu hóa `=CMD\|...`, báo lỗi `HR_Import_Rows`, đo `< 60s` trên `Lane 3`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T46` | `SL09` (`HR-A Live`) | `M22-F26`: Retry commit không nhân đôi; delta cần duyệt; rollback batch chưa có downstream thành công, batch đã có downstream trả `409` (`OC09`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T47` | **`SL09–11`** (`Xuyên suốt`) | `M22-F27`: Chặn `M06 AI` (`403`), `/portal/*` (`404`), `SEC06` (`403`), `Break-Glass` mặc định; `Legal_Hold` xếp `pending_erasure_ledger_ids[]`; gỡ hold scrub `INV-27` giữ `content_sha256`; log sạch PII. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `H-T48` | **`SL09–11`** (`Theo profile pha`) | `M22-F28`: Replay `100` lần `0` hiệu ứng trùng; schema cũ vào quarantine; diễn tập DR `5-step Fence` (`503`) khớp `100%` totals/audit; đo tải `H-NFR03`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **Contracts Liên miền** | `SL09–11` (`C22`, `C13`, `C06`, `C18`) | `C22-CT01`, `C22-CT02`, `C22-CT03`, `C22-CT04`, `C22-CT05`, `C22-CT06`, `C22-CT07`, `C22-CT08`, `C22-CT09`, `C22-CT10`; `C13-T11` (`excludes_hr_leave = true`); `C06-CT02` (`403` AI chặn HR); `C18-CT05`, `C18-CT06` (`k-anonymity >= 5` & Lớp 3 loại `M17 LABOR_TIME`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |

### 6.2. Ma trận Ca Kiểm chứng Dẫn xuất Tích hợp Lát cắt (`SL09-11-T01..SL09-11-T14` & `SL09-11-UAT01..03` — `INV-26/27/28`)

| Mã Test | Mục tiêu & Kịch bản Tích hợp Liên Module (`SL09–11`) | Kết quả Kỳ vọng Bắt buộc (Tách `200 OK` vs `409/403/404/422` theo `INV-28`) | Build / Actual | Status / Evidence |
|---|---|---|---|---|
| `SL09-11-T01` | `Feature Flag Closure` `7` Cờ `OFF` suốt `SL00–SL08` & `INTERNAL XOR EXTERNAL`: (A) Gọi `/hr/v1/*` & `C10-P04 (M22_PAYROLL_ROUTE)` khi cờ `OFF`; (B) Bật đồng thời `INTERNAL` và `EXTERNAL` cùng `(legal_entity_id, payroll_period_code)` | (A) Toàn bộ trả `422 CAPABILITY_DISABLED` không làm gãy FK CRM; (B) Từ chối cứng `422` bảo toàn `INTERNAL XOR EXTERNAL` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T02` | Excel Cutover `8` Bước (`M22-F26`, `OC09`, `U18`): Nạp `1.000` dòng có `00123`, `blank` vs `0`, công thức `=CMD\|...` và bảng lương lịch sử (`is_historical_cutover = true`) | Giữ nguyên `00123`, `blank != 0`, vô hiệu hóa formula, `< 60s` `Lane 3`, `0` lệnh chi tiền từ lương lịch sử, `0` spam email live; commit lặp idempotent | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T03` | Phép `FOR UPDATE`, `M23-F10` & Chống Trừ Kép `C13-P05` (`H-T09/10`, `C13-T11`, `INV-28`): (A) `2` lệnh xin phép đua cùng số dư; (B) Sau duyệt phép, kiểm `M14-F07` & `C13-P05` | (A) `1` lệnh thắng `201/200 OK`, lệnh kia trả `409 INSUFFICIENT_BALANCE`; (B) `hr.availability.changed.v1` sạch lý do riêng tư, `C13-P05` trả `excludes_hr_leave = true` (`0` trừ kép) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T04` | Sửa công CAS & Cấm `self-approval` (`H-T19/20`, `INV-28`): (A) Duyệt sửa công đúng `expected_row_version = 2` vs cũ `= 1`; (B) Người tạo tự duyệt ở `TEAM` mode | (A) `row_version = 2` trả `200 OK`, `row_version = 1` trả `409 VERSION_CONFLICT` giữ `100% Draft`; (B) Trả `403 AUTH_SELF_APPROVAL_BLOCKED` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T05` | Offboarding `2` Pha `M14-F06 <-> C22-P02` (`6` Nhóm HR, `H-T40/41`, `C22-CT04/05`, `INV-28`): (A) Bàn giao `Leave/Correction` + replay đúng hash; (B) Giao `Payroll_Disputes` cho manager không có quyền Payroll hoặc đua CAS `C22-P02` | (A) Trả `200 OK` giữ `Submitted` (không auto-approve), replay `idempotent_replay = true`; (B) Từ chối giao `Payroll_Disputes` (`REJECTED_RECIPIENT_LACKS_SCOPE` -> queue `PAYROLL_APPROVER`), đua CAS trả `409 VERSION_CONFLICT` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T06` | `SL10 HR-B` Ca Đêm, Thiết bị Sạch Sinh trắc/GPS & OT (`H-T15..18/21..22`): Ca `22:00–06:00` nghỉ `60` phút, log thiết bị offline/clock skew & OT `Plan 3h / Actual 2h / Confirmed 1h` | Tính đúng `7.00` giờ, không lưu template mặt/vân tay/GPS (`H-O08`), clock skew mở exception không sửa raw, OT lấy đúng `1` giờ xác nhận | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T07` | Chống Sửa Công Hậu Khóa Payroll (`H-T23/24`): Khóa kỳ công khi còn đơn mở, sau đó `Reopen` kỳ công đã bị `Payroll_Runs = Locked` tiêu thụ (`SL09` fixture / `SL11` live) | Khóa còn ngoại lệ trả `409 ATTENDANCE_EXCEPTIONS_PENDING`; hậu khóa payroll giữ nguyên `attendance_input_hash`, sai lệch đẩy thành adjustment | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T08` | `SL11 HR-C` Payroll Deterministic, SoD & Bất biến `Locked` (`H-T25..32`, `INV-28`): (A) Tính `10` lần trên cùng snapshot & duyệt `Maker != Checker` đúng hash; (B) Duyệt hash cũ hoặc sửa `Payroll_Lines` khi `Locked` | (A) `200 OK` deterministic khớp `100%`, không chia cứng `30` ngày; (B) Hash cũ trả `409 PAYROLL_SNAPSHOT_STALE`, sửa kỳ khóa trả `422 PAYROLL_RUN_LOCKED_IMMUTABLE` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T09` | Tường lửa `M10 XOR M22` & Tách Ngân hàng (`H-T33`, `GAP-M14-04`, `INV-28`): (A) `M10_DIRECT_FINANCE` và `M22_PAYROLL_ROUTE` đua `C10-P04` cùng `commission_entry_id`; (B) Kiểm tách bảng `M22.Employee_Bank_Accounts` vs `M09.Bank_Accounts` | (A) Đúng `1` bên `200 OK`, bên thua `409 PAYOUT_ROUTE_ALREADY_RESERVED` (`0` chi trùng); (B) `M14-F04` chặn đọc chéo giữa tài khoản công ty và nhân viên | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T10` | Tường lửa **BLLĐ `2019` Điều `102/104/127.2`** (`H-T28/34/42`, `C22-CT06`): Gửi khấu trừ lương cơ bản từ clawback `M10`, quyết định kỷ luật `HR_Decisions` hoặc thiếu laptop `Asset_Custodies` | Tất cả bị từ chối cứng `422 BASE_SALARY_DEDUCTION_FORBIDDEN`; `0` tự tạo `Employee_Deductions` trừ lương cơ bản | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T11` | Chi lương `BANK_FILE_EXPORT / M19`, `UNKNOWN_OUTCOME` (`INV-26`) & `C09-P06 -> C22-P01` (`H-T37/38`, `C22-CT01/02`): (A) Xuất file (`Exported != Paid`), `1` dòng `UNKNOWN` sau `http_attempted_at` -> thử retry & thử đóng kỳ `C09-P06`; (B) Hủy pre-socket qua `C19-P07` & đối soát sao kê chốt `Settled` | (A) Retry trả `409 PAYMENT_ITEM_LOCKED_UNKNOWN_OUTCOME`, `C22-P01` trả `is_ready_to_close = false`; (B) `C19-P07` chỉ hủy `http_attempted_at IS NULL`, khi `100% Settled` `C22-P01` trả `true` cho `C09-P06` đóng kỳ `200 OK` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T12` | Tường lửa AI, Portal, `SEC06`, `Break-Glass` & Bulk (`H-T35/43/47`, `C22-CT03/10`, `C06-CT02`): Gọi `/hr/v1/*` từ `M06 AI`, `PORTAL_CLIENT`, `TECH_ADMIN`, `Break-Glass (false)` và gọi `M24-F03` Bulk chi lương | `M06 AI -> 403 HRM_AI_ACCESS_FORBIDDEN`; `/portal/* -> 404`; `TECH_ADMIN/Break-Glass -> 403`; `M24-F03 Bulk -> 403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T13` | `k-anonymity >= 5` & `M18-F08` P&L Lớp 3 (`H-T44`, `C22-CT08`, `C18-CT05/06`): Phát `M22.HrPayrollCostSummaryPublished` cho nhóm `3` người và toàn công ty `>= 5` người có cả `M17 LABOR_TIME` | Nhóm `< 5` trả `MASKED_SMALL_COHORT_HR_PRIVACY` (`null` số tiền); Lớp 3 `M18-F08` loại trừ `100%` `M17 LABOR_TIME` (`0` cộng trùng quỹ lương) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-T14` | `INV-27` Multi-Subject Erasure trên `6` Bảng `Content-Immutable` & `DR 5-step Fence` (`H-T47/48`, `C22-CT10`): Xóa PII đa chủ thể khi có rồi gỡ `Legal_Hold`, và phục hồi DB kiểm chống giả giao dịch ngân hàng chưa xảy ra | Còn Hold xếp `pending_erasure_ledger_ids[]`; gỡ Hold scrub đủ `6` bảng giữ `content_sha256` gốc & tính `redacted_content_sha256`; hậu DR chặn `503`, `M19` `http_attempted_at IS NOT NULL` khóa `UNKNOWN` cấm double pay, khớp `100%` totals/audit | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-UAT01` | Day-in-the-Life UAT #1 (`SL09 / HR-A`): Excel Cutover -> Hồ sơ/HĐ/Phép/Công cơ bản/Khóa công -> Offboarding `2` pha `C22-P02` | `0` sai lệch Excel, `0` trừ kép phép `C13-P05`, `0` tự mở quyền CRM, `Read-Only` Excel sau cutover | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-UAT02` | Day-in-the-Life UAT #2 (`SL10 / HR-B`): Ca đêm `22:00–06:00` -> Log offline & clock skew -> OT kế hoạch vs thực tế xác nhận | `0` giờ âm, `0` mất log offline, `0` sinh trắc/GPS ngoài scope, không dùng log thô tính lương | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL09-11-UAT03` | Day-in-the-Life UAT #3 (`SL11 / HR-C`): Payroll `INTERNAL/EXTERNAL` (`>= 2` kỳ song song) -> `M10 XOR M22` -> `BANK_FILE_EXPORT` & `UNKNOWN` -> P&L Lớp 3 | Khớp `100%` song song chỉ `1` nguồn chi, `0` double pay, `0` vi phạm BLLĐ `2019`, `k-anonymity >= 5` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |

---

## 7. Danh sách Gate Sẵn sàng (`Ready / Exit Criteria`) & Blocking Gaps

### 7.1. Tiêu chí Sẵn sàng & Exit Từng Pha (`SL09 HR-A` -> `SL10 HR-B` -> `SL11 HR-C`)

1. **Đã khóa Thiết kế (`Design Blocker = 0`):** `M22/C22` cùng toàn bộ `10` Contracts đối tác (`C09/C10/C13/C14/C16/C18/C19/C20/C23/C24`) và `ADR-010` / `UX-IA-DESIGN-SYSTEM.md` đều đã khóa `Reviewed` / `Reviewed (Conditional)` và đồng bộ `2` chiều tại Wave 6 Bước `21`.
2. **Exit `SL09 / HR-A`:** Chỉ định đủ HR/data owner/approver/backup thật; chốt `H-O01..05` & `H-O08..10` (phần A) qua Phần B của [Phiếu hỏi Wave 6](../../03-planning/gates/wave6-partner-hrm-questionnaire-20261206.md); đối soát Excel thật đạt **`0` sai lệch chưa giải thích** (**chưa có file thật thì migration vẫn `Not Run`, không đánh dấu hoàn thành bằng fixture**); vượt `100%` bộ test `HR-A` (`H-T01..14`, `H-T19..20`, `H-T23`, `H-T24` fixture, `H-T35` fixture, `H-T39..48`, `SL09-11-UAT01`); diễn tập backup/restore `DR 5-step Fence` & rollback; đào tạo xong và có sign-off có evidence từ HR/QA/IT.
3. **Exit `SL10 / HR-B`:** Chốt quy tắc ca đêm/OT (`H-O04`) và PoC thiết bị (`GAP-M19-10`, sạch sinh trắc/GPS `H-O08`); vượt `H-T15..18`, `H-T21..22`, `SL09-11-UAT02` + regression `M22-F05..08/11/13` và quyền/ledger; nếu không bật connector thiết bị phải ghi rõ `N/A` kèm owner & lý do trên Release Manifest (không làm chặn `HR-A`).
4. **Exit `SL11 / HR-C`:** Chốt `H-O06` (`INTERNAL` vs `EXTERNAL` theo pháp nhân/kỳ; `EXTERNAL` kiểm mapping/output/reconcile bằng chứng thực tế, không ép xây engine nội bộ; không suy tham số pháp lý từ tài liệu cũ/ảnh) & `H-O07` (tuyến `M10`, file/adapter ngân hàng, hạn mức Checker, đối soát); hoàn tất **tối thiểu `2` kỳ chạy song song liên tiếp khớp `100%` kết quả duyệt mà chỉ `1` nguồn thực hiện chi**; vượt `H-T24..38` (live), `H-T43..48`, `C22-CT01..10`, `SL09-11-UAT03` + regression công/leave/`M10`; xác minh bank identity, amount checksum, `Maker != Checker`, hỗ trợ kỳ đầu rõ ràng; Bank API đi qua sandbox PoC gate riêng sau `BANK_FILE_EXPORT`.

### 7.2. Bảng Blocking Gaps Đang Mở của `SL09–11` (Liệt kê Đầy đủ `H-O01..H-O10` & GAP Liên miền Khớp `1:1` [GAPS.md](../../03-planning/GAPS.md))

| Nhóm Miền | Mã `[OPEN-GAP]` Đăng ký tại `GAPS.md` | Tham số / Chính sách Còn mở & Hành vi `Fail-Closed / Safe Default` tại `SL09–11` | Pha Chặn & Người Quyết định |
|---|---|---|---|
| **Chuyển giai đoạn & Nền tảng** | `[OPEN-GAP: GAP-01, GAP-04, GAP-10, GAP-12, GAP-14, GAP-16, GAP-17]` | Giữ `Documentation-Only` (`GAP-01`), chốt DDL vật lý/test ứng dụng (`GAP-04`, `GAP-10`), dự toán/DR hạ tầng lõi (`GAP-12`), `SEC03` sạch mã độc (`GAP-14`), lịch chuẩn `M23-F10` (`GAP-16`), ngưỡng DLP (`GAP-17`). | Chặn Code / Go-Live — Chủ dự án + Tech Lead + Ops |
| **`M22` Quy mô & Dữ liệu Gốc (`HR-A`)** | `[OPEN-GAP: H-O01, H-O02]` | `H-O01`: quy mô NV/pháp nhân/site/volume (`Safe Default` `100 NV / 20 phiên / 1 pháp nhân 2 CN` `O08a`); `H-O02`: bộ file Excel gốc, mã định danh, số dư phép/công đầu kỳ & `cutover_at` (chưa có file thật thì migration giữ `Not Run`). | Chặn Triển khai/Go-Live `SL09 HR-A` (`Phiếu hỏi Wave 6`) — HR + IT |
| **`M22` Hợp đồng, Lịch/Phép/OT & Phân quyền (`HR-A/B`)** | `[OPEN-GAP: H-O03, H-O04, H-O05]` | `H-O03`: mẫu HĐLĐ/signature authority/nhắc hạn/thử việc (lưu `Draft`, tắt nhắc tự động); `H-O04`: lịch/ca/phép/ngày lễ `M23-F10`/rounding/trần OT (`422 HR_POLICY_VERSION_NOT_ACTIVE`); `H-O05`: HR approver/backup/Privacy Owner & cấm `self-approval` ở `TEAM`. | Chặn Kích hoạt `SL09 HR-A` & `SL10 HR-B` (`Phiếu hỏi Wave 6`) — HR + Chủ dự án |
| **`M22` Payroll & Thanh toán (`HR-C`)** | `[OPEN-GAP: H-O06, H-O07, GAP-M10-04, GAP-M09-02, GAP-M09-04, GAP-M14-04]` | `H-O06`: chọn `INTERNAL XOR EXTERNAL`, công thức thuế/BH/proration (giữ tắt cả `2` cờ, cấm chia cứng `30` ngày); `H-O07`, `GAP-M10-04`, `GAP-M09-02`, `GAP-M09-04`, `GAP-M14-04`: tuyến `M10` (`ENABLE_M10_M22_PAYROLL_ROUTE = OFF` tới `SL11`), tách cứng `M22.Employee_Bank_Accounts` vs `M09.Bank_Accounts`, mẫu file/adapter ngân hàng (`ENABLE_M22_HR_C_BANK_API_PAYOUT = OFF`), hạn mức Checker & retention chứng từ. | Chặn Triển khai/Kích hoạt `SL11 HR-C` (`Phiếu hỏi Wave 6` & `Luồng C v5`) — Kế toán / CFO + HR + Privacy |
| **`M22` Privacy, Thiết bị, Vận hành & BI (`HR-A/B/C`)** | `[OPEN-GAP: H-O08, H-O09, H-O10, GAP-M18-02, GAP-M19-06, GAP-M19-10, GAP-M20-02, GAP-M20-07]` | `H-O08`, `GAP-M19-10`, `GAP-M20-02`, `GAP-M20-07`: retention `HRM_RECORD`/DPA chuyển dữ liệu bank (`C20-P02`)/cấm sinh trắc-GPS ngoài scope/PoC `BIOMETRIC_DEVICE` & `PAYROLL_BANK`; `H-O09`, `GAP-M19-06`: `RPO <= 24h / RTO <= 8h`, DLQ owner & SLA cảnh báo `UNKNOWN_OUTCOME`; `H-O10`: nhóm pilot/sign-off/đào tạo/TCO/lịch rollout; `GAP-M18-02`: xác nhận ngưỡng `min_hr_k_anonymity_size = 5` trên `M18-F08`. | Chặn Go-Live `SL09 -> SL10 -> SL11` (`Phiếu hỏi Wave 6` & `Luồng C v5`) — Privacy + IT + HR + Finance + Chủ dự án |
