# Public Contract: M10 — Commissions, Entitlements & Exclusive Payout Route (`C10`)

> **Tài liệu này là Public Contract ranh giới giữa `M10` (`Hoa hồng, Quyền hưởng & Tuyến Chi trả`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M10-COMMISSION-PAYOUT-ROUTE-v1.0`
- **Status:** `Reviewed (Conditional)` *(đồng bộ theo `BLK-M10-01..05 = Option A` & `DEC-20261122-WAVE3-GRILL-ME` và ký duyệt đồng loạt tại Phiên 2 `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122` sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`; tham số định lượng `Luồng C v2` `O07, DEP-02, O02, O04, O06` giữ `Fail-Closed` trên `M23.Policy_Versions = DRAFT`; `Documentation-Only`)*
- **Producer:** `M10` ([M10-COMMISSIONS-PAYOUTS.md](../modules/M10-COMMISSIONS-PAYOUTS.md))
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v2; SL05 PG-First Manual UNC Payout Batch [9/10 Active Tables] + Frozen Exclusive Payout Route Interface cho SL11 HR-C M22-F18; Documentation-Only — application_tests: Not Run)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `M10-Stage1-2-20261122 (BLK-M10-01..05 Option A); CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT; CR-20261122-WAVE3-BACKSYNC-CLOSING; ADR-002..005; ADR-009; INV-01..28; DEC-20261118-WAVE1-2-GRILL-ME; DEC-20261122-WAVE3-GRILL-ME; OWNER-SIGNOFF-WAVE3-REVIEWED-20261122; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261122-M12-GRILL-ME; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Approved_At:** `2026-11-22`
- **Consumers:** `M09` (`Reviewed (Conditional)` — `C09-P06 CLOSE_PERIOD (COMMISSION)` gọi `C10-P06`), `M08` (`Reviewed (Conditional)` — subscribe `M10.PolicySnapshotAndPoolLocked`), `M17` (`Reviewed (Conditional)` — phát `M17.ActualCostRecordedOrReversed` vào `C10 §3.3`), `M02`, `M07` (`Reviewed (Conditional)`), `M14`, `M16`, `M19`, `M20`, `M23`, `M24`; **`M12` (`Draft — Surface Frozen` — [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` — phát `M12.QualityGateEvidenceEvaluated` tới `C10-P03` giữ `NO_SURVEY_RESPONSE -> PendingEvidence` `CEO-U16`/`RV18`, nhánh `QUALITY_BONUS` giữ `OFF` ở `SL05`)**; **`M05` (`Draft — Surface Frozen` — [C05](M05-REFERRAL-LOYALTY-EVENTS.md) 2-Way Synced Wave 5 qua `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT` & `CR-20261205-WAVE5-CLOSING-ALIGNMENT` — khóa `REFERRAL` pool nội bộ & gọi `RESERVE_EXTERNAL_REFERRAL_CAP` truyền `external_referral_pool_reserved_ratio` hoặc `external_referral_fixed_cap_amount` + `currency_code` kiểm trần hai chiều `U23-R`)**; **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5 cho P&L `M18-F08` tách `Preview / Earned / Payable / Paid`)**; `M22` *(`M22-F18/20/22` `SL11 HR-C` Payroll Route — Pending Consumer Verification at Wave 6)*
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL05 PG-First MVP Thin-Slice (9/10 Active Tables, Commission_Disputes deferred to SL05b)` + `SL11 HR-C Payroll Route Interface (Frozen)`

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai quản trị toàn bộ vòng đời quyền hưởng & chi trả hoa hồng bán hàng (`M10-F01..07`): đóng băng `Policy_Snapshots` duy nhất cho cả `M02.Deals` & `M08.Contracts` (cấm tạo bảng song song `CommissionPolicies` `DB01`/`FA01`), khóa danh sách người hưởng & tỷ trọng theo từng pool độc lập (`Commission_Pools`, `Commission_Pool_Shares` ép `SUM(share_ratio) = 1.000000` `E02`, chống double-dip với `M05` `U23-R`, bảo toàn quyền hưởng lịch sử khi đổi owner/nghỉ việc `M10-AC03`/`OC18`/`INT15`), tính tạm tính `Preview <= 60s` đọc trực tiếp **`6` trường phẳng** từ `M09.AllocationCommittedOrReversed` (`service_net`, `production_net`, `media_net`, `tax_component`, `other_component`, `eligible_service_net`; loại bỏ `MEDIA_PASS_THROUGH`, `VAT`, `Obligation_Adjustments`, `InvoiceAllocationLinked`, `CUTOVER` `M10-AC01`/`U10`/`CEO-U11/12/14`, giữ `PendingPolicy Fail-Closed` khi `O07` ở `DRAFT`), tiêu thụ `M17.ActualCostRecordedOrReversed` (`cost_category = 'PRODUCTION'`, tự ánh xạ `accounting_date` vào kỳ `COMMISSION` đang `OPEN` `RV18`/`CMO-U17`), xét `Earned` tách `BASE_COMMISSION` khỏi `QUALITY_BONUS_COMPONENT` / `HOLDBACK` (cấm mặc định `quality_factor = 1.0` hay tự đạt sau 14 ngày `CEO-U16`/`RV18`), duyệt `Payable` qua `M23-F04` (hỗ trợ duyệt theo lô kỳ ở `SL05`) mà cấm sửa số tiền gốc, thực thi **tuyến chi trả duy nhất (`M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE`)** qua `Commission_Payout_Reservations` (ánh xạ chuẩn `POST /commission-links/reserve; /release; /settle` `CONTRACT-L3063`, `H-T33`, `SL05 PG-First P0` lô UNC thủ công qua `Payout_Batches`, khóa vĩnh viễn khi `UNKNOWN_OUTCOME` theo `H-T38 + BR-H16`), hạch toán đảo/thu hồi với **Hybrid Split bảo vệ `locked_inflight_reserved` (`INV-26`)** cùng điều chỉnh hậu `Paid`, nhân sự đã nghỉ (`H-T34`) và kỳ đóng qua `Commission_Adjustments (DEBIT)` ở kỳ `OPEN` kế tiếp (chống đảo trùng 2 lần từ `C09`, cấm tự trừ lương cơ bản `M22` theo BLLĐ 2019 Điều `102/127.2` `E03`), quản lý `Commission_Disputes` trong ứng dụng (`E06`, hoãn tự động sang `SL05b` theo `GM3-07`), và phối hợp kiểm tra sẵn sàng đóng kỳ `M09.Finance_Periods (ledger_kind = 'COMMISSION')` không giữ DB lock (`DB03`/`FA02–03`). |
| **2. Actor/scope** | Con người nội bộ (`FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `CEO_OWNER`, `SALES_MANAGER`, `AGENCY_SALES`, `ACCOUNT_MANAGER`, `HR_PAYROLL_OPERATOR`) gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) kèm `branch_id`, `legal_entity_id`, `business_line_id`. **BOPLA & Non-Disclosure cực chặt (`Master L904`, `CEO-U17`):** `AGENCY_SALES` / người hưởng **chỉ** được xem bảng kê hoa hồng của chính mình (`beneficiary_user_id == principal_id`) và mở `Commission_Disputes` trên dòng của mình, tuyệt đối không thấy hoa hồng/tỷ trọng của đồng nghiệp và bị chặn `403 AUTH_SELF_APPROVAL_BLOCKED` khi tự duyệt ngoại lệ của mình ở chế độ `TEAM`; `PORTAL_CLIENT` bị **chặn cứng `403/404 RESOURCE_NOT_FOUND_OR_DENIED`** trên `100%` tài nguyên `M10` (`CEO-U17`); `FINANCE_ACCOUNTING` / `FINANCE_APPROVER` thao tác đúng `legal_entity_id` được cấp (`CEO-U10`); `M22-F18` / `M09-F07` / `M14-F06` gọi bằng `SERVICE_PRINCIPAL`. |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`) và kiểm `expected_permission_version` (rollback `client_version > db_version -> 401`). (2) **Chốt chặn `O07 PendingPolicy Fail-Closed` (`[OPEN-GAP: GAP-M10-01]`):** khi `M23.Policy_Versions` cho mã chính sách hoa hồng ở trạng thái `DRAFT`, `M10` vẫn lưu đầy đủ vết phân bổ từ `M09` ở trạng thái `PendingPolicy` nhưng chặn hoàn toàn chuyển `Preview -> Earned -> Approved -> Payable -> Paid` (`422 POLICY_SNAPSHOT_PENDING`). (3) **Số học tài chính trước cast (`DB04`, `FA06`):** số tiền là decimal string hữu hạn (`numeric(18,2)` / tỷ lệ `numeric(10,6)`), chặn `NaN/±Infinity`/số âm/lẻ `VND` (`amount % 1 != 0`), kiểm `CURRENCY_ALLOWLIST` (`ACTIVE`). (4) Mọi chứng từ đính kèm (`unc_asset_version_id`, `dispute_evidence_asset_version_id`, `adjustment_evidence_asset_version_id`) bắt buộc đạt `M23.Asset_Versions.scan_status = 'CLEAN'`. (5) Khóa kỳ chung `M09.Finance_Periods (ledger_kind = 'COMMISSION', status = 'OPEN')` qua **`C09-P08 AcquireOpenFinancePeriodFence (ledger_kind = 'COMMISSION', SELECT ... FOR KEY SHARE)`** trước mọi lệnh ghi sổ `M10` (kỳ đóng trả `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`). (6) Tại `SL05 PG-First` (`GM3-07`, `10 -> 9` bảng active, giữ `Payout_Batches` UNC `P0`), hoãn `Commission_Disputes` tự động sang `SL05b` và khóa tắt cứng `ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF`, `ENABLE_M10_M22_PAYROLL_ROUTE = OFF`, nhánh `QUALITY_BONUS` (`M12` Wave 4) & `REFERRAL` (`M05` Wave 5) (`422 CAPABILITY_DISABLED_P1_OFF`). |
| **4. Input** | Typed JSON Commands/Queries (`C10-P01..P07`) mang đủ scope (`tenant_id`, `workspace_id`, `legal_entity_id`), số tiền/tỷ lệ dạng decimal string hữu hạn, `currency_code`, `idempotency_key`, `expected_row_version`, `expected_permission_version`, `correlation_id`. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`, không chứa object rỗng hay mảng rỗng trong schema. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, áp **BOPLA Masking**: ẩn `pool_other_beneficiaries`, `company_gross_margin_details` (trừ trường diễn giải công thức đã cấp cho bản thân người hưởng), `finance_internal_notes`, `approver_internal_notes` đối với `AGENCY_SALES`; trả rõ `entry_status` (chiếu từ `Commission_Status_Events`), `component_kind` (`BASE_COMMISSION \| QUALITY_BONUS_COMPONENT \| HOLDBACK`), `pending_reason_code`, `payout_hold_flags[]`, `payout_route` (`UNASSIGNED \| M10_DIRECT_FINANCE \| M22_PAYROLL_ROUTE`), `settled_amount`, `active_reserved_amount`, `remaining_payable_amount`, và `active_legal_hold_ids[]`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN` (BOPLA / Sales xem hoa hồng người khác), `403 AUTH_SELF_APPROVAL_BLOCKED` (`Maker == Checker` tại `TEAM` hoặc beneficiary tự duyệt ngoại lệ), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`PORTAL_CLIENT` hoặc ngoài workspace `CEO-U17`/`U17`), `409 VERSION_CONFLICT`, `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `409 PAYOUT_ROUTE_ALREADY_RESERVED` (đua tuyến chi trả `M10` Direct vs `M22-F18` Payroll `H-T33`), `409 PAYOUT_RESERVATION_LOCKED_UNKNOWN_OUTCOME` (`H-T38 + BR-H16`, `INV-26`), `409 INSUFFICIENT_PAYABLE_BALANCE` (`settled + active_reserved > payable_net`), `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT` (`FA02`, `U12`, `GM3-04`), `409 ENTRY_UNDER_HOLD_OR_DISPUTE` (`PAYOUT_HOLD_REFUND_PENDING` hoặc dispute đang mở), `422 POLICY_SNAPSHOT_PENDING` (`O07` `DRAFT`), `422 POOL_SHARE_SUM_INVALID` (`SUM(share_ratio) != 1.000000`), `422 CURRENCY_OR_QUANTUM_REJECTED` (`DB04`, `FA06`), `422 IMMUTABLE_ENTRY_AMOUNT` (thử sửa `Commission_Entries.amount` khi duyệt `M10-F05`), `422 REVERSAL_EXCEEDS_EFFECTIVE_AMOUNT` (`M10-AC04`), `422 EVIDENCE_OR_COST_BASIS_PENDING` (`CEO-U16`, `RV18`), `422 APPROVAL_REQUIRED_M23_F04`, `422 ASSET_NOT_CLEAN`, `422 CAPABILITY_DISABLED_P1_OFF` (`BANK_P1` / `M22_PAYROLL_ROUTE` đang `OFF`), `422 BASE_SALARY_DEDUCTION_FORBIDDEN` (`E03` BLLĐ Điều `102/127.2`), `422 CUTOVER_DRY_RUN_BALANCE_MISMATCH`. |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `Master 5.14`, `DB03`, `FA02`, `GM3-04`): **`M09.Finance_Periods (ledger_kind = 'COMMISSION', SELECT ... FOR KEY SHARE qua C09-P08 AcquireOpenFinancePeriodFence)` $\rightarrow$ `Policy_Snapshots / Commission_Pools (UUID ASC)` $\rightarrow$ `Commission_Entries (UUID ASC)` $\rightarrow$ `Payout_Batches (UUID ASC)` $\rightarrow$ `Commission_Payout_Reservations (UUID ASC)` $\rightarrow$ `Commission_Disputes (UUID ASC)`**. Khóa `FOR KEY SHARE` cho phép nhiều giao dịch `M10` đồng thời không tự chặn nhau nhưng xung đột trực tiếp với `C09-P06 CLOSE_PERIOD (SELECT ... FOR UPDATE)` chống deadlock tuyệt đối (`FA02`). `C10-P06 QueryCommissionPeriodCloseReadiness` chỉ đọc cục bộ DB cực nhanh, **tuyệt đối không chờ I/O ngoài hay giữ lock chờ consumer (`FA03`)**. Đua giữ chỗ chi trả giữa `M10_DIRECT_FINANCE` và `M22_PAYROLL_ROUTE` khóa nguyên tử trên `Commission_Entries` + `Commission_Payout_Reservations` (`H-T33`, `BR-H16`). Chi trả `P1` ngân hàng (`ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF`) qua `C19` ngoài DB lock với `allow_auto_retry = false`, `lease_token` fencing CAS + Reaper 8 nhánh (`INV-26`); `UNKNOWN_OUTCOME` khóa vĩnh viễn reservation (`ttl_auto_release_forbidden = true`, `H-T38 + BR-H16`). `M20.SubjectErasureExecuted` trên `Lane 3` áp `INV-27` `SELECT ... FOR UPDATE`. |
| **8. Idempotency** | Mọi Write Port (`C10-P02..P05`, `C10-P07`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa; cùng key khác payload trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT`). Khóa nghiệp vụ tầng DB: `UNIQUE (tenant_id, workspace_id, entry_key)` trên `Commission_Entries` bảo đảm replay `M09.AllocationCommittedOrReversed` `100` lần chỉ tạo đúng `1` bút toán (`M10-AC02`, `U11`; dòng trace `amount = 0` khi `PendingPolicy`/`PendingCostBasis` dùng hậu tố `:trace:PENDING_POLICY` / `:trace:PENDING_COST_BASIS` và chuyển `Cancelled` khi chèn dòng `BASE` chính thức); `UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, source_reversal_allocation_id, reverses_entry_id) WHERE entry_type = 'REVERSE'` chống đảo trùng; `UNIQUE (tenant_id, workspace_id, commission_entry_id, route_type, reservation_ref)` kèm partial unique index `UNIQUE (tenant_id, workspace_id, commission_entry_id) WHERE status IN ('RESERVED', 'DISPATCHED_PENDING_P1', 'UNKNOWN_OUTCOME')` và guard giao dịch dưới khóa `FOR UPDATE` khóa độc quyền `1` `route_type` duy nhất trọn đời entry trên `Commission_Payout_Reservations` (`CONTRACT-L3063`, `H-T33`); `UNIQUE (tenant_id, workspace_id, idempotency_key)` lưu trọn đời trên `Commission_Adjustments` & `Payout_Settlement_Events`. |
| **9. Transaction** | Mọi lệnh đột biến ghi đồng thời bản ghi `Nhóm A` + dòng sổ cái bất biến `Nhóm C` (`Commission_Entries`, `Commission_Status_Events`, `Commission_Adjustments`, `Payout_Settlement_Events`) + sự kiện nội bộ vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Giao tiếp ra ngoài `P1` (`C19.EnqueueOutboundIntent` với `allow_auto_retry = false`, `risk_class = 'PAYMENT_EXECUTION'`) chỉ chạy **ngoài DB lock** sau commit (`INV-26`). |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed Conditional`). Trường giao diện của `M07`, `M08`, `M09` và `M17` (`Reviewed (Conditional)`) đã bắt tay đồng bộ 2 chiều theo `DEC-20261122-WAVE3-GRILL-ME`, `M12` (`C12` Wave 4) đã bắt tay đồng bộ 2 chiều qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` (`DEC-20261122-M12-GRILL-ME`), **`M05` (`C05` Wave 5 — `Draft — Surface Frozen`)** đã đồng bộ 2 chiều qua `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT` và **`M18` (`C18` Wave 5 — `Draft — Surface Frozen`)** đã đồng bộ 2 chiều qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`; trường giao diện của `M22-F18/20/22` (`Wave 6`) được neo bằng typed schema ổn định ở nhãn **`Pending Consumer Verification`**. Mở rộng về sau theo nguyên tắc additive-only qua `OpenSpec CR-*`; không đổi nghĩa trường `route_type`, `reservation_ref`, `entry_key`, `component_kind`. |
| **11. Audit/privacy** | `4` bảng `Nhóm C Append-Only` (`Commission_Entries`, `Commission_Status_Events`, `Commission_Adjustments`, `Payout_Settlement_Events`) áp **`Redact-Before-Insert`** (chỉ lưu UUID, mã số, số tiền/tỷ lệ, không lưu PII tự do; tước `UPDATE/DELETE` đối với mọi role kể cả `privacy_erasure_system_role`). `2` bảng `Nhóm A` có ghi chú tự do có thể lọt PII (`Commission_Disputes.description / resolution_notes`, `Payout_Batches.notes`) mang `subject_hmac_sha256` & `hmac_key_version`, chạy **`Lane 3 SELECT ... FOR UPDATE`** bởi `privacy_erasure_system_role` (`redacted_deletion_ledger_ids uuid[]`, `pending_erasure_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc & cập nhật `redacted_content_sha256`, `INV-27`), **bảo toàn `100%` số tiền, chứng từ quyết toán thuế TNCN/lao động và quyền hưởng lịch sử khi còn nghĩa vụ lưu giữ (`CONTRACT_ACCOUNTING` / `HRM_RECORD`) hoặc `active_legal_hold_ids[]`**. `M10` không lưu số tài khoản ngân hàng cá nhân của nhân viên (thuộc `M22.Employee_Bank_Accounts`). |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `16` ca (`C10-T01..C10-T12`, tách nhánh `A/B` cho `C10-T04`, `C10-T06`, `C10-T08`, `C10-T10` theo `INV-28`) tại Mục `4` toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`, `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C10-P01` .. `C10-P07`)

