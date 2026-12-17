# Public Contract: M17 — Budgets, Cost Commitments, Media Funding Gate & 4D Health Vector (`C17`)

> **Tài liệu này là Public Contract ranh giới giữa `M17` (`Ngân sách, Quỹ Media & Kiểm soát Chi tiêu`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M17-MEDIA-FUNDING-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(đã cập nhật toàn diện theo `DEC-20261122-WAVE3-GRILL-ME` [`GM3-01..10`] & `BLK-M17-01..05 = Option A` và ký duyệt đồng loạt tại Phiên 2 `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122` sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`; các tham số chính sách `Luồng C v2` giữ `Fail-Closed` trên `M23.Policy_Versions = DRAFT`; `Documentation-Only`)*
- **Producer:** `M17` ([M17-BUDGETS-MEDIA-FUNDING.md](../modules/M17-BUDGETS-MEDIA-FUNDING.md))
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v2)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `M17-Stage1-2-20261122 (BLK-M17-01..05 Option A); CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT; CR-20261122-WAVE3-BACKSYNC-CLOSING; ADR-002..006; ADR-009; ADR-010; INV-01..28; DEC-20261118-WAVE1-2-GRILL-ME; DEC-20261122-WAVE3-GRILL-ME; OWNER-SIGNOFF-WAVE3-REVIEWED-20261122; CR-20261122-M15-CAMPAIGN-ALIGNMENT; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261122-M12-GRILL-ME; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261206-STEP21-CLARIFY-GATE; CR-20261206-STEP21-M21-M22-ALIGNMENT`
- **Approved_At:** `2026-11-22`
- **Consumers:** `M08` (`Reviewed (Conditional)` — từ `SL05` nhận Read-Only Worst-Line Projection trên `Start_Authorizations.media_auth_status` từ `M17.MediaFundingStatusChanged` & gọi kiểm tra cổng `C17-P04`, cấm phát ngược loop), `M09` (`Reviewed (Conditional)` — `M09-F07` `C09-P06 CLOSE_PERIOD` gọi đồng bộ `C17-P06` khi đóng kỳ `ledger_kind = 'COST_BUDGET'`), `M10` (`Reviewed (Conditional)` — tiêu thụ `M17.ActualCostRecordedOrReversed` `PRODUCTION`, tự ánh xạ `accounting_date` vào kỳ `COMMISSION OPEN` cho `verified_production_cost_ref_id` `C10-P03` & `PRODUCTION_COST_TRUE_UP` `C10-P05` theo `RV18`), `M07` (`Reviewed (Conditional)`), `M14`, `M16`, `M20`, `M23`, `M24`; `M15` (`Draft — Surface Frozen` — [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md) 2-Way Synced cho `Launch_Gate_Decisions`, `Campaign_Spend_Daily`, Own-Marketing `AGENCY_ACQUISITION_COST` -> `CAC/ROAS` & `C17-P05` `Outcome KPI`); **`M11` (`Draft — Surface Frozen` — [C11](M11-TICKET-SLA-EVENTS.md) 2-Way Synced Wave 4 — cung cấp tín hiệu sự cố gốc khử trùng `deduped_root_incidents_count` theo `incident_group_key` `RV19` & khóa `upsell_eligible = false` `CMO-U10` vào `C17-P05`, lắng nghe `M17.MediaFundingStatusChanged` & `M17.CampaignProjectHealthUpdated`)**; **`M12` (`Draft — Surface Frozen` — [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` — đẩy `cx_sentiment_tier` [`UNKNOWN` khi hết hạn `GAP-M12-03`], `has_executive_detractor` & `deduped_root_incidents_count` `RV19` vào `C17-P05`, lắng nghe `M17.CampaignProjectHealthUpdated`)**; **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)**; **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5 — BI Aggregator, Upsell Gate `upsell_eligible` & `M18-F08` P&L hợp nhất loại trừ `M17 LABOR_TIME` ở Lớp 3 để không cộng trùng quỹ lương `M22-F25`)**; **`M21` (`Draft_Complete` — [C21](M21-PARTNER-RESULTS-EVENTS.md) 2-Way Synced Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT` — công nhận `NONE -> NOT_APPLICABLE_PARTNER_NONE` theo `INV-17`, cung cấp tín hiệu `Outcome Performance` cho `C17-P05` & tiêu thụ `M17.MediaFundingStatusChanged`)** & `PORTAL_CLIENT` *(`M14` Client Workspace BOPLA Media Pacing View qua `C17-P01`)*
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL05 PG-First MVP Thin-Slice`

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai quản trị vòng đời ngân sách (`CREATE_BUDGET`, `Auto-Activate Budgets v1` 1-click, `FREEZE_OR_CLOSE_BUDGET`, `CUTOVER_DRY_RUN_OR_COMMIT`), cam kết chi phí, chi phí thực tế (`entry_direction: DEBIT \| CREDIT`), cổng SSoT duy nhất cấp `order_line_id` 5-tuple cho quỹ Media từ `SL05` (`INV-03`, `GM3-03`) và vector sức khỏe vận hành 4 chiều (`M17-F01..07`): tách bạch cứng 4 phạm vi kinh tế (`AGENCY_ACQUISITION_COST`, `AGENCY_SERVICE_ECONOMICS`, `CLIENT_MEDIA_PASS_THROUGH`, `CLIENT_BUSINESS_OUTCOME`) cùng cặp `(currency_code, tax_basis = 'NET_EXCL_TAX' mặc định)` bất biến (`DB04`, `FA06`, `CMO-U18`), giải tỏa cam kết nguyên tử (`Atomic Commitment Relief` — `M17-AC01`) và giải phóng đúng `unfulfilled_releasable_amount = max(0, initial - relieved - non_cancellable_incurred)` khi hủy PO có cọc chìm (`CEO-U22`), quy đổi `C14-P07 rate_unit = 'DAILY'` chia cho giờ công chuẩn/ngày (`8.0h` từ `M23.System_Calendars`, chống phình `800%`) và đóng băng `cost_rate_snapshot_json` (`M17-AC04`, `CEO-U01`; tắt `LABOR_TIME` ở `SL05`), khóa **Single Ledger Source** từ `M09` chống cộng/trừ kép `200%` quỹ Media, tách `spend_freshness_ttl_minutes` theo nguồn (`MANUAL_DAILY_P0 = 1440..2880` phút vs `API_SYNC_P1 = 240` phút) chỉ chuyển `SUSPENDED` + tạo Task `C16` khi hết headroom / Refund Hold / Stop hoặc `STALE` kèm `headroom < 15%`, khóa SSoT `Health` (`M17` vận hành vs `M18` BI Aggregator vs `M08` Read-Only Projection, công nhận `M21 = NONE` theo `INV-17`), loại trừ `M17 LABOR_TIME` ở Lớp 3 P&L hợp nhất `M18-F08` (chống trùng quỹ lương `M22-F25`), khóa `Optimization_Envelope = 0% / 0 VND` (`Fail-Closed` `INV-14`) khi `O05 = DRAFT`, và kiểm tra đóng kỳ `M09.Finance_Periods (ledger_kind = 'COST_BUDGET')` qua `C17-P06`. |
| **2. Actor/scope** | Con người nội bộ (`PROJECT_MANAGER`, `CAMPAIGN_MANAGER`, `MEDIA_BUYER`, `ADOPS_SPECIALIST`, `ACCOUNT_MANAGER`, `CX_LEAD`, `FINANCE_ACCOUNTING`, `FINANCE_CONTROLLER`, `FINANCE_APPROVER`, `CFO_DIRECTOR`) và service principals nội bộ gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`RV15`). **BOPLA & Non-Disclosure (`INV-02`, `CEO-U17`, `DB04`):** Khi `caller_actor_type = 'PORTAL_CLIENT'` (`M14` Client Workspace / Portal), `C17-P01` cắt bỏ `100%` các dòng `AGENCY_SERVICE_ECONOMICS` & `AGENCY_ACQUISITION_COST`, chỉ trả về dòng `CLIENT_MEDIA_PASS_THROUGH` của đúng `buyer_account_id / buyer_contact_id` và ẩn hoàn toàn `cost_rate_snapshot_json`, `standard_cost_rate`, `projected_gross_margin_pct`, `contract_service_revenue_net`, `contingency_amount`, `uncommitted_etc_amount`; nhân sự nội bộ thiếu quyền `FINANCIAL_COST_READ` / `HR_COMPENSATION_COST_READ` không thấy đơn giá lương cá nhân trong `cost_rate_snapshot_json`; ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED`. |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`). (2) **Khóa `Fail-Closed` khi Chính sách `M23.Policy_Versions = DRAFT` (`INV-14`, `GM3-01/05`):** khi `O02/O04` (`GAP-M17-01`) ở `DRAFT`, chặn `100%` `funding_mode = 'AGENCY_POSTPAID_EXPOSED'` (`422 MEDIA_CREDIT_POLICY_DRAFT_FAIL_CLOSED`); khi `O05` (`GAP-M17-02`) ở `DRAFT`, khóa cứng **`Optimization_Envelope = 0% / 0 VND`** (chặn mọi lệnh `ADJUST_WITHIN_ENVELOPE > 0` bằng `422 ENVELOPE_LIMIT_EXCEEDED_REQUIRES_REVISION`); khi `GAP-M18-01 / GAP-M17-03` ở `DRAFT`, giữ `composite_health_score = null` (`scoring_policy_status = 'DRAFT_FAIL_CLOSED'`). (3) **Số học tài chính, `decimal_string` & Quantum Tiền tệ (`DB04`, `FA06`, `CMO-U18`):** mọi trường tiền truyền bằng `decimal_string` hữu hạn không âm (dùng `entry_direction = 'DEBIT \| CREDIT'` cho chiều hạch toán), chặn `NaN/±Infinity`, kiểm tra `currency_code` thuộc allowlist `ACTIVE`, **cưỡng chế nguyên đồng (`amount % 1 == 0`) khi `currency_code = 'VND'`** (`422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT`), và khớp `(currency_code, tax_basis)` với `Budgets` cha (`422 CURRENCY_OR_TAX_BASIS_MISMATCH`). (4) Mọi chứng từ (`evidence_asset_id`) bắt buộc đạt `M23.Asset_Versions.scan_status = 'CLEAN'` (`INV-11`, `SEC03`). (5) Khóa kỳ chung **`M09.Finance_Periods (ledger_kind = 'COST_BUDGET', status = 'OPEN')`** qua `C09-P08` (`AcquireOpenFinancePeriodFence`, `SELECT ... FOR KEY SHARE`) trước mọi lệnh ghi sổ `C17-P02 / C17-P03 / C17-P04`; nếu kỳ đã đóng trả **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`**. |
| **4. Input** | Typed JSON Commands/Queries (`C17-P01..P07`) mang đủ scope (`tenant_id`, `workspace_id`, `legal_entity_id`), cặp `(currency_code, tax_basis)`, số tiền dạng `decimal_string` hữu hạn (`DB04`, `FA06`), `idempotency_key`, `request_hash`, `expected_row_version`, `expected_permission_version` *(không bắt buộc cho system call nội bộ `C17-P06`)*, `correlation_id`. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, mọi trường tiền xuất dạng `decimal_string`, áp **BOPLA Masking** (`INV-02`) theo `bopla_projection_tier` (`FULL_FINANCIAL \| INTERNAL_MASKED_RATE \| PORTAL_CLIENT_PASS_THROUGH_ONLY`), trả rõ 5 lớp ngân sách (`approved`, `committed_outstanding`, `actual`, `uncommitted_etc`, `available_headroom`), `source_mode`, `relief_delta_amount`, `entry_direction`, hạn mức quỹ Media 5-tuple (`available_media_headroom_amount`, `non_refundable_exposure_amount`, `spend_sync_source_mode`, `active_kill_switch_task_id`) và vector sức khỏe 4 chiều (`NOT_APPLICABLE_PARTNER_NONE` khi `M21 = NONE` theo `INV-17`). |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN`, `403 SOD_MAKER_CHECKER_VIOLATION` (`Maker == Checker` ở chế độ `TEAM` theo `INV-22`), `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`INV-25`), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`INV-02` `Non-Disclosure`), `409 STALE_ROW_VERSION` (`INV-09`), `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`), **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`** (`GM3-04`, `M17-AC04`, `CMO-U17`), `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT` (`DB04`, `FA06`), `422 CURRENCY_OR_TAX_BASIS_MISMATCH` (`CMO-U18`), `422 CROSS_ECONOMIC_SCOPE_REALLOCATION_FORBIDDEN` (`DB04`), `422 BUDGET_LINE_HARD_CAP_EXCEEDED`, `422 BUDGET_FROZEN`, `422 UNRESOLVED_COST_COMMITMENTS_EXIST`, `422 ENVELOPE_LIMIT_EXCEEDED_REQUIRES_REVISION` (`O05`, `CX-U11`), `422 COMMERCIAL_ADDENDUM_REQUIRED_BEFORE_ACTIVATION` (`GM3-05`), `422 MEDIA_FUNDING_INSUFFICIENT_OR_RESTRICTED` (`M17-AC02`, `CR08`), `422 CLIENT_AD_ACCOUNT_UNVERIFIED` (`GM3-03`), `422 CREATIVE_ONLY_MEDIA_EXECUTION_FORBIDDEN`, `422 MEDIA_CREDIT_POLICY_DRAFT_FAIL_CLOSED` (`INV-14`, `O02/O04`), `422 EVIDENCE_ASSET_NOT_CLEAN` (`INV-11`), `422 CAPABILITY_DISABLED` (`RV20`), `422 CUTOVER_TRIANGLE_RECONCILIATION_MISMATCH`, `423 RESOURCE_LOCKED_BY_LEGAL_HOLD` (`ADR-004`, `ADR-007`). |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `DB03`, `FA02`, `GM3-04`): **`M09.Finance_Periods (SELECT ... FOR KEY SHARE qua C09-P08 AcquireOpenFinancePeriodFence với ledger_kind = 'COST_BUDGET')` $\rightarrow$ `Budgets (UUID ASC)` $\rightarrow$ `Budget_Revisions (UUID ASC)` $\rightarrow$ `Budget_Lines (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Cost_Commitments (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Media_Funding_Authorizations (SELECT ... FOR UPDATE, UUID ASC)`**. Khóa `FOR KEY SHARE` cho phép nhiều giao dịch `M17` ghi sổ song song trên `1` pháp nhân (`GM-08`) mà vẫn loại trừ tương hỗ tất định với `C09-P06 CLOSE_PERIOD (SELECT ... FOR UPDATE)`. `C17-P06` chỉ đọc cục bộ DB tức thời (`FA03`). **`INV-26` Worker Lease Fencing CAS:** Bất kỳ sweeper/worker nền nào của `M17` nhả DB lock giữa các pha xử lý (ví dụ `P1` đồng bộ spend/tắt Ads qua `M19`/`C19`) bắt buộc dùng `lease_token` fencing CAS 3 pha (claim lease $\rightarrow$ micro-commit `http_attempted_at` & `last_attempted_lease_token` $\rightarrow$ ghi kết quả cuối có điều kiện kèm Bảng Reaper 8 nhánh). |
| **8. Idempotency** | Mọi Write Port (`C17-P02..P05`, `C17-P07`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa): gửi lại cùng `idempotency_key` + cùng `request_hash` trả `200 OK` (`idempotent_replay = true`); cùng `idempotency_key` + khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`). Khóa nghiệp vụ tầng DB: `UNIQUE (tenant_id, workspace_id, legal_entity_id, idempotency_key)` lưu trọn đời trên các bảng sổ cái. **Payload chuẩn gọi `C16.CreateTaskByBusinessKey` cho Kill-Switch `INT16` (`GM3-05`, `AUD-W3-C10`):** truyền `source_module = "M17"`, `work_type = "INTERNAL"`, `idempotency_key = UUIDv5(NAMESPACE_M17_KILL_SWITCH, tenant_id || ':' || media_funding_auth_id || ':' || suspension_epoch)` (`uuid`), `source_business_key = "M17_KILL_SWITCH:" || media_funding_auth_id`, `episode_no = suspension_epoch`, `visibility_scope = "TEAM"`, `initial_lifecycle = "OPEN"`, `assignment_mode = "QUEUE_POOL"`, `queue_id = adops_emergency_queue_id`, `priority = "URGENT"`, `priority_reason = suspension_reason_code`, `review_required = true`, `reviewer_id = budget_owner_or_adops_lead_id`, `due_at` theo SLA policy `GAP-M17-01` (`30` phút mặc định), `completion_criteria` bắt buộc đính kèm chứng từ dừng Ads `CLEAN`, và `typed_links` chuẩn `C16` (`{target_module, target_resource_type, target_resource_id, target_workspace_id, relation_type}`) **chỉ liên kết `MEDIA_FUNDING_AUTHORIZATION` và `BUDGET` — tuyệt đối KHÔNG gắn link `CONTRACT` trần** chống lỗi `403 TASK_TARGET_CONTEXT_ACL_DENIED` với `ADOPS_SPECIALIST`. |
| **9. Transaction** | Mọi lệnh đột biến ghi đồng thời bản ghi `Nhóm A` + dòng sổ cái bất biến `Nhóm C` (tại `SL05` gồm `Cost_Actual_Entries`, `Media_Funding_Ledger_Entries` cùng `M23.Audit_Logs` theo `GM3-07`) + sự kiện miền vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Tại `C17-P03`, giải tỏa `Cost_Commitments.outstanding_committed_amount`, giảm `Budget_Lines.committed_outstanding_amount`, cập nhật `Budget_Lines.actual_amount` theo `entry_direction` và chèn `Cost_Actual_Entries` diễn ra nguyên tử (`M17-AC01`). |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed Conditional`). Trường giao diện với `M07`, `M08`, `M09`, `M10` (`Reviewed (Conditional)`), `M14/M16/M20/M23/M24` (`Reviewed`) cùng `M15` (`C15`), `M11` (`C11`), `M12` (`C12` qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`) ở `Wave 4`, **`M04` (`C04` — `Draft — Surface Frozen` 2-Way Synced Wave 5 qua `CR-20261123-M04-JOURNEY-ALIGNMENT`)**, **`M18` (`C18` — `Draft — Surface Frozen` 2-Way Synced Wave 5 qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`)**, và **`M21` (`C21` — `Draft_Complete` 2-Way Synced Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT`)** đã bắt tay đồng bộ 2 chiều (`2-Way Synced`, `[PENDING-BACKSYNC] = 0`). Mở rộng về sau theo nguyên tắc additive-only qua `OpenSpec CR-*`. |
| **11. Audit/privacy** | `4` bảng `Nhóm C Append-Only` (`Cost_Actual_Entries`, `Budget_Adjustments`, `Media_Funding_Ledger_Entries`, `Budget_Lifecycle_Events`) áp bộ lọc **`Redact-Before-Insert` PII Scrubber** nghiêm ngặt (`ADR-004`, loại bỏ email/SĐT/CMND-CCCD/số tài khoản/tên cá nhân thô trên `sanitized_note`, `sanitized_justification`, `event_payload_json` trước khi `INSERT`) và bị tước quyền `UPDATE/DELETE` cho mọi role kể cả `privacy_erasure_system_role`. Bảng `Budget_Revisions` (`Nhóm A Content-Immutable`) áp **`INV-27`**: khi nhận `M20.SubjectErasureExecuted`, nếu `cardinality(active_legal_hold_ids) > 0` hoặc đang trong thời hạn lưu trữ kế toán `CONTRACT_ACCOUNTING` thì xếp `deletion_ledger_id` vào `pending_erasure_ledger_ids[]`; khi hết ràng buộc, `privacy_erasure_system_role` chạy `Lane 3 SELECT ... FOR UPDATE` kiểm tra idempotency theo `redacted_deletion_ledger_ids uuid[]` (hỗ trợ xóa lặp nhiều chủ thể độc lập theo từng `deletion_ledger_id`), scrub `notes_redacted = '[REDACTED-PII]'`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at`, giữ nguyên `content_sha256` gốc và tính lại `redacted_content_sha256`, **bảo toàn `100%` số tiền và lịch sử phê duyệt**. Khi nhận `M20.LegalHoldChanged`, `M17` cascade `active_legal_hold_ids[]` xuống cả `6` bảng `Nhóm A` (gồm cả `Health_Evaluations`). |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `12` ca (`C17-T01..C17-T12`, tách rõ nhánh `200 OK Replay` `C17-T11` và `409 Conflict` `C17-T12` theo `INV-28`) tại Mục `4` toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C17-P01` .. `C17-P07`)

### 2.1. `C17-P01` — `QueryAuthorizedBudgetAndFundingContext` (`Query RO — BOPLA Filtered`)

- **Mục đích:** Truy vấn chỉ đọc trạng thái ngân sách 5 lớp (`Approved`, `Committed Outstanding`, `Actual`, `Uncommitted ETC / Forecast EAC`, `Available Variance`), `source_mode`, trạng thái cấp phép quỹ Media 5-tuple và tóm tắt vector sức khỏe 4 chiều phục vụ `M08`, `M15`, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)** và `PORTAL_CLIENT`, áp dụng lọc **BOPLA Server DTO Masking** (`INV-02`, `CEO-U17`) và xuất mọi số tiền dạng `decimal_string` (`DB04`, `FA06`).

**Input Payload Schema (Compact Field-Map):**
```json
{
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "budget_id": "uuid?",
  "contract_id": "uuid?",
  "order_id": "uuid?",
  "order_line_id": "uuid?",
  "project_id": "uuid?",
  "campaign_id": "uuid?",
  "economic_scope_filter": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH | CLIENT_BUSINESS_OUTCOME?",
  "caller_principal_id": "uuid",
  "caller_actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | SYSTEM_SERVICE",
  "expected_permission_version": "integer",
  "correlation_id": "uuid",
  "include_lines": "boolean",
  "include_media_funding": "boolean",
  "include_health_vector": "boolean"
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "budget_id": "uuid",
  "legal_entity_id": "uuid",
  "budget_code": "string",
  "economic_scope": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH | CLIENT_BUSINESS_OUTCOME",
  "source_mode": "LIVE | CUTOVER_INFLIGHT",
  "currency_code": "char(3)",
  "tax_basis": "NET_EXCL_TAX | GROSS_INCL_TAX",
  "active_revision_id": "uuid",
  "active_revision_number": "integer",
  "status": "DRAFT | CUTOVER_INFLIGHT | PENDING_APPROVAL | ACTIVE | FROZEN | CLOSED | ARCHIVED",
  "total_approved_amount": "decimal_string",
  "total_committed_outstanding_amount": "decimal_string",
  "total_actual_amount": "decimal_string",
  "total_uncommitted_etc_amount": "decimal_string?",
  "total_forecast_eac_amount": "decimal_string?",
  "total_available_headroom_amount": "decimal_string",
  "contingency_amount": "decimal_string?",
  "projected_gross_margin_pct": "decimal_string?",
  "has_unknown_cost_basis": "boolean",
  "bopla_projection_tier": "FULL_FINANCIAL | INTERNAL_MASKED_RATE | PORTAL_CLIENT_PASS_THROUGH_ONLY",
  "lines": [
    {
      "budget_line_id": "uuid",
      "order_line_id": "uuid?",
      "line_code": "string",
      "cost_category": "LABOR_TIME | PRODUCTION | FREELANCER_VENDOR | MEDIA_SPEND | TOOL_LICENSE | OTHER_DIRECT | SUNKEN_CANCELLATION_FEE",
      "approved_amount": "decimal_string",
      "committed_outstanding_amount": "decimal_string",
      "actual_amount": "decimal_string",
      "available_headroom_amount": "decimal_string"
    }
  ],
  "media_funding_summary": {
    "media_funding_auth_id": "uuid?",
    "funding_mode": "NOT_APPLICABLE | AGENCY_PREPAID | CLIENT_DIRECT_PAY | AGENCY_POSTPAID_EXPOSED?",
    "status": "PENDING_PREFUND | FUNDED_ACTIVE | WARNING_LOW_HEADROOM | SUSPENDED | SETTLED | CANCELLED | NOT_APPLICABLE?",
    "spend_sync_source_mode": "MANUAL_DAILY_P0 | API_SYNC_P1?",
    "prefunded_cash_allocated_amount": "decimal_string?",
    "active_refund_hold_amount": "decimal_string?",
    "actual_media_spend_amount": "decimal_string?",
    "non_refundable_exposure_amount": "decimal_string?",
    "available_media_headroom_amount": "decimal_string?"
  },
  "health_vector_summary": {
    "overall_health_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE?",
    "outcome_performance_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE | NOT_APPLICABLE_PARTNER_NONE?",
    "upsell_eligible": "boolean?",
    "composite_health_score": "decimal_string?"
  },
  "row_version": "integer"
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "budget_id": "17000000-0000-4000-8000-000000000101",
  "legal_entity_id": "14000000-0000-4000-8000-000000000001",
  "budget_code": "BDG-2026-C089-MEDIA",
  "economic_scope": "CLIENT_MEDIA_PASS_THROUGH",
  "source_mode": "LIVE",
  "currency_code": "VND",
  "tax_basis": "NET_EXCL_TAX",
  "active_revision_id": "17000000-0000-4000-8000-000000000201",
  "active_revision_number": 1,
  "status": "ACTIVE",
  "total_approved_amount": "200000000",
  "total_committed_outstanding_amount": "20000000",
  "total_actual_amount": "80000000",
  "total_uncommitted_etc_amount": null,
  "total_forecast_eac_amount": null,
  "total_available_headroom_amount": "100000000",
  "contingency_amount": null,
  "projected_gross_margin_pct": null,
  "has_unknown_cost_basis": false,
  "bopla_projection_tier": "PORTAL_CLIENT_PASS_THROUGH_ONLY",
  "lines": [
    {
      "budget_line_id": "17000000-0000-4000-8000-000000000301",
      "order_line_id": "08000000-0000-4000-8000-000000000801",
      "line_code": "META-ADS-Q4",
      "cost_category": "MEDIA_SPEND",
      "approved_amount": "200000000",
      "committed_outstanding_amount": "20000000",
      "actual_amount": "80000000",
      "available_headroom_amount": "100000000"
    }
  ],
  "media_funding_summary": {
    "media_funding_auth_id": "17000000-0000-4000-8000-000000000501",
    "funding_mode": "AGENCY_PREPAID",
    "status": "FUNDED_ACTIVE",
    "spend_sync_source_mode": "MANUAL_DAILY_P0",
    "prefunded_cash_allocated_amount": "150000000",
    "active_refund_hold_amount": "0",
    "actual_media_spend_amount": "80000000",
    "non_refundable_exposure_amount": "100000000",
    "available_media_headroom_amount": "50000000"
  },
  "health_vector_summary": {
    "overall_health_status": "HEALTHY",
    "outcome_performance_status": "NOT_APPLICABLE_PARTNER_NONE",
    "upsell_eligible": true,
    "composite_health_score": null
  },
  "row_version": 3
}
```

---

### 2.2. `C17-P02` — `ReserveOrReleaseCostCommitment` (`Command RW — Budget Lifecycle, Cutover, Cost Commitments, Tier-1 Envelope & Revision N+1`)

- **Mục đích:** Quản trị trọn vẹn vòng đời hồ sơ ngân sách (`CREATE_BUDGET` hỗ trợ **`Auto-Activate Budgets v1` `1`-click** khi khớp `100%` `M08.Order_Lines` & `contingency_amount = "0"` theo `GM3-07`, `FREEZE_OR_CLOSE_BUDGET`, `CUTOVER_DRY_RUN_OR_COMMIT` gắn `source_mode = 'CUTOVER_INFLIGHT'` & kiểm tra tam giác `M08 <-> M09 <-> M17` theo `GM3-05`), đặt giữ chỗ cam kết chi phí (`RESERVE`), tăng/giảm/hủy cam kết (`RELEASE_OR_CANCEL`) giải phóng đúng `unfulfilled_releasable_amount = max(0, initial_committed_amount - relieved_amount - non_cancellable_incurred_amount)` rồi đưa `outstanding_committed_amount = "0"` (`CEO-U22`), tái phân bổ Tầng 1 trong `Optimization_Envelope` (`ADJUST_WITHIN_ENVELOPE` — khóa cứng `0% / 0 VND` `Fail-Closed` khi `O05 = DRAFT`) và lập/duyệt `Budget_Revisions (N+1)` Tầng 2 (`CREATE_OR_APPROVE_REVISION` — cưỡng chế `Maker != Checker` khi `TEAM`, gắn `self_approved_in_pilot_mode = true` khi `SOLO_PILOT` theo `INV-22`, và giữ `pending_commercial_addendum = true` chờ `M08 Addendum ACTIVE` khi CR có thu phí khách hàng theo `GM3-05`).

**Input Payload Schema (Compact Field-Map):**
```json
{
  "idempotency_key": "string(128)",
  "request_hash": "char(64)",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "budget_id": "uuid?",
  "expected_row_version": "integer?",
  "expected_permission_version": "integer",
  "correlation_id": "uuid",
  "operation": "CREATE_BUDGET | FREEZE_OR_CLOSE_BUDGET | CUTOVER_DRY_RUN_OR_COMMIT | RESERVE | INCREASE_COMMITMENT | DECREASE_COMMITMENT | RELEASE_OR_CANCEL | ADJUST_WITHIN_ENVELOPE | CREATE_OR_APPROVE_REVISION",
  "actor_principal_id": "uuid",
  "currency_code": "char(3)",
  "tax_basis": "NET_EXCL_TAX | GROSS_INCL_TAX",
  "budget_lifecycle_payload": {
    "budget_code": "string(64)?",
    "budget_name": "string(255)?",
    "economic_scope": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH | CLIENT_BUSINESS_OUTCOME?",
    "context_type": "CONTRACT_ORDER | PROJECT | INTERNAL_CAMPAIGN?",
    "contract_id": "uuid?",
    "order_id": "uuid?",
    "project_id": "uuid?",
    "campaign_id": "uuid?",
    "owner_principal_id": "uuid?",
    "total_approved_amount": "decimal_string?",
    "contingency_amount": "decimal_string?",
    "contract_service_revenue_net": "decimal_string?",
    "auto_activate_if_order_matched": "boolean?",
    "target_status": "FROZEN | ACTIVE | CLOSED | ARCHIVED?",
    "cutover_phase": "CUTOVER_DRY_RUN | CUTOVER_COMMIT?",
    "cutover_batch_id": "string(64)?",
    "source_mode": "LIVE | CUTOVER_INFLIGHT?",
    "suppress_automation_on_cutover": "boolean?",
    "cutover_triangle_totals": {
      "expected_m08_order_net_total": "decimal_string?",
      "expected_m09_prefund_allocated": "decimal_string?",
      "expected_m09_refund_hold": "decimal_string?",
      "opening_committed_outstanding": "decimal_string?",
      "opening_actual_spent": "decimal_string?"
    },
    "initial_lines": [
      {
        "line_code": "string",
        "line_name": "string",
        "order_line_id": "uuid?",
        "cost_category": "LABOR_TIME | PRODUCTION | FREELANCER_VENDOR | MEDIA_SPEND | TOOL_LICENSE | OTHER_DIRECT",
        "approved_amount": "decimal_string"
      }
    ]
  },
  "commitment_payload": {
    "commitment_id": "uuid?",
    "budget_line_id": "uuid",
    "commitment_code": "string?",
    "source_ref_type": "M16_VENDOR_PO | M16_KOL_STUDIO_BOOKING | M16_TASK_LABOR_RESERVE | MANUAL_PO",
    "source_ref_id": "uuid",
    "vendor_or_payee_principal_or_entity_id": "uuid?",
    "external_vendor_code_ref": "string(128)?",
    "requested_amount": "decimal_string",
    "non_cancellable_incurred_amount": "decimal_string"
  },
  "adjustment_or_revision_payload": {
    "reason_code": "string?",
    "source_change_request_id": "uuid?",
    "pending_commercial_addendum": "boolean?",
    "m08_addendum_contract_id": "uuid?",
    "self_approved_in_pilot_mode": "boolean?",
    "approval_decision_token": "string?",
    "line_deltas": [
      {
        "budget_line_id": "uuid",
        "delta_amount": "decimal_string"
      }
    ]
  }
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "budget_id": "uuid",
  "operation": "string",
  "budget_status": "DRAFT | CUTOVER_INFLIGHT | PENDING_APPROVAL | ACTIVE | FROZEN | CLOSED | ARCHIVED",
  "source_mode": "LIVE | CUTOVER_INFLIGHT",
  "auto_activated_from_order_match": "boolean?",
  "cutover_triangle_matched": "boolean?",
  "commitment_id": "uuid?",
  "commitment_status": "RESERVED | PARTIALLY_RELIEVED | FULLY_RELIEVED | RELEASED | CANCELLED?",
  "outstanding_committed_amount": "decimal_string?",
  "unfulfilled_releasable_amount": "decimal_string?",
  "sunken_actual_entry_id": "uuid?",
  "budget_adjustment_id": "uuid?",
  "budget_revision_id": "uuid?",
  "pending_commercial_addendum": "boolean?",
  "resulting_line_available_headroom": "decimal_string?",
  "idempotent_replay": "boolean",
  "new_row_version": "integer"
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "budget_id": "17000000-0000-4000-8000-000000000102",
  "operation": "RELEASE_OR_CANCEL",
  "budget_status": "ACTIVE",
  "source_mode": "LIVE",
  "auto_activated_from_order_match": false,
  "cutover_triangle_matched": null,
  "commitment_id": "17000000-0000-4000-8000-000000000401",
  "commitment_status": "CANCELLED",
  "outstanding_committed_amount": "0",
  "unfulfilled_releasable_amount": "45000000",
  "sunken_actual_entry_id": "17000000-0000-4000-8000-000000000601",
  "budget_adjustment_id": null,
  "budget_revision_id": null,
  "pending_commercial_addendum": false,
  "resulting_line_available_headroom": "95000000",
  "idempotent_replay": false,
  "new_row_version": 5
}
```

---

### 2.3. `C17-P03` — `RecordActualCostAndReconcileCommitment` (`Command RW — Actual Cost Ledger, Atomic Commitment Relief, Cost Rate Snapshot & True-Up`)

- **Mục đích:** Ghi nhận bút toán chi phí thực tế vào `Cost_Actual_Entries` (`Nhóm C Append-Only`, có `entry_direction = 'DEBIT | CREDIT'` giữ `actual_amount >= 0` cho `TRUE_UP_DELTA` giảm / `REVERSAL`) dưới khóa kỳ mở **`C09-P08 AcquireOpenFinancePeriodFence (SELECT ... FOR KEY SHARE, ledger_kind = 'COST_BUDGET')`** (trả `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT` nếu kỳ đã đóng), thực thi giải tỏa cam kết nguyên tử (`relief_delta = LEAST(actual_amount, outstanding_committed_amount)`, `M17-AC01`), quy đổi `C14-P07` (`M14.GetCapacityCostSnapshots`) khi `rate_unit = 'DAILY'` chia cho số giờ công chuẩn/ngày (`8.0h` mặc định từ `M23.System_Calendars`, chống phình `800%`; `LABOR_TIME` tắt `P1 OFF` ở `SL05`, không phụ thuộc cứng vào `M16.Time_Entries`) và phát sự kiện `M17.ActualCostRecordedOrReversed` đủ khóa nối sang `M10` (`RV18`).

**Input Payload Schema (Compact Field-Map):**
```json
{
  "idempotency_key": "string(128)",
  "request_hash": "char(64)",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "expected_permission_version": "integer",
  "correlation_id": "uuid",
  "budget_id": "uuid",
  "budget_line_id": "uuid",
  "order_line_id": "uuid?",
  "commitment_id": "uuid?",
  "finance_period_id": "uuid",
  "accounting_date": "date",
  "work_date": "date?",
  "entry_type": "STANDARD_ACTUAL | ESTIMATED_ACCRUAL | FINAL_SETTLEMENT | TRUE_UP_DELTA | REVERSAL | RATE_RESOLUTION_SUPPLEMENT",
  "entry_direction": "DEBIT | CREDIT",
  "cost_category": "LABOR_TIME | PRODUCTION | FREELANCER_VENDOR | MEDIA_SPEND | TOOL_LICENSE | OTHER_DIRECT | SUNKEN_CANCELLATION_FEE",
  "source_ref_type": "M16_EFFORT_ALLOCATION_P1 | M16_VENDOR_ACCEPTANCE | AD_PLATFORM_SPEND_BATCH | FINANCE_JOURNAL",
  "source_ref_id": "uuid",
  "worker_principal_id": "uuid?",
  "quantity_hours": "decimal_string?",
  "currency_code": "char(3)",
  "tax_basis": "NET_EXCL_TAX | GROSS_INCL_TAX",
  "fx_rate_snapshot": "decimal_string",
  "explicit_actual_amount": "decimal_string?",
  "is_final_settlement": "boolean",
  "reference_closed_period_id": "uuid?",
  "reference_original_entry_id": "uuid?",
  "evidence_asset_id": "uuid?",
  "sanitized_note": "string(500)?",
  "actor_principal_id": "uuid"
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "cost_actual_entry_id": "uuid",
  "budget_id": "uuid",
  "budget_line_id": "uuid",
  "order_line_id": "uuid?",
  "commitment_id": "uuid?",
  "finance_period_id": "uuid",
  "entry_direction": "DEBIT | CREDIT",
  "cost_basis_status": "SNAPSHOT_LOCKED | INVOICE_VERIFIED | ESTIMATED | UNKNOWN",
  "recorded_actual_amount": "decimal_string?",
  "relief_delta_amount": "decimal_string",
  "savings_released_amount": "decimal_string",
  "remaining_commitment_outstanding": "decimal_string?",
  "resulting_line_actual_amount": "decimal_string",
  "resulting_line_committed_outstanding": "decimal_string",
  "resulting_line_available_headroom": "decimal_string",
  "idempotent_replay": "boolean"
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "cost_actual_entry_id": "17000000-0000-4000-8000-000000000602",
  "budget_id": "17000000-0000-4000-8000-000000000102",
  "budget_line_id": "17000000-0000-4000-8000-000000000302",
  "order_line_id": "08000000-0000-4000-8000-000000000802",
  "commitment_id": "17000000-0000-4000-8000-000000000402",
  "finance_period_id": "09000000-0000-4000-8000-000000002026",
  "entry_direction": "DEBIT",
  "cost_basis_status": "INVOICE_VERIFIED",
  "recorded_actual_amount": "30000000",
  "relief_delta_amount": "30000000",
  "savings_released_amount": "0",
  "remaining_commitment_outstanding": "10000000",
  "resulting_line_actual_amount": "30000000",
  "resulting_line_committed_outstanding": "10000000",
  "resulting_line_available_headroom": "60000000",
  "idempotent_replay": false
}
```

---

### 2.4. `C17-P04` — `EvaluateOrAuthorizeMediaFunding` (`Command/Query Gate — Single SSoT 5-Tuple Media Funding & Stop-Spend Kill-Switch`)

- **Mục đích:** Từ `SL05`, giữ SSoT duy nhất cấp `order_line_id` 5-tuple `(legal_entity_id, buyer_account_id/buyer_contact_id, contract_id, order_id, order_line_id = MEDIA_PASS_THROUGH, currency_code)` (`INV-01`, `INV-03`, `INV-13`, `M17-AC02`, `CR08` — chỉ được seed từ `M08.OrderScheduleCommitted`), đọc đúng `delivery_auth_status`, `m16_effective_start_mode` và bắt buộc kiểm `client_ad_account_verified_ref IS NOT NULL` khi mở `CLIENT_DIRECT_PAY` (`GM3-03`), khóa `Fail-Closed` với `AGENCY_POSTPAID_EXPOSED` khi `O02/O04 = DRAFT` (`INV-14`), áp **Single Ledger Source** từ `M09` chống đếm trùng/trừ kép `200%`, tách `spend_freshness_ttl_minutes` theo `spend_sync_source_mode` (`MANUAL_DAILY_P0 = 1440..2880` phút vs `API_SYNC_P1 = 240` phút: khi `STALE` đơn thuần chỉ báo `WARNING_STALE_DATA`), và chỉ chuyển **`SUSPENDED` + tạo Task Kill-Switch `C16.CreateTaskByBusinessKey`** (không gắn link `CONTRACT` trần) khi **(a)** `available_media_headroom_amount <= 0`, **(b)** có Refund Hold làm âm/hết hạn mức hoặc Contract Stop (`CEO-U05`), hoặc **(c)** `STALE` **KÈM** `headroom < 15%` (`GM3-05`). Khi caller gọi `EVALUATE_GATE` cho gói dịch vụ không có Paid Media (`funding_mode = 'NOT_APPLICABLE'`, `[PROPOSED]` `DEC-20261123-WAVE4-GRILL-ME` `GM4-02/GM4-05`), cổng trả phản hồi no-op an toàn (`media_funding_auth_id = null`, `funding_mode = 'NOT_APPLICABLE'`, `status = 'NOT_APPLICABLE'`, `media_execution_allowed = false`, các trường tiền `= "0"`, `0` ghi vào bảng vật lý `Media_Funding_Authorizations` vốn chỉ lưu khóa 5-tuple của `MEDIA_PASS_THROUGH`).

**Input Payload Schema (Compact Field-Map):**
```json
{
  "idempotency_key": "string(128)",
  "request_hash": "char(64)",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "expected_permission_version": "integer",
  "correlation_id": "uuid",
  "operation": "EVALUATE_GATE | SYNC_M09_ALLOCATION_OR_REFUND | RECORD_MEDIA_SPEND_SYNC | TRIGGER_MANUAL_SUSPEND | REACTIVATE_AFTER_TOPUP",
  "legal_entity_id": "uuid",
  "buyer_account_id": "uuid?",
  "buyer_contact_id": "uuid?",
  "contract_id": "uuid",
  "order_id": "uuid",
  "order_line_id": "uuid",
  "currency_code": "char(3)",
  "funding_mode": "NOT_APPLICABLE | AGENCY_PREPAID | CLIENT_DIRECT_PAY | AGENCY_POSTPAID_EXPOSED",
  "delivery_auth_status": "LOCKED | CREATIVE_ONLY | FULL | REVOKED",
  "m16_effective_start_mode": "PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL?",
  "client_ad_account_verified_ref": "string(128)?",
  "spend_sync_source_mode": "MANUAL_DAILY_P0 | API_SYNC_P1?",
  "m09_ledger_event_kind": "ALLOCATION_COMMITTED | ALLOCATION_REVERSED | REFUND_HOLD_PLACED | REFUND_HOLD_RELEASED?",
  "delta_allocated_cash_amount": "decimal_string?",
  "delta_refund_hold_amount": "decimal_string?",
  "delta_media_spend_amount": "decimal_string?",
  "delta_irrevocable_commit_amount": "decimal_string?",
  "spend_synced_at": "timestamptz?",
  "kill_switch_evidence_asset_id": "uuid?",
  "approval_decision_token": "string?",
  "actor_principal_id": "uuid"
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "media_funding_auth_id": "uuid?",
  "funding_mode": "NOT_APPLICABLE | AGENCY_PREPAID | CLIENT_DIRECT_PAY | AGENCY_POSTPAID_EXPOSED",
  "status": "PENDING_PREFUND | FUNDED_ACTIVE | WARNING_LOW_HEADROOM | SUSPENDED | SETTLED | CANCELLED | NOT_APPLICABLE",
  "media_execution_allowed": "boolean",
  "spend_sync_source_mode": "MANUAL_DAILY_P0 | API_SYNC_P1?",
  "prefunded_cash_allocated_amount": "decimal_string",
  "active_refund_hold_amount": "decimal_string",
  "approved_credit_exposure_cap_amount": "decimal_string",
  "actual_media_spend_amount": "decimal_string",
  "irrevocable_committed_media_amount": "decimal_string",
  "non_refundable_exposure_amount": "decimal_string",
  "available_media_headroom_amount": "decimal_string",
  "spend_data_freshness_status": "FRESH | STALE | NEVER_SYNCED",
  "warning_code": "WARNING_STALE_DATA | WARNING_LOW_HEADROOM?",
  "active_kill_switch_task_id": "uuid?",
  "suspension_reason_code": "string?",
  "idempotent_replay": "boolean"
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "media_funding_auth_id": "17000000-0000-4000-8000-000000000501",
  "funding_mode": "AGENCY_PREPAID",
  "status": "SUSPENDED",
  "media_execution_allowed": false,
  "spend_sync_source_mode": "MANUAL_DAILY_P0",
  "prefunded_cash_allocated_amount": "100000000",
  "active_refund_hold_amount": "40000000",
  "approved_credit_exposure_cap_amount": "0",
  "actual_media_spend_amount": "60000000",
  "irrevocable_committed_media_amount": "15000000",
  "non_refundable_exposure_amount": "75000000",
  "available_media_headroom_amount": "-15000000",
  "spend_data_freshness_status": "FRESH",
  "warning_code": null,
  "active_kill_switch_task_id": "16000000-0000-4000-8000-000000009901",
  "suspension_reason_code": "M09_REFUND_HOLD_HEADROOM_DEPLETED",
  "idempotent_replay": false
}
```

---

### 2.5. `C17-P05` — `EvaluateCampaignProjectHealthVector` (`Command/Query — 4D Health Vector, INV-17 Partner NONE & Anti-False-Green`)

- **Mục đích:** Tính toán hoặc truy vấn trạng thái **Vector Sức khỏe Vận hành 4 Chiều Độc lập** (`FINANCIAL_PACING_MARGIN` từ `M17`, `DELIVERY_PROGRESS` từ `M16`, `RELATIONSHIP_CX` từ `M11` `[C11]` & `M12` `[C12]` [`C12-P04` / `M12.*`: đẩy `cx_sentiment_tier` (`UNKNOWN` khi quá hạn `freshness_ttl` `[OPEN-GAP: GAP-M12-03]`), `has_executive_detractor` & `deduped_root_incidents_count` `RV19`], `OUTCOME_PERFORMANCE` từ `M15`/`M21`) kèm `explainability_reasons`, chống báo xanh giả (`M17-AC03`, `CMO-U25`), chiều hướng chỉ số `metric_polarity` (`RV19`), cờ `upsell_eligible` (`CX-U24`), và **công nhận `partner_sharing_mode = 'NONE'` (`M21 = NONE` theo `INV-17`) là chế độ vận hành hợp lệ** (`outcome_performance_status = 'NOT_APPLICABLE_PARTNER_NONE'`, không tính vào `stale_dimensions_array`, không hạ `DEGRADED_STALE` và không tự khóa `upsell_eligible = false`). *(Lưu ý `GM3-07`: bảng `Health_Evaluations` hoãn lưu trữ sang `SL06 / Wave 4+` qua `ENABLE_M17_4D_HEALTH_PERSISTENCE_SL06 = OFF`; ở `SL05` chỉ đọc Burn/Pacing + Headroom thô qua `C17-P01`)*.

**Input Payload Schema (Compact Field-Map):**
```json
{
  "idempotency_key": "string(128)?",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "expected_permission_version": "integer",
  "correlation_id": "uuid",
  "budget_id": "uuid",
  "evaluation_mode": "READ_LATEST | RECOMPUTE_AND_PERSIST",
  "signal_overrides": {
    "delivery_completion_ratio": "decimal_string?",
    "blocked_critical_tasks_count": "integer?",
    "delivery_synced_at": "timestamptz?",
    "open_p0_p1_tickets_count": "integer?",
    "deduped_root_incidents_count": "integer?",
    "incident_group_key": "string?",
    "cx_sentiment_tier": "POSITIVE | NEUTRAL | NEGATIVE | UNKNOWN?",
    "cx_synced_at": "timestamptz?",
    "partner_sharing_mode": "NONE | SUMMARY_FILE | API_READ?",
    "primary_kpi_code": "string?",
    "metric_polarity": "HIGHER_IS_BETTER | LOWER_IS_BETTER?",
    "target_metric_value": "decimal_string?",
    "actual_metric_value": "decimal_string?",
    "observed_coverage_ratio": "decimal_string?",
    "outcome_synced_at": "timestamptz?"
  }
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "health_evaluation_id": "uuid",
  "budget_id": "uuid",
  "evaluated_at": "timestamptz",
  "financial_pacing_margin_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE",
  "delivery_progress_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE",
  "relationship_cx_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE",
  "outcome_performance_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE | NOT_APPLICABLE_PARTNER_NONE",
  "overall_health_status": "HEALTHY | AT_RISK | CRITICAL | UNKNOWN | DEGRADED_STALE",
  "composite_health_score": "decimal_string?",
  "scoring_policy_status": "DRAFT_FAIL_CLOSED | ACTIVE_WEIGHTED",
  "observed_coverage_ratio": "decimal_string",
  "stale_dimensions_array": ["string"],
  "upsell_eligible": "boolean",
  "incident_group_key": "string?",
  "explainability_reasons": [
    {
      "dimension": "FINANCIAL_PACING_MARGIN | DELIVERY_PROGRESS | RELATIONSHIP_CX | OUTCOME_PERFORMANCE",
      "reason_code": "string",
      "metric_polarity": "HIGHER_IS_BETTER | LOWER_IS_BETTER | N_A",
      "observed_value": "string",
      "threshold_value": "string",
      "recommended_action": "string"
    }
  ]
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "health_evaluation_id": "17000000-0000-4000-8000-000000000701",
  "budget_id": "17000000-0000-4000-8000-000000000101",
  "evaluated_at": "2026-11-22T07:30:00Z",
  "financial_pacing_margin_status": "HEALTHY",
  "delivery_progress_status": "HEALTHY",
  "relationship_cx_status": "HEALTHY",
  "outcome_performance_status": "CRITICAL",
  "overall_health_status": "CRITICAL",
  "composite_health_score": null,
  "scoring_policy_status": "DRAFT_FAIL_CLOSED",
  "observed_coverage_ratio": "0.9500",
  "stale_dimensions_array": [],
  "upsell_eligible": false,
  "incident_group_key": "INC-M17-BDG101-OUTCOME-CRITICAL-REV1",
  "explainability_reasons": [
    {
      "dimension": "OUTCOME_PERFORMANCE",
      "reason_code": "ADVERSE_LOWER_IS_BETTER_KPI_BREACH",
      "metric_polarity": "LOWER_IS_BETTER",
      "observed_value": "150000",
      "threshold_value": "100000",
      "recommended_action": "Review M15 campaign CPL overrun (+50% above target) and propose Budget Revision if O05 is DRAFT"
    }
  ]
}
```

---

### 2.6. `C17-P06` — `QueryBudgetPeriodCloseReadiness` (`Query RO — Pre-Close COST_BUDGET Period Verification for M09-F07`)

- **Mục đích:** Được **`M09-F07`** (`C09-P06 CLOSE_PERIOD` khi đóng sổ kỳ **`ledger_kind = 'COST_BUDGET'`**) gọi đồng bộ nội bộ từ DB cục bộ trước khi khóa kỳ ngân sách/chi phí (`GM3-04`, `FA02`, `FA03`, `CMO-U17`). Không đòi hỏi `expected_permission_version` cho system call nội bộ và **hoàn toàn độc lập** với việc đóng sổ `AR_RECEIPTS` hoặc `COMMISSION` (hóa đơn Ads về trễ không chặn Kế toán chốt sổ thu tiền hay hoa hồng).

**Input Payload Schema (Compact Field-Map):**
```json
{
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "correlation_id": "uuid",
  "finance_period_id": "uuid",
  "ledger_kind": "COST_BUDGET",
  "period_start": "date",
  "period_end": "date",
  "close_watermark": "string(128) | null"
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "legal_entity_id": "uuid",
  "finance_period_id": "uuid",
  "ledger_kind": "COST_BUDGET",
  "ready_to_close": "boolean",
  "pending_m09_watermark_count": "integer",
  "unknown_cost_basis_entries_count": "integer",
  "pending_media_spend_reconciliation_count": "integer",
  "inflight_cutover_budgets_count": "integer",
  "blocking_reasons": ["string"]
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "legal_entity_id": "14000000-0000-4000-8000-000000000001",
  "finance_period_id": "09000000-0000-4000-8000-000000002026",
  "ledger_kind": "COST_BUDGET",
  "ready_to_close": true,
  "pending_m09_watermark_count": 0,
  "unknown_cost_basis_entries_count": 0,
  "pending_media_spend_reconciliation_count": 0,
  "inflight_cutover_budgets_count": 0,
  "blocking_reasons": []
}
```

---

### 2.7. `C17-P07` — `ListOpenBudgetsForPrincipal` & `TransferBudgetOwnership` (`Query/Command — Offboarding Handover for M14-F06`)

- **Mục đích:** Hỗ trợ quy trình bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER`) của `M14-F06` (`case_type = 'OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE'`) cho các hồ sơ `Budgets` đang mở do nhân sự nghỉ việc/điều chuyển làm `owner_principal_id` (rollup vào bucket `TASK` với `source_subtype = 'BUDGET_AND_HEALTH_OWNER'` chuẩn không tiền tố theo `AUD-W3-M03`; không áp lên `Media_Funding_Authorizations` vốn quản lý theo khóa 5-tuple hợp đồng).

