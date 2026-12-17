# Public Contract: M22 — Human Resources, Attendance & Payroll Events (`C22`)

> **Tài liệu này là Public Contract ranh giới giữa `M22` (`Quản trị Nhân sự, Chấm công và Tính lương`) và các module tiêu thụ (`M09`, `M10`, `M14`, `M18`, `M24`).** Không sao chép nguyên bản ghi DB mật vào DTO công khai; mọi thay đổi phá vỡ chữ ký hoặc semantics phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` theo quy tắc SemVer.

- **Contract ID:** `CONTRACT-M22-HRM-PAYROLL-v1.0` (`SemVer 1.0.0`, `schema_version = "1.0"`)
- **Status:** `Reviewed (Conditional)` *(Đã ký duyệt phiên `/grill-me` Wave 6 Bước 21 ngày `2026-12-06` — `DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`; giữ nguyên `Documentation-Only`, `application_tests: Not Run`)*
- **Approved_Scope:** `Schema, Contract & Architecture Reviewed (Conditional — H-O01..10 & SL09-11 Policy Parameters Fail-Closed in HR_Policy_Versions / M23.Policy_Versions = DRAFT pending wave6-partner-hrm-questionnaire-20261206.md & Luong C v5)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `DEC-20261206-WAVE6-STEP21-GRILL-ME; OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206; DEC-20261206-STEP21-CLARIFY-GATE (A1..A4); CR-20261206-MASTER-V2-SYNC`
- **Approved_At:** `2026-12-06`
- **Producer:** `M22` ([M22-HUMAN-RESOURCES.md](../modules/M22-HUMAN-RESOURCES.md))
- **Consumers:** `M09` (`C09-P06 CLOSE_PERIOD` cho `PAYROLL_DISBURSEMENT`), `M10` (`C10-P04` tuyến chi hoa hồng `M22_PAYROLL_ROUTE` & Hybrid Split), `M14` (`M14-F01/06/07` Org hiển thị, Capacity sau phép & Offboarding 2 pha), `M18` (`M18-F08` P&L Lớp 3 quỹ lương `M22-F25` & `k-anonymity >= 5`), `M24` (`M24-F05/F06` Thông báo sạch PII & Read Model `permission_version`) *(khóa cứng cấm `M06` AI Co-Pilot và `PORTAL_CLIENT` `/portal/* -> 404`)*
- **Source Requirements:** `FR42`, `M22-F01..28`, `BR-H01..24`, `UC-H01..16`, `H-NFR01..08`, `H-T01..48`, `H-O01..10`, `Master 3.16 / 4.25 / 5.22 / 6.8 / 7.9 / 8.7 / 9.18 / A.9 / Phụ lục J (MDQ-01..04, 06, 07, 15, 16, 23)`, `ADR-002..010`, `INV-01..28`, `DEC-20261206-STEP21-CLARIFY-GATE`
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`
- **Breaking-Change Policy:** Chỉ mở rộng additive trong cùng major version `1.x`. Bảo toàn nguyên văn `6` tên sự kiện `hr.*.v1` (`Master 5.22#L3068`) để không gây Breaking Change trên [C14](M14-PRINCIPAL-ACCESS-DECISION.md) và [C10](M10-COMMISSION-PAYOUT-ROUTE.md); mọi breaking change bắt buộc nâng major version, hỗ trợ dual-consume/upcast hoặc mở OpenSpec `CR-*` cho toàn bộ Consumer chịu ảnh hưởng.

---

## 1. Thông tin & Đặc tả Tổng quát (`12` Phần Bắt buộc)

