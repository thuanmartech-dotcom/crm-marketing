# Public Contract: M05 — Referral Incentive Ledger, P2 Loyalty Points & Governed Advocacy Attestations (`C05`)

> **Tài liệu này là Public Contract ranh giới giữa `M05` (`Giới thiệu Khách hàng, Sổ cái Tích điểm, Khách hàng Ủng hộ & Đánh giá Có Kiểm soát theo Điều kiện Kinh tế`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M05-REFERRAL-LOYALTY-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `4/4` cụm Wave 5 tại Phiên 2 ngày `2026-12-05` theo `DEC-20261205-WAVE5-GRILL-ME` [`GM5-01..09 = Option A`] & `OWNER-SIGNOFF-WAVE5-REVIEWED-20261205` sau Fresh-Context Re-Audit độc lập `Model: "inherit"` đạt **`0 CRITICAL | 0 HIGH`**; đồng bộ hai chiều các cặp Contract + Module Wave 1–4 & Wave 5 qua [CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT.md](../changes/archive/CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT.md), `CR-20261205-WAVE5-CLOSING-ALIGNMENT` & `CR-20261205-WAVE5-REAUDIT-HOTFIX` với `[PENDING-BACKSYNC] = 0`, bảo toàn tuyệt đối `0` chạm `00-master/` & `SL01/M16/C16` tới Bước `20b` Đầu Wave 6; các tham số định lượng [OPEN-GAP: GAP-M05-01..03], [OPEN-GAP: O07] giữ `Fail-Closed` trong `M23.Policy_Versions = DRAFT` chờ `Luồng C v5`; mọi sửa đổi sau mốc này bắt buộc đi qua OpenSpec `CR-*`; giữ nguyên giai đoạn `Documentation-Only` — `application_tests: Not Run`)*
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v5)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Producer:** `M05` ([M05-REFERRAL-LOYALTY.md](../modules/M05-REFERRAL-LOYALTY.md))
- **Consumers:** `M01`, `M02`, `M04`, **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — 2-Way Synced Wave 5)**, `M07`, `M08`, `M09`, `M10`, `M12`, `M14`, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)**, `M19`, `M20`, `M23`, `M24`
- **Decision_Ref:** `DEC-20261205-WAVE5-GRILL-ME (GM5-01, GM5-03, GM5-06, GM5-08); OWNER-SIGNOFF-WAVE5-REVIEWED-20261205; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; DEC-20261123-M05-GRILL-ME (BLK-M05-01..05 = Option A); CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; MDQ-22; DEC-20261118-WAVE1-2-GRILL-ME (GM-01..10); DEC-20261122-WAVE3-GRILL-ME (GM3-01..10); DEC-20261123-WAVE4-GRILL-ME (GM4-01..08); ADR-002..007; INV-01..28`
- **Approved_At:** `2026-12-05`
- **Source Requirements:** `FR10`, `M05-F01..07`, `M05-AC01..04`, `ENTITY-L2782`, `CMO-U21`, `CMO-U26`, `U23`, `U23-R`, `U23-L`, `WF-U04`, `UC07`, `UC10`, `UC11`, `UC13`, `INT01`, `INT17`, `INT26`, `U05`, `U12`, `CEO-U13`, `CEO-U15`, `OC09`, `OC18`, `CX-U12`, `CX-U14`, `CX-U15`, `CX-U20`, `RV08`, `H-T33`, `H-T34`, `H-T38`, `BR-H16`, `O02`, `O04`, `O06`, `O07`, `NFR04`, `NFR06`, `NFR08`
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Version:** `1.0.0` (`schema_version: "1.0"`)
- **Scope:** `Documentation-Only | SL06 P0 (0 bảng active — M05-AC03) + SL07A P1 PG-First Referral Core AGENCY-Only (7/11 bảng active: Referral_Codes, Referrals, Referral_Attribution_Locks, Referral_Reward_Ledger, Referral_Payout_Batches, Referral_Payout_Batch_Items, Referral_Disputes; hoãn giao diện PORTAL_CLIENT Referral sang SL08 đồng bộ M07/M15 theo GM5-08) + Post-SL07 P2 Feature-Flagged (4/11 bảng khóa cờ OFF ở SL06–SL07A/B: Loyalty_Accounts, Loyalty_Point_Reservations, Loyalty_Ledger, Advocate_Review_Attestations)`
- **Breaking-Change Policy:** Chỉ mở rộng additive cho trường tùy chọn mới trong cùng major version `1.x`; mọi thay đổi xóa trường, thu hẹp enum, đổi ngữ nghĩa khóa chống cộng trùng `C10-P02`, cơ sở thực thu `Scope 2`, quy tắc đảo `1` lần hoặc rào pháp lý `reward_eligible = false` cho đánh giá công khai phải nâng major version và đi qua OpenSpec Change Proposal tại `02-specs/changes/` cho toàn bộ Consumer chịu ảnh hưởng.

---

## 1. Thông tin & Đặc tả Tổng quát (`12` Phần Bắt buộc)

