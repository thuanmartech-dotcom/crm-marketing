# Public Contract: M07 — Quote, Catalog & Commercial Commitment (`C07`)

> **Tài liệu này là Public Contract ranh giới giữa `M07` (`Catalog, Quoting, SOW & Sales Offer Approval`) và các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M07-QUOTE-COMMITMENT-v1.0`
- **Status:** `Reviewed (Conditional)` *(tách riêng khỏi `C08` [M08-START-AUTHORIZATION.md](M08-START-AUTHORIZATION.md) theo `BLK-M07-01`, đồng bộ chuẩn hóa wire Wave 3 theo `DEC-20261122-WAVE3-GRILL-ME` và ký duyệt đồng loạt tại Phiên 2 `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122` sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`; tham số `Luồng C v2` giữ `Fail-Closed` trong `M23.Policy_Versions = DRAFT`; `Documentation-Only`)*
- **Producer:** `M07` ([M07-CATALOG-QUOTING.md](../modules/M07-CATALOG-QUOTING.md) — `Catalog, Quoting, SOW & Sales Offer Approval`)
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v2)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `M07-Stage1-2-20261118 (BLK-M07-01..05);` [CR-20261118-M07-COMMERCIAL-ALIGNMENT.md](../changes/archive/CR-20261118-M07-COMMERCIAL-ALIGNMENT.md) `(`Applied`); CR-20261122-WAVE3-BACKSYNC-CLOSING; DEC-20261118-WAVE1-2-GRILL-ME; DEC-20261122-WAVE3-GRILL-ME; OWNER-SIGNOFF-WAVE3-REVIEWED-20261122; CR-20261122-M15-CAMPAIGN-ALIGNMENT; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Approved_At:** `2026-11-22`
- **Consumers:** `M02` (`Deal -> Quote -> Won Cutover`), `M08` (`Reviewed (Conditional)` — [C08](M08-START-AUTHORIZATION.md)), `M09` (`Reviewed (Conditional)` — [C09](M09-ALLOCATION-REFUND-EVENTS.md)), `M10` (`Reviewed (Conditional)` — [C10](M10-COMMISSION-PAYOUT-ROUTE.md)), `M17` (`Reviewed (Conditional)` — [C17](M17-MEDIA-FUNDING-EVENTS.md)), `M15` (`Draft — Surface Frozen` — [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md) 2-Way Synced cho `brief_ref` & `brief_snapshot_summary` qua `C15-P01`), **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)**, **`M05` (`Draft — Surface Frozen` — [C05](M05-REFERRAL-LOYALTY-EVENTS.md) 2-Way Synced Wave 5 cho `benefit_grant_token` qua cổng duyệt `QUOTE_DISCOUNT_EXCEPTION`)**, **`M06` (`Draft_Complete` — [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5 — chỉ đọc `C07-P01` tuân thủ cứng `MASKED_BY_BOPLA` cấm đọc `cost/margin` & tiêu thụ `M07.QuoteRevisionApproved`, `M07.QuoteSuperseded`)**, **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5)**, `M16` (`ProjectChangeRequestRaised`), `M01`, `M03`, `M14`, `M19`, `M20`, `M23`, `M24`
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL04–SL05 MVP Thin-Slice (SL04 PG-First)`
- **Architecture Decisions:** `BLK-M07-01..05`, `ADR-002`, `ADR-003`, `ADR-004`, `ADR-005`, `ADR-006`, `ADR-007`, `ADR-008`, `ADR-009`, `INV-01..28`

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai quản lý vòng đời Danh mục dịch vụ (`Service_Catalog_Items`, `Service_Catalog_Versions` thuộc **`Nhóm B-Agency-Catalog`**), Báo giá (`Quotes`, `Quote_Revisions`, `Quote_Lines`), Dự thảo SOW (`SOW_Drafts`), Duyệt nội bộ đa chiều (`Quote_Approval_Dimensions`) và Bằng chứng chấp thuận khách hàng (`Quote_Acceptance_Evidences`). Bắt buộc tách **4 rổ tiền độc lập** (`GLOSSARY.md`: `Agency Acquisition Cost`, `Agency Service Economics`, `Client Media Pass-Through`, `Client Business Outcome M21`), phân nhóm `3` `line_category` (`SERVICE \| PRODUCTION \| MEDIA_PASS_THROUGH`), khóa `tax_basis` (`NET_EXCL_TAX \| GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX`), và dùng thống nhất **`4` giá trị `media_funding_mode`** (`NOT_APPLICABLE \| CLIENT_DIRECT_PAY \| AGENCY_PREPAID \| AGENCY_POSTPAID_EXPOSED` — `GM3-02`). Tách riêng `C07` khỏi `C08` ([M08-START-AUTHORIZATION.md](M08-START-AUTHORIZATION.md)) theo `BLK-M07-01` & `BLK-M08-01`: hợp đồng khung `MSA (FRAMEWORK_ONLY)` tại `M08` tạo quote-free không gọi `C07-P02`, mỗi child `SOW_ORDER_FORM` / `ADDENDUM` dưới cùng `1 MSA` gọi `C07-P02` độc lập (`1 MSA -> N SOW`), Gia hạn hợp đồng (`Renewal PA-A`, `GM3-02`) đi thẳng `M08-F06 -> C07-P03 (origin_kind = CONTRACT_RENEWAL, parent_contract_id NN, deal_id = null) -> M08`, và Deal `M02 FAST_TRACK_APPROVED` grandfathered (`GM-09B`) đi thẳng sang `M08` bỏ qua `C07-P02`. |
| **2. Actor/scope** | Con người nội bộ (`AGENCY_SALES`, `SALES_MANAGER`, `DELIVERY_PM`, `FINANCE_ACCOUNTING`, `CEO_OWNER`) gọi qua **`C14 §2.2 EvaluateAccessDecision`** + **`C14 §2.1 BindDbTransactionContext`** gắn đủ **`6` GUC `SET LOCAL`** (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) kết hợp **`5` cột scope cơ sở** (`tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`). Hai bảng `Service_Catalog_Items` & `Service_Catalog_Versions` khóa cứng **`Nhóm B-Agency-Catalog`** (`app.current_workspace_type IN ('AGENCY', 'SYSTEM')`, chặn `CLIENT` đọc `default_unit_cost` — `AUD-W3-H05`). Khách hàng (`PORTAL_CLIENT`) chỉ đọc tóm tắt public (che tuyệt đối `cost/margin`) và gọi `C07-P04` qua `SECURITY DEFINER` Write Port (`C14 §2.1`). Internal services (`M02`, `M06`, `M08`, `M09`, `M10`, `M14`, `M16`, `M17`, `M18`, `M19`, `M20`, `M23`, `M24`) dùng `SERVICE_PRINCIPAL` qua ACL nội bộ. |
| **3. Preconditions** | (1) `5` cột scope cơ sở (`tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`) hợp lệ, phiên DB đã nạp đủ `6` GUC `SET LOCAL` (`C14 §2.1`) và qua `C14 §2.2 EvaluateAccessDecision`. (2) Hỗ trợ song hành **`business_model = 'B2B'`** (`account_id IS NOT NULL`) và **`business_model = 'B2C'`** (`account_id IS NULL AND buyer_contact_id IS NOT NULL`, `U05` `GM3-02`); Quote bán mới gắn `deal_id` còn hiệu lực tại `M02`; Quote gia hạn (`CONTRACT_RENEWAL`) gắn `parent_contract_id NN` với `deal_id = null` (tùy chọn `deal_id` khi có Upsell Deal trên `M02`); Quote CR dự án gắn `project_cr_id` (`C07-P03`). (3) Khi `business_model = 'B2B'`, kiểm `signer_contact_id` qua **`C01-P03 CheckContactAccountRole`** (`required_roles = ["CLIENT_APPROVER", "DECISION_MAKER"]`); khi `business_model = 'B2C'`, **không gọi `C01-P03`** mà kiểm trực tiếp `signer_contact_id == buyer_contact_id` và `identity_status == 'VERIFIED'` qua **`C01-P02 LookupAuthorizedProfileBatch`**. (4) Chính sách định lượng `O02/DEP-02/O04` đang ở `M23.Policy_Versions = DRAFT` (`Fail-Closed` chặn auto-approve — `[OPEN-GAP: GAP-M07-01]`, `[OPEN-GAP: GAP-M07-02]`), có nạp sẵn **`Safe Default Pilot [PROPOSED]` (`GM3-08`, `DEC-20261122-WAVE3-GRILL-ME`)** cho phép báo giá chuẩn Catalog thỏa đồng thời `5` điều kiện chỉ cần `1` cấp `SALES_MANAGER` duyệt (`Maker != Checker` tại `TEAM`). (5) Không bị `ACTIVE` Legal Hold (`C20`) chặn thao tác sửa/xóa và asset PDF/scan phải `CLEAN` (`M23-F07`). |
| **4. Input** | Typed JSON Commands/Queries (`C07-P01..P06`) yêu cầu: `5` cột scope cơ sở (`tenant_id`, `workspace_id`, `legal_entity_id`, `branch_id`, `business_line_id`), `business_model` (`B2B \| B2C`), `account_id` (`uuid \| null`), `buyer_contact_id` (`uuid \| null`), `currency_code` đồng nhất **1 ngoại tệ duy nhất / `Quote_Revision`** ở `SL04` (`BLK-M07-02`), `tax_basis` (`NET_EXCL_TAX \| GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX`), `media_funding_mode` (`NOT_APPLICABLE \| CLIENT_DIRECT_PAY \| AGENCY_PREPAID \| AGENCY_POSTPAID_EXPOSED`), tham số định danh (`quote_id`, `quote_revision_id`, `deal_id`, `parent_contract_id`, `project_cr_id`), `idempotency_key` (cho mọi Write Port), `expected_row_version`, và `brief_ref` / `brief_snapshot_summary` dạng **Optional Typed Ref (2-Way Synced with C15-P01)** (`BLK-M07-05`, `GM4-05`). |
| **5. Output** | Server DTO đã lọc **BOPLA Field Masking**: các trường nhạy cảm (`cost_unit_snapshot`, `agency_service_cost_total`, `agency_margin_pct`, `agency_gross_margin_amount`, `cost_basis_status`) bị **loại bỏ ở Server DTO** nếu actor thiếu quyền `FINANCIAL_COST_READ` và **tuyệt đối luôn bị loại bỏ** với `PORTAL_CLIENT`. Tổng tiền trả tách 4 rổ tiền `numeric` (nếu mẫu số = 0 trả `NULL` + `N/A`, không chia 0), kèm `business_model`, `account_id`, `buyer_contact_id`, `tax_basis`, `media_funding_mode`, `dispatch_status`, `redaction_state` và `active_legal_hold_ids[]`. |
| **6. Errors** | `400 VALIDATION_ERROR` (trộn >1 ngoại tệ trong 1 `Quote_Revision`, vi phạm CHECK `B2B/B2C`, hoặc sai `line_category`/`economic_scope`/`media_funding_mode`), `403 FORBIDDEN` (BOPLA/ACL/`Maker == Checker`), `404 NOT_FOUND`, `409 REVISION_STALE` (khớp `row_version` bảo toàn `Draft`), `409 QUOTE_ALREADY_RESERVED` (đã giữ chỗ cho `Contract`), `409 LEGAL_HOLD_BLOCKED`, `422 REVALIDATE_REQUIRED` (quá hạn `valid_until` trước khi accept/reserve — `M07-AC03`), `422 POLICY_DRAFT_OR_UNKNOWN_COST` (cost=`Unknown` hoặc policy `O02/DEP-02/O04` = `DRAFT` Fail-Closed), `422 EVIDENCE_NOT_CLEAN_OR_UNVERIFIED` (`M23-F07` / `C20 §2.4`), `422 CONTACT_AUTHORITY_INVALID` (`C01-P03` thiếu `CLIENT_APPROVER \| DECISION_MAKER` cho B2B, hoặc `signer_contact_id != buyer_contact_id` / `C01-P02 != VERIFIED` cho B2C). |
| **7. Concurrency** | Optimistic locking `row_version` trên `Quotes`, `Quote_Revisions`, `Quote_Approval_Dimensions`. Atomic Compare-And-Swap (`UPDATE ... WHERE status = 'ACCEPTED' AND reserved_contract_id IS NULL`) trên `C07-P02` chống `2` Contract giữ chỗ cùng `1` Revision. Worker `M20.SubjectErasureExecuted` trên **`Lane 3`** bắt buộc giữ **khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn** khi scrub `Quote_Revisions` và `SOW_Drafts` (`INV-27`). |
| **8. Idempotency** | Mọi Write Port (`C07-P02..P06`) bắt buộc `idempotency_key` phạm vi `(tenant_id, port_name, caller_id, idempotency_key)` TTL tối thiểu `7 ngày`. `C07-P02` giữ thêm khóa duy nhất `(tenant_id, quote_revision_id, contract_reserve_key)` (`M07-AC04`). `C07-P03` khử trùng theo `(tenant_id, source_event_id)` hoặc `(tenant_id, project_cr_id, parent_contract_id)`. |
| **9. Transaction** | `M07` ghi state nghiệp vụ (`status`, `dispatch_status = 'QUEUED_OUTBOX'`) + bảng `Quote_Lifecycle_Events` (`Nhóm C Append-Only`) + Internal Outbox `M23-F12` (`C23-P01`, `Lane 2`) + lệnh xếp hàng gửi ngoài **`C19-P02 EnqueueOutboundIntent`** (khi gửi qua `M19_FALLBACK`, khớp `C19 §2.2`) hoặc `C03-P03` trong **cùng 1 PostgreSQL ACID transaction (`INV-06`)**. Chỉ pha bắn mạng HTTP/SMTP thực tế tới nhà cung cấp ngoài bởi Dispatch Worker của `M19` mới chạy bất đồng bộ sau commit ngoài DB lock với `lease_token` CAS (`INV-26`) và cập nhật ngược `dispatch_status` qua sự kiện. |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed Conditional`). Trường `brief_ref` / `brief_snapshot_summary` giữ dạng Optional Typed Ref (`nullable`, `2-Way Synced with C15-P01`), không kéo `M15` về Wave 3; trường ưu đãi `benefit_grant_token` / `applied_benefit_grant_token` (`nullable`, `2-Way Synced with C05-P04/P06` qua `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`) bắt buộc đi qua chiều duyệt `DIM_PRICE_DISCOUNT -> QUOTE_DISCOUNT_EXCEPTION` (`M23-F04`) và không sinh bút toán tiền mặt. Mở rộng mới phải tương thích cộng thêm (`additive` qua `OpenSpec CR-*`), cấm xóa/đổi tên trường bắt buộc đang xuất cho `M02`/`M08`/`M09`/`M10`/`M17`. |
| **11. Audit/privacy** | `Quote_Revisions` và `SOW_Drafts` tuân thủ **`INV-27`** (`Nhóm A Content-Immutable`, có đủ `subject_hmac_sha256`, `hmac_key_version`): giữ `signer_contact_id -> M01`, **bảo toàn `content_sha256` gốc**, chỉ cập nhật `redacted_content_sha256` & nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids uuid[]` khi `cardinality(active_legal_hold_ids) = 0` (vướng hold ghi `pending_erasure_ledger_ids uuid[]` trên cả `Quotes`, `Quote_Revisions`, `SOW_Drafts`). `Quote_Acceptance_Evidences` & `Quote_Lifecycle_Events` dùng **`Nhóm C Append-Only` (`Redact-Before-Insert`, đủ `occurred_at`, `received_at`, `correlation_id`)**. Tải PDF/mẫu SOW qua **`C20 §2.4 EvaluateAssetDownloadPrivacyGate`** (`SEC03`) + `M23-F07` `CLEAN` (riêng `SERVICE_CATALOG_ITEM` chỉ mở cho `AGENCY \| SYSTEM` và **không đặt `Legal_Hold` độc lập** theo `GM3-06`). |
| **12. Tests** | Toàn bộ ca kiểm chứng hợp đồng (`C07-T01..C07-T10` tại Mục `4`) hiện ở trạng thái **`Not Run`** (`Documentation-Only`, `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C07-P01` .. `C07-P06`)