| Phần | Đặc tả chi tiết |
| :--- | :--- |
| `Meaning` | Hợp đồng công khai điều phối ranh giới giữa miền Nhân sự–Công–Lương (`M22`: `SL09 HR-A` $\rightarrow$ `SL10 HR-B` $\rightarrow$ `SL11 HR-C`) với Tài chính (`M09`), Hoa hồng (`M10`), Tổ chức/Quyền (`M14`), Báo cáo BI (`M18`) và Hạ tầng (`M24`). `M22` giữ SSoT duy nhất cho `Employees`, `Employee_Bank_Accounts`, `Employments`, `Employment_Contracts`, `Leave_*`, `Attendance_*`, `Payroll_*`, `Salary_Payment_*`, đồng thời tôn trọng tuyệt đối `4` ranh giới cứng: (1) **Cấm tuyệt đối `M06` AI Co-Pilot truy cập `100%` dữ liệu `M22` HRM** (`Master 6.8`, `MDQ-07`, `MDQ-23`, `C06-CT02`); (2) **Cấm cứng `/portal/*` (`PORTAL_CLIENT -> 404`)** không lộ sự tồn tại hồ sơ/lương nhân sự (`UX-IA-DESIGN-SYSTEM.md`); (3) **Tách cứng `M22.Employee_Bank_Accounts` khỏi `M09.Bank_Accounts`** (`ADR-004`, `MDQ-15`, `[OPEN-GAP: GAP-M14-04]`, `[OPEN-GAP: GAP-M09-02]`); (4) **Cấm tự động khấu trừ vào lương cơ bản của người lao động cho các khoản thu hồi hoa hồng (clawback)** theo Bộ luật Lao động 2019 Điều `102/127.2` (`MDQ-16`, `H-T34`, `BR-H16`, `C10-P05 deduct_from_base_salary = false`). |
| `Actor/scope` | Chỉ `USER` nội bộ trên `AGENCY workspace` (`HR_ADMIN`, `HR_APPROVER`, `LINE_MANAGER`, `PAYROLL_OPERATOR`, `PAYROLL_APPROVER`, `FINANCE_CHECKER`, `PRIVACY_OWNER`, `EMPLOYEE` ESS tự phục vụ chính mình) và `SERVICE_PRINCIPAL` được cấp phép (`M09_FINANCE_SERVICE`, `M10_COMMISSION_SERVICE`, `M14_IDENTITY_SERVICE`, `M18_BI_AGGREGATOR`, `M24_QUEUE_WORKER`) đi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) kèm phạm vi `branch_id`, `legal_entity_id`, `business_line_id`. **Chặn cứng:** `PORTAL_CLIENT` trả `404 RESOURCE_NOT_FOUND_OR_DENIED`; `M06_AI_SERVICE_PRINCIPAL` (thuộc tính `AI_AGENT`) trả `403/404 HRM_AI_ACCESS_FORBIDDEN`; `TECH_ADMIN` (`SEC06`) không mặc nhiên đọc hồ sơ/lương; `Break-Glass` (`M23-F03`) chặn domain `M22`/Payroll khi `hr_payroll_explicitly_approved = false` (`ADR-002`). |
| `Preconditions` | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`) và xác thực `expected_permission_version` (nếu `client_version > db_version` hậu DR trả `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `ADR-003`). (2) Cờ tính năng `M23-F09` đúng lát cắt (`ENABLE_M22_HR_A_CORE`, `ENABLE_M22_HR_B_SHIFT_OT`, `ENABLE_M22_HR_B_DEVICE_SYNC`, `ENABLE_M22_HR_C_PAYROLL_INTERNAL | EXTERNAL`, `ENABLE_M22_HR_C_BANK_API_PAYOUT`, `ENABLE_M10_M22_PAYROLL_ROUTE`) ở trạng thái `ON/PILOT` (`OFF -> 422 CAPABILITY_DISABLED`). (3) Chính sách `HR_Policy_Versions` tương ứng (`H-O03..08` Master A.9) đạt `ACTIVE` (thiếu policy chặn `Fail-Closed` `422 HR_POLICY_VERSION_NOT_ACTIVE`). (4) Không ở trạng thái khóa hậu khôi phục thảm họa `MAINTENANCE_COMPLIANCE_LOCK` (`ADR-007`, trả `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`). (5) Mọi lệnh chi lương ngân hàng `M22-F20/28` qua `C19` bắt buộc có `M20.Processing_Records = ACTIVE` & `M20.Vendor_Data_Flows = APPROVED` có DPA ký (`C20-P02`, `MDQ-07`, `[OPEN-GAP: GAP-M19-10]`) và `M22.Employee_Bank_Accounts.verification_status = 'VERIFIED'`. |
| `Input` | Typed JSON Commands/Queries cho `2` cổng đồng bộ (`C22-P01`, `C22-P02`) với đầy đủ định danh scope (`tenant_id`, `workspace_id`, `legal_entity_id`), `actor_principal_id`, `actor_type`, `expected_permission_version`, `correlation_id`, cộng `idempotency_key`, `request_hash`, `expected_row_version` cho lệnh ghi `C22-P02`. Toàn bộ giá trị tiền tệ nếu phát sinh đều là chuỗi số thập phân hữu hạn (`numeric(18,2)`), cấm `NaN/±Infinity`, cấm lẻ đồng đối với `VND`. |
| `Output` | Server DTO tinh gọn tách biệt hoàn toàn khỏi hàng DB vật lý, áp **BOPLA & HR Confidentiality Masking**: `C22-P01` chỉ trả tổng đếm & danh sách ID/mã chặn đóng kỳ `PAYROLL_DISBURSEMENT` (tuyệt đối không trả chi tiết lương từng cá nhân hay số tài khoản ngân hàng); `C22-P02` chỉ trả metadata phiếu HR mở cần bàn giao (tuyệt đối không lộ lý do sức khỏe trong `Leave_Requests`, không lộ số tiền lương trong `Payroll_Disputes` tới người giám hộ không có quyền Payroll). |
| `Errors` | Chuẩn Global Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN` (BOPLA / Break-Glass `hr_payroll_explicitly_approved = false` / `TECH_ADMIN`), `403 AUTH_SELF_APPROVAL_BLOCKED` (`Maker == Checker` tại `TEAM`), `403 HRM_AI_ACCESS_FORBIDDEN` (`M06` AI service principal), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`PORTAL_CLIENT`, ngoài workspace/legal entity/employee scope, chống enumeration), `409 VERSION_CONFLICT` (`expected_row_version` / `permission_version` stale), `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `409 PAYROLL_PERIOD_NOT_READY_TO_CLOSE` (còn `Payroll_Runs` chưa `LOCKED`, `Salary_Payment_Items = UNKNOWN` `H-T38`, hoặc `Commission_Payroll_Links` treo), `409 PAYOUT_ROUTE_ALREADY_RESERVED` (`H-T33`), `409 PAYMENT_ITEM_LOCKED_UNKNOWN_OUTCOME` (`H-T38`, `INV-26`), `422 HR_POLICY_VERSION_NOT_ACTIVE`, `422 CAPABILITY_DISABLED`, `422 BASE_SALARY_DEDUCTION_FORBIDDEN` (`BLLĐ 2019`, `MDQ-16`), `422 EMPLOYEE_BANK_UNVERIFIED`, `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`M24-F03`, `INV-25`), `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` (`DR Fence`). |
| `Concurrency` | (1) `C22-P01 CheckPayrollPeriodCloseReadiness` là **truy vấn đọc cục bộ cực nhanh (`Query RO`), tuyệt đối KHÔNG giữ DB lock hay chờ I/O ngoài** khi được `M09` (`C09-P06 CLOSE_PERIOD`) gọi. (2) Các giao dịch ghi sổ chi lương nội bộ `M22-F20` khóa chia sẻ kỳ tài chính `PAYROLL_DISBURSEMENT` qua `C09-P08 AcquireOpenFinancePeriodFence` (`SELECT ... FOR KEY SHARE`, tương thích đa luồng nhưng xung đột tường minh với `C09-P06 CLOSE_PERIOD` `FOR UPDATE`) và khóa thứ tự tăng dần theo UUID (`Payroll_Runs -> Salary_Payment_Batches -> Salary_Payment_Items`). (3) Giao dịch chuyển giao `C22-P02` dùng optimistic CAS `expected_row_version` cho từng bản ghi mở (`409` trả kèm danh sách bản ghi tranh chấp, không âm thầm bỏ qua). (4) Worker giải ngân ngân hàng & đồng bộ chấm công ngoài (`M19`) dùng `allow_auto_retry = false` cho `PAYROLL_DISBURSEMENT`, `lease_token` fencing CAS 3 pha + Bảng Quyết định Reaper 8 nhánh (`INV-26`, `ADR-005`). |
| `Idempotency` | (1) `C22-P01` là `Query RO` thuần túy, idempotent tự nhiên. (2) `C22-P02` (khi `operation IN ('PHASE_1_CUSTODIAN_LOCK', 'PHASE_2_CONFIRMED_HANDOVER')`) bắt buộc `idempotency_key` (`1..128` ký tự, phạm vi `(tenant_id, workspace_id, actor_principal_id, command_name, idempotency_key)`) kèm `request_hash` (`SHA-256` payload chuẩn hóa; cùng key khác body trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, replay trả kết quả đã commit). (3) Consumer các sự kiện `hr.*.v1` & `M22.HrPayrollCostSummaryPublished` dedup theo `event_id` kết hợp thứ tự `(effective_at, aggregate_version)` chống out-of-order (`BR-H24`, `H-T48`); replay `100` lần không nhân công, phép, quyền hay lệnh chi (`H-NFR02`). |
| `Transaction` | Mọi thay đổi miền `M22` ghi nguyên tử bản ghi `Nhóm A` + sổ cái bất biến `Nhóm C` (`Leave_Entries`, `Attendance_Raw_Events`, `Advance_Ledger`, `Payroll_Lines`, `Salary_Payment_Items`, `HR_Import_Rows`) + sự kiện nội bộ vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` giao dịch PostgreSQL ACID** (`INV-06`). Toàn bộ tác động ngoài (`M19.EnqueueOutboundIntent` gửi ngân hàng `PAYROLL_BANK` / đồng bộ thiết bị `BIOMETRIC_DEVICE`) chỉ phát **sau commit và ngoài DB lock** (`ADR-005`, `INV-26`). |
| `Compatibility` | SemVer `1.0.0`. Bảo toàn nguyên văn `6` tên sự kiện `hr.*.v1` (`hr.employment.changed.v1`, `hr.availability.changed.v1`, `hr.attendance.locked.v1`, `hr.payroll.locked.v1`, `hr.salary.settled.v1`, `hr.offboarding.effective.v1`) khớp `100%` với consumer đã `Reviewed` tại `C14` và `C10`, đồng thời bổ sung additive `1` sự kiện tổng hợp BI `M22.HrPayrollCostSummaryPublished` cho `M18-F08` (`MDQ-03`), `2` cổng `C22-P01`, `C22-P02`, và bảo toàn alias tham chiếu thực thể Master `5.22#L3041` (`M22.CommissionPayrollLink` ánh xạ `1:1` về bảng unbundled `M22.Commission_Payroll_Links`) đối với `M10`. Consumer gặp payload version cũ thực hiện upcast an toàn; payload schema không hỗ trợ đẩy vào `M23-F12` DLQ hoặc quarantine có owner, không drop âm thầm (`H-NFR08`, `H-T48`). |
| `Audit/privacy` | (1) **Zero-PII Bus & Logs:** Không bao giờ đưa lương cá nhân, CCCD, số tài khoản ngân hàng, lý do sức khỏe/nghỉ phép hay nội dung kỷ luật vào Event Bus chung, `M24.Internal_Notifications`, application log hay telemetry (`H-NFR01`, `BR-H21/23/24`). (2) **Download Gateway `SEC03`:** Mọi tệp hồ sơ nhân viên (`Employee_Documents`) và phiếu lương (`Payslips`) bắt buộc qua `M14` live ACL $\rightarrow$ `M20.EvaluateAssetDownloadPrivacyGate` (`asset_domain = 'HRM_EMPLOYEE_DOCUMENT'`, `6.8` HR gate, `scan_status == 'CLEAN'`, `active_legal_hold_ids[]`) $\rightarrow$ `M23-F07` Watermark & `Cache-Control: no-store` (`ADR-006`). (3) **Xóa PII & Hold (`INV-27`):** `6` bảng `Nhóm A Content-Immutable` (`Employment_Contracts`, `Contract_Amendments`, `Employee_Documents`, `Payslips`, `Payroll_Disputes`, `HR_Decisions`) áp `redacted_deletion_ledger_ids[]`, `pending_erasure_ledger_ids[]`, giữ nguyên `content_sha256` gốc + cập nhật `redacted_content_sha256` dưới `privacy_erasure_system_role` (`SELECT ... FOR UPDATE` trên `Lane 3`), luôn tôn trọng `active_legal_hold_ids[]` và `HRM_RECORD` (`[OPEN-GAP: GAP-M20-02]`); `6` bảng `Nhóm C` áp `Redact-Before-Insert`. (4) **`k-anonymity >= 5`:** Mọi xuất bản tổng hợp `M22-F25` / `M22.HrPayrollCostSummaryPublished` che nhóm `< 5` nhân sự (`MASKED_SMALL_COHORT_HR_PRIVACY`, `BR-H21`, `H-T44`, `[OPEN-GAP: GAP-M18-02]`). |
| `Tests` | Ma trận kiểm thử hợp đồng gồm `10` ca (`C22-CT01..CT10`) tại Mục `4` liên kết trực tiếp về `H-T04`, `H-T11`, `H-T33`, `H-T34`, `H-T35`, `H-T37`, `H-T38`, `H-T40`, `H-T44`, `H-T47`, `H-T48`. Toàn bộ giữ trạng thái **`Not Run`** (`Documentation-Only`, `application_tests: Not Run`). |

