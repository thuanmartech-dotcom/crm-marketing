# Public Contract: M09 — AR Obligations, Receipts, Allocations, Refunds & Period Close (`C09`)

> **Tài liệu này là Public Contract ranh giới giữa `M09` (`Nghĩa vụ thu, Nhận tiền, Phân bổ, Hoàn tiền & Đối soát`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M09-ALLOCATION-REFUND-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(Đã khóa quyết định `BLK-M09-01..05` & `GM3-01..10` theo `DEC-20261122-WAVE3-GRILL-ME` và ký duyệt đồng loạt tại Phiên 2 `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122` sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`; tham số `Luồng C v2` giữ `Fail-Closed` trong `M23.Policy_Versions = DRAFT`; `Documentation-Only`)*
- **Producer:** `M09` ([M09-AR-RECEIPTS-RECONCILIATION.md](../modules/M09-AR-RECEIPTS-RECONCILIATION.md))
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v2)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `M09-Stage1-2-20261119 (BLK-M09-01..05 Option A); M10-Stage1-2-20261122 (BLK-M10-01 Light-Sync C09-P08 & C10-P06); M17-Stage1-2-20261122 (BLK-M17-01 Light-Sync C09-P08 & C17-P06); CR-20261122-M09-AR-FINANCE-ALIGNMENT; CR-20261122-WAVE3-BACKSYNC-CLOSING; ADR-002..007; ADR-009; INV-01..28; DEC-20261118-WAVE1-2-GRILL-ME; DEC-20261122-WAVE3-GRILL-ME; OWNER-SIGNOFF-WAVE3-REVIEWED-20261122; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261122-M12-GRILL-ME; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261206-STEP21-CLARIFY-GATE; CR-20261206-STEP21-M21-M22-ALIGNMENT`
- **Approved_At:** `2026-11-22`
- **Consumers:** `M08` (`Reviewed (Conditional)` — [C08](M08-START-AUTHORIZATION.md)), **`M10` (`Reviewed (Conditional)` — [C10](M10-COMMISSION-PAYOUT-ROUTE.md) 2-Way Synced Wave 3)**, **`M17` (`Reviewed (Conditional)` — [C17](M17-MEDIA-FUNDING-EVENTS.md) 2-Way Synced Wave 3)**, `M01`, `M14`, `M16`, `M19`, `M20`, `M23`, `M24`; **`M11` (`Draft — Surface Frozen` — [C11](M11-TICKET-SLA-EVENTS.md) 2-Way Synced Wave 4 — khoanh nhắc nợ tranh chấp hóa đơn `C09-P04` `CEO-U24` & chuyển thực thi đề xuất hoàn tiền/credit đã duyệt sang `C09-P05` `M11-AC04`)**; **`M12` (`Draft — Surface Frozen` — [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` — giữ chỗ & xác nhận hoàn tiền/đền bù goodwill `Recovery_Promises_And_Remedies` qua `C09-P05` sau duyệt `M23-F04` `M12-AC02`, `CX-U16`)**; **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)**; **`M05` (`Draft — Surface Frozen` — [C05](M05-REFERRAL-LOYALTY-EVENTS.md) 2-Way Synced Wave 5 — Single Ledger Source `Scope 2`, khóa kỳ chung `C09-P08 COMMISSION` & kiểm sẵn sàng đóng kỳ `C05-P08`)**; **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5 — Single Cash-Collected & Period Close Freeze Source cho `M18-F08` P&L)**; **`M22` (`Draft_Complete` — [C22](M22-HRM-PAYROLL-EVENTS.md) 2-Way Synced Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT` — `M22-F20` khóa kỳ `C09-P08 PAYROLL_DISBURSEMENT` & cổng sẵn sàng đóng kỳ `C22-P01`)**
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL05 PG-First MVP Thin-Slice (15 -> 11 Active Tables)` + `SL04 Deposit Signal`

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai quản trị Sổ cái Phải thu (`Payment_Obligations`, `Obligation_Adjustments` — không sinh `MEDIA_PREFUND` cho dòng `CLIENT_DIRECT_PAY` từ `M08`), Tài khoản Ngân hàng Pháp nhân (`Bank_Accounts` — tách cứng khỏi `M22.Employee_Bank_Accounts` theo `O04`/`GAP-M14-04`), Thu nhận Bằng chứng & Giao dịch Tiền mặt/Chuyển khoản (`Bank_Statement_Import_Batches` hoãn `P1`, `Payment_Evidence`, `Payments` với `4` trục trạng thái độc lập, `Reconciliation_Cases`), Phân bổ Thực thu (`Payment_Allocations` — ánh xạ chuẩn `POST /v1/payments/{id}/allocate` `CONTRACT-L0267`, khóa nghĩa trung lập `eligible_service_net` và `Single Ledger Source` cho `M10` & `M17`), Đối chiếu Hóa đơn ERP & Phân loại Short-payment (`External_Invoice_Records`, `Invoice_Lines`, `Invoice_Allocation_Links` hoãn ở `SL05` dưới `ENABLE_M09_INVOICE_MAPPING = OFF` — không làm tăng cash/commission `CEO-U11`; áp `Safe Default Pilot` `VERIFIED_BANK_FEE <= 200.000 VND` theo `GM3-08`), Hoàn tiền có Giữ chỗ (`Refund_Reservations` tách hoàn dư `allocation_id IS NULL` vs hoàn đã phân bổ `allocation_id NN`, giữ vĩnh viễn khi `UNKNOWN` `RV08`), và Đóng kỳ Kế toán `4` sổ kỳ độc lập (`Finance_Periods.ledger_kind = AR_RECEIPTS \| COMMISSION \| COST_BUDGET \| PAYROLL_DISBURSEMENT`, `Finance_Period_Close_Snapshots`, `Payment_Lifecycle_Events`). `M09` **không** sở hữu hợp đồng/lịch thương mại gốc (`M08`), **không** tính công thức hoa hồng (`M10`), **không** quản lý hạn mức quỹ Media 5-tuple (`M17` giữ SSoT từ `SL05`), **không** quản lý tài khoản lương cá nhân (`M22`), và vận hành `SL05 PG-First` trên `11/15` bảng active (`GM3-07`) với `BANK_API`, `ERP_MISA` & `REFUND_GATEWAY` tắt cứng ở `P0`. |
| **2. Actor/scope** | Con người nội bộ (`FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `CEO_OWNER`, `OPS_MANAGER`, `AGENCY_SALES`, `ACCOUNT_MANAGER`) gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) kèm `branch_id`, `legal_entity_id`, `business_line_id`. **Phân tách thẩm quyền nghiêm ngặt (`U09`, `CEO-U10`):** chỉ `FINANCE_ACCOUNTING` có quyền xác nhận thu tiền, phân bổ, đối chiếu hóa đơn, lập hoàn tiền & đóng kỳ trong đúng `legal_entity_id` được cấp; `AGENCY_SALES` chỉ được gửi `Payment_Evidence (REFERENCE_ONLY)` + đề xuất khớp (`PROPOSE_MATCH`), bị chặn `403 FINANCE_ONLY` khi thử xác nhận tiền/cọc; `PORTAL_CLIENT` chỉ đọc tóm tắt công nợ & biên nhận đã publish theo `M14.Contract_Workspace_Grants` (Server DTO loại bỏ 100% số tài khoản ngân hàng nội bộ, thông tin bên trả hộ và bút toán pháp nhân khác). Internal services (`M08`, `M10`, `M11`, `M12`, `M14`, `M17`, `M18`, `M19`, `M20`, `M23`, `M24`) dùng `SERVICE_PRINCIPAL` (trong đó `M11` được ủy quyền gọi `C09-P01` tra cứu nghĩa vụ và gọi `C09-P04` riêng nhánh `operation = 'RECORD_OR_RESOLVE_INVOICE_DISPUTE'` với `dispute_active = true` để khoanh nhắc nợ `CEO-U24`; thao tác gỡ tranh chấp `dispute_active = false` hoặc điều chỉnh công nợ vẫn khóa độc quyền cho `FINANCE_ACCOUNTING`; `M11` & `M12` chỉ liên kết `C09-P05` giữ chỗ/xác nhận hoàn tiền/credit **sau khi đã có quyết định `APPROVED` của `M23-F04`**). |
| **3. Preconditions** | (1) Phiên DB đã gắn đủ `6` GUC `FORCE RLS` và kiểm `expected_permission_version` (rollback `client_version > db_version -> 401`). (2) Kiểm tra số học nghiêm ngặt **trước khi cast (`DB04`, `FA06`)**: mọi số tiền dạng decimal string hữu hạn (`numeric(18,2)` / `numeric(18,4)`), chặn `NaN`/`Infinity`/`-Infinity`, kiểm `CURRENCY_ALLOWLIST` (`ACTIVE`) và quantum tiền tệ (`VND` bắt buộc nguyên đồng; mọi ngoại tệ ngoài `VND` khi `GAP-M09-01` chưa `ACTIVE` trả `422 CURRENCY_OR_QUANTUM_REJECTED`). (3) Khớp chặt `(tenant_id, workspace_id, legal_entity_id, currency_code)` trên mọi lệnh phân bổ/liên kết hóa đơn (`CEO-U10` -> `422 LEGAL_ENTITY_MISMATCH`). (4) Mọi chứng từ tải lên (`bank_statement_asset_version_id`, `unc_asset_version_id`, `third_party_proof_asset_version_id`, `bank_fee_evidence_asset_version_id`) bắt buộc đạt `M23.Asset_Versions.scan_status = 'CLEAN'`. (5) Các tham số định lượng chưa trả lời của `Luồng C v2` (`DEP-02, O04, O02, O06, O07`) giữ `Fail-Closed` ở `M23.Policy_Versions = DRAFT` (`[OPEN-GAP: GAP-M09-01]`, `[OPEN-GAP: GAP-M09-02]`, `[OPEN-GAP: GAP-M09-03]`, `[OPEN-GAP: GAP-M09-04]`), ngoại trừ cấu hình **`Safe Default Pilot [PROPOSED]` (`decision_ref: DEC-20261122-WAVE3-GRILL-ME`, `GM3-08`)** cho phép `FINANCE_ACCOUNTING` tự hạch toán `VERIFIED_BANK_FEE <= 200.000 VND`/giao dịch có chứng từ sao kê `CLEAN` (`generates_cash_commission = false`). |
| **4. Input** | Typed JSON Commands/Queries (`C09-P01..P08`) mang đủ định danh scope (`tenant_id`, `workspace_id`, `legal_entity_id`), số tiền `decimal string` hữu hạn, `currency_code`, `idempotency_key`, `expected_row_version`, `expected_permission_version`, `correlation_id`. Mọi khối JSON hợp lệ chuẩn `json.loads()`, không chứa object rỗng hay mảng rỗng trong schema. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, áp dụng **BOPLA & Non-Disclosure Masking**: ẩn `bank_account_no_masked`, `payer_memo` nhạy cảm, chi tiết `THIRD_PARTY_PAYER`, `write_off_internal_notes` đối với `AGENCY_SALES`/`ACCOUNT_MANAGER`/`PORTAL_CLIENT`; trả rõ `4` trục trạng thái độc lập của `Payments`, số dư `available_to_allocate`, `reserved_unallocated_refund`, `allocated_net`, `allocated_refund_holds[]`, `economic_scope`, `line_category`, `dispute_active`, `redaction_state` và `active_legal_hold_ids[]`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR` (sai format/thiếu trường bắt buộc), `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FINANCE_ONLY` (chặn Sales/non-Finance xác nhận tiền/phân bổ/hoàn tiền `U09`), `403 FORBIDDEN` (ACL/BOPLA), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`), `409 VERSION_CONFLICT` (`expected_row_version` lệch), `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `409 INSUFFICIENT_AVAILABLE_BALANCE` (`M09-AC02`, `FA04`, `FA05`), **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`** (`FA02`, `U12`, `GM3-04` — mã lỗi đóng kỳ thống nhất toàn Wave 3 trên `C09`, `C10`, `C17`), `409 PERIOD_CLOSE_PENDING_PREREQUISITES` (`FA03`, `M09-AC04` — nhả DB lock ngay lập tức), `409 REFUND_RESERVATION_LOCKED_UNKNOWN_OUTCOME` (`RV08`), `422 CURRENCY_OR_QUANTUM_REJECTED` (`FA06`, `DB04`), `422 LEGAL_ENTITY_MISMATCH` (`CEO-U10`), `422 ALLOCATION_POLICY_PENDING_DESIGNATION` (`CEO-U12`, `[OPEN-GAP: GAP-M09-01]`), `422 APPROVAL_REQUIRED_M23_F04` (`CX-U16`, `RV07`, `[OPEN-GAP: GAP-M09-03]`), `422 ASSET_NOT_CLEAN`, `422 CAPABILITY_DISABLED_P1_OFF` (`ENABLE_M09_INVOICE_MAPPING = OFF` ở `SL05` hoặc `ENABLE_M09_BANK_API_P1 / ERP_MISA / REFUND_GATEWAY = OFF`), `422 CUTOVER_DRY_RUN_BALANCE_MISMATCH` (`Master 9.6`), `422 LEGAL_HOLD_OPERATION_BLOCKED`. |
| **7. Concurrency** | Thứ tự khóa DB bất biến duy nhất (**Canonical Lock Order**, `Master 5.13/5.14`, `DB03`, `FA02`) cho mọi lệnh ghi sổ `C09-P02..P06`: **`Finance_Periods (UUID ASC)` $\rightarrow$ `Payments (UUID ASC)` $\rightarrow$ `Payment_Obligations (UUID ASC)` $\rightarrow$ `Payment_Allocations (UUID ASC)` $\rightarrow$ `Refund_Reservations (UUID ASC)`** (chỉ khóa bảng tham gia giao dịch nhưng tuyệt đối giữ đúng chiều chống deadlock, kể cả `CONFIRM_REFUND` khi hoàn tác `Payment_Obligations` và `VERIFY_RECEIPT`/`CLASSIFY_SHORTFALL` khi đóng băng snapshot kỳ). **Chế độ khóa kỳ `FOR KEY SHARE` vs `FOR UPDATE` (`[PROPOSED]`, `decision_ref: DEC-20261122-WAVE3-GRILL-ME`, `GM3-04`, `AUD-W3-H10`):** (a) **TOÀN BỘ lệnh ghi sổ thường (`posting`, xác minh khoản thu, phân bổ, đảo phân bổ, giữ/xác nhận hoàn tiền, phân loại short-payment, điều chỉnh nghĩa vụ)** trên `M09` (`C09-P02..P05` và điều chỉnh trễ/cutover ở `C09-P06`) lấy khóa **`SELECT ... FOR KEY SHARE`** trên `Finance_Periods (ledger_kind = 'AR_RECEIPTS', status = 'OPEN')` đầu tiên trong transaction, sau đó lấy `SELECT ... FOR UPDATE` trên các dòng `Payments / Payment_Obligations / Payment_Allocations / Refund_Reservations` bị đột biến — cho phép ghi song song tối đa trên `1` pháp nhân (`GM-08`) mà vẫn chặn cứng `CLOSE_PERIOD` chen ngang; (b) các lệnh ghi sổ hoa hồng của `M10`, thưởng giới thiệu ngoài của `M05` (`C05-P05`) và ghi sổ ngân sách/chi phí/quỹ Media của `M17` gọi cổng chia sẻ **`C09-P08` (`AcquireOpenFinancePeriodFence`)** lấy **`SELECT ... FOR KEY SHARE`** trên `Finance_Periods (ledger_kind IN ('COMMISSION', 'COST_BUDGET'), status = 'OPEN')`; (c) **chỉ duy nhất lệnh `CLOSE_PERIOD` (`C09-P06`) lấy khóa độc quyền `SELECT ... FOR UPDATE` trên `Finance_Periods`**. Optimistic locking `row_version = expected_row_version` trên bảng `Nhóm A`. **Đóng kỳ độc lập theo `4` `ledger_kind` (`GM3-04`, `AUD-W3-C09`):** `CLOSE_PERIOD (AR_RECEIPTS)` chốt độc lập nội bộ `M09` (**không gọi** `C10-P06`, `C05-P08` hay `C17-P06`); `CLOSE_PERIOD (COMMISSION)` gọi `M10.QueryCommissionPeriodCloseReadiness` (`C10-P06`) và (từ `SL07`) `M05.QueryReferralPeriodCloseReadiness` (`C05-P08`); `CLOSE_PERIOD (COST_BUDGET)` chỉ gọi `M17.QueryBudgetPeriodCloseReadiness` (`C17-P06`); `CLOSE_PERIOD (PAYROLL_DISBURSEMENT)` dành cho `M22-F20`. Nếu còn bất kỳ blocker nào chưa sạch: **nhả DB lock ngay lập tức và trả `409 PERIOD_CLOSE_PENDING_PREREQUISITES`** (cấm chờ I/O hoặc consumer dưới DB lock `FA03`, `M09-AC04`). Tại `SL05`, import sao kê `<= 500` dòng chạy giao dịch ngắn đồng bộ; worker `Bank_Statement_Import_Batches` (hoãn sang `P1` theo `GM3-07`) trên `Lane 3` áp `INV-26` `lease_token` CAS fencing + đủ `8` nhánh Reaper (`RETRY_WAITING \| EXPIRED_CANCELLED \| UNKNOWN_OUTCOME \| FAILED_TERMINAL`); `M20.SubjectErasureExecuted` trên `Lane 3` áp `INV-27` `SELECT ... FOR UPDATE`. |
| **8. Idempotency** | Mọi Write Port (`C09-P02..P07`) bắt buộc `idempotency_key` (`1..128` ký tự) theo `UNIQUE (tenant_id, port_name, caller_id, idempotency_key)` TTL tối thiểu `7 ngày` (riêng lệnh tài chính giữ `operation_id`/`idempotency_key` trọn đời trên sổ cái `Nhóm C`). Khóa nghiệp vụ bổ sung: `UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, bank_account_id, source_channel, external_source_ref)` trên `Payment_Evidence` (chống nhân đôi kể cả `bank_account_id IS NULL` ở `SALES_BILL_REFERENCE_ONLY` `Master 5.14 L2794`, `U11`, `M09-AC01`); `UNIQUE (tenant_id, workspace_id, contract_id, order_id, payment_milestone_id, order_line_id)` trên `Payment_Obligations`; `UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, idempotency_key, obligation_id, reversed_allocation_id)` trên `Payment_Allocations` (hỗ trợ đảo nhiều dòng cùng `obligation_id`); `UNIQUE (tenant_id, workspace_id, original_payment_id, operation_id, item_key)` kèm kiểm `request_hash` (`409 IDEMPOTENCY_PAYLOAD_CONFLICT` nếu khác payload) trên `Refund_Reservations`; `EXCLUDE USING gist` không chồng lấn `[period_start, period_end)` trên `Finance_Periods` theo `(tenant_id, legal_entity_id, ledger_kind)`. |
| **9. Transaction** | Mọi lệnh đột biến ghi đồng thời bản ghi `Nhóm A` + dòng sổ cái bất biến `Nhóm C` (`Payment_Allocations` / `Obligation_Adjustments` / `Invoice_Allocation_Links` / `Finance_Period_Close_Snapshots` / `Payment_Lifecycle_Events`) + sự kiện nội bộ vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Giao tiếp ra ngoài `P1` (`C19.EnqueueOutboundIntent` với `allow_auto_retry = false` cho refund gateway hoặc ERP) chỉ chạy **ngoài DB lock** sau commit (`INV-26`). |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed Conditional`). Trường tiêu thụ của `M08`, `M10` (`C10`), `M17` (`C17`) cùng `M11` (`C11` Wave 4), `M12` (`C12` Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`), **`M04` (`C04` 2-Way Synced Wave 5)**, **`M05` (`C05` 2-Way Synced Wave 5)**, **`M18` (`C18` 2-Way Synced Wave 5)** và **`M22` (`C22` — `M22-F20` 2-Way Synced Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT`, mở rộng additive `C09-P08` cho `PAYROLL_DISBURSEMENT` & bắt tay `C22-P01`)** đã bắt tay đồng bộ 2 chiều đầy đủ. Mở rộng về sau chỉ theo nguyên tắc additive-only qua `OpenSpec CR-*`; không xóa hay đổi nghĩa trường đang xuất cho `M04`, `M05`, `M08`, `M10`, `M17`, `M11`, `M12`, `M18` và `M22`. |
| **11. Audit/privacy** | `5` bảng `Nhóm C Append-Only` (`Payment_Allocations`, `Obligation_Adjustments`, `Invoice_Allocation_Links`, `Finance_Period_Close_Snapshots`, `Payment_Lifecycle_Events`) áp **`Redact-Before-Insert`** (chỉ lưu UUID, mã số, số tiền, không lưu PII tự do; tước `UPDATE/DELETE` đối với mọi role kể cả `privacy_erasure_system_role`). `4` bảng `Nhóm A` chứa chuỗi mô tả tự do (`Payments.payer_memo` [+ tên cá nhân `payer_name_raw` sau hết lưu trữ kế toán], `Payment_Evidence.raw_memo_snippet`, `Reconciliation_Cases.notes`, `Refund_Reservations.beneficiary_memo`; `beneficiary_account_ref` chỉ lưu chuỗi tham chiếu đã mask/tokenize) mang `subject_hmac_sha256` & `hmac_key_version` để truy tìm đa nguồn (`INV-27`), chạy `Lane 3 SELECT ... FOR UPDATE` bởi `privacy_erasure_system_role` (`redacted_deletion_ledger_ids uuid[]`, `pending_erasure_ledger_ids uuid[]`, giữ `content_sha256` gốc & cập nhật `redacted_content_sha256`), **bảo toàn `100%` số tiền, chứng từ kế toán và mã pháp nhân dưới nghĩa vụ lưu trữ kế toán pháp định (`CONTRACT_ACCOUNTING`) hoặc `active_legal_hold_ids[]`**. Tải tệp chứng từ bắt buộc qua `Download Gateway SEC03` (`M14 -> M20 -> M23`). |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `15` ca (`C09-T01..C09-T12`, tách nhánh `A/B` cho `C09-T04`, `C09-T07`, `C09-T09` theo `INV-28`) tại Mục `4` toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`, `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C09-P01` .. `C09-P08`)

| Port ID | Tên Port | Loại | Caller chính | Mục tiêu |
| :--- | :--- | :--- | :--- | :--- |
| `C09-P01` | `QueryAuthorizedArAndReceiptContext` | Query (`RO`) | `M08`, `M10`, `M11` (`C11`), `M17`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24`, `FINANCE_ACCOUNTING`, `AGENCY_SALES`, `ACCOUNT_MANAGER`, `PORTAL_CLIENT` | Đọc ngữ cảnh nghĩa vụ thu, tuổi nợ, tra cứu trực tiếp `BY_ALLOCATION`, danh sách giữ chỗ hoàn đã phân bổ `allocated_refund_holds[]`, trạng thái cọc/ký quỹ media và biên nhận đã áp **BOPLA & Non-Disclosure Masking** (`U17`, `CEO-U10`). |
| `C09-P02` | `IngestPaymentEvidenceAndVerifyReceipt` | Command (`RW`) | `FINANCE_ACCOUNTING`, `AGENCY_SALES` (`REFERENCE_ONLY` proposal), `M19` (`P1` OFF ở `SL05`) | Nạp sao kê CSV/XLSX (`SL05` giao dịch ngắn đồng bộ `<= 500` dòng `DRY_RUN -> COMMIT`; batch nền `Lane 3` hoãn sang `P1`), lập bằng chứng thu tiền, khử trùng xuyên nguồn không auto-drop 2 khoản thật giống nhau (`M09-AC01`), chặn Sales xác nhận tiền (`U09`), xác minh `Unidentified` (`CEO-U06`) và mở case `THIRD_PARTY_PAYER`. |
| `C09-P03` | `AllocateOrReversePaymentOnObligation` | Command (`RW`) | `FINANCE_ACCOUNTING` (`POST /v1/payments/{id}/allocate` `CONTRACT-L0267`) | Phân bổ hoặc đảo phân bổ thực thu vào `Payment_Obligations` theo thứ tự khóa `Finance_Periods (FOR KEY SHARE) -> Payments (FOR UPDATE) -> Obligations (FOR UPDATE)`, kiểm số dư `C - R - A - Ru >= 0`, `DB04`/`FA06`, `RV09` Largest Remainder, phát `M09.DepositOrPaymentAllocated` & `M09.AllocationCommittedOrReversed` (`Single Ledger Source` cho `M10` & `M17`). |
| `C09-P04` | `LinkExternalInvoiceOrClassifyShortfall` | Command (`RW`) | `FINANCE_ACCOUNTING`, `M11` (`C11` `RECORD_OR_RESOLVE_INVOICE_DISPUTE` với `dispute_active = true` `CEO-U24`), `M19` (`ERP_MISA P1` OFF ở `SL05`) | Liên kết/đảo liên kết hóa đơn ERP (`Invoice_Allocation_Links` append-only không làm tăng cash/commission `CEO-U11` — hoãn dưới `ENABLE_M09_INVOICE_MAPPING = OFF` tại `SL05`), phân loại `4` dạng short-payment qua `Obligation_Adjustments (generates_cash_commission = false)` (`RV07`, kèm `Safe Default Pilot` `VERIFIED_BANK_FEE <= 200.000 VND` `GM3-08`), và bật/gỡ cờ tranh chấp hóa đơn `dispute_active` (`CEO-U24`). |
| `C09-P05` | `ReserveAndConfirmPaymentRefund` | Command (`RW`) | `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `M11` (`C11` handoff sau duyệt `M23-F04` `M11-AC04`), `M12` (`C12` handoff goodwill/đền bù `Recovery_Promises_And_Remedies` sau duyệt `M23-F04` `M12-AC02`, `CX-U16`), `M19` (`PAYMENT_GW P1` OFF ở `SL05`) | Tạo giữ chỗ hoàn dư (`allocation_id = null`, kể cả `FA05` không Contract) hoặc hoàn đã phân bổ (`allocation_id NN`, `FA04`), kiểm bất biến `DB02`, xác nhận hoàn tiền (`P0` UNC/sao kê; `P1` `C19` ngoài lock `allow_auto_retry = false`), giữ nguyên reserve khi `UNKNOWN` (`RV08`), hoặc giải phóng khi từ chối (khớp khóa ngoại logic & DB `CHECK` tới `M12.Recovery_Promises_And_Remedies`). |
| `C09-P06` | `CloseFinancePeriodAndPostLateAdjustment` | Command (`RW`) | `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, **`M22-F20` (`C22` 2-Way Synced Wave 6)** | Đóng kỳ kế toán độc lập theo `4` `ledger_kind` (`AR_RECEIPTS` chốt độc lập nội bộ `M09`; `COMMISSION` gọi `C10-P06` & `C05-P08`; `COST_BUDGET` gọi `C17-P06`; `PAYROLL_DISBURSEMENT` gọi **`C22-P01 CheckPayrollPeriodCloseReadiness`** — duy nhất `CLOSE_PERIOD` lấy `FOR UPDATE`, nhả lock ngay trả `409` nếu còn pending `FA03`/`M09-AC04`), hạch toán điều chỉnh trễ sang kỳ `OPEN` kế tiếp (`U12`/`CEO-U23`), và nạp đầu kỳ `CUTOVER_INFLIGHT` (`Master 9.6`, `GM3-03`). |
| `C09-P07` | `ListOpenReconciliationCasesForPrincipal` & `TransferReconciliationCaseOwnership` | Query + Command (`RW`) | `M14-F06` (`Offboarding / Handover 2 Pha`) | Quét fan-out từng workspace dưới `M14.BindDbTransactionContext` và bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`) các `Reconciliation_Cases` đang mở (`source_subtype = 'RECONCILIATION_CASE_OWNER'`, `rollup_resource_category = 'TASK'`), giữ bất biến `original_created_by_id` & lịch sử phê duyệt tài chính (`CEO-U15`, `INT15`). |
| `C09-P08` | `AcquireOpenFinancePeriodFence` | Lock / Read (`RO+KeyShare`) | **`M10` (`C10-P03/P04/P05`), `M17` (`C17-P02/P03/P04` — 2-Way Synced Wave 3), `M05` (`C05-P05` — 2-Way Synced Wave 5), `M22` (`M22-F20` — 2-Way Synced Wave 6)** | Cổng chia sẻ trong cùng DB transaction (`SL05/SL07/SL11 PG-First`) lấy khóa **`SELECT ... FOR KEY SHARE`** trên dòng `Finance_Periods (ledger_kind IN ('COMMISSION', 'COST_BUDGET', 'PAYROLL_DISBURSEMENT'), status = 'OPEN')` đầu tiên theo Canonical Lock Order (`DB03`, `FA02`, `GM3-04`, `CR-20261206-STEP21-M21-M22-ALIGNMENT`), trả thống nhất `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT` nếu kỳ đã khóa. |

---

### 2.1. `C09-P01` — `QueryAuthorizedArAndReceiptContext` (`Query RO` — `M09-F01..07`)

- **Mục đích:** Cung cấp dữ liệu công nợ, biên nhận, trạng thái phân bổ (gồm chế độ tra cứu trực tiếp `BY_ALLOCATION`) và danh sách giữ chỗ hoàn đã phân bổ `allocated_refund_holds[]` theo đúng quyền BOPLA: `FINANCE_ACCOUNTING` / `FINANCE_APPROVER` (và system callers `M08`, `M10`, `M17`, `M18`) nhìn đủ chi tiết sổ cái trong đúng `legal_entity_id`; `AGENCY_SALES` / `ACCOUNT_MANAGER` chỉ thấy trạng thái thanh toán tổng hợp theo hợp đồng/đơn hàng (`bank_details_visibility = MASKED_BY_BOPLA`); `PORTAL_CLIENT` chỉ thấy nghĩa vụ & biên nhận đã publish của chính hợp đồng được cấp `Contract_Workspace_Grants` (ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED`).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid | null (bắt buộc NN với FINANCE_ACCOUNTING khi đọc chi tiết sổ cái)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL | PORTAL_CLIENT, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14)",
  "query_mode": "enum(BY_CONTRACT | BY_ORDER | BY_OBLIGATION | BY_PAYMENT | BY_ALLOCATION | AR_AGING_SUMMARY, NN)",
  "contract_id": "uuid | null",
  "order_id": "uuid | null",
  "obligation_id": "uuid | null",
  "payment_id": "uuid | null",
  "allocation_id": "uuid | null (bắt buộc NN khi query_mode = BY_ALLOCATION)",
  "include_bank_and_reconciliation_details": "boolean (NN — bị ép false bởi BOPLA nếu actor thiếu FINANCE_LEDGER_READ)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "legal_entity_id": "uuid (NN)",
  "currency_code": "string(3) (NN)",
  "bank_details_visibility": "enum(VISIBLE_FINANCE | MASKED_BY_BOPLA, NN)",
  "obligations": [
    {
      "obligation_id": "uuid (NN)",
      "contract_id": "uuid (NN)",
      "order_id": "uuid (NN)",
      "order_line_id": "uuid (NN)",
      "payment_milestone_id": "uuid (NN)",
      "buyer_account_id": "uuid | null",
      "buyer_contact_id": "uuid | null",
      "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH, NN)",
      "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
      "due_at": "timestamptz | null (UTC)",
      "gross_amount": "decimal_string (NN)",
      "adjusted_delta_amount": "decimal_string (NN)",
      "allocated_cash_amount": "decimal_string (NN)",
      "remaining_open_amount": "decimal_string (NN)",
      "obligation_status": "enum(SCHEDULED | OPEN | PARTIALLY_PAID | PAID | ADJUSTED_CLOSED | CANCELLED, NN)",
      "dispute_active": "boolean (NN)",
      "dunning_paused_by_dispute": "boolean (NN)",
      "tax_code_ref": "string (NN — POLICY_DRAFT_UNSET khi DEP-02 DRAFT)",
      "source_mode": "enum(LIVE | CUTOVER_INFLIGHT, NN)",
      "opening_balance_no_live_commission": "boolean (NN)",
      "row_version": "integer (bigint NN — phục vụ expected_obligation_row_version tại C09-P03/P04)",
      "active_legal_hold_ids": ["uuid"]
    }
  ],
  "payments_summary": [
    {
      "payment_id": "uuid (NN)",
      "direction": "enum(RECEIPT | REFUND, NN)",
      "verification_state": "enum(PENDING | CONFIRMED | REJECTED, NN)",
      "matching_state": "enum(UNIDENTIFIED | PROPOSED | IDENTIFIED | AMBIGUOUS, NN)",
      "allocation_state": "enum(UNALLOCATED | PARTIALLY_ALLOCATED | FULLY_ALLOCATED, NN)",
      "reconciliation_state": "enum(UNRECONCILED | PARTIALLY_RECONCILED | RECONCILED | EXCEPTION_OPEN, NN)",
      "confirmed_amount": "decimal_string (NN)",
      "confirmed_refunded_amount": "decimal_string (NN)",
      "net_allocated_amount": "decimal_string (NN)",
      "reserved_unallocated_refund_amount": "decimal_string (NN)",
      "available_to_allocate_amount": "decimal_string (NN)",
      "bank_account_code": "string | null (chỉ trả khi VISIBLE_FINANCE)",
      "redaction_state": "enum(NONE | PARTIALLY_REDACTED | PENDING_LEGAL_HOLD, NN)"
    }
  ],
  "allocated_refund_holds": [
    {
      "refund_reservation_id": "uuid (NN)",
      "allocation_id": "uuid (NN)",
      "original_payment_id": "uuid (NN)",
      "contract_id": "uuid (NN)",
      "order_id": "uuid (NN)",
      "order_line_id": "uuid (NN)",
      "buyer_account_id": "uuid | null",
      "buyer_contact_id": "uuid | null",
      "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH, NN)",
      "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
      "currency_code": "string(3) (NN)",
      "reserved_amount": "decimal_string (NN)",
      "reservation_status": "enum(RESERVED | DISPATCHED_PENDING_P1 | UNKNOWN_OUTCOME | CONFIRMED | RELEASED_REJECTED, NN)",
      "ttl_auto_release_forbidden": "boolean (NN — luôn true theo RV08)"
    }
  ],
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
  "expected_permission_version": 12,
  "query_mode": "BY_ORDER",
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "order_id": "99999999-9999-4999-8999-999999990801",
  "obligation_id": null,
  "payment_id": null,
  "allocation_id": null,
  "include_bank_and_reconciliation_details": false,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0901"
}
```

- **Example Output:**

```json
{
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "currency_code": "VND",
  "bank_details_visibility": "MASKED_BY_BOPLA",
  "obligations": [
    {
      "obligation_id": "09090909-0909-4909-8909-090909090001",
      "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
      "order_id": "99999999-9999-4999-8999-999999990801",
      "order_line_id": "99999999-9999-4999-8999-999999990811",
      "payment_milestone_id": "99999999-9999-4999-8999-999999990821",
      "buyer_account_id": "66666666-6666-4666-8666-666666666610",
      "buyer_contact_id": null,
      "line_category": "SERVICE",
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "due_at": "2026-12-05T16:59:59Z",
      "gross_amount": "55000000",
      "adjusted_delta_amount": "0",
      "allocated_cash_amount": "55000000",
      "remaining_open_amount": "0",
      "obligation_status": "PAID",
      "dispute_active": false,
      "dunning_paused_by_dispute": false,
      "tax_code_ref": "POLICY_DRAFT_UNSET",
      "source_mode": "LIVE",
      "opening_balance_no_live_commission": false,
      "active_legal_hold_ids": []
    }
  ],
  "payments_summary": [
    {
      "payment_id": "09090909-0909-4909-8909-090909090101",
      "direction": "RECEIPT",
      "verification_state": "CONFIRMED",
      "matching_state": "IDENTIFIED",
      "allocation_state": "FULLY_ALLOCATED",
      "reconciliation_state": "PARTIALLY_RECONCILED",
      "confirmed_amount": "55000000",
      "confirmed_refunded_amount": "0",
      "net_allocated_amount": "55000000",
      "reserved_unallocated_refund_amount": "0",
      "available_to_allocate_amount": "0",
      "bank_account_code": null,
      "redaction_state": "NONE"
    }
  ],
  "allocated_refund_holds": [],
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0901"
}
```

---

### 2.2. `C09-P02` — `IngestPaymentEvidenceAndVerifyReceipt` (`Command RW` — `M09-F02`, `M09-F03`)

- **Mục đích:** Xử lý trọn luồng tiếp nhận bằng chứng giao dịch tiền (`SL05 PG-First`: chạy giao dịch ngắn đồng bộ `DRY_RUN -> PREVIEW -> COMMIT` cho file sao kê CSV/XLSX `<= 500` dòng và hoãn bảng batch nền `Bank_Statement_Import_Batches` sang `P1` theo `GM3-07`; kế toán nhập tay có chứng từ `CLEAN`, Sales gửi ảnh bill `REFERENCE_ONLY` + đề xuất ghép `PROPOSE_MATCH`, và `P1` webhook ngân hàng tắt mặc định) cùng bước xác minh & ghép chủ thể (`VERIFY_RECEIPT`, `LINK_DUPLICATE_EVIDENCE_TO_PAYMENT`, `RESOLVE_MATCH_OR_THIRD_PARTY_PAYER`).
- **Quy tắc Khóa cứng (`BLK-M09-02`, `M09-AC01`, `U09`, `CEO-U06..08`, `INT11`, `GM3-04`, `GM3-07`):**
  1. `ENABLE_M09_BANK_API_P1 = OFF` ở `SL05`: mọi lệnh `source_channel = 'BANK_API_WEBHOOK'` trả `422 CAPABILITY_DISABLED_P1_OFF` cho tới khi chốt `O04` + PoC `M19` (`[OPEN-GAP: GAP-M09-02]`). File sao kê CSV/XLSX ở `SL05` giới hạn `<= 500` dòng trong `1` giao dịch ngắn đồng bộ (`import_batch_id = null` ở `SL05`, chỉ bật `Bank_Statement_Import_Batches` async `Lane 3` ở `P1`).
  2. Sales (`AGENCY_SALES`) chỉ được gọi `SUBMIT_SALES_REFERENCE_PROPOSAL` (tạo `Payment_Evidence (evidence_trust_level = 'REFERENCE_ONLY')` + `Reconciliation_Cases (SALES_MATCH_PROPOSAL)`); nếu Sales gọi `VERIFY_RECEIPT` / `COMMIT_STATEMENT_BATCH` / `CONFIRM_MATCH` $\rightarrow$ từ chối cứng **`403 FINANCE_ONLY`** (`U09`).
  3. Chống nhân đôi xuyên nguồn không bỏ sót giao dịch thật (`M09-AC01`, `CEO-U07`, `CEO-U08`, `INT11`): kiểm tra trước `UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, bank_account_id, source_channel, external_source_ref)` (replay cùng nguồn kể cả `bank_account_id = NULL` ở `SALES_BILL_REFERENCE_ONLY` trả `idempotent_replay = true`). Nếu khác `source_channel` nhưng khớp chứng cứ nguồn mạnh (`provider_txn_id` hoặc `bank_reference_no` trùng đã xác minh) $\rightarrow$ liên kết thêm 1 dòng `Payment_Evidence` vào `payment_id` hiện hữu (2 evidence, 1 `Payments` canonical). Nếu **chỉ trùng fingerprint `(value_date, amount, normalized_memo)` mà thiếu `provider_txn_id` duy nhất** $\rightarrow$ **tuyệt đối không tự drop**, tạo `Payment_Evidence` mới ở trạng thái chờ đối chiếu + mở `Reconciliation_Cases (POSSIBLE_DUPLICATE)` để Kế toán xác nhận là 1 giao dịch hay 2 giao dịch thật độc lập.
  4. Khoản tiền đã vào ngân hàng nhưng chưa xác định được khách hàng vẫn đạt `verification_state = 'CONFIRMED'` và `matching_state = 'UNIDENTIFIED'` (`CEO-U06`). Khi `VERIFY_RECEIPT` / `COMMIT_STATEMENT_BATCH` chốt `Payments = CONFIRMED`, giao dịch bắt buộc lấy khóa **`SELECT ... FOR KEY SHARE` trên `Finance_Periods (ledger_kind = 'AR_RECEIPTS', status = 'OPEN')`** trước theo Canonical Lock Order (`FA02`, `GM3-04`) rồi lấy `SELECT ... FOR UPDATE` trên `Payments`: nếu `value_date` rơi vào kỳ đã `CLOSED`, gán `finance_period_id` sang kỳ `OPEN` kế tiếp đồng thời lưu `target_closed_period_id` (bảo toàn snapshot kỳ đã đóng `Finance_Period_Close_Snapshots`). Khi bên chuyển tiền khác chủ thể pháp lý trên hợp đồng (`THIRD_PARTY_PAYER` — `Master 3.6.3 L840/856`, `5.10 L2712`), hệ thống bắt buộc mở `Reconciliation_Cases (THIRD_PARTY_PAYER)`, đính kèm chứng từ ủy quyền đạt `M23.Asset_Versions.scan_status = 'CLEAN'`, và chờ duyệt `M23-F04` (`action_type = 'PAYMENT_THIRD_PARTY_MATCH'`, `Maker != Checker`) — tuyệt đối không tự sửa `legal_entity_id` hay `buyer_account_id` gốc.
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
  "correlation_id": "uuid (NN)",
  "operation": "enum(IMPORT_STATEMENT_DRY_RUN | COMMIT_STATEMENT_BATCH | RECORD_MANUAL_RECEIPT | SUBMIT_SALES_REFERENCE_PROPOSAL | VERIFY_RECEIPT | LINK_EVIDENCE_TO_EXISTING_PAYMENT | RESOLVE_MATCH_OR_THIRD_PARTY_PAYER, NN)",
  "bank_account_id": "uuid | null (bắt buộc NN trừ SUBMIT_SALES_REFERENCE_PROPOSAL)",
  "import_batch_id": "uuid | null (null ở SL05 sync <= 500 dòng theo GM3-07; bắt buộc NN khi COMMIT_STATEMENT_BATCH async từ P1)",
  "source_channel": "enum(BANK_STATEMENT_CSV_XLSX | FINANCE_MANUAL_ENTRY | SALES_BILL_REFERENCE_ONLY | BANK_API_WEBHOOK | CUTOVER_OPENING, NN)",
  "external_source_ref": "string(160) (NN — mã giao dịch nguồn/dòng sao kê)",
  "provider_txn_id": "string(120) | null (mã định danh giao dịch ngân hàng dùng khớp xuyên nguồn)",
  "value_date": "date (ISO-8601 NN)",
  "received_at_utc": "timestamptz (UTC NN)",
  "currency_code": "string(3) (NN — kiểm CURRENCY_ALLOWLIST & VND nguyên đồng FA06)",
  "amount": "decimal_string (NN — hữu hạn > 0, cấm NaN/Infinity)",
  "payer_name_raw": "string(255) | null",
  "payer_memo": "string(1000) | null",
  "evidence_asset_version_id": "uuid | null (bắt buộc NN + CLEAN cho FINANCE_MANUAL_ENTRY, SALES_BILL_REFERENCE_ONLY, THIRD_PARTY_PAYER)",
  "target_payment_id": "uuid | null",
  "expected_row_version": "integer | null",
  "proposed_buyer_account_id": "uuid | null",
  "proposed_buyer_contact_id": "uuid | null",
  "proposed_contract_id": "uuid | null",
  "is_third_party_payer": "boolean (NN)",
  "approval_request_id": "uuid | null (bắt buộc NN + APPROVED khi is_third_party_payer = true lúc RESOLVE_MATCH_OR_THIRD_PARTY_PAYER)"
}
```