| Phần | Quy chuẩn bắt buộc |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai điều phối vòng đời Giới thiệu khách hàng (`Referral P1`), Sổ cái điểm thưởng (`Loyalty P2`) và Khách hàng ủng hộ & Chứng thư đánh giá/Case Study (`Advocacy P2`) theo `[MASTER]` + `[PROPOSED]` (`decision_ref: DEC-20261123-M05-GRILL-ME`, `DEC-20261205-WAVE5-GRILL-ME`): (1) **Ranh giới Single-SSoT & Khóa Cờ Phân kỳ (`BLK-M05-01/05`, `GM5-08`, `M05-AC03`, `WF-U04`):** `SL06` giữ `0` bảng active; `SL07A` kích hoạt `+7` bảng Referral ở chế độ **`AGENCY`-Only** (gồm bảng liên kết `Referral_Payout_Batch_Items` chống `Double-Payout`, hoãn giao diện `PORTAL_CLIENT` Referral sang **`SL08`** đồng bộ `M07/M15`), không phụ thuộc Mini App; `4` bảng Loyalty & Advocacy khóa cứng dưới `ENABLE_M05_LOYALTY_POINTS_P2 = OFF` và `ENABLE_M05_ADVOCATE_REVIEWS_P2 = OFF` ở `SL06–SL07A/B`, điều phối duyệt qua `C23-P02` và thông báo qua `C24-P02` (trường `C24.source_module` mang mã `M05`) với **`0` chạm `SL01/M16/C16`**; (2) **Cổng Chống Gian lận `3` Mức (`BLK-M05-02`, `GM5-03`, `M05-AC01`, `CMO-U26`, `Master L675`):** gọi `C01-P02 (include_anti_fraud_signals = true)` dưới `M05 SERVICE_PRINCIPAL / DATA_STEWARD` (cấm `PORTAL_CLIENT`), tự động `REJECTED` self-referral (`C01 survivor_id`), trùng `primary_account_id`/`tax_code_hash_sha256`/tài khoản nhận tiền và chu trình vòng tròn có hướng `k <= 5` (`CIRCULAR_REFERRAL_RING_DETECTED`), cách ly `DISPUTED / PENDING_VERIFICATION` cho `has_shared_hotline = true` & va chạm khách cũ/Deal mở, và áp `Non-Disclosure` cho bề mặt ngoài (`DISPUTED -> UNDER_REVIEW`; chỉ `REJECTED -> NOT_ELIGIBLE_PER_PROGRAM_POLICY`); (3) **Hai Tuyến Thụ hưởng Không Cộng Trùng, `benefit_grant_token` Tiền HĐ, Bịt `Double-Payout` & Retainer 12 Tháng (`BLK-M05-03`, `GM5-03`, `U23-R`, `M05-AC02`, `CMO-U21`, `INV-05`):** tuyến nhân sự nội bộ ủy quyền sang `C10-P02 (REFERRAL)`, tuyến ngoài giữ sổ tại `M05` kèm gọi `C10-P02 (operation = 'RESERVE_EXTERNAL_REFERRAL_CAP', shares = [])` với `external_referral_pool_reserved_ratio` hoặc `external_referral_fixed_cap_amount + currency_code` kiểm trần hai chiều; `C05-P04` cho phép cấp `benefit_grant_token` tiền hợp đồng (`contract_id = null`) và mở `VERIFY_AND_BIND_BENEFIT_TOKEN` cho `M07` (cả `M07-F02` bán mới & `C07-P03`, dùng chung `Referral P1` & `Loyalty P2`, vẫn qua `M23-F04 QUOTE_DISCOUNT_EXCEPTION`); tách hoàn toàn vòng đời chi trả sang `Referral_Payout_Batches` & `Referral_Payout_Batch_Items` (giữ `Referrals.status` dừng tại `ATTRIBUTION_LOCKED` mở thông Retainer 12 tháng), chỉ tính thưởng từ `M09.AllocationCommittedOrReversed (ALLOCATE, Scope 2)` dưới khóa kỳ `C09-P08 (COMMISSION, FOR_KEY_SHARE)`, xác nhận `PAID` bằng UNC đối soát + `M23.Assets CLEAN`, đảo pro-rata `1` lần trên `REVERSE` và ghi `CLAWBACK_ADJUSTMENT` vào kỳ mở khi kỳ cũ đã đóng; (4) **Sổ Cái Điểm `FIFO` & Chứng thư Case Study cho `M06` RAG (`BLK-M05-01/04`, `GM5-03`, `M05-AC04`, `U23-L`, `Master L728`):** khóa dòng `Loyalty_Accounts (SELECT ... FOR UPDATE)` thực thi `Reserve-Before-Redeem` + `FIFO` + tự `RELEASED` giữ chỗ khi `REVERSE_POINTS_ON_REFUND` + `point_debt_balance`, cấm cứng `review gating` & cấm thưởng sao công khai (`FTC 16 CFR 465` / Google GBP), và thu hồi tức thì cờ `rag_grounding_allowed` của `M06` + `C19-P07` (bất kể `active_legal_hold_ids[]`) khi khách rút đồng thuận (`<= 72h` gỡ bài ngoài theo `Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP`). |
| **2. Actor/scope** | Nhân sự nội bộ (`MARKETING_SPECIALIST`, `CMO_LEAD`, `SALES_OPS`, `SALES_REP`, `DATA_STEWARD`, `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `CX_SPECIALIST`, `OPS_ADMIN`), chủ thể ngoài `PORTAL_CLIENT` (**Referral mở từ `SL08` theo `GM5-08`; tại `SL07A` chạy `AGENCY`-Only**, chỉ thao tác giới hạn trên hồ sơ của chính mình qua Write Port `SECURITY DEFINER` `ADR-002`) và `SERVICE_PRINCIPAL` (`M05`, `M06`, **`M07`**, `M09`, `M14`, `M18`) dưới bộ `6` GUC Canonical của `M14.BindDbTransactionContext`. **Non-Disclosure & BOPLA (`INV-02`, `CX-U12`, [OPEN-GAP: GAP-06]):** `PORTAL_CLIENT` chỉ nhận `bopla_projection_tier = 'PORTAL_REFERRER_NON_DISCLOSURE'` (`DISPUTED -> UNDER_REVIEW`; chỉ `REJECTED -> NOT_ELIGIBLE_PER_PROGRAM_POLICY`; ẩn `100%` tên Sales, giá trị Deal/Hợp đồng và lý do nội bộ của bên mua); mọi truy vấn từ `PORTAL_CLIENT` vào lô chi nội bộ `Referral_Payout_Batches` hoặc `Referral_Disputes` nội bộ đều trả cứng **`404 RESOURCE_NOT_FOUND_OR_DENIED`**. |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` + kiểm `expected_permission_version` (`client_version > db_version -> 401`, stale `< db_version` ở `GUARDED_EXECUTION -> 409 AUTH_PERMISSION_VERSION_STALE` `ADR-003`). (2) **Khóa `Fail-Closed` khi Chính sách `M23.Policy_Versions = DRAFT` & Khóa Cờ Phân kỳ (`INV-14`, `Master L653, L675`, `GM5-08`, [OPEN-GAP: GAP-M05-01..03]):** tại `SL06` toàn bộ cổng `M05` trả `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE`; tại `SL07A` (`AGENCY`-Only), lời gọi `PORTAL_CLIENT` Referral trả `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE` (mở từ `SL08`), `C05-P06` trả `422 LOYALTY_CAPABILITY_DISABLED_P2` (`M05-AC03`) và `C05-P07` trả `422 ADVOCATE_CAPABILITY_DISABLED_P2`; khi `M05_REFERRAL_REWARD_POLICY = DRAFT`, khai báo thủ công `C05-P02` vẫn mở nhưng `C05-P04` giữ `PENDING_POLICY_FAIL_CLOSED` (`amount = 0`). (3) **Hàng rào Khôi phục Thảm họa `DR Startup Fence` (`INT26`, `ADR-007`, [OPEN-GAP: GAP-12]):** khi bật `MAINTENANCE_COMPLIANCE_LOCK = true` sau PITR restore, mọi worker chi trả, hết hạn điểm (`M05_LOYALTY_EXPIRY_SWEEP`) và gửi lời mời của `M05` đóng băng hoàn toàn (`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`) chờ `M20.VerifyPostRestoreComplianceGate` trả `PASSED`. |
| **4. Input** | Typed JSON Commands/Queries (`C05-P01..P08`) mang đủ scope tin cậy (`tenant_id`, `workspace_id`, `legal_entity_id`, `branch_id?`, `business_line_id?`), `idempotency_key` (`1..128` ký tự), `request_hash` (`SHA-256` payload chuẩn hóa), `expected_row_version`, `expected_permission_version`, `correlation_id`, tiền tệ `decimal_string` (`numeric(18,2)`) và mốc thời gian `UTC` ISO-8601. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`, không chứa `{}` rỗng hoặc `[]` rỗng trong các khối Input/Output Schema. |
| **5. Output** | Server DTO tách biệt khỏi hàng vật lý DB, lọc theo `bopla_projection_tier`, công bố rõ `status`, `external_portal_status_code`, `beneficiary_route`, `available_points`, `point_debt_balance`, `rag_grounding_allowed`, `permitted_usage_scopes`, `row_version` và `idempotent_replay`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN`, `403 SOD_MAKER_CHECKER_VIOLATION` (`INV-22`, `Master L675`), `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`INV-25`), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`INV-02`, `CX-U12`), `409 STALE_ROW_VERSION` (`INV-09`), `409 HANDOVER_ROW_VERSION_CONFLICT`, `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`), `409 AUTH_PERMISSION_VERSION_STALE` (`ADR-003`), **`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`** (`GM3-04`, `CMO-U21`), **`409 REWARD_LEDGER_ENTRY_ALREADY_IN_ACTIVE_BATCH`** (`GM5-03` chống `Double-Payout`), **`409 BENEFIT_TOKEN_ALREADY_BOUND_OR_CONSUMED`** (`GM5-03` chống dùng trùng `2` Báo giá), **`409 INSUFFICIENT_AVAILABLE_POINTS`** (`M05-AC04`), `422 PARTNER_BUYER_SCOPE_FORBIDDEN` (`INV-18`), `422 POLICY_OR_CONSENT_MISSING_FAIL_CLOSED` (`INV-14`), `422 POLICY_SNAPSHOT_PENDING_FAIL_CLOSED` (`INV-14`, `O07`), `422 SETTLEMENT_EVIDENCE_NOT_CLEAN_OR_UNRECONCILED` (`Master L667`), `422 BLIND_RETRY_FORBIDDEN_ON_UNKNOWN_OUTCOME` (`INV-08`, `INV-26`), **`422 LOYALTY_CAPABILITY_DISABLED_P2`** (`M05-AC03`), **`422 ADVOCATE_CAPABILITY_DISABLED_P2`**, **`422 INCENTIVIZED_PUBLIC_REVIEW_OR_GATING_FORBIDDEN`** (FTC `16 CFR 465` / Google GBP), `422 OPEN_RECOVERY_OR_CALLBACK_REFUSED` (`CX-U14`, `CX-U15`), `422 RECIPIENT_INACTIVE_OR_SCOPE_MISMATCH` (`C14-P06`), `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE`, `423 RESOURCE_LOCKED_BY_LEGAL_HOLD`, `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` (`INT26`). |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `DB03`): `M09.Finance_Periods (FOR KEY SHARE qua C09-P08, khi chạm sổ COMMISSION)` $\rightarrow$ `Referral_Codes (FOR UPDATE, UUID ASC)` $\rightarrow$ `Referrals (FOR UPDATE, UUID ASC)` $\rightarrow$ `Referral_Attribution_Locks (FOR UPDATE, UUID ASC)` $\rightarrow$ `Referral_Payout_Batches (FOR UPDATE, UUID ASC)` $\rightarrow$ `Referral_Payout_Batch_Items (FOR UPDATE, UUID ASC)` $\rightarrow$ `Referral_Disputes (FOR UPDATE, UUID ASC)` $\rightarrow$ `Loyalty_Accounts (FOR UPDATE, UUID ASC)` $\rightarrow$ `Loyalty_Point_Reservations (FOR UPDATE, UUID ASC)` $\rightarrow$ `Advocate_Review_Attestations (FOR UPDATE, UUID ASC)`. **`INV-26` Ủy quyền Outbound & PG Atomic Sweepers (`BLK-M05-03/05`, `GM5-03`):** mọi lệnh chi ngân hàng `P1` hoặc gửi thông báo ngoài đều ủy quyền qua `C19-P02` (`risk_class = 'PAYMENT_EXECUTION' \| 'PAID_ZBS_TEMPLATE' \| 'STANDARD_MESSAGE'`, `allow_auto_retry = false` cho chi tiền/ZBS), nơi `M19` thực thi `lease_token` CAS `3` pha + Bảng Quyết định Reaper `8` nhánh (`INV-26`); trạng thái `UNKNOWN_OUTCOME` trên chi trả khóa cứng `PAYOUT_LOCKED_UNKNOWN_OUTCOME` (`ttl_auto_release_forbidden = true`, mở khóa bắt buộc qua `M23-F04 REFERRAL_UNKNOWN_OUTCOME_OVERRIDE`). Các sweeper hết hạn giữ chỗ điểm và lô `FIFO` (`P2`, đăng ký qua `C24-P04 task_type = 'M05_LOYALTY_EXPIRY_SWEEP'`) chạy trong `1` giao dịch PostgreSQL ngắn nguyên tử trên `Lane 3`. |
| **8. Idempotency** | Mọi cổng ghi (`C05-P02..P08`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa): gửi lại cùng `(tenant_id, workspace_id, idempotency_key)` + cùng `request_hash` trả **`200 OK`** (`idempotent_replay = true`); cùng key khác `request_hash` trả **`409 IDEMPOTENCY_PAYLOAD_MISMATCH`** (`INV-09`, `INV-28`). Cấp sổ cái & liên kết lô khóa cứng `UNIQUE (tenant_id, workspace_id, source_allocation_id, attribution_lock_id, entry_type)`, `UNIQUE (tenant_id, workspace_id, reversed_allocation_id, attribution_lock_id)` (`M05-AC02`, `U23-R`), partial `UNIQUE (tenant_id, workspace_id, reward_ledger_entry_id) WHERE item_status <> 'CANCELLED'` trên `Referral_Payout_Batch_Items` (chống `Double-Payout`), cùng cặp `UNIQUE` tương ứng trên `Loyalty_Ledger` (`U23-L`). **Công thức `UUIDv5` chuyển `idempotency_key` sang `C19-P02` / `C23-P03` (`AUD-W5-L01`, `GM5-06`):** khi `M05` gọi `C19-P02 EnqueueOutboundIntent` (nhận `uuid`), tính tất định `idempotency_key = UUIDv5(NAMESPACE_M05_OUTBOUND, tenant_id \|\| ':' \|\| workspace_id \|\| ':' \|\| source_domain_ref \|\| ':' \|\| source_resource_id \|\| ':' \|\| m05_idempotency_key)` (mang kèm `domain_send_guard: {referral_id, attestation_id?}` cho `m05_referral / m05_advocacy`); khi gọi `C23-P03` (nhận `uuid`), tính tất định `idempotency_key = UUIDv5(NAMESPACE_M05_EVENT, tenant_id \|\| ':' \|\| workspace_id \|\| ':' \|\| event_type \|\| ':' \|\| m05_idempotency_key)`. |
| **9. Transaction** | Mọi biến đổi trạng thái trên `9` bảng `Nhóm A` của `M05` được ghi nguyên tử cùng bút toán trên `2` bảng `Nhóm C` (`Referral_Reward_Ledger`, `Loyalty_Ledger`), `M23.Audit_Logs`, sự kiện miền vào `M23.Internal_Outbox_Events` (`Lane 2`) và (khi phát ra kênh ngoài) bản ghi `M19.Outbound_Intents` qua `C19-P02` trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). |
| **10. Compatibility** | SemVer `1.0.0` (`schema_version = "1.0"`). Đã đồng bộ `2` chiều (`[PENDING-BACKSYNC] = 0`) với các cặp Contract + Module Wave 1–4 & Wave 5 (`C01/M01`, `C02/M02`, `C04/M04`, `C06/M06`, `C07/M07`, `C08/M08`, `C09/M09`, `C10/M10`, `C12/M12`, `C14/M14`, `C18/M18`, `C19/M19`, `C20/M20`, `C23/M23`, `C24/M24`) qua [CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT.md](../changes/archive/CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT.md), `CR-20261204-M06-AI-COPILOT-ALIGNMENT`, `CR-20261204-M18-BI-REPORTING-ALIGNMENT` và `CR-20261205-WAVE5-CLOSING-ALIGNMENT` (`DEC-20261205-WAVE5-GRILL-ME`), giữ tuyệt đối **`0` dòng chỉnh sửa trên `00-master/` và bộ ba `SL01`, `M16`, `C16`** tới Bước `20b` Đầu Wave 6. |
| **11. Audit/privacy** | (1) `Referral_Reward_Ledger` và `Loyalty_Ledger` thuộc **`Nhóm C Append-Only`**: áp **`Redact-Before-Insert`** (chỉ lưu UUID, mã chứng từ và số tiền/điểm), có `occurred_at`, `received_at`, `correlation_id`, cấm tuyệt đối các cột sửa/xóa mềm và tước vĩnh viễn `UPDATE/DELETE` đối với mọi runtime role kể cả `privacy_erasure_system_role` (`ADR-004`). (2) Bốn bảng `M05.Referrals`, `M05.Referral_Payout_Batches`, `M05.Referral_Disputes` và `M05.Advocate_Review_Attestations` thuộc **`Nhóm A Content-Immutable / Scrubbable` (`INV-27`, `GM5-03`)**: khi nhận `M20.SubjectErasureExecuted`, **tức thì (bất kể `cardinality(active_legal_hold_ids) > 0` hay hạn `CONTRACT_ACCOUNTING`)** hạ **`rag_grounding_allowed = false`** trên `Advocate_Review_Attestations` và gọi **`C19-P07 (caller_module = 'M05')`** hủy mọi lời mời đang chờ pre-socket; với phần scrub văn bản, nếu vướng `active_legal_hold_ids[]` hoặc `CONTRACT_ACCOUNTING` thì ghi `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`, còn khi hết hạn giữ thì duy nhất `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng **`SELECT ... FOR UPDATE`** với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])`, scrub sạch PII trên các cột ghi chú/trích dẫn (riêng `Referral_Disputes.dispute_summary_redacted` (`NN`) scrub thành **`'[REDACTED_BY_PRIVACY_ERASURE]'`**), nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc & số tiền/điểm kế toán, và tính riêng `redacted_content_sha256`. (3) Khi nhận `M20.LegalHoldChanged` (`REFERRAL_CODE \| REFERRAL \| REFERRAL_ATTRIBUTION_LOCK \| REFERRAL_PAYOUT_BATCH \| REFERRAL_DISPUTE \| LOYALTY_ACCOUNT \| LOYALTY_POINT_RESERVATION \| ADVOCATE_REVIEW_ATTESTATION`), cập nhật `active_legal_hold_ids uuid[]` trên `9` bảng `Nhóm A` (`Referral_Payout_Batch_Items` đồng bộ theo `REFERRAL_PAYOUT_BATCH`) và quét xóa bù `pending_erasure_ledger_ids[]` khi mảng hold về `0`. |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `16` ca (`C05-CT01..C05-CT16` ánh xạ sang `M05-T01..M05-T18`, tách bạch rõ `C05-CT15` `200 OK` Idempotent Replay khỏi `C05-CT16` `409 Conflict` theo `INV-28`) tại Mục `4`, toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Cổng / Lệnh (`Ports / Commands` — `C05-P01` .. `C05-P08`)

| Mã Cổng | Tên Giao diện (`Port / Command`) | Phân loại | Allowed Callers | Mục đích Nghiệp vụ Cốt lõi |
| :--- | :--- | :--- | :--- | :--- |
| `C05-P01` | `QueryAuthorizedReferralLoyaltyAndAdvocacyContext` | Query (`RO`) | Nhân sự `AGENCY` theo scope `C14`, `PORTAL_CLIENT` (mở từ `SL08+`, chỉ hồ sơ của mình; `SL07A` chạy `AGENCY`-Only), `M06` & `M18` `SERVICE_PRINCIPAL` | Truy vấn hồ sơ giới thiệu, lô chi, số dư điểm `P2` và danh sách chứng thư Case Study được phép đưa vào `M06` RAG (`Master L728`); ép `Non-Disclosure` với `PORTAL_CLIENT` (`DISPUTED -> UNDER_REVIEW`, `REJECTED -> NOT_ELIGIBLE_PER_PROGRAM_POLICY`). |
| `C05-P02` | `SubmitReferralAndManageCode` | Command (`RW`) | `MARKETING_SPECIALIST`, `SALES_OPS` (`SL07A AGENCY-Only`), `PORTAL_CLIENT` (mở từ `SL08+`), `M05` `SERVICE_PRINCIPAL` | Cấp/thu hồi `Referral_Codes`, khai báo `Referrals`; resolve default `(agency_workspace_id, branch_id, business_line_id)` trên máy chủ và chuyển ngữ cảnh `M05 SERVICE_PRINCIPAL` trước khi gọi `C01-P01`/`C02-P01 (REFERRAL)`, giữ `PENDING_VERIFICATION` khi thiếu bằng chứng và báo `C24-P02` (`0` chạm `C16`). |
| `C05-P03` | `EvaluateReferralEligibilityAndResolveDispute` | Command (`RW`) | `M05` `SERVICE_PRINCIPAL`, `DATA_STEWARD`, `FINANCE_APPROVER` | Gọi `C01-P02 (include_anti_fraud_signals = true)` chạy cổng chống gian lận `3` mức (vòng tròn `k <= 5`, `has_shared_hotline` `Master L675`, khách cũ/Deal mở `M05-AC01`) và mở/giải quyết `Referral_Disputes`. |
| `C05-P04` | `LockReferralAttributionAndIssueBenefitToken` | Command (`RW`) | `M05` `SERVICE_PRINCIPAL` (từ `C08`), **`M07` (`SERVICE_PRINCIPAL` — `M07-F02` bán mới & `C07-P03`)**, `FINANCE_ACCOUNTING`, `MARKETING_SPECIALIST` | Cấp `benefit_grant_token` tiền hợp đồng (`contract_id = null` ngay khi `referral_id = ELIGIBLE`), xác thực/ràng buộc `VERIFY_AND_BIND_BENEFIT_TOKEN` cho `M07` (dùng chung `Referral P1` & `Loyalty P2`, chống dùng trùng `2` Báo giá), chụp bất biến `Referral_Attribution_Locks` (`contract_id NN`), điều phối 2 tuyến nội bộ (`C10-P02 REFERRAL`) vs ngoài (`C10-P02 RESERVE_EXTERNAL_REFERRAL_CAP`, `shares = []`). |
| `C05-P05` | `ManageReferralPayoutBatchAndReversal` | Command (`RW`) | `M05` `SERVICE_PRINCIPAL` (từ `C09`), `FINANCE_ACCOUNTING`, `FINANCE_APPROVER` | Ghi thưởng từ thực thu `Scope 2` (`business_line_id = null`, mở thông Retainer 12 tháng), quản lý `active_refund_hold_ids[]` (gỡ trên cả `CONFIRMED \| RELEASED_REJECTED`), gom lô qua `Referral_Payout_Batch_Items` chống `Double-Payout`, khóa kỳ `C09-P08 (COMMISSION)`, duyệt `C23-P02`, xác nhận `PAID` bằng UNC + `Assets CLEAN`, khóa `UNKNOWN_OUTCOME` (`REFERRAL_UNKNOWN_OUTCOME_OVERRIDE`) và đảo pro-rata `1` lần / `CLAWBACK_ADJUSTMENT`. |
| `C05-P06` | `ManageLoyaltyPointsReservationAndRedemption` | Command (`RW`) | `PORTAL_CLIENT` (`P2`), `MARKETING_SPECIALIST`, `M05` `SERVICE_PRINCIPAL` (`Lane 2/3` `M05_LOYALTY_EXPIRY_SWEEP`) | Khóa dưới `ENABLE_M05_LOYALTY_POINTS_P2 = OFF` ở `SL06–SL07A/B` (`M05-AC03`); ở `P2` khóa dòng `Loyalty_Accounts (SELECT ... FOR UPDATE)` thực thi `Reserve-Before-Redeem` + `FIFO` (`M05-AC04`), tự `RELEASED` giữ chỗ khi `REVERSE_POINTS_ON_REFUND`, `MERGE_TRANSFER` (`target_loyalty_account_id`) & `point_debt_balance` (`U23-L`). |
| `C05-P07` | `ManageAdvocateReviewAndCaseStudyAttestation` | Command (`RW`) | `MARKETING_SPECIALIST`, `CX_SPECIALIST`, `PORTAL_CLIENT` (`P2`), `M05` `SERVICE_PRINCIPAL` | Khóa dưới `ENABLE_M05_ADVOCATE_REVIEWS_P2 = OFF` ở `SL06–SL07A/B`; ở `P2` chặn cứng thưởng sao & `review gating` (FTC/GBP), quản lý chứng thư hạt mịn và thu hồi tức thì cờ `M06` RAG + hủy pre-socket `C19-P07` bất kể `active_legal_hold_ids[]`. |
| `C05-P08` | `QueryReferralPeriodCloseReadiness` & `TransferReferralOwnership` | Query + Command | `M09` (`C09-P06` Close `COMMISSION`), `M14` (`M14-F06` Offboarding), `OPS_ADMIN`, `FINANCE_APPROVER` | Kiểm tra sẵn sàng đóng sổ kỳ `COMMISSION` tức thời trong DB (`0` I/O ngoài) cho `C09-P06`, và bàn giao `2` pha chủ xử lý `Referrals / Disputes / Attestations` (có kiểm `expected_permission_version`) cho `M14-F06` giữ nguyên người hưởng thưởng lịch sử. |

---

### 2.1. `C05-P01` — `QueryAuthorizedReferralLoyaltyAndAdvocacyContext` (`Query RO` — `M05-F01..07`, Advocacy & `M06` RAG)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN — trusted from M14.BindDbTransactionContext)",
  "workspace_id": "uuid (NN — AGENCY or CLIENT per M14)",
  "legal_entity_id": "uuid (NN)",
  "branch_id": "uuid | null",
  "caller_principal_id": "uuid (NN)",
  "caller_actor_type": "enum(INTERNAL_STAFF | PORTAL_CLIENT | M06_AI_SERVICE_PRINCIPAL | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "query_mode": "enum(REFERRAL_DETAIL | PAYOUT_BATCH_DETAIL | LOYALTY_SUMMARY_P2 | M06_APPROVED_ATTESTATIONS_P2, NN)",
  "referral_id": "uuid | null",
  "payout_batch_id": "uuid | null (404 if caller_actor_type = PORTAL_CLIENT)",
  "contact_id": "uuid | null",
  "account_id": "uuid | null",
  "required_attestation_scopes": [
    "enum(LOGO | QUOTE_TEXT | METRICS | PERSONAL_IDENTITY)"
  ],
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "bopla_projection_tier": "enum(AGENCY_FULL | AGENCY_MASKED | PORTAL_REFERRER_NON_DISCLOSURE | M06_RAG_APPROVED_ATTESTATION_ONLY, NN)",
  "referral_view": {
    "referral_id": "uuid | null",
    "referral_number": "string | null",
    "internal_status": "string | omitted (omitted for PORTAL_CLIENT)",
    "internal_decision_reason_code": "string | omitted (omitted for PORTAL_CLIENT per BLK-M05-02)",
    "external_portal_status_code": "enum(SUBMITTED | UNDER_REVIEW | NOT_ELIGIBLE_PER_PROGRAM_POLICY | REWARD_QUALIFIED | REWARD_PAID, NN)",
    "beneficiary_route": "enum(INTERNAL_M10_COMMISSION_POOL | EXTERNAL_M05_REWARD_LEDGER) | omitted",
    "payable_reward_amount": "decimal_string | omitted",
    "paid_reward_amount": "decimal_string | null",
    "row_version": "integer (NN)"
  },
  "loyalty_summary_p2": {
    "loyalty_account_id": "uuid | null",
    "available_points": "integer >= 0",
    "active_reserved_points": "integer >= 0",
    "point_debt_balance": "integer >= 0"
  },
  "approved_attestations_p2": [
    {
      "attestation_id": "uuid (NN)",
      "attestation_status": "enum(ACTIVE_ATTESTED, NN)",
      "rag_grounding_allowed": "boolean (always true in M06_APPROVED_ATTESTATIONS_P2)",
      "permitted_usage_scopes": [
        "enum(LOGO | QUOTE_TEXT | METRICS | PERSONAL_IDENTITY)"
      ],
      "sanitized_quote_or_metrics_text": "string (filtered strictly by permitted_usage_scopes)"
    }
  ]
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "branch_id": null,
  "caller_principal_id": "44444444-4444-4444-8444-444444444444",
  "caller_actor_type": "PORTAL_CLIENT",
  "expected_permission_version": 12,
  "query_mode": "REFERRAL_DETAIL",
  "referral_id": "55555555-5555-4555-8555-555555555555",
  "payout_batch_id": null,
  "contact_id": "66666666-6666-4666-8666-666666666666",
  "account_id": null,
  "required_attestation_scopes": [
    "QUOTE_TEXT"
  ],
  "correlation_id": "77777777-7777-4777-8777-777777777777"
}
```