---

## 2. Giao diện Đồng bộ (`Ports / Commands` — Compact Field-Map JSON + Ví dụ)

| Port ID | Tên Port | Loại | Caller chính | Mục tiêu |
| :--- | :--- | :--- | :--- | :--- |
| `C22-P01` | `CheckPayrollPeriodCloseReadiness` | Query (`RO`) | `M09` (`C09-P06 CLOSE_PERIOD` với `ledger_kind = PAYROLL_DISBURSEMENT`), `FINANCE_APPROVER`, `PAYROLL_APPROVER` | Xác nhận điều kiện đóng kỳ chi lương `PAYROLL_DISBURSEMENT` theo `(tenant_id, legal_entity_id, finance_period_id)`: `0` `Payroll_Runs` chưa `LOCKED`, `0` `Salary_Payment_Items` ở `UNKNOWN` (`H-T38`) hay chưa đối soát, `0` `Commission_Payroll_Links` treo dở — **chỉ đọc cục bộ, không giữ DB lock**. |
| `C22-P02` | `ListAndTransferOpenHrApprovals` | Command/Query (`RW`) | `M14-F06` (`InitiateOffboardingOrTransfer` Offboarding 2 pha), `HR_ADMIN`, `BRANCH_MANAGER` | Liệt kê & bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK` $\rightarrow$ `PHASE_2_CONFIRMED_HANDOVER`) mọi yêu cầu HR đang chờ nhân sự làm approver/owner (`Leave_Requests`, `Attendance_Corrections`, `Overtime_Requests`, `Payroll_Disputes`, `Employee_Lifecycles` checklist) khi `OFFBOARD \| BRANCH_TRANSFER \| ROLE_CHANGE`. |

---

### 2.1. `C22-P01` — `CheckPayrollPeriodCloseReadiness` (`Query RO`)

- **Mục đích:** Cổng đồng bộ phía `M22` (tương ứng `C10-P06` và `C17-P06`) để `M09` (`C09-P06 CloseFinancePeriodAndPostLateAdjustment`, `ledger_kind = PAYROLL_DISBURSEMENT`) kiểm tra nhanh điều kiện sẵn sàng trước khi đóng kỳ tài chính chi lương (`[OPEN-GAP: GAP-M09-04]`).
- **Quy tắc Khóa cứng:**
  1. Chỉ thực hiện truy vấn `READ ONLY` cục bộ trên DB `M22` dưới `6` GUC Canonical; **tuyệt đối không giữ khóa bảng (`FOR UPDATE`), không gọi I/O ngân hàng hay `M19` đồng bộ**.
  2. `is_ready_to_close = true` **chỉ khi** cả `4` bộ đếm chặn đều bằng `0`: `unlocked_payroll_runs_count == 0`, `unknown_outcome_payment_items_count == 0` (`H-T38`, `INV-26`), `unreconciled_payment_items_count == 0` (`H-T37`), và `pending_commission_links_count == 0` (`H-T33`, `M22-F18`).
  3. Phản hồi áp **BOPLA**: chỉ trả mã định danh và lý do chặn ở mức tổng hợp; tuyệt đối không trả tên nhân viên, số tiền lương cá nhân hay số tài khoản ngân hàng.
- **Input Schema (Compact Field-Map JSON):**

```json
{
  "tenant_id": "uuid (NN, trusted from M14.BindDbTransactionContext)",
  "workspace_id": "uuid (NN, AGENCY workspace only)",
  "legal_entity_id": "uuid (NN, pháp nhân đóng sổ PAYROLL_DISBURSEMENT)",
  "finance_period_id": "uuid (NN, kỳ tài chính trên M09.Finance_Periods)",
  "ledger_kind": "enum(PAYROLL_DISBURSEMENT, NN — sai loại trả 400 VALIDATION_ERROR)",
  "actor_principal_id": "uuid (NN, SERVICE_PRINCIPAL M09 hoặc FINANCE_APPROVER/PAYROLL_APPROVER)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN — PORTAL_CLIENT trả 404, AI_AGENT trả 403)",
  "expected_permission_version": "integer >= 1 (NN, kiểm chứng qua M14)",
  "include_blocking_refs_limit": "integer (optional, default 50, max 200)",
  "correlation_id": "uuid (NN, propagated end-to-end)"
}
```

- **Output Schema (Compact Field-Map JSON):**

```json
{
  "tenant_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "finance_period_id": "uuid (NN)",
  "ledger_kind": "enum(PAYROLL_DISBURSEMENT, NN)",
  "payroll_mode_effective": "enum(DISABLED_HR_C_OFF | INTERNAL | EXTERNAL, NN)",
  "is_ready_to_close": "boolean (NN, true chỉ khi cả 4 bộ đếm chặn == 0)",
  "unlocked_payroll_runs_count": "integer >= 0 (NN, số Payroll_Runs khác LOCKED/SUPERSEDED trong kỳ)",
  "unknown_outcome_payment_items_count": "integer >= 0 (NN, số Salary_Payment_Items ở trạng thái UNKNOWN — H-T38)",
  "unreconciled_payment_items_count": "integer >= 0 (NN, số Salary_Payment_Items ở PREPARED | AUTHORIZED | EXPORTED | SUBMITTED | PARTIALLY_SETTLED | FAILED chưa đạt SETTLED, loại trừ UNKNOWN đã đếm riêng ở unknown_outcome_payment_items_count)",
  "pending_commission_links_count": "integer >= 0 (NN, số Commission_Payroll_Links ở RESERVED | INCLUDED_IN_RUN | LOCKED_IN_RUN | UNKNOWN_LOCKED chưa SETTLED/RELEASED)",
  "open_payroll_disputes_informational_count": "integer >= 0 (NN, thông tin tham chiếu không tự sửa kỳ khóa — H-T36)",
  "blocking_items": [
    {
      "blocking_code": "enum(UNLOCKED_PAYROLL_RUN | PAYMENT_ITEM_UNKNOWN_OUTCOME | PAYMENT_ITEM_UNRECONCILED | COMMISSION_LINK_PENDING, NN)",
      "resource_type": "enum(PAYROLL_RUN | SALARY_PAYMENT_ITEM | COMMISSION_PAYROLL_LINK, NN)",
      "resource_id": "uuid (NN, không chứa tên hay lương cá nhân)",
      "current_status": "string (NN)",
      "remediation_owner_role": "enum(PAYROLL_OPERATOR | PAYROLL_APPROVER | FINANCE_CHECKER, NN)"
    }
  ],
  "checked_at": "string (NN, ISO-8601 UTC)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input (`Ví dụ`):**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "finance_period_id": "09090909-0909-4909-8909-090909096012",
  "ledger_kind": "PAYROLL_DISBURSEMENT",
  "actor_principal_id": "99999999-0009-4009-8009-999999990009",
  "actor_type": "SERVICE_PRINCIPAL",
  "expected_permission_version": 24,
  "include_blocking_refs_limit": 50,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc2201"
}
```

- **Example Output (`Ví dụ` — Có dòng `UNKNOWN_OUTCOME` chặn đóng kỳ `H-T38`):**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "finance_period_id": "09090909-0909-4909-8909-090909096012",
  "ledger_kind": "PAYROLL_DISBURSEMENT",
  "payroll_mode_effective": "INTERNAL",
  "is_ready_to_close": false,
  "unlocked_payroll_runs_count": 0,
  "unknown_outcome_payment_items_count": 1,
  "unreconciled_payment_items_count": 0,
  "pending_commission_links_count": 0,
  "open_payroll_disputes_informational_count": 1,
  "blocking_items": [
    {
      "blocking_code": "PAYMENT_ITEM_UNKNOWN_OUTCOME",
      "resource_type": "SALARY_PAYMENT_ITEM",
      "resource_id": "22222222-0020-4020-8020-222222220088",
      "current_status": "UNKNOWN",
      "remediation_owner_role": "FINANCE_CHECKER"
    }
  ],
  "checked_at": "2026-12-06T03:00:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc2201"
}
```