- **Output Schema:**

```json
{
  "import_batch_id": "uuid | null",
  "payment_evidence_id": "uuid (NN)",
  "payment_id": "uuid | null (null khi REFERENCE_ONLY hoặc POSSIBLE_DUPLICATE chưa chốt)",
  "reconciliation_case_id": "uuid | null",
  "reconciliation_case_type": "enum(NONE | POSSIBLE_DUPLICATE | UNIDENTIFIED_PAYER | SALES_MATCH_PROPOSAL | THIRD_PARTY_PAYER, NN)",
  "verification_state": "enum(PENDING | CONFIRMED | REJECTED, NN)",
  "matching_state": "enum(UNIDENTIFIED | PROPOSED | IDENTIFIED | AMBIGUOUS, NN)",
  "allocation_state": "enum(UNALLOCATED | PARTIALLY_ALLOCATED | FULLY_ALLOCATED, NN)",
  "reconciliation_state": "enum(UNRECONCILED | PARTIALLY_RECONCILED | RECONCILED | EXCEPTION_OPEN, NN)",
  "idempotent_replay": "boolean (NN)",
  "row_version": "integer (bigint NN)",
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
  "expected_permission_version": 12,
  "idempotency_key": "idem-m09-stmt-vcb-20261202-ft26336001",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0902",
  "operation": "VERIFY_RECEIPT",
  "bank_account_id": "09090909-0909-4909-8909-090909099001",
  "import_batch_id": "09090909-0909-4909-8909-090909098001",
  "source_channel": "BANK_STATEMENT_CSV_XLSX",
  "external_source_ref": "VCB-STMT-20261202-ROW-014",
  "provider_txn_id": "FT263360018829",
  "value_date": "2026-12-02",
  "received_at_utc": "2026-12-02T02:14:00Z",
  "currency_code": "VND",
  "amount": "55000000",
  "payer_name_raw": "CONG TY TNHH AN PHAT",
  "payer_memo": "TT COC HD SOW-2026-0042-01",
  "evidence_asset_version_id": "77777777-7777-4777-8777-777777770901",
  "target_payment_id": null,
  "expected_row_version": null,
  "proposed_buyer_account_id": "66666666-6666-4666-8666-666666666610",
  "proposed_buyer_contact_id": null,
  "proposed_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "is_third_party_payer": false,
  "approval_request_id": null
}
```