---

### 2.2. `C05-P02` — `SubmitReferralAndManageCode` (`Command RW` — `M05-F01`, `SL07A AGENCY-Only`; `PORTAL_CLIENT` từ `SL08`)

> **Quy tắc Scope & Chuyển Ngữ cảnh Máy chủ (`GM5-03`, `AUD-W5-C06`):** Trước khi gọi hạ lưu `C01-P01 UpsertAuthorizedContactOrAccount` hoặc `C02-P01 IntakeLeadFromChannel (source_channel = 'REFERRAL')`, tầng máy chủ `C05-P02` bắt buộc resolve đầy đủ giá trị mặc định không-null `(agency_workspace_id, branch_id, business_line_id)` từ `Referral_Codes` / cấu hình mặc định tenant–chi nhánh (`M14`/`M23`) và **chuyển ngữ cảnh thực thi sang `M05 SERVICE_PRINCIPAL`** (tuyệt đối không đẩy `branch_id = null` / `business_line_id = null` hay caller `PORTAL_CLIENT` trực tiếp vào `C01-P01`/`C02-P01`). Tại `SL07A`, lời gọi từ `PORTAL_CLIENT` trả `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE` (mở từ `SL08` theo `GM5-08`).

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN — resolved server-side to agency_workspace_id before C01-P01/C02-P01)",
  "legal_entity_id": "uuid (NN)",
  "branch_id": "uuid | null (if null, server resolves non-null default branch_id before C01-P01/C02-P01)",
  "business_line_id": "uuid | null (if null, server resolves non-null default business_line_id before C01-P01/C02-P01)",
  "actor_principal_id": "uuid (NN — server switches context to M05 SERVICE_PRINCIPAL before C01-P01/C02-P01)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN — SHA-256 canonical payload)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(CREATE_CODE | DEACTIVATE_CODE | SUBMIT_REFERRAL | ATTACH_SOURCE_EVIDENCE, NN)",
  "intake_mode": "enum(LIVE | CUTOVER_INFLIGHT | BACKFILL_HISTORY, NN — BACKFILL_HISTORY suppresses reward)",
  "referral_code": "string(64) | null",
  "referrer_kind": "enum(REFERRER_INTERNAL | REFERRER_EXTERNAL_CONTACT | REFERRER_EXTERNAL_PARTNER, NN)",
  "referrer_user_id": "uuid | null (NN when REFERRER_INTERNAL)",
  "referrer_contact_id": "uuid | null (NN when EXTERNAL)",
  "referrer_account_id": "uuid | null",
  "buyer_business_model": "enum(B2B | B2C, NN — U05 supports B2C without fake Account)",
  "buyer_contact_id": "uuid | null",
  "buyer_raw_contact_hint": {
    "display_name": "string(200) (NN when buyer_raw_contact_hint != null; entire buyer_raw_contact_hint object is nullable / null valid when operation IN (CREATE_CODE, DEACTIVATE_CODE, ATTACH_SOURCE_EVIDENCE))",
    "phone_e164": "string(32) | null",
    "email_normalized": "string(254) | null",
    "source_channel_summary": "string(200) (NN — 3-field quick intake)"
  },
  "buyer_account_id": "uuid | null",
  "source_evidence_asset_version_id": "uuid | null (M23.Asset_Versions; null keeps PENDING_VERIFICATION)",
  "source_evidence_note": "string(1000) | null",
  "expected_row_version": "integer | null"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "referral_code_id": "uuid | null",
  "referral_id": "uuid | null",
  "referral_number": "string | null",
  "status": "enum(ACTIVE | REVOKED | SUBMITTED | PENDING_VERIFICATION, NN)",
  "linked_m02_lead_id": "uuid | null (created via C02-P01 source_channel = REFERRAL when LIVE)",
  "reward_preview_amount": "decimal_string (always 0.00 at intake)",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)",
  "processed_at": "timestamptz (UTC ISO-8601 NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "branch_id": "88888888-8888-4888-8888-888888888888",
  "business_line_id": null,
  "actor_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": 12,
  "idempotency_key": "m05-submit-ref-20261123-0001",
  "request_hash": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "operation": "SUBMIT_REFERRAL",
  "intake_mode": "LIVE",
  "referral_code": "PARTNER-ALPHA-2026",
  "referrer_kind": "REFERRER_EXTERNAL_PARTNER",
  "referrer_user_id": null,
  "referrer_contact_id": "66666666-6666-4666-8666-666666666666",
  "referrer_account_id": "99999999-9999-4999-8999-999999999999",
  "buyer_business_model": "B2C",
  "buyer_contact_id": null,
  "buyer_raw_contact_hint": {
    "display_name": "Nguyen Minh Tam",
    "phone_e164": "+84909123456",
    "email_normalized": null,
    "source_channel_summary": "Gioi thieu truc tiep qua hoi thao doi tac"
  },
  "buyer_account_id": null,
  "source_evidence_asset_version_id": null,
  "source_evidence_note": "Chua dinh kem email xac nhan, bo sung trong ngay",
  "expected_row_version": null
}
```

---

### 2.3. `C05-P03` — `EvaluateReferralEligibilityAndResolveDispute` (`Command RW` — `M05-F02`, `M05-F06`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(EVALUATE_ELIGIBILITY | OPEN_DISPUTE | RESOLVE_DISPUTE, NN)",
  "referral_id": "uuid (NN)",
  "referral_dispute_id": "uuid | null (NN when RESOLVE_DISPUTE)",
  "expected_row_version": "integer >= 1 (NN)",
  "max_ring_graph_depth": "integer (NN — fixed <= 5 per BLK-M05-02)",
  "dispute_reason_category": "enum(EXISTING_CUSTOMER_OR_DEAL_CLASH | SHARED_HOTLINE_VERIFICATION | RELATED_PARTY_REVIEW | POST_MERGE_SELF_REFERRAL_DETECTED | PAYOUT_OR_CLAWBACK_CONTEST) | null",
  "resolution_decision": "enum(APPROVE_ELIGIBLE | REJECT_INELIGIBLE) | null",
  "evidence_asset_version_id": "uuid | null (required CLEAN when APPROVE_ELIGIBLE override)",
  "m23_approval_request_id": "uuid | null (required APPROVED for override in TEAM mode)",
  "rationale_summary": "string(1000) (NN)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "referral_id": "uuid (NN)",
  "eligibility_status": "enum(ELIGIBLE | REJECTED | DISPUTED | PENDING_VERIFICATION, NN)",
  "internal_decision_reason_code": "enum(CLEAN_NEW_CUSTOMER | SELF_REFERRAL_FORBIDDEN | SAME_ACCOUNT_OR_TAX_CODE | CIRCULAR_REFERRAL_RING_DETECTED | SHARED_HOTLINE_IDENTITY_REQUIRED | EXISTING_CUSTOMER_OR_ACTIVE_DEAL_CLASH | POST_MERGE_SELF_REFERRAL_DETECTED | DISPUTE_RESOLVED_ELIGIBLE | DISPUTE_RESOLVED_REJECTED, NN)",
  "external_portal_status_code": "enum(UNDER_REVIEW | NOT_ELIGIBLE_PER_PROGRAM_POLICY | REWARD_QUALIFIED, NN)",
  "referral_dispute_id": "uuid | null",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "actor_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": 12,
  "idempotency_key": "m05-eval-elig-20261123-0002",
  "request_hash": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "operation": "EVALUATE_ELIGIBILITY",
  "referral_id": "55555555-5555-4555-8555-555555555555",
  "referral_dispute_id": null,
  "expected_row_version": 1,
  "max_ring_graph_depth": 5,
  "dispute_reason_category": null,
  "resolution_decision": null,
  "evidence_asset_version_id": null,
  "m23_approval_request_id": null,
  "rationale_summary": "Chay cong kiem tra dieu kien hop le 3 muc M05-F02"
}
```