**Input Payload Schema (Compact Field-Map):**
```json
{
  "idempotency_key": "string(128)?",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "expected_permission_version": "integer",
  "correlation_id": "uuid",
  "operation": "LIST_OPEN_BUDGETS | TRANSFER_OWNERSHIP",
  "legal_entity_id": "uuid",
  "offboarding_case_id": "uuid?",
  "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE?",
  "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER?",
  "from_principal_id": "uuid",
  "to_principal_id": "uuid?",
  "budget_ids": ["uuid"],
  "expected_row_version_map": {
    "budget_id_uuid": "integer"
  },
  "handover_reason": "string?"
}
```

**Output Payload Schema (Compact Field-Map):**
```json
{
  "legal_entity_id": "uuid",
  "from_principal_id": "uuid",
  "to_principal_id": "uuid?",
  "rollup_resource_category": "TASK",
  "source_subtype": "BUDGET_AND_HEALTH_OWNER",
  "open_budgets_count": "integer",
  "transferred_budgets_count": "integer",
  "preserved_historical_revisions": "boolean",
  "affected_budget_ids": ["uuid"]
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "legal_entity_id": "14000000-0000-4000-8000-000000000001",
  "from_principal_id": "14000000-0000-4000-8000-000000000088",
  "to_principal_id": "14000000-0000-4000-8000-000000000099",
  "rollup_resource_category": "TASK",
  "source_subtype": "BUDGET_AND_HEALTH_OWNER",
  "open_budgets_count": 2,
  "transferred_budgets_count": 2,
  "preserved_historical_revisions": true,
  "affected_budget_ids": [
    "17000000-0000-4000-8000-000000000101",
    "17000000-0000-4000-8000-000000000102"
  ]
}
```