- **Example Output:**

```json
{
  "import_batch_id": "09090909-0909-4909-8909-090909098001",
  "payment_evidence_id": "09090909-0909-4909-8909-090909097001",
  "payment_id": "09090909-0909-4909-8909-090909090101",
  "reconciliation_case_id": null,
  "reconciliation_case_type": "NONE",
  "verification_state": "CONFIRMED",
  "matching_state": "IDENTIFIED",
  "allocation_state": "UNALLOCATED",
  "reconciliation_state": "UNRECONCILED",
  "idempotent_replay": false,
  "row_version": 1,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0902"
}
```

---

### 2.3. `C09-P03` — `AllocateOrReversePaymentOnObligation` (`Command RW` — `M09-F04`, `POST /v1/payments/{id}/allocate` `CONTRACT-L0267`)

- **Mục đích:** Phân bổ hoặc đảo phân bổ (`ALLOCATE | REVERSE`) từ một `Payments` đã `CONFIRMED` sang một hoặc nhiều `Payment_Obligations` (không phụ thuộc đã có hóa đơn ERP hay chưa `INT10`).
- **Quy tắc Khóa cứng (`BLK-M09-03`, `M09-AC02`, `DB03/04`, `FA02/04/05/06`, `CEO-U10/12`, `RV09`, `GM3-03`, `GM3-04`):**
  1. **Thứ tự khóa cố định trong `1` DB transaction (Canonical Lock Order — `FOR KEY SHARE` trên Kỳ, `GM3-04`):** Lấy khóa **`SELECT ... FOR KEY SHARE`** trên `Finance_Periods` (`status = 'OPEN'` chứa `posting_date`, `ledger_kind = 'AR_RECEIPTS'`, cho phép nhiều giao dịch phân bổ/ghi sổ trên cùng `1` pháp nhân chạy song song mà vẫn chặn cứng `CLOSE_PERIOD` `FOR UPDATE`) $\rightarrow$ lấy **`SELECT ... FOR UPDATE`** trên `Payments` (`verification_state = 'CONFIRMED'`, `direction = 'RECEIPT'`) $\rightarrow$ `Payment_Obligations (UUID ASC)` $\rightarrow$ `Payment_Allocations (UUID ASC)` & `Refund_Reservations (UUID ASC)` (khi `REVERSE`). Nếu kỳ đã `CLOSED` $\rightarrow$ trả **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`**.
  2. **Kiểm phạm vi & số học (`CEO-U10`, `FA06`):** Bắt buộc khớp `(tenant_id, workspace_id, legal_entity_id, currency_code)` và `buyer_account_id` / `buyer_contact_id` (trừ khi `Payments` đã được duyệt `THIRD_PARTY_PAYER` trỏ tới đúng chủ thể hợp đồng). Lệch pháp nhân trả `422 LEGAL_ENTITY_MISMATCH`. Số tiền `VND` phải là số nguyên đồng (`amount % 1 == 0`: từ chối mọi phần thập phân khác `0` như `.5`/`.33`, chuỗi `.00` chuẩn hóa về nguyên đồng), hữu hạn `> 0`.
  3. **Kiểm bất biến số dư (`Master 3.13.4 L1522`):**
     - Với `ALLOCATE`: tổng phân bổ mới $\le \text{Available} = C - R - A - R_u$ (trong đó `C` = confirmed receipt, `R` = confirmed refunds, `A` = tổng `ALLOCATE - REVERSE` hiệu lực, `R_u` = tổng active unallocated refund reservations), đồng thời từng dòng phân bổ $\le$ `obligation.remaining_open_amount`. Nếu vượt $\rightarrow$ **`409 INSUFFICIENT_AVAILABLE_BALANCE`** (`M09-AC02`, `FA05`).
     - Với `REVERSE`: đảo phân bổ trên `target_allocation_id` chỉ cho phép tối đa bằng `A_effective(a) - Ra_existing(a)` (không được chạm phần đã giữ chỗ hoàn tiền `Ra(a)` `FA04`) và **bắt buộc ghi 1 dòng mới loại `REVERSE` trong `Payment_Allocations` (`Nhóm C Append-Only`)** — cấm sửa/xóa dòng `ALLOCATE` cũ.
  4. **Thứ tự ưu tiên phân bổ & Làm tròn `Largest Remainder` (`CEO-U12`, `RV09`):** Khi tách một khoản thu cho nhiều dòng nghĩa vụ trong cùng đợt, áp dụng theo thứ tự: (a) điều khoản/kỳ SOW đã duyệt (`APPROVED_SOW_TERMS`), (b) chỉ định đã được Kế toán xác nhận (`FINANCE_CONFIRMED_DESIGNATION`), (c) fallback policy đã duyệt `ACTIVE` tại `M23.Policy_Versions` (`[OPEN-GAP: GAP-M09-01]`). Nếu thiếu cả 3 $\rightarrow$ **chặn `422 ALLOCATION_POLICY_PENDING_DESIGNATION`**, giữ tiền ở `UNALLOCATED` (cấm tự chia tỷ lệ `pro-rata` `CEO-U12`). Làm tròn chia theo integer minor units bằng thuật toán **Largest Remainder** kèm `tie_break_key` tất định `(economic_scope_rank, due_at ASC, obligation_id ASC)` bảo toàn trần từng dòng, `line_category` và không đổi tổng tiền phân bổ (`RV09`).
  5. **Nghĩa trung lập `eligible_service_net`, Single Ledger Source & Phát sự kiện đồng bộ (`Lane 2`, `GM3-03`):** Ghi nguyên tử `Payment_Allocations` (`Nhóm C`), `Payment_Lifecycle_Events` (`Nhóm C`), và đẩy **`M09.AllocationCommittedOrReversed`** (mang đủ `buyer_account_id`, `buyer_contact_id` và **`6` trường phẳng** `service_net, production_net, media_net, tax_component, other_component, eligible_service_net` — không có mảng `allocated_components[]`), trong đó **`eligible_service_net` được khóa nghĩa trung lập là tiền thực thu thuần của riêng dòng `SERVICE`** sau trừ VAT/media/write-off (`0 <= eligible_service_net <= service_net`, bằng `0` khi `opening_balance_no_live_commission = true` hoặc `line_category <> 'SERVICE'`), tách bạch khỏi quyền tự quyết tính hoa hồng `PRODUCTION` theo `Policy_Snapshots` của `M10`. `M09.AllocationCommittedOrReversed` là **Single Ledger Source duy nhất** cho cả `M10` (tính/đảo hoa hồng) và `M17` (`ALLOCATE -> M09_CASH_ALLOCATION` tăng tiền quỹ Media; `REVERSE -> M09_CASH_ALLOCATION_REVERSED` giảm tiền quỹ Media, chống cộng/trừ kép `200%`). Nếu phân bổ chạm mốc `milestone_kind IN ('DEPOSIT', 'MEDIA_PREFUND')`, phát đồng thời **`M09.DepositOrPaymentAllocated`** (mang đủ `buyer_account_id`, `buyer_contact_id`) về `M08-F04` (`delivery_auth_status`) & `M17` (tín hiệu mốc, không cộng tiền lần 2).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN — bắt buộc FINANCE_ACCOUNTING)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(ALLOCATE | REVERSE, NN)",
  "payment_id": "uuid (NN)",
  "expected_payment_row_version": "integer >= 1 (NN)",
  "posting_date": "date (ISO-8601 NN — phải nằm trong Finance_Periods(AR_RECEIPTS, OPEN) khóa FOR KEY SHARE; đóng kỳ trả 409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT)",
  "allocation_basis": "enum(APPROVED_SOW_TERMS | FINANCE_CONFIRMED_DESIGNATION | APPROVED_FALLBACK_POLICY, NN)",
  "currency_code": "string(3) (NN)",
  "lines": [
    {
      "obligation_id": "uuid (NN)",
      "expected_obligation_row_version": "integer >= 1 (NN)",
      "target_allocation_id": "uuid | null (bắt buộc NN khi operation = REVERSE)",
      "amount": "decimal_string (NN — hữu hạn > 0, VND nguyên đồng)"
    }
  ],
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "payment_id": "uuid (NN)",
  "finance_period_id": "uuid (NN)",
  "operation": "enum(ALLOCATE | REVERSE, NN)",
  "created_allocation_ids": ["uuid"],
  "payment_allocation_state": "enum(UNALLOCATED | PARTIALLY_ALLOCATED | FULLY_ALLOCATED, NN)",
  "available_to_allocate_after": "decimal_string (NN)",
  "emitted_start_auth_signal": "boolean (NN — true nếu có mốc DEPOSIT hoặc MEDIA_PREFUND)",
  "idempotent_replay": "boolean (NN)",
  "payment_row_version": "integer (bigint NN)",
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
  "expected_permission_version": 12,
  "idempotency_key": "idem-m09-alloc-20261202-001",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0903",
  "operation": "ALLOCATE",
  "payment_id": "09090909-0909-4909-8909-090909090101",
  "expected_payment_row_version": 1,
  "posting_date": "2026-12-02",
  "allocation_basis": "APPROVED_SOW_TERMS",
  "currency_code": "VND",
  "lines": [
    {
      "obligation_id": "09090909-0909-4909-8909-090909090001",
      "expected_obligation_row_version": 1,
      "target_allocation_id": null,
      "amount": "55000000"
    }
  ],
  "reason": "Phan bo dat coc 50% dich vu SOW-2026-0042-01 theo lich thanh toan da duyet"
}
```