| Port ID | Tên Port | Loại | Caller chính | Mục tiêu |
| :--- | :--- | :--- | :--- | :--- |
| `C07-P01` | `QueryAuthorizedQuoteContext` | Query (`RO`) | `M02`, `M05` (`C05`), **`M06` (`C06` — `MASKED_BY_BOPLA`, cấm `cost/margin`)**, `M08`, `M09`, `M10`, **`M17`**, `M15` (`C15`), `M16`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24`, `PORTAL_CLIENT` | Đọc ngữ cảnh báo giá/SOW/cấu trúc dòng dịch vụ đã áp dụng **BOPLA Server DTO masking** (che `cost/margin` chéo vai trò & bắt buộc khóa `MASKED_BY_BOPLA` với `M06`) & tách `4` rổ tiền. |
| `C07-P02` | `ReserveAcceptedQuoteForContract` | Command (`RW`) | `M08` ([C08](M08-START-AUTHORIZATION.md)) | Giữ chỗ nguyên tử (`CAS`) `1 Quote_Revision` ở trạng thái `ACCEPTED` để khởi tạo Contract; tái kiểm `valid_until` (`M07-AC03`). |
| `C07-P03` | `CreateRenewalOrChangeQuoteFromAgreement` | Command (`RW`) | `M08` ([C08](M08-START-AUTHORIZATION.md)), `M16` (`ProjectChangeRequestRaised`), `M02` | Khởi tạo Quote Gia hạn đi thẳng từ `M08-F06` (`origin_kind = CONTRACT_RENEWAL`, `parent_contract_id NN`, `deal_id = null` hoặc tùy chọn Upsell `deal_id`), Phụ lục CR (`project_cr_id`), hỗ trợ cả `LIVE` & `CUTOVER_INFLIGHT`. |
| `C07-P04` | `RecordCustomerQuoteDecision` | Command (`RW`) | `PORTAL_CLIENT` (`SECURITY DEFINER`), `AGENCY_SALES` (nộp scan/email) | Ghi nhận chấp thuận/từ chối của khách (`Quote_Acceptance_Evidences` Append-Only); bắt buộc `Asset = CLEAN`, kiểm `C01-P03` (`B2B`) hoặc `C01-P02` (`B2C`), chưa hết hạn. |
| `C07-P05` | `RevalidateOrSupersedeExpiredQuote` | Command (`RW`) | `AGENCY_SALES`, `SALES_MANAGER` | Gia hạn `valid_until` có kiểm tra rủi ro (`REVALIDATE`) hoặc tách Revision `N+1` giữ nguyên snapshot cũ và hủy 100% chấp thuận khách cũ. |
| `C07-P06` | `ListOpenQuotesForPrincipal` & `TransferQuoteOwnership` | Query + Command (`RW`) | `M14-F06` (`Offboarding / Handover 2 Pha`) | Liệt kê & bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER`) Quote còn mở của nhân sự theo `case_type` (`OFFBOARD \| BRANCH_TRANSFER \| ROLE_CHANGE`), ánh xạ bucket `DEAL` (`source_subtype = QUOTE_OWNER`), giữ `original_created_by_id`. |

---

### 2.1. `C07-P01` — `QueryAuthorizedQuoteContext` (`Query` — `BOPLA Server DTO Masking`)