---

## 3. Sự kiện Miền (Domain Events — Qua `M23-F12.Internal_Outbox_Events` `Lane 2`)

### 3.1. Event Envelope Chuẩn `M17` (`schema_version = "1.0"`)

**Event Envelope Schema (Compact Field-Map):**
```json
{
  "event_id": "uuid",
  "event_type": "M17.BudgetRevisionApproved | M17.BudgetAdjustedOrReallocated | M17.CostCommitmentReservedOrReleased | M17.ActualCostRecordedOrReversed | M17.BudgetPacingOrOverrunAlertRaised | M17.MediaFundingStatusChanged | M17.CampaignProjectHealthUpdated | M17.BudgetClosedOrFrozen",
  "schema_version": "1.0",
  "aggregate_type": "BUDGET | BUDGET_REVISION | BUDGET_LINE | COST_COMMITMENT | COST_ACTUAL_ENTRY | BUDGET_ADJUSTMENT | MEDIA_FUNDING_AUTHORIZATION | MEDIA_FUNDING_LEDGER_ENTRY | HEALTH_EVALUATION | BUDGET_LIFECYCLE_EVENT",
  "aggregate_id": "uuid",
  "aggregate_version": "integer",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "occurred_at": "timestamptz",
  "correlation_id": "uuid",
  "causation_id": "uuid?",
  "payload": {
    "budget_id": "uuid",
    "summary_note": "BOPLA-clean event payload per Section 3.2"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "event_id": "17000000-0000-4000-8000-000000009001",
  "event_type": "M17.MediaFundingStatusChanged",
  "schema_version": "1.0",
  "aggregate_type": "MEDIA_FUNDING_AUTHORIZATION",
  "aggregate_id": "17000000-0000-4000-8000-000000000501",
  "aggregate_version": 4,
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "14000000-0000-4000-8000-000000000001",
  "occurred_at": "2026-11-22T07:31:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc1701",
  "causation_id": "09090909-0909-4909-8909-090909095501",
  "payload": {
    "media_funding_auth_id": "17000000-0000-4000-8000-000000000501",
    "budget_id": "17000000-0000-4000-8000-000000000101",
    "funding_mode": "AGENCY_PREPAID",
    "buyer_account_id": "01000000-0000-4000-8000-000000000101",
    "buyer_contact_id": null,
    "contract_id": "08000000-0000-4000-8000-000000000101",
    "order_id": "08000000-0000-4000-8000-000000000201",
    "order_line_id": "08000000-0000-4000-8000-000000000801",
    "currency_code": "VND",
    "previous_status": "FUNDED_ACTIVE",
    "new_status": "SUSPENDED",
    "available_media_headroom_amount": "-15000000",
    "non_refundable_exposure_amount": "75000000",
    "active_kill_switch_task_id": "16000000-0000-4000-8000-000000009901",
    "suspension_reason_code": "M09_REFUND_HOLD_HEADROOM_DEPLETED",
    "summary_note": "Media_Funding_Authorizations transitioned FUNDED_ACTIVE -> SUSPENDED due to M09_REFUND_HOLD_HEADROOM_DEPLETED"
  }
}
```