- **Example Output:**

```json
{
  "payment_id": "09090909-0909-4909-8909-090909090101",
  "finance_period_id": "09090909-0909-4909-8909-090909096001",
  "operation": "ALLOCATE",
  "created_allocation_ids": ["09090909-0909-4909-8909-090909095001"],
  "payment_allocation_state": "FULLY_ALLOCATED",
  "available_to_allocate_after": "0",
  "emitted_start_auth_signal": true,
  "idempotent_replay": false,
  "payment_row_version": 2,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0903"
}
```

---

### 2.4. `C09-P04` — `LinkExternalInvoiceOrClassifyShortfall` (`Command RW` — `M09-F05`)

- **Mục đích:** Đăng ký chứng từ hóa đơn ERP (`External_Invoice_Records` + `Invoice_Lines`), liên kết hoặc đảo liên kết hóa đơn vào các dòng phân bổ đã tồn tại (`Invoice_Allocation_Links` `Nhóm C Append-Only`, không làm tăng số thực thu hay hoa hồng `CEO-U11`), phân loại `4` loại chênh lệch thiếu tiền (`PAYER_SHORTFALL_OPEN_AR | VERIFIED_BANK_FEE | COMMERCIAL_DISCOUNT_CREDIT | BAD_DEBT_WRITE_OFF` với `Obligation_Adjustments.generates_cash_commission = false` `RV07`/`INT14`), và quản lý cờ tranh chấp hóa đơn `dispute_active` (`CEO-U24`).
- **Quy tắc Khóa cứng (`BLK-M09-04`, `CEO-U11`, `CEO-U14`, `CEO-U24`, `INT10`, `INT14`, `RV07`, `GM3-04`, `GM3-07`, `GM3-08`):**
  1. `REGISTER_EXTERNAL_INVOICE / LINK_INVOICE / UNLINK_INVOICE_REVERSAL` *(tại `SL05` hoãn `3` bảng hóa đơn ERP dưới cờ `ENABLE_M09_INVOICE_MAPPING = OFF` theo `GM3-07` $\rightarrow$ trả `422 CAPABILITY_DISABLED_P1_OFF` cho tới `SL05b/SL06`)*: khi bật, `LINK_INVOICE` chỉ ghi dòng `entry_type = 'LINK'` vào `Invoice_Allocation_Links` (`Nhóm C`), kiểm tổng số tiền map trên mỗi `allocation_id` không vượt `Payment_Allocations.amount` và không vượt `Invoice_Lines.gross_amount`; **tuyệt đối không tăng `Payments.confirmed_amount`, không tạo phân bổ tiền mặt mới và không phát lại sự kiện tính hoa hồng (`CEO-U11`, `INT12`)**. Sửa nhầm liên kết bắt buộc ghi dòng `UNLINK_REVERSAL` mới.
  2. `CLASSIFY_SHORTFALL` *(active ngay tại `SL05`; lấy khóa **`SELECT ... FOR KEY SHARE` trên `Finance_Periods (AR_RECEIPTS, OPEN)`** trước khi lấy `SELECT ... FOR UPDATE` trên `Payment_Obligations` theo Canonical Lock Order `GM3-04`; nếu kỳ chứa `posting_date` đã `CLOSED` -> `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT` hoặc định tuyến sang kỳ `OPEN` kế tiếp kèm `target_closed_period_id`)*:
     - `PAYER_SHORTFALL_OPEN_AR`: giữ nguyên phần thiếu là công nợ phải thu mở trên `Payment_Obligations` (không tạo `Obligation_Adjustments`).
     - `VERIFIED_BANK_FEE`: bắt buộc `evidence_asset_version_id` đạt `CLEAN` chứng minh phí ngân hàng khấu trừ. Áp dụng **`Safe Default Pilot [PROPOSED]` (`decision_ref: DEC-20261122-WAVE3-GRILL-ME`, `GM3-08`)** trên `M23.Policy_Versions`: khi `amount <= 200.000 VND`/giao dịch và có chứng từ sao kê `CLEAN`, `FINANCE_ACCOUNTING` được tự hạch toán trực tiếp (`approval_request_id` được phép `null`, gắn `policy_version_id`, ghi đầy đủ `M23.Audit_Logs` & đối soát cuối kỳ); mọi khoản **`> 200.000 VND`** bắt buộc duyệt `M23-F04` (`PAYMENT_SHORTFALL_WRITE_OFF`, `Maker != Checker` tại `TEAM`). Luôn ghi `Obligation_Adjustments (direction = 'CREDIT', generates_cash_commission = false)`.
     - `COMMERCIAL_DISCOUNT_CREDIT` & `BAD_DEBT_WRITE_OFF`: mọi mức tiền đều bắt buộc duyệt `M23-F04` (`PAYMENT_COMMERCIAL_DISCOUNT` / `PAYMENT_SHORTFALL_WRITE_OFF`, `Maker != Checker` tại `TEAM`); ghi `Obligation_Adjustments (direction = 'CREDIT', generates_cash_commission = false)` (`CEO-U14`, `INT14`, `RV07`). Nếu tổng `CREDIT` vượt `remaining_open_amount` (Over-Credit theo `Master 5.18 L2883`), phần vượt ghi vào `overpaid_credit_amount` và mở quy trình `REVERSE` / `Refund_Reservations` đúng nguồn thay vì chặn mù.
  3. `RECORD_OR_RESOLVE_INVOICE_DISPUTE` (`CEO-U24`): bật `dispute_active = true` trên `Payment_Obligations` (và `External_Invoice_Records` nếu có) -> **tạm dừng chuỗi nhắc nợ tự động (`dunning_paused_by_dispute = true`)**, mở `Reconciliation_Cases (INVOICE_DISPUTE)` có owner & hạn xử lý, nhưng **tuyệt đối không tự xóa/giảm số nợ phải thu**.
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN — bắt buộc FINANCE_ACCOUNTING; riêng RECORD_OR_RESOLVE_INVOICE_DISPUTE với dispute_active = true mở cho SERVICE_PRINCIPAL M11 theo CEO-U24)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(REGISTER_EXTERNAL_INVOICE | LINK_INVOICE | UNLINK_INVOICE_REVERSAL | CLASSIFY_SHORTFALL | RECORD_OR_RESOLVE_INVOICE_DISPUTE, NN)",
  "obligation_id": "uuid (NN)",
  "expected_obligation_row_version": "integer >= 1 (NN)",
  "posting_date": "date (ISO-8601 NN)",
  "external_invoice_id": "string(120) | null",
  "invoice_line_id": "uuid | null",
  "allocation_id": "uuid | null",
  "reversal_of_link_id": "uuid | null",
  "currency_code": "string(3) (NN)",
  "amount": "decimal_string | null (NN khi LINK_INVOICE / UNLINK_INVOICE_REVERSAL / CLASSIFY_SHORTFALL)",
  "shortfall_category": "enum(PAYER_SHORTFALL_OPEN_AR | VERIFIED_BANK_FEE | COMMERCIAL_DISCOUNT_CREDIT | BAD_DEBT_WRITE_OFF) | null",
  "dispute_active": "boolean | null",
  "evidence_asset_version_id": "uuid | null (bắt buộc NN + CLEAN cho VERIFIED_BANK_FEE / REGISTER_EXTERNAL_INVOICE)",
  "approval_request_id": "uuid | null (bắt buộc NN + APPROVED khi tạo Obligation_Adjustments, trừ VERIFIED_BANK_FEE <= 200.000 VND có chứng từ CLEAN theo Safe Default Pilot GM3-08)",
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "obligation_id": "uuid (NN)",
  "external_invoice_record_id": "uuid | null",
  "invoice_allocation_link_id": "uuid | null",
  "obligation_adjustment_id": "uuid | null",
  "generates_cash_commission": "boolean (NN — luôn false cho mọi Obligation_Adjustments)",
  "remaining_open_amount_after": "decimal_string (NN)",
  "dispute_active": "boolean (NN)",
  "dunning_paused_by_dispute": "boolean (NN)",
  "reconciliation_case_id": "uuid | null",
  "idempotent_replay": "boolean (NN)",
  "obligation_row_version": "integer (bigint NN)",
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
  "expected_permission_version": 12,
  "idempotency_key": "idem-m09-link-inv-misa-2026-000188",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0904",
  "operation": "LINK_INVOICE",
  "obligation_id": "09090909-0909-4909-8909-090909090001",
  "expected_obligation_row_version": 2,
  "posting_date": "2026-12-03",
  "external_invoice_id": "MISA-HD-000188",
  "invoice_line_id": "09090909-0909-4909-8909-090909094001",
  "allocation_id": "09090909-0909-4909-8909-090909095001",
  "reversal_of_link_id": null,
  "currency_code": "VND",
  "amount": "55000000",
  "shortfall_category": null,
  "dispute_active": null,
  "evidence_asset_version_id": "77777777-7777-4777-8777-777777770902",
  "approval_request_id": null,
  "reason": "Doi chieu hoa don ERP MISA phat hanh sau khi da phan bo coc SOW-2026-0042-01"
}
```

- **Example Output:**

```json
{
  "obligation_id": "09090909-0909-4909-8909-090909090001",
  "external_invoice_record_id": "09090909-0909-4909-8909-090909093001",
  "invoice_allocation_link_id": "09090909-0909-4909-8909-090909092001",
  "obligation_adjustment_id": null,
  "generates_cash_commission": false,
  "remaining_open_amount_after": "0",
  "dispute_active": false,
  "dunning_paused_by_dispute": false,
  "reconciliation_case_id": null,
  "idempotent_replay": false,
  "obligation_row_version": 3,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0904"
}
```

---

### 2.5. `C09-P05` — `ReserveAndConfirmPaymentRefund` (`Command RW` — `M09-F06`, `UC13`)

- **Mục đích:** Điều phối đầy đủ vòng đời hoàn tiền bảo toàn số dư (`DB02`): tách hoàn phần tiền chưa phân bổ (`allocation_id IS NULL` — bao gồm tiền khách chuyển nhầm chưa có `Contract` `FA05`) khỏi hoàn phần tiền đã phân bổ (`allocation_id NN`, `FA04`), giữ chỗ nguyên tử trước khi chi tiền, khóa vĩnh viễn khi `UNKNOWN` (`RV08`), xác nhận hoàn tiền nguyên tử (`CONFIRM_REFUND`) và giải phóng giữ chỗ khi từ chối/hủy (`RELEASE_OR_REJECT_RESERVATION`).
- **Quy tắc Khóa cứng (`BLK-M09-03`, `M09-AC03`, `DB02`, `FA04`, `FA05`, `RV08`, `CX-U16`, `INV-26`, `GM3-03`, `GM3-04`):**
  1. **Công thức Bất biến Giữ chỗ & Thứ tự Khóa (`Master 3.13.4 L1522`, `5.18 L2884`, `GM3-04`):** Khóa đúng Canonical Lock Order: lấy **`SELECT ... FOR KEY SHARE` trên `Finance_Periods (ledger_kind = 'AR_RECEIPTS', status = 'OPEN')`** *(bắt buộc tại `CONFIRM_REFUND`; lệnh `RESERVE_*` không bị chặn nếu kỳ gốc đóng về sau vì `CONFIRM_REFUND` hạch toán vào kỳ `OPEN` kế tiếp `U12`)* $\rightarrow$ lấy **`SELECT ... FOR UPDATE`** trên `Payments` (`original_payment_id`, `verification_state = 'CONFIRMED'`, `direction = 'RECEIPT'`) $\rightarrow$ `Payment_Obligations` (nếu `allocation_id NN`) $\rightarrow$ `Payment_Allocations` (nếu `allocation_id NN`) $\rightarrow$ `Refund_Reservations`. Kiểm tra `request_hash` (`SHA-256` payload chuẩn hóa) cho khóa `(original_payment_id, operation_id, item_key)` (`409 IDEMPOTENCY_PAYLOAD_CONFLICT` nếu replay khác payload) và chụp `component_snapshot_json` (`service_net / production_net / media_net / tax_component / other_component / eligible_service_net`) cho mọi nhánh `ALLOCATED_REVERSAL`. Bắt buộc bảo toàn:
     - $\text{Available} = C - R - A - R_u \ge 0$ (nếu `allocation_id IS NULL`: `reserve_amount <= Available`).
     - $R + R_u + \sum R_a(a) \le C$.
     - $0 \le R_a(a) \le A_{\text{effective}}(a)$, và lệnh giữ chỗ mới trên allocation `a` bắt buộc `r <= A_effective(a) - Ra_existing(a)` (không trừ kép `Ra` vào `Available` `FA04`).
     - Vi phạm bất kỳ bất biến nào $\rightarrow$ **`409 INSUFFICIENT_AVAILABLE_BALANCE`**.
  2. **Thẩm quyền Duyệt (`CX-U16`, `[OPEN-GAP: GAP-M09-03]`):** Mọi lệnh `RESERVE_*` bắt buộc tham chiếu `approval_request_id` đã `APPROVED` trên `M23-F04` (`action_type = 'PAYMENT_REFUND_APPROVAL'`, hoặc quyết định liên kết từ `TICKET_REMEDY_PROPOSAL_APPROVAL` của `M11` / `RECOVERY_REMEDY_APPROVAL` của `M12` cho hoàn tiền/goodwill trên `Recovery_Promises_And_Remedies` qua khóa ngoại logic & DB `CHECK` [`M12-AC02`], `Maker != Checker` tại `TEAM`); AM/CSKH không được tự tạo hoàn tiền hoặc hứa chắc hoàn tiền trước phê duyệt tài chính (`422 APPROVAL_REQUIRED_M23_F04`).
  3. **Hoàn dư (`allocation_id IS NULL`) vs Hoàn đã phân bổ (`allocation_id NN`) & Single Ledger Source (`GM3-03`):**
     - Khi `CONFIRM_REFUND` cho hoàn dư (`allocation_id IS NULL`): lấy `SELECT ... FOR KEY SHARE` trên `Finance_Periods (AR_RECEIPTS, OPEN)`, tạo đúng `1` bản ghi `Payments (direction = 'REFUND', original_payment_id NN, verification_state = 'CONFIRMED', finance_period_id NN)` và đóng `Refund_Reservations -> CONFIRMED` trong cùng transaction; **tuyệt đối không tạo dòng `REVERSE` trong `Payment_Allocations` và không phát sự kiện trừ hoa hồng (`FA05`)**.
     - Khi `CONFIRM_REFUND` cho hoàn đã phân bổ (`allocation_id NN`): trong cùng `1` DB transaction khóa theo Canonical Lock Order (`Finance_Periods FOR KEY SHARE -> Payments FOR UPDATE -> Payment_Obligations FOR UPDATE -> Payment_Allocations FOR UPDATE -> Refund_Reservations FOR UPDATE`), tạo `1` `Payments (direction = 'REFUND')`, ghi dòng `REVERSE` mang đầy đủ `6` thành phần kinh tế từ `component_snapshot_json` vào `Payment_Allocations` (`Nhóm C`), **hoàn tác đồng bộ `allocated_cash_amount` & `remaining_open_amount` trên `Payment_Obligations`**, đóng `Refund_Reservations -> CONFIRMED`, và phát `M09.RefundReservedOrConfirmed` (mang đủ `buyer_account_id, buyer_contact_id, order_line_id`) + `M09.AllocationCommittedOrReversed (REVERSE)` (nếu kỳ gốc đã `CLOSED`, hạch toán vào kỳ `OPEN` kế tiếp kèm `source_occurred_at` & `target_closed_period_id` `U12`/`CEO-U23`). Theo quy ước **Single Ledger Source (`GM3-03`)**, tại `M17` chỉ `M09.AllocationCommittedOrReversed (REVERSE)` giảm `prefunded_cash_allocated_amount`, còn `M09.RefundReservedOrConfirmed (CONFIRMED)` chỉ **nhả** `active_refund_hold_amount` (không trừ tiền mặt lần 2).
  4. **Cơ chế `P0` Manual UNC vs `P1` Payment Gateway & Bẫy `UNKNOWN` (`RV08`, `INV-26`):** Ở `P0 SL05`, `ENABLE_M09_REFUND_GATEWAY_P1 = OFF` — Finance xác nhận hoàn tiền bằng chứng từ UNC/sao kê `CLEAN` (`CONFIRM_REFUND`). Khi bật `P1` qua `C19` (`allow_auto_retry = false`, ngoài DB lock): nếu timeout/mạng đứt chuyển `Refund_Reservations.status = 'UNKNOWN_OUTCOME'`, **giữ nguyên giữ chỗ vĩnh viễn**; quá `ttl_alert_at` chỉ phát cảnh báo đối soát (`M24-F05`) & mở `Reconciliation_Cases (REFUND_UNKNOWN_OUTCOME)`, **tuyệt đối không tự giải phóng giữ chỗ theo TTL (`RV08`)** — chỉ được đóng sau khi đối soát sao kê ngân hàng + duyệt kép `M23-F04 (PAYMENT_UNKNOWN_OUTCOME_OVERRIDE)`.
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN — bắt buộc FINANCE_ACCOUNTING / FINANCE_APPROVER)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(RESERVE_UNALLOCATED_REFUND | RESERVE_ALLOCATED_REFUND | CONFIRM_REFUND | RECORD_UNKNOWN_OUTCOME | RELEASE_OR_REJECT_RESERVATION, NN)",
  "original_payment_id": "uuid (NN)",
  "expected_payment_row_version": "integer >= 1 (NN)",
  "refund_reservation_id": "uuid | null (bắt buộc NN trừ khi RESERVE_*)",
  "expected_reservation_row_version": "integer | null",
  "operation_id": "string(80) (NN — mã lệnh hoàn tiền chống trùng)",
  "item_key": "string(80) (NN — khóa dòng hoàn trong lệnh)",
  "allocation_id": "uuid | null (NULL cho hoàn dư FA05; NN cho hoàn đã phân bổ FA04)",
  "posting_date": "date (ISO-8601 NN)",
  "currency_code": "string(3) (NN)",
  "refund_amount": "decimal_string (NN — hữu hạn > 0, VND nguyên đồng)",
  "request_hash": "string(64) (NN — SHA-256 payload chuẩn hóa chống replay lệch payload 409 theo Master L2884)",
  "component_snapshot_json": {
    "service_net": "decimal_string (NN — 0 nếu UNALLOCATED_SURPLUS)",
    "production_net": "decimal_string (NN — 0 nếu UNALLOCATED_SURPLUS)",
    "media_net": "decimal_string (NN — 0 nếu UNALLOCATED_SURPLUS)",
    "tax_component": "decimal_string (NN — 0 khi DEP-02 DRAFT)",
    "other_component": "decimal_string (NN — 0 nếu không phát sinh)",
    "eligible_service_net": "decimal_string (NN — tiền thực thu thuần dòng SERVICE cần đảo; tách bạch khỏi PRODUCTION theo GM3-03)"
  },
  "beneficiary_account_ref": "string(160) (NN — chuỗi tham chiếu đã mask/tokenize của tài khoản nhận hoàn đã xác minh)",
  "beneficiary_memo": "string(500) | null",
  "approval_request_id": "uuid (NN — M23-F04 APPROVED)",
  "unc_or_provider_evidence_asset_version_id": "uuid | null (bắt buộc NN + CLEAN khi CONFIRM_REFUND ở P0)",
  "provider_refund_ref": "string(160) | null",
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "refund_reservation_id": "uuid (NN)",
  "reservation_status": "enum(RESERVED | DISPATCHED_PENDING_P1 | UNKNOWN_OUTCOME | CONFIRMED | RELEASED_REJECTED, NN)",
  "refund_kind": "enum(UNALLOCATED_SURPLUS | ALLOCATED_REVERSAL, NN)",
  "refund_payment_id": "uuid | null (NN khi CONFIRMED — Payments.direction = REFUND)",
  "reversal_allocation_id": "uuid | null (chỉ NN khi ALLOCATED_REVERSAL & CONFIRMED; luôn null với UNALLOCATED_SURPLUS)",
  "available_to_allocate_after": "decimal_string (NN)",
  "ttl_auto_release_forbidden": "boolean (NN — luôn true theo RV08)",
  "idempotent_replay": "boolean (NN)",
  "reservation_row_version": "integer (bigint NN)",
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
  "expected_permission_version": 12,
  "idempotency_key": "idem-m09-refund-res-20261215-001",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0905",
  "operation": "RESERVE_ALLOCATED_REFUND",
  "original_payment_id": "09090909-0909-4909-8909-090909090101",
  "expected_payment_row_version": 2,
  "refund_reservation_id": null,
  "expected_reservation_row_version": null,
  "operation_id": "RF-20261215-001",
  "item_key": "LINE-01",
  "allocation_id": "09090909-0909-4909-8909-090909095001",
  "posting_date": "2026-12-15",
  "currency_code": "VND",
  "refund_amount": "15000000",
  "request_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "component_snapshot_json": {
    "service_net": "15000000",
    "production_net": "0",
    "media_net": "0",
    "tax_component": "0",
    "other_component": "0",
    "eligible_service_net": "15000000"
  },
  "beneficiary_account_ref": "BEN-VERIFIED-ANPHAT-001",
  "beneficiary_memo": "Hoan mot phan phi dich vu theo quyet dinh duyet",
  "approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0905",
  "unc_or_provider_evidence_asset_version_id": null,
  "provider_refund_ref": null,
  "reason": "Hoan 15.000.000 VND phan dich vu chua thuc hien theo phu luc thanh ly"
}
```