- **Mục đích:** Cung cấp dữ liệu Quote Revision, SOW Draft, cấu trúc dòng dịch vụ (`SERVICE | PRODUCTION | MEDIA_PASS_THROUGH`), `tax_basis`, `media_funding_mode`, `4` rổ tiền độc lập (`GLOSSARY.md`) và trạng thái duyệt/hiệu lực cho `M02`, `M05` (`C05`), **`M06` (`C06` — luôn ép `cost_visibility = 'MASKED_BY_BOPLA'`, cấm đọc `cost/margin`)**, `M08`, `M09`, `M10`, **`M17`**, `M16`, `M15` (`C15`), `M18` (`C18`), `M24` hoặc `PORTAL_CLIENT`, áp dụng **lọc trường tại Server DTO trước khi trả JSON** (`che cost/margin` đối với `PORTAL_CLIENT`, `M06` và actor nội bộ không có quyền `FINANCIAL_COST_READ`).
- **Quy tắc bảo mật:** Nếu caller gửi `include_cost_breakdown = true` nhưng actor không có quyền `FINANCIAL_COST_READ` (hoặc `actor_type == 'PORTAL_CLIENT'`), Server **không lỗi 500** mà đặt `cost_visibility = 'MASKED_BY_BOPLA'` và loại bỏ hoàn toàn các trường `cost_unit_snapshot`, `agency_service_cost_total`, `agency_gross_margin_amount`, `agency_margin_pct` khỏi payload trả về. Khi tương tác liên module, `M07` gọi **`C14 §2.2 EvaluateAccessDecision`** (sau khi gắn `6` GUC `SET LOCAL` qua **`C14 §2.1 BindDbTransactionContext`**) với `resource_type IN ('SERVICE_CATALOG_ITEM', 'QUOTE', 'QUOTE_REVISION', 'SOW_DRAFT')`, gọi `C23-P05` / **`C20 §2.4 EvaluateAssetDownloadPrivacyGate`** (`SEC03`) với `asset_domain = 'CONTRACT_OR_FINANCE_DOC'` (`owner_resource_type IN ('QUOTE', 'QUOTE_REVISION', 'SOW_DRAFT', 'SERVICE_CATALOG_ITEM')` — riêng `SERVICE_CATALOG_ITEM` khóa cứng `AGENCY | SYSTEM` và **không đặt `Legal_Hold` độc lập** theo `GM3-06`), và ánh xạ `5` chiều duyệt sang `C23` (`DIM_PRICE_DISCOUNT -> QUOTE_DISCOUNT_EXCEPTION`, `DIM_MARGIN_COST -> QUOTE_MARGIN_COST_EXCEPTION`, `DIM_PAYMENT_TERMS -> QUOTE_PAYMENT_TERMS_EXCEPTION`, `DIM_SCOPE_EXCLUSIONS -> QUOTE_SCOPE_EXCLUSIONS_EXCEPTION`, `DIM_KPI_LIABILITY -> QUOTE_KPI_LIABILITY_EXCEPTION`, `Revalidate -> QUOTE_EXPIRY_REVALIDATE`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL | PORTAL_CLIENT, NN)",
  "quote_id": "uuid (nullable — bắt buộc nếu thiếu quote_revision_id)",
  "quote_revision_id": "uuid (nullable — ưu tiên nếu chỉ định rõ revision)",
  "include_lines": "boolean (NN, default true)",
  "include_sow_draft": "boolean (NN, default true)",
  "include_cost_breakdown": "boolean (NN, default false — chỉ cấp khi có quyền FINANCIAL_COST_READ)"
}
```

- **Output Schema:**

```json
{
  "quote_id": "uuid (NN)",
  "quote_code": "string (NN)",
  "source_mode": "enum(LIVE | CUTOVER_INFLIGHT, NN)",
  "business_model": "enum(B2B | B2C, NN)",
  "deal_id": "uuid (nullable — null khi CONTRACT_RENEWAL không mở Upsell Deal hoặc PROJECT_CHANGE_REQUEST; NN khi bán mới LIVE)",
  "parent_contract_id": "uuid (nullable — gắn với Quote Gia hạn/CR)",
  "project_cr_id": "uuid (nullable — gắn với M16.ProjectChangeRequestRaised)",
  "owner_id": "uuid (NN)",
  "account_id": "uuid | null (NN khi B2B; null khi B2C U05)",
  "buyer_contact_id": "uuid | null (NN khi B2C U05; tùy chọn người mua chính khi B2B)",
  "signer_contact_id": "uuid (nullable — trỏ M01.Contacts, null nếu bị M20 xóa sạch)",
  "redaction_state": "enum(NONE | PENDING_LEGAL_HOLD | REDACTED, NN)",
  "active_legal_hold_ids": "uuid[] (NN — có thể rỗng)",
  "brief_ref": "object | null (Optional Typed Ref — 2-Way Synced with C15-P01: {brief_id, brief_version_sha256})",
  "brief_snapshot_summary": "object | null (Optional Typed Ref — 2-Way Synced with C15-P01)",
  "revision": {
    "quote_revision_id": "uuid (NN)",
    "revision_number": "integer (NN)",
    "status": "enum(DRAFT | PENDING_APPROVAL | APPROVED | SENT | ACCEPTED | REJECTED | EXPIRED | SUPERSEDED | CANCELLED, NN)",
    "dispatch_status": "enum(NOT_SENT | QUEUED_OUTBOX | DISPATCH_ACCEPTED | DELIVERED | FAILED_DELIVERY, NN)",
    "row_version": "integer (NN)",
    "currency_code": "string(3) (NN — đồng nhất 1 ngoại tệ/revision ở SL04)",
    "tax_basis": "enum(NET_EXCL_TAX | GROSS_INCL_TAX, NN — mặc định NET_EXCL_TAX)",
    "valid_until": "timestamptz (nullable)",
    "cost_basis_status": "enum(VERIFIED | PARTIAL_MANUAL | UNKNOWN, NN)",
    "cost_visibility": "enum(FULL | MASKED_BY_BOPLA, NN)",
    "economic_buckets": {
      "agency_acquisition_cost_ref": "object | null (chỉ tham chiếu Rổ 1 M02/M21, không cộng vào doanh thu)",
      "agency_service_subtotal": "numeric(18,2) (NN)",
      "agency_service_discount_total": "numeric(18,2) (NN)",
      "agency_service_tax_total": "numeric(18,2) | null (null nếu policy O02/DEP-02 chưa publish)",
      "agency_service_grand_total": "numeric(18,2) (NN)",
      "agency_service_cost_total": "numeric(18,2) | omitted (chỉ trả khi cost_visibility = FULL)",
      "agency_gross_margin_amount": "numeric(18,2) | omitted (chỉ trả khi cost_visibility = FULL)",
      "agency_margin_pct": "numeric(8,4) | omitted (null nếu mẫu số = 0 hoặc thiếu cost; omitted khi MASKED)",
      "client_media_pass_through_amount": "numeric(18,2) (NN — Rổ 3 tách biệt hoàn toàn)",
      "media_funding_mode": "enum(NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED, NN)",
      "client_outcome_kpis_summary": "object[] (NN — Rổ 4 M21 chỉ định hướng KPI tham khảo)"
    },
    "applied_benefit_grant_token": "string | null (Optional Typed Ref — 2-Way Synced with C05-P04/P06: ưu đãi bên mua hoặc đổi điểm P2, bắt buộc qua DIM_PRICE_DISCOUNT -> QUOTE_DISCOUNT_EXCEPTION)",
    "reserved_contract_id": "uuid (nullable — được C07-P02 khóa nguyên tử khi chuyển sang M08)"
  },
  "lines": "array of {quote_line_id, line_category(SERVICE|PRODUCTION|MEDIA_PASS_THROUGH), economic_scope, catalog_version_id, title, qty(numeric(18,4)), unit_price, discount_amount, line_net_amount, tax_code_ref, line_tax_amount, cost_unit_snapshot_or_omitted}",
  "sow_draft": "object | null ({sow_draft_id, revision_quota, deliverables_json, exclusions_text, client_inputs_required, content_sha256, redacted_content_sha256})"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "actor_principal_id": "33333333-3333-4333-8333-333333333333",
  "actor_type": "PORTAL_CLIENT",
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "quote_revision_id": null,
  "include_lines": true,
  "include_sow_draft": true,
  "include_cost_breakdown": true
}
```

- **Example Output:**

```json
{
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "quote_code": "QT-2026-0042",
  "source_mode": "LIVE",
  "business_model": "B2B",
  "deal_id": "44444444-4444-4444-8444-444444444409",
  "parent_contract_id": null,
  "project_cr_id": null,
  "owner_id": "55555555-5555-4555-8555-555555555502",
  "account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
  "signer_contact_id": "88888888-8888-4888-8888-888888888815",
  "redaction_state": "NONE",
  "active_legal_hold_ids": [],
  "brief_ref": null,
  "brief_snapshot_summary": null,
  "revision": {
    "quote_revision_id": "77777777-7777-4777-8777-777777777702",
    "revision_number": 2,
    "status": "ACCEPTED",
    "dispatch_status": "DELIVERED",
    "row_version": 5,
    "currency_code": "VND",
    "tax_basis": "NET_EXCL_TAX",
    "valid_until": "2026-12-01T16:59:59Z",
    "cost_basis_status": "VERIFIED",
    "cost_visibility": "MASKED_BY_BOPLA",
    "economic_buckets": {
      "agency_acquisition_cost_ref": null,
      "agency_service_subtotal": "120000000.00",
      "agency_service_discount_total": "10000000.00",
      "agency_service_tax_total": null,
      "agency_service_grand_total": "110000000.00",
      "client_media_pass_through_amount": "300000000.00",
      "media_funding_mode": "AGENCY_PREPAID",
      "client_outcome_kpis_summary": [{"metric": "ROAS_TARGET", "direction_note": "3.5x reference"}]
    },
    "reserved_contract_id": null
  },
  "lines": [
    {
      "quote_line_id": "99999999-9999-4999-8999-999999999901",
      "line_category": "SERVICE",
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "catalog_version_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01",
      "title": "Performance Ads Management Q4",
      "qty": "3.0000",
      "unit_price": "40000000.0000",
      "discount_amount": "10000000.00",
      "line_net_amount": "110000000.00",
      "tax_code_ref": "POLICY_DRAFT_UNSET",
      "line_tax_amount": null
    }
  ],
  "sow_draft": {
    "sow_draft_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01",
    "revision_quota": 2,
    "deliverables_json": [{"name": "Monthly AdOps Report", "cadence": "MONTHLY"}],
    "exclusions_text": "Khong bao gom phi thue KOL ben thu 3",
    "client_inputs_required": "Cap quyen Meta BM Admin trong 3 ngay lam viec",
    "content_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "redacted_content_sha256": null
  }
}
```

---

### 2.2. `C07-P02` — `ReserveAcceptedQuoteForContract` (`Command` — Atomic `CAS` sang `M08`)

- **Mục đích:** Được `M08` ([C08](M08-START-AUTHORIZATION.md)) gọi khi chuyển hóa `Quote_Revision` đã được khách chấp thuận (`ACCEPTED`) thành Hợp đồng chuẩn (`STANDARD_CONTRACT` cho cả `B2B` lẫn `B2C U05`), đơn SOW con dưới hợp đồng khung (`SOW_ORDER_FORM` — `1 MSA -> N SOW` mỗi bản gọi `C07-P02` độc lập), hoặc Phụ lục (`ADDENDUM`). Thực thi khóa nguyên tử `CAS` (`reserved_contract_id IS NULL`), đồng thời tái kiểm quy tắc **`M07-AC03`** (nếu ngày chốt thực tế vượt quá `valid_until` -> từ chối `422 REVALIDATE_REQUIRED`). Lưu ý theo `BLK-M08-02`: hợp đồng khung `MSA (FRAMEWORK_ONLY)` tạo quote-free không gọi `C07-P02`, và giao dịch `M02 FAST_TRACK_APPROVED` grandfathered (`GM-09B`) đi thẳng vào `M08` bỏ qua `C07-P02`.
- **Truyền thẳng `1:1` `media_funding_mode` & `tax_basis` (`C07` $\rightarrow$ `C08` $\rightarrow$ `M17`, `GM3-02`):** `C07`, `C08` và `M17` dùng chung `100%` tập `4` giá trị `media_funding_mode` chuẩn (**`NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED`**) và `tax_basis` (**`NET_EXCL_TAX | GROSS_INCL_TAX`**, mặc định `NET_EXCL_TAX`) — **cấm dùng bảng dịch trung gian `1 -> 2`**. Khi `media_funding_mode = 'CLIENT_DIRECT_PAY'`, `M08` **cấm sinh** `Payment_Schedule_Milestones` loại `MEDIA_PREFUND` gửi sang `M09` và `M17` chỉ mở quyền chạy Ads khi `client_ad_account_verified_ref IS NOT NULL`; khi `AGENCY_PREPAID`, bắt buộc có mốc `MEDIA_PREFUND`; khi `AGENCY_POSTPAID_EXPOSED`, khóa `O04 = DRAFT Fail-Closed`.
- **Quy tắc idempotency (`M07-AC04`):** Nếu gọi lại cùng `contract_reserve_key` hoặc `idempotency_key` với đúng `quote_revision_id` đã khóa cho chính `target_contract_id`, trả lại kết quả idempotent `RESERVED_ALREADY_BY_SAME_KEY` thay vì lỗi `409`. Nếu `contract_reserve_key` khác đã giữ chỗ Revision này -> trả `409 QUOTE_ALREADY_RESERVED`.

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "quote_id": "uuid (NN)",
  "quote_revision_id": "uuid (NN)",
  "target_contract_id": "uuid (NN — ID Contract dự kiến tại M08)",
  "contract_reserve_key": "string(128) (NN — khóa tự nhiên M08->M07)",
  "reserve_requested_at": "timestamptz (NN — kiểm tra valid_until tại server)",
  "expected_row_version": "integer (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)"
}
```