---

### 3.2. Danh mục 8 Sự kiện `M17` Phát hành (`Published Events` — `Lane 2`)

| Event Name | Payload cốt lõi | Consumers | Ý nghĩa & Khi nào phát sinh (Trigger) |
| :--- | :--- | :--- | :--- |
| `M17.BudgetRevisionApproved` | `budget_id`, `budget_revision_id`, `revision_number`, `economic_scope`, `source_mode`, `auto_activated_from_order_match`, `contract_id`, `order_id`, `project_id`, `campaign_id`, `currency_code`, `tax_basis`, `total_approved_amount`, `approved_by_principal_id`, `self_approved_in_pilot_mode` | `M08`, `M15` (`C15`), `M16`, `M24-F05`, `M24-F06` | Phát khi `Budget_Revisions (v1..vN)` được phê duyệt thành công qua `M23-F04` (`Maker != Checker` khi `TEAM`, hoặc `self_approved_in_pilot_mode = true` khi `SOLO_PILOT` theo `INV-22`), hoặc khi `Auto-Activate Budgets v1` `1`-click khớp `100%` `M08.Order_Lines` & `contingency = 0` (`GM3-07`). |
| `M17.BudgetAdjustedOrReallocated` | `budget_adjustment_id`, `budget_id`, `budget_revision_id`, `adjustment_tier`, `within_envelope`, `net_budget_delta`, `affected_line_ids` | `M15` (`C15`), `M16`, `M24-F05`, `M24-F06` | Phát khi hoàn tất điều chỉnh ngân sách Tầng 1 trong `Optimization_Envelope` (`within_envelope = true` khi `O05 = ACTIVE`) hoặc Tầng 2 theo `Budget_Revisions`. |
| `M17.CostCommitmentReservedOrReleased` | `commitment_id`, `budget_id`, `budget_line_id`, `source_ref_type`, `source_ref_id`, `status`, `outstanding_committed_amount`, `unfulfilled_releasable_amount`, `resulting_line_available_headroom` | `M16`, `M24-F05`, `M24-F06` | Phát khi đặt giữ chỗ mới (`RESERVE`), điều chỉnh, giải tỏa hoặc hủy một `Cost_Commitments` (`C17-P02`). |
| `M17.ActualCostRecordedOrReversed` | `cost_actual_entry_id` *(làm `verified_production_cost_ref_id` cho `M10`)*, `budget_id`, `budget_line_id`, `commitment_id`, `economic_scope`, `contract_id`, `order_id`, `order_line_id`, `campaign_id`, `project_id`, `finance_period_id`, `accounting_date`, `reference_closed_period_id`, `entry_type`, `entry_direction` (`DEBIT \| CREDIT`), `cost_category`, `currency_code`, `cost_basis_status`, `actual_amount`, `relief_delta_amount` *(đã strip `cost_rate_snapshot_json` theo `INV-02` `BOPLA`)* | `M10` (`C10-P03/P05` `PRODUCTION_COST_TRUE_UP` `RV18`), `M15` (`C15` — `AGENCY_ACQUISITION_COST` -> `CAC/ROAS` & `Campaign_Spend_Daily`), `M16`, **`M18` (`C18` — 2-Way Synced Wave 5: `M18-F08` loại trừ `LABOR_TIME` ở Lớp 3)**, `M24-F05`, `M24-F06` | Phát khi ghi nhận bút toán `Cost_Actual_Entries` và giải tỏa cam kết nguyên tử (`C17-P03`). Khi `cost_category = 'PRODUCTION'` (`entry_type IN ('ESTIMATED_ACCRUAL', 'INVOICE_VERIFIED', 'FINAL_SETTLEMENT', 'TRUE_UP_DELTA')`), `M10` tiêu thụ để mở `PendingCostBasis` hoặc hạch toán true-up và tự ánh xạ `accounting_date` vào kỳ `COMMISSION OPEN` (`RV18`, khớp `C10 §3.3`). **Quy ước cứng `C17 -> M18-F08` (`GM3-05`, `C18`):** Lớp 3 P&L hợp nhất toàn công ty bắt buộc loại trừ `cost_category = 'LABOR_TIME'` để không cộng chồng lên quỹ lương `M22-F25` (chỉ dùng `LABOR_TIME` ở Lớp 2 lãi gộp dự án/khách hàng). |
| `M17.BudgetPacingOrOverrunAlertRaised` | `budget_id`, `severity_tier`, `alert_category` (`PACING_OVERRUN \| MARGIN_EROSION \| WARNING_STALE_DATA`), `incident_group_key`, `budget_consumed_ratio`, `pacing_index`, `has_unknown_cost_basis`, `top_variance_line_ids` | `M15` (`C15`), `M16`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05`, `M24-F06` | Phát khi `budget_consumed_ratio`, `pacing_index`, `projected_gross_margin_pct` vượt ngưỡng hoặc dữ liệu spend quá hạn `spend_freshness_ttl_minutes` (`WARNING_STALE_DATA` khi `headroom >= 15%`), qua bộ lọc khử trùng lặp `incident_group_key`. |
| `M17.MediaFundingStatusChanged` | `media_funding_auth_id`, `budget_id`, `funding_mode` (`NOT_APPLICABLE \| CLIENT_DIRECT_PAY \| AGENCY_PREPAID \| AGENCY_POSTPAID_EXPOSED`), `buyer_account_id`, `buyer_contact_id`, `contract_id`, `order_id`, `order_line_id`, `currency_code`, `previous_status`, `new_status`, `available_media_headroom_amount`, `non_refundable_exposure_amount`, `active_kill_switch_task_id`, `suspension_reason_code` | `M08`, `M11` (`C11`), `M15` (`C15`), `M16`, **`M18` (`C18` — 2-Way Synced Wave 5)**, **`M21` (`C21` — 2-Way Synced Wave 6 Bước 21 — BOPLA)**, `M24-F05`, `M24-F06` | Phát khi `Media_Funding_Authorizations` chuyển trạng thái (`PENDING_PREFUND -> FUNDED_ACTIVE -> WARNING_LOW_HEADROOM -> SUSPENDED -> SETTLED/CANCELLED`). Từ `SL05`, `M08` chỉ cập nhật Read-Only Worst-Line Projection lên `Start_Authorizations.media_auth_status` và cấm phát ngược `M08.StartAuthorizationUpdated` (`GM3-03`; đã gỡ `M09` khỏi consumer). |
| `M17.CampaignProjectHealthUpdated` | `health_evaluation_id`, `budget_id`, `project_id`, `campaign_id`, `financial_pacing_margin_status`, `delivery_progress_status`, `relationship_cx_status`, `outcome_performance_status` *(gồm `NOT_APPLICABLE_PARTNER_NONE` theo `INV-17`)*, `overall_health_status`, `upsell_eligible`, `incident_group_key`, `primary_reason_code` | **`M04` (`C04`)**, `M11` (`C11`), `M12` (`C12` — 2-Way Synced Wave 4), `M15` (`C15`), `M16`, **`M18` (`C18` — 2-Way Synced Wave 5 — BI Aggregator & Upsell Gate)**, `M24-F05`, `M24-F06` | Phát khi vector sức khỏe vận hành 4 chiều (`Health_Evaluations` — mở lưu trữ từ `SL06 / Wave 4+`) chuyển trạng thái (`C17-P05`). **`M04` kiểm dịch hành trình Upsell khi `upsell_eligible = false` (`CX-U24`), đồng thời công nhận `NOT_APPLICABLE_PARTNER_NONE` (`INV-17`) hợp lệ không chặn oan**; `M12` tiêu thụ cập nhật bối cảnh sức khỏe quan hệ/dự án cho `Recovery_Cases`; **`M18` (`C18`) giữ SSoT BI Aggregator cấp Account/Portfolio & công thức trọng số `GAP-M18-01`**; `M08` chỉ giữ Read-Only Projection. |
| `M17.BudgetClosedOrFrozen` | `budget_id`, `previous_status`, `new_status`, `reason_code`, `final_approved_amount`, `final_actual_amount` | `M08`, `M15` (`C15`), `M16`, `M24-F05`, `M24-F06` | Phát khi hồ sơ `Budgets` chuyển sang `FROZEN`, `CLOSED` hoặc `ARCHIVED` (đã gỡ `M09` khỏi consumer theo `GM3-03`). |

---

### 3.3. Sự kiện `M17` Lắng nghe (`Subscribed Events`)

| Event Name | Nguồn | Hành vi xử lý bắt buộc tại `M17` | Tham chiếu |
| :--- | :--- | :--- | :--- |
| `M07.QuoteAccepted` | `M07` | Chỉ đọc tham chiếu cấu trúc dòng báo giá (`SERVICE \| PRODUCTION \| MEDIA_PASS_THROUGH`, `tax_basis = 'NET_EXCL_TAX'`) qua `C07-P01` để gợi ý khởi tạo nháp `Budget_Lines`; **tuyệt đối KHÔNG seed `Media_Funding_Authorizations` từ `M07.QuoteAccepted`** (`GM3-03`, `AUD-W3-M04`). | [C07](M07-QUOTE-COMMITMENT.md) |
| `M08.ContractActivated`, `M08.OrderScheduleCommitted`, `M08.StartAuthorizationUpdated`, `M08.TerminationSettlementApproved`, `M08.ContractCancelledOrTerminated` | `M08` | **Chỉ duy nhất `M08.OrderScheduleCommitted` được seed SSoT 5-tuple `Media_Funding_Authorizations`** (`order_line_id` loại `MEDIA_PASS_THROUGH`, `tax_basis = 'NET_EXCL_TAX'` từ `M08.Order_Lines.line_net_amount`) và hỗ trợ `Auto-Activate Budgets v1` `1`-click khi khớp `100%` `M08.Order_Lines` & `contingency = 0` (`GM3-07`); khi nhận `M08 Addendum ACTIVE` (`ContractActivated` + `OrderScheduleCommitted`), mở khóa kích hoạt `Budget_Revisions` đang giữ cờ `pending_commercial_addendum = true`. Đọc đúng `delivery_auth_status`, `media_auth_status`, `m16_effective_start_mode`, `client_ad_account_verified_ref` từ `C08` (kiểm `client_ad_account_verified_ref IS NOT NULL` trước khi mở `CLIENT_DIRECT_PAY`). Khi hợp đồng tạm dừng/thanh lý (`CEO-U05`), đóng băng `Budgets -> FROZEN`, chuyển `Media_Funding_Authorizations -> SUSPENDED`, chốt `non_refundable_exposure_amount` và gọi `C16.CreateTaskByBusinessKey` chuẩn Mục `1.8` (chỉ link `MEDIA_FUNDING_AUTHORIZATION` và `BUDGET`, bỏ link `CONTRACT` trần). | [C08](M08-START-AUTHORIZATION.md) |
| `M09.ObligationCreatedOrAdjusted`, `M09.DepositOrPaymentAllocated`, `M09.AllocationCommittedOrReversed`, `M09.RefundReservedOrConfirmed`, `M09.FinancePeriodClosed` | `M09` | **Single Ledger Source chống cộng/trừ kép `200%` (`GM3-03`):** (1) Duy nhất **`M09.AllocationCommittedOrReversed`** (khớp 5-tuple `order_line_id` `MEDIA_PASS_THROUGH`) thay đổi `prefunded_cash_allocated_amount` (`ALLOCATE` -> ghi `M09_CASH_ALLOCATION` tăng tiền; `REVERSE` -> ghi `M09_CASH_ALLOCATION_REVERSED` giảm tiền); `M09.DepositOrPaymentAllocated` chỉ làm tín hiệu mốc thu (`NO-OP` trên số dư tiền mặt để không cộng lần 2). (2) **`M09.RefundReservedOrConfirmed`** chỉ cộng `active_refund_hold_amount` khi `RESERVED` (`M09_REFUND_HOLD_PLACED`) và **nhả** `active_refund_hold_amount` khi `CONFIRMED \| RELEASED \| RELEASED_REJECTED \| CANCELLED \| REJECTED` (`M09_REFUND_HOLD_RELEASED` — **tuyệt đối không trừ tiền mặt lần 2 khi `CONFIRMED`**). Nếu hạn mức khả dụng `<= 0`, chuyển ngay `SUSPENDED` + tạo Task Kill-Switch `C16`. (3) Khi `M09.FinancePeriodClosed (ledger_kind = 'COST_BUDGET')`, khóa ghi lùi kỳ cũ (`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`) và định tuyến bút toán trễ sang `TRUE_UP_DELTA` ở kỳ `COST_BUDGET OPEN`. | [C09](M09-ALLOCATION-REFUND-EVENTS.md) |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | `M14` | Xóa cache phân quyền ngân sách (`client_version > db_version -> 401`, `INV-25`) và bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER` cho `OFFBOARD \| BRANCH_TRANSFER \| ROLE_CHANGE`) quyền sở hữu `Budgets.owner_principal_id` qua `C17-P07` (`source_subtype = 'BUDGET_AND_HEALTH_OWNER' -> TASK`). | [C14](M14-PRINCIPAL-ACCESS-DECISION.md) |
| `M16.ProjectInitialized`, `M16.DeliverableAccepted`, `M16.ClientWaitIntervalRecorded`, `M16.TaskCompleted`, `M16.ProjectChangeRequestRaised` | `M16` | Đọc `start_authorization_mode` từ `M16.ProjectInitialized` (`CEO-U05`); giải tỏa cam kết vendor (`C17-P03`; `LABOR_TIME` tắt `P1 OFF` ở `SL05`), loại thời gian chờ khách khỏi SLA sức khỏe (`M16.ClientWaitIntervalRecorded`), cập nhật chiều `DELIVERY_PROGRESS` (`C17-P05`), xác nhận đóng Task `Kill-Switch` khi nhận `M16.TaskCompleted` có chứng từ `CLEAN`, và khi nhận `M16.ProjectChangeRequestRaised` có thu phí khách hàng thì tạo `Budget_Revisions (DRAFT, pending_commercial_addendum = true)` chỉ cho kích hoạt `ACTIVE` sau khi nhận `M08 Addendum ACTIVE` (chống nâng ngân sách 2 lần theo `GM3-05`, `CX-U11`). | [C16](M16-TASK-CORE-COMMANDS.md) |
| `M15.ImcPlanApprovedOrSuperseded`, `M15.CampaignLaunchGateEvaluated`, `M15.CampaignLifecycleTransitioned`, `M15.CampaignDailySpendRecorded` | `M15` | Đồng bộ tham chiếu `campaign_id` và trạng thái thực thi kênh (`LIVE / PAUSED / COMPLETED`) lên `Budgets` & `Media_Funding_Authorizations`; nhận delta chi tiêu quảng cáo đã khử đếm trùng khóa tự nhiên từ `Campaign_Spend_Daily` (`C15-P06` -> `C17-P04 RECORD_MEDIA_SPEND_SYNC` hoặc `C17-P03` cho `AGENCY_ACQUISITION_COST`) và cập nhật chiều `Outcome KPI` / `DEGRADED_STALE` trên `C17-P05` (công nhận `M21 = NONE` hợp lệ theo `INV-17`). | [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md) |
| `M11.TicketCreatedOrTriaged`, `M11.TicketSlaClockCompletedOrBreached`, `M11.TicketUpdatePromiseScheduledOrMissed`, `M11.TicketResolutionRouteDispatched`, `M11.TicketRemedyProposalStatusChanged`, `M11.TicketResolvedOrReopened`, `M11.TicketClosed`, `M11.MajorIncidentOrEscalationUpdated`, `M11.TicketEscalatedToRecovery` | `M11` | Khử phạt kép sự cố gốc theo `incident_group_key` (`5` ticket cùng `1` `Major_Incidents` chỉ cộng `1` vào `deduped_root_incidents_count` theo `RV19`), cập nhật chiều `RELATIONSHIP_CX` & bật khóa cứng `upsell_eligible = false` (`CMO-U10`) trên `C17-P05` khi còn ticket `S1` / `P0-P1` hoặc `Major_Incidents` chưa đóng; với lộ trình `AGENCY_DEFECT`, ghi nhận chi phí nỗ lực sửa lỗi nội bộ vào đúng `Rổ 2 AGENCY_SERVICE_ECONOMICS` (tuyệt đối không trừ vào `Rổ 3 CLIENT_MEDIA_PASS_THROUGH`). | [C11](M11-TICKET-SLA-EVENTS.md) |
| `M12.FeedbackRecorded`, `M12.VocMetricSnapshotComputed`, `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryRemedyProposalUpdated`, `M12.RecoveryCaseVerifiedOrClosed` | `M12` | Đồng bộ trung thực tín hiệu VoC/CSAT/NPS & Recovery vào `C17-P05` (`RELATIONSHIP_CX`): giữ `cx_sentiment_tier = 'UNKNOWN'` khi quá hạn `freshness_ttl` (`[OPEN-GAP: GAP-M12-03]`, `CX-U24`), áp phân tầng vai trò B2B (`has_executive_detractor = true -> NEGATIVE / AT_RISK`), tiếp nhận `deduped_root_incidents_count` theo `incident_group_key` (`RV19`, chống phạt kép khi trùng với `M11`), và đối chiếu ca `Recovery_Cases` chưa đóng/khắc phục tài chính trên cờ `upsell_eligible` (`CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`). | [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) |
| `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged` | `M20` | Thực thi xóa PII trên `M17.Budget_Revisions.notes_redacted` dưới khóa `Lane 3 SELECT ... FOR UPDATE` theo `INV-27` (kiểm idempotency qua `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count`, cập nhật `privacy_redacted_at`, xếp hàng `pending_erasure_ledger_ids[]` khi còn `Legal_Hold` hoặc lưu trữ kế toán `CONTRACT_ACCOUNTING`; bỏ qua `4` bảng `Nhóm C Append-Only`), và khi nhận `M20.LegalHoldChanged` thì **cascade đồng bộ `active_legal_hold_ids[]` chặn lưu trữ/thanh lý (`423 RESOURCE_LOCKED_BY_LEGAL_HOLD`) xuống toàn bộ `6` bảng `Nhóm A` gồm cả `Health_Evaluations`**. | [C20](M20-SUPPRESSION-PRIVACY-GATE.md) |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | `M23` | Áp dụng kết quả phê duyệt cho `Budget_Revisions` / `Media_Funding_Authorizations` (`INV-22`); xác nhận tệp ảnh chụp/hóa đơn bằng chứng đạt `scan_status = 'CLEAN'` (`INV-11`) trước khi cho mở khóa quỹ Media từ `SUSPENDED`; đóng/mở đồng bộ UI + API + Worker theo các cờ `ENABLE_M17_*` (`RV20`). | [C23](M23-PLATFORM-GOVERNANCE-OUTBOX.md) |
| `M18.KpiDefinitionOrTargetActivated`, `M18.AccountCompositeHealthAggregated` | `M18` | Đồng bộ danh mục `KPI_Definitions` (`metric_polarity = HIGHER_IS_BETTER \| LOWER_IS_BETTER \| TARGET_RANGE` cho `CPL/CPA` vs `ROAS`) & chỉ tiêu `KPI_Targets = ACTIVE` làm mốc tham chiếu đánh giá chiều `Outcome Performance` trên `C17-P05`, và đối chiếu chỉ đọc kết quả tổng hợp sức khỏe cấp Account từ `M18` mà không ghi đè SSoT vận hành của `M17` (`GM3-05`, `CR-20261204-M18-BI-REPORTING-ALIGNMENT`). | [C18](M18-METRIC-FACTS-EXPORT.md) |
| `M21.PartnerDatasetCommitted`, `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked` | `M21` | Nạp tín hiệu `Outcome Performance` từ bộ dữ liệu kết quả kinh doanh đối tác đã commit (`Partner_Dataset_Versions`) vào `C17-P05`, tự động chuyển chiều đánh giá sang **`NOT_APPLICABLE_PARTNER_NONE`** khi `partner_sharing_mode = 'NONE'` hoặc bị thu hồi chia sẻ (`INV-17`, cấm coi là `0` hay hạ điểm oan sức khỏe dự án, `CR-20261206-STEP21-M21-M22-ALIGNMENT`). | [C21](M21-PARTNER-RESULTS-EVENTS.md) |