- **Example Output:**

```json
{
  "refund_reservation_id": "09090909-0909-4909-8909-090909091001",
  "reservation_status": "RESERVED",
  "refund_kind": "ALLOCATED_REVERSAL",
  "refund_payment_id": null,
  "reversal_allocation_id": null,
  "available_to_allocate_after": "0",
  "ttl_auto_release_forbidden": true,
  "idempotent_replay": false,
  "reservation_row_version": 1,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0905"
}
```

---

### 2.6. `C09-P06` — `CloseFinancePeriodAndPostLateAdjustment` (`Command RW` — `M09-F07`, `Master 9.6`, `GM3-04`)

- **Mục đích:** Quản trị mở/đóng `4` sổ kỳ kế toán độc lập trên `Finance_Periods` (**`AR_RECEIPTS | COMMISSION | COST_BUDGET | PAYROLL_DISBURSEMENT`**), hạch toán điều chỉnh trễ sang kỳ `OPEN` kế tiếp khi sự kiện phát sinh vào kỳ đã đóng (`U12`, `CEO-U23`), và nạp số dư công nợ/cọc đầu kỳ `CUTOVER_INFLIGHT` (`Master 9.6`, `GM3-03`).
- **Quy tắc Khóa cứng (`BLK-M09-04/05`, `M09-AC04`, `DB03`, `FA02`, `FA03`, `U12`, `CEO-U23`, `GM3-03`, `GM3-04`):**
  1. **Không chồng lấn kỳ (`EXCLUDE USING gist`):** `[period_start, period_end)` không bao giờ chồng lấn trên cùng `(tenant_id, legal_entity_id, ledger_kind)`.
  2. **Kiến trúc Đóng `4` Sổ Kỳ Độc lập & Nhả DB Lock Ngay Nếu Còn Pending (`FA02`, `FA03`, `M09-AC04`, `GM3-04`, `AUD-W3-C09`):** **Chỉ duy nhất lệnh `CLOSE_PERIOD` lấy khóa độc quyền `SELECT ... FOR UPDATE` trên dòng `Finance_Periods`** (loại trừ tương hỗ tuyệt đối với mọi lệnh ghi sổ thường `SELECT ... FOR KEY SHARE` của `M09`, `M10` và `M17` theo cùng Canonical Lock Order). Sau đó kiểm tra tức thời cục bộ trong DB theo đúng `ledger_kind` đang đóng:
     - **`CLOSE_PERIOD (AR_RECEIPTS)`:** chốt sổ thu tiền & đối soát nội bộ `M09` độc lập (**KHÔNG gọi** `C10-P06` hay `C17-P06` để hóa đơn Ads về trễ không chặn khóa sổ tiền mặt): kiểm watermark sự kiện `M09.*` thuộc kỳ `AR_RECEIPTS` trên `M23.Internal_Outbox_Events == 0`, đếm `Reconciliation_Cases` có `blocks_period_close = true` đang `OPEN | PENDING_APPROVAL == 0`, và đếm `Refund_Reservations` ở `UNKNOWN_OUTCOME == 0`.
     - **`CLOSE_PERIOD (COMMISSION)`:** gọi **`M10.QueryCommissionPeriodCloseReadiness` (`C10-P06`)** và (từ `SL07` khi bật `M05`) **`M05.QueryReferralPeriodCloseReadiness` (`C05-P08`)** trong DB cục bộ (`0` I/O ngoài `FA03`), xác nhận đồng thời `ready_to_close == true` (`pending_m09_watermark_count == 0`, `open_blocking_disputes_count == 0`, `unknown_outcome_reservations_count / unknown_outcome_payout_batches_count == 0`).
     - **`CLOSE_PERIOD (COST_BUDGET)`:** **chỉ gọi `M17.QueryBudgetPeriodCloseReadiness` (`C17-P06`)** (system call nội bộ truyền `ledger_kind = 'COST_BUDGET'`, `period_start`, `period_end`, `close_watermark`, không đòi `expected_permission_version`, caller = `M09-F07`) xác nhận `ready_to_close == true` (`pending_m09_watermark_count == 0`, `unknown_cost_basis_entries_count == 0`, `pending_media_spend_reconciliation_count == 0`, `inflight_cutover_budgets_count == 0`).
     - **`CLOSE_PERIOD (PAYROLL_DISBURSEMENT)`:** gọi **`M22.CheckPayrollPeriodCloseReadiness` (`C22-P01`, [C22](M22-HRM-PAYROLL-EVENTS.md) — 2-Way Synced Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT`)** trong DB cục bộ (`0` I/O ngoài `FA03`), xác nhận `is_ready_to_close == true` (không còn `Payroll_Runs` chưa `LOCKED`, không còn `Salary_Payment_Items` ở `UNKNOWN` `H-T38` hay chưa đối soát, và không còn `Commission_Payroll_Links` treo dở cho `(tenant_id, legal_entity_id, finance_period_id)`).
     - Nếu **bất kỳ điều kiện nào của sổ kỳ đang đóng chưa sạch** (và chưa có ngoại lệ `FINANCE_PERIOD_CLOSE_EXCEPTION` `APPROVED` từ `M23-F04`) $\rightarrow$ **NHẢ DB LOCK NGAY LẬP TỨC (rollback transaction ngắn), không chờ consumer hay I/O ngoài, và trả `409 PERIOD_CLOSE_PENDING_PREREQUISITES`** kèm danh sách blocker cụ thể. Nếu đủ điều kiện $\rightarrow$ chuyển `Finance_Periods.status = 'CLOSED'`, chèn ảnh chụp bất biến vào `Finance_Period_Close_Snapshots` (`Nhóm C`), và phát `M09.FinancePeriodClosed` (`Lane 2`).
  3. **Điều chỉnh trễ sau khóa kỳ (`U12`, `CEO-U23`):** Tuyệt đối không sửa dòng đã ghi trong kỳ `CLOSED` (mọi lệnh ghi vào kỳ đóng trả thống nhất **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`**). Lệnh `POST_LATE_ADJUSTMENT_TO_OPEN_PERIOD` lấy `SELECT ... FOR KEY SHARE` trên kỳ `OPEN` kế tiếp (`finance_period_id`), bảo toàn nguyên vẹn `source_occurred_at` gốc và `target_closed_period_id` tham chiếu kỳ đã khóa.
  4. **Nạp đầu kỳ `CUTOVER_INFLIGHT` & Bảo toàn Hoa hồng Kỳ Tương lai (`Master 9.6`, `GM3-03`, `AUD-W3-H11`):** Chạy `CUTOVER_DRY_RUN` đối chiếu khớp từng đồng tổng phải thu mở, tổng tiền cọc chưa phân bổ và tổng ký quỹ Media với biên bản kế toán trước khi `CUTOVER_COMMIT`; gắn cứng `source_mode = 'CUTOVER_INFLIGHT'` và `suppress_automation_on_cutover = true`. **Chỉ gắn `opening_balance_no_live_commission = true` cho các khoản thực thu/cọc đã ghi nhận trước `T_cutover`**; các kỳ nghĩa vụ tương lai còn mở của hợp đồng `CUTOVER_INFLIGHT` khi thu tiền `LIVE` sau `T_cutover` bắt buộc đặt **`opening_balance_no_live_commission = false`** (khớp `M10`).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN — bắt buộc FINANCE_ACCOUNTING / FINANCE_APPROVER)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(OPEN_PERIOD | CLOSE_PERIOD | POST_LATE_ADJUSTMENT_TO_OPEN_PERIOD | CUTOVER_DRY_RUN | CUTOVER_COMMIT, NN)",
  "finance_period_id": "uuid | null (NN khi CLOSE_PERIOD / POST_LATE_ADJUSTMENT_TO_OPEN_PERIOD)",
  "expected_period_row_version": "integer | null",
  "ledger_kind": "enum(AR_RECEIPTS | COMMISSION | COST_BUDGET | PAYROLL_DISBURSEMENT, NN)",
  "period_start": "date | null",
  "period_end": "date | null",
  "close_watermark": "string(128) | null (watermark outbox M23-F12 tại thời điểm kiểm đóng kỳ)",
  "target_closed_period_id": "uuid | null (NN khi POST_LATE_ADJUSTMENT_TO_OPEN_PERIOD)",
  "source_occurred_at": "timestamptz | null (UTC — bảo toàn ngày phát sinh thực tế)",
  "approval_request_id": "uuid | null (NN nếu có FINANCE_PERIOD_CLOSE_EXCEPTION)",
  "cutover_control_totals": {
    "currency_code": "string(3)",
    "expected_open_ar_total": "decimal_string",
    "expected_unallocated_advance_total": "decimal_string",
    "expected_media_prefund_total": "decimal_string"
  },
  "reason": "string(500) (NN)"
}
```

- **Output Schema:**

```json
{
  "finance_period_id": "uuid | null",
  "period_status": "enum(OPEN | CLOSED, NN)",
  "close_snapshot_id": "uuid | null (NN khi CLOSE_PERIOD thành công)",
  "pending_watermark_count": "integer >= 0 (NN)",
  "open_blocking_cases_count": "integer >= 0 (NN)",
  "cutover_balance_matched": "boolean | null",
  "opening_balance_no_live_commission": "boolean (NN)",
  "idempotent_replay": "boolean (NN)",
  "period_row_version": "integer (bigint NN)",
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
  "expected_permission_version": 12,
  "idempotency_key": "idem-m09-close-period-2026-12-ar",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0906",
  "operation": "CLOSE_PERIOD",
  "finance_period_id": "09090909-0909-4909-8909-090909096001",
  "expected_period_row_version": 1,
  "ledger_kind": "AR_RECEIPTS",
  "period_start": "2026-12-01",
  "period_end": "2027-01-01",
  "close_watermark": "outbox-seq-20261231-99881",
  "target_closed_period_id": null,
  "source_occurred_at": null,
  "approval_request_id": null,
  "cutover_control_totals": {
    "currency_code": "VND",
    "expected_open_ar_total": "0",
    "expected_unallocated_advance_total": "0",
    "expected_media_prefund_total": "0"
  },
  "reason": "Dong ky thu tien AR_RECEIPTS thang 12/2026 doc lap sau khi doi soat sach sao ke va case noi bo M09"
}
```

- **Example Output:**

```json
{
  "finance_period_id": "09090909-0909-4909-8909-090909096001",
  "period_status": "CLOSED",
  "close_snapshot_id": "09090909-0909-4909-8909-090909096901",
  "pending_watermark_count": 0,
  "open_blocking_cases_count": 0,
  "cutover_balance_matched": null,
  "opening_balance_no_live_commission": false,
  "idempotent_replay": false,
  "period_row_version": 2,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0906"
}
```

---

### 2.7. `C09-P07` — `ListOpenReconciliationCasesForPrincipal` & `TransferReconciliationCaseOwnership` (`Query RO` + `Command RW` — `M14-F06`, `AUD-W3-M03`)

- **Mục đích:** Hỗ trợ quy trình bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`) của `M14-F06` (`OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE`) bằng cách liệt kê và chuyển giao các `Reconciliation_Cases` đang mở (rollup cứng `source_subtype = 'RECONCILIATION_CASE_OWNER'` vào bucket `TASK` trong `C14 §2.6`), đồng thời giữ bất biến `original_created_by_id`, người xác nhận/duyệt tài chính lịch sử và sổ cái `Nhóm C` (`CEO-U15`, `INT15`).
- **Input Schema:**