---

### 2.4. `C05-P04` — `LockReferralAttributionAndIssueBenefitToken` (`Command RW` — `M05-F03`, Allowed Callers gồm `M07`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN — M05/M07 SERVICE_PRINCIPAL, FINANCE_ACCOUNTING or MARKETING_SPECIALIST)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(LOCK_ATTRIBUTION | AMEND_ATTRIBUTION_WITH_APPROVAL | ISSUE_BENEFIT_TOKEN | VERIFY_AND_BIND_BENEFIT_TOKEN | RELEASE_BENEFIT_TOKEN, NN)",
  "referral_id": "uuid | null (NN when LOCK_ATTRIBUTION | AMEND_ATTRIBUTION_WITH_APPROVAL | ISSUE_BENEFIT_TOKEN; null allowed when VERIFY_AND_BIND_BENEFIT_TOKEN | RELEASE_BENEFIT_TOKEN targets a Loyalty P2 token)",
  "contract_id": "uuid | null (NN when LOCK_ATTRIBUTION | AMEND_ATTRIBUTION_WITH_APPROVAL; null valid for pre-contract ISSUE_BENEFIT_TOKEN on ELIGIBLE referral, VERIFY_AND_BIND_BENEFIT_TOKEN, RELEASE_BENEFIT_TOKEN)",
  "quote_id": "uuid | null (NN when VERIFY_AND_BIND_BENEFIT_TOKEN — binds token atomically to 1 M07 Quote to prevent double-use across 2 quotes)",
  "benefit_grant_token": "string(96) | null (NN when VERIFY_AND_BIND_BENEFIT_TOKEN | RELEASE_BENEFIT_TOKEN — shared across Referral P1 & Loyalty P2)",
  "order_id": "uuid | null",
  "expected_row_version": "integer >= 1 | null (NN when LOCK_ATTRIBUTION | AMEND_ATTRIBUTION_WITH_APPROVAL | ISSUE_BENEFIT_TOKEN)",
  "issue_buyer_benefit_token": "boolean (NN — token still requires M07 QUOTE_DISCOUNT_EXCEPTION)",
  "m23_override_approval_id": "uuid | null (NN when AMEND_ATTRIBUTION_WITH_APPROVAL)",
  "reason": "string(500) (NN)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "referral_id": "uuid | null",
  "attribution_lock_id": "uuid | null (null when PENDING_POLICY_FAIL_CLOSED or standalone Loyalty P2 token)",
  "lock_version": "integer >= 0 (NN — 0 when PENDING_POLICY_FAIL_CLOSED or standalone Loyalty P2 token)",
  "lock_status": "enum(PRE_CONTRACT_TOKEN_ISSUED | LOCKED_ACTIVE | PENDING_POLICY_FAIL_CLOSED | SUPERSEDED_BY_AMENDMENT | VOIDED_ON_CONTRACT_CANCEL) | null (null when standalone Loyalty P2 token)",
  "beneficiary_route": "enum(INTERNAL_M10_COMMISSION_POOL | EXTERNAL_M05_REWARD_LEDGER) | null",
  "direct_payout_in_m05_allowed": "boolean (NN — false when INTERNAL_M10_COMMISSION_POOL)",
  "c10_commission_pool_id": "uuid | null (synced via C10-P02 LOCK_POOL_SHARES for INTERNAL or operation = RESERVE_EXTERNAL_REFERRAL_CAP with shares = [] for EXTERNAL)",
  "external_referral_pool_reserved_ratio": "decimal_string | null (sent via C10-P02 operation = RESERVE_EXTERNAL_REFERRAL_CAP, shares = [] for PERCENT_ELIGIBLE_SERVICE_NET)",
  "external_referral_fixed_cap_amount": "decimal_string | null (sent via C10-P02 operation = RESERVE_EXTERNAL_REFERRAL_CAP, shares = [] for FIXED_MILESTONE)",
  "currency_code": "string(3) | null (NN when external_referral_fixed_cap_amount is set)",
  "benefit_grant_token": "string(96) | null",
  "bound_quote_id": "uuid | null (populated on VERIFY_AND_BIND_BENEFIT_TOKEN)",
  "benefit_grant_status": "enum(ISSUED | BOUND_TO_QUOTE | CONSUMED_ON_QUOTE | RELEASED_EXPIRED) | null",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "actor_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": 12,
  "idempotency_key": "m05-lock-attr-20261123-0003",
  "request_hash": "c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "operation": "LOCK_ATTRIBUTION",
  "referral_id": "55555555-5555-4555-8555-555555555555",
  "contract_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "quote_id": null,
  "benefit_grant_token": null,
  "order_id": null,
  "expected_row_version": 2,
  "issue_buyer_benefit_token": false,
  "m23_override_approval_id": null,
  "reason": "Khoa quyen huong gioi thieu khi hop dong M08 kich hoat ACTIVE"
}
```

---

### 2.5. `C05-P05` — `ManageReferralPayoutBatchAndReversal` (`Command RW` — `M05-F04`, `M05-F05`, `M05-F06`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "branch_id": "uuid | null",
  "business_line_id": "uuid | null (nullable — matches C09 AllocationCommittedOrReversed)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(POST_REWARD_FROM_ALLOCATION | APPLY_REFUND_HOLD_OR_REVERSAL | CREATE_PAYOUT_BATCH | SUBMIT_FOR_APPROVAL | APPROVE_PAYOUT_BATCH | CONFIRM_MANUAL_UNC_SETTLEMENT | DISPATCH_BANK_PAYOUT_P1 | RECONCILE_UNKNOWN_OUTCOME, NN)",
  "finance_period_id": "uuid (NN — verified OPEN via C09-P08 FOR_KEY_SHARE on COMMISSION)",
  "payout_batch_id": "uuid | null",
  "expected_row_version": "integer | null",
  "beneficiary_contact_id": "uuid | null (NN when CREATE_PAYOUT_BATCH)",
  "reward_ledger_entry_ids": [
    "uuid (NN non-empty list when CREATE_PAYOUT_BATCH; null on other operations — guarded by Referral_Payout_Batch_Items partial UNIQUE)"
  ],
  "allocation_event_ref": {
    "allocation_id": "uuid | null (object nullable on batch admin & refund hold commands; NN when POST_REWARD_FROM_ALLOCATION or REVERSE)",
    "entry_type": "enum(ALLOCATE | REVERSE) | null",
    "reversed_allocation_id": "uuid | null",
    "contract_id": "uuid | null",
    "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH) | null",
    "currency_code": "string(3) | null",
    "eligible_service_net": "decimal_string | null (Scope 2 realized service net)",
    "opening_balance_no_live_commission": "boolean | null",
    "source_occurred_at": "timestamptz | null (UTC)"
  },
  "refund_event_ref": {
    "refund_reservation_id": "uuid | null (object nullable except when APPLY_REFUND_HOLD_OR_REVERSAL handles M09.RefundReservedOrConfirmed)",
    "referral_id": "uuid | null",
    "refund_kind": "enum(ALLOCATED_REVERSAL | UNALLOCATED_SURPLUS) | null",
    "reservation_status": "enum(RESERVED | DISPATCHED_PENDING_P1 | UNKNOWN_OUTCOME | CONFIRMED | RELEASED_REJECTED) | null (adds id to Referrals.active_refund_hold_ids[] on RESERVED/DISPATCHED_PENDING_P1/UNKNOWN_OUTCOME; removes on BOTH CONFIRMED | RELEASED_REJECTED)"
  },
  "m23_approval_request_id": "uuid | null",
  "m23_approval_decision_id": "uuid | null (required APPROVED via M23-F04 REFERRAL_PAYOUT_BATCH_APPROVAL or REFERRAL_UNKNOWN_OUTCOME_OVERRIDE)",
  "bank_statement_reconcile_ref": "string(96) | null (required with CLEAN asset to reach PAID per Master L667)",
  "settlement_evidence_asset_version_id": "uuid | null (M23.Asset_Versions scan_status = CLEAN)",
  "unknown_outcome_resolution": "enum(CONFIRMED_BANK_DEBITED_PAID | CONFIRMED_NOT_DEBITED_RELEASE_TO_PAYABLE) | null"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "reward_ledger_entry_id": "uuid | null",
  "payout_batch_id": "uuid | null",
  "payout_batch_item_ids": [
    "uuid (created or updated Referral_Payout_Batch_Items ids)"
  ],
  "posting_outcome": "enum(POSTED_EARN | NO_OP_INELIGIBLE_BASIS | REFUND_HOLD_APPLIED | REFUND_HOLD_CLEARED | POSTED_OPEN_PERIOD_REVERSE | POSTED_CLAWBACK_ADJUSTMENT | BATCH_STATUS_UPDATED, NN)",
  "batch_status": "enum(DRAFT | PENDING_TAX_POLICY | PENDING_APPROVAL | APPROVED_PENDING_SETTLEMENT | PAYABLE | DISPATCHING_P1 | PAYOUT_LOCKED_UNKNOWN_OUTCOME | PAID | PAID_WITH_REVERSAL_OR_CLAWBACK | CANCELLED) | null",
  "reward_delta_amount": "decimal_string | null",
  "target_closed_period_id": "uuid | null (populated on CLAWBACK_ADJUSTMENT per CMO-U21)",
  "row_version": "integer >= 1 | null",
  "idempotent_replay": "boolean (NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "branch_id": "88888888-8888-4888-8888-888888888888",
  "business_line_id": null,
  "actor_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": 12,
  "idempotency_key": "m05-post-alloc-20261123-0004",
  "request_hash": "d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "operation": "POST_REWARD_FROM_ALLOCATION",
  "finance_period_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "payout_batch_id": null,
  "expected_row_version": null,
  "beneficiary_contact_id": null,
  "reward_ledger_entry_ids": null,
  "allocation_event_ref": {
    "allocation_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "entry_type": "ALLOCATE",
    "reversed_allocation_id": null,
    "contract_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "line_category": "SERVICE",
    "currency_code": "VND",
    "eligible_service_net": "100000000.00",
    "opening_balance_no_live_commission": false,
    "source_occurred_at": "2026-11-23T08:30:00Z"
  },
  "refund_event_ref": null,
  "m23_approval_request_id": null,
  "m23_approval_decision_id": null,
  "bank_statement_reconcile_ref": null,
  "settlement_evidence_asset_version_id": null,
  "unknown_outcome_resolution": null
}
```