| Port ID | Tên Port | Loại | Caller chính | Mục tiêu |
| :--- | :--- | :--- | :--- | :--- |
| `C10-P01` | `QueryAuthorizedCommissionStatement` | Query (`RO`) | `AGENCY_SALES`, `ACCOUNT_MANAGER`, `SALES_MANAGER`, `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `CEO_OWNER`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M22`, `M24` | Đọc bảng kê hoa hồng cá nhân/tổng hợp kèm công thức `Policy_Snapshot`, phần loại trừ `Media/VAT` từ `6` trường phẳng `C09`, trạng thái `Pending*`, cờ giữ chi trả và lịch sử thanh toán đã áp **BOPLA & Non-Disclosure** (chặn cứng `PORTAL_CLIENT` `403/404` `CEO-U17`). |
| `C10-P02` | `FreezePolicySnapshotAndLockPoolShares` | Command (`RW`) | `M02`, `M07`, `M08`, `FINANCE_ACCOUNTING`, `SALES_MANAGER`, **`M05` (`C05` — 2-Way Synced Wave 5)** | Đóng băng `Policy_Snapshots` từ `M23.Policy_Versions = ACTIVE` (hoặc ghi `PendingPolicy` khi `O07` `DRAFT`), chốt `Commission_Pools` & `Commission_Pool_Shares` (`SUM(share_ratio) = 1.000000`, hỗ trợ `RESERVE_EXTERNAL_REFERRAL_CAP` với `shares = []` truyền `external_referral_pool_reserved_ratio` hoặc `external_referral_fixed_cap_amount` + `currency_code` kiểm trần hai chiều `U23-R` bất kể `M05` hay `M10` khóa trước, sửa sau khóa ép `M23-F04`). |
| `C10-P03` | `EvaluateEarnedAndApproveCommissionPayable` | Command (`RW`) | `M10` Worker (`M16`/`M17`/`M12` `[C12]` evidence), `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `CEO_OWNER` | Đánh giá chuyển `Preview -> Earned` (tách `BASE_COMMISSION` vs `QUALITY_BONUS_COMPONENT`/`HOLDBACK`, tính bù `PendingCostBasis` khi nhận giá vốn `PRODUCTION` từ `M17`, giữ `PendingEvidence` khi `M12.QualityGateEvidenceEvaluated` báo `NO_SURVEY_RESPONSE` hoặc thiếu nghiệm thu `CEO-U16`/`RV18`), và duyệt `Earned -> Approved -> Payable` qua `M23-F04` (`Maker != Checker`, hỗ trợ duyệt theo lô kỳ ở `SL05`, cấm sửa `Commission_Entries.amount`). |
| `C10-P04` | `ReserveReleaseOrSettleCommissionPayout` | Command (`RW`) | `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, **`M22-F18` (`POST /commission-links/reserve; /release; /settle` `CONTRACT-L3063`)**, `M19` (`P1` OFF) | Quản trị **tuyến chi trả duy nhất (`M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE`)** trên `Commission_Payout_Reservations`, lập lô UNC `P0` (`Payout_Batches` theo `entry_ids[]`), ghi nhận chi trả `PARTIAL/FINAL` (`Payout_Settlement_Events`), khóa vĩnh viễn khi `UNKNOWN_OUTCOME` (`H-T33`, `H-T38 + BR-H16`, `INV-26`). |
| `C10-P05` | `PostCommissionAdjustmentOrDispute` | Command (`RW`) | `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `AGENCY_SALES` (mở dispute bản thân ở `SL05b+`) | Ghi bút toán điều chỉnh `CREDIT/DEBIT` (`Commission_Adjustments`) ở kỳ `COMMISSION OPEN` (Hybrid Split bảo vệ `locked_inflight_reserved`, hậu `Paid` / nhân sự đã nghỉ `H-T34` / kỳ đóng `U12`/`CEO-U13`, true-up cost `PRODUCTION` từ `M17` `CMO-U17`, cấm tự trừ lương cơ bản `M22` `E03`), xử lý `Commission_Disputes` (`E06`) và `CUTOVER_DRY_RUN / CUTOVER_COMMIT`. |
| `C10-P06` | `QueryCommissionPeriodCloseReadiness` | Query (`RO`) | **`M09` (`C09-P06 CLOSE_PERIOD` cho `COMMISSION`)**, `FINANCE_APPROVER` | Kiểm tra cục bộ cực nhanh trong DB trước khi đóng `M09.Finance_Periods (ledger_kind = 'COMMISSION')` (kỳ `AR_RECEIPTS` & `COST_BUDGET` đóng độc lập theo `GM3-04`): đếm `pending_m09_watermark_count`, `open_blocking_disputes_count`, `unknown_outcome_reservations_count` — tuyệt đối không giữ DB lock chờ consumer (`FA03`). |
| `C10-P07` | `ListOpenCommissionDisputesForPrincipal` & `TransferCommissionDisputeOwnership` | Query + Command (`RW`) | **`M14-F06` (`Offboarding / Handover 2 Pha`)** | Quét fan-out từng workspace dưới `M14.BindDbTransactionContext` và bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER`) các `Commission_Disputes` & case `FINANCE_CLAWBACK_SETTLEMENT_REVIEW` đang mở (`source_subtype = 'COMMISSION_DISPUTE_OWNER'` -> `TASK`), giữ bất biến `Commission_Pool_Shares` & quyền hưởng lịch sử (`M10-AC03`, `CEO-U15`, `OC18`, `INT15`). |

---

### 2.1. `C10-P01` — `QueryAuthorizedCommissionStatement` (`Query RO` — `M10-F01..07`)