- **Output Schema:**

```json
{
  "reserve_status": "enum(RESERVED_NEW | RESERVED_ALREADY_BY_SAME_KEY, NN)",
  "quote_id": "uuid (NN)",
  "quote_revision_id": "uuid (NN)",
  "reserved_contract_id": "uuid (NN)",
  "business_model": "enum(B2B | B2C, NN)",
  "account_id": "uuid | null (NN khi B2B; null khi B2C U05)",
  "buyer_contact_id": "uuid | null (NN khi B2C U05; tùy chọn khi B2B)",
  "currency_code": "string(3) (NN)",
  "tax_basis": "enum(NET_EXCL_TAX | GROSS_INCL_TAX, NN — mặc định NET_EXCL_TAX)",
  "agency_service_grand_total": "numeric(18,2) (NN)",
  "client_media_pass_through_amount": "numeric(18,2) (NN)",
  "media_funding_mode": "enum(NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED, NN)",
  "accepted_evidence_id": "uuid (NN)",
  "sow_snapshot_sha256": "string(64) (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "actor_principal_id": "55555555-5555-4555-8555-555555555599",
  "idempotency_key": "idem-m08-reserve-77777702-v1",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "quote_revision_id": "77777777-7777-4777-8777-777777777702",
  "target_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "contract_reserve_key": "ctr-reserve-2026-0042",
  "reserve_requested_at": "2026-11-19T09:00:00Z",
  "expected_row_version": 5,
  "expected_permission_version": 3
}
```

- **Example Output:**

```json
{
  "reserve_status": "RESERVED_NEW",
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "quote_revision_id": "77777777-7777-4777-8777-777777777702",
  "reserved_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "business_model": "B2B",
  "account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
  "currency_code": "VND",
  "tax_basis": "NET_EXCL_TAX",
  "agency_service_grand_total": "110000000.00",
  "client_media_pass_through_amount": "300000000.00",
  "media_funding_mode": "AGENCY_PREPAID",
  "accepted_evidence_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1",
  "sow_snapshot_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

---

### 2.3. `C07-P03` — `CreateRenewalOrChangeQuoteFromAgreement` (`Command` — Gia hạn `M08` `PA-A` / CR `M16`)

- **Mục đích:** Khởi tạo Quote mới hoặc Quote Addendum xuất phát từ: (1) **Gia hạn Hợp đồng đang hoạt động (`M08-F06` / `C08-P05 START_RENEWAL_COMMERCIAL_FLOW` — `Renewal PA-A` theo `GM3-02`, `DEC-20261122-WAVE3-GRILL-ME`):** đi thẳng từ `M08` sang `C07-P03` với `origin_kind = 'CONTRACT_RENEWAL'`, `parent_contract_id = contract_id (NN)` và **`deal_id = null`** (bỏ tạo `Lead NEW` giả trên `M02`; `deal_id` giữ tùy chọn nullable khi AM/Sales chủ động mở Upsell/Expansion Deal trên `M02`), (2) **Change Request dự án (`M16.ProjectChangeRequestRaised`)** gắn `project_cr_id`, hoặc (3) **Nhập dữ liệu chuyển đổi (`CUTOVER_EXCEL_IMPORT`, `source_mode = CUTOVER_INFLIGHT`)**. Hỗ trợ đầy đủ cả `business_model = 'B2B'` (`account_id NN`) lẫn `business_model = 'B2C'` (`account_id = null, buyer_contact_id NN`, `U05`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "branch_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "business_line_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "origin_kind": "enum(CONTRACT_RENEWAL | PROJECT_CHANGE_REQUEST | CUTOVER_EXCEL_IMPORT, NN)",
  "request_type": "enum(SCOPE_CHANGE | QUOTA_EXCEEDED_REVISION | SCHEDULE_BASELINE_SHIFT | COST_IMPACT) | null (bắt buộc khi origin_kind = PROJECT_CHANGE_REQUEST khớp M16.ProjectChangeRequestRaised)",
  "source_mode": "enum(LIVE | CUTOVER_INFLIGHT, NN — mặc định LIVE)",
  "suppress_automation_on_cutover": "boolean (NN, default false — bắt buộc true khi source_mode = CUTOVER_INFLIGHT)",
  "business_model": "enum(B2B | B2C, NN)",
  "account_id": "uuid | null (NN khi business_model = B2B; null khi business_model = B2C U05)",
  "buyer_contact_id": "uuid | null (NN khi business_model = B2C U05; tùy chọn khi B2B)",
  "deal_id": "uuid (nullable — mặc định null cho CONTRACT_RENEWAL PA-A và PROJECT_CHANGE_REQUEST; tùy chọn khi mở Upsell/Expansion Deal trên M02)",
  "parent_contract_id": "uuid (nullable — bắt buộc NN khi origin_kind = CONTRACT_RENEWAL)",
  "project_cr_id": "uuid (nullable — bắt buộc NN khi origin_kind = PROJECT_CHANGE_REQUEST)",
  "project_id": "uuid (nullable)",
  "owner_id": "uuid (NN)",
  "currency_code": "string(3) (NN)",
  "tax_basis": "enum(NET_EXCL_TAX | GROSS_INCL_TAX, NN — mặc định NET_EXCL_TAX)",
  "media_funding_mode": "enum(NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED, NN — mặc định NOT_APPLICABLE)",
  "brief_ref": "object | null (Optional Typed Ref — 2-Way Synced with C15-P01)",
  "benefit_grant_token": "string(96) | null (Optional Typed Ref — [PROPOSED] GM5-03, 2-Way Synced with C05-P04: khi khác null, M07 BẮT BUỘC gọi đồng bộ C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN') truyền quote_id để chống dùng trùng token giữa 2 Báo giá cho cả Referral P1 & Loyalty P2; vẫn bắt buộc kích hoạt DIM_PRICE_DISCOUNT -> M23-F04 QUOTE_DISCOUNT_EXCEPTION, không trừ điểm/tiền trước thực thu M09)",
  "seed_lines": "array of {line_category(SERVICE|PRODUCTION|MEDIA_PASS_THROUGH), title, qty(numeric(18,4)), unit_price, cost_unit_snapshot}"
}
```