```json
{
  "ListOpenReconciliationCasesForPrincipalInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN — fan-out từng workspace dưới BindDbTransactionContext)",
    "principal_id": "uuid (NN)",
    "expected_permission_version": "integer >= 1 (NN)",
    "correlation_id": "uuid (NN)"
  },
  "TransferReconciliationCaseOwnershipInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "offboarding_case_id": "uuid (NN)",
    "case_type": "enum(OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE, NN)",
    "from_principal_id": "uuid (NN)",
    "to_principal_id": "uuid (NN — custodian tại PHASE_1_CUSTODIAN_LOCK hoặc người nhận chính thức tại PHASE_2_CONFIRMED_HANDOVER)",
    "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER, NN)",
    "reconciliation_case_ids": ["uuid"],
    "expected_row_version_map": [
      {
        "reconciliation_case_id": "uuid (NN)",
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
  "ListOpenReconciliationCasesForPrincipalOutput": {
    "rollup_resource_category": "TASK",
    "m14_rollup_bucket": "TASK",
    "source_subtype": "RECONCILIATION_CASE_OWNER",
    "open_cases": [
      {
        "reconciliation_case_id": "uuid (NN)",
        "case_type": "enum(POSSIBLE_DUPLICATE | UNIDENTIFIED_PAYER | SALES_MATCH_PROPOSAL | THIRD_PARTY_PAYER | SHORTFALL_REVIEW | INVOICE_DISPUTE | REFUND_UNKNOWN_OUTCOME, NN)",
        "legal_entity_id": "uuid (NN)",
        "due_at": "timestamptz | null (UTC)",
        "row_version": "integer (bigint NN)"
      }
    ],
    "correlation_id": "uuid (NN)"
  },
  "TransferReconciliationCaseOwnershipOutput": {
    "transferred_count": "integer >= 0 (NN)",
    "preserved_historical_approvers": "boolean (NN — luôn true)",
    "idempotent_replay": "boolean (NN)",
    "correlation_id": "uuid (NN)"
  }
}
```

- **Example Input:**

```json
{
  "TransferReconciliationCaseOwnershipInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "offboarding_case_id": "14141414-1414-4141-8141-141414140901",
    "case_type": "OFFBOARD",
    "from_principal_id": "55555555-5555-4555-8555-555555555509",
    "to_principal_id": "55555555-5555-4555-8555-555555555519",
    "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
    "reconciliation_case_ids": ["09090909-0909-4909-8909-090909097501"],
    "expected_row_version_map": [
      {
        "reconciliation_case_id": "09090909-0909-4909-8909-090909097501",
        "expected_row_version": 2
      }
    ],
    "expected_permission_version": 15,
    "idempotency_key": "idem-m09-handover-case-7501",
    "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0907"
  }
}
```

- **Example Output:**

```json
{
  "TransferReconciliationCaseOwnershipOutput": {
    "transferred_count": 1,
    "preserved_historical_approvers": true,
    "idempotent_replay": false,
    "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0907"
  }
}
```

---

### 2.8. `C09-P08` — `AcquireOpenFinancePeriodFence` (`Lock / Read Fence` — `M09-F07` $\leftrightarrow$ `M10`, `M17`, `M05` & `M22`, `GM3-04`, `CR-20261206-STEP21-M21-M22-ALIGNMENT`)

- **Mục đích:** Cổng chia sẻ trong cùng DB transaction (`SL05/SL07/SL11 PG-First`) cho phép mọi lệnh ghi sổ thường của `M10` (`M10-F03/05/06/07`, `C10-P03..P05`, `ledger_kind = 'COMMISSION'`), `M05` (`M05-F04..07`, `C05-P05`, `ledger_kind = 'COMMISSION'`), `M17` (`M17-F02/03/05/07`, `C17-P02..P04`, `ledger_kind = 'COST_BUDGET'`) và **`M22` (`M22-F20`, `Salary_Payment_Batches` / `Salary_Payment_Items`, `ledger_kind = 'PAYROLL_DISBURSEMENT'` — đồng bộ Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT`)** lấy khóa đọc chia sẻ **`SELECT ... FOR KEY SHARE`** trên đúng dòng `Finance_Periods (ledger_kind IN ('COMMISSION', 'COST_BUDGET', 'PAYROLL_DISBURSEMENT'), status = 'OPEN')` đầu tiên theo Canonical Lock Order (`DB03`, `FA02`, `GM3-04`). Nhờ `FOR KEY SHARE`, nhiều giao dịch `M10`, `M05`, `M17` và `M22` chạy song song không tự chặn nhau (và hoàn toàn tách lập với sổ `AR_RECEIPTS`) nhưng loại trừ tương hỗ tuyệt đối với `C09-P06 CLOSE_PERIOD` (`SELECT ... FOR UPDATE`). Nếu kỳ đã `CLOSED`, trả thống nhất mã lỗi **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`** kèm `next_open_period_id` (nếu có) để `M10`/`M05`/`M17`/`M22` định tuyến điều chỉnh / `CLAWBACK_ADJUSTMENT` / `TRUE_UP_DELTA` / `Payroll Adjustment` sang kỳ mở kế tiếp (`U12`, `CMO-U17`, `CMO-U21`, `RV18`, `H-T32`).
- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "ledger_kind": "enum(COMMISSION | COST_BUDGET | PAYROLL_DISBURSEMENT, NN)",
  "finance_period_id": "uuid | null (nếu null thì tìm theo posting_date)",
  "posting_date": "date (ISO-8601 NN)",
  "lock_mode": "enum(FOR_KEY_SHARE, NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "finance_period_id": "uuid (NN)",
  "period_code": "string(30) (NN)",
  "ledger_kind": "enum(COMMISSION | COST_BUDGET | PAYROLL_DISBURSEMENT, NN)",
  "period_status": "enum(OPEN | CLOSED, NN)",
  "period_start": "date (ISO-8601 NN)",
  "period_end": "date (ISO-8601 NN)",
  "fence_acquired": "boolean (NN — true chỉ khi period_status = OPEN)",
  "next_open_period_id": "uuid | null (chỉ điền gợi ý khi period_status = CLOSED)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "ledger_kind": "COMMISSION",
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "posting_date": "2026-12-25",
  "lock_mode": "FOR_KEY_SHARE",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0908"
}
```

- **Example Output:**

```json
{
  "finance_period_id": "09090909-0909-4909-8909-090909096010",
  "period_code": "COMM-2026-12",
  "ledger_kind": "COMMISSION",
  "period_status": "OPEN",
  "period_start": "2026-12-01",
  "period_end": "2027-01-01",
  "fence_acquired": true,
  "next_open_period_id": null,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0908"
}
```

---

## 3. Sự kiện Miền (Domain Events — Qua `M23-F12.Internal_Outbox_Events` `Lane 2`)

### 3.1. Event Envelope Chuẩn `M09` (`schema_version = "1.0"`)

```json
{
  "event_id": "uuid (NN)",
  "event_type": "enum(M09.ObligationCreatedOrAdjusted | M09.PaymentConfirmed | M09.DepositOrPaymentAllocated | M09.AllocationCommittedOrReversed | M09.InvoiceAllocationLinked | M09.RefundReservedOrConfirmed | M09.FinancePeriodClosed, NN)",
  "schema_version": "1.0",
  "aggregate_type": "enum(PAYMENT_OBLIGATION | PAYMENT | PAYMENT_ALLOCATION | OBLIGATION_ADJUSTMENT | INVOICE_ALLOCATION_LINK | REFUND_RESERVATION | FINANCE_PERIOD, NN)",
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
    "detail_note": "Object field-map sạch BOPLA/no-PII theo từng dòng sự kiện Mục 3.2"
  }
}
```

- **Example Envelope (`M09.DepositOrPaymentAllocated`):**

```json
{
  "event_id": "01934d90-0000-7000-8000-000000000903",
  "event_type": "M09.DepositOrPaymentAllocated",
  "schema_version": "1.0",
  "aggregate_type": "PAYMENT_ALLOCATION",
  "aggregate_id": "09090909-0909-4909-8909-090909095001",
  "aggregate_version": 1,
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "occurred_at": "2026-12-02T02:20:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0903",
  "causation_id": "09090909-0909-4909-8909-090909090101",
  "payload": {
    "allocation_id": "09090909-0909-4909-8909-090909095001",
    "payment_id": "09090909-0909-4909-8909-090909090101",
    "obligation_id": "09090909-0909-4909-8909-090909090001",
    "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
    "order_id": "99999999-9999-4999-8999-999999990801",
    "order_line_id": "99999999-9999-4999-8999-999999990811",
    "buyer_account_id": "66666666-6666-4666-8666-666666666610",
    "buyer_contact_id": null,
    "payment_milestone_id": "99999999-9999-4999-8999-999999990821",
    "milestone_kind": "DEPOSIT",
    "line_category": "SERVICE",
    "economic_scope": "AGENCY_SERVICE_ECONOMICS",
    "currency_code": "VND",
    "allocated_amount": "55000000",
    "milestone_total_collected_amount": "55000000",
    "milestone_fully_collected": true,
    "source_mode": "LIVE",
    "opening_balance_no_live_commission": false
  }
}
```

### 3.2. Danh mục 7 Sự kiện `M09` Phát hành (`Published Events` — `Lane 2`)

| Event Name | Payload cốt lõi | Consumers | Ý nghĩa & Kỷ luật xử lý |
| :--- | :--- | :--- | :--- |
| `M09.ObligationCreatedOrAdjusted` | `obligation_id`, `contract_id`, `order_id`, `order_line_id`, `payment_milestone_id`, `line_category`, `economic_scope`, `currency_code`, `gross_amount`, `adjusted_delta_amount`, `remaining_open_amount`, `obligation_status`, `adjustment_id`, `adjustment_type`, `generates_cash_commission` *(luôn `false`)*, `dispute_active`, `dunning_paused_by_dispute`, `source_mode`, `suppress_automation_on_cutover`, `row_version` | **`M04` (`C04`)**, `M08`, **`M10` (`C10` — Explicit `NO-OP` `RV07`)**, **`M11` (`C11` 2-Way Synced)**, **`M17` (`C17` 2-Way Synced)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05`, `M24-F06` | **`M04` tạm dừng ngay nhắc nợ tự động & gọi `C19-P07` hủy intent chờ khi `dispute_active = true` / `dunning_paused_by_dispute = true` hoặc `suppress_automation_on_cutover = true`, giữ nguyên công nợ gốc theo `CEO-U24`**; `M08` đồng bộ `m09_sync_status`; `M11` đối chiếu trạng thái `dispute_active` / `dunning_paused_by_dispute` (`CEO-U24`) và kết quả hạch toán credit/điều chỉnh; `M17` đồng bộ nghĩa vụ dòng Media/Dịch vụ; **`M18` (`C18`) cập nhật tuổi nợ AR tách theo `economic_scope`**; `M24-F06` lập chỉ mục `Command_Palette_Index` (`PAYMENT_OBLIGATION`) & `CUSTOMER_360_TIMELINE` (ẩn chi tiết bank/write-off); `M24-F05` tạm dừng nhắc nợ khi `dispute_active = true` (`CEO-U24`) hoặc `suppress_automation_on_cutover = true`; **`M10` khóa cứng `NO-OP`, tuyệt đối không phát sinh hoa hồng tiền mặt giả từ `Obligation_Adjustments` (`RV07`)**. |
| `M09.PaymentConfirmed` | `payment_id`, `direction` (`RECEIPT \| REFUND`), `legal_entity_id`, `bank_account_id`, `currency_code`, `confirmed_amount`, `verification_state` (`CONFIRMED`), `matching_state` (`UNIDENTIFIED \| IDENTIFIED`), `value_date`, `received_at_utc`, `source_mode`, `opening_balance_no_live_commission`, `row_version` | **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05`, `M24-F06` | Ghi nhận dòng tiền đã xác thực vào/ra tài khoản pháp nhân (kể cả `UNIDENTIFIED` theo `CEO-U06` trên `M18` `C18`); `M24-F06` chiếu `Command_Palette_Index` (`PAYMENT`) sạch BOPLA; `M24-F05` cảnh báo hàng đợi đối soát khi `matching_state = 'UNIDENTIFIED'`. |
| `M09.DepositOrPaymentAllocated` | `allocation_id`, `payment_id`, `obligation_id`, `contract_id`, `order_id`, `order_line_id`, `buyer_account_id \| null`, `buyer_contact_id \| null`, `payment_milestone_id`, `milestone_kind` (`DEPOSIT \| MEDIA_PREFUND`), `line_category`, `economic_scope` (`AGENCY_SERVICE_ECONOMICS \| CLIENT_MEDIA_PASS_THROUGH`), `currency_code`, `allocated_amount`, `milestone_total_collected_amount`, `milestone_fully_collected`, `source_mode`, `opening_balance_no_live_commission` | **`M08` (`C08-P04`)**, **`M17` (`C17` 2-Way Synced)**, `M24-F05` | Bắt tay sang `M08-F04` & `M17` (`GM3-03`): phân bổ `milestone_kind = 'DEPOSIT'` (`AGENCY_SERVICE_ECONOMICS`) mở `M08.delivery_auth_status -> FULL`; từ `SL05`, **`M17` giữ SSoT duy nhất cấp `order_line_id` 5-tuple** cho Media (`M08.media_auth_status` chỉ là Read-Only Worst-Line Projection từ `M17`, cấm ping-pong loop); tại `M17`, sự kiện này chỉ là tín hiệu mốc thu cọc/prefund (**không cộng tiền mặt lần 2** vì `M09.AllocationCommittedOrReversed` mới là Single Ledger Source). |
| `M09.AllocationCommittedOrReversed` | `allocation_id`, `entry_type` (`ALLOCATE \| REVERSE`), `reversed_allocation_id \| null`, `payment_id`, `obligation_id`, `contract_id`, `order_id`, `order_line_id`, `buyer_account_id \| null`, `buyer_contact_id \| null`, `line_category` (`SERVICE \| PRODUCTION \| MEDIA_PASS_THROUGH`), `economic_scope`, `currency_code`, `amount`, `service_net`, `production_net`, `media_net`, `tax_component`, `other_component`, `eligible_service_net` *(đúng `6` trường phẳng theo `Master 5.11` — không có mảng `allocated_components[]`)*, `finance_period_id`, `posting_date`, `source_occurred_at`, `target_closed_period_id \| null`, `source_mode`, `opening_balance_no_live_commission` | **`M10` (`C10` 2-Way Synced)**, **`M17` (`C17` 2-Way Synced)**, **`M05` (`C05` 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F06` | **NGUỒN SỔ CÁI DUY NHẤT (`Single Ledger Source` — `GM3-03`):** (1) **Tại `M10` (`C10`):** đọc trực tiếp `6` trường phẳng; `eligible_service_net` mang nghĩa trung lập là tiền thực thu thuần của dòng `SERVICE` sau trừ VAT/media/write-off (`0 <= eligible_service_net <= service_net`, bằng `0` khi `opening_balance_no_live_commission = true` hoặc `line_category <> 'SERVICE'`), tách bạch khỏi quyền tự quyết tính hoa hồng `PRODUCTION` theo `Policy_Snapshots` của `M10`; là nguồn duy nhất tính `Preview` (`ALLOCATE`) và đảo sổ cái (`REVERSE`), chống đảo trùng `200%`. (2) **Tại `M17` (`C17`):** là nguồn duy nhất thay đổi `prefunded_cash_allocated_amount` (`ALLOCATE -> M09_CASH_ALLOCATION` tăng tiền; `REVERSE -> M09_CASH_ALLOCATION_REVERSED` giảm tiền, chống cộng/trừ kép `200%`). (3) **Tại `M05` (`C05` 2-Way Synced):** là nguồn duy nhất tính thưởng giới thiệu ngoài `Scope 2` (`eligible_service_net`, loại trừ `MEDIA_PASS_THROUGH`/VAT/`opening_balance_no_live_commission = true`) và tích điểm `P2`, đảo pro-rata đúng `1` lần trên `REVERSE` (`M05-AC02`, `U23-R`, `U23-L`) hoặc ghi `CLAWBACK_ADJUSTMENT` vào kỳ `OPEN` kế tiếp (`CMO-U21`). (4) **Tại `M18` (`C18` 2-Way Synced) & `M24-F06`:** ghi nhận dòng thực thu `Cash Collected` tách thuế/media (`INV-20`, `CMO-U21`) & timeline đã mask. |
| `M09.InvoiceAllocationLinked` | `invoice_allocation_link_id`, `entry_type` (`LINK \| UNLINK_REVERSAL`), `allocation_id`, `obligation_id`, `external_invoice_record_id`, `external_invoice_id`, `invoice_line_id`, `mapped_amount`, `currency_code`, `increases_cash_or_commission` *(luôn `false`)* | **`M11` (`C11` 2-Way Synced)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F06` | Cập nhật trạng thái đối chiếu chứng từ hóa đơn ERP trên ticket tranh chấp hóa đơn `M11`, báo cáo `Invoiced Basis` tại `M18` (`C18`) & timeline *(tại `SL05` hoãn dưới `ENABLE_M09_INVOICE_MAPPING = OFF` theo `GM3-07`)* mà **tuyệt đối không tăng thực thu tiền mặt hay kích hoạt lại hoa hồng `M10` (`CEO-U11`, `INT12`)**. |
| `M09.RefundReservedOrConfirmed` | `refund_reservation_id`, `reservation_status` (`RESERVED \| DISPATCHED_PENDING_P1 \| UNKNOWN_OUTCOME \| CONFIRMED \| RELEASED_REJECTED`), `refund_kind` (`UNALLOCATED_SURPLUS \| ALLOCATED_REVERSAL`), `original_payment_id`, `refund_payment_id \| null`, `allocation_id \| null`, `reversal_allocation_id \| null`, `contract_id \| null`, `order_id \| null`, `order_line_id \| null`, `buyer_account_id \| null`, `buyer_contact_id \| null`, `milestone_kind \| null`, `line_category \| null`, `economic_scope \| null`, `currency_code`, `refund_amount`, `component_snapshot_json \| null` *(chụp `6` thành phần kinh tế khi `ALLOCATED_REVERSAL`)*, `finance_period_id \| null`, `source_occurred_at`, `target_closed_period_id \| null` | **`M04` (`C04`)**, **`M08`**, **`M10` (`C10` 2-Way Synced — Hold Flag Only)**, **`M05` (`C05` 2-Way Synced Wave 5 — Hold Flag Only)**, **`M11` (`C11` 2-Way Synced — Remedy Fulfillment)**, **`M12` (`C12` — 2-Way Synced Wave 4 — Recovery Goodwill & Remedy Fulfillment)**, **`M17` (`C17` 2-Way Synced — Hold Only)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05` | Khi `refund_kind = 'UNALLOCATED_SURPLUS'`: các trường `contract_id/order_id/order_line_id/allocation_id/milestone_kind/line_category/economic_scope` có thể `null` (`FA05`), `M10`, `M05` & `M17` bỏ qua (`NO-OP`). Khi `refund_kind = 'ALLOCATED_REVERSAL'` (**Single Ledger Source chống trừ kép `200%` `GM3-03`**): (a) **tại `M17`**, sự kiện này chỉ cộng `active_refund_hold_amount` khi `RESERVED` (giữ nguyên khi `DISPATCHED_PENDING_P1 \| UNKNOWN_OUTCOME` để hạ headroom / kích hoạt `SUSPENDED` + Kill-Switch Task `C16` nếu `headroom <= 0`) và **nhả** `active_refund_hold_amount` khi `CONFIRMED \| RELEASED_REJECTED` (**tuyệt đối không trừ tiền mặt lần 2 khi `CONFIRMED`** vì `M09.AllocationCommittedOrReversed (REVERSE)` đã trừ); (b) **tại `M10` & `M05` (`C05`)**, chỉ gắn cờ **`PAYOUT_HOLD_REFUND_PENDING` / `payout_hold_refund_pending = true`** khi `RESERVED \| DISPATCHED_PENDING_P1 \| UNKNOWN_OUTCOME` và gỡ cờ khi `CONFIRMED \| RELEASED_REJECTED` (**cấm đảo sổ cái lần 2**); (c1) **tại `M11`**, đối chiếu bằng chứng thực thi hoàn tiền (`CONFIRMED` / `RELEASED_REJECTED`) sang `Ticket_Remedy_Proposals` (`M11-AC04`, `CX-U16`) trước khi cho phép đóng Ticket tài chính; (c2) **tại `M12`**, đồng bộ trạng thái giữ chỗ (`RESERVED`) và chi hoàn (`CONFIRMED` / `RELEASED_REJECTED`) sang `Recovery_Promises_And_Remedies` (`customer_commitment_unlocked = true` sau `M23-F04` + `C09-P05`, `APPROVED_RESERVED -> COMPLETED` mà vẫn giữ cổng `C12-P06` xác minh hài lòng khách trước `VERIFIED`, `M12-AC02`, `CX-U16`); (d) **`M04` dừng/kiểm dịch nhánh Upsell khi khách đang xử lý hoàn tiền (`Master L608`)**; **`M18` (`C18`) chỉ hiển thị cờ giữ hoàn tiền mà không trừ thực thu lần 2 khi `CONFIRMED`**; `M08` cảnh báo `delivery_auth_status` trước kickoff nếu chạm `DEPOSIT`; `M24-F05` cảnh báo khẩn `UNKNOWN_OUTCOME` (`RV08`). |
| `M09.FinancePeriodClosed` | `finance_period_id`, `close_snapshot_id`, `legal_entity_id`, `ledger_kind` (`AR_RECEIPTS \| COMMISSION \| COST_BUDGET \| PAYROLL_DISBURSEMENT`), `period_start`, `period_end`, `closed_at`, `closed_by`, `exception_approval_request_id`, `snapshot_totals_hash_sha256` | **`M10` (`C10` 2-Way Synced)**, **`M05` (`C05` 2-Way Synced Wave 5)**, **`M17` (`C17` 2-Way Synced)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, **`M22` (`C22` — `M22-F20` 2-Way Synced Wave 6 Bước 21)**, `M24-F05` | Chốt mốc khóa sổ độc lập theo đúng `ledger_kind` (`GM3-04`): `COMMISSION` khóa kỳ hoa hồng `M10` và sổ thưởng giới thiệu ngoài `M05` (định tuyến bút toán đảo trễ sang kỳ `COMMISSION OPEN` kế tiếp `U12`, `CMO-U21`); `COST_BUDGET` khóa kỳ ngân sách/chi phí `M17` (định tuyến bút toán trễ sang `TRUE_UP_DELTA` ở kỳ `COST_BUDGET OPEN` `M17-AC04`, `CMO-U17`); `PAYROLL_DISBURSEMENT` khóa kỳ chi lương `M22-F20` (`C22`); **`AR_RECEIPTS` & các sổ đóng băng `snapshot_totals_hash_sha256` trên `M18.Report_Snapshots` (`C18`, `M18-AC01`, `CMO-U21`)**. |