---

### 2.2. `C22-P02` — `ListAndTransferOpenHrApprovals` (`Command/Query RW`)

- **Mục đích:** Cổng chuẩn để `M14-F06` (`InitiateOffboardingOrTransfer` — Offboarding/Điều chuyển 2 pha) quét và bàn giao toàn bộ hạng mục HR đang mở mà nhân sự rời đi/đổi vai trò giữ vai trò người duyệt (`approver`) hoặc người phụ trách (`owner`) trên `6` nhóm thực thể `M22`: `Leave_Requests`, `Attendance_Corrections`, `Overtime_Requests`, `Payroll_Disputes`, `Employee_Lifecycles` (checklist) và `Asset_Custodies` khi `case_type IN ('OFFBOARD', 'BRANCH_TRANSFER', 'ROLE_CHANGE')` (`BR-H19`, `H-T11`, `H-T40`, `H-T42`, `CX-U21`).
- **Quy tắc Khóa cứng:**
  1. Hỗ trợ `3` thao tác rõ ràng: `LIST_OPEN_ITEMS` (`RO`), `PHASE_1_CUSTODIAN_LOCK` (`RW` — gắn người giám hộ tạm thời `custodian_principal_id` thuộc quản lý tuyến trên/HR queue có thẩm quyền mà **tuyệt đối không tự động approve** bất kỳ đơn nào `BR-H06`/`H-T11`), và `PHASE_2_CONFIRMED_HANDOVER` (`RW` — chuyển giao chính thức sang `successor_principal_id` đã được `M14` xác minh quyền hợp lệ).
  2. Mọi lệnh chuyển giao kiểm tra quyền hiện hành qua `M14.EvaluateAccessDecision` (`GUARDED_EXECUTION`), chống xung đột bằng `expected_row_version` trên từng item (`item_versions[]`) và yêu cầu `idempotency_key` + `request_hash` chống chạy lặp.
  3. **Bảo vệ Non-Disclosure khi bàn giao:** Người giám hộ tạm thời chỉ nhận dữ liệu trong đúng quyền hạn được `M14` cấp (không tự mở quyền đọc bảng lương nếu là `BRANCH_MANAGER` không có grant Payroll; `Payroll_Disputes` chỉ được bàn giao sang vai trò có quyền `PAYROLL_OPERATOR | PAYROLL_APPROVER`, nếu người nhận thiếu quyền trả `403 FORBIDDEN` và giữ ở hàng đợi `PAYROLL_APPROVER` có owner).
- **Input Schema (Compact Field-Map JSON):**

```json
{
  "tenant_id": "uuid (NN, trusted from M14.BindDbTransactionContext)",
  "workspace_id": "uuid (NN, AGENCY workspace only)",
  "legal_entity_id": "uuid | null (optional filter theo pháp nhân)",
  "offboarding_case_id": "uuid (NN, từ M14-F06)",
  "case_type": "enum(OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE, NN)",
  "operation": "enum(LIST_OPEN_ITEMS | PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER, NN)",
  "source_principal_id": "uuid (NN, nhân sự rời đi hoặc điều chuyển đang làm approver/owner)",
  "target_principal_id": "uuid | null (bắt buộc NN cho PHASE_1_CUSTODIAN_LOCK và PHASE_2_CONFIRMED_HANDOVER)",
  "target_role_scope_verified_by_m14": "boolean (NN, bắt buộc true khi ghi chuyển giao)",
  "item_categories": [
    "enum(LEAVE_REQUEST | ATTENDANCE_CORRECTION | OVERTIME_REQUEST | PAYROLL_DISPUTE | LIFECYCLE_CHECKLIST | ASSET_CUSTODY)"
  ],
  "item_versions": [
    {
      "item_category": "enum(LEAVE_REQUEST | ATTENDANCE_CORRECTION | OVERTIME_REQUEST | PAYROLL_DISPUTE | LIFECYCLE_CHECKLIST | ASSET_CUSTODY, NN)",
      "item_id": "uuid (NN)",
      "expected_row_version": "integer >= 1 (NN)"
    }
  ],
  "reason": "string (NN cho lệnh ghi, 5..500 chars)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN, GUARDED_EXECUTION)",
  "idempotency_key": "string (optional cho LIST_OPEN_ITEMS; NN 1..128 chars cho PHASE_1/PHASE_2)",
  "request_hash": "string (optional cho LIST_OPEN_ITEMS; NN SHA-256 64 chars cho PHASE_1/PHASE_2)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema (Compact Field-Map JSON):**

```json
{
  "offboarding_case_id": "uuid (NN)",
  "operation": "enum(LIST_OPEN_ITEMS | PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER, NN)",
  "source_principal_id": "uuid (NN)",
  "target_principal_id": "uuid | null",
  "total_open_items_found": "integer >= 0 (NN)",
  "transferred_count": "integer >= 0 (NN)",
  "conflict_count": "integer >= 0 (NN)",
  "requires_payroll_specialist_queue_count": "integer >= 0 (NN, số Payroll_Disputes không thể giao cho manager ngoài quyền Payroll)",
  "items": [
    {
      "item_category": "enum(LEAVE_REQUEST | ATTENDANCE_CORRECTION | OVERTIME_REQUEST | PAYROLL_DISPUTE | LIFECYCLE_CHECKLIST | ASSET_CUSTODY, NN)",
      "item_id": "uuid (NN)",
      "current_status": "string (NN)",
      "handover_state": "enum(OPEN_UNASSIGNED | CUSTODIAN_LOCKED | HANDOVER_CONFIRMED | CONFLICT_STALE_VERSION | REJECTED_RECIPIENT_LACKS_SCOPE, NN)",
      "assigned_principal_id": "uuid | null",
      "row_version": "integer >= 1 (NN)",
      "due_at": "string | null (ISO-8601 UTC)",
      "sensitivity_class": "enum(HR_OPERATIONAL | PAYROLL_CONFIDENTIAL, NN)"
    }
  ],
  "processed_at": "string (NN, ISO-8601 UTC)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input (`Ví dụ` — Bàn giao Pha 1 `PHASE_1_CUSTODIAN_LOCK` khi nhân sự nghỉ việc `H-T40`):**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "offboarding_case_id": "14141414-1414-4141-8141-141414140099",
  "case_type": "OFFBOARD",
  "operation": "PHASE_1_CUSTODIAN_LOCK",
  "source_principal_id": "55555555-5555-4555-8555-555555555540",
  "target_principal_id": "55555555-5555-4555-8555-555555555501",
  "target_role_scope_verified_by_m14": true,
  "item_categories": [
    "LEAVE_REQUEST",
    "ATTENDANCE_CORRECTION",
    "OVERTIME_REQUEST",
    "PAYROLL_DISPUTE",
    "LIFECYCLE_CHECKLIST",
    "ASSET_CUSTODY"
  ],
  "item_versions": [
    {
      "item_category": "LEAVE_REQUEST",
      "item_id": "22222222-0006-4006-8006-222222220101",
      "expected_row_version": 2
    },
    {
      "item_category": "ATTENDANCE_CORRECTION",
      "item_id": "22222222-0011-4011-8011-222222220205",
      "expected_row_version": 1
    }
  ],
  "reason": "Offboarding effective 2026-12-15 per M14-F06 case 14140099",
  "actor_principal_id": "99999999-0014-4014-8014-999999990014",
  "actor_type": "SERVICE_PRINCIPAL",
  "expected_permission_version": 31,
  "idempotency_key": "m14-offboard-14140099-phase1-m22",
  "request_hash": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f62202",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc2202"
}
```

- **Example Output (`Ví dụ`):**

```json
{
  "offboarding_case_id": "14141414-1414-4141-8141-141414140099",
  "operation": "PHASE_1_CUSTODIAN_LOCK",
  "source_principal_id": "55555555-5555-4555-8555-555555555540",
  "target_principal_id": "55555555-5555-4555-8555-555555555501",
  "total_open_items_found": 2,
  "transferred_count": 2,
  "conflict_count": 0,
  "requires_payroll_specialist_queue_count": 0,
  "items": [
    {
      "item_category": "LEAVE_REQUEST",
      "item_id": "22222222-0006-4006-8006-222222220101",
      "current_status": "Submitted",
      "handover_state": "CUSTODIAN_LOCKED",
      "assigned_principal_id": "55555555-5555-4555-8555-555555555501",
      "row_version": 3,
      "due_at": "2026-12-10T10:00:00Z",
      "sensitivity_class": "HR_OPERATIONAL"
    },
    {
      "item_category": "ATTENDANCE_CORRECTION",
      "item_id": "22222222-0011-4011-8011-222222220205",
      "current_status": "Submitted",
      "handover_state": "CUSTODIAN_LOCKED",
      "assigned_principal_id": "55555555-5555-4555-8555-555555555501",
      "row_version": 2,
      "due_at": "2026-12-11T10:00:00Z",
      "sensitivity_class": "HR_OPERATIONAL"
    }
  ],
  "processed_at": "2026-12-06T03:05:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc2202"
}
```

---

## 3. Domain Events (`Published` & `Subscribed`)

### 3.1. Event Envelope Chuẩn (`ADR-005` — Qua `M23-F12 Internal_Outbox_Events` `Lane 2`)

Mọi sự kiện phát hành từ `M22` đi qua `M23.Internal_Outbox_Events` (`Lane 2`) với đủ `6` trường envelope bắt buộc (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) cùng trường chống out-of-order (`effective_at`, `aggregate_id`, `aggregate_version`). **Quy tắc Zero-PII Bus:** Payload sự kiện tuyệt đối không chứa lương cá nhân, số tài khoản ngân hàng, CCCD hay lý do sức khỏe (`Master 5.22#L3068`, `BR-H21/23/24`).