- **Output Schema:**

```json
{
  "quote_id": "uuid (NN)",
  "quote_revision_id": "uuid (NN)",
  "quote_code": "string (NN)",
  "revision_number": "integer (NN — luôn là 1 khi mới khởi tạo)",
  "status": "enum(DRAFT, NN)",
  "business_model": "enum(B2B | B2C, NN)",
  "account_id": "uuid | null",
  "buyer_contact_id": "uuid | null",
  "deal_id": "uuid | null",
  "parent_contract_id": "uuid | null",
  "source_mode": "enum(LIVE | CUTOVER_INFLIGHT, NN)",
  "suppress_automation_on_cutover": "boolean (NN)",
  "tax_basis": "enum(NET_EXCL_TAX | GROSS_INCL_TAX, NN)",
  "media_funding_mode": "enum(NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED, NN)",
  "cost_basis_status": "enum(VERIFIED | PARTIAL_MANUAL | UNKNOWN, NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "branch_id": "11111111-1111-4111-8111-111111111101",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "business_line_id": "11111111-1111-4111-8111-111111111103",
  "actor_principal_id": "55555555-5555-4555-8555-555555555502",
  "expected_permission_version": 3,
  "idempotency_key": "idem-m16-cr-quote-9001",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc2",
  "origin_kind": "PROJECT_CHANGE_REQUEST",
  "request_type": "SCOPE_CHANGE",
  "source_mode": "LIVE",
  "suppress_automation_on_cutover": false,
  "business_model": "B2B",
  "account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
  "deal_id": null,
  "parent_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd0",
  "project_cr_id": "ffffffff-ffff-4fff-8fff-fffffffffff1",
  "project_id": "ffffffff-ffff-4fff-8fff-fffffffffff9",
  "owner_id": "55555555-5555-4555-8555-555555555502",
  "currency_code": "VND",
  "tax_basis": "NET_EXCL_TAX",
  "media_funding_mode": "NOT_APPLICABLE",
  "brief_ref": null,
  "benefit_grant_token": null,
  "seed_lines": [
    {
      "line_category": "PRODUCTION",
      "title": "Additional 2 Key Visual Versions (CR-01)",
      "qty": "2.0000",
      "unit_price": "8000000.0000",
      "cost_unit_snapshot": null
    }
  ]
}
```

- **Example Output:**

```json
{
  "quote_id": "77777777-7777-4777-8777-777777777720",
  "quote_revision_id": "77777777-7777-4777-8777-777777777721",
  "quote_code": "QT-CR-2026-0008",
  "revision_number": 1,
  "status": "DRAFT",
  "business_model": "B2B",
  "account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
  "deal_id": null,
  "parent_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd0",
  "source_mode": "LIVE",
  "suppress_automation_on_cutover": false,
  "tax_basis": "NET_EXCL_TAX",
  "media_funding_mode": "NOT_APPLICABLE",
  "cost_basis_status": "UNKNOWN"
}
```

---

### 2.4. `C07-P04` — `RecordCustomerQuoteDecision` (`Command` — Client Acceptance & Authority/Expiry Gate)

- **Mục đích:** Ghi nhận quyết định `ACCEPTED` hoặc `REJECTED` từ khách hàng cho `1` `Quote_Revision` đang ở trạng thái `SENT` theo `BLK-M07-03` & `GM3-02`: (a) `PORTAL_CLIENT` xác thực trực tiếp qua `SECURITY DEFINER` Write Port (`C14 §2.1`, hoãn UI Portal sang `SL06+` theo `GM3-07`), hoặc (b) `AGENCY_SALES` đính kèm bằng chứng PDF/Email scan trên `M23.Assets` (`scan_status == 'CLEAN'`).
- **Đối soát thẩm quyền ký theo `business_model` (`GM3-02`, `AUD-W3-C01`, `AUD-W3-H06`):**
  - Khi **`business_model == 'B2B'`** (`account_id IS NOT NULL`): gọi **`C01-P03 CheckContactAccountRole`** kiểm `signer_contact_id` trên `account_id` với `required_roles = ["CLIENT_APPROVER", "DECISION_MAKER"]` (các contact chỉ mang vai trò `FINANCE | BILLING | END_USER | TECHNICAL | INFLUENCER` bị từ chối `422 CONTACT_AUTHORITY_INVALID`).
  - Khi **`business_model == 'B2C'`** (`account_id IS NULL AND buyer_contact_id IS NOT NULL`, `U05`): **không gọi `C01-P03`**, mà kiểm trực tiếp `signer_contact_id == buyer_contact_id` và gọi **`C01-P02 LookupAuthorizedProfileBatch`** xác nhận `identity_status == 'VERIFIED'`.
  - Đồng thời kiểm bẫy hết hạn `client_executed_at <= valid_until` (`M07-AC03`), và ghi bất biến vào `Quote_Acceptance_Evidences` (`Nhóm C Append-Only`, đủ `occurred_at`, `received_at`, `correlation_id`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(PORTAL_CLIENT | USER, NN)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "quote_id": "uuid (NN)",
  "quote_revision_id": "uuid (NN)",
  "business_model": "enum(B2B | B2C, NN — khớp Quotes.business_model)",
  "account_id": "uuid | null (NN khi B2B; null khi B2C U05)",
  "buyer_contact_id": "uuid | null (NN khi B2C U05; tùy chọn khi B2B)",
  "decision": "enum(ACCEPTED | REJECTED, NN)",
  "channel": "enum(PORTAL_CLIENT | SIGNED_PDF_SCAN | EMAIL_APPROVAL, NN)",
  "signer_contact_id": "uuid (NN — B2B kiểm C01-P03 [CLIENT_APPROVER | DECISION_MAKER] với account_id; B2C kiểm khớp buyer_contact_id & C01-P02 VERIFIED)",
  "evidence_asset_version_id": "uuid (nullable — bắt buộc khi channel = SIGNED_PDF_SCAN hoặc EMAIL_APPROVAL; yêu cầu scan_status = CLEAN)",
  "client_executed_at": "timestamptz (NN — thời điểm khách hàng ký/xác nhận)",
  "decision_note_redacted": "string(500) (nullable — Redact-Before-Insert, cấm PII nhạy cảm)",
  "expected_row_version": "integer (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION / PORTAL_CLIENT grant version)"
}
```

- **Output Schema:**

```json
{
  "quote_id": "uuid (NN)",
  "quote_revision_id": "uuid (NN)",
  "business_model": "enum(B2B | B2C, NN)",
  "account_id": "uuid | null",
  "buyer_contact_id": "uuid | null",
  "new_revision_status": "enum(ACCEPTED | REJECTED, NN)",
  "acceptance_evidence_id": "uuid (NN)",
  "authority_verified_ref": "string(128) (NN — ví dụ c01-p03:CLIENT_APPROVER:ok hoặc c01-p02:B2C_BUYER_VERIFIED:ok)",
  "expiry_validation_status": "enum(WITHIN_VALID_UNTIL, NN)",
  "row_version": "integer (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "actor_principal_id": "55555555-5555-4555-8555-555555555502",
  "actor_type": "USER",
  "idempotency_key": "idem-accept-77777702-v1",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc3",
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "quote_revision_id": "77777777-7777-4777-8777-777777777702",
  "business_model": "B2B",
  "account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
  "decision": "ACCEPTED",
  "channel": "SIGNED_PDF_SCAN",
  "signer_contact_id": "88888888-8888-4888-8888-888888888815",
  "evidence_asset_version_id": "99999999-aaaa-4aaa-8aaa-999999999901",
  "client_executed_at": "2026-11-18T15:30:00Z",
  "decision_note_redacted": "Khach ky dong y bao gia V2",
  "expected_row_version": 4,
  "expected_permission_version": 3
}
```

- **Example Output:**

```json
{
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "quote_revision_id": "77777777-7777-4777-8777-777777777702",
  "business_model": "B2B",
  "account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
  "new_revision_status": "ACCEPTED",
  "acceptance_evidence_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1",
  "authority_verified_ref": "c01-p03:CLIENT_APPROVER:ok",
  "expiry_validation_status": "WITHIN_VALID_UNTIL",
  "row_version": 5
}
```

---

### 2.5. `C07-P05` — `RevalidateOrSupersedeExpiredQuote` (`Command` — Gia hạn `valid_until` / Tách Revision `N+1`)

- **Mục đích:** Xử lý 2 tình huống chuẩn theo `BLK-M07-03` & `M07-AC03`: (1) `REVALIDATE_EXPIRY` gia hạn `valid_until` khi quá hạn mà không đổi giá/cost (kích hoạt xét lại rủi ro nếu chéo kỳ giá catalog/policy), hoặc (2) `SUPERSEDE_NEW_REVISION` đóng băng bản cũ (`SUPERSEDED` hoặc giữ snapshot bất biến), sinh `Revision N+1`, **hủy 100% chấp thuận khách cũ**, và tính tập chiều rủi ro bị ảnh hưởng trong **5 chiều** (`DIM_PRICE_DISCOUNT`, `DIM_MARGIN_COST`, `DIM_PAYMENT_TERMS`, `DIM_SCOPE_EXCLUSIONS`, `DIM_KPI_LIABILITY`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "quote_id": "uuid (NN)",
  "base_quote_revision_id": "uuid (NN)",
  "operation": "enum(REVALIDATE_EXPIRY | SUPERSEDE_NEW_REVISION, NN)",
  "new_valid_until": "timestamptz (nullable — bắt buộc khi REVALIDATE_EXPIRY)",
  "change_reason": "string(500) (NN)",
  "expected_row_version": "integer (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)"
}
```

- **Output Schema:**