### 3.3. Sự kiện `M09` Lắng nghe (`Subscribed Events`)

| Event Name | Nguồn | Hành vi xử lý bắt buộc tại `M09` | Tham chiếu |
| :--- | :--- | :--- | :--- |
| `M08.OrderScheduleCommitted` | `M08` | Tiêu thụ idempotent theo `(contract_id, order_id, payment_milestone_id := milestone_id, order_line_id)` sinh SSoT `Payment_Obligations` lưu kèm `sow_version_id`, `service_period_id`, tách rõ `line_category` (`SERVICE \| PRODUCTION \| MEDIA_PASS_THROUGH`), `economic_scope`, `legal_entity_id`, `buyer_account_id` / `buyer_contact_id` (`B2C U05`), `currency_code`, giữ `tax_code_ref = POLICY_DRAFT_UNSET` khi `DEP-02` `DRAFT`. **Quy tắc `CLIENT_DIRECT_PAY` (`GM3-02`):** dòng `MEDIA_PASS_THROUGH` có `media_funding_mode = 'CLIENT_DIRECT_PAY'` đã bị cấm sinh milestone `MEDIA_PREFUND` tại `M08` và **`M09` tuyệt đối không sinh `Payment_Obligations` loại `MEDIA_PREFUND`** (từ chối `422` nếu payload vi phạm). **Quy tắc `CUTOVER_INFLIGHT` (`GM3-03`, `AUD-W3-H11`):** gắn `suppress_automation_on_cutover = true`, nhưng **chỉ gắn `opening_balance_no_live_commission = true` cho khoản thực thu/cọc đã ghi nhận trước `T_cutover`**; các kỳ nghĩa vụ tương lai còn mở của hợp đồng `CUTOVER_INFLIGHT` khi thu tiền `LIVE` sau `T_cutover` bắt buộc đặt **`opening_balance_no_live_commission = false`** (khớp `M10`). | [C08](M08-START-AUTHORIZATION.md) |
| `M08.TerminationSettlementApproved` | `M08` | Tiếp nhận `proposed_obligation_adjustments[]` (`payment_milestone_id`, `order_line_id \| null`, `adjustment_direction`, `adjustment_amount`), khóa `Finance_Periods (AR_RECEIPTS, OPEN)` bằng **`SELECT ... FOR KEY SHARE`** theo Canonical Lock Order (`GM3-04`; nếu kỳ chứa `termination_effective_at` đã `CLOSED` thì hạch toán sang kỳ `OPEN` kế tiếp kèm `source_occurred_at` & `target_closed_period_id`), ánh xạ tất định **`CREDIT_FUTURE_REVERSAL -> CREDIT`**, **`DEBIT_EARLY_EXIT_FEE -> DEBIT`**, **`RETAIN_AS_IS -> NO-OP`** vào `Obligation_Adjustments` (`Nhóm C`, `generates_cash_commission = false`; nếu `order_line_id IS NULL` mà milestone có `> 1` `Payment_Obligations` -> mở `Reconciliation_Cases` thay vì tự chia; nếu `CREDIT` vượt `remaining_open_amount` -> ghi `overpaid_credit_amount` theo `Master 5.18 L2883`), giữ nguyên hóa đơn kỳ đã phục vụ & `minimum_commitment` (`M08-AC04`, `RV06`, `CEO-U25`). | [C08](M08-START-AUTHORIZATION.md) |
| `M08.ContractCancelledOrTerminated` | `M08` | Nếu `termination_kind = 'VOID_BEFORE_EFFECTIVE'`, hủy các `Payment_Obligations` còn ở trạng thái `SCHEDULED` chưa có phân bổ thực thu; nếu `TERMINATE_EARLY` hoặc `dispute_active = true`, khóa xóa chứng từ và giữ nguyên toàn bộ công nợ/bằng chứng đã phát sinh (`CX-U19`). | [C08](M08-START-AUTHORIZATION.md) |
| `M16.DeliverableAccepted` | `M16` | Đối chiếu đúng payload thực tế `C16 §3.2` (`contract_id`, `sow_version_id`, `deliverable_id`, `acceptance_id`, `accepted_at` — `C16` không phát `payment_milestone_id`): tra các `Payment_Obligations` (`due_basis = 'AFTER_DELIVERABLE_ACCEPTANCE'`, `status = 'SCHEDULED'`) theo `(contract_id, sow_version_id)` kết hợp đối chiếu `C08-P01`; nếu ánh xạ `1:1` duy nhất thì chuyển `SCHEDULED -> OPEN`, lưu `accepted_deliverable_id`/`acceptance_id` & tính `due_at`; nếu SOW có `>= 2` mốc nghiệm thu mơ hồ thì tự mở `Reconciliation_Cases` để Kế toán xác nhận đúng mốc (tuyệt đối không chuyển bừa toàn bộ mốc và không tự đánh dấu đã thu tiền `INV-05`). | [C16](M16-TASK-CORE-COMMANDS.md) |
| `M01.ContactMerged`, `M01.ContactUnmerged` | `M01` | Giữ nguyên bất biến chủ thể pháp lý trên mọi chứng từ/sổ cái tài chính đã ghi nhận (`Payments`, `Payment_Obligations`, `Payment_Allocations`, `External_Invoice_Records` — `Master 3.1.2 L444`); chỉ làm mới gợi ý hiển thị trên các `Reconciliation_Cases` đang `OPEN`. | [C01](M01-IDENTITY-PROFILE-EVENTS.md) |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | `M14` | Thu hồi cache BOPLA/legal-entity scope khi quyền thay đổi (`client_version > db_version -> 401`); bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`) các `Reconciliation_Cases` đang mở qua `C09-P07` (`source_subtype = 'RECONCILIATION_CASE_OWNER'`) mà giữ bất biến `original_created_by_id` và dấu vết kế toán lịch sử (`CEO-U15`, `INT15`). | [C14](M14-PRINCIPAL-ACCESS-DECISION.md) |
| `M19.InboundEventPersisted`, `M19.OutboundDispatchResulted` | `M19` | Khóa tắt cứng ở `SL05` (`ENABLE_M09_BANK_API_P1 = OFF`, `ENABLE_M09_ERP_MISA_SYNC_P1 = OFF`, `ENABLE_M09_REFUND_GATEWAY_P1 = OFF`); khi bật `P1`, tiếp nhận webhook ngân hàng/ERP idempotent qua `C09-P02`/`C09-P04` và cập nhật trạng thái chi hoàn `P1` (nếu `UNKNOWN_OUTCOME` thì giữ vĩnh viễn `Refund_Reservations` theo `RV08` & `INV-26`). | [C19](M19-DURABLE-INGEST-OUTBOX.md) |
| `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged` | `M20` | **`INV-27` (`Lane 3`):** Worker `privacy_erasure_system_role` đối chiếu đa nguồn (`matched_buyer_contact_id` + `subject_hmac_sha256` & `hmac_key_version` trên cả `4` bảng `Nhóm A`) và lấy khóa dòng **`SELECT ... FOR UPDATE`** chỉ trên **`4` bảng `Nhóm A`** (`Payments.payer_memo` [+ tên cá nhân `payer_name_raw -> [REDACTED_INDIVIDUAL_PAYER]` sau khi hết lưu trữ kế toán, không xóa tên pháp nhân công ty], `Payment_Evidence.raw_memo_snippet`, `Reconciliation_Cases.notes`, `Refund_Reservations.beneficiary_memo`; riêng `beneficiary_account_ref` chỉ lưu chuỗi tham chiếu đã mask/tokenize — tuyệt đối không chạm `5` bảng `Nhóm C` `Redact-Before-Insert` và **bảo toàn `100%` số tiền, chứng từ kế toán, mã pháp nhân**): nếu bản ghi đang vướng `cardinality(active_legal_hold_ids) > 0` hoặc còn trong thời hạn lưu trữ kế toán pháp định `CONTRACT_ACCOUNTING` (`GAP-M09-04` / `GAP-M20-02`) thì nối `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`; nếu hết hold và hết ràng buộc lưu trữ thì scrub PII tự do, nối `redacted_deletion_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc & tính lại `redacted_content_sha256`. Khi `M20.LegalHoldChanged` phát `ACTIVE/RELEASED`, cập nhật `active_legal_hold_ids[]` trên các bảng `Nhóm A` và quét xóa bù `pending_erasure_ledger_ids[]` cho phần đủ điều kiện. | [C20](M20-SUPPRESSION-PRIVACY-GATE.md) |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | `M23` | Mở khóa sau kiểm CAS `row_version` cho `7` `action_type` của `M09` (`PAYMENT_THIRD_PARTY_MATCH`, `PAYMENT_SHORTFALL_WRITE_OFF`, `PAYMENT_COMMERCIAL_DISCOUNT`, `PAYMENT_REFUND_APPROVAL`, `PAYMENT_UNKNOWN_OUTCOME_OVERRIDE`, `FINANCE_PERIOD_CLOSE_EXCEPTION`, `OBLIGATION_MANUAL_ADJUSTMENT`); mở quyền sử dụng sao kê/UNC/chứng từ khi `scan_status = 'CLEAN'`; đóng/mở đồng bộ UI/API/Worker cho `ENABLE_M09_INVOICE_MAPPING`, `ENABLE_M09_BANK_API_P1`, `ENABLE_M09_ERP_MISA_SYNC_P1`, `ENABLE_M09_REFUND_GATEWAY_P1` và tham số ngưỡng `Safe Default Pilot` trên `M23.Policy_Versions` (`GM3-07`, `GM3-08`). | [C23](M23-PLATFORM-GOVERNANCE-OUTBOX.md) |
| `M11.TicketResolutionRouteDispatched`, `M11.TicketRemedyProposalStatusChanged` | `M11` | Đồng bộ kiểm toán đối chiếu với lệnh khoanh nhắc nợ đồng bộ trên hóa đơn/nghĩa vụ đang tranh chấp (`CEO-U24` — `M11` `SERVICE_PRINCIPAL` đã bật `dispute_active = true` & `dunning_paused_by_dispute = true` qua `C09-P04 RECORD_OR_RESOLVE_INVOICE_DISPUTE`, còn việc gỡ `dispute_active = false` do `FINANCE_ACCOUNTING` xử lý) và tạo hàng đợi đối chiếu cho `FINANCE_ACCOUNTING` thực thi giữ chỗ/hoàn tiền hoặc điều chỉnh credit trên `C09-P05`/`C09-P04` **chỉ sau khi phiếu duyệt đạt `APPROVED` qua `M23-F04`** (`approval_request_id` + `m23_approval_decision_id`, `M11-AC04`, `CX-U16`, `INV-03`). | [C11](M11-TICKET-SLA-EVENTS.md) |
| `M12.RecoveryRemedyProposalUpdated` | `M12` | Tiếp nhận yêu cầu goodwill/đền bù tài chính `COMMERCIAL_CREDIT_OR_REFUND` từ `M12.Recovery_Promises_And_Remedies` để `FINANCE_ACCOUNTING` thực thi giữ chỗ & xác nhận hoàn tiền qua `C09-P05` (`ReserveAndConfirmPaymentRefund`) **chỉ sau khi phiếu duyệt `RECOVERY_REMEDY_APPROVAL` đạt `APPROVED` qua `M23-F04`** (`m23_approval_request_id` + `m23_approval_decision_id`, `M12-AC02`, `CX-U16`), đối khớp khóa ngoại logic `m09_refund_reservation_id` & DB `CHECK` của `M12` và phát lại `M09.RefundReservedOrConfirmed` (`CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`). | [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) |
| `M05.ReferralRewardPostedOrReversed`, `M05.ReferralPayoutBatchStatusChanged` | `M05` | Đồng bộ kiểm toán đối chiếu bút toán thưởng giới thiệu ngoài (`EARN / REVERSE / CLAWBACK_ADJUSTMENT`), trạng thái lô chi trả UNC (`APPROVED_PENDING_SETTLEMENT / PAYOUT_LOCKED_UNKNOWN_OUTCOME / PAID`) và blocker đóng kỳ `COMMISSION` (`C05-P08` — `Master L667`, `RV08`, `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`). | [C05](M05-REFERRAL-LOYALTY-EVENTS.md) |