```json
{
  "event_id": "uuid (NN, unique per emitted event for consumer dedup)",
  "event_type": "enum(hr.employment.changed.v1 | hr.availability.changed.v1 | hr.attendance.locked.v1 | hr.payroll.locked.v1 | hr.salary.settled.v1 | hr.offboarding.effective.v1 | M22.HrPayrollCostSummaryPublished, NN)",
  "schema_version": "string (NN, 1.0)",
  "tenant_id": "uuid (NN)",
  "occurred_at": "string (NN, ISO-8601 UTC)",
  "correlation_id": "uuid (NN)",
  "effective_at": "string (NN, ISO-8601 UTC, mốc hiệu lực nghiệp vụ chống out-of-order)",
  "aggregate_id": "uuid (NN)",
  "aggregate_version": "integer >= 1 (NN, đơn điệu tăng theo aggregate)",
  "legal_entity_id": "uuid (NN)",
  "payload": {
    "workspace_id": "uuid (NN, AGENCY workspace)",
    "summary_ref_id": "uuid (NN, mã tham chiếu tối thiểu sạch PII/lương)"
  }
}
```

- **Ví dụ Event Payload (`Example` — `hr.availability.changed.v1` sạch lý do nghỉ/lương):**

```json
{
  "event_id": "44444444-2201-4221-8221-444444440001",
  "event_type": "hr.availability.changed.v1",
  "schema_version": "1.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "occurred_at": "2026-12-06T03:10:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc2203",
  "effective_at": "2026-12-08T01:00:00Z",
  "aggregate_id": "22222222-0001-4001-8001-222222220010",
  "aggregate_version": 5,
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "payload": {
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "summary_ref_id": "22222222-0006-4006-8006-222222220105",
    "employee_id": "22222222-0001-4001-8001-222222220010",
    "linked_user_id": "55555555-5555-4555-8555-555555555510",
    "availability_status": "UNAVAILABLE_LEAVE",
    "interval_start_utc": "2026-12-08T01:00:00Z",
    "interval_end_utc": "2026-12-08T10:00:00Z",
    "deducted_working_hours": "8.00",
    "backup_user_id": "55555555-5555-4555-8555-555555555511"
  }
}
```

### 3.2. Danh sách Published Events (`7` Sự kiện qua `M23-F12 Lane 2`)

> **Bảo toàn tên chuẩn Master `5.22#L3068`:** Giữ nguyên văn `6` sự kiện `hr.*.v1` để tương thích ngược `100%` với `C14` và `C10`, đồng thời bổ sung `1` sự kiện tổng hợp BI `M22.HrPayrollCostSummaryPublished` cho `M18-F08` (`MDQ-03`, `DEC-20261206-STEP21-CLARIFY-GATE`).