```json
{
  "quote_id": "uuid (NN)",
  "previous_revision_id": "uuid (NN)",
  "previous_revision_status": "enum(APPROVED | SENT | ACCEPTED | REJECTED | EXPIRED | SUPERSEDED, NN)",
  "resulting_revision_id": "uuid (NN)",
  "resulting_revision_number": "integer (NN)",
  "resulting_status": "enum(DRAFT | PENDING_APPROVAL | APPROVED | EXPIRED | SUPERSEDED, NN)",
  "invalidated_client_acceptance": "boolean (NN — luôn true nếu tạo Revision mới từ SENT/ACCEPTED)",
  "impacted_dimensions": "array of enum(DIM_PRICE_DISCOUNT | DIM_MARGIN_COST | DIM_PAYMENT_TERMS | DIM_SCOPE_EXCLUSIONS | DIM_KPI_LIABILITY) (ánh xạ sang C23 QUOTE_*_EXCEPTION & QUOTE_EXPIRY_REVALIDATE)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "actor_principal_id": "55555555-5555-4555-8555-555555555502",
  "idempotency_key": "idem-supersede-77777702-r3",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc4",
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "base_quote_revision_id": "77777777-7777-4777-8777-777777777702",
  "operation": "SUPERSEDE_NEW_REVISION",
  "new_valid_until": null,
  "change_reason": "Khach doi lich thanh toan tu 50/50 sang 30/70 va them 1 KPI lead",
  "expected_row_version": 5,
  "expected_permission_version": 3
}
```

- **Example Output:**

```json
{
  "quote_id": "77777777-7777-4777-8777-777777777701",
  "previous_revision_id": "77777777-7777-4777-8777-777777777702",
  "previous_revision_status": "SUPERSEDED",
  "resulting_revision_id": "77777777-7777-4777-8777-777777777703",
  "resulting_revision_number": 3,
  "resulting_status": "DRAFT",
  "invalidated_client_acceptance": true,
  "impacted_dimensions": ["DIM_PAYMENT_TERMS", "DIM_KPI_LIABILITY"]
}
```

---

### 2.6. `C07-P06` — `ListOpenQuotesForPrincipal` & `TransferQuoteOwnership` (`M14-F06` Offboarding Handover 2 Pha)