---

## 4. Ma trận Kiểm thử Hợp đồng (Contract Test Matrix — `Not Run`)

| Test ID | Port / Event | Điều kiện & Trường hợp biên | Kết quả kỳ vọng (Contract Assertion) | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `C09-T01` | `C09-P01` | `AGENCY_SALES` và `PORTAL_CLIENT` gọi `include_bank_and_reconciliation_details = true`; `M10`/`M17` gọi `query_mode = BY_ALLOCATION` kiểm `allocated_refund_holds[]`; `FINANCE_ACCOUNTING` của pháp nhân A truy vấn chứng từ thuộc pháp nhân B (`CEO-U10`, `U17`, `GM3-03`) | Sales/Portal trong phạm vi nhận `200 OK`, `bank_details_visibility = MASKED_BY_BOPLA`, vắng số tài khoản ngân hàng & chi tiết trả hộ; `BY_ALLOCATION` trả đúng `allocated_refund_holds[]` 5-tuple; ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED`; Finance khác pháp nhân trả `403` / `404` | `Not Run` |
| `C09-T02` | `C09-P02` | (a) Một giao dịch xuất hiện ở cả `BANK_API` (mock `P1`) và sao kê CSV có cùng `provider_txn_id`; (b) Hai giao dịch thật khác nhau cùng ngày, cùng số tiền, cùng nội dung thiếu `provider_txn_id` trong giao dịch đồng bộ `<= 500` dòng (`SL05`); (c) Replay sao kê `100` lần (`M09-AC01`, `CEO-U07`, `CEO-U08`, `INT11`, `U11`) | (a) `2` `Payment_Evidence`, `1` `Payments` canonical; (b) Không tự drop — tạo `Reconciliation_Cases (POSSIBLE_DUPLICATE)` để Kế toán giữ đủ `2` `Payments`; (c) `99` lần replay trả `idempotent_replay = true`, tổng tiền không nhân đôi | `Not Run` |
| `C09-T03` | `C09-P02` | (a) `AGENCY_SALES` gửi ảnh bill qua `SUBMIT_SALES_REFERENCE_PROPOSAL` rồi cố gọi `VERIFY_RECEIPT`; (b) Nhận khoản chuyển khoản chưa rõ khách hàng; (c) Bên thứ ba trả hộ không có chứng từ `CLEAN` / `M23-F04` (`U09`, `CEO-U06`, `Master 3.6.3 L840/856`, `5.10 L2712`) | (a) Proposal tạo `REFERENCE_ONLY` + `SALES_MATCH_PROPOSAL`, lệnh `VERIFY_RECEIPT` trả `403 FINANCE_ONLY`; (b) `verification_state = CONFIRMED`, `matching_state = UNIDENTIFIED`; (c) Chặn `422 APPROVAL_REQUIRED_M23_F04` / `422 ASSET_NOT_CLEAN`, giữ nguyên pháp nhân gốc | `Not Run` |
| `C09-T04A` | `C09-P03` (`200 OK`) | Phân bổ hợp lệ `55.000.000 VND` (đủ `Available`, đúng `legal_entity_id`, kỳ `OPEN` khóa `FOR KEY SHARE`, chưa có hóa đơn ERP `INT10`) vào mốc `DEPOSIT` (`SERVICE`) theo `APPROVED_SOW_TERMS`, kèm chia lẻ kiểm `Largest Remainder` (`RV09`, `GM3-03`, `GM3-04`, `INV-28`) | `200 OK`, ghi `Payment_Allocations` (`Nhóm C`) đủ `6` trường phẳng (`eligible_service_net` trung lập của riêng `SERVICE`), phát `M09.DepositOrPaymentAllocated` & `M09.AllocationCommittedOrReversed` mang đủ `buyer_account_id/buyer_contact_id` (`Single Ledger Source` cho `M10`/`M17`); tổng làm tròn khớp từng đồng | `Not Run` |
| `C09-T04B` | `C09-P03` (`409 Conflict`) | Hai worker chạy đồng thời phân bổ mỗi bên `70.000.000 VND` từ `1` `Payments` có `Available = 100.000.000 VND` (`M09-AC02`, `CEO-U09`, `INT12`, `INV-28`) | Đúng `1` worker thành công `200 OK` (`Available = 30.000.000`); worker còn lại bị chặn `409 INSUFFICIENT_AVAILABLE_BALANCE` hoặc `409 VERSION_CONFLICT`; tổng phân bổ tuyệt đối `<= 100.000.000` | `Not Run` |
| `C09-T05` | `C09-P03` (`422` Guards) | (a) Gửi `NaN`, `Infinity`, `55000000.5` (`VND` phân số) hoặc ngoại tệ chưa bật (`FA06`, `DB04`); (b) Phân bổ chéo `legal_entity_id` (`CEO-U10`); (c) Phân bổ đa dòng thiếu SOW terms/chỉ định khi fallback policy ở `DRAFT` (`CEO-U12`) | (a) Chặn trước cast `422 CURRENCY_OR_QUANTUM_REJECTED`; (b) Chặn `422 LEGAL_ENTITY_MISMATCH`; (c) Chặn `422 ALLOCATION_POLICY_PENDING_DESIGNATION`, không tự chia `pro-rata` | `Not Run` |
| `C09-T06` | `C09-P04` | (a) Gọi `LINK_INVOICE` khi `ENABLE_M09_INVOICE_MAPPING = OFF` ở `SL05` vs khi bật ở `SL05b` (`CEO-U11`, `GM3-07`); (b) `VERIFIED_BANK_FEE = 55.000 VND <= 200.000 VND` có sao kê `CLEAN` (`Safe Default Pilot GM3-08`) vs `350.000 VND` / `COMMERCIAL_DISCOUNT_CREDIT` / `BAD_DEBT_WRITE_OFF` (`RV07`, `INT14`, `CEO-U14`); (c) Bật `dispute_active = true` (`CEO-U24`) | (a) Ở `SL05` trả `422 CAPABILITY_DISABLED_P1_OFF`, ở `SL05b` ghi `Invoice_Allocation_Links` (`increases_cash_or_commission = false`); (b) Phí NH `<= 200.000 VND + CLEAN` cho Kế toán tự hạch toán (`generates_cash_commission = false` + `Audit_Logs`), phí `> 200.000 VND` hoặc loại khác thiếu `M23-F04` bị chặn `422 APPROVAL_REQUIRED_M23_F04`; (c) Giữ nguyên nợ mở & đặt `dunning_paused_by_dispute = true` | `Not Run` |
| `C09-T07A` | `C09-P05` (`200 OK` Surplus) | `Payments` `100.000.000 VND` chưa phân bổ (`Contract = null`), giữ chỗ hoàn dư `20.000.000` (`allocation_id = null`) rồi xác nhận hoàn tiền bằng UNC `CLEAN` (`FA05`, `DB02`, `M09-AC03`, `INV-28`) | `200 OK`: tạo `Payments (direction = REFUND)`, đóng reservation `CONFIRMED`, `reversal_allocation_id = null` (không tạo dòng `REVERSE` và không tạo hoa hồng âm), `Available = 80.000.000` | `Not Run` |
| `C09-T07B` | `C09-P05` (`409` Race `FA04/05`) | (a) Receipt `100` đã allocated `100`, reserve hoàn allocated `20`, đồng thời lệnh `REVERSE` `90` (`FA04`); (b) Receipt `100` chưa allocated, đồng thời reserve hoàn dư `20` và `ALLOCATE` `90` (`FA05`, `INV-28`) | (a) `Available` giữ `0` (không âm `-20`), `REVERSE` `90` bị chặn `409 INSUFFICIENT_AVAILABLE_BALANCE` vì chỉ còn `80` chưa reserve; (b) Chỉ `1` lệnh thắng `200 OK`, lệnh còn lại trả `409 INSUFFICIENT_AVAILABLE_BALANCE` | `Not Run` |
| `C09-T08` | `C09-P05` (`RV08` `UNKNOWN`) | Lệnh hoàn tiền gặp trạng thái `UNKNOWN_OUTCOME` và trôi qua mốc `ttl_alert_at` (`RV08`, `INV-26`) | `Refund_Reservations` giữ nguyên `UNKNOWN_OUTCOME` & khóa số dư vĩnh viễn (`ttl_auto_release_forbidden = true`); quá TTL chỉ phát cảnh báo & mở `Reconciliation_Cases`, không tự giải phóng | `Not Run` |
| `C09-T09A` | `C09-P06` (`200 OK` Close & Late Adj) | Đóng độc lập kỳ `AR_RECEIPTS` (không gọi `C10-P06`/`C17-P06` dù hóa đơn Ads `M17` về trễ), đóng `COMMISSION` (`C10-P06 ready_to_close = true`) và đóng `COST_BUDGET` (`C17-P06 ready_to_close = true`), sau đó phát sinh hoàn tiền muộn của kỳ đã đóng (`GM3-04`, `U12`, `CEO-U23`, `INV-28`) | `CLOSE_PERIOD` trả `200 OK`, sinh `Finance_Period_Close_Snapshots` (`Nhóm C`) & phát `M09.FinancePeriodClosed`; lệnh post trực tiếp vào kỳ đóng trả thống nhất `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`; `POST_LATE_ADJUSTMENT_TO_OPEN_PERIOD` ghi sang kỳ `OPEN` kế tiếp giữ `source_occurred_at` & `target_closed_period_id` | `Not Run` |
| `C09-T09B` | `C09-P06` (`409` Pending & Race `FA02/03`) | (a) `T1` post phân bổ (`FOR KEY SHARE`) & `T2` gọi `CLOSE_PERIOD` (`FOR UPDATE`) cùng kỳ (`FA02`, `GM3-04`); (b) Gọi `CLOSE_PERIOD (COMMISSION)` khi `C10-P06` còn watermark pending hoặc `CLOSE_PERIOD (COST_BUDGET)` khi `C17-P06` báo `pending_m09_watermark_count > 0` (`FA03`, `M09-AC04`, `INV-28`) | (a) Nhiều lệnh posting `FOR KEY SHARE` chạy song song không tự chặn nhau nhưng loại trừ tương hỗ với `CLOSE_PERIOD FOR UPDATE` không deadlock; (b) `CLOSE_PERIOD` **nhả DB lock ngay lập tức** và trả `409 PERIOD_CLOSE_PENDING_PREREQUISITES`, tuyệt đối không treo lock chờ consumer | `Not Run` |
| `C09-T10` | `C09-P06` (`CUTOVER_INFLIGHT`) | Nạp đầu kỳ `CUTOVER_DRY_RUN` lệch `1 VND` rồi sửa khớp chạy `CUTOVER_COMMIT`; sau đó thu tiền `LIVE` sau `T_cutover` cho kỳ nghĩa vụ tương lai của hợp đồng `CUTOVER_INFLIGHT` (`Master 9.6`, `GM3-03`, `AUD-W3-H11`) | Lệch `1 VND` bị chặn `422 CUTOVER_DRY_RUN_BALANCE_MISMATCH`; khoản thực thu/cọc trước `T_cutover` mang `opening_balance_no_live_commission = true`, còn đợt thu `LIVE` sau `T_cutover` cho kỳ tương lai đặt `opening_balance_no_live_commission = false` (bảo toàn hoa hồng `M10`) | `Not Run` |
| `C09-T11` | `M20.SubjectErasureExecuted` & `C09-P07` | (a) Xóa PII đa chủ thể nối tiếp trên `Payments.payer_memo` khi còn nghĩa vụ lưu giữ kế toán / `Legal_Hold` vs sau khi hết ràng buộc (`INV-27`); (b) `M14-F06` gọi `C09-P07` bàn giao 2 pha `PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER` (`CEO-U15`, `AUD-W3-M03`) | (a) Khi còn ràng buộc ghi `pending_erasure_ledger_ids[]`, khi đủ điều kiện chạy `Lane 3 SELECT ... FOR UPDATE`, giữ nguyên `content_sha256` & `100%` số tiền/sổ `Nhóm C`; (b) Trả chuẩn `source_subtype = 'RECONCILIATION_CASE_OWNER'`, `rollup_resource_category = 'TASK'`, giữ bất biến `original_created_by_id` & lịch sử duyệt | `Not Run` |
| `C09-T12` | `C09-P08` & `C09-P06` (`M10` & `M17` Period Fence) | Các giao dịch `M10` (`ledger_kind = COMMISSION`) và `M17` (`ledger_kind = COST_BUDGET`) gọi song song `C09-P08 AcquireOpenFinancePeriodFence (FOR KEY SHARE)`, sau đó `C09-P06 CLOSE_PERIOD (FOR UPDATE)` kiểm `C10-P06` / `C17-P06` (`DB03`, `FA02`, `FA03`, `GM3-04`) | Giao dịch `M10` và `M17` chạy song song độc lập từng sổ (`fence_acquired = true`); kỳ đã đóng trả thống nhất `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`; `CLOSE_PERIOD` xếp hàng tất định không deadlock và nhả lock ngay trả `409` nếu `ready_to_close = false` | `Not Run` |