---

### 2.6. `C05-P06` — `ManageLoyaltyPointsReservationAndRedemption` (`Command RW` — `M05-F07`, Khóa Cờ `P2`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(EARN_POINTS | RESERVE_POINTS | CONFIRM_REDEEM_FIFO | RELEASE_RESERVATION | EXPIRE_FIFO_LOTS | REVERSE_POINTS_ON_REFUND | MERGE_TRANSFER, NN — REVERSE_POINTS_ON_REFUND auto-releases open RESERVED holds inside SELECT ... FOR UPDATE before debiting posted_points_balance)",
  "loyalty_account_id": "uuid (NN — locked via SELECT ... FOR UPDATE)",
  "target_loyalty_account_id": "uuid | null (NN when operation = MERGE_TRANSFER — locked in UUID ASC order with loyalty_account_id)",
  "expected_row_version": "integer >= 1 | null (NN for human/interactive mutations; optional for Lane 3 sweeper M05_LOYALTY_EXPIRY_SWEEP)",
  "points_amount": "integer >= 1 | null (NN when EARN_POINTS | RESERVE_POINTS | CONFIRM_REDEEM_FIFO | REVERSE_POINTS_ON_REFUND; null valid when EXPIRE_FIFO_LOTS | RELEASE_RESERVATION | MERGE_TRANSFER)",
  "point_reservation_id": "uuid | null (NN when CONFIRM_REDEEM_FIFO or RELEASE_RESERVATION)",
  "target_benefit_kind": "enum(QUOTE_BENEFIT_TOKEN | PARTNER_REWARD_VOUCHER) | null",
  "source_allocation_id": "uuid | null",
  "reversed_allocation_id": "uuid | null (unique once per U23-L)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "loyalty_account_id": "uuid (NN)",
  "loyalty_ledger_entry_id": "uuid | null",
  "point_reservation_id": "uuid | null",
  "reservation_status": "enum(RESERVED | REDEEMED | RELEASED | EXPIRED_TTL) | null",
  "posted_points_balance": "integer >= 0 (NN)",
  "active_reserved_points": "integer >= 0 (NN)",
  "available_points": "integer >= 0 (NN — posted minus reserved, never negative per M05-AC04)",
  "point_debt_balance": "integer >= 0 (NN — tracks post-redeem refund clawback debt per U23-L)",
  "issued_benefit_grant_token": "string(96) | null",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "actor_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": 12,
  "idempotency_key": "m05-loyalty-resv-20261123-0005",
  "request_hash": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "operation": "RESERVE_POINTS",
  "loyalty_account_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  "target_loyalty_account_id": null,
  "expected_row_version": 3,
  "points_amount": 800,
  "point_reservation_id": null,
  "target_benefit_kind": "QUOTE_BENEFIT_TOKEN",
  "source_allocation_id": null,
  "reversed_allocation_id": null
}
```

---

### 2.7. `C05-P07` — `ManageAdvocateReviewAndCaseStudyAttestation` (`Command RW` — Mở rộng Advocacy, Khóa Cờ `P2`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(128) (NN)",
  "request_hash": "string(64) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(NOMINATE_FROM_M12 | SEND_INVITATION | RECORD_ATTESTATION_CONSENT | REVOKE_ATTESTATION, NN)",
  "attestation_id": "uuid | null",
  "referral_id": "uuid | null (optional link to Referrals per erDiagram)",
  "expected_row_version": "integer | null",
  "advocate_contact_id": "uuid (NN)",
  "advocate_account_id": "uuid | null",
  "source_m12_feedback_id": "uuid | null",
  "attestation_kind": "enum(CASE_STUDY_CONSENT | TESTIMONIAL_QUOTE | PUBLIC_REVIEW_INVITATION, NN)",
  "target_platform": "enum(INTERNAL_CASE_STUDY_RAG | AGENCY_WEBSITE | GOOGLE_MAPS_GBP | FACEBOOK_PAGE | PUBLIC_REVIEW_PLATFORM, NN)",
  "permitted_usage_scopes": [
    "enum(LOGO | QUOTE_TEXT | METRICS | PERSONAL_IDENTITY)"
  ],
  "reward_eligible": "boolean (NN — MUST be false for GOOGLE_MAPS_GBP, FACEBOOK_PAGE, PUBLIC_REVIEW_PLATFORM per FTC 16 CFR 465)",
  "review_gating_enabled": "boolean (NN — MUST always be false; true rejected with 422)",
  "signed_consent_asset_version_id": "uuid | null (required CLEAN for ACTIVE_ATTESTED)",
  "testimonial_quote_text": "string(2000) | null"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "attestation_id": "uuid (NN)",
  "attestation_status": "enum(INVITED | CONSENT_PENDING | ACTIVE_ATTESTED | REVOKED_WITHDRAWN | EXPIRED, NN)",
  "rag_grounding_allowed": "boolean (NN — immediately false on REVOKED_WITHDRAWN or M20.SubjectErasureExecuted regardless of active_legal_hold_ids[])",
  "cancelled_pre_socket_intent_ids": [
    "uuid (cancelled immediately via C19-P07 when revoked or erased regardless of active_legal_hold_ids[])"
  ],
  "external_takedown_due_at": "timestamptz | null (now + 72h SLA on REVOKED_WITHDRAWN per Law 91/2025/QH15 & Decree 356/2025/ND-CP)",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "actor_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": 12,
  "idempotency_key": "m05-adv-consent-20261123-0006",
  "request_hash": "f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "operation": "RECORD_ATTESTATION_CONSENT",
  "attestation_id": null,
  "referral_id": "55555555-5555-4555-8555-555555555555",
  "expected_row_version": null,
  "advocate_contact_id": "66666666-6666-4666-8666-666666666666",
  "advocate_account_id": "99999999-9999-4999-8999-999999999999",
  "source_m12_feedback_id": "abababab-abab-4bab-8bab-abababababab",
  "attestation_kind": "CASE_STUDY_CONSENT",
  "target_platform": "INTERNAL_CASE_STUDY_RAG",
  "permitted_usage_scopes": [
    "LOGO",
    "QUOTE_TEXT",
    "METRICS"
  ],
  "reward_eligible": false,
  "review_gating_enabled": false,
  "signed_consent_asset_version_id": "cdcdcdcd-cdcd-4dcd-8dcd-cdcdcdcdcdcd",
  "testimonial_quote_text": "Chien dich giup tang truong chuyen doi ben vung trong Q3."
}
```

---