- **Mục đích:** Phục vụ quy trình bàn giao **2 pha** khi nhân sự nghỉ việc, điều chuyển chi nhánh hoặc đổi vai trò (`C14 §2.6` / `M14-F06`: `M14.UserOffboardingLocked` -> `PHASE_1_CUSTODIAN_LOCK`, `M14.WorkHandoverAssigned` -> `PHASE_2_CONFIRMED_HANDOVER`, `AUD-W3-M03`). Thực thi fan-out theo từng `workspace_id` dưới `C14 §2.1 BindDbTransactionContext` (cấm `BYPASSRLS`); liệt kê các Quote còn mở (`DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `SENT`, hoặc `ACCEPTED` chưa reserve sang Contract) tổng hợp vào bucket `DEAL` (`rollup_resource_category = 'DEAL'`) với `source_subtype = 'QUOTE_OWNER'` (không tiền tố module); chuyển `owner_id` nguyên tử mà **giữ nguyên `original_created_by_id`** (`created_by`) và giữ nguyên chữ ký duyệt `Quote_Approval_Dimensions`.

- **Input Schema:**

```json
{
  "mode": "enum(LIST_OPEN | TRANSFER_OWNERSHIP, NN)",
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN — fan-out từng workspace_id dưới C14 §2.1 BindDbTransactionContext, cấm BYPASSRLS)",
  "offboarding_case_id": "uuid (NN — mã hồ sơ bàn giao từ M14-F06)",
  "case_type": "enum(OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE, NN)",
  "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER) | null (bắt buộc NN khi mode = TRANSFER_OWNERSHIP)",
  "source_subtype": "enum(QUOTE_OWNER, NN — mặc định QUOTE_OWNER)",
  "principal_user_id": "uuid (NN — nhân sự bị offboard/transfer)",
  "successor_user_id": "uuid (nullable — bắt buộc khi mode = TRANSFER_OWNERSHIP: custodian ở Pha 1 hoặc người nhận chính thức ở Pha 2)",
  "quote_ids": "uuid[] (nullable — rỗng/null nếu bàn giao toàn bộ Quote mở của principal_user_id)",
  "expected_row_version_map": "object | null (map quote_id -> expected_row_version khi TRANSFER_OWNERSHIP)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (nullable — bắt buộc khi mode = TRANSFER_OWNERSHIP)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "offboarding_case_id": "uuid (NN)",
  "case_type": "enum(OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE, NN)",
  "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER) | null",
  "principal_user_id": "uuid (NN)",
  "handover_bucket": "enum(DEAL, NN — rollup_resource_category = 'DEAL' theo 13 bucket chuẩn C14 §2.6)",
  "source_subtype": "enum(QUOTE_OWNER, NN)",
  "open_count": "integer (NN)",
  "transferred_count": "integer (NN — 0 khi LIST_OPEN)",
  "items": "array of {quote_id, quote_code, business_model, deal_id, latest_revision_status, owner_id, original_created_by_id}",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "mode": "TRANSFER_OWNERSHIP",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "offboarding_case_id": "30303030-1111-4111-8111-111111111111",
  "case_type": "OFFBOARD",
  "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
  "source_subtype": "QUOTE_OWNER",
  "principal_user_id": "55555555-5555-4555-8555-555555555502",
  "successor_user_id": "55555555-5555-4555-8555-555555555509",
  "quote_ids": ["77777777-7777-4777-8777-777777777701"],
  "expected_row_version_map": {"77777777-7777-4777-8777-777777777701": 5},
  "expected_permission_version": 4,
  "idempotency_key": "idem-m14-handover-quote-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc6"
}
```

- **Example Output:**

```json
{
  "offboarding_case_id": "30303030-1111-4111-8111-111111111111",
  "case_type": "OFFBOARD",
  "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
  "principal_user_id": "55555555-5555-4555-8555-555555555502",
  "handover_bucket": "DEAL",
  "source_subtype": "QUOTE_OWNER",
  "open_count": 0,
  "transferred_count": 1,
  "items": [
    {
      "quote_id": "77777777-7777-4777-8777-777777777701",
      "quote_code": "QT-2026-0042",
      "business_model": "B2B",
      "deal_id": "44444444-4444-4444-8444-444444444409",
      "latest_revision_status": "SENT",
      "owner_id": "55555555-5555-4555-8555-555555555509",
      "original_created_by_id": "55555555-5555-4555-8555-555555555502"
    }
  ],
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc6"
}
```

---

## 3. Miền Sự kiện (`Domain Events` — qua `M23-F12` Internal Outbox `Lane 2`)

### 3.1. Envelope chuẩn bắt buộc (`ADR-005` & `C23-P01` `PublishInternalOutboxEvent`)

Mọi event do `M07` phát hành qua `M23-F12` (`PublishInternalOutboxEventInput`, `Lane 2 STANDARD_INTERACTIVE`, trong đó `schema_version` ánh xạ vào `envelope_schema_version = "1.0"`) mang `aggregate_type` thuộc `QUOTE | QUOTE_REVISION | SOW_DRAFT | SERVICE_CATALOG_ITEM` và tuân thủ cấu trúc envelope chuẩn dưới đây (**tuyệt đối không nhúng trường nhạy cảm `cost/margin` hay PII thô vào payload sự kiện**).

- **Event Envelope Schema:**

```json
{
  "schema_version": "string (NN — '1.0')",
  "aggregate_type": "enum(QUOTE | QUOTE_REVISION | SOW_DRAFT | SERVICE_CATALOG_ITEM, NN)",
  "aggregate_id": "uuid (NN)",
  "aggregate_version": "integer (bigint >= 1)",
  "event_id": "uuid (NN)",
  "event_type": "enum(M07.QuoteRevisionApproved | M07.QuoteSentToCustomer | M07.QuoteAccepted | M07.QuoteSuperseded | M07.QuoteExpiredOrRejected | M07.QuoteLostOrVoided, NN)",
  "occurred_at": "timestamptz (NN)",
  "correlation_id": "uuid (NN)",
  "causation_id": "uuid | null",
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "payload": "object (NN — payload sạch không chứa cost/margin BOPLA)"
}
```

- **Example Envelope:**

```json
{
  "schema_version": "1.0",
  "aggregate_type": "QUOTE_REVISION",
  "aggregate_id": "77777777-7777-4777-8777-777777777702",
  "aggregate_version": 5,
  "event_id": "99999999-1111-4111-8111-999999999901",
  "event_type": "M07.QuoteAccepted",
  "occurred_at": "2026-11-18T15:30:05Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-ccccccccccc3",
  "causation_id": null,
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "payload": {
    "quote_id": "77777777-7777-4777-8777-777777777701",
    "quote_revision_id": "77777777-7777-4777-8777-777777777702",
    "revision_number": 2,
    "deal_id": "44444444-4444-4444-8444-444444444409",
    "parent_contract_id": null,
    "project_cr_id": null,
    "business_model": "B2B",
    "account_id": "66666666-6666-4666-8666-666666666610",
    "buyer_contact_id": "88888888-8888-4888-8888-888888888815",
    "signer_contact_id": "88888888-8888-4888-8888-888888888815",
    "acceptance_evidence_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1",
    "channel": "SIGNED_PDF_SCAN",
    "currency_code": "VND",
    "tax_basis": "NET_EXCL_TAX",
    "agency_service_grand_total": "110000000.00",
    "client_media_pass_through_amount": "300000000.00",
    "media_funding_mode": "AGENCY_PREPAID",
    "sow_snapshot_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "accepted_at": "2026-11-18T15:30:00Z"
  }
}
```

### 3.2. Sự kiện `M07` phát hành (`Published Events`)

| Event Name | Payload cốt lõi | Consumers | Ý nghĩa & Kỷ luật xử lý |
| :--- | :--- | :--- | :--- |
| `M07.QuoteRevisionApproved` | `quote_id`, `quote_revision_id`, `revision_number`, `business_model`, `account_id`, `buyer_contact_id`, `deal_id`, `parent_contract_id`, `project_cr_id`, `approved_dimensions[]`, `pdf_asset_version_id`, `valid_until`, `currency_code`, `tax_basis`, `agency_service_grand_total`, `client_media_pass_through_amount`, `media_funding_mode` | `M24-F05`, `M24-F06`, `M02`, **`M06` (`C06` — 2-Way Synced Wave 5)** | Mở khóa gửi khách hàng (`Send`), làm mới Read Model & bắn thông báo nội bộ cho Quote Owner; `M06` đồng bộ ngữ cảnh báo giá đã duyệt sạch BOPLA (`MASKED_BY_BOPLA`) cho Co-Pilot (`SL07`). |
| `M07.QuoteSentToCustomer` | `quote_id`, `quote_revision_id`, `business_model`, `account_id`, `buyer_contact_id`, `deal_id`, `delivery_channel` (`M03_INBOX \| M19_FALLBACK \| PORTAL_LINK`), `dispatch_status`, `conversation_id`, `outbound_intent_id`, `signer_contact_id`, `valid_until`, `sent_at` | `M02`, `M03`, **`M04` (`C04`)**, `M24-F05`, `M24-F06`, `M01` | Đồng bộ timeline giao dịch (`M02`, `M01`), kích hoạt kịch bản Báo giá chưa phản hồi sau `2` ngày làm việc trên `M04` (`Master L615`, chỉ khi `source_mode = 'LIVE'` & `suppress_automation_on_cutover = false`), và cập nhật badge `SENT` + `dispatch_status` trên `M24`. |
| `M07.QuoteAccepted` | `quote_id`, `quote_revision_id`, `revision_number`, `deal_id`, `parent_contract_id`, `project_cr_id`, `business_model`, `account_id`, `buyer_contact_id`, `signer_contact_id`, `acceptance_evidence_id`, `channel`, `currency_code`, `tax_basis`, `agency_service_grand_total`, `client_media_pass_through_amount`, `media_funding_mode`, `applied_benefit_grant_token`, `sow_snapshot_sha256`, `accepted_at` | `M02`, **`M04` (`C04`)**, **`M05` (`C05`)**, `M08` (`C08`), `M10` (`C10`), **`M15` (`C15`)**, **`M17` (`C17`)**, `M16`, `M24-F05`, `M24-F06`, **`M18` (`C18` — 2-Way Synced Wave 5)** | Mở cổng tạo Contract tại `M08` (cả `B2B` lẫn `B2C U05` và Renewal `PA-A`), mở điều kiện `WON` trên `M02` khi `M07_QUOTE_GATE_ENABLED = ON`, thoát ngay nhắc báo giá đang chờ trên `M04` (kèm gọi `C19-P07` rút intent pre-socket `M04-AC02`), **`M05` đánh dấu `benefit_grant_token` (nếu có gắn qua `QUOTE_DISCOUNT_EXCEPTION`) sang `CONSUMED_ON_QUOTE` (vẫn `0` chi tiền thưởng cho tới khi thực thu `M09` `INV-05`)**, đồng bộ `quote_id` đã chốt sang `M15.Strategy_Briefs`, cho phép `M17-F01` đọc tham chiếu cấu trúc dòng & `tax_basis` qua `C07-P01` (nhưng `M17` chỉ seed `Media_Funding_Authorizations` từ `M08.OrderScheduleCommitted` theo `GM3-03`/`M04`; `M09` không lắng nghe sự kiện này mà chỉ tạo nghĩa vụ từ `M08.OrderScheduleCommitted` & tra cứu `C07-P01` RO), **`M18` (`C18`) thống kê tỷ lệ chấp thuận báo giá tách `4` rổ kinh tế (`INV-20`)**, liên kết lại CR `M16`. |
| `M07.QuoteSuperseded` | `quote_id`, `superseded_revision_id`, `new_draft_revision_id`, `new_revision_number`, `business_model`, `account_id`, `buyer_contact_id`, `deal_id`, `invalidated_client_acceptance`, `impacted_dimensions[]`, `superseded_at` | `M02`, `M03`, **`M05` (`C05`)**, **`M06` (`C06` — 2-Way Synced Wave 5)**, `M08` (`C08`), **`M15` (`C15`)**, `M24-F05`, `M24-F06` | Vô hiệu hóa hiệu lực chào bán/chấp thuận bản cũ ngay lập tức trên Portal, `M03` Inbox, `M08` Draft, **`M05` (chuyển liên kết hoặc nhả giữ chỗ `benefit_grant_token`)**, **`M06` (đánh dấu stale/thu hồi bản nháp AI tham chiếu revision báo giá cũ)**, `M15` (`COMMERCIAL_TERMS` / `OFFER_CLAIM` rà soát lại nếu đổi điều khoản) & `M02` Deal card. |
| `M07.QuoteExpiredOrRejected` | `quote_id`, `quote_revision_id`, `outcome` (`EXPIRED \| REJECTED`), `business_model`, `account_id`, `buyer_contact_id`, `deal_id`, `valid_until`, `reason_code`, `occurred_at` | `M02`, **`M04` (`C04`)**, **`M05` (`C05`)**, **`M08` (`C08`)**, **`M15` (`C15`)**, `M24-F05`, `M24-F06`, **`M18` (`C18` — 2-Way Synced Wave 5)** | Cảnh báo Sales gia hạn/xử lý từ chối; dừng nhắc báo giá cũ trên `M04`; **`M05` nhả `benefit_grant_token` (`RELEASED_EXPIRED`) & hoàn giữ chỗ điểm `P2`**; **`M18` (`C18`) phân tích lý do từ chối/quá hạn báo giá**; khóa bản nháp `M08`/`M15` & chặn `C07-P02` nếu cố reserve bản đã hết hạn/bị từ chối. |
| `M07.QuoteLostOrVoided` | `quote_id`, `business_model`, `account_id`, `buyer_contact_id`, `deal_id`, `parent_contract_id`, `project_cr_id`, `void_reason` (`DEAL_LOST \| SUPERSEDED_BY_RENEWAL \| ADMIN_CANCELLED`), `occurred_at` | `M02`, **`M05` (`C05`)**, **`M08` (`C08`)**, **`M15` (`C15`)**, `M24-F05`, `M24-F06` | Đóng toàn bộ Revision mở còn lại khi Deal chuyển `LOST` hoặc Quote bị hủy chính thức; **`M05` hủy hiệu lực `benefit_grant_token` & giải phóng giữ chỗ điểm `P2`**; đồng bộ khóa nháp liên kết trên `M08` & `M15`. |

### 3.3. Sự kiện `M07` lắng nghe (`Subscribed Events`)

| Event Name | Nguồn | Hành vi xử lý bắt buộc tại `M07` | Tham chiếu |
| :--- | :--- | :--- | :--- |
| `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` | `M01` | Đồng bộ ánh xạ `signer_contact_id` / `buyer_contact_id` trên `Quotes` & `Quote_Revisions` mở (giữ snapshot đã `ACCEPTED`/`SENT`, cảnh báo tái kiểm `C01-P03` [`CLIENT_APPROVER \| DECISION_MAKER`] cho B2B hoặc `C01-P02` cho B2C nếu quyền ký/định danh thay đổi trước lúc Accept). | [C01](M01-IDENTITY-PROFILE-EVENTS.md) |
| `M02.LeadConvertedToDeal`, `M02.DealStageOrHoldChanged`, `M02.DealLostOrReopened`, `M02.DealWonHandedOff` | `M02` | `LeadConvertedToDeal`: mở ngữ cảnh tạo Quote trên `deal_id` (`B2B/B2C`) hoặc gắn liên kết `deal_id` tùy chọn vào Quote `CONTRACT_RENEWAL` khi Sales mở Upsell/Expansion Deal (`GM3-02`). `DealStageOrHoldChanged`: tạm chặn gửi Offer mới khi Deal chuyển `ON_HOLD`. `DealLostOrReopened`: nếu `LOST`, đóng Quote chưa `ACCEPTED` (`M07.QuoteLostOrVoided`). `DealWonHandedOff`: giữ miễn cổng Quote cho `FAST_TRACK_APPROVED` (`SL03` Grandfather). | [C02](M02-DEAL-WON-HANDOFF.md) |
| `M03.MessageDeliveryOrReadRecorded`, `M03.MessageReceived` | `M03` | Cập nhật `Quote_Revisions.dispatch_status` (`DISPATCH_ACCEPTED / DELIVERED / FAILED_DELIVERY`) và telemetry đọc Offer gắn `quote_revision_id` mà không làm đổi state `ACCEPTED` (đọc tin nhắn không phải ký kết). | [C03](M03-INBOX-TRIAGE-HANDOFF.md) |
| `M08.ContractLinkedToDeal` | `M08` | Đồng bộ xác nhận liên kết `reserved_contract_id = contract_id` đối ứng với `accepted_quote_id` trên `Quotes` / `Quote_Revisions` (`GM3-03`, `AUD-W3-H07`). | [C08](M08-START-AUTHORIZATION.md) |
| `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned`, `M14.PermissionVersionBumped` | `M14` | Khóa tạo Quote mới của user đang offboarding và chạy `C07-P06` bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`, `QUOTE_OWNER`) sang `successor_user_id`; thu hồi BOPLA cache khi permission đổi. | [C14](M14-PRINCIPAL-ACCESS-DECISION.md) |
| `M16.ProjectChangeRequestRaised` | `M16` | Tiếp nhận CR có tác động tiền/phạm vi từ `M16`, tự động tạo `Quote` `DRAFT` qua logic `C07-P03` gắn `project_cr_id` + `parent_contract_id`. | [C16](M16-TASK-CORE-COMMANDS.md) |
| `M15.StrategyBriefApproved` | `M15` | Đồng bộ tham chiếu tùy chọn `brief_ref: {brief_id, brief_version_sha256}` và `brief_snapshot_summary` (kiểm chứng qua `C15-P01`) từ `DISCOVERY_PRE_SALES` Brief sang bản nháp `Quotes` / `SOW_Drafts` (`BLK-M15-02`, đóng nửa Wave 4 của `GAP-M07-04`). | [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md) |
| `M19.OutboundDispatchResulted` | `M19` | Khi `M07` xếp hàng `C19-P02` trong DB transaction gửi fallback ngoài thread `M03`, cập nhật `Quote_Revisions.dispatch_status` (`DISPATCH_ACCEPTED` / `DELIVERED` / `FAILED_DELIVERY`; riêng `UNKNOWN_OUTCOME` bật cờ cảnh báo không gửi lặp theo `INV-26`). | [C19](M19-DURABLE-INGEST-OUTBOX.md) |
| `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged` | `M20` | Trên **`Lane 3`** với `SELECT ... FOR UPDATE`, đối chiếu đa nguồn (`erased_subject_refs[]`, `subject_hmac_sha256`, `hmac_key_version`), cập nhật `redacted_deletion_ledger_ids[]` (hoặc `pending_erasure_ledger_ids[]` trên `Quotes`, `Quote_Revisions`, `SOW_Drafts` khi vướng Hold), bảo toàn `content_sha256` gốc & tính `redacted_content_sha256` (`INV-27`). | [C20](M20-SUPPRESSION-PRIVACY-GATE.md) |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | `M23` | Cập nhật `Quote_Approval_Dimensions` theo CAS `row_version`; mở khóa gửi/duyệt khi PDF/scan `CLEAN`; áp dụng `M07_QUOTE_GATE_ENABLED`, `ENABLE_M07_GRANULAR_5DIM_DIFF_P1` & `ENABLE_M07_PORTAL_QUOTE_ACCEPT_UI_P1` đồng bộ UI+API. | [C23](M23-PLATFORM-GOVERNANCE-OUTBOX.md) |
| `M05.ReferralAttributionLockedOrAmended`, `M05.LoyaltyPointsPostedOrReserved` + **`C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')`** | `M05` | Khi bất kỳ Báo giá nào (gồm cả Quote bán mới `NEW_BUSINESS` tại `M07-F02` lẫn Gia hạn/CR qua `C07-P03`) gắn `benefit_grant_token` (dùng chung cho cả `Referral P1` & `Loyalty P2`), `M07` **BẮT BUỘC gọi đồng bộ `C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')` truyền `quote_id`** để xác thực và khóa ràng buộc `1:1` chống dùng trùng token giữa `2` Báo giá (`[PROPOSED]`, `GM5-03`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`); mọi ưu đãi vẫn bắt buộc đi qua chiều duyệt `DIM_PRICE_DISCOUNT -> M23-F04 (QUOTE_DISCOUNT_EXCEPTION)`, cấm vượt trần chiết khấu/margin chuẩn và không hạch toán thành bút toán chi tiền thưởng trước thực thu `M09` (`BLK-M05-03/04`, `INV-05`). | [C05](M05-REFERRAL-LOYALTY-EVENTS.md) |

---

## 4. Ma trận Kiểm thử Hợp đồng (Contract Test Matrix — `Not Run`)

| Test ID | Port / Event | Điều kiện & Trường hợp biên | Kết quả kỳ vọng (Contract Assertion) | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `C07-T01` | `C07-P01` | `PORTAL_CLIENT` và `AGENCY_SALES` (thiếu `FINANCIAL_COST_READ`) gọi `include_cost_breakdown = true` | `200 OK`; `cost_visibility = MASKED_BY_BOPLA`; tuyệt đối vắng `cost_unit_snapshot`, `agency_margin_pct`, `agency_gross_margin_amount` trong JSON | `Not Run` |
| `C07-T02` | `C07-P01` | `FINANCE_ACCOUNTING` / `CEO_OWNER` / `M17` có quyền `FINANCIAL_COST_READ` đọc Quote trộn 3 nhóm dòng (`SERVICE`, `PRODUCTION`, `MEDIA_PASS_THROUGH`) | `200 OK`; tách riêng 4 rổ tiền (`GLOSSARY.md`), `tax_basis = NET_EXCL_TAX`, `media_funding_mode` chuẩn 4 giá trị, `client_media_pass_through_amount` không cộng vào `agency_service_grand_total`, `cost/margin` hiển thị đủ | `Not Run` |
| `C07-T03A` | `C07-P02` (`200 OK`) | `M08` gửi lệnh `ReserveAcceptedQuoteForContract` hợp lệ lần 1 (cả `B2B` và `B2C U05`) rồi gửi lặp lại cùng `contract_reserve_key` (`INV-28`, `M07-AC04`) | Lần 1 trả `200 OK (RESERVED_NEW)` kèm `business_model`, `account_id`, `buyer_contact_id`, `tax_basis`, `media_funding_mode` 1:1; lần lặp cùng key trả `200 OK (RESERVED_ALREADY_BY_SAME_KEY)` | `Not Run` |
| `C07-T03B` | `C07-P02` (`409 Conflict`) | 2 worker `M08` gửi đồng thời `ReserveAcceptedQuoteForContract` khác `contract_reserve_key` vào cùng `1 Quote_Revision` (`INV-28`, `M07-AC04`) | Worker thắng nhận `200 OK (RESERVED_NEW)`; worker thua nhận `409 QUOTE_ALREADY_RESERVED` qua khóa nguyên tử `CAS` | `Not Run` |
| `C07-T04` | `C07-P02` & `C07-P04` | Khách hàng hoặc `M08` cố chấp thuận/reserve sau khi vượt `valid_until` (`M07-AC03`) | Chặn `422 REVALIDATE_REQUIRED`, không chuyển trạng thái `ACCEPTED` hay khóa Contract; ghi audit `blocked_expired_attempt` | `Not Run` |
| `C07-T05` | `C07-P04` | (A) File PDF scan `PENDING_SCAN`/`INFECTED`; (B) `B2B` Contact chỉ mang role `BILLING` (thiếu `CLIENT_APPROVER \| DECISION_MAKER` trên `C01-P03`); (C) `B2C` `signer_contact_id == buyer_contact_id` hợp lệ qua `C01-P02 VERIFIED` vs lệch `buyer_contact_id` | (A, B & C lệch) từ chối `422 EVIDENCE_NOT_CLEAN_OR_UNVERIFIED` / `422 CONTACT_AUTHORITY_INVALID`; (C khớp `B2C`) trả `200 OK` không gọi `C01-P03` | `Not Run` |
| `C07-T06` | `C07-P05` | Chạy `SUPERSEDE_NEW_REVISION` trên `Revision 2 (ACCEPTED/SENT)` chỉ thay đổi `payment_terms` + `KPI` | Giữ nguyên snapshot `Revision 2`, `invalidated_client_acceptance = true`, phát `M07.QuoteSuperseded`, tạo `Revision 3` đánh dấu `DIM_PAYMENT_TERMS` & `DIM_KPI_LIABILITY` | `Not Run` |
| `C07-T07` | `C07-P03` & `C05-P04` | `M08-F06` gọi thẳng Gia hạn `PA-A` (`origin_kind = CONTRACT_RENEWAL`, `parent_contract_id NN`, `deal_id = null`) hoặc nhận `M16.ProjectChangeRequestRaised` (gửi lặp 2 lần cùng `idempotency_key`); đồng thời kiểm tra gắn `benefit_grant_token` (`Referral P1` & `Loyalty P2`) trên `2` Báo giá cạnh tranh (`GM5-03`) | Tạo đúng 1 `Quote` `DRAFT` không cần `Lead NEW` trên `M02`, lần lặp trả idempotent; khi có `benefit_grant_token`, `M07` gọi đồng bộ `C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')` truyền `quote_id` chống dùng trùng giữa `2` Báo giá và bắt buộc đi qua `DIM_PRICE_DISCOUNT -> M23-F04 (QUOTE_DISCOUNT_EXCEPTION)` | `Not Run` |
| `C07-T08` | `M20.SubjectErasureExecuted` | Xóa PII theo `subject_hmac_sha256` / `signer_contact_id` trên `Quotes`, `Quote_Revision` và `SOW_Draft` (1 case không Hold, 1 case đang `ACTIVE Legal Hold`) | Case không Hold: `Lane 3 SELECT ... FOR UPDATE`, giữ nguyên `content_sha256` gốc, cập nhật `redacted_content_sha256` & `redacted_deletion_ledger_ids[]`. Case Hold: ghi `pending_erasure_ledger_ids[]` (`INV-27`) | `Not Run` |
| `C07-T09` | `C07-P06` | `M14-F06` bàn giao 2 pha (`offboarding_case_id`, `case_type = OFFBOARD`, `handover_phase = PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`, `source_subtype = QUOTE_OWNER`) | Chuyển `owner_id` sang custodian/successor, giữ `original_created_by_id`, giữ lịch sử duyệt `Quote_Approval_Dimensions`, gom báo cáo vào bucket `DEAL` (`QUOTE_OWNER`) | `Not Run` |
| `C07-T10` | `C07` Gate | Duyệt `Quote_Revision` khi `O02/DEP-02 = DRAFT`: (A) đủ 5 điều kiện `Safe Default Pilot` (`GM3-08`) vs (B) có chiết khấu / `cost = Unknown` / `AGENCY_POSTPAID_EXPOSED` | Cả (A) và (B) đều chặn `Auto-Approve` (`422 POLICY_DRAFT_OR_UNKNOWN_COST`); (A) đi Fast-Path `1` cấp `SALES_MANAGER` (`Maker != Checker`), còn (B) bắt buộc trình đa cấp `Finance + CEO` | `Not Run` |