| Event Name | Trigger | Outbox Lane (`ADR-005`) | Payload Trọng yếu *(Sạch PII/Lương cá nhân)* | Consumers Bắt buộc |
|---|---|---|---|---|
| `hr.employment.changed.v1` | Kích hoạt/điều chuyển `Employments` hoặc `Employee_Assignments` (`M22-F01/02`, `UC-H01/02`) | `M23-F12 (Lane 2)` | `employee_id`, `employment_id`, `linked_user_id?`, `legal_entity_id`, `branch_id`, `department_id`, `manager_employee_id?`, `assignment_type`, `employment_status`, `effective_at`, `aggregate_version` *(không chứa lương, không kích hoạt mở quyền tự động)* | `M14` *(cập nhật org hiển thị, cấm tự mở quyền `INV-02`/`H-T04`, thứ tự `(effective_at, aggregate_version)`)*, `M24` *(làm mới read projection danh bạ/org)* |
| `hr.availability.changed.v1` | Duyệt/hủy `Leave_Requests` (`M22-F06`) hoặc đổi `Shift_Assignments` hiệu lực (`M22-F07/09`) | `M23-F12 (Lane 2)` | `employee_id`, `linked_user_id?`, `availability_status` (`AVAILABLE \| UNAVAILABLE_LEAVE \| SHIFT_UPDATED`), `interval_start_utc`, `interval_end_utc`, `deducted_working_hours`, `backup_user_id?`, `effective_at`, `aggregate_version` *(tuyệt đối sạch lý do nghỉ/sức khỏe/lương `BR-H21`)* | `M14` *(cập nhật `gross_available_hours_after_hr_leave` tại `M14-F07`, chống trừ kép `M16-F07`/`M13` theo `ADR-009`)*, `M24` *(cập nhật availability cache gắn `permission_version`)* |
| `hr.attendance.locked.v1` | Khóa kỳ chấm công `Attendance_Periods = Locked` hoặc ghi nhận điều chỉnh hậu khóa (`M22-F13`, `UC-H08`) | `M23-F12 (Lane 2)` | `attendance_period_id`, `legal_entity_id`, `branch_id?`, `department_cohort_id`, `cohort_headcount`, `k_anonymity_mask_status` (`UNMASKED_AUTHORIZED \| MASKED_SMALL_COHORT_HR_PRIVACY`), `expected_work_units`, `approved_work_units`, `approved_overtime_units`, `missing_exception_count`, `input_hash_sha256`, `period_version`, `as_of` *(cấm lương, che cohort `< 5` người)* | `M18` *(chỉ tổng hợp ngày công/độ phủ theo `k-anonymity >= 5`, không lộ lương)*, `M24` *(cập nhật Read Model trạng thái khóa công)* |
| `hr.payroll.locked.v1` | Khóa kỳ lương `Payroll_Runs = Locked` (`M22-F17`, `UC-H10`) | `M23-F12 (Lane 2)` | `payroll_run_id`, `payroll_period_code`, `run_type` (`REGULAR \| ADJUSTMENT`), `run_version`, `legal_entity_id`, `approval_snapshot_hash`, `locked_commission_link_ids[]`, `locked_at` *(tuyệt đối không broadcast lương từng cá nhân vào bus chung)* | `M10` *(bật `m22_payroll_run_locked = true` bảo vệ Hybrid Split `C10`, `GM3-03`)*, `M24` *(cập nhật trạng thái run đã khóa)* |
| `hr.salary.settled.v1` | Đối soát dòng chi lương đạt `Settled` hoặc `PartiallySettled` trên `Salary_Payment_Items` (`M22-F20`, `UC-H13`) | `M23-F12 (Lane 2)` | `salary_payment_batch_id`, `salary_payment_item_id`, `payroll_run_id`, `legal_entity_id`, `settlement_status` (`PARTIALLY_SETTLED \| SETTLED`), `settled_commission_links[]` (`commission_entry_id`, `reservation_ref`, `settled_commission_amount`, `currency_code`, `bank_reference_hash`), `settled_at` *(chỉ chứa tham chiếu đối soát hoa hồng `M22_PAYROLL_ROUTE`, cấm lộ tổng lương cá nhân)* | `M10` *(đồng bộ `SETTLE_PAYOUT` cho `M22_PAYROLL_ROUTE` qua `C10-P04`, `H-T33`, `H-T38`)*, `M24` *(bắn thông báo sạch tiền cho owner đối soát)* |
| `hr.offboarding.effective.v1` | HR xác nhận `Employee_Lifecycles (OFFBOARD)` chạm mốc `effective_at` (`M22-F22`, `UC-H14`) | `M23-F12 (Lane 2)` | `employee_id`, `employment_id`, `linked_user_id?`, `lifecycle_action_id`, `legal_entity_id`, `effective_at`, `handover_checklist_ref`, `preserve_historical_commission_entitlement` (`true`), `aggregate_version` | `M14` *(kích hoạt `M14-F06` thu hồi phiên/quyền + bàn giao 13 nhóm `H-T40`)*, `M10` *(bảo toàn quyền hưởng lịch sử `OC18`/`H-T34`, chuyển `DEBIT` vượt trần sang `FINANCE_CLAWBACK_SETTLEMENT_REVIEW` & cấm trừ lương cơ bản `BLLĐ 2019`)*, `M24` *(vô hiệu hóa cache & kiểm lọc thông báo)* |
| `M22.HrPayrollCostSummaryPublished` | Xuất bản tổng hợp quỹ lương kỳ đã `Locked` từ `M22-F25` (`SL11 HR-C`) | `M23-F12 (Lane 2)` | `summary_snapshot_id`, `payroll_run_id`, `legal_entity_id`, `finance_period_id`, `cohort_grain` (`LEGAL_ENTITY \| BRANCH \| DEPARTMENT`), `cohort_id`, `cohort_headcount`, `hr_privacy_mask_status` (`UNMASKED_AUTHORIZED \| MASKED_SMALL_COHORT_HR_PRIVACY` khi `< 5`), `currency_code`, `total_gross_amount?`, `total_employer_cost_amount?`, `total_payroll_commission_amount?`, `total_net_payable_amount?`, `total_settled_amount?`, `coverage_status`, `as_of`, `policy_version_id` *(null toàn bộ số tiền khi `< 5` người; tuyệt đối cấm payload lương từng cá nhân)* | `M18` *(nguồn quỹ lương tổng hợp `M22-F25` cho P&L Lớp 3 `M18-F08` loại trừ `M17 LABOR_TIME` `MDQ-03` & tuân thủ `k-anonymity >= 5` `BR-H21`/`H-T44`, `[OPEN-GAP: GAP-M18-02]`)* |

### 3.3. Danh sách Subscribed Events (`21` Sự kiện Khớp Chính xác 1:1 với Contract Nguồn)