### 2.8. `C05-P08` — `QueryReferralPeriodCloseReadiness` & `TransferReferralOwnership` (`Query RO + Command RW` — Đóng kỳ `C09-P06` & Offboarding `M14-F06`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "caller_principal_id": "uuid (NN — M09-F07, M14-F06 or OPS_ADMIN)",
  "expected_permission_version": "integer >= 1 | null (NN when mode = TRANSFER_OWNERSHIP under GUARDED_EXECUTION per ADR-003)",
  "mode": "enum(QUERY_PERIOD_CLOSE_READINESS | LIST_OPEN_ITEMS_FOR_PRINCIPAL | TRANSFER_OWNERSHIP, NN)",
  "finance_period_id": "uuid | null (NN when QUERY_PERIOD_CLOSE_READINESS for ledger_kind = COMMISSION)",
  "period_start": "date | null",
  "period_end": "date | null",
  "close_watermark": "string(128) | null",
  "offboarding_case_id": "uuid | null (NN when TRANSFER_OWNERSHIP)",
  "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER) | null",
  "from_user_id": "uuid | null",
  "target_custodian_or_recipient_id": "uuid | null",
  "expected_row_version_map": {
    "sample_item_id": "integer >= 1 (CAS guard per item on TRANSFER_OWNERSHIP -> 409 HANDOVER_ROW_VERSION_CONFLICT)"
  },
  "idempotency_key": "string(128) | null (NN when TRANSFER_OWNERSHIP)",
  "request_hash": "string(64) | null",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "period_close_readiness": {
    "ready_to_close": "boolean (NN — local DB check only, zero external I/O per FA03)",
    "pending_m09_watermark_count": "integer >= 0",
    "open_blocking_disputes_count": "integer >= 0",
    "unknown_outcome_payout_batches_count": "integer >= 0"
  },
  "offboarding_handover": {
    "rollup_buckets_used": [
      "enum(TASK | PENDING_APPROVAL)"
    ],
    "open_items": [
      {
        "item_id": "uuid",
        "source_subtype": "enum(REFERRAL_CASE_OWNER | REFERRAL_DISPUTE_STEWARD | ADVOCATE_ATTESTATION_STEWARD)",
        "rollup_bucket": "enum(TASK | PENDING_APPROVAL)",
        "row_version": "integer >= 1"
      }
    ],
    "open_items_count": "integer >= 0",
    "transferred_count": "integer >= 0",
    "historical_beneficiaries_preserved": "boolean (always true per CEO-U15)"
  },
  "idempotent_replay": "boolean (NN)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "caller_principal_id": "44444444-4444-4444-8444-444444444444",
  "expected_permission_version": null,
  "mode": "QUERY_PERIOD_CLOSE_READINESS",
  "finance_period_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "period_start": "2026-11-01",
  "period_end": "2026-12-01",
  "close_watermark": "wm-m23-outbox-20261130-9999",
  "offboarding_case_id": null,
  "handover_phase": null,
  "from_user_id": null,
  "target_custodian_or_recipient_id": null,
  "expected_row_version_map": null,
  "idempotency_key": null,
  "request_hash": null,
  "correlation_id": "77777777-7777-4777-8777-777777777777"
}
```

---

## 3. Domain Events (`Published` & `Subscribed`)

### 3.1. Event Envelope Chuẩn (`ADR-005` — Qua `M23-F12` Nội bộ `Lane 2`)

Mọi Published Event của `M05` bắt buộc mang đủ `6` trường envelope chuẩn: `event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id` (đã khử PII thô trước khi ghi Outbox):

```json
{
  "event_id": "uuid (NN — unique per emitted event)",
  "event_type": "string (NN — e.g. M05.ReferralRewardPostedOrReversed)",
  "schema_version": "string (NN — 1.0)",
  "tenant_id": "uuid (NN)",
  "occurred_at": "string (NN — ISO-8601 UTC)",
  "correlation_id": "uuid (NN)",
  "payload": {
    "workspace_id": "uuid (NN)",
    "legal_entity_id": "uuid (NN)",
    "referral_id": "uuid (NN)",
    "reward_ledger_entry_id": "uuid (NN)",
    "entry_type": "enum(EARN | REVERSE | CLAWBACK_ADJUSTMENT | PAYOUT_SETTLED_MARK | REFUND_HOLD_SET | REFUND_HOLD_CLEARED, NN)",
    "currency_code": "string(3) (NN)",
    "reward_delta_amount": "decimal_string (NN)"
  }
}
```

- **Ví dụ Event Payload (`Example`):**
```json
{
  "event_id": "efefefef-efef-4fef-8fef-efefefefefef",
  "event_type": "M05.ReferralRewardPostedOrReversed",
  "schema_version": "1.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "occurred_at": "2026-11-23T09:00:00Z",
  "correlation_id": "77777777-7777-4777-8777-777777777777",
  "payload": {
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "referral_id": "55555555-5555-4555-8555-555555555555",
    "reward_ledger_entry_id": "12121212-1212-4212-8212-121212121212",
    "entry_type": "EARN",
    "currency_code": "VND",
    "reward_delta_amount": "5000000.00"
  }
}
```

### 3.2. Danh sách Published Events (`6` Sự kiện trên `M23-F12` `Lane 2`)

| Event Name | Trigger | Outbox Lane (`ADR-005`) | Payload Trọng yếu | Consumers Bắt buộc |
| :--- | :--- | :--- | :--- | :--- |
| `M05.ReferralSubmittedOrEligibilityChanged` | Tạo mới `Referrals`, chuyển `PENDING_VERIFICATION \| ELIGIBLE \| ATTRIBUTION_LOCKED \| REJECTED \| DISPUTED` hoặc mở/đóng `Referral_Disputes` (`C05-P02`, `C05-P03`) | `M23-F12 (Lane 2)` | `workspace_id`, `referral_id`, `referral_number`, `referrer_kind`, `referrer_contact_id`, `buyer_contact_id` *(`uuid \| null` khi `PENDING_VERIFICATION`)*, `linked_m02_lead_id`, `eligibility_status`, `external_portal_status_code`, `cutover_origin_mode` | `M01` (`C01-P05` `REFERRAL`), `M02` (`C02`), `M04` (`C04`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M05.ReferralAttributionLockedOrAmended` | Chụp bất biến `Referral_Attribution_Locks` (`LOCKED_ACTIVE`) hoặc cấp/ràng buộc/nhả `benefit_grant_token` tiền hợp đồng (`C05-P04`) | `M23-F12 (Lane 2)` | `workspace_id`, `referral_id`, `attribution_lock_id`, `lock_version`, `contract_id` *(`uuid \| null`)*, `bound_quote_id`, `beneficiary_route`, `c10_commission_pool_id`, `external_referral_pool_reserved_ratio`, `external_referral_fixed_cap_amount`, `currency_code`, `benefit_grant_token`, `benefit_grant_status` | `M07` (`C07`), `M08` (`C08`), `M10` (`C10` — `U23-R`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M05.ReferralRewardPostedOrReversed` | Ghi bút toán Append-Only `EARN \| REVERSE \| CLAWBACK_ADJUSTMENT \| PAYOUT_SETTLED_MARK \| REFUND_HOLD_SET \| REFUND_HOLD_CLEARED` vào `Referral_Reward_Ledger` và đồng bộ mảng `Referrals.active_refund_hold_ids[]` (`C05-P05`, `0` `UPDATE` trên `Nhóm C`) | `M23-F12 (Lane 2)` | `workspace_id`, `legal_entity_id`, `referral_id`, `attribution_lock_id`, `reward_ledger_entry_id`, `entry_type`, `source_allocation_id`, `reversed_allocation_id`, `finance_period_id`, `target_closed_period_id`, `currency_code`, `eligible_service_net_basis`, `reward_delta_amount`, `active_refund_hold_ids[]` | `M09` (`C09`), `M10` (`C10`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M05.ReferralPayoutBatchStatusChanged` | Đổi trạng thái lô chi `Referral_Payout_Batches` & các mục `Referral_Payout_Batch_Items` (`DRAFT \| PENDING_TAX_POLICY \| PENDING_APPROVAL \| APPROVED_PENDING_SETTLEMENT \| PAYABLE \| DISPATCHING_P1 \| PAYOUT_LOCKED_UNKNOWN_OUTCOME \| PAID \| PAID_WITH_REVERSAL_OR_CLAWBACK \| CANCELLED`) (`C05-P05`) | `M23-F12 (Lane 2)` | `workspace_id`, `legal_entity_id`, `payout_batch_id`, `payout_batch_item_ids[]`, `batch_code`, `finance_period_id`, `batch_status`, `gross_payable_amount`, `withholding_tax_amount`, `net_disbursement_amount`, `bank_statement_reconcile_ref`, `paid_at` | `M09` (`C09`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M23` (`M23-F05`), `M24` (`M24-F05`, `M24-F06`) |
| `M05.LoyaltyPointsPostedOrReserved` | Biến động `EARN \| RESERVE \| REDEEM \| RELEASE \| EXPIRE \| REVERSE \| DEBT_OFFSET \| MERGE_OUT \| MERGE_IN` hoặc cập nhật `point_debt_balance` khi cờ `P2` bật (`C05-P06`) | `M23-F12 (Lane 2)` | `workspace_id`, `loyalty_account_id`, `contact_id`, `loyalty_ledger_entry_id`, `point_reservation_id`, `entry_type`, `points_delta`, `available_points`, `point_debt_balance`, `issued_benefit_grant_token` | `M01` (`C01-P05` `LOYALTY`), `M04` (`C04`), `M07` (`C07`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M05.AdvocateAttestationUpdatedOrRevoked` | Cấp mới, hết hạn hoặc thu hồi `Advocate_Review_Attestations` (`ACTIVE_ATTESTED \| REVOKED_WITHDRAWN \| EXPIRED`) khi cờ `P2` bật (`C05-P07`) | `M23-F12 (Lane 2)` | `workspace_id`, `attestation_id`, `advocate_contact_id`, `advocate_account_id`, `attestation_kind`, `target_platform`, `attestation_status`, `rag_grounding_allowed`, `permitted_usage_scopes[]`, `external_takedown_due_at` | `M01` (`C01-P05` `ADVOCACY`), `M04` (`C04`), **`M06` (`C06` — 2-Way Synced Wave 5 — `Master L728` thu hồi tức thì `AI_Knowledge_Chunks`)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M20` (`C20`), `M24` (`M24-F05`, `M24-F06`) |

### 3.3. Danh sách Subscribed Events (`37` Sự kiện Đối xứng 2 Chiều với `13` Module Nguồn)

| Nguồn & Event | Idempotency Key | Hành vi Tiêu thụ Bắt buộc tại `M05` | Lỗi / DLQ |
| :--- | :--- | :--- | :--- |
| `M01.ContactMerged` | `merge_journal_id` | Cập nhật con trỏ về `survivor_id` (giữ `origin_*_contact_id`); nếu `referrer` & `buyer` chập về cùng `survivor_id` thì bật `post_merge_self_referral_detected = true` (được ngoại lệ trong `CHECK` DB của `Referrals`), chuyển hồ sơ còn khoản chưa `PAID` sang `DISPUTED (POST_MERGE_SELF_REFERRAL_DETECTED)` (giữ nguyên các lô `PAID` và trạng thái `ATTRIBUTION_LOCKED`); gộp `Loyalty_Accounts` qua `MERGE_TRANSFER` (`MERGE_OUT / MERGE_IN`) cấm phép `OR` consent (`CX-U20`). | `M23-F12 DLQ` |
| `M01.ContactUnmerged` | `event_id` | Đánh dấu rà soát lại các `Referrals` / `Loyalty_Accounts` phát sinh sau `merged_at`, bảo toàn nguyên vẹn suppression & snapshot đã khóa (`CX-U20`). | `M23-F12 DLQ` |
| `M02.LeadCreated` | `event_id` | Liên kết `linked_m02_lead_id` cho Lead mang `source_channel = 'REFERRAL'` (chặn tự sinh thưởng nếu `intake_mode != 'LIVE'` `INT01`). | `M23-F12 DLQ` |
| `M02.LeadConvertedToDeal` | `conversion_key` | Gắn `linked_m02_deal_id` và tái kiểm va chạm Deal mở độc lập trên `M05-F02` (`M05-AC01`, `CMO-U26`). | `M23-F12 DLQ` |
| `M02.DealWonHandedOff` | `event_id` | Cập nhật tiến độ phễu giới thiệu (`is_paid = false` — tuyệt đối chưa ghi thưởng tiền mặt theo `INV-05`). | `M23-F12 DLQ` |
| `M02.DealLostOrReopened` | `event_id` | Đóng hoặc mở lại theo dõi cơ hội gắn với `Referrals` mà không xóa dấu vết giới thiệu. | `M23-F12 DLQ` |
| `M04.JourneyInstanceEnrolled` | `event_id` | Đồng bộ trạng thái hành trình chăm sóc người giới thiệu / lời mời Advocate (`P2`). | `M23-F12 DLQ` |
| `M04.JourneyInstanceCompletedOrExited` | `event_id` | Ghi nhận kết thúc/thoát nhánh mời Advocate hoặc nhắc bổ sung chứng cứ giới thiệu. | `M23-F12 DLQ` |
| `M04.AudienceSegmentRefreshed` | `event_id` | Cập nhật tập đối tượng đủ điều kiện mời chương trình giới thiệu/Advocate (`SL07A / P2`). | `M23-F12 DLQ` |
| `M07.QuoteAccepted` | `event_id` | Đánh dấu `benefit_grant_token` (đã bind qua `C05-P04 VERIFY_AND_BIND_BENEFIT_TOKEN` & duyệt `QUOTE_DISCOUNT_EXCEPTION`) chuyển sang `CONSUMED_ON_QUOTE` (vẫn `0` chi tiền thưởng cho tới khi thực thu `M09`). | `M23-F12 DLQ` |
| `M07.QuoteSuperseded` | `event_id` | Chuyển liên kết `benefit_grant_token` (`bound_quote_id`) sang revision mới hoặc nhả giữ chỗ điểm `P2` nếu revision mới bỏ ưu đãi. | `M23-F12 DLQ` |
| `M07.QuoteExpiredOrRejected` | `event_id` | Nhả `benefit_grant_token` (`RELEASED_EXPIRED`, gỡ `bound_quote_id`) và hoàn lại `Loyalty_Point_Reservations` (`P2`) nếu chưa dùng. | `M23-F12 DLQ` |
| `M07.QuoteLostOrVoided` | `event_id` | Hủy hiệu lực `benefit_grant_token` và giải phóng giữ chỗ điểm `P2` liên kết. | `M23-F12 DLQ` |
| `M08.ContractActivated` | `event_id` | Kích hoạt `C05-P04 LOCK_ATTRIBUTION (contract_id NN)` cho hồ sơ `ELIGIBLE` và chuyển `Referrals.status = 'ATTRIBUTION_LOCKED'` (bỏ qua tự động hóa nếu `suppress_automation_on_cutover = true`). | `M23-F12 DLQ` |
| `M08.ContractCancelledOrTerminated` | `event_id` | Hủy quyền hưởng chưa thực thu (`VOIDED_ON_CONTRACT_CANCEL` khi `VOID_BEFORE_EFFECTIVE`) và gắn cảnh báo kiểm tra nếu `dispute_active = true`. | `M23-F12 DLQ` |
| `M09.AllocationCommittedOrReversed` | `allocation_id + entry_type` | **Nguồn sổ cái duy nhất (`BLK-M05-03/04`, `GM5-03`):** `ALLOCATE` (`Scope 2`, `opening_balance_no_live_commission = false`, `business_line_id = null` hợp lệ) tính thưởng `M05-F04` liên tục cho mọi đợt Retainer 12 tháng (`Referrals.status = 'ATTRIBUTION_LOCKED'`) / tích điểm `P2`; `REVERSE` đảo pro-rata đúng `1` lần (`M05-AC02`, `U23-R`, `U23-L`, trong `P2` tự động `RELEASED` `Loyalty_Point_Reservations` đang `RESERVED` trong cùng `SELECT ... FOR UPDATE`) hoặc ghi `CLAWBACK_ADJUSTMENT` vào kỳ mở (`CMO-U21`). | `M23-F12 DLQ` |
| `M09.RefundReservedOrConfirmed` | `refund_reservation_id + reservation_status` | Với `ALLOCATED_REVERSAL` đang `RESERVED \| DISPATCHED_PENDING_P1 \| UNKNOWN_OUTCOME`: thêm `refund_reservation_id` vào mảng **`Referrals.active_refund_hold_ids uuid[]`** (`Nhóm A`) kèm ghi vết Append-Only `REFUND_HOLD_SET` (`0 VND`) vào `Referral_Reward_Ledger` (`Nhóm C` — tuyệt đối không `UPDATE` dòng cũ và cấm trừ sổ cái chống sai số `200%`); gỡ đúng `refund_reservation_id` khỏi `Referrals.active_refund_hold_ids[]` kèm ghi `REFUND_HOLD_CLEARED` trên **cả `CONFIRMED \| RELEASED_REJECTED`** (khớp `C09#L1051`, chống treo hold vĩnh viễn sau hoàn tiền một phần). | `M23-F12 DLQ` |
| `M09.FinancePeriodClosed` | `close_snapshot_id` | Đồng bộ trạng thái khóa sổ kỳ `COMMISSION` (`409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT` cho mọi bút toán trễ). | `M23-F12 DLQ` |
| `M10.PolicySnapshotAndPoolLocked` | `event_id` | Đồng bộ xác nhận `c10_commission_pool_id` và kiểm trần quỹ `HUNTER + REFERRAL` hai chiều trên `Referral_Attribution_Locks` (`U23-R`, `RESERVE_EXTERNAL_REFERRAL_CAP`). | `M23-F12 DLQ` |
| `M10.CommissionEntryPostedOrReversed` | `event_id` | Cập nhật trạng thái đối chiếu readonly cho tuyến nhân sự nội bộ (`INTERNAL_M10_COMMISSION_POOL`). | `M23-F12 DLQ` |
| `M12.FeedbackRecorded` | `feedback_id` | Khi `ENABLE_M05_ADVOCATE_REVIEWS_P2 = ON`: xét đề cử Promoter đã xác thực (`NPS >= 9` / `CSAT >= 4`, `cutover_origin_mode = 'LIVE'`, tôn trọng `CX-U14` & `allow_callback`). | `M23-F12 DLQ` |
| `M12.RecoveryCaseCreatedOrTriaged` | `event_id` | Cách ly ngay khách hàng đang có ca phục hồi khiếu nại mở khỏi danh sách mời Advocate/Testimonial (`CX-U14`). | `M23-F12 DLQ` |
| `M12.RecoveryCallbackRefusalRecorded` | `event_id` | Tuân thủ nghiêm `2` mức từ chối liên hệ (`CX-U15`, `GM4-04`) và gọi `C19-P07` hủy lời mời Advocate đang chờ trên kênh bị từ chối. | `M23-F12 DLQ` |
| `M12.RecoveryCaseVerifiedOrClosed` | `event_id` | Gỡ cờ cách ly khi ca phục hồi đóng thành công (hoặc bật lại cách ly nếu `REOPENED`). | `M23-F12 DLQ` |
| `M14.PermissionVersionBumped` | `event_id` | Vô hiệu hóa tức thì cache đọc quyền liên quan `M05` (`INV-25`, `ADR-003`). | `M23-F12 DLQ` |
| `M14.UserOffboardingLocked` | `event_id` | Khóa quyền duyệt/xử lý của nhân sự nghỉ việc trên `Referrals / Disputes`, chờ bàn giao qua `C05-P08` (`OC18`). | `M23-F12 DLQ` |
| `M14.WorkHandoverAssigned` | `event_id` | Chuyển `case_owner_user_id` / `assigned_steward_or_finance_id` / `steward_user_id` sang người nhận mới, giữ nguyên `100%` người hưởng thưởng lịch sử (`CEO-U15`). | `M23-F12 DLQ` |
| `M19.OutboundDispatchResulted` | `outbound_intent_id + status` | Với `m05_payout` (`PAYMENT_EXECUTION`, `allow_auto_retry = false`): nếu `UNKNOWN_OUTCOME` khóa cứng `PAYOUT_LOCKED_UNKNOWN_OUTCOME` (`INV-26`); cập nhật trạng thái gửi `m05_referral / m05_advocacy`. | `M23-F12 DLQ` |
| `M19.MessageReceiptUpdated` | `event_id` | Cập nhật trạng thái biên nhận thông báo giới thiệu / lời mời Advocate (`DELIVERED / FAILED / COMPLAINED`). | `M23-F12 DLQ` |
| `M20.EndpointSuppressed` | `event_id` | Chặn gửi lời mời Referral/Advocate mới, gọi `C19-P07 (caller_module = 'M05')` hủy lời mời chờ pre-socket (`INT17`), nhưng giữ mở kênh xử lý tranh chấp thưởng hợp lệ (`Master L675`). | `M23-F12 DLQ` |
| `M20.SubjectErasureExecuted` | `deletion_ledger_id` | **Tức thì (bất kể `active_legal_hold_ids[]` hay `CONTRACT_ACCOUNTING`)** hạ `rag_grounding_allowed = false` trên `Advocate_Review_Attestations` và gọi `C19-P07 (caller_module = 'M05')` hủy lời mời chờ pre-socket; với phần scrub văn bản, thực thi `INV-27` (`Lane 3 SELECT ... FOR UPDATE`) trên `4` bảng `Nhóm A Content-Immutable` (`Referrals`, `Referral_Payout_Batches`, `Referral_Disputes` — scrub `dispute_summary_redacted` thành `'[REDACTED_BY_PRIVACY_ERASURE]'` — `Advocate_Review_Attestations`), tôn trọng `CONTRACT_ACCOUNTING` / `Legal_Hold`, không chạm `2` bảng `Nhóm C`. | `M23-F12 DLQ` |
| `M20.LegalHoldChanged` | `event_id` | Đồng bộ `active_legal_hold_ids uuid[]` trên `9` bảng `Nhóm A` của `M05` (`Referral_Payout_Batch_Items` đồng bộ theo `REFERRAL_PAYOUT_BATCH`) và quét xóa bù `pending_erasure_ledger_ids[]` khi mảng hold về `0`. | `M23-F12 DLQ` |
| `M20.DataIncidentEscalated` | `event_id` | Tạm đóng băng xuất bản mới `Advocate_Review_Attestations` và trích xuất danh sách đối tác khi có sự cố dữ liệu `S1/S2`. | `M23-F12 DLQ` |
| `M23.ApprovalDecisionRecorded` | `approval_decision_id` | Áp dụng kết quả duyệt `REFERRAL_PAYOUT_BATCH_APPROVAL`, `REFERRAL_DISPUTE_RESOLUTION_APPROVAL`, `REFERRAL_ATTRIBUTION_OVERRIDE_APPROVAL` và **`REFERRAL_UNKNOWN_OUTCOME_OVERRIDE`** có kiểm CAS `row_version`. | `M23-F12 DLQ` |
| `M23.AssetScanStatusUpdated` | `asset_version_id + scan_status` | Mở khóa chứng từ UNC chi thưởng, bằng chứng nguồn giới thiệu và bản ký Case Study khi `scan_status == 'CLEAN'` (cách ly nếu `INFECTED`). | `M23-F12 DLQ` |
| `M23.FeatureFlagUpdated` | `event_id` | Đồng bộ trạng thái các cờ `ENABLE_M05_EXTERNAL_BANK_PAYOUT_P1`, `ENABLE_M05_LOYALTY_POINTS_P2`, `ENABLE_M05_ADVOCATE_REVIEWS_P2` (`WF-U04`). | `M23-F12 DLQ` |
| `M24.QueueBackpressureStateChanged` | `event_id` | Giãn nhịp sweeper hết hạn giữ chỗ điểm và lô `FIFO` (`C24-P04 task_type = 'M05_LOYALTY_EXPIRY_SWEEP'`) trên `Lane 3` khi hệ thống báo áp lực tải cao (`NFR04`). | `M23-F12 DLQ` |

---

## 4. Ma trận Kiểm thử Contract (`Not Run`)

| Mã Test | Loại (`Positive / Negative / Replay / Race`) | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Status / Evidence |
| :--- | :--- | :--- | :--- | :--- |
| `C05-CT01` | `Positive` | Tại `SL07A` (`AGENCY`-Only), gọi `C05-P02 (SUBMIT_REFERRAL, LIVE, branch_id = null, business_line_id = null)` thiếu tệp chứng cứ cho khách `B2C` (`U05`) | `200 OK`, server resolve default `(agency_workspace_id, branch_id, business_line_id)` & chuyển `M05 SERVICE_PRINCIPAL` trước `C01-P01`/`C02-P01 (REFERRAL)`, `status = 'PENDING_VERIFICATION'`, báo `C24-P02` (`0` chạm `C16`) | `Not Run` |
| `C05-CT02` | `Negative` | Đối tác `PORTAL_CLIENT` (`SL08+`) nộp giới thiệu khách cũ/Deal mở (`M05-AC01`) rồi gọi `C05-P01` khi đang `DISPUTED` (và sau khi `REJECTED`, cùng thử đọc `payout_batch_id` nội bộ) | Hồ sơ chuyển `DISPUTED`; `C05-P01` trả **`external_portal_status_code = 'UNDER_REVIEW'`** (chỉ chuyển `'NOT_ELIGIBLE_PER_PROGRAM_POLICY'` nếu bị `REJECTED`) che kín Deal; hỏi `payout_batch_id` nhận `404 RESOURCE_NOT_FOUND_OR_DENIED` | `Not Run` |
| `C05-CT03` | `Negative` | Gọi `C05-P03 (EVALUATE_ELIGIBILITY)` (dùng `C01-P02 include_anti_fraud_signals = true`) cho vòng tròn `A -> B -> C -> A` (`k <= 5`) / trùng `tax_code_hash_sha256` vs cặp `has_shared_hotline = true` (`Master L675`) | Vòng tròn/trùng MST trả `REJECTED (CIRCULAR_REFERRAL_RING_DETECTED / SAME_ACCOUNT_OR_TAX_CODE)`; `shared hotline` giữ `PENDING_VERIFICATION` không bác oan | `Not Run` |
| `C05-CT04` | `Positive` | Gọi `C05-P04 (LOCK_ATTRIBUTION)` khi `O07 = DRAFT` vs khi `O07 = ACTIVE` cho cả `REFERRER_INTERNAL` và `REFERRER_EXTERNAL_PARTNER` (`PERCENT` & `FIXED_MILESTONE`) | Khi `DRAFT` giữ `PENDING_POLICY_FAIL_CLOSED`; khi `ACTIVE` khóa snapshot (`Referrals.status = 'ATTRIBUTION_LOCKED'`), đồng bộ `C10-P02` (`REFERRAL` cho nội bộ và `RESERVE_EXTERNAL_REFERRAL_CAP`, `shares = []` kèm `external_referral_pool_reserved_ratio` hoặc `external_referral_fixed_cap_amount + currency_code` cho ngoài) chống cộng trùng hai chiều (`U23-R`, `H-T33`) | `Not Run` |
| `C05-CT05` | `Negative` | Khi `referral_id = ELIGIBLE` (chưa có HĐ `M08`), cấp `benefit_grant_token` qua `C05-P04 (ISSUE_BENEFIT_TOKEN, contract_id = null)`; `M07` (`M07-F02` bán mới & `C07-P03`) gọi `C05-P04 (VERIFY_AND_BIND_BENEFIT_TOKEN)` gắn lên Báo giá `Q1`, rồi thử bind trùng sang `Q2` khi chưa thanh toán `M09` | Cấp tiền HĐ thành công không deadlock; `Q1` bind thành công, `Q2` bị chặn `409 BENEFIT_TOKEN_ALREADY_BOUND_OR_CONSUMED`; báo giá `Q1` vẫn bắt buộc qua `QUOTE_DISCOUNT_EXCEPTION`; `payable_reward_amount = 0.00` (`INV-05`) | `Not Run` |
| `C05-CT06` | `Replay` | Trên hợp đồng Retainer 12 tháng (`Referrals.status = 'ATTRIBUTION_LOCKED'`), tiêu thụ `M09.AllocationCommittedOrReversed (ALLOCATE, business_line_id = null)` gồm `100M` `SERVICE` + `300M` `MEDIA_PASS_THROUGH` + `10M` VAT giao lặp `5` lần vào `C05-P05`, rồi nhận tiếp `ALLOCATE` Tháng 2 sau khi lô Tháng 1 `PAID` | Ghi đúng `1` bút toán `EARN` Tháng 1 trên `100M` (`4` lần sau `idempotent_replay = true` `UC07`); sau khi lô Tháng 1 `PAID`, Tháng 2 tiếp tục ghi `EARN` bình thường | `Not Run` |
| `C05-CT07` | `Negative` | Tại `C05-P05`: (a) `2` lô song song gom trùng `1` dòng `EARN`; (b) người hưởng tự duyệt ở `TEAM`, gọi Bulk qua `C24-P01`, hoặc xác nhận `PAID` chỉ bằng ảnh bill thiếu sao kê / tệp chưa `CLEAN` | Chặn `409 REWARD_LEDGER_ENTRY_ALREADY_IN_ACTIVE_BATCH` (qua `Referral_Payout_Batch_Items` partial `UNIQUE`) / `403 SOD_MAKER_CHECKER_VIOLATION` / `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` / `422 SETTLEMENT_EVIDENCE_NOT_CLEAN_OR_UNRECONCILED` (`Master L667`) | `Not Run` |
| `C05-CT08` | `Negative` | (a) `M09.RefundReservedOrConfirmed (ALLOCATED_REVERSAL)` gửi `RESERVED` rồi `CONFIRMED` và `RELEASED_REJECTED`; (b) Lệnh chi `P1` qua `C19-P02` gặp `UNKNOWN_OUTCOME` sau `http_attempted_at`; gọi retry mù trên `C05-P05` và kiểm `C05-P08` | (a) Thêm `refund_reservation_id` vào `Referrals.active_refund_hold_ids[]` và gỡ đúng phần tử trên cả `CONFIRMED \| RELEASED_REJECTED`; (b) Lô khóa `PAYOUT_LOCKED_UNKNOWN_OUTCOME`, chặn retry mù `422` và `C05-P08` trả `ready_to_close = false` chờ đối soát sao kê + `REFERRAL_UNKNOWN_OUTCOME_OVERRIDE` (`INV-26`, `RV08`) | `Not Run` |
| `C05-CT09` | `Replay` | Hoàn tiền `40%` ở kỳ mở `2026-11` cho khoản thưởng đã `PAID` thuộc kỳ đóng `2026-10`, bus giao lặp `REVERSE` `3` lần (`M05-AC02`, `CMO-U21`) | Đánh dấu lô `PAID_WITH_REVERSAL_OR_CLAWBACK` và ghi đúng `1` bút toán `CLAWBACK_ADJUSTMENT` vào kỳ `2026-11`, bảo toàn kỳ `2026-10` bất biến | `Not Run` |
| `C05-CT10` | `Negative` | Tại `SL06–SL07A/B` khi `ENABLE_M05_LOYALTY_POINTS_P2 = OFF` và `ENABLE_M05_ADVOCATE_REVIEWS_P2 = OFF`, gọi `C05-P06` và `C05-P07` (và `PORTAL_CLIENT` gọi `C05-P02` tại `SL07A`) | Trả `422 LOYALTY_CAPABILITY_DISABLED_P2` / `422 ADVOCATE_CAPABILITY_DISABLED_P2` / `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE`; luồng `SL06–SL07A` chạy không phụ thuộc `Loyalty_Ledger` (`M05-AC03`) | `Not Run` |
| `C05-CT11` | `Race` | Tại `P2`, gửi đồng thời `2` request `C05-P06 (RESERVE_POINTS = 800)` trên tài khoản có `available_points = 1000` (`400` hết hạn T12 + `600` hết hạn T03) | `SELECT ... FOR UPDATE` cho `1` request `200 OK` (trừ `FIFO`), request thứ `2` nhận `409 INSUFFICIENT_AVAILABLE_POINTS` (`M05-AC04`) | `Not Run` |
| `C05-CT12` | `Replay` | Tại `P2`, hoàn tiền `100%` giao dịch `1000` điểm sau khi khách đã tiêu `800` điểm và đang giữ chỗ `RESERVED = 150`, replay `REVERSE` `2` lần (`U23-L`) | Trong cùng `SELECT ... FOR UPDATE` tự động `RELEASED` phiếu giữ chỗ `150` bảo toàn `CHECK`, ghi `1` dòng `REVERSE = -1000`, `available_points = 0` và `point_debt_balance = 600` | `Not Run` |
| `C05-CT13` | `Negative` | Tại `P2`, gọi `C05-P07` cấu hình `GOOGLE_MAPS_GBP` có `reward_eligible = true` hoặc `review_gating_enabled = true`; sau đó rút đồng thuận Case Study (hoặc `SubjectErasureExecuted` khi đang `Legal_Hold`) | Chặn `422 INCENTIVIZED_PUBLIC_REVIEW_OR_GATING_FORBIDDEN` (FTC/GBP); khi rút quyền/erasure (bất kể `active_legal_hold_ids[]`), `rag_grounding_allowed` về `false` tức thì + `C19-P07` hủy chờ + đặt hạn gỡ `<= 72h` theo `Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP` | `Not Run` |
| `C05-CT14` | `Positive` | Tiêu thụ `M01.ContactMerged` trùng chủ thể chưa chi + `2` lệnh `M20.SubjectErasureExecuted` liên tiếp (sau khi hết `CONTRACT_ACCOUNTING` / `Legal_Hold`) | Bật `post_merge_self_referral_detected = true` vượt qua `CHECK` DB không ném `23514`, chuyển khoản chưa chi sang `DISPUTED`; `4` bảng `Nhóm A Content-Immutable` scrub sạch cả `2` chủ thể theo `INV-27` (`dispute_summary_redacted -> '[REDACTED_BY_PRIVACY_ERASURE]'`), `2` bảng `Nhóm C` giữ nguyên bất biến | `Not Run` |
| `C05-CT15` | `Replay` | **Ca hợp lệ & Idempotent Replay (`200 OK` — `INV-28`):** Gửi lặp `C05-P02 (SUBMIT_REFERRAL)` cùng `(idempotency_key, request_hash)` `2` lần | Cả `2` lần trả **`200 OK`**, lần `2` có `idempotent_replay = true`, không nhân bản dữ liệu hay Outbox | `Not Run` |
| `C05-CT16` | `Race` | **Ca xung đột đồng thời & Lệch Payload (`409 Conflict` — `INV-28`):** Hai lệnh cập nhật `C05-P03` cùng `expected_row_version`, cùng key khác `request_hash`, gom trùng `1` dòng `EARN` vào `2` lô, bind trùng `1` `benefit_grant_token`, hoặc ghi vào kỳ `COMMISSION` đã `CLOSED` | Trả **`409 Conflict`** (`STALE_ROW_VERSION` / `IDEMPOTENCY_PAYLOAD_MISMATCH` / `REWARD_LEDGER_ENTRY_ALREADY_IN_ACTIVE_BATCH` / `BENEFIT_TOKEN_ALREADY_BOUND_OR_CONSUMED` / `PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`), giữ nguyên trạng thái an toàn | `Not Run` |