- **Mục đích:** Trả bảng kê hoa hồng minh bạch tới từng dòng `Payment_Allocation`, công thức `Policy_Snapshot`, phần loại trừ `Media/VAT/Write-off`, tỷ trọng cá nhân, kết quả làm tròn `Largest Remainder` (`RV09`), lý do `Pending*` và trạng thái chi trả (`Unassigned / M10_DIRECT_FINANCE / M22_PAYROLL_ROUTE`) dưới cơ chế **BOPLA & Non-Disclosure** (`CEO-U17`, `Master L904`).
- **Quy tắc Khóa cứng:**
  1. `actor_type = 'PORTAL_CLIENT'` bị từ chối ngay **`404 RESOURCE_NOT_FOUND_OR_DENIED`** (hoặc `403` tùy điểm vào) — tuyệt đối không lộ bất kỳ cấu trúc hoa hồng agency nào (`CEO-U17`).
  2. `AGENCY_SALES` / `ACCOUNT_MANAGER` chỉ đọc các dòng có `beneficiary_user_id == actor_principal_id`; `statement_visibility = SELF_ONLY_MASKED`, loại bỏ 100% hoa hồng đồng nghiệp, tỷ trọng người khác trong pool và ghi chú nội bộ tài chính (`Master L904`).
  3. `FINANCE_ACCOUNTING` / `FINANCE_APPROVER` / `CEO_OWNER` đọc đủ sổ hoa hồng trong phạm vi `legal_entity_id` được cấp (`CEO-U10`).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid | null (bắt buộc NN với FINANCE_ACCOUNTING khi đọc sổ kỳ)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL | PORTAL_CLIENT, NN — PORTAL_CLIENT luôn bị chặn 404/403)",
  "expected_permission_version": "integer >= 1 (NN — C14)",
  "query_mode": "enum(MY_STATEMENT | PERIOD_LEDGER | BY_CONTRACT | BY_ALLOCATION | PENDING_QUEUE | DISPUTE_LIST, NN)",
  "finance_period_id": "uuid | null",
  "beneficiary_user_id": "uuid | null (bị ép bằng actor_principal_id nếu caller là AGENCY_SALES)",
  "contract_id": "uuid | null",
  "allocation_id": "uuid | null",
  "include_formula_explanation": "boolean (NN — luôn hỗ trợ minh bạch cho người hưởng bản thân)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "legal_entity_id": "uuid (NN)",
  "currency_code": "string(3) (NN)",
  "statement_visibility": "enum(SELF_ONLY_MASKED | TEAM_SUMMARY_MASKED | FINANCE_FULL_SCOPE, NN)",
  "entries": [
    {
      "commission_entry_id": "uuid (NN)",
      "entry_key": "string(160) (NN)",
      "entry_type": "enum(BASE | REVERSE, NN)",
      "component_kind": "enum(BASE_COMMISSION | QUALITY_BONUS_COMPONENT | HOLDBACK, NN)",
      "beneficiary_user_id": "uuid (NN)",
      "pool_kind": "enum(HUNTER | RENEWAL | REFERRAL, NN)",
      "policy_snapshot_id": "uuid | null (null khi PendingPolicy O07 DRAFT)",
      "source_allocation_id": "uuid | null",
      "contract_id": "uuid (NN)",
      "order_id": "uuid (NN)",
      "current_status": "enum(PendingPolicy | PendingCostBasis | PendingEvidence | Preview | Earned | Approved | Payable | PartiallyPaid | Paid | Reversed | Disputed | Cancelled, NN)",
      "pending_reason_code": "string | null",
      "payout_hold_flags": ["string"],
      "eligible_basis_amount": "decimal_string (NN)",
      "excluded_media_and_tax_amount": "decimal_string (NN)",
      "applied_rate_decimal": "decimal_string | null",
      "applied_share_ratio": "decimal_string (NN)",
      "rounding_remainder_delta": "decimal_string (NN)",
      "entry_amount": "decimal_string (NN — trị tuyệt đối >= 0, bất biến)",
      "effective_payable_net": "decimal_string (NN)",
      "active_reserved_amount": "decimal_string (NN)",
      "settled_amount": "decimal_string (NN)",
      "payout_route": "enum(UNASSIGNED | M10_DIRECT_FINANCE | M22_PAYROLL_ROUTE, NN)",
      "active_legal_hold_ids": ["uuid"]
    }
  ],
  "carry_forward_debit_balance": "decimal_string (NN — tổng nợ điều chỉnh chờ bù trừ hoa hồng kỳ sau, không trừ lương cơ bản)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "actor_principal_id": "55555555-5555-4555-8555-555555555521",
  "actor_type": "USER",
  "expected_permission_version": 18,
  "query_mode": "MY_STATEMENT",
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "beneficiary_user_id": "55555555-5555-4555-8555-555555555521",
  "contract_id": null,
  "allocation_id": null,
  "include_formula_explanation": true,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1001"
}
```

- **Example Output:**

```json
{
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "currency_code": "VND",
  "statement_visibility": "SELF_ONLY_MASKED",
  "entries": [
    {
      "commission_entry_id": "10101010-1010-4010-8010-101010100001",
      "entry_key": "alloc:09095001:pool:HUNTER:user:5521:comp:BASE_COMMISSION:trace:PENDING_POLICY",
      "entry_type": "BASE",
      "component_kind": "BASE_COMMISSION",
      "beneficiary_user_id": "55555555-5555-4555-8555-555555555521",
      "pool_kind": "HUNTER",
      "policy_snapshot_id": null,
      "source_allocation_id": "09090909-0909-4909-8909-090909095001",
      "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
      "order_id": "99999999-9999-4999-8999-999999990801",
      "current_status": "PendingPolicy",
      "pending_reason_code": "POLICY_VERSION_O07_DRAFT_FAIL_CLOSED",
      "payout_hold_flags": ["POLICY_PENDING_O07"],
      "eligible_basis_amount": "50000000",
      "excluded_media_and_tax_amount": "5000000",
      "applied_rate_decimal": null,
      "applied_share_ratio": "1.000000",
      "rounding_remainder_delta": "0",
      "entry_amount": "0",
      "effective_payable_net": "0",
      "active_reserved_amount": "0",
      "settled_amount": "0",
      "payout_route": "UNASSIGNED",
      "active_legal_hold_ids": []
    }
  ],
  "carry_forward_debit_balance": "0",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1001"
}
```

---

### 2.2. `C10-P02` — `FreezePolicySnapshotAndLockPoolShares` (`Command RW` — `M10-F01`, `M10-F02`, `DB01`, `FA01`)

- **Mục đích:** Đóng băng phiên bản chính sách hoa hồng từ `M23.Policy_Versions = ACTIVE` thành `Policy_Snapshots` bất biến (là đích duy nhất cho `M02.Deals` & `M08.Contracts` `commission_policy_snapshot_id`, cấm bảng `CommissionPolicies` `DB01`/`FA01`, `GM3-03`) và khóa danh sách người hưởng cùng tỷ trọng từng pool (`HUNTER | RENEWAL | REFERRAL`) với `SUM(share_ratio) = 1.000000` (`E02`).
- **Quy tắc Khóa cứng (`BLK-M10-01/02`, `GM3-03/07`, `DB01`, `FA01`, `M10-AC03`, `U23-R`):**
  1. Nếu `M23.Policy_Versions` cho chính sách hoa hồng `O07` chưa đạt `ACTIVE` (`[OPEN-GAP: GAP-M10-01]`): `FREEZE_POLICY_SNAPSHOT` **tuyệt đối không tự tạo tỷ lệ giả** — trả `snapshot_state = 'PENDING_POLICY_FAIL_CLOSED'` (hoặc `422 POLICY_SNAPSHOT_PENDING` khi ép chốt `ACTIVE`) và gắn nhãn chờ cho giao dịch.
  2. `Policy_Snapshots` có `snapshot_hash_sha256` bất biến ngay khi được tham chiếu bởi bất kỳ `Commission_Entries` nào; sửa `M23.Policy_Versions` tương lai tuyệt đối không thay đổi bản ghi snapshot đã đóng băng (`FA01`, `E01`).
  3. `LOCK_POOL_SHARES` ép kiểm tra `SUM(share_ratio) = 1.000000` (`numeric(10,6)`, mỗi `share_ratio > 0`) trên từng `(contract_id, order_id, pool_kind, share_version)`; nhánh `REFERRAL` tắt cứng ở `SL05` (`GM3-07`) và mở đồng bộ `2` chiều ở `SL07` (`Wave 5`, `C05-P04`): tuyến nhân sự nội bộ (`REFERRER_INTERNAL`) chốt vào `pool_kind = 'REFERRAL'` qua `LOCK_POOL_SHARES`, còn tuyến đối tác/khách ngoài (`EXTERNAL_M05_REWARD_LEDGER`) gọi **`operation = 'RESERVE_EXTERNAL_REFERRAL_CAP'`** (`[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`): cho phép `shares = []` (đầu ra trả `share_sum_verified = null`), bắt buộc `referral_attribution_ref_id (NN)` kết hợp `external_referral_pool_reserved_ratio` (`>= 0` cho `PERCENT_ELIGIBLE_SERVICE_NET`) **hoặc** `external_referral_fixed_cap_amount` (`> 0`, kiểm quantum `DB04`/`FA06`) + `currency_code` (cho `FIXED_MILESTONE`), và **thực thi kiểm trần kết hợp `HUNTER + REFERRAL <= combined_acquisition_cap_ratio` (hoặc trần quy đổi theo `Policy_Snapshot` `U23-R`, `BLK-M05-03`) hai chiều bất kể `M05` (`RESERVE_EXTERNAL_REFERRAL_CAP`) hay `M10` (`LOCK_POOL_SHARES`) khóa trước**.
  4. `AMEND_LOCKED_POOL_SHARES` sau khi đã khóa bắt buộc `approval_request_id` (`M23-F04 APPROVED`, `action_type = 'COMMISSION_POOL_SHARE_CHANGE'`, `Maker != Checker`) + lý do; chỉ sinh `share_version + 1` cho các phân bổ mới sau `effective_from`, **tuyệt đối không sửa đè quyền hưởng lịch sử đã ghi sổ (`M10-AC03`, `CEO-U15`, `OC18`)**.
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN — SHA-256 payload chuẩn hóa)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(FREEZE_POLICY_SNAPSHOT | LOCK_POOL_SHARES | AMEND_LOCKED_POOL_SHARES | RESERVE_EXTERNAL_REFERRAL_CAP, NN)",
  "deal_id": "uuid | null",
  "contract_id": "uuid (NN)",
  "order_id": "uuid | null",
  "policy_code": "string(80) (NN — ví dụ M10_AGENCY_COMMISSION_POLICY)",
  "pool_kind": "enum(HUNTER | RENEWAL | REFERRAL, NN)",
  "expected_pool_row_version": "integer | null",
  "referral_attribution_ref_id": "uuid | null (bắt buộc NN khi operation = RESERVE_EXTERNAL_REFERRAL_CAP hoặc pool_kind = REFERRAL từ M05 C05-P04)",
  "external_referral_pool_reserved_ratio": "decimal_string | null (numeric(10,6) >= 0 — bắt buộc cho RESERVE_EXTERNAL_REFERRAL_CAP khi M05 dùng PERCENT_ELIGIBLE_SERVICE_NET; kiểm trần kết hợp U23-R hai chiều bất kể M05 hay M10 khóa trước)",
  "external_referral_fixed_cap_amount": "decimal_string | null (numeric(18,2) > 0, chặn NaN/Infinity và nguyên đồng khi VND — bắt buộc cho RESERVE_EXTERNAL_REFERRAL_CAP khi M05 dùng FIXED_MILESTONE; kiểm trần kết hợp U23-R hai chiều bất kể M05 hay M10 khóa trước)",
  "currency_code": "string(3) | null (ISO 4217 allowlist ACTIVE — bắt buộc NN khi external_referral_fixed_cap_amount != null)",
  "shares": [
    {
      "beneficiary_user_id": "uuid (NN — bắt buộc khi LOCK_POOL_SHARES / AMEND_LOCKED_POOL_SHARES; mảng shares cho phép rỗng [] khi operation = RESERVE_EXTERNAL_REFERRAL_CAP)",
      "contributor_role": "enum(PRIMARY_HUNTER | CO_HUNTER | RENEWAL_AM | REFERRER_INTERNAL, NN)",
      "share_ratio": "decimal_string (NN — numeric(10,6) > 0, tổng toàn mảng bắt buộc = 1.000000 khi LOCK_POOL_SHARES / AMEND_LOCKED_POOL_SHARES)"
    }
  ],
  "approval_request_id": "uuid | null (bắt buộc NN + APPROVED khi AMEND_LOCKED_POOL_SHARES hoặc OVERRIDE)",
  "evidence_asset_version_id": "uuid | null (bắt buộc CLEAN nếu có đính kèm)",
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "policy_snapshot_id": "uuid | null (null nếu PENDING_POLICY_FAIL_CLOSED)",
  "snapshot_state": "enum(FROZEN_ACTIVE | PENDING_POLICY_FAIL_CLOSED, NN)",
  "snapshot_hash_sha256": "string(64) | null",
  "commission_pool_id": "uuid (NN)",
  "share_version": "integer >= 1 (NN)",
  "share_sum_verified": "decimal_string | null (luôn '1.000000' khi LOCK_POOL_SHARES / AMEND_LOCKED_POOL_SHARES; trả null khi operation = 'RESERVE_EXTERNAL_REFERRAL_CAP')",
  "pool_status": "enum(PENDING_POLICY | LOCKED | SUPERSEDED_BY_NEW_VERSION, NN)",
  "idempotent_replay": "boolean (NN)",
  "pool_row_version": "integer (bigint NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "actor_principal_id": "55555555-5555-4555-8555-555555555509",
  "actor_type": "USER",
  "expected_permission_version": 18,
  "idempotency_key": "idem-m10-lock-pool-sow-2026-0042",
  "request_hash": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f61002",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1002",
  "operation": "LOCK_POOL_SHARES",
  "deal_id": "dddddddd-dddd-4ddd-8ddd-dddddddd0042",
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "order_id": "99999999-9999-4999-8999-999999990801",
  "policy_code": "M10_AGENCY_COMMISSION_POLICY",
  "pool_kind": "HUNTER",
  "expected_pool_row_version": null,
  "referral_attribution_ref_id": null,
  "external_referral_pool_reserved_ratio": null,
  "external_referral_fixed_cap_amount": null,
  "currency_code": null,
  "shares": [
    {
      "beneficiary_user_id": "55555555-5555-4555-8555-555555555521",
      "contributor_role": "PRIMARY_HUNTER",
      "share_ratio": "0.600000"
    },
    {
      "beneficiary_user_id": "55555555-5555-4555-8555-555555555522",
      "contributor_role": "CO_HUNTER",
      "share_ratio": "0.400000"
    }
  ],
  "approval_request_id": null,
  "evidence_asset_version_id": null,
  "reason": "Chot ty trong Hunter 60/40 theo Deal Won SOW-2026-0042"
}
```

- **Example Output:**

```json
{
  "policy_snapshot_id": null,
  "snapshot_state": "PENDING_POLICY_FAIL_CLOSED",
  "snapshot_hash_sha256": null,
  "commission_pool_id": "10101010-1010-4010-8010-101010102001",
  "share_version": 1,
  "share_sum_verified": "1.000000",
  "pool_status": "PENDING_POLICY",
  "idempotent_replay": false,
  "pool_row_version": 1,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1002"
}
```

- **Example Bổ sung (`RESERVE_EXTERNAL_REFERRAL_CAP` — `M05` `FIXED_MILESTONE`, `shares = []`, `share_sum_verified = null`, `[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME`):**

```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "11111111-1111-4111-8111-111111111102",
    "actor_principal_id": "05050505-0505-4505-8505-050505050001",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 18,
    "idempotency_key": "idem-m05-reserve-ext-cap-sow-2026-0042",
    "request_hash": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a11002",
    "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1009",
    "operation": "RESERVE_EXTERNAL_REFERRAL_CAP",
    "deal_id": "dddddddd-dddd-4ddd-8ddd-dddddddd0042",
    "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
    "order_id": "99999999-9999-4999-8999-999999990801",
    "policy_code": "M10_AGENCY_COMMISSION_POLICY",
    "pool_kind": "REFERRAL",
    "expected_pool_row_version": null,
    "referral_attribution_ref_id": "05050505-0505-4505-8505-050505059001",
    "external_referral_pool_reserved_ratio": null,
    "external_referral_fixed_cap_amount": "5000000",
    "currency_code": "VND",
    "shares": [],
    "approval_request_id": null,
    "evidence_asset_version_id": null,
    "reason": "Giu cho tran thuong gioi thieu doi tac ngoai FIXED_MILESTONE chong double-dip U23-R"
  },
  "output": {
    "policy_snapshot_id": "10101010-1010-4010-8010-101010101001",
    "snapshot_state": "FROZEN_ACTIVE",
    "snapshot_hash_sha256": "9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a",
    "commission_pool_id": "10101010-1010-4010-8010-101010102009",
    "share_version": 1,
    "share_sum_verified": null,
    "pool_status": "LOCKED",
    "idempotent_replay": false,
    "pool_row_version": 1,
    "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1009"
  }
}
```

---

### 2.3. `C10-P03` — `EvaluateEarnedAndApproveCommissionPayable` (`Command RW` — `M10-F04`, `M10-F05`)

- **Mục đích:** Đánh giá chứng cứ nghiệm thu (`M16.DeliverableAccepted`) / chất lượng (`M12.QualityGateEvidenceEvaluated` từ [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`; nhánh `QUALITY_BONUS` giữ `OFF` ở `SL05` theo `GM3-07`, đối chiếu `[OPEN-GAP: GAP-M10-02]` & `[OPEN-GAP: GAP-M12-03]`) / chi phí `PRODUCTION` (`C07-P01` hoặc sự kiện `M17.ActualCostRecordedOrReversed` `cost_category = 'PRODUCTION'`) để chuyển `Preview -> Earned`, và phê duyệt chuyển `Earned -> Approved -> Payable` (hỗ trợ duyệt theo **lô kỳ** ở `SL05`) trong kỳ `M09.Finance_Periods (ledger_kind = 'COMMISSION', status = 'OPEN')` mà **tuyệt đối không sửa `Commission_Entries.amount`** (`M10-F05`, `WF03`).
- **Quy tắc Khóa cứng (`BLK-M10-03`, `GM3-03/04/07`, `CEO-U16`, `RV18`, `FA02`, `WF03`, `INV-22`):**
  1. **Command-Only (`WF03`):** Không tồn tại `PATCH status` tự do; mọi chuyển trạng thái hợp lệ ghi `1` dòng mới vào `Commission_Status_Events` (`Nhóm C Append-Only`).
  2. **Tách `BASE_COMMISSION` khỏi `QUALITY_BONUS_COMPONENT` / `HOLDBACK` (`CEO-U16`, `RV18`) & Tính bù `Append-Only Superseding Entry` từ `C17`:** Khi `M12.QualityGateEvidenceEvaluated` phát `NO_SURVEY_RESPONSE` / thiếu phản hồi khảo sát CSAT hoặc thiếu nghiệm thu `M16.DeliverableAccepted`, hệ thống chỉ giữ đúng dòng phụ thuộc ở **`PendingEvidence`** — **tuyệt đối không mặc định `quality_factor = 1.0` hay tự động chuyển đạt sau `14` ngày khi khách im lặng**; thiếu chi phí `PRODUCTION` đã xác minh giữ dòng vết `:trace:PENDING_COST_BASIS` (`amount = 0`) ở **`PendingCostBasis`**. Khi nhận `M17.ActualCostRecordedOrReversed` (`cost_category = 'PRODUCTION'`, đọc `cost_actual_entry_id` làm `verified_production_cost_ref_id`, tự ánh xạ `accounting_date` vào kỳ `COMMISSION` đang `OPEN` mà **không phụ thuộc `finance_period_id` của sổ `COST_BUDGET` bên `M17`**) hoặc bổ sung `verified_production_cost_ref_id` qua `C10-P03`, hệ thống `INSERT` dòng `Commission_Entries (BASE)` chính thức với `entry_key` chuẩn (`amount > 0`) và ghi `Commission_Status_Events` chuyển dòng vết cũ sang `Cancelled (reason = 'SUPERSEDED_BY_ACTIVE_BASE_ENTRY')` — tuyệt đối không `UPDATE` bảng `Nhóm C`.
  3. **Khóa kỳ `FOR KEY SHARE` & Cấm sửa số tiền gốc (`FA02`, `GM3-04`, `M10-F05`):** Trước khi ghi `APPROVED` / `PAYABLE`, gọi **`C09-P08 AcquireOpenFinancePeriodFence (ledger_kind = 'COMMISSION', SELECT ... FOR KEY SHARE)`** lấy khóa trên `M09.Finance_Periods (ledger_kind = 'COMMISSION', status = 'OPEN')`. Nếu kỳ đã `CLOSED` $\rightarrow$ **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`**. Nếu payload có `override_amount` khác `Commission_Entries.amount` $\rightarrow$ **`422 IMMUTABLE_ENTRY_AMOUNT`** (muốn thay đổi số tiền phải mở `C10-P05` ghi `Commission_Adjustments`).
  4. **Chốt chặn Hold & `Maker != Checker`:** Chặn chuyển `Payable` (`409 ENTRY_UNDER_HOLD_OR_DISPUTE`) nếu entry đang mang cờ `PAYOUT_HOLD_REFUND_PENDING` hoặc đang có `Commission_Disputes` mở. Phê duyệt yêu cầu `approval_request_id` (`M23-F04 APPROVED`, `action_type = 'COMMISSION_PAYABLE_APPROVAL'`, `Maker != Checker` tại `TEAM` và `approver_id <> beneficiary_user_id` cho mọi ngoại lệ `Master L904`).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(EVALUATE_EARNED | APPROVE_ENTRY | RELEASE_PAYABLE, NN)",
  "commission_entry_id": "uuid (NN)",
  "finance_period_id": "uuid (NN — M09.Finance_Periods ledger_kind = COMMISSION, status = OPEN)",
  "posting_date": "date (ISO-8601 NN)",
  "deliverable_acceptance_id": "uuid | null (từ M16.DeliverableAccepted)",
  "quality_evidence_ref_id": "uuid | null (mã quality_evidence_ref_id từ M12.QualityGateEvidenceEvaluated [C12] 2-Way Synced Wave 4 hoặc chứng cứ thay thế được duyệt)",
  "verified_production_cost_ref_id": "uuid | null (cost_actual_entry_id từ M17.ActualCostRecordedOrReversed hoặc chứng cứ PRODUCTION xác minh RV18)",
  "approval_request_id": "uuid | null (bắt buộc NN + APPROVED khi APPROVE_ENTRY / RELEASE_PAYABLE)",
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "commission_entry_id": "uuid (NN)",
  "status_event_id": "uuid (NN — Commission_Status_Events Nhóm C)",
  "from_status": "string (NN)",
  "to_status": "enum(PendingPolicy | PendingCostBasis | PendingEvidence | Preview | Earned | Approved | Payable, NN)",
  "pending_reason_code": "string | null",
  "finance_period_id": "uuid (NN)",
  "immutable_entry_amount": "decimal_string (NN — bảo đảm không đổi trong bước duyệt)",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "actor_principal_id": "55555555-5555-4555-8555-555555555510",
  "actor_type": "USER",
  "expected_permission_version": 18,
  "idempotency_key": "idem-m10-approve-entry-0001",
  "request_hash": "b1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f61003",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1003",
  "operation": "RELEASE_PAYABLE",
  "commission_entry_id": "10101010-1010-4010-8010-101010100001",
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "posting_date": "2026-12-25",
  "deliverable_acceptance_id": "16161616-1616-4616-8616-161616160101",
  "quality_evidence_ref_id": null,
  "verified_production_cost_ref_id": null,
  "approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee1003",
  "reason": "Duyet chuyen Payable hoa hong co ban ky 12/2026 sau khi da co du chung cu"
}
```

- **Example Output:**

```json
{
  "commission_entry_id": "10101010-1010-4010-8010-101010100001",
  "status_event_id": "10101010-1010-4010-8010-101010103005",
  "from_status": "Approved",
  "to_status": "Payable",
  "pending_reason_code": null,
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "immutable_entry_amount": "5000000",
  "idempotent_replay": false,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1003"
}
```

---

### 2.4. `C10-P04` — `ReserveReleaseOrSettleCommissionPayout` (`Command RW` — `M10-F06`, `CONTRACT-L3063`)

- **Mục đích:** Cổng chuẩn hóa ánh xạ trực tiếp tới **`POST /commission-links/reserve`**, **`POST /commission-links/{id}/release`** và **`POST /commission-links/{id}/settle`** (`Master 5.22 L3063`, `M22-F18`) đồng thời phục vụ tuyến chi trả trực tiếp của Tài chính (`M10_DIRECT_FINANCE` — `SL05 P0` lô UNC thủ công qua bảng `Payout_Batches` giữ active theo `GM3-07`), bảo đảm bất biến **độc quyền tuyến chi trả duy nhất (`M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE`)** và chống chi vượt hoặc chi hai lần (`H-T33`, `H-T38 + BR-H16`, `INV-26`).
- **Quy tắc Khóa cứng (`BLK-M10-04`, `GM3-03/04/07`, `H-T33`, `H-T38 + BR-H16`, `CONTRACT-L3063`, `INV-26`):**
  1. **Độc quyền Tuyến Chi trả & Chống Chi vượt (`H-T33`, `BR-H16`):** Trong cùng `1` DB transaction khóa theo Canonical Lock Order (`M09.Finance_Periods (ledger_kind = 'COMMISSION', SELECT ... FOR KEY SHARE qua C09-P08 AcquireOpenFinancePeriodFence)` $\rightarrow$ `Commission_Entries` $\rightarrow$ `Payout_Batches` $\rightarrow$ `Commission_Payout_Reservations`; kỳ đóng trả `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`), kiểm tra:
     - Nếu `Commission_Entries` đã có bất kỳ `Commission_Payout_Reservations` đang hoạt động (`RESERVED | DISPATCHED_PENDING_P1 | UNKNOWN_OUTCOME`) hoặc đã `SETTLED` thuộc tuyến khác (`route_type` xung đột) $\rightarrow$ chặn ngay **`409 PAYOUT_ROUTE_ALREADY_RESERVED`** (không bao giờ vừa chi trực tiếp `M10` vừa chi qua bảng lương `M22`).
     - Bắt buộc thỏa $\text{settled\_amount} + \text{active\_reserved\_amount} + \text{requested\_amount} \le \text{effective\_payable\_net}$; vượt $\rightarrow$ **`409 INSUFFICIENT_PAYABLE_BALANCE`**.
     - Nếu đang có cờ `PAYOUT_HOLD_REFUND_PENDING` hoặc `Commission_Disputes` mở $\rightarrow$ **`409 ENTRY_UNDER_HOLD_OR_DISPUTE`**.
  2. **Chế độ `SL05 PG-First` & `Feature Flag Closure` (`RV20`, `GM3-07`, `AUD-W3-L01`):**
     - `route_type = 'M10_DIRECT_FINANCE'` (`P0` Manual UNC): Khi `operation = 'CREATE_PAYOUT_BATCH'`, Finance truyền danh sách `entry_ids[]` (cho phép `commission_entry_id = null` và `reservation_ref = null` ở cấp đầu vào lô) để khởi tạo `Payout_Batches` $\rightarrow$ duyệt `M23-F04 (COMMISSION_PAYOUT_BATCH_APPROVAL)` $\rightarrow$ chuyển khoản ngoài ngân hàng & tải chứng từ UNC `CLEAN` $\rightarrow$ gọi `SETTLE_PAYOUT` ghi `Payout_Settlement_Events` (`Nhóm C`), hỗ trợ chi từng phần (`Payable -> PartiallyPaid -> Paid`).
     - `ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF` ở `SL05`: gọi `DISPATCH_BANK_P1` khi cờ `OFF` trả `422 CAPABILITY_DISABLED_P1_OFF`; khi bật `P1`, chỉ gọi `C19` ngoài DB lock với `allow_auto_retry = false`, `risk_class = 'PAYMENT_EXECUTION'`.
     - `ENABLE_M10_M22_PAYROLL_ROUTE = OFF` ở `SL05` (mở tại `SL11 HR-C`): gọi `route_type = 'M22_PAYROLL_ROUTE'` khi cờ `OFF` trả `422 CAPABILITY_DISABLED_P1_OFF`; khi bật ở `SL11`, `M22-F18` gọi `RESERVE_PAYOUT` (kèm `payroll_run_id` / `payroll_line_id`) rồi `SETTLE_PAYOUT` sau khi chốt chi lương.
  3. **Khóa Vĩnh viễn Khi `UNKNOWN_OUTCOME` (`H-T38 + BR-H16`, `E05`, `INV-26`):** Khi kết quả chi trả từ ngân hàng `P1` hoặc từ `M22-F18` rơi vào `UNKNOWN_OUTCOME`: chuyển `Commission_Payout_Reservations.status = 'UNKNOWN_OUTCOME'` và khóa vĩnh viễn (`ttl_auto_release_forbidden = true`). Quá `ttl_alert_at` chỉ phát cảnh báo đối soát (`M24-F05`); mọi lệnh `RELEASE_RESERVATION` thường bị chặn **`409 PAYOUT_RESERVATION_LOCKED_UNKNOWN_OUTCOME`** trừ khi có chứng từ đối soát sao kê `CLEAN` + `override_approval_request_id` (`M23-F04 APPROVED`, `action_type = 'COMMISSION_UNKNOWN_OUTCOME_OVERRIDE'`).
- **Input Schema (`ReserveReleaseOrSettleCommissionPayoutInput`):**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(CREATE_PAYOUT_BATCH | RESERVE_PAYOUT | DISPATCH_BANK_P1 | RECORD_UNKNOWN_OUTCOME | SETTLE_PAYOUT | RELEASE_RESERVATION, NN)",
  "route_type": "enum(M10_DIRECT_FINANCE | M22_PAYROLL_ROUTE, NN)",
  "finance_period_id": "uuid (NN — kỳ COMMISSION OPEN)",
  "payout_batch_id": "uuid | null (null khi khởi tạo bằng CREATE_PAYOUT_BATCH hoặc khi M22_PAYROLL_ROUTE; NN cho các bước sau của M10_DIRECT_FINANCE)",
  "expected_batch_row_version": "integer | null",
  "entry_ids": ["uuid"],
  "commission_entry_id": "uuid | null (nullable khi operation = CREATE_PAYOUT_BATCH tạo lô UNC theo danh sách entry_ids[]; NN cho các operation đơn lẻ)",
  "reservation_id": "uuid | null (NN khi SETTLE_PAYOUT / RECORD_UNKNOWN_OUTCOME / RELEASE_RESERVATION)",
  "expected_reservation_row_version": "integer | null",
  "reservation_ref": "string(120) | null (nullable khi operation = CREATE_PAYOUT_BATCH theo entry_ids[]; NN cho RESERVE_PAYOUT — mã lô UNC hoặc mã PayrollRun/PayrollLine của M22-F18)",
  "external_payroll_run_id": "uuid | null (chỉ dùng cho M22_PAYROLL_ROUTE)",
  "external_payroll_line_id": "uuid | null (chỉ dùng cho M22_PAYROLL_ROUTE)",
  "currency_code": "string(3) (NN)",
  "amount": "decimal_string (NN — hữu hạn > 0, VND nguyên đồng)",
  "settlement_mode": "enum(PARTIAL | FINAL) | null (NN khi SETTLE_PAYOUT)",
  "approval_request_id": "uuid | null (NN khi duyệt lô hoặc COMMISSION_UNKNOWN_OUTCOME_OVERRIDE)",
  "unc_or_settlement_asset_version_id": "uuid | null (bắt buộc NN + CLEAN khi SETTLE_PAYOUT ở P0)",
  "provider_settlement_ref": "string(160) | null",
  "batch_notes": "string(500) | null (INV-27 free-text trên Payout_Batches)",
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "reservation_id": "uuid | null (null khi CREATE_PAYOUT_BATCH chỉ khởi tạo vỏ lô trước khi reserve)",
  "payout_batch_id": "uuid | null",
  "commission_entry_id": "uuid | null (null khi CREATE_PAYOUT_BATCH theo danh sách entry_ids[])",
  "route_type": "enum(M10_DIRECT_FINANCE | M22_PAYROLL_ROUTE, NN)",
  "reservation_status": "enum(RESERVED | DISPATCHED_PENDING_P1 | UNKNOWN_OUTCOME | SETTLED | RELEASED_CANCELLED) | null (null khi CREATE_PAYOUT_BATCH chỉ khởi tạo vỏ lô trước khi reserve)",
  "settlement_event_id": "uuid | null (NN khi SETTLE_PAYOUT — Payout_Settlement_Events Nhóm C)",
  "entry_status_after": "enum(Payable | PartiallyPaid | Paid) | null (null khi CREATE_PAYOUT_BATCH chỉ khởi tạo vỏ lô)",
  "settled_amount_after": "decimal_string (NN)",
  "active_reserved_amount_after": "decimal_string (NN)",
  "remaining_payable_after": "decimal_string (NN)",
  "ttl_auto_release_forbidden": "boolean (NN — luôn true theo H-T38 + BR-H16 & INV-26)",
  "idempotent_replay": "boolean (NN)",
  "reservation_row_version": "integer (bigint) | null (null khi CREATE_PAYOUT_BATCH chưa tạo reservation)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "actor_principal_id": "55555555-5555-4555-8555-555555555509",
  "actor_type": "USER",
  "expected_permission_version": 18,
  "idempotency_key": "idem-m10-reserve-direct-batch-202612-01",
  "request_hash": "c1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f61004",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1004",
  "operation": "RESERVE_PAYOUT",
  "route_type": "M10_DIRECT_FINANCE",
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "payout_batch_id": "10101010-1010-4010-8010-101010104001",
  "expected_batch_row_version": 1,
  "entry_ids": null,
  "commission_entry_id": "10101010-1010-4010-8010-101010100001",
  "reservation_id": null,
  "expected_reservation_row_version": null,
  "reservation_ref": "PB-202612-001-L01",
  "external_payroll_run_id": null,
  "external_payroll_line_id": null,
  "currency_code": "VND",
  "amount": "5000000",
  "settlement_mode": null,
  "approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee1004",
  "unc_or_settlement_asset_version_id": null,
  "provider_settlement_ref": null,
  "batch_notes": "Lo chi hoa hong thang 12/2026 dot 1 qua UNC thu cong SL05",
  "reason": "Giu cho chi tra hoa hong da duyet Payable vao lo PB-202612-001"
}
```

- **Example Output:**

```json
{
  "reservation_id": "10101010-1010-4010-8010-101010105001",
  "payout_batch_id": "10101010-1010-4010-8010-101010104001",
  "commission_entry_id": "10101010-1010-4010-8010-101010100001",
  "route_type": "M10_DIRECT_FINANCE",
  "reservation_status": "RESERVED",
  "settlement_event_id": null,
  "entry_status_after": "Payable",
  "settled_amount_after": "0",
  "active_reserved_amount_after": "5000000",
  "remaining_payable_after": "0",
  "ttl_auto_release_forbidden": true,
  "idempotent_replay": false,
  "reservation_row_version": 1,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1004"
}
```

---

### 2.5. `C10-P05` — `PostCommissionAdjustmentOrDispute` (`Command RW` — `M10-F07`, `UC13`, `Master 9.6`)

- **Mục đích:** Ghi nhận mọi điều chỉnh sổ cái hoa hồng (`Commission_Adjustments` `Nhóm C Append-Only`, `direction = CREDIT | DEBIT`) cho hoàn tiền sau `Paid` / nhân sự đã nghỉ (`H-T34`) / kỳ đóng (`U12`, `CEO-U13`, `CEO-U23`), phần chênh lệch từ **Hybrid Split bảo vệ `locked_inflight_reserved`** (`GM3-03`, `AUD-W3-H09`, `INV-26`), thay đổi chi phí `PRODUCTION` sau chốt từ `M17.ActualCostRecordedOrReversed` (`RV18`, `CMO-U17`), điều chỉnh sau giải quyết tranh chấp (`Commission_Disputes` `E06`), và nạp số dư hoa hồng đầu kỳ `CUTOVER_INFLIGHT` (`DRY_RUN -> COMMIT`).
- **Quy tắc Khóa cứng (`BLK-M10-04/05`, `GM3-03/04/07`, `M10-AC04`, `U12`, `CEO-U13`, `H-T34`, `E03`, `E06`, `INV-26`):**
  1. **Hybrid Split Bảo vệ `locked_inflight_reserved` & Không sửa dòng `Paid` / Kỳ `CLOSED` (`GM3-03`, `GM3-04`):** Trong luồng đảo thu hồi hoa hồng, hệ thống tính `reversable_unpaid_cap = max(0, unpaid_amount - locked_inflight_reserved)` — trừ toàn bộ khoản reservation đang ở trạng thái **`DISPATCHED_PENDING_P1 | UNKNOWN_OUTCOME | m22_payroll_run_locked`**; phần vượt quá `reversable_unpaid_cap` (hoặc toàn bộ khoản điều chỉnh phát sinh sau khi entry đã `Paid` / sau khi kỳ gốc đã `CLOSED`) bắt buộc đẩy sang bút toán `Commission_Adjustments (CREDIT | DEBIT)` ở kỳ `M09.Finance_Periods (ledger_kind = 'COMMISSION', status = 'OPEN')` kế tiếp (khóa qua **`C09-P08 AcquireOpenFinancePeriodFence (ledger_kind = 'COMMISSION', SELECT ... FOR KEY SHARE)`**, kỳ đóng trả `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`), bảo toàn tuyệt đối bất biến `effective_payable_net >= settled + active_reserved` (`INV-26`) cũng như `source_occurred_at` và `target_closed_period_id` (`U12`, `CEO-U13`, `CEO-U23`). Với sự kiện `M17.ActualCostRecordedOrReversed (cost_category = 'PRODUCTION')`, `M10` tự ánh xạ `accounting_date` vào kỳ `COMMISSION` đang `OPEN` (không phụ thuộc `finance_period_id` của sổ `COST_BUDGET` bên `M17`) để ghi `PRODUCTION_COST_TRUE_UP`.
  2. **Tuân thủ Bộ luật Lao động Việt Nam 2019 Điều `102`, `104`, `127.2` (`E03`, `H-T34`):** Bút toán `DEBIT` (`CLAWBACK_POST_PAID`) chỉ có cơ chế **`OFFSET_FUTURE_COMMISSION_ONLY`** (bù trừ vào hoa hồng phải trả các kỳ tiếp theo theo quy chế thưởng công khai đã duyệt ở `O07`). Mọi lệnh yêu cầu `deduct_from_base_salary = true` bị từ chối ngay **`422 BASE_SALARY_DEDUCTION_FORBIDDEN`**. Nếu người hưởng đã nghỉ việc (`H-T34`) hoặc số dư âm vượt trần chuyển kỳ (`carry_forward_cap`), hệ thống tự mở case `FINANCE_CLAWBACK_SETTLEMENT_REVIEW` giao Kế toán trưởng & HR/Pháp chế (hoặc trình `COMMISSION_CLAWBACK_WAIVER` qua `M23-F04`).
  3. **Tranh chấp trong Ứng dụng (`Commission_Disputes` — `E06`, Hoãn tự động sang `SL05b` theo `GM3-07`):** Ở `SL05b+`, `AGENCY_SALES` chỉ mở dispute trên `commission_entry_id` của chính mình; khi tranh chấp mở, gắn cờ giữ chi trả trên dòng chưa chi; khi Finance chấp thuận giải quyết (`RESOLVE_DISPUTE`), bắt buộc qua `M23-F04 (COMMISSION_ADJUSTMENT)` và ghi `Commission_Adjustments` độc lập (không sửa trực tiếp `Commission_Entries.amount`).
  4. **Nạp Đầu kỳ `CUTOVER_INFLIGHT` (`Master 9.6`):** Chạy `CUTOVER_DRY_RUN` kiểm khớp từng đồng (`422 CUTOVER_DRY_RUN_BALANCE_MISMATCH` nếu lệch dù `1 VND`) tổng hoa hồng chờ chi đầu kỳ & tổng nợ thu hồi chuyển tiếp so với biên bản Kế toán trước khi `CUTOVER_COMMIT`; gắn `source_mode = 'CUTOVER_INFLIGHT'` và `suppress_automation_on_cutover = true`.
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(POST_ADJUSTMENT | OPEN_DISPUTE | RESOLVE_DISPUTE | OPEN_CLAWBACK_SETTLEMENT_CASE | CUTOVER_DRY_RUN | CUTOVER_COMMIT, NN)",
  "finance_period_id": "uuid (NN — kỳ COMMISSION OPEN)",
  "target_closed_period_id": "uuid | null (NN khi điều chỉnh cho kỳ đã CLOSED U12)",
  "source_occurred_at": "timestamptz (UTC NN — bảo toàn thời điểm phát sinh thực tế)",
  "commission_entry_id": "uuid | null",
  "beneficiary_user_id": "uuid (NN)",
  "direction": "enum(CREDIT | DEBIT) | null (NN khi POST_ADJUSTMENT / CUTOVER_*)",
  "adjustment_category": "enum(CLAWBACK_POST_PAID | PRIOR_PERIOD_CORRECTION | PRODUCTION_COST_TRUE_UP | QUALITY_BONUS_RELEASE | DISPUTE_RESOLUTION | CLAWBACK_WAIVER | CUTOVER_OPENING_PAYABLE | CUTOVER_OPENING_DEBIT) | null",
  "recovery_mode": "enum(OFFSET_FUTURE_COMMISSION_ONLY | FINANCE_LEGAL_SETTLEMENT_CASE | WAIVED_BY_APPROVAL) | null",
  "deduct_from_base_salary": "boolean (NN — luôn bắt buộc false theo BLLĐ 2019 Điều 102/127.2; true -> 422)",
  "currency_code": "string(3) (NN)",
  "amount": "decimal_string | null (hữu hạn > 0 khi POST_ADJUSTMENT / CUTOVER_*)",
  "dispute_id": "uuid | null",
  "expected_dispute_row_version": "integer | null",
  "dispute_description": "string(2000) | null (INV-27 free-text trên Commission_Disputes)",
  "resolution_notes": "string(2000) | null (INV-27 free-text trên Commission_Disputes)",
  "approval_request_id": "uuid | null (bắt buộc NN + APPROVED khi POST_ADJUSTMENT / RESOLVE_DISPUTE có đổi tiền / CLAWBACK_WAIVER)",
  "evidence_asset_version_id": "uuid | null (bắt buộc CLEAN nếu đính kèm)",
  "cutover_control_totals": {
    "expected_opening_payable_total": "decimal_string",
    "expected_opening_debit_total": "decimal_string"
  },
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "adjustment_id": "uuid | null (Commission_Adjustments Nhóm C)",
  "dispute_id": "uuid | null (Commission_Disputes Nhóm A)",
  "dispute_status": "enum(OPEN | UNDER_REVIEW | RESOLVED_ADJUSTED | RESOLVED_REJECTED | ESCALATED_CLAWBACK_CASE) | null",
  "recovery_mode_applied": "enum(OFFSET_FUTURE_COMMISSION_ONLY | FINANCE_LEGAL_SETTLEMENT_CASE | WAIVED_BY_APPROVAL) | null",
  "carry_forward_debit_after": "decimal_string (NN)",
  "cutover_balance_matched": "boolean | null",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "actor_principal_id": "55555555-5555-4555-8555-555555555509",
  "actor_type": "USER",
  "expected_permission_version": 19,
  "idempotency_key": "idem-m10-adj-clawback-20270105-001",
  "request_hash": "d1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f61005",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1005",
  "operation": "POST_ADJUSTMENT",
  "finance_period_id": "09090909-0909-4909-8909-090909096011",
  "target_closed_period_id": "09090909-0909-4909-8909-090909096010",
  "source_occurred_at": "2026-12-18T08:00:00Z",
  "commission_entry_id": "10101010-1010-4010-8010-101010100001",
  "beneficiary_user_id": "55555555-5555-4555-8555-555555555521",
  "direction": "DEBIT",
  "adjustment_category": "CLAWBACK_POST_PAID",
  "recovery_mode": "OFFSET_FUTURE_COMMISSION_ONLY",
  "deduct_from_base_salary": false,
  "currency_code": "VND",
  "amount": "1500000",
  "dispute_id": null,
  "expected_dispute_row_version": null,
  "dispute_description": null,
  "resolution_notes": null,
  "approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee1005",
  "evidence_asset_version_id": "77777777-7777-4777-8777-777777771005",
  "cutover_control_totals": {
    "expected_opening_payable_total": "0",
    "expected_opening_debit_total": "0"
  },
  "reason": "Dieu chinh thu hoi hoa hong ky mo 01/2027 sau hoan tien mot phan cua ky da dong 12/2026 (U12/CEO-U13)"
}
```

- **Example Output:**

```json
{
  "adjustment_id": "10101010-1010-4010-8010-101010106001",
  "dispute_id": null,
  "dispute_status": null,
  "recovery_mode_applied": "OFFSET_FUTURE_COMMISSION_ONLY",
  "carry_forward_debit_after": "1500000",
  "cutover_balance_matched": null,
  "idempotent_replay": false,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1005"
}
```

---

### 2.6. `C10-P06` — `QueryCommissionPeriodCloseReadiness` (`Query RO` — Phối hợp `C09-P06 CLOSE_PERIOD`, `FA03`, `GM3-04`)

- **Mục đích:** Cổng đọc cục bộ cực nhanh trong DB để `C09-P06 CLOSE_PERIOD` (`M09-F07`) kiểm tra trạng thái sạch kỳ hoa hồng trước khi đóng `M09.Finance_Periods (ledger_kind = 'COMMISSION')` (lưu ý theo `GM3-04`: kỳ `AR_RECEIPTS` chốt độc lập và kỳ `COST_BUDGET` gọi `C17-P06`, không bị chặn chéo bởi sổ hoa hồng). Tuyệt đối không chờ I/O ngoài và không giữ DB lock chờ consumer xử lý xong (`FA03`, `DB03`).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "finance_period_id": "uuid (NN)",
  "ledger_kind": "enum(COMMISSION, NN — đóng kỳ COMMISSION gọi C10-P06 theo GM3-04)",
  "period_start": "date (ISO-8601 NN)",
  "period_end": "date (ISO-8601 NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "finance_period_id": "uuid (NN)",
  "ready_to_close": "boolean (NN — true chỉ khi mọi bộ đếm blocker == 0)",
  "pending_m09_watermark_count": "integer >= 0 (NN — số M09.AllocationCommittedOrReversed trong kỳ chưa xử lý ở M23-F12)",
  "open_blocking_disputes_count": "integer >= 0 (NN — số Commission_Disputes chặn kỳ đang mở; bằng 0 ở SL05 trước khi bật SL05b)",
  "unknown_outcome_reservations_count": "integer >= 0 (NN — số Commission_Payout_Reservations ở UNKNOWN_OUTCOME)",
  "pending_policy_entries_count": "integer >= 0 (NN — thông tin minh bạch số bản ghi đang PendingPolicy O07)",
  "blocker_codes": ["string"],
  "evaluated_at": "timestamptz (UTC NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "ledger_kind": "COMMISSION",
  "period_start": "2026-12-01",
  "period_end": "2027-01-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1006"
}
```

- **Example Output:**

```json
{
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "ready_to_close": false,
  "pending_m09_watermark_count": 2,
  "open_blocking_disputes_count": 1,
  "unknown_outcome_reservations_count": 0,
  "pending_policy_entries_count": 0,
  "blocker_codes": ["M10_PENDING_M09_ALLOCATION_WATERMARK", "M10_OPEN_BLOCKING_DISPUTE"],
  "evaluated_at": "2026-12-31T16:59:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1006"
}
```

---

### 2.7. `C10-P07` — `ListOpenCommissionDisputesForPrincipal` & `TransferCommissionDisputeOwnership` (`Query RO` + `Command RW` — `M14-F06`, `AUD-W3-M03`)

- **Mục đích:** Hỗ trợ quy trình bàn giao 2 pha chuẩn (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`) của `M14-F06` (`Offboarding / Branch Transfer / Role Change`) cho các `Commission_Disputes` & case `FINANCE_CLAWBACK_SETTLEMENT_REVIEW` đang mở (`source_subtype = 'COMMISSION_DISPUTE_OWNER'`, `rollup_resource_category = 'TASK'` trong `C14 §2.6`), đồng thời **bảo toàn bất biến `100%` `Commission_Pool_Shares`, `beneficiary_user_id` và quyền hưởng lịch sử đã khóa (`M10-AC03`, `CEO-U15`, `OC18`, `INT15`)**.
- **Input Schema:**

```json
{
  "ListOpenCommissionDisputesForPrincipalInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN — fan-out từng workspace dưới M14.BindDbTransactionContext)",
    "principal_id": "uuid (NN)",
    "expected_permission_version": "integer >= 1 (NN)",
    "correlation_id": "uuid (NN)"
  },
  "TransferCommissionDisputeOwnershipInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "offboarding_case_id": "uuid (NN)",
    "case_type": "enum(OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE, NN)",
    "from_principal_id": "uuid (NN)",
    "to_principal_id": "uuid (NN — custodian tại PHASE_1_CUSTODIAN_LOCK hoặc người nhận chính thức tại PHASE_2_CONFIRMED_HANDOVER)",
    "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER, NN)",
    "dispute_ids": ["uuid"],
    "expected_row_version_map": [
      {
        "dispute_id": "uuid (NN)",
        "expected_row_version": "integer (bigint NN — chống ghi đè mù 409)"
      }
    ],
    "expected_permission_version": "integer >= 1 (NN)",
    "idempotency_key": "string(128) (NN)",
    "correlation_id": "uuid (NN)"
  }
}
```

- **Output Schema:**

```json
{
  "ListOpenCommissionDisputesForPrincipalOutput": {
    "rollup_resource_category": "TASK",
    "m14_rollup_bucket": "TASK",
    "source_subtype": "COMMISSION_DISPUTE_OWNER",
    "open_disputes": [
      {
        "dispute_id": "uuid (NN)",
        "dispute_kind": "enum(STATEMENT_DISPUTE | FINANCE_CLAWBACK_SETTLEMENT_REVIEW, NN)",
        "legal_entity_id": "uuid (NN)",
        "due_at": "timestamptz | null (UTC)",
        "row_version": "integer (bigint NN)"
      }
    ],
    "correlation_id": "uuid (NN)"
  },
  "TransferCommissionDisputeOwnershipOutput": {
    "transferred_count": "integer >= 0 (NN)",
    "preserved_historical_pool_shares": "boolean (NN — luôn true theo M10-AC03 & OC18)",
    "idempotent_replay": "boolean (NN)",
    "correlation_id": "uuid (NN)"
  }
}
```

- **Example Input:**

```json
{
  "TransferCommissionDisputeOwnershipInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "offboarding_case_id": "14141414-1414-4141-8141-141414141007",
    "case_type": "OFFBOARD",
    "from_principal_id": "55555555-5555-4555-8555-555555555509",
    "to_principal_id": "55555555-5555-4555-8555-555555555519",
    "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
    "dispute_ids": ["10101010-1010-4010-8010-101010107001"],
    "expected_row_version_map": [
      {
        "dispute_id": "10101010-1010-4010-8010-101010107001",
        "expected_row_version": 2
      }
    ],
    "expected_permission_version": 20,
    "idempotency_key": "idem-m10-handover-dispute-7001",
    "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1007"
  }
}
```

- **Example Output:**

```json
{
  "TransferCommissionDisputeOwnershipOutput": {
    "transferred_count": 1,
    "preserved_historical_pool_shares": true,
    "idempotent_replay": false,
    "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1007"
  }
}
```

---

## 3. Sự kiện Miền (Domain Events — Qua `M23-F12.Internal_Outbox_Events` `Lane 2`)

### 3.1. Event Envelope Chuẩn `M10` (`schema_version = "1.0"`)

```json
{
  "event_id": "uuid (NN)",
  "event_type": "enum(M10.PolicySnapshotAndPoolLocked | M10.CommissionEntryPostedOrReversed | M10.CommissionStatusTransitioned | M10.CommissionPayoutReservedOrReleased | M10.CommissionPayoutSettled | M10.CommissionAdjustmentPosted | M10.CommissionDisputeOrClawbackCaseUpdated, NN)",
  "schema_version": "1.0",
  "aggregate_type": "enum(COMMISSION_POLICY_SNAPSHOT | COMMISSION_POOL | COMMISSION_ENTRY | COMMISSION_PAYOUT_RESERVATION | COMMISSION_PAYOUT_BATCH | COMMISSION_ADJUSTMENT | COMMISSION_DISPUTE, NN)",
  "aggregate_id": "uuid (NN)",
  "aggregate_version": "integer (bigint >= 1 NN)",
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "occurred_at": "timestamptz (UTC NN)",
  "correlation_id": "uuid (NN)",
  "causation_id": "uuid | null",
  "payload": {
    "reference_id": "uuid (NN)",
    "detail_note": "Object field-map sạch BOPLA/no-PII theo từng dòng sự kiện Mục 3.2 (không nhúng số tiền hoa hồng vào tiêu đề push notification)"
  }
}
```

- **Example Envelope (`M10.CommissionEntryPostedOrReversed`):**

```json
{
  "event_id": "01934da0-0000-7000-8000-000000001002",
  "event_type": "M10.CommissionEntryPostedOrReversed",
  "schema_version": "1.0",
  "aggregate_type": "COMMISSION_ENTRY",
  "aggregate_id": "10101010-1010-4010-8010-101010100001",
  "aggregate_version": 1,
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "occurred_at": "2026-12-02T02:20:25Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0903",
  "causation_id": "09090909-0909-4909-8909-090909095001",
  "payload": {
    "commission_entry_id": "10101010-1010-4010-8010-101010100001",
    "entry_key": "alloc:09095001:pool:HUNTER:user:5521:comp:BASE_COMMISSION",
    "entry_type": "BASE",
    "reverses_entry_id": null,
    "component_kind": "BASE_COMMISSION",
    "beneficiary_user_id": "55555555-5555-4555-8555-555555555521",
    "pool_kind": "HUNTER",
    "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
    "order_id": "99999999-9999-4999-8999-999999990801",
    "source_allocation_id": "09090909-0909-4909-8909-090909095001",
    "finance_period_id": "09090909-0909-4909-8909-090909096010",
    "currency_code": "VND",
    "amount": "5000000",
    "initial_status": "Preview",
    "source_mode": "LIVE"
  }
}
```

### 3.2. Danh mục 7 Sự kiện `M10` Phát hành (`Published Events` — `Lane 2`)

| Event Name | Payload cốt lõi | Consumers | Ý nghĩa & Kỷ luật xử lý |
| :--- | :--- | :--- | :--- |
| `M10.PolicySnapshotAndPoolLocked` | `policy_snapshot_id \| null`, `snapshot_state` (`FROZEN_ACTIVE \| PENDING_POLICY_FAIL_CLOSED`), `snapshot_hash_sha256 \| null`, `commission_pool_id`, `deal_id \| null`, `contract_id`, `order_id \| null`, `pool_kind`, `share_version`, `pool_status` | `M02`, **`M08`**, **`M05` (`C05` 2-Way Synced Wave 5)**, `M24-F05` | `M02` liên kết `Deals.commission_policy_snapshot_id` & **`M08` cập nhật `Contracts.commission_policy_snapshot_id`** (`DB01`/`FA01`, `GM3-03`); **`M05` đồng bộ `c10_commission_pool_id` và khóa trần quỹ `HUNTER + REFERRAL` trên `Referral_Attribution_Locks` chống double-dip (`U23-R`)**; `M24-F05` thông báo quản lý/kế toán nếu rơi vào `PENDING_POLICY_FAIL_CLOSED` (`O07`). |
| `M10.CommissionEntryPostedOrReversed` | `commission_entry_id`, `entry_key`, `entry_type` (`BASE \| REVERSE`), `reverses_entry_id \| null`, `component_kind` (`BASE_COMMISSION \| QUALITY_BONUS_COMPONENT \| HOLDBACK`), `beneficiary_user_id`, `pool_kind`, `contract_id`, `order_id`, `source_allocation_id \| null`, `finance_period_id`, `currency_code`, `amount`, `initial_status`, `source_mode` | **`M05` (`C05` 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05`, `M24-F06` | **`M05` đối chiếu trạng thái bút toán readonly cho tuyến nhân sự nội bộ (`INTERNAL_M10_COMMISSION_POOL`)**; **`M18` (`C18`) ghi nhận chi phí hoa hồng tạm tính/đảo vào `M18-F08` P&L**; `M24-F05` gửi thông báo có mục mới trên statement cho đúng `beneficiary_user_id` (**tuyệt đối không nhúng số tiền trong tiêu đề push notification BOPLA**); `M24-F06` cập nhật projection cá nhân sạch BOPLA. |
| `M10.CommissionStatusTransitioned` | `status_event_id`, `commission_entry_id`, `beneficiary_user_id`, `from_status`, `to_status`, `pending_reason_code \| null`, `finance_period_id`, `approval_request_id \| null` | **`M18` (`C18` — 2-Way Synced Wave 5)**, `M22` *(`M22-F18` — Pending Wave 6)*, `M24-F05`, `M24-F06` | `M22-F18` nhận diện các khoản đã đạt `Payable` đủ điều kiện nạp tuyến `M22_PAYROLL_ROUTE` (khi cờ `SL11` bật); **`M18` (`C18`) phân tách chi phí `Preview` vs `Earned` vs `Payable`**; `M24-F05` báo cho người hưởng/Finance khi chuyển trạng thái hoặc gặp `PendingEvidence`/`PendingCostBasis`. |
| `M10.CommissionPayoutReservedOrReleased` | `reservation_id`, `payout_batch_id \| null`, `commission_entry_id`, `beneficiary_user_id`, `route_type` (`M10_DIRECT_FINANCE \| M22_PAYROLL_ROUTE`), `reservation_status` (`RESERVED \| DISPATCHED_PENDING_P1 \| UNKNOWN_OUTCOME \| RELEASED_CANCELLED`), `reservation_ref`, `currency_code`, `reserved_amount`, `ttl_auto_release_forbidden` *(luôn `true`)* | `M22` *(`M22-F18` — Pending Wave 6)*, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05` | Đồng bộ khóa độc quyền tuyến chi trả với `M22-F18` (`H-T33`) và cập nhật trạng thái giữ chỗ chi trả trên `M18` (`C18`); bắn cảnh báo khẩn `URGENT` tới `FINANCE_APPROVER` & `HR_PAYROLL` khi `UNKNOWN_OUTCOME` (`H-T38 + BR-H16`, `INV-26`) hoặc vượt `ttl_alert_at`. |
| `M10.CommissionPayoutSettled` | `settlement_event_id`, `reservation_id`, `payout_batch_id \| null`, `commission_entry_id`, `beneficiary_user_id`, `route_type`, `settlement_mode` (`PARTIAL \| FINAL`), `currency_code`, `settled_amount`, `entry_status_after` (`PartiallyPaid \| Paid`), `finance_period_id`, `settled_at` | **`M18` (`C18` — 2-Way Synced Wave 5)**, `M22` *(`M22-F18/20` — Pending Wave 6)*, `M24-F05`, `M24-F06` | **`M18-F08` (`C18`) ghi nhận dòng tiền chi hoa hồng thực tế theo kỳ (chống cộng trùng tuyến `M22_PAYROLL_ROUTE`)**; `M22-F18/20` đóng đối soát chi trả lương/thuế TNCN; `M24-F05` thông báo tới `beneficiary_user_id` kèm deep-link kiểm ACL `M14` (không lộ số tiền ra push). |
| `M10.CommissionAdjustmentPosted` | `adjustment_id`, `commission_entry_id \| null`, `beneficiary_user_id`, `direction` (`CREDIT \| DEBIT`), `adjustment_category`, `recovery_mode` (`OFFSET_FUTURE_COMMISSION_ONLY \| FINANCE_LEGAL_SETTLEMENT_CASE \| WAIVED_BY_APPROVAL`), `finance_period_id`, `target_closed_period_id \| null`, `source_occurred_at`, `currency_code`, `amount`, `source_mode`, `suppress_automation_on_cutover` | **`M18` (`C18` — 2-Way Synced Wave 5)**, `M22` *(`M22-F18` — Pending Wave 6; chỉ thông tin đối soát, cấm tự trừ lương cơ bản `E03`)*, `M24-F05`, `M24-F06` | **`M18` (`C18`) hạch toán điều chỉnh kỳ mở giữ nguyên bất biến `Report_Snapshots` kỳ cũ (`CMO-U21`/`CEO-U23`)**; `M24-F05` thông báo cho người hưởng & Finance (bỏ qua spam khi `suppress_automation_on_cutover = true`). |
| `M10.CommissionDisputeOrClawbackCaseUpdated` | `dispute_id`, `dispute_kind` (`STATEMENT_DISPUTE \| FINANCE_CLAWBACK_SETTLEMENT_REVIEW`), `commission_entry_id \| null`, `beneficiary_user_id`, `owner_user_id`, `dispute_status`, `blocks_period_close`, `due_at \| null`, `row_version` | `M09` *(chỉ báo blocker đóng kỳ `COMMISSION`)*, `M24-F05`, `M24-F06` | `M24-F06` cập nhật `Command_Palette_Index` (`COMMISSION_DISPUTE`) sạch BOPLA (không chứa số tiền); `M24-F05` cảnh báo Finance/HR/Pháp chế khi có tranh chấp mở hoặc case thu hồi nhân sự đã nghỉ việc (`H-T34`, `E03`, `E06`). |

### 3.3. Sự kiện `M10` Lắng nghe (`Subscribed Events`)

| Event Name | Nguồn | Hành vi xử lý bắt buộc tại `M10` | Tham chiếu |
| :--- | :--- | :--- | :--- |
| `M02.DealWonHandedOff` | `M02` | Đóng băng sớm `Policy_Snapshots` (`M10-F01`) nếu `O07` đã `ACTIVE` (hoặc tạo trạng thái `PendingPolicy` khi `DRAFT`), khóa danh sách contributor đề xuất ban đầu cho pool `HUNTER`; không tự sinh bút toán tiền trước khi có thực thu từ `M09`. | [C02](M02-DEAL-WON-HANDOFF.md) |
| `M07.QuoteAccepted` | `M07` | Nhận tín hiệu báo giá đã được khách hàng chấp thuận (`quote_id`, `quote_revision_id`, `deal_id`, `agency_service_grand_total`, `client_media_pass_through_amount`) và gọi đồng bộ **`C07-P01` (`QueryAuthorizedQuoteContext(include_lines = true, include_cost_breakdown = true)`)** dưới quyền `FINANCIAL_COST_READ` để đọc `lines[].line_category` (`SERVICE \| PRODUCTION \| MEDIA_PASS_THROUGH`), `revision.cost_basis_status` (`VERIFIED \| PARTIAL_MANUAL \| UNKNOWN`) và `lines[].cost_unit_snapshot` (`RV18`). | [C07](M07-QUOTE-COMMITMENT.md) |
| `M08.ContractLinkedToDeal`, `M08.ContractActivated`, `M08.OrderScheduleCommitted`, `M08.TerminationSettlementApproved` | `M08` | Khi `ContractLinkedToDeal` & `ContractActivated`: liên kết `deal_id <-> contract_id` và kích hoạt hiệu lực hợp đồng (`service_model`, `suppress_automation_on_cutover`). Khi `OrderScheduleCommitted`: ràng buộc `Policy_Snapshots` + `Commission_Pools` vào `(contract_id, order_id, order_code, payment_milestones[].order_line_components_json)` (hoặc tra cứu qua **`C08-P01 QueryAuthorizedContractContext`**). Khi `TerminationSettlementApproved`: giữ nguyên hoa hồng đã hợp lệ theo `minimum_commitment` (`RV06`); tuyệt đối không tự clawback khi chưa có `M09.AllocationCommittedOrReversed (REVERSE)` hoặc lệnh `C10-P05` đã duyệt. | [C08](M08-START-AUTHORIZATION.md) |
| **`M09.AllocationCommittedOrReversed`** *(Nguồn Sổ cái Duy nhất — Đọc `6` Trường Phẳng & Chống Đảo trùng `200%`)* | `M09` | **Khi `entry_type = 'ALLOCATE'` (`GM3-03`):** đọc trực tiếp **`6` trường phẳng** của payload (`service_net`, `production_net`, `media_net`, `tax_component`, `other_component`, `eligible_service_net` — không dùng mảng con); kiểm tra bộ lọc kinh tế (`opening_balance_no_live_commission = true` hoặc `line_category = 'MEDIA_PASS_THROUGH'` hoặc `economic_scope = 'CLIENT_MEDIA_PASS_THROUGH'` hoặc `(service_net = 0 AND production_net = 0)` $\rightarrow$ `NO-OP` `M10-AC01`/`U10`/`CEO-U12`); xác định `eligible_basis_amount` (`SERVICE -> service_net` khớp `eligible_service_net`; `PRODUCTION -> EXCLUDED: 0 \| PERCENT_OF_REVENUE: production_net \| PERCENT_OF_GROSS_MARGIN: max(0, production_net - allocated_verified_production_cost)` hoặc dừng ở `PendingCostBasis` `RV18`, loại bỏ `media_net`, `tax_component`, `other_component`); idempotent theo `entry_key` (`M10-AC02`/`U11`); nếu `O07` `DRAFT` ghi bản ghi vết `:trace:PENDING_POLICY` (`amount = 0`, `policy_snapshot_id = null`); nếu `ACTIVE` tính `Preview <= 60s` áp `Largest Remainder` (`RV09`). **Khi `entry_type = 'REVERSE'` (NGUỒN ĐẢO DUY NHẤT & Hybrid Split bảo vệ `locked_inflight_reserved` — `GM3-03`, `AUD-W3-H09`, `INV-26`):** idempotent theo `source_reversal_allocation_id`; kiểm tra trần thu hồi lũy kế `total_clawback_required <= base_amount - SUM(prior_reversals) - SUM(prior_clawback_debits)` (`422 REVERSAL_EXCEEDS_EFFECTIVE_AMOUNT` nếu vượt `M10-AC04`) và áp **Hybrid Split**: tính `unpaid_amount = base_amount - SUM(prior_reversals) - settled_amount` và **`reversable_unpaid_cap = max(0, unpaid_amount - locked_inflight_reserved)`** (trừ toàn bộ khoản reservation đang ở trạng thái **`DISPATCHED_PENDING_P1 \| UNKNOWN_OUTCOME \| m22_payroll_run_locked`**); trong kỳ `COMMISSION OPEN`, phần đảo trực tiếp `unpaid_reversible_amount = min(total_clawback_required, reversable_unpaid_cap)` ghi vào `Commission_Entries (REVERSE)` (chỉ thu hồi trên `RESERVED` chưa gửi/khóa), còn phần chênh lệch còn thiếu `settled_or_locked_clawback_amount = total_clawback_required - unpaid_reversible_amount` (hoặc toàn bộ khi kỳ gốc đã `CLOSED`) đẩy sang bút toán `Commission_Adjustments (DEBIT, CLAWBACK_POST_PAID)` ở kỳ `COMMISSION` đang `OPEN` kế tiếp để bảo toàn tuyệt đối bất biến `effective_payable_net >= settled + active_reserved` (`U12`/`CEO-U13`/`H-T34`). | [C09](M09-ALLOCATION-REFUND-EVENTS.md) |
| **`M09.RefundReservedOrConfirmed`** *(Chỉ Quản lý Cờ Hold — Cấm Ghi Sổ Đảo Trùng)* | `M09` | **Tuyệt đối không tạo `Commission_Entries (REVERSE)` hay `Commission_Adjustments (DEBIT)` từ sự kiện này** (tránh đảo `200%`). Khi `refund_kind = 'UNALLOCATED_SURPLUS'` $\rightarrow$ **`NO-OP` (`FA05`)**. Khi `refund_kind = 'ALLOCATED_REVERSAL'` và `reservation_status IN ('RESERVED', 'DISPATCHED_PENDING_P1', 'UNKNOWN_OUTCOME')` $\rightarrow$ gắn cờ **`PAYOUT_HOLD_REFUND_PENDING`** lên các `Commission_Entries` chưa `Paid` thuộc `allocation_id` đó (chặn duyệt/chi sớm). Khi `RELEASED_REJECTED` hoặc `CONFIRMED` (đã đối khớp `reversal_allocation_id` ở sự kiện trên) $\rightarrow$ gỡ cờ hold tương ứng. | [C09](M09-ALLOCATION-REFUND-EVENTS.md) |
| `M09.FinancePeriodClosed` | `M09` | Ghi nhận mốc đóng băng kỳ `COMMISSION` (`ledger_kind = 'COMMISSION'`); tự động định tuyến mọi sự kiện phân bổ đảo/điều chỉnh đến muộn liên quan tới kỳ đó sang kỳ `COMMISSION OPEN` kế tiếp (`U12`, `CEO-U23`). | [C09](M09-ALLOCATION-REFUND-EVENTS.md) |
| **`M17.ActualCostRecordedOrReversed`** *(Giá vốn & True-up `PRODUCTION` — `RV18`, `CMO-U17`)* | `M17` | Chỉ xử lý khi `cost_category = 'PRODUCTION'` (các `cost_category` khác là `NO-OP` tại `M10`): đọc `cost_actual_entry_id` (làm `verified_production_cost_ref_id`), `contract_id`, `order_id`, `order_line_id`, `currency_code`, `accounting_date`, `reference_closed_period_id`, `entry_type` (`STANDARD_ACTUAL \| FINAL_SETTLEMENT \| TRUE_UP_DELTA \| REVERSAL`), `entry_direction` (`DEBIT \| CREDIT`), `actual_amount`, `cost_basis_status`, và **tự ánh xạ `accounting_date` vào kỳ `M09.Finance_Periods (ledger_kind = 'COMMISSION')` đang `OPEN`** qua `C09-P08 AcquireOpenFinancePeriodFence (ledger_kind = 'COMMISSION', SELECT ... FOR KEY SHARE)` (**tuyệt đối không phụ thuộc `finance_period_id` của sổ `COST_BUDGET` bên `M17`**; nếu kỳ `COMMISSION` chứa `accounting_date` đã `CLOSED` hoặc có `reference_closed_period_id`, định tuyến vào kỳ `COMMISSION OPEN` kế tiếp). Nếu dòng `PRODUCTION` (`PERCENT_OF_GROSS_MARGIN`) đang ở `PendingCostBasis` thì chèn Superseding Entry `BASE` chính thức (`amount > 0`) và xét `Preview -> Earned` (`RV18`); nếu là biến động chi phí sau chốt (`TRUE_UP_DELTA` / `REVERSAL`) thì ghi `Commission_Adjustments (PRODUCTION_COST_TRUE_UP)` idempotent theo `cost_actual_entry_id` ở kỳ `COMMISSION OPEN` (`CMO-U17`). | [C17](M17-MEDIA-FUNDING-EVENTS.md) |
| `M16.DeliverableAccepted` | `M16` | Cập nhật bằng chứng nghiệm thu (`deliverable_id`, `acceptance_id`, `accepted_at`) cho các dòng `Commission_Entries` đang ở `PendingEvidence` (phần phụ thuộc nghiệm thu của `M10-F04`); không tự duyệt chi trả (`M10-F05`). | [C16](M16-TASK-CORE-COMMANDS.md) |
| `M12.QualityGateEvidenceEvaluated` | `M12` | Tiếp nhận tín hiệu đánh giá chất lượng/CSAT cho `QUALITY_BONUS_COMPONENT` / `HOLDBACK` (giữ `OFF` ở `SL05` theo `GM3-07`, đối chiếu `[OPEN-GAP: GAP-M10-02]` & `[OPEN-GAP: GAP-M12-03]`): khi `quality_evidence_status == 'NO_SURVEY_RESPONSE'` hoặc thiếu phản hồi giữ cứng **`PendingEvidence`**, tuyệt đối không mặc định `quality_factor = 1.0` hay tự cho 100% khi khách im lặng (`CEO-U16`, `RV18`, `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`). | [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) |
| `M05.ReferralAttributionLockedOrAmended`, `M05.ReferralRewardPostedOrReversed` | `M05` | Đồng bộ `attribution_lock_id`, `beneficiary_route` (`INTERNAL_M10_COMMISSION_POOL` vs `EXTERNAL_M05_REWARD_LEDGER`) vào `C10-P02` (tắt cứng ở `SL05` theo `GM3-07`, mở ở `SL07` Wave 5): tuyến nội bộ gọi `LOCK_POOL_SHARES`, tuyến đối tác/khách ngoài gọi `RESERVE_EXTERNAL_REFERRAL_CAP` (`shares = []`, `share_sum_verified = null`, truyền `external_referral_pool_reserved_ratio` cho `PERCENT_ELIGIBLE_SERVICE_NET` hoặc `external_referral_fixed_cap_amount` + `currency_code` cho `FIXED_MILESTONE`), khóa trần tổng chi phí thu hút kết hợp `HUNTER + REFERRAL` hai chiều bất kể `M05` hay `M10` khóa trước (`U23-R`, `H-T33`, `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`). | [C05](M05-REFERRAL-LOYALTY-EVENTS.md) |
| `M22` Payroll & Offboarding (`hr.payroll.locked.v1`, `hr.salary.settled.v1`, `hr.offboarding.effective.v1`) *(Stub — Pending Wave 6)* | `M22` *(Wave 6)* | Khi bật `SL11`: đồng bộ chốt/chi lương `M22_PAYROLL_ROUTE` qua `C10-P04` (`H-T33`, `H-T38 + BR-H16`; khi nhận `hr.payroll.locked.v1` bật cờ `m22_payroll_run_locked = true` bảo vệ trong Hybrid Split `GM3-03`); khi `hr.offboarding.effective.v1` hiệu lực, giữ nguyên quyền hưởng lịch sử (`OC18`, `H-T34`) và tự động chuyển khoản `DEBIT` vượt trần / không còn hoa hồng bù trừ sang case `FINANCE_CLAWBACK_SETTLEMENT_REVIEW` (`E03`). | [M22](../modules/M22-HUMAN-RESOURCES.md) *(Pending Wave 6)* |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | `M14` | Thu hồi cache BOPLA/legal-entity scope (`client_version > db_version -> 401`); bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER`) các `Commission_Disputes` đang mở qua `C10-P07` (`source_subtype = 'COMMISSION_DISPUTE_OWNER'`) mà **tuyệt đối không thay đổi `Commission_Pool_Shares` hay quyền hưởng lịch sử (`M10-AC03`, `CEO-U15`, `OC18`, `INT15`)**. | [C14](M14-PRINCIPAL-ACCESS-DECISION.md) |
| `M19.OutboundDispatchResulted` | `M19` | Khóa tắt cứng ở `SL05` (`ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF`); khi bật `P1`, cập nhật trạng thái lệnh chi ngân hàng (`ACCEPTED -> SETTLE_PAYOUT`; `UNKNOWN_OUTCOME -> khóa vĩnh viễn Commission_Payout_Reservations` `H-T38 + BR-H16`, `INV-26`). | [C19](M19-DURABLE-INGEST-OUTBOX.md) |
| `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged` | `M20` | **`INV-27` (`Lane 3`):** Worker `privacy_erasure_system_role` lấy khóa dòng **`SELECT ... FOR UPDATE`** chỉ trên **`2` bảng `Nhóm A`** (`Commission_Disputes.description / resolution_notes`, `Payout_Batches.notes`; tuyệt đối không chạm `4` bảng `Nhóm C` `Redact-Before-Insert` và **bảo toàn `100%` số tiền, thuế TNCN, quyền hưởng lịch sử**): nếu vướng `cardinality(active_legal_hold_ids) > 0` hoặc còn lưu trữ kế toán/lao động (`CONTRACT_ACCOUNTING` / `HRM_RECORD`) thì nối `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`; nếu hết ràng buộc thì scrub ghi chú tự do, nối `redacted_deletion_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc & tính `redacted_content_sha256`. Khi `LegalHoldChanged` phát `ACTIVE/RELEASED`, hệ thống cập nhật `active_legal_hold_ids[]` trên các bảng `Nhóm A` liên kết (`Commission_Pools`, `Commission_Payout_Reservations`, `Commission_Disputes`, `Payout_Batches` — riêng `COMMISSION_ENTRY` và `COMMISSION_ADJUSTMENT` là bảng `Nhóm C Append-Only` nên không `UPDATE` trực tiếp mà đọc hợp nhất qua bảng `Nhóm A` liên kết & `M14.Legal_Hold_Scope_Registry`) và quét xóa bù `pending_erasure_ledger_ids[]`. | [C20](M20-SUPPRESSION-PRIVACY-GATE.md) |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | `M23` | Mở khóa sau kiểm CAS `row_version` cho `7` `action_type` của `M10` (`COMMISSION_POLICY_SNAPSHOT_OVERRIDE`, `COMMISSION_POOL_SHARE_CHANGE`, `COMMISSION_PAYABLE_APPROVAL`, `COMMISSION_PAYOUT_BATCH_APPROVAL`, `COMMISSION_ADJUSTMENT`, `COMMISSION_UNKNOWN_OUTCOME_OVERRIDE`, `COMMISSION_CLAWBACK_WAIVER`); mở sử dụng chứng từ UNC/dispute khi `CLEAN`; đóng/mở đồng bộ UI/API/Worker cho `ENABLE_M10_COMMISSION_ENGINE`, `ENABLE_M10_DIRECT_PAYOUT_BANK_P1`, `ENABLE_M10_M22_PAYROLL_ROUTE`. | [C23](M23-PLATFORM-GOVERNANCE-OUTBOX.md) |

---

## 4. Ma trận Kiểm thử Hợp đồng (Contract Test Matrix — `Not Run`)

| Test ID | Port / Event | Điều kiện & Trường hợp biên | Kết quả kỳ vọng (Contract Assertion) | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `C10-T01` | `C10-P01` | (a) `AGENCY_SALES` A gửi `beneficiary_user_id = B` để đọc bảng kê đồng nghiệp; (b) `PORTAL_CLIENT` gọi `C10-P01` mở bảng kê hợp đồng của mình (`CEO-U17`, `Master L904`) | (a) Bị chặn `403 FORBIDDEN` hoặc ép `SELF_ONLY_MASKED` chỉ trả dòng của A, ẩn hoàn toàn tỷ trọng/số tiền đồng nghiệp; (b) `PORTAL_CLIENT` bị chặn cứng `404 RESOURCE_NOT_FOUND_OR_DENIED` | `Not Run` |
| `C10-T02` | `C10-P02` | (a) `O07` `M23.Policy_Versions` ở trạng thái `DRAFT`; (b) Sửa tỷ lệ `M23.Policy_Versions` v2 sau khi Deal cũ đã đóng băng `Policy_Snapshots` v1 (`DB01`, `FA01`, `E01`) | (a) Trả `snapshot_state = PENDING_POLICY_FAIL_CLOSED`, chặn chuyển `Preview -> Payable` bằng `422 POLICY_SNAPSHOT_PENDING`; (b) Bản ghi cũ giữ nguyên `Policy_Snapshots` v1 & `snapshot_hash_sha256`, không bị đổi theo v2 | `Not Run` |
| `C10-T03` | `C10-P02` | (a) Gửi `LOCK_POOL_SHARES` với tổng tỷ trọng `0.950000` hoặc `1.100000`; (b) Sửa tỷ trọng đã khóa khi thiếu `M23-F04 APPROVED` (`E02`, `M10-AC03`); (c) `M05` gọi `RESERVE_EXTERNAL_REFERRAL_CAP` (`shares = []`, `referral_attribution_ref_id NN`) với `external_referral_pool_reserved_ratio` (`PERCENT_ELIGIBLE_SERVICE_NET`) hoặc `external_referral_fixed_cap_amount` + `currency_code` (`FIXED_MILESTONE`) theo cả hai thứ tự (`M05` khóa trước `M10` và `M10` khóa trước `M05`, `U23-R`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`) | (a) Từ chối `422 POOL_SHARE_SUM_INVALID`; (b) Từ chối `422 APPROVAL_REQUIRED_M23_F04`; khi có duyệt tạo `share_version = 2` mà bảo toàn quyền hưởng lịch sử `share_version = 1`; (c) Chấp nhận `shares = []` và trả `share_sum_verified = null` khi trong trần `U23-R`; từ chối `422` khi thiếu `referral_attribution_ref_id`, sai quantum tiền tệ `VND` hoặc vượt trần kết hợp `HUNTER + REFERRAL` ở bất kỳ thứ tự khóa nào | `Not Run` |
| `C10-T04A` | `M09.AllocationCommittedOrReversed` (`200 OK` 6 Flat Fields & Replay) | (a) Nhận phân bổ `6` trường phẳng gồm `service_net = 50.000.000`, `media_net = 30.000.000`, `tax_component = 5.000.000`, `eligible_service_net = 50.000.000` và chia `3` người tỷ trọng `1/3` (`U10`, `RV09`); (b) Replay sự kiện `100` lần (`M10-AC02`, `U11`, `INV-28`) | (a) Tính đúng trên `50.000.000 SERVICE` (`MEDIA/VAT = 0`), chia `Largest Remainder` khớp từng `VND` theo `tie_break_key`; (b) `99` lần replay trả `NO-OP` qua `entry_key` unique, tổng hoa hồng không nhân đôi | `Not Run` |
| `C10-T04B` | `M09.*` Exclusion & `422` Guards | Nhận sự kiện: (a) chỉ `MEDIA_PASS_THROUGH` (`CEO-U12`, `M10-AC01`), (b) `Obligation_Adjustments` Write-off (`CEO-U14`, `RV07`), (c) `InvoiceAllocationLinked` (`CEO-U11`), (d) `opening_balance_no_live_commission = true`, (e) `NaN`/`500.5 VND` (`DB04`, `FA06`, `INV-28`) | (a)–(d) Tạo `0` bút toán hoa hồng mới (`NO-OP`); (e) Bị chặn trước cast `422 CURRENCY_OR_QUANTUM_REJECTED` | `Not Run` |
| `C10-T05` | `C10-P03` & `M17.ActualCostRecordedOrReversed` (`CEO-U16`, `RV18`, `M10-F05`) | (a) Khách chưa trả lời khảo sát CSAT `M12` sau `15` ngày (`CEO-U16`); (b) Thiếu chi phí `PRODUCTION` xác minh sau đó nhận `M17.ActualCostRecordedOrReversed (cost_category = 'PRODUCTION', accounting_date)` (`RV18`); (c) Approver cố sửa `Commission_Entries.amount` trong bước duyệt (`M10-F05`) | (a) `BASE_COMMISSION` chạy bình thường, riêng `QUALITY_BONUS_COMPONENT` giữ `PendingEvidence` (không mặc định `1.0`); (b) Giữ `PendingCostBasis` rồi tự map `accounting_date` vào kỳ `COMMISSION OPEN` chèn Superseding Entry; (c) Chặn `422 IMMUTABLE_ENTRY_AMOUNT` | `Not Run` |
| `C10-T06A` | `C10-P04` (`200 OK` `P0` Direct Payout) | `SL05 PG-First`: Finance gọi `CREATE_PAYOUT_BATCH` (`entry_ids[]`, `commission_entry_id = null`, `reservation_ref = null`), duyệt `M23-F04`, gọi `RESERVE_PAYOUT` (`M10_DIRECT_FINANCE`) rồi `SETTLE_PAYOUT` 2 đợt (`PARTIAL` `60%` + `FINAL` `40%`) kèm UNC `CLEAN` (`INV-28`) | `200 OK`, ghi `Payout_Settlement_Events` (`Nhóm C`), chuyển `Payable -> PartiallyPaid -> Paid`, `remaining_payable_after = 0`, phát `M10.CommissionPayoutSettled` | `Not Run` |
| `C10-T06B` | `C10-P04` (`409` Exclusive Route Race `H-T33`) | `M10_DIRECT_FINANCE` và `M22-F18` (`M22_PAYROLL_ROUTE` khi cờ `SL11` bật) gọi `RESERVE_PAYOUT` đồng thời trên cùng `commission_entry_id` (`H-T33`, `BR-H16`, `CONTRACT-L3063`, `INV-28`) | Đúng `1` tuyến thắng `200 OK`; tuyến còn lại nhận `409 PAYOUT_ROUTE_ALREADY_RESERVED`; tuyệt đối không chi trả trùng trên cả hai tuyến | `Not Run` |
| `C10-T07` | `C10-P04` (`H-T38 + BR-H16` `UNKNOWN_OUTCOME` & Flag `OFF`) | (a) Chi trả rơi vào `UNKNOWN_OUTCOME` và trôi qua `ttl_alert_at`, cố gọi `RELEASE_RESERVATION` không có `M23-F04 Override`; (b) Gọi `DISPATCH_BANK_P1` hoặc `M22_PAYROLL_ROUTE` khi cờ `SL05` đang `OFF` (`H-T38`, `BR-H16`, `INV-26`) | (a) Reservation giữ vĩnh viễn `UNKNOWN_OUTCOME` (`ttl_auto_release_forbidden = true`), từ chối `409 PAYOUT_RESERVATION_LOCKED_UNKNOWN_OUTCOME`; (b) Chặn `422 CAPABILITY_DISABLED_P1_OFF` | `Not Run` |
| `C10-T08A` | `C10-P05` & `M09` (`200 OK` Hybrid Split, Anti-Double-Reversal & `U12`/`H-T34`) | (a) Nhận `M09.RefundReservedOrConfirmed (RESERVED)` rồi `M09.AllocationCommittedOrReversed (REVERSE)` trên entry đang có `locked_inflight_reserved` (`UNKNOWN_OUTCOME`) hoặc đã `Paid` ở kỳ `12/2026 CLOSED` (`CEO-U13`, `U12`, `H-T34`, `INV-26/28`) | (a) `RefundReservedOrConfirmed` không ghi bút toán đảo; `AllocationCommittedOrReversed (REVERSE)` áp `reversable_unpaid_cap = max(0, unpaid_amount - locked_inflight_reserved)` bảo toàn `effective_payable_net >= settled + active_reserved`, đẩy phần vượt / đã `Paid` vào `Commission_Adjustments (DEBIT)` ở kỳ `01/2027 OPEN` (`OFFSET_FUTURE_COMMISSION_ONLY`) | `Not Run` |
| `C10-T08B` | `C10-P05` (`422` `M10-AC04` & `E03` Labor Guard) | (a) Gửi đảo phần lớn hơn số còn hiệu lực (`M10-AC04`); (b) Gửi `deduct_from_base_salary = true` khi thu hồi hoa hồng (`E03` BLLĐ 2019 Điều `102/127.2`, `INV-28`) | (a) Từ chối `422 REVERSAL_EXCEEDS_EFFECTIVE_AMOUNT`; (b) Từ chối `422 BASE_SALARY_DEDUCTION_FORBIDDEN` | `Not Run` |
| `C10-T09` | `C10-P05` (`Commission_Disputes` & `CUTOVER_INFLIGHT`) | (a) Sales mở dispute trên dòng của mình (`SL05b+`), Finance giải quyết qua `M23-F04`; (b) Chạy `CUTOVER_DRY_RUN` lệch `1 VND` rồi khớp `100%` chạy `CUTOVER_COMMIT` (`E06`, `Master 9.6`) | (a) Gắn cờ hold khi mở, tạo `Commission_Adjustments` độc lập khi chấp thuận (không sửa `Commission_Entries.amount`); (b) Lệch `1 VND` chặn `422 CUTOVER_DRY_RUN_BALANCE_MISMATCH`, khớp mới commit với `suppress_automation_on_cutover = true` | `Not Run` |
| `C10-T10A` | `C10-P06` & `C09-P08` (`200 OK` Period Close Clean) | `M09` gọi `C10-P06 (ledger_kind = 'COMMISSION')` khi `pending_m09_watermark_count = 0`, `open_blocking_disputes_count = 0`, `unknown_outcome_reservations_count = 0` (`FA02`, `FA03`, `INV-28`) | Trả `200 OK`, `ready_to_close = true`, cho phép `C09-P06 CLOSE_PERIOD` đóng kỳ `COMMISSION` an toàn | `Not Run` |
| `C10-T10B` | `C10-P06` & `C09-P08` (`409` Period Race & Blocker `FA02/03`) | (a) `T1` (`M10-F05` giữ `FOR KEY SHARE` qua `C09-P08 AcquireOpenFinancePeriodFence`) đua với `T2` (`C09-P06 CLOSE_PERIOD` lấy `FOR UPDATE`); (b) Gọi `C10-P06` khi còn `pending_m09_watermark_count = 2` (`FA02`, `FA03`, `INV-28`) | (a) Không deadlock; nếu `T2` đóng trước thì `T1` nhận `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`; (b) `C10-P06` trả tức thời `ready_to_close = false` để `C09-P06` nhả DB lock ngay trả `409 PERIOD_CLOSE_PENDING_PREREQUISITES` | `Not Run` |
| `C10-T11` | `C10-P07` (`M14-F06` Offboarding Handover) | Sales/Finance nghỉ việc còn `1` `Commission_Disputes` mở và `5` `Commission_Pool_Shares` lịch sử đã khóa (`M10-AC03`, `CEO-U15`, `OC18`, `INT15`) | `C10-P07` chuyển giao 2 pha (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`) `Commission_Disputes` vào bucket `TASK` (`source_subtype = 'COMMISSION_DISPUTE_OWNER'`), `preserved_historical_pool_shares = true`, `100%` quyền hưởng lịch sử giữ nguyên | `Not Run` |
| `C10-T12` | `M20.SubjectErasureExecuted` & `LegalHoldChanged` (`INV-27`) | Xóa PII đa chủ thể nối tiếp trên `Commission_Disputes.description` & `Payout_Batches.notes` khi còn `Legal_Hold` / lưu trữ kế toán vs sau khi hết ràng buộc (`INV-27`) | Khi còn ràng buộc ghi `pending_erasure_ledger_ids[]`; khi đủ điều kiện chạy `Lane 3 SELECT ... FOR UPDATE`, giữ nguyên `content_sha256` gốc, tính `redacted_content_sha256`, bảo toàn `100%` số tiền & `4` bảng `Nhóm C` | `Not Run` |