| Nguồn & Event | Idempotency Key | Hành vi Tiêu thụ Bắt buộc tại `M22` | Lỗi / DLQ |
|---|---|---|---|
| `M09.FinancePeriodClosed` | `event_id` + `(finance_period_id, ledger_kind)` | Khi `ledger_kind == 'PAYROLL_DISBURSEMENT'`: đóng băng kỳ chi lương tương ứng tại `M22-F20`, chặn mọi phát sinh `Salary_Payment_Batches` mới vào kỳ đóng (sửa muộn tạo adjustment kỳ mở `BR-H15`, `H-T32`). | `M23-F12 DLQ` |
| `M10.CommissionStatusTransitioned` | `event_id` | Cập nhật trạng thái đối chiếu hiển thị cho `Commission_Payroll_Links` (chỉ cho phép claim khi `to_status == 'Payable'` và `ENABLE_M10_M22_PAYROLL_ROUTE = ON`, `[OPEN-GAP: GAP-M10-04]`). | `M23-F12 DLQ` |
| `M10.CommissionPayoutReservedOrReleased` | `event_id` + `reservation_id` | Đồng bộ trạng thái giữ chỗ `M22_PAYROLL_ROUTE` trên `Commission_Payroll_Links`; nếu `M10_DIRECT_FINANCE` đã giữ chỗ trước thì đánh dấu không khả dụng cho Payroll chống chi kép (`H-T33`, `BR-H16`). | `M23-F12 DLQ` |
| `M10.CommissionPayoutSettled` | `event_id` + `settlement_event_id` | Đánh dấu đối soát đã chi hoàn tất nếu khoản hoa hồng được chi từ tuyến `M10_DIRECT_FINANCE` (ngăn chặn vĩnh viễn việc đưa vào `Payroll_Lines`). | `M23-F12 DLQ` |
| `M10.CommissionAdjustmentPosted` | `event_id` + `adjustment_id` | Ghi nhận thông tin đối soát cho `M22-F18` (`CREDIT` bổ sung vào kỳ mở nếu được claim qua `M22_PAYROLL_ROUTE`; `DEBIT` chỉ hiển thị tham chiếu đối soát quỹ hoa hồng, **nghiêm cấm tự tạo khoản khấu trừ lương cơ bản** theo BLLĐ 2019 `MDQ-16`, `H-T34`). | `M23-F12 DLQ` |
| `M14.UserOffboardingLocked` | `event_id` + `offboarding_case_id` | Đồng bộ trạng thái khóa truy cập `linked_user_id` trên `Employees`, chặn nhân sự đã khóa duyệt đơn mới trong `M22` và kích hoạt kiểm tra checklist bàn giao (`M22-F22`, `H-T40`). | `M23-F12 DLQ` |
| `M14.WorkHandoverAssigned` | `event_id` + `(offboarding_case_id, item_id)` | Ghi nhận vết bàn giao đã được `M14-F06` điều phối sang người nhận/giám hộ trên `Employee_Lifecycles` checklist (`M22-F22`, `H-T40`). | `M23-F12 DLQ` |
| `M14.PermissionVersionBumped` | `event_id` + `(principal_id, permission_version)` | Vô hiệu hóa tức thì cache phiên quyền ESS/HR/Payroll của `principal_id` trên mọi màn hình `/app/hrm` và kiểm tra lại quyền trước khi chạy job chờ (`ADR-003`, `H-T04`, `H-T40`, `H-T47`). | `M23-F12 DLQ` |
| `M16.TaskCompleted` | `event_id` + `task_id` | Cập nhật tiến độ hoàn thành đầu mục checklist Onboarding/Offboarding (`M22-F21/F22`); **cấm tuyệt đối (`INV-05`, `H-T39`, `BR-H20`)** tự động nâng lương, tự kích hoạt hợp đồng, tự mở quyền hay tự sinh thưởng/phạt lương khi Task `Done`. | `M23-F12 DLQ` |
| `M19.InboundEventPersisted` | `event_id` + `inbound_event_id` | Tiêu thụ `provider = BIOMETRIC_DEVICE` (`event_type = ATTENDANCE_PUNCH` $\rightarrow$ append `Attendance_Raw_Events` hoặc quarantine nếu unmapped/clock skew `H-T17/18`) và `provider = PAYROLL_BANK` (`event_type = PAYROLL_BATCH_STATUS` $\rightarrow$ đối soát `Salary_Payment_Items` theo `provider_ref` `H-T37/38`). | `M19 Quarantine / M23-F12 DLQ` |
| `M19.OutboundDispatchResulted` | `event_id` + `outbound_intent_id` | Cập nhật kết quả gửi lệnh chi ngân hàng `PAYROLL_DISBURSEMENT` (`source_domain_ref = m22_payout`, truyền `domain_send_guard: {salary_payment_batch_id, salary_payment_item_id}` qua `C19-P02`; hủy pre-socket qua `C19-P07 CancelStaleDomainOutboundIntents` với `invalidation_reason = 'PAYROLL_BATCH_CANCELLED_PRE_SOCKET'`); nếu `status == 'UNKNOWN_OUTCOME'` khóa cứng `Salary_Payment_Items = UNKNOWN` (ghi dòng append-only kế tiếp `transition_seq + 1` trỏ `supersedes_id`) và cấm retry mù (`INV-26`, `H-T38`, `[OPEN-GAP: GAP-M19-06]`). | `M23-F12 DLQ` |
| `M19.ConnectionHealthChanged` | `event_id` + `(connection_id, new_status)` | Hiển thị trạng thái `DEGRADED / REAUTHORIZATION_REQUIRED / DISCONNECTED` trên bảng điều khiển thiết bị chấm công (`M22-F10`) & cổng ngân hàng (`M22-F28`), chuyển sang nhập công/xuất file chi thủ công mà không gián đoạn lõi HR (`H-NFR06`). | `M23-F12 DLQ` |
| `M19.SyncCoverageGapReported` | `event_id` + `(connection_id, gap_window_key)` | Ghi nhận cảnh báo thiếu log chấm công trên `Attendance_Periods` (mở exception chặn khóa công nếu chưa xử lý hoặc chưa có duyệt ngoại lệ `M22-F10/13`, `H-T18`, `H-T23`). | `M23-F12 DLQ` |
| `M20.SubjectErasureExecuted` | `event_id` + `deletion_ledger_id` | Chạy worker `privacy_erasure_system_role` trên `Lane 3` theo `erased_subject_refs[]` (`ADR-007`): kiểm `cardinality(active_legal_hold_ids) = 0` và nghĩa vụ lưu trữ `HRM_RECORD` (`[OPEN-GAP: GAP-M20-02]`); nếu bị hold/retention ghi `pending_erasure_ledger_ids[]`; nếu đủ điều kiện thực thi scrub đa chủ thể `SELECT ... FOR UPDATE` (`INV-27`) trên `6` bảng `Nhóm A Content-Immutable` (giữ `content_sha256` gốc, tính `redacted_content_sha256`, nối `redacted_deletion_ledger_ids[]`) và ẩn danh PII không khóa sổ trên `Employees`/`Employee_Bank_Accounts`, tuyệt đối không sửa/xóa sổ cái lương đã khóa (`H-T47`). | `M23-F12 DLQ (Privacy Owner)` |
| `M20.LegalHoldChanged` | `event_id` + `legal_hold_id` | Đồng bộ mảng `active_legal_hold_ids uuid[]` theo `target_scope_type IN ('EMPLOYEE', 'EMPLOYMENT_CONTRACT', 'PAYROLL')` (khớp `C20#L342`: `EMPLOYEE` $\rightarrow$ `Employees`, `Employee_Documents`, `HR_Decisions`; `EMPLOYMENT_CONTRACT` $\rightarrow$ `Employment_Contracts`, `Contract_Amendments`; `PAYROLL` $\rightarrow$ `Payslips`, `Payroll_Disputes`); khi hold về `0` kích hoạt quét xóa bù `pending_erasure_ledger_ids[]` trên `Lane 3` (`ADR-004/007`, `H-T47`). | `M23-F12 DLQ` |
| `M20.DataIncidentEscalated` | `event_id` + `incident_id` | Nếu sự cố dữ liệu chạm phạm vi `M22`/HRM: gọi ngay **`C19-P07 CancelStaleDomainOutboundIntents (caller_module = 'M22', salary_payment_batch_id, invalidation_reason = 'PAYROLL_BATCH_CANCELLED_PRE_SOCKET')`** để hủy nguyên tử mọi intent chi lương `m22_payout` đang chờ phát mạng (`http_attempted_at IS NULL`), đồng thời giữ nguyên mọi `in_flight_uninterruptible_intent_ids[]` (`http_attempted_at IS NOT NULL`) ở trạng thái `UNKNOWN` chờ đối soát sao kê, khóa tạm mọi lệnh xuất file mới, gắn cờ cảnh báo cho `HR Admin / Privacy Owner` và yêu cầu rà soát lại trước khi mở tiếp (`M22-F20/27/28`, `INV-26`). | `M23-F12 DLQ` |
| `M23.FeatureFlagUpdated` | `event_id` + `(flag_key, state)` | Thực thi `Feature Flag Closure` cho `ENABLE_M22_HR_A_CORE`, `ENABLE_M22_HR_B_SHIFT_OT`, `ENABLE_M22_HR_B_DEVICE_SYNC`, `ENABLE_M22_HR_C_PAYROLL_INTERNAL`, `ENABLE_M22_HR_C_PAYROLL_EXTERNAL`, `ENABLE_M22_HR_C_BANK_API_PAYOUT`, `ENABLE_M10_M22_PAYROLL_ROUTE` ở cả tầng API, worker và UI (`OFF -> 422 CAPABILITY_DISABLED`). | `M23-F12 DLQ` |
| `M23.ApprovalDecisionRecorded` | `event_id` + `approval_decision_id` | Tiếp nhận quyết định duyệt kép (`Maker != Checker` tại `TEAM`) từ `M23-F04` cho ngoại lệ khóa công (`M22-F13`), duyệt bảng lương (`M22-F17`), mở lại kỳ khóa (`M22-F13/17`), duyệt lô chi lương (`M22-F20`), và duyệt ngoại lệ thay đổi policy (`HR_Policy_Versions`), kiểm khớp `snapshot_hash` trước khi chuyển trạng thái (`H-T23/31/37`). | `M23-F12 DLQ` |
| `M23.AssetScanStatusUpdated` | `event_id` + `(asset_version_id, scan_status)` | Cập nhật trạng thái quét mã độc cho `Employee_Documents`, `Employment_Contracts`, `Contract_Amendments`, `Payslips`, file import Excel (`M22-F03/04/19/26`); nếu `INFECTED \| FAILED` cách ly quarantine, chặn tải/commit (`H-T07`, `H-T45`). | `M23-F12 DLQ` |
| `M23.BreakGlassApproved` | `event_id` + `break_glass_grant_id` | Ghi nhận phiên Break-Glass vào ngữ cảnh giám sát truy cập `M22`: **từ chối tuyệt đối** truy cập dữ liệu lương/hồ sơ mật khi `hr_payroll_explicitly_approved = false` (`ADR-002`, `MDQ-01`, `H-T47`), đồng thời kích hoạt audit đọc/tải chi tiết khi `true`. | `M23-F12 DLQ` |
| `M24.QueueBackpressureStateChanged` | `event_id` + `lane_name` | Khi `Lane 1` báo backpressure (`lane1_oldest_pending_age > 500ms`, `ADR-010`), tự động hạ tốc độ nạp chunk `HR_Import_Batches` và báo cáo nền `M22-F25/26` trên `worker_lane3_pool` về `25%` concurrency mà không làm mất checkpoint hay hỏng lô đang chạy (`H-NFR03/06`). | `M23-F12 DLQ` |