---

## 4. Ma trận Kiểm thử Hợp đồng (Contract Test Matrix — `Not Run`)

| Test ID | Port / Event | Điều kiện & Trường hợp biên | Kết quả kỳ vọng (Contract Assertion) | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `C17-T01` | `C17-P01` | Gọi `QueryAuthorizedBudgetAndFundingContext` với `caller_actor_type = 'PORTAL_CLIENT'` (`M14` Client Workspace). | Trả về `200 OK` mọi số tiền dạng `decimal_string`, `bopla_projection_tier = 'PORTAL_CLIENT_PASS_THROUGH_ONLY'`; cắt bỏ `100%` các trường `projected_gross_margin_pct`, `contingency_amount`, `uncommitted_etc_amount` và mọi dòng `AGENCY_SERVICE_ECONOMICS` (`INV-02`, `CEO-U17`). | `Not Run` |
| `C17-T02` | `C17-P02` | (a) Gọi `CREATE_BUDGET` (`auto_activate_if_order_matched = true`, khớp `100%` `M08.Order_Lines`, `contingency = "0"`); (b) Sau khi `RESERVE = "100000000"` và giải tỏa `"40000000"` sang Actual, gọi `RELEASE_OR_CANCEL` với `non_cancellable_incurred_amount = "15000000"`. | (a) `Auto-Activate Budgets v1` chuyển thẳng `ACTIVE` (`auto_activated_from_order_match = true`); (b) Kiểm `15M <= 100M - 40M`, giải phóng đúng `unfulfilled_releasable_amount = "45000000"`, đưa `outstanding_committed_amount = "0"` không vướng DB `CHECK` và sinh `sunken_actual_entry_id` cho `15M` cọc chìm (`CEO-U22`, `GM3-05/07`). | `Not Run` |
| `C17-T03` | `C17-P02` | (a) Gọi `ADJUST_WITHIN_ENVELOPE` khi `O05 = DRAFT`; (b) Khi `O05 = ACTIVE`, gọi trong trần vs vượt trần lũy kế `Optimization_Envelope` (`Salami-Slicing`) hoặc CR có thu phí khách hàng (`pending_commercial_addendum = true`). | (a) Khi `O05 = DRAFT`, `Optimization_Envelope = 0% / 0 VND` (`Fail-Closed` `INV-14`) chặn ngay bằng `422 ENVELOPE_LIMIT_EXCEEDED_REQUIRES_REVISION`; (b) Khi `O05 = ACTIVE`, trong trần trả `200 OK`, vượt trần trả `422`; bản nháp `pending_commercial_addendum = true` bị chặn `422 COMMERCIAL_ADDENDUM_REQUIRED_BEFORE_ACTIVATION` cho tới khi `M08 Addendum ACTIVE`. | `Not Run` |
| `C17-T04` | `C17-P03` | Gọi `RecordActualCostAndReconcileCommitment` (`"40000000"` VND, `entry_direction = 'DEBIT'`) gắn `commitment_id` (`initial = "100000000"`) dưới khóa `C09-P08 AcquireOpenFinancePeriodFence (ledger_kind = 'COST_BUDGET', FOR KEY SHARE)`, và gọi `TRUE_UP_DELTA` giảm với `entry_direction = 'CREDIT'`. | Giữ khóa `FOR KEY SHARE (COST_BUDGET)`, giải tỏa nguyên tử `relief_delta_amount = "40000000"` (`remaining_commitment_outstanding = "60000000"`, tổng tiêu thụ `= 100M` không đếm trùng `M17-AC01`), bút toán giảm `CREDIT` giữ `actual_amount >= 0`, kiểm quantum VND nguyên đồng (`DB04/FA06`), phát `M17.ActualCostRecordedOrReversed` đủ `contract_id/order_id/order_line_id/accounting_date/entry_direction` sang `M10` (`RV18`). | `Not Run` |
| `C17-T05` | `C17-P03` | Khi bật `P1 LABOR_TIME`: gọi `C17-P03` với `C14-P07` trả `rate_unit = 'DAILY'` (`standard_cost_rate = "1600000"`, lịch `8.0h`/ngày) vs thiếu `Cost Rate`; hoặc gọi ghi lùi vào kỳ `M09.Finance_Periods (COST_BUDGET) = CLOSED`. | Quy đổi đúng `1600000 / 8.0 = 200000/h` (chống phình `800%`); khi thiếu rate ghi `cost_basis_status = 'UNKNOWN'`, `recorded_actual_amount = null` (`CEO-U01`); khi ghi vào kỳ `CLOSED` trả đúng **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`** (`GM3-04`). | `Not Run` |
| `C17-T06` | `C17-P04` | (a) Gọi mở `CLIENT_DIRECT_PAY` khi `client_ad_account_verified_ref = null` vs `IS NOT NULL` (`m16_effective_start_mode = 'FULL'`); (b) Nhận đồng thời `M09.DepositOrPaymentAllocated` + `M09.AllocationCommittedOrReversed (ALLOCATE)` rồi nhận `M09.RefundReservedOrConfirmed (CONFIRMED)` + `M09.AllocationCommittedOrReversed (REVERSE)`. | (a) Thiếu `client_ad_account_verified_ref` bị chặn `422 CLIENT_AD_ACCOUNT_UNVERIFIED`; (b) **Single Ledger Source** chỉ cộng tiền `1` lần từ `AllocationCommittedOrReversed (ALLOCATE)` và khi `CONFIRMED` chỉ nhả `active_refund_hold_amount` mà không trừ tiền mặt lần 2 (chống sai lệch `200%`, `GM3-03`). | `Not Run` |
| `C17-T07` | `C17-P04` & `M17.MediaFundingStatusChanged` | (a) Quỹ `MANUAL_DAILY_P0` quá `1440..2880` phút (`STALE`) nhưng `available_media_headroom_ratio = 40% >= 15%`; (b) `STALE` kèm `headroom < 15%` hoặc `Refund Hold` làm `headroom <= 0`. | (a) Chỉ cảnh báo `WARNING_STALE_DATA`, **không** tắt chiến dịch; (b) Chuyển ngay `SUSPENDED`, tăng `suspension_epoch + 1`, gọi `C16.CreateTaskByBusinessKey` (`work_type = 'INTERNAL'`, `UUIDv5`, `queue_id = adops_emergency_queue_id`, chỉ link `MEDIA_FUNDING_AUTHORIZATION` + `BUDGET`, **không** link `CONTRACT` chống `403 ACL`) và phát `M17.MediaFundingStatusChanged` đủ `funding_mode`, `buyer_account_id`, `buyer_contact_id`. | `Not Run` |
| `C17-T08` | `C17-P05` & `M17.CampaignProjectHealthUpdated` | (a) Đối tác chọn `partner_sharing_mode = 'NONE'` (`M21 = NONE` theo `INV-17`) trong khi 3 chiều còn lại `HEALTHY`; (b) Có nguồn active bị `STALE` / `coverage < 0.80` hoặc 5 ticket `M11` cùng `incident_group_key` hoặc `CPL` (`LOWER_IS_BETTER`) vượt mục tiêu. | (a) Gán `outcome_performance_status = 'NOT_APPLICABLE_PARTNER_NONE'`, `stale_dimensions_array = []`, giữ `overall_health_status = 'HEALTHY'` và `upsell_eligible = true` (`INV-17`); (b) Khử trùng `deduped_root_incidents_count = 1`, ép `DEGRADED_STALE` / `CRITICAL` và `upsell_eligible = false` (`M17-AC03`, `RV19`). | `Not Run` |
| `C17-T09` | `C17-P06` | `M09-F07` (`C09-P06`) gọi nội bộ `QueryBudgetPeriodCloseReadiness (ledger_kind = 'COST_BUDGET', period_start, period_end, close_watermark)` không cần `expected_permission_version`. | Trả tức thời từ DB cục bộ `ready_to_close`, `pending_m09_watermark_count`, `unknown_cost_basis_entries_count`, `pending_media_spend_reconciliation_count` mà không khóa nghẽn sổ `AR_RECEIPTS` hay `COMMISSION` (`GM3-04`, `FA03`). | `Not Run` |
| `C17-T10` | `C17-P07` | `M14-F06` gọi `ListOpenBudgetsForPrincipal` & `TransferBudgetOwnership` (`case_type = 'OFFBOARD'`, `handover_phase = 'PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER'`). | Trả về `rollup_resource_category = 'TASK'`, `source_subtype = 'BUDGET_AND_HEALTH_OWNER'` (không tiền tố `C17.`), `preserved_historical_revisions = true` và chỉ bàn giao `Budgets.owner_principal_id` theo `expected_row_version_map` (`AUD-W3-M03`). | `Not Run` |
| `C17-T11` | `C17-P02..P04` (`INV-09`, `INV-28` Replay) | Gửi lại cùng `idempotency_key` và cùng `request_hash` trên `C17-P02`, `C17-P03`, `C17-P04`. | Trả về `200 OK` với `idempotent_replay = true` và đúng kết quả ban đầu mà không tạo bản ghi sổ cái trùng lặp. | `Not Run` |
| `C17-T12` | `C17-P02..P04` (`INV-09`, `INV-28` Conflict) | Gửi lại cùng `idempotency_key` nhưng thay đổi số tiền trong payload (`request_hash` khác) hoặc gửi `expected_row_version` đã cũ. | Từ chối giao dịch với mã lỗi `409 IDEMPOTENCY_PAYLOAD_MISMATCH` hoặc `409 STALE_ROW_VERSION`. | `Not Run` |