---

## 4. Ma trận Kiểm thử Contract (`C22-CT01..CT10` — `Not Run`)

| Mã Test | Loại (`Positive / Negative / Replay / Race`) | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Status / Evidence |
| :--- | :--- | :--- | :--- | :--- |
| `C22-CT01` | `Positive` | Kỳ `PAYROLL_DISBURSEMENT` có `Payroll_Runs = LOCKED`, mọi `Salary_Payment_Items = SETTLED`, mọi `Commission_Payroll_Links = SETTLED`; `M09` (`C09-P06`) gọi `C22-P01 CheckPayrollPeriodCloseReadiness` (`H-T37`). | `200 OK`, `is_ready_to_close = true`, cả `4` bộ đếm chặn `= 0`, `blocking_items = []`, `0` khóa `FOR UPDATE` được giữ trong DB, không lộ lương/STK cá nhân trong DTO. | `Not Run` |
| `C22-CT02` | `Negative` | Kỳ `PAYROLL_DISBURSEMENT` còn `1` dòng `Salary_Payment_Items = UNKNOWN` (sau timeout bank `M19` `allow_auto_retry = false`); `M09` gọi `C22-P01` và operator thử gửi lệnh chi mới cho cùng dòng (`H-T38`, `INV-26`). | `C22-P01` trả `is_ready_to_close = false`, `unknown_outcome_payment_items_count = 1`, `blocking_code = PAYMENT_ITEM_UNKNOWN_OUTCOME`; lệnh chi mới bị chặn `409 PAYMENT_ITEM_LOCKED_UNKNOWN_OUTCOME` tới khi đối soát reference. | `Not Run` |
| `C22-CT03` | `Negative` | `M06_AI_SERVICE_PRINCIPAL` (`AI_AGENT`) hoặc `PORTAL_CLIENT` (`/portal/*`) gọi `C22-P01`, `C22-P02`, hoặc endpoint `/hr/v1/*`, hoặc `Break-Glass` có `hr_payroll_explicitly_approved = false` truy cập lương (`H-T35`, `H-T47`, `C06-CT02`). | `M06` trả `403 HRM_AI_ACCESS_FORBIDDEN`; `PORTAL_CLIENT` trả `404 RESOURCE_NOT_FOUND_OR_DENIED`; Break-Glass không có cờ tường minh trả `403 FORBIDDEN`; ghi `M23.Audit_Logs`, `0` rò rỉ dữ liệu. | `Not Run` |
| `C22-CT04` | `Positive` | `M14-F06` gọi `C22-P02` (`LIST_OPEN_ITEMS` $\rightarrow$ `PHASE_1_CUSTODIAN_LOCK` $\rightarrow$ `PHASE_2_CONFIRMED_HANDOVER`) khi quản lý có `2` đơn phép/sửa công mở và `1` `Payroll_Disputes` mở nghỉ việc (`H-T11`, `H-T40`). | `2` đơn HR vận hành chuyển `CUSTODIAN_LOCKED` $\rightarrow$ `HANDOVER_CONFIRMED` giữ nguyên trạng thái `Submitted` (không auto-approve); `Payroll_Disputes` từ chối giao cho manager thiếu quyền Payroll (`REJECTED_RECIPIENT_LACKS_SCOPE`) và chuyển hàng đợi `PAYROLL_APPROVER`. | `Not Run` |
| `C22-CT05` | `Race` | Hai yêu cầu `C22-P02 PHASE_1_CUSTODIAN_LOCK` hoặc `Leave_Requests` duyệt/hủy gửi đồng thời với cùng `expected_row_version = 2`, hoặc `M10_DIRECT_FINANCE` & `M22_PAYROLL_ROUTE` đồng thời claim `1` `commission_entry_id` (`H-T11`, `H-T20`, `H-T33`). | Đúng `1` giao dịch thắng (`200 OK`, `row_version = 3` hoặc `1` reservation độc quyền); giao dịch còn lại nhận `409 VERSION_CONFLICT` hoặc `409 PAYOUT_ROUTE_ALREADY_RESERVED`, `0` nhân đôi debit/chi trả. | `Not Run` |
| `C22-CT06` | `Negative` | `M10` phát `M10.CommissionAdjustmentPosted (DEBIT)` cho nhân sự đã nghỉ việc (`hr.offboarding.effective.v1`) hoặc vượt số dư hoa hồng kỳ mở, thử yêu cầu trừ lương cơ bản `M22` (`H-T34`, `MDQ-16`). | `M22` từ chối `422 BASE_SALARY_DEDUCTION_FORBIDDEN` (BLLĐ 2019 Điều `102/127.2`); giữ nguyên quyền hưởng lịch sử đã kiếm được và không tự tạo `Employee_Deductions` trừ lương cơ bản. | `Not Run` |
| `C22-CT07` | `Positive` | Nhân sự đổi bộ phận phát `hr.employment.changed.v1` và nghỉ phép được duyệt phát `hr.availability.changed.v1`; kiểm tra payload bus và hành vi consumer `M14` (`H-T04`, `H-T10`, `ADR-009`). | Payload `hr.employment.changed.v1` & `hr.availability.changed.v1` sạch `100%` lý do nghỉ/sức khỏe/lương; `M14` cập nhật org hiển thị và `gross_available_hours_after_hr_leave` theo `(effective_at, aggregate_version)` mà không tự mở quyền truy cập khách hàng mới/cũ (`H-T04`). | `Not Run` |
| `C22-CT08` | `Negative` | `M22-F25` phát `M22.HrPayrollCostSummaryPublished` và `hr.attendance.locked.v1` cho phòng ban có `3` nhân sự (`< 5` theo `k-anonymity`) để `M18-F08` đọc P&L Lớp 3 (`H-T44`, `[OPEN-GAP: GAP-M18-02]`). | Sự kiện đánh dấu `hr_privacy_mask_status = MASKED_SMALL_COHORT_HR_PRIVACY`, các trường tiền tổng hợp trả `null`, không thể suy ngược lương cá nhân; ở cấp pháp nhân (`>= 5` người) `M18-F08` hợp nhất quỹ lương và loại trừ `M17 LABOR_TIME`. | `Not Run` |
| `C22-CT09` | `Replay` | Replay `100` lần các sự kiện `hr.payroll.locked.v1`, `hr.salary.settled.v1`, `M19.InboundEventPersisted`, `M20.SubjectErasureExecuted`, và gọi lại `C22-P02` với cùng `idempotency_key` (`H-T17`, `H-T48`, `H-NFR02`). | Replay cùng key/event cho đúng `1` hiệu ứng duy nhất (`0` nhân đôi công, phép, bút toán lương, lệnh chi hay lần scrub); gọi lại `C22-P02` cùng `idempotency_key` nhưng khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT`. | `Not Run` |
| `C22-CT10` | `Negative` | Chạy `M20.SubjectErasureExecuted` trên `Employees` đang có `active_legal_hold_ids` khác rỗng (`H-T47`), sau đó gỡ hold qua `M20.LegalHoldChanged`, và kiểm tra `M24-F03` Bulk Action trên `Salary_Payment_Batches` (`INV-25`, `INV-27`). | Khi còn Hold: chặn xóa/scrub, ghi `pending_erasure_ledger_ids[]`; khi gỡ hold về `0`: worker `Lane 3` scrub `6` bảng `Nhóm A Content-Immutable` giữ nguyên `content_sha256` gốc + cập nhật `redacted_content_sha256`; Bulk Action `M24-F03` trên lương trả `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`. | `Not Run` |
