# Public Contract: M08 — Contracts, Orders, Delivery Handoff & Start Authorization (`C08`)

> **Tài liệu này là Public Contract ranh giới giữa `M08` (`Hợp đồng, Đơn dịch vụ, Bàn giao Delivery, Start Authorization, Onboarding & Gia hạn`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M08-START-AUTHORIZATION-v1.0`
- **Status:** `Reviewed (Conditional)` *(tách riêng khỏi `C07` [M07-QUOTE-COMMITMENT.md](M07-QUOTE-COMMITMENT.md) theo `BLK-M08-01`; đã áp toàn bộ phán quyết `DEC-20261122-WAVE3-GRILL-ME` và ký duyệt đồng loạt tại Phiên 2 `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122` sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`; tham số `Luồng C v2` giữ `Fail-Closed` trong `M23.Policy_Versions = DRAFT`; `Documentation-Only`)*
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v2)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `M08-Stage1-2-20261118; CR-20261119-M08-CONTRACT-START-ALIGNMENT; CR-20261122-WAVE3-BACKSYNC-CLOSING; BLK-M09-01; BLK-M10-01; BLK-M17-01/03; DEC-20261122-WAVE3-GRILL-ME; OWNER-SIGNOFF-WAVE3-REVIEWED-20261122; CR-20261122-M15-CAMPAIGN-ALIGNMENT; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261122-M12-GRILL-ME; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT`
- **Approved_At:** `2026-11-22`
- **Producer:** `M08` ([M08-CONTRACTS-ONBOARDING.md](../modules/M08-CONTRACTS-ONBOARDING.md))
- **Consumers:** `M01`, `M02`, `M07` (`Reviewed (Conditional)` — [C07](M07-QUOTE-COMMITMENT.md)), `M09` (`Reviewed (Conditional)` — [C09](M09-ALLOCATION-REFUND-EVENTS.md)), `M10` (`Reviewed (Conditional)` — [C10](M10-COMMISSION-PAYOUT-ROUTE.md)), `M17` (`Reviewed (Conditional)` — [C17](M17-MEDIA-FUNDING-EVENTS.md)), `M15` (`Draft — Surface Frozen` — [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md) 2-Way Synced cho `sow_promise_ref` & `Launch_Gate_Decisions`), `M11` (`Draft — Surface Frozen` — [C11](M11-TICKET-SLA-EVENTS.md) 2-Way Synced cho `Ticket_Entitlement_Bindings` & `Customer_Promises`), `M12` (`Draft — Surface Frozen` — [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` cho `m08_success_plan_id`, `Entitlement_Snapshots`, `NoticeDeadlineApproaching` & vòng phản hồi VoC/Recovery), **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)**, **`M05` (`Draft — Surface Frozen` — [C05](M05-REFERRAL-LOYALTY-EVENTS.md) 2-Way Synced Wave 5)**, **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5)**, `M13`, `M14`, `M16`, `M19`, `M20`, `M23`, `M24`
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL04–SL05 MVP Thin-Slice (SL04 PG-First: 16 -> 10 Active Tables)`
- **Architecture Decisions:** `BLK-M08-01..05`, `BLK-M09-01`, `BLK-M10-01`, `BLK-M17-01/03`, `DEC-20261122-WAVE3-GRILL-ME` (`GM3-01..07`), `ADR-002`, `ADR-003`, `ADR-004`, `ADR-005`, `ADR-006`, `ADR-007`, `ADR-009`, `INV-01..28`

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai quản trị vòng đời Hợp đồng & Phụ lục (`Contracts`, `SOW_Versions`, `Signed_Contract_Snapshots`, `Contract_Acceptance_Evidences`), Đơn dịch vụ & Lịch thanh toán thương mại (`Orders`, `Order_Lines` tách `4` rổ kinh tế [GLOSSARY.md](../../01-architecture/GLOSSARY.md) kèm `tax_basis = NET_EXCL_TAX` mặc định, `Service_Periods`, `Payment_Schedule_Milestones`), Bàn giao 2 pha sang Delivery (`Delivery_Handoffs` gắn `handoff_key` duy nhất cho từng SOW dưới `1 MSA`, hỗ trợ cả `B2B` & `B2C` `U05`), Cổng cấp phép bắt đầu tách đôi (`Start_Authorizations`: `M08` giữ SSoT thương mại cấp `Order` cho `delivery_auth_status` / `U08 -> CREATIVE_ONLY_NO_MEDIA` / `client_ad_account_verified_ref` + cổng tay `SL04`; từ `SL05` **`M17` giữ SSoT duy nhất cấp `order_line_id` 5-tuple** và `M08.media_auth_status` chỉ là **Read-Only Worst-Line Projection** chống ping-pong loop theo `GM3-03`), Hồ sơ Onboarding (`Success_Plans` với `Health` là Read-Only Projection từ `M17/M18`, `Entitlement_Snapshots`, `Customer_Promises`), Quản trị `notice_deadline_at` động & Gia hạn thương mại đi thẳng `M08-F06 -> C07-P03 -> M07 Quote -> M08` (cấm tuyệt đối timer tự gia hạn `UC10`/`INT30` và bỏ tạo `Lead NEW` giả theo `GM3-02`), và Thanh lý/Offboarding bảo toàn `minimum_commitment` & bằng chứng tranh chấp (`Termination_Settlements`, `Client_Offboarding_Checklists`). `M08` **không** sở hữu Sổ cái Công nợ (`Payment_Obligations` / `Obligation_Adjustments` thuộc SSoT `M09`) và **không** sở hữu cầu nối quyền (`Workspace_Account_Links` / `Contract_Workspace_Grants` thuộc SSoT `M14`). |
| **2. Actor/scope** | Con người nội bộ (`AGENCY_SALES`, `ACCOUNT_MANAGER`, `DELIVERY_PM`, `FINANCE_ACCOUNTING`, `LEGAL_COUNSEL`, `OPS_MANAGER`, `CEO_OWNER`) gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) kèm `branch_id`, `legal_entity_id`, `business_line_id`. Khách hàng (`PORTAL_CLIENT`) chỉ đọc tóm tắt hợp đồng/SOW/tiến độ onboarding đã publish qua `M14.Contract_Workspace_Grants` (Server DTO loại bỏ 100% giá vốn/margin/hoa hồng/ghi chú nội bộ `CEO-U17`) và ký xác nhận qua `SECURITY DEFINER` Write Port (`C14`). Internal services (`M02`, `M07`, `M09`, `M10`, `M14`, `M16`, `M17`, `M18`, `M24`) dùng `SERVICE_PRINCIPAL`. |
| **3. Preconditions** | (1) Phiên DB đã gắn đủ `6` GUC `FORCE RLS` và kiểm `expected_permission_version` (rollback `client_version > db_version -> 401`). (2) `STANDARD_CONTRACT` / `SOW_ORDER_FORM` / `ADDENDUM` ở `source_mode = LIVE` phải lấy nguồn từ `C07-P02` (`ReserveAcceptedQuoteForContract` trên `Quote_Revision ACCEPTED`) HOẶC `M02` `FAST_TRACK_APPROVED` grandfathered (`GM-09B`); riêng `MSA (FRAMEWORK_ONLY)` được tạo quote-free (`BLK-M08-02`). (3) Chuyển sang `PENDING_SIGNATURE` / `SIGNED` / `ACTIVE`: với `business_model = 'B2B'` bắt buộc `M01.Accounts.tax_verification_status IN ('VERIFIED', 'EXEMPT')` (`C01 L687`) và `M01.CheckContactAccountRole` (`C01-P03`, `required_roles = ["CLIENT_APPROVER", "DECISION_MAKER"]`); với `business_model = 'B2C'` (`U05`: `buyer_account_id = null, buyer_contact_id NN`, không tạo `M01.Accounts` giả) **không gọi `C01-P03`**, mà kiểm trực tiếp `signer_contact_id == buyer_contact_id` & trạng thái định danh hợp lệ qua `M01.LookupAuthorizedProfileBatch` (`C01-P02`). Khi ghi nhận ký qua `SIGNED_PDF_SCAN | WET_SIGNATURE_UPLOAD` bắt buộc `M23.Asset_Versions.scan_status = 'CLEAN'`, còn nhánh `PORTAL_CLIENT` đi qua `C14 SECURITY DEFINER` Write Port ràng buộc server-side `actor_principal_id <-> signer_contact_id` & `M14.Contract_Workspace_Grants ACTIVE` trên `client_workspace_id` (`ENABLE_M08_EXTERNAL_ESIGN_P1 = OFF` ở `SL04`). (4) Các tham số tài chính/pháp lý `Luồng C v2` (`O02/DEP-02`, `O04`, `O06`, `O07`) giữ `Fail-Closed` qua `M23.Policy_Versions = DRAFT` (`[OPEN-GAP: GAP-M08-01]`, `[OPEN-GAP: GAP-M08-02]`, `[OPEN-GAP: GAP-M08-03]`, `[OPEN-GAP: GAP-M08-04]`). (5) Không bị `ACTIVE` `Legal_Hold` (`C20`) chặn chỉnh sửa/xóa. |
| **4. Input** | Typed JSON Commands/Queries (`C08-P01..P06`) mang đủ định danh scope (`tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`), `business_model` (`B2B \| B2C`), `currency_code` đồng nhất **1 ngoại tệ duy nhất / `Order`** ở `SL04–SL05` (`numeric(18,2)` / `numeric(18,4)`), `tax_basis` (`NET_EXCL_TAX \| GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX`), `document_type`, `service_model`, `source_mode` (`LIVE \| CUTOVER_INFLIGHT`), `idempotency_key`, `expected_row_version`, `expected_permission_version`, `correlation_id`. Mọi khối JSON hợp lệ chuẩn `json.loads()`. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, áp dụng **BOPLA Field Masking**: khối `internal_cost_and_notes` (`internal_cost_total`, `internal_margin_pct`, `commission_policy_snapshot_id`, `internal_legal_notes`, `line_cost_snapshots[]`) bị **loại bỏ / trả `null` tại Server DTO** đối với `PORTAL_CLIENT` và actor thiếu quyền `FINANCIAL_COST_READ` (`commercial_cost_visibility = 'MASKED_BY_BOPLA'`). Trả đầy đủ theo 3 cờ `include_*` (`order_lines[]`, `service_periods[]`, `payment_milestones[]` kèm `m09_obligation_refs[]` `1:N`, `success_plan`, `entitlement_snapshot`, `customer_promises[]`), `4` rổ tiền độc lập (`GLOSSARY.md`), cặp trạng thái độc lập `(delivery_auth_status, media_auth_status)`, `notice_deadline_at`, `dispute_active`, `redaction_state` và `active_legal_hold_ids[]`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR` (trộn >1 ngoại tệ/`Order`, sai cặp `document_type × service_model`, số âm/NaN), `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN` (BOPLA/ACL), `403 DEPOSIT_CONFIRMATION_FINANCE_ONLY` (chặn Sales tự bấm "đã cọc"), `404 RESOURCE_NOT_FOUND_OR_DENIED` (non-disclosure `U17`), `409 VERSION_CONFLICT` (bảo toàn form `Draft`), `409 CONTRACT_IMMUTABLE_USE_ADDENDUM` (chặn sửa hợp đồng sau `SIGNED`), `409 HANDOFF_KEY_CONFLICT` (`handoff_key` trùng khác payload), `409 BUYER_ACCOUNT_LOCKED_BY_ACTIVE_GRANT` (`RV10`), `409 LEGAL_HOLD_OR_DISPUTE_BLOCKED`, `422 ACCOUNT_TAX_UNVERIFIED` (`C01 L687`), `422 SIGNER_AUTHORITY_OR_ASSET_INVALID` (`C01-P03`/`C01-P02`/`M23-F07`/`PORTAL_CLIENT`), `422 CLIENT_DIRECT_PAY_FORBIDS_MEDIA_PREFUND_MILESTONE` (`GM3-02`: cấm sinh mốc `MEDIA_PREFUND` cho `CLIENT_DIRECT_PAY`), `422 START_AUTH_MEDIA_GATE_LOCKED` (`M08-AC02`/`U08`), `422 MEDIA_CREDIT_POLICY_DRAFT_FAIL_CLOSED` (`O04` `[OPEN-GAP: GAP-M08-02]`), `422 VOID_FORBIDDEN_AFTER_OBLIGATION_OR_WORK` (`E02`), `422 CALENDAR_NOT_CONFIGURED` (ánh xạ từ `C23` khi `System_Calendars` chưa `ACTIVE` -> `M08` chuyển an toàn thành `calendar_computation_status = 'PENDING_CALENDAR'` theo `GAP-16`), `422 DPA_REQUIRED_FOR_CLIENT_PII` (`O06` `[OPEN-GAP: GAP-M08-03]`). |
| **7. Concurrency** | Optimistic locking `row_version = expected_row_version` trên `Contracts`, `Orders`, `Delivery_Handoffs`, `Start_Authorizations`, `Success_Plans`, `Termination_Settlements`. Atomic `UNIQUE (tenant_id, workspace_id, handoff_key)` trên `Delivery_Handoffs` đảm bảo replay `C08-P03` / `C16-P03` không bao giờ nhân đôi `Project` (`M08-AC01`). Worker `M20.SubjectErasureExecuted` trên **`Lane 3`** bắt buộc giữ **khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn** khi scrub `SOW_Versions`, `Signed_Contract_Snapshots`, `Delivery_Handoffs` (`INV-27`). |
| **8. Idempotency** | Mọi Write Port (`C08-P02..P06`) bắt buộc `idempotency_key` (`1..128` ký tự) lưu theo `UNIQUE (tenant_id, port_name, caller_id, idempotency_key)` TTL tối thiểu `7 ngày`. Khóa nghiệp vụ bổ sung: `UNIQUE (tenant_id, workspace_id, handoff_key)` trên `Delivery_Handoffs` (giữ trọn đời), `UNIQUE (tenant_id, deal_id, deal_handoff_version) WHERE deal_id IS NOT NULL AND document_type NOT IN ('MSA', 'ADDENDUM') AND contract_status <> 'CANCELLED'` chống nhân bản hợp đồng từ cùng `M02.DealWonHandedOff` (nhưng vẫn cho phép tạo hợp đồng thay thế sau `VOID_BEFORE_EFFECTIVE` và cặp `MSA + SOW` cùng Deal), và `UNIQUE (tenant_id, order_id, milestone_code)` cho `Payment_Schedule_Milestones`. |
| **9. Transaction** | `M08` ghi biến đổi trạng thái nghiệp vụ + bản ghi bất biến `Contract_Lifecycle_Events` (`Nhóm C Append-Only`) + sự kiện nội bộ vào `M23.Internal_Outbox_Events` (`Lane 2`) **+ lệnh xếp hàng giao tiếp kênh ngoài `M19.EnqueueOutboundIntent` (`C19-P02`, khi bật `P1` e-Sign/thông báo ngoài) trong CÙNG `1` PostgreSQL ACID transaction (`INV-06`, `GM3-02`)**. Việc gọi HTTP ra provider ngoài do worker `M19` thực thi bất đồng bộ sau commit theo `INV-26` (`lease_token` CAS & Reaper 8 nhánh, tách bạch trạng thái gửi ngoài, cấm báo `SIGNED` giả trước khi provider xác nhận). |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed Conditional`). Trường giao diện với `M07` (`C07`), `M09` (`C09`), `M10` (`C10`), `M17` (`C17`) trong Wave 3, `M15` (`C15`), `M11` (`C11`), `M12` (`C12` qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`) trong Wave 4 và **`M04` (`C04`), `M05` (`C05`), `M18` (`C18` — `Draft — Surface Frozen` 2-Way Synced Wave 5 qua `CR-20261123-M04-JOURNEY-ALIGNMENT`, `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT` & `CR-20261204-M18-BI-REPORTING-ALIGNMENT`)** đã bắt tay đồng bộ 2 chiều (`2-Way Synced`), không kéo phạm vi sang `SL04`. Mở rộng về sau chỉ theo nguyên tắc additive-only qua `OpenSpec CR-*`; không xóa hoặc đổi ngữ nghĩa trường bắt buộc đang xuất cho `M02`, `M04`, `M05`, `M07`, `M09`, `M10`, `M11`, `M12`, `M14`, `M15`, `M16`, `M17`, `M18`, `M24`. |
| **11. Audit/privacy** | `SOW_Versions`, `Signed_Contract_Snapshots`, `Delivery_Handoffs` thuộc **`Nhóm A Content-Immutable` (`INV-27`)**: tham chiếu người ký qua `M01` UUID (`signer_contact_id`), giữ nguyên `content_sha256` gốc, cập nhật `redacted_content_sha256` & nối `redacted_deletion_ledger_ids uuid[]` bằng `SELECT ... FOR UPDATE` trên `Lane 3` khi `cardinality(active_legal_hold_ids) = 0` và `dispute_active = false` (vướng hold/tranh chấp ghi `pending_erasure_ledger_ids uuid[]`). `Contract_Acceptance_Evidences` & `Contract_Lifecycle_Events` thuộc **`Nhóm C Append-Only` (`Redact-Before-Insert`)**, tước quyền `UPDATE/DELETE` kể cả `privacy_erasure_system_role`. Tải PDF qua `Download Gateway SEC03` (`M14` -> `M20` -> `M23`). `O06` khóa mặc định `AGGREGATE_ONLY` trên `CLIENT` workspace. |
| **12. Tests** | Ma trận kiểm thử hợp đồng `C08-T01..C08-T12` tại Mục `4` (tách rạch `200 OK` vs `409 Conflict` / `403` / `422` theo `INV-28`) toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`, `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C08-P01` .. `C08-P06`)

| Port ID | Tên Port | Loại | Caller chính | Mục tiêu |
| :--- | :--- | :--- | :--- | :--- |
| `C08-P01` | `QueryAuthorizedContractContext` | Query (`RO`) | `M02`, `M07`, `M09`, `M10`, `M14`, `M16`, `M17`, **`M18` (`C18`)**, `M24`, `PORTAL_CLIENT`, `M15` (`C15`), `M11` (`C11`), `M12` (`C12` — 2-Way Synced Wave 4) | Đọc ngữ cảnh Hợp đồng/MSA/SOW/Order/`4` rổ tiền, chi tiết `order_lines[]` / `service_periods[]` / `payment_milestones[]`, trạng thái 2 cổng `Start_Authorizations`, `m08_success_plan_id` (`success_plan`) / `entitlement_snapshot` / `customer_promises[]`, `notice_deadline_at` & khối `internal_cost_and_notes` đã áp **BOPLA Server DTO masking** (`CEO-U17`). |
| `C08-P02` | `CreateOrAmendContractFromCommercialSource` | Command (`RW`) | `AGENCY_SALES`, `OPS_MANAGER`, `LEGAL_COUNSEL`, `FINANCE_ACCOUNTING`, `PORTAL_CLIENT`, `M02` / `M07` orchestration | Khởi tạo & điều phối vòng đời Hợp đồng (`MSA` quote-free, `STANDARD_CONTRACT` `B2B/B2C`, child `SOW_ORDER_FORM` qua `C07-P02` CAS hoặc grandfather `FAST_TRACK_APPROVED`, `ADDENDUM`, `CUTOVER_INFLIGHT`, `RECORD_SIGNED_AND_ACTIVATE` 1 chạm `SL04`, `RETURN_FOR_REVISION`, `SUSPEND_CONTRACT`, `RESUME_CONTRACT`); kiểm cổng `C01 Tax Verification`, `C01-P03` (`B2B`) / `C01-P02` (`B2C`), `RV10`, đồng nhất `4` enum `media_funding_mode` (cấm `CLIENT_DIRECT_PAY` sinh `MEDIA_PREFUND`) và sinh `Orders` / `Order_Lines` (`tax_basis = NET_EXCL_TAX`) / `Service_Periods` / `Payment_Schedule_Milestones`. |
| `C08-P03` | `SubmitAndConfirmDeliveryHandoff` | Command (`RW`) | `AGENCY_SALES`, `DELIVERY_PM`, `ACCOUNT_MANAGER` | Bàn giao 2 pha (`SUBMIT_HANDOFF -> ACCEPT_HANDOFF` kèm `1`-click pre-fill từ `SOW_Versions`, hoặc `RAISE_CLIENT_INPUT_BLOCKER` có owner & `due_at`); gọi `M16.InitializeProjectFromHandoff` (`C16-P03`) truyền đúng `client_account_id` (`B2B`) hoặc `client_account_id = null, client_contact_id = buyer_contact_id` (`B2C U05`) theo `handoff_key` idempotent (`M08-AC01`, `CEO-U04`, `INT09`). |
| `C08-P04` | `EvaluateOrGrantStartAuthorization` | Command (`RW`) | `FINANCE_ACCOUNTING`, `DELIVERY_PM`, `CEO_OWNER`, `M09` (`C09`) | Quản trị SSoT cấp `Order` cho `delivery_auth_status`, ngoại lệ `U08` (`CREATIVE_ONLY_NO_MEDIA`, giữ `media_auth_status = LOCKED` theo `M08-AC02`), `client_ad_account_verified_ref`, và cổng tay `SL04` (có kịch bản backfill sang `CUTOVER_INFLIGHT` khi lên `SL05`); từ `SL05` `M17` giữ SSoT 5-tuple cấp `order_line_id` và `M08.media_auth_status` chỉ là Read-Only Worst-Line Projection chống loop (`GM3-03`). |
| `C08-P05` | `InitiateRenewalOrTerminationSettlement` | Command (`RW`) | `ACCOUNT_MANAGER`, `FINANCE_ACCOUNTING`, `LEGAL_COUNSEL`, `OPS_MANAGER` | Khởi tạo Gia hạn thương mại **`PA-A`** đi thẳng `M08-F06 -> C07-P03 CreateRenewalOrChangeQuoteFromAgreement (origin_kind = CONTRACT_RENEWAL, parent_contract_id = contract_id NN, deal_id = null)` (bỏ tạo `Lead NEW` giả trên `M02`, `deal_id` tùy chọn khi Upsell; cấm timer auto-renew `UC10`/`INT30`); đóng hết hạn (`CLOSE_EXPIRED`); xử lý tách biệt `VOID_BEFORE_EFFECTIVE` vs `TERMINATE_EARLY` (`Termination_Settlements` duyệt `M23-F04`, giữ `minimum_commitment` & đề xuất `Obligation_Adjustments` tới `M09`); khóa chứng từ & bảo vệ tài sản khách khi `dispute_active` / `Legal_Hold` (`CX-U19`, `M08-AC04`). |
| `C08-P06` | `ListOpenContractsForPrincipal` & `TransferContractOwnership` | Query + Command (`RW`) | `M14-F06` (`Offboarding / Handover 2 Pha`) | Quét fan-out từng workspace dưới `M14.BindDbTransactionContext` và bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER`) cho `CONTRACT_OWNER`, `RENEWAL_OWNER` (`DEAL`), `HANDOFF_OR_BLOCKER_OWNER` (`TASK` — gồm `Delivery_Handoffs.delivery_owner_id`, `custodian_id`, `blocker_owner_id`, `Start_Authorizations.blocker_owner_id`, `Success_Plans.owner_id`), `PROMISE_OWNER` (`PROMISE`), giữ bất biến `original_created_by_id` & `commission_policy_snapshot_id` (`CEO-U15`, `OC18`, `AUD-W3-M03`). |

---

### 2.1. `C08-P01` — `QueryAuthorizedContractContext` (`Query` — `BOPLA Server DTO Masking`)

- **Mục đích:** Cung cấp ngữ cảnh chuẩn hóa của Hợp đồng (`MSA` hoặc hợp đồng con `SOW_ORDER_FORM` / `STANDARD_CONTRACT` / `ADDENDUM`, bao gồm truy vấn `m08_success_plan_id` / trạng thái hợp đồng từ consumer `M12` qua [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)), phiên bản `SOW_Versions`, đơn dịch vụ `Orders` / `Order_Lines` (`4` rổ tiền, `tax_basis`), `Service_Periods`, `Payment_Schedule_Milestones` (`1:N` `m09_obligation_refs[]`), 2 trạng thái cổng bắt đầu (`delivery_auth_status`, `media_auth_status`), `Success_Plans` / `Entitlement_Snapshots` / `Customer_Promises`, khối nội bộ `internal_cost_and_notes` (lọc quyền `FINANCIAL_COST_READ`), `notice_deadline_at` và tình trạng tranh chấp/Legal Hold.
- **Quy tắc bảo mật (`CEO-U17`, `O06`, `C14`):** Khi `actor_type = 'PORTAL_CLIENT'` hoặc actor nội bộ không có quyền `FINANCIAL_COST_READ` (hoặc `include_internal_cost_and_notes = false`), Server DTO đặt `commercial_cost_visibility = 'MASKED_BY_BOPLA'` và trả `internal_cost_and_notes = null` (loại bỏ hoàn toàn `internal_cost_total`, `internal_margin_pct`, `commission_policy_snapshot_id`, `internal_legal_notes`, `cost_unit_snapshot`). Với `PORTAL_CLIENT`, bắt buộc tồn tại `M14.Contract_Workspace_Grants` `ACTIVE` cho `(client_workspace_id, contract_id)` và chế độ dữ liệu mặc định `client_workspace_data_mode = 'AGGREGATE_ONLY'` (`[OPEN-GAP: GAP-M08-03]`); truy cập ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN — trusted from M14.BindDbTransactionContext)",
  "workspace_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL | PORTAL_CLIENT, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14)",
  "contract_id": "uuid (nullable — bắt buộc nếu thiếu order_id và handoff_key)",
  "order_id": "uuid (nullable)",
  "handoff_key": "string(160) (nullable)",
  "include_orders_and_schedule": "boolean (NN, default true)",
  "include_start_authorization": "boolean (NN, default true)",
  "include_entitlements_and_promises": "boolean (NN, default true)",
  "include_internal_cost_and_notes": "boolean (NN, default false — chỉ trả non-null khi có quyền FINANCIAL_COST_READ và actor_type != PORTAL_CLIENT)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "contract_id": "uuid (NN)",
  "contract_code": "string (NN)",
  "parent_contract_id": "uuid | null (trỏ MSA cha nếu là SOW_ORDER_FORM hoặc ADDENDUM)",
  "document_type": "enum(MSA | STANDARD_CONTRACT | SOW_ORDER_FORM | ADDENDUM, NN)",
  "service_model": "enum(FRAMEWORK_ONLY | RETAINER | ONE_OFF | HYBRID, NN)",
  "business_model": "enum(B2B | B2C, NN)",
  "source_mode": "enum(LIVE | CUTOVER_INFLIGHT, NN)",
  "contract_status": "enum(DRAFT | IN_LEGAL_REVIEW | PENDING_SIGNATURE | SIGNED | ACTIVE | SUSPENDED | EXPIRED | TERMINATED | CANCELLED, NN)",
  "buyer_account_id": "uuid | null (bắt buộc NN với B2B / MSA / SOW_ORDER_FORM; null với B2C STANDARD_CONTRACT theo U05)",
  "buyer_contact_id": "uuid | null (bắt buộc NN với B2C STANDARD_CONTRACT khi buyer_account_id = null; CHECK buyer_account_id IS NOT NULL OR buyer_contact_id IS NOT NULL)",
  "legal_entity_id": "uuid (NN — khớp C14 Legal_Entities)",
  "accepted_quote_id": "uuid | null (null cho MSA FRAMEWORK_ONLY hoặc FAST_TRACK_APPROVED)",
  "deal_id": "uuid | null",
  "owner_id": "uuid (NN)",
  "renewal_owner_id": "uuid | null",
  "signer_contact_id": "uuid | null (trỏ M01.Contacts; null sau erasure)",
  "sow_revision_quota": "integer (NN — từ SOW_Versions.revision_quota để M16 đọc trực tiếp ở SL04)",
  "effective_from": "timestamptz | null (UTC)",
  "effective_to": "timestamptz | null (UTC)",
  "notice_policy": {
    "notice_value": "integer | null",
    "notice_unit": "enum(CALENDAR_DAYS | BUSINESS_DAYS | MONTHS) | null",
    "notice_basis": "enum(BEFORE_EFFECTIVE_TO | BEFORE_CYCLE_END) | null",
    "notice_timezone": "string (NN, ví dụ Asia/Ho_Chi_Minh)",
    "notice_deadline_at": "timestamptz | null (UTC — tính động qua M23.ComputeBusinessCalendarShift)",
    "renewal_mode": "enum(MANUAL_COMMERCIAL_REVIEW_ONLY | FIXED_END_NO_RENEWAL, NN — cấm AUTO_RENEW_BY_TIMER)"
  },
  "dpa_and_portal_gate": {
    "client_workspace_data_mode": "enum(AGGREGATE_ONLY | SCOPED_PII_WITH_DPA, NN — mặc định AGGREGATE_ONLY Fail-Closed)",
    "dpa_signed_asset_version_id": "uuid | null",
    "dpa_processing_record_active": "boolean (NN)"
  },
  "dispute_active": "boolean (NN)",
  "redaction_state": "enum(NONE | PENDING_LEGAL_HOLD | REDACTED, NN)",
  "active_legal_hold_ids": ["uuid"],
  "commercial_cost_visibility": "enum(FULL | MASKED_BY_BOPLA, NN)",
  "start_authorization": {
    "start_authorization_id": "uuid | null",
    "delivery_auth_status": "enum(PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL | REVOKED, NN)",
    "media_auth_status": "enum(LOCKED | CLIENT_DIRECT_PAY_AUTHORIZED | AGENCY_PREPAID_AUTHORIZED | AGENCY_POSTPAID_AUTHORIZED | SUSPENDED, NN — từ SL05 là Read-Only Worst-Line Projection từ M17)",
    "m16_effective_start_mode": "enum(PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL) | null",
    "client_ad_account_verified_ref": "string | null",
    "blocker_owner_id": "uuid | null",
    "exception_approval_request_id": "uuid | null (M23-F04 cho U08)",
    "exposure_cap_amount": "numeric(18,2) | null",
    "exception_expires_at": "timestamptz | null (UTC)"
  },
  "orders_summary": [
    {
      "order_id": "uuid (NN)",
      "order_code": "string (NN)",
      "currency_code": "string(3) (NN — đồng nhất 1 ngoại tệ / Order)",
      "agency_service_grand_total": "numeric(18,2) (NN — Rổ 2)",
      "client_media_pass_through_total": "numeric(18,2) (NN — Rổ 3 tách biệt)",
      "media_funding_mode": "enum(NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED, NN)",
      "minimum_commitment_amount": "numeric(18,2) (NN)",
      "order_status": "enum(DRAFT | COMMITTED | IN_DELIVERY | COMPLETED | TERMINATED | VOIDED, NN)"
    }
  ],
  "order_lines": [
    {
      "order_line_id": "uuid (NN — trả khi include_orders_and_schedule = true)",
      "order_id": "uuid (NN)",
      "line_no": "integer (NN)",
      "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH, NN)",
      "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
      "title": "string (NN)",
      "qty": "numeric(18,4) (NN)",
      "unit_price": "numeric(18,4) (NN)",
      "discount_amount": "numeric(18,2) (NN)",
      "line_net_amount": "numeric(18,2) (NN)",
      "tax_basis": "enum(NET_EXCL_TAX | GROSS_INCL_TAX, NN — mặc định NET_EXCL_TAX)",
      "tax_code_ref": "string (NN)",
      "line_tax_amount": "numeric(18,2) | null",
      "currency_code": "string(3) (NN)"
    }
  ],
  "service_periods": [
    {
      "service_period_id": "uuid (NN — trả khi include_orders_and_schedule = true; active từ SL05)",
      "order_id": "uuid (NN)",
      "period_no": "integer (NN)",
      "period_label": "string (NN)",
      "period_start_at": "timestamptz (UTC NN)",
      "period_end_at": "timestamptz (UTC NN)",
      "period_status": "enum(SCHEDULED | PREPAID_ACTIVE | ACTIVE | COMPLETED | CANCELLED_BY_TERMINATION, NN)",
      "is_within_minimum_commitment": "boolean (NN)"
    }
  ],
  "payment_milestones": [
    {
      "payment_milestone_id": "uuid (NN — trả khi include_orders_and_schedule = true)",
      "order_id": "uuid (NN)",
      "service_period_id": "uuid | null",
      "milestone_code": "string (NN)",
      "milestone_kind": "enum(DEPOSIT | DELIVERABLE_ACCEPTANCE | RETAINER_PERIOD | MEDIA_PREFUND | FINAL_SETTLEMENT, NN)",
      "due_basis": "enum(ON_SIGNATURE | FIXED_DATE | AFTER_DELIVERABLE_ACCEPTANCE | PERIOD_START, NN)",
      "scheduled_due_at": "timestamptz | null (UTC)",
      "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
      "currency_code": "string(3) (NN)",
      "expected_net_amount": "numeric(18,2) (NN)",
      "tax_code_ref": "string (NN)",
      "milestone_status": "string (NN)",
      "m09_sync_status": "enum(PENDING_SYNC | SYNCED | NOT_APPLICABLE_SL04, NN)",
      "m09_obligation_refs": ["uuid (ánh xạ 1:N với M09.Payment_Obligations.payment_milestone_id)"],
      "dispute_active": "boolean (NN)",
      "order_line_components": [
        {
          "order_line_id": "uuid (NN)",
          "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH, NN)",
          "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
          "net_amount": "numeric(18,2) (NN)",
          "tax_code_ref": "string (NN)"
        }
      ]
    }
  ],
  "success_plan": {
    "success_plan_id": "uuid | null (trả khi include_entitlements_and_promises = true; active từ SL06/Wave 4; cũng được M12 [C12] đọc qua m08_success_plan_id)",
    "owner_id": "uuid | null",
    "kickoff_appointment_id": "uuid | null",
    "kickoff_completed_at": "timestamptz | null (UTC)",
    "ad_assets_access_status": "enum(PENDING | GRANTED | NOT_APPLICABLE) | null",
    "first_value_target_at": "timestamptz | null (UTC)",
    "reporting_cadence": "string | null",
    "health_status": "string (NN — Read-Only Projection từ M17/M18; giữ UNKNOWN khi O07 DRAFT)",
    "client_wait_total_minutes": "integer (>= 0)"
  },
  "entitlement_snapshot": {
    "entitlement_snapshot_id": "uuid | null (active từ SL06/Wave 4; ở SL04 dùng sow_revision_quota)",
    "revision_quota": "integer | null",
    "support_calendar_code": "string | null",
    "sla_tier_ref": "string | null (2-Way Synced M11/M15/M12 [C12])",
    "reporting_cadence": "string | null",
    "authorized_client_approvers_count": "integer (>= 0)"
  },
  "customer_promises": [
    {
      "promise_id": "uuid (NN — trả khi include_entitlements_and_promises = true; active từ SL06/Wave 4)",
      "promise_title": "string (NN)",
      "promise_owner_id": "uuid (NN)",
      "due_at": "timestamptz (UTC NN)",
      "promise_status": "enum(OPEN | FULFILLED | AT_RISK | WAIVED_BY_CLIENT, NN)",
      "fulfilled_at": "timestamptz | null (UTC)"
    }
  ],
  "internal_cost_and_notes": {
    "internal_cost_total": "numeric(18,2) | null (toàn khối internal_cost_and_notes = null khi commercial_cost_visibility == MASKED_BY_BOPLA)",
    "internal_margin_pct": "numeric(8,4) | null",
    "commission_policy_snapshot_id": "uuid | null (đồng bộ từ M10.PolicySnapshotAndPoolLocked)",
    "internal_legal_notes": "string | null",
    "line_cost_snapshots": [
      {
        "order_line_id": "uuid (NN)",
        "cost_unit_snapshot": "numeric(18,4) | null"
      }
    ]
  },
  "row_version": "integer (bigint NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222299",
  "actor_principal_id": "33333333-3333-4333-8333-333333333333",
  "actor_type": "PORTAL_CLIENT",
  "expected_permission_version": 5,
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "order_id": null,
  "handoff_key": null,
  "include_orders_and_schedule": true,
  "include_start_authorization": true,
  "include_entitlements_and_promises": true,
  "include_internal_cost_and_notes": true,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0801"
}
```

- **Example Output:**

```json
{
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "contract_code": "SOW-2026-0042-01",
  "parent_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd0",
  "document_type": "SOW_ORDER_FORM",
  "service_model": "RETAINER",
  "business_model": "B2B",
  "source_mode": "LIVE",
  "contract_status": "ACTIVE",
  "buyer_account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": null,
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "accepted_quote_id": "77777777-7777-4777-8777-777777777701",
  "deal_id": "44444444-4444-4444-8444-444444444409",
  "owner_id": "55555555-5555-4555-8555-555555555502",
  "renewal_owner_id": "55555555-5555-4555-8555-555555555502",
  "signer_contact_id": "88888888-8888-4888-8888-888888888815",
  "sow_revision_quota": 2,
  "effective_from": "2026-12-01T00:00:00Z",
  "effective_to": "2027-05-31T16:59:59Z",
  "notice_policy": {
    "notice_value": 60,
    "notice_unit": "CALENDAR_DAYS",
    "notice_basis": "BEFORE_EFFECTIVE_TO",
    "notice_timezone": "Asia/Ho_Chi_Minh",
    "notice_deadline_at": "2027-04-01T16:59:59Z",
    "renewal_mode": "MANUAL_COMMERCIAL_REVIEW_ONLY"
  },
  "dpa_and_portal_gate": {
    "client_workspace_data_mode": "AGGREGATE_ONLY",
    "dpa_signed_asset_version_id": null,
    "dpa_processing_record_active": false
  },
  "dispute_active": false,
  "redaction_state": "NONE",
  "active_legal_hold_ids": [],
  "commercial_cost_visibility": "MASKED_BY_BOPLA",
  "start_authorization": {
    "start_authorization_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeee0801",
    "delivery_auth_status": "CREATIVE_ONLY_NO_MEDIA",
    "media_auth_status": "LOCKED",
    "m16_effective_start_mode": "CREATIVE_ONLY_NO_MEDIA",
    "client_ad_account_verified_ref": null,
    "blocker_owner_id": null,
    "exception_approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0801",
    "exposure_cap_amount": "15000000.00",
    "exception_expires_at": "2026-12-08T16:59:59Z"
  },
  "orders_summary": [
    {
      "order_id": "99999999-9999-4999-8999-999999990801",
      "order_code": "ORD-2026-0042-01",
      "currency_code": "VND",
      "agency_service_grand_total": "110000000.00",
      "client_media_pass_through_total": "300000000.00",
      "media_funding_mode": "AGENCY_PREPAID",
      "minimum_commitment_amount": "110000000.00",
      "order_status": "COMMITTED"
    }
  ],
  "order_lines": [
    {
      "order_line_id": "99999999-9999-4999-8999-999999990811",
      "order_id": "99999999-9999-4999-8999-999999990801",
      "line_no": 1,
      "line_category": "SERVICE",
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "title": "Performance Ads Management Q4",
      "qty": "3.0000",
      "unit_price": "36666666.6667",
      "discount_amount": "0.00",
      "line_net_amount": "110000000.00",
      "tax_basis": "NET_EXCL_TAX",
      "tax_code_ref": "POLICY_DRAFT_UNSET",
      "line_tax_amount": null,
      "currency_code": "VND"
    }
  ],
  "service_periods": [
    {
      "service_period_id": "12121212-1212-4121-8121-121212120801",
      "order_id": "99999999-9999-4999-8999-999999990801",
      "period_no": 1,
      "period_label": "PERIOD_01",
      "period_start_at": "2026-12-01T00:00:00Z",
      "period_end_at": "2026-12-31T16:59:59Z",
      "period_status": "SCHEDULED",
      "is_within_minimum_commitment": true
    }
  ],
  "payment_milestones": [
    {
      "payment_milestone_id": "13131313-1313-4131-8131-131313130801",
      "order_id": "99999999-9999-4999-8999-999999990801",
      "service_period_id": "12121212-1212-4121-8121-121212120801",
      "milestone_code": "MS-DEP-01",
      "milestone_kind": "DEPOSIT",
      "due_basis": "ON_SIGNATURE",
      "scheduled_due_at": "2026-12-01T10:00:00Z",
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "currency_code": "VND",
      "expected_net_amount": "55000000.00",
      "tax_code_ref": "POLICY_DRAFT_UNSET",
      "milestone_status": "COMMITTED",
      "m09_sync_status": "SYNCED",
      "m09_obligation_refs": ["24242424-2424-4242-8242-242424240901"],
      "dispute_active": false,
      "order_line_components": [
        {
          "order_line_id": "99999999-9999-4999-8999-999999990811",
          "line_category": "SERVICE",
          "economic_scope": "AGENCY_SERVICE_ECONOMICS",
          "net_amount": "55000000.00",
          "tax_code_ref": "POLICY_DRAFT_UNSET"
        }
      ]
    }
  ],
  "success_plan": {
    "success_plan_id": "16161616-1616-4161-8161-161616160801",
    "owner_id": "55555555-5555-4555-8555-555555555508",
    "kickoff_appointment_id": "25252525-2525-4252-8252-252525251301",
    "kickoff_completed_at": null,
    "ad_assets_access_status": "PENDING",
    "first_value_target_at": "2026-12-15T10:00:00Z",
    "reporting_cadence": "MONTHLY",
    "health_status": "UNKNOWN",
    "client_wait_total_minutes": 0
  },
  "entitlement_snapshot": {
    "entitlement_snapshot_id": "ffffffff-ffff-4fff-8fff-ffffffff0801",
    "revision_quota": 2,
    "support_calendar_code": "VN_STANDARD_OFFICE",
    "sla_tier_ref": "STANDARD_RETAINER_V1",
    "reporting_cadence": "MONTHLY",
    "authorized_client_approvers_count": 2
  },
  "customer_promises": [
    {
      "promise_id": "17171717-1717-4171-8171-171717170801",
      "promise_title": "To chuc Kickoff trong 3 ngay lam viec sau khi nhan quyen BM",
      "promise_owner_id": "55555555-5555-4555-8555-555555555508",
      "due_at": "2026-12-04T10:00:00Z",
      "promise_status": "OPEN",
      "fulfilled_at": null
    }
  ],
  "internal_cost_and_notes": null,
  "row_version": 4,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0801"
}
```

---

### 2.2. `C08-P02` — `CreateOrAmendContractFromCommercialSource` (`Command` — `M08-F01`, `M08-F02`)

- **Mục đích:** Tạo mới Hợp đồng khung (`MSA` quote-free), Hợp đồng chuẩn (`STANDARD_CONTRACT` `B2B | B2C`), Đơn SOW con dưới `MSA` (`SOW_ORDER_FORM`), Phụ lục sửa đổi sau khi ký (`ADDENDUM`), hoặc nạp hợp đồng đang vận hành lúc Go-Live (`CUTOVER_INFLIGHT`); điều phối trọn vòng đời có kiểm soát (`SUBMIT_LEGAL_REVIEW`, `RETURN_FOR_REVISION`, `ISSUE_FOR_SIGNATURE`, `RECORD_SIGNED_EVIDENCE`, `ACTIVATE_CONTRACT`, lệnh gộp 1 chạm `RECORD_SIGNED_AND_ACTIVATE` tại `SL04`, `SUSPEND_CONTRACT`, `RESUME_CONTRACT`) kèm sinh nguyên tử `Orders`, `Order_Lines` (`4` rổ tiền, `1` ngoại tệ/`Order`, `tax_basis = NET_EXCL_TAX`), `Service_Periods` *(active từ `SL05`)* và `Payment_Schedule_Milestones`.
- **Quy tắc Khóa cứng (`BLK-M08-01/02/05`, `DEC-20261122-WAVE3-GRILL-ME` `GM3-02/07`, `C01 L687`, `RV10`):**
  1. `MSA` bắt buộc `service_model = 'FRAMEWORK_ONLY'`, `business_model = 'B2B'`, `parent_contract_id = null`, `accepted_quote_id = null` (không ép tạo Quote giả trên `M07`). Child `SOW_ORDER_FORM` bắt buộc `parent_contract_id` trỏ tới `MSA` có cùng `(tenant_id, buyer_account_id, legal_entity_id)` và ở trạng thái `SIGNED | ACTIVE`; mỗi `SOW_ORDER_FORM` / `ADDENDUM` ở `source_mode = LIVE` gọi độc lập `C07-P02` (`ReserveAcceptedQuoteForContract`) trừ nhánh `M02_FAST_TRACK_GRANDFATHERED` (`GM-09B`). Với giao dịch **`B2C` (`U05`)** không tạo `M01.Accounts` giả, cho phép `business_model = 'B2C'`, `buyer_account_id = null` với điều kiện `buyer_contact_id NN` (`CHECK ((business_model = 'B2B' AND buyer_account_id IS NOT NULL) OR (business_model = 'B2C' AND buyer_account_id IS NULL AND buyer_contact_id IS NOT NULL))`).
  2. Mọi lệnh cố sửa giá/SOW/điều khoản trực tiếp trên hợp đồng có `contract_status >= SIGNED` bị từ chối cứng **`409 CONTRACT_IMMUTABLE_USE_ADDENDUM`** (phải mở `document_type = 'ADDENDUM'` gắn `parent_contract_id` và `accepted_quote_id` từ `C07-P03`). Các lệnh điều phối hợp lệ sau hiệu lực (`SUSPEND_CONTRACT` từ `ACTIVE -> SUSPENDED` khi có Payment/Compliance Hold bởi `FINANCE_ACCOUNTING | LEGAL_COUNSEL`, và `RESUME_CONTRACT` từ `SUSPENDED -> ACTIVE` sau khi gỡ hold) chỉ đổi trạng thái điều hành, tuyệt đối không sửa nội dung thương mại đã ký.
  3. Chuyển sang `PENDING_SIGNATURE` / `SIGNED` / `ACTIVE`: với `business_model = 'B2B'` kiểm cứng `M01.Accounts.tax_verification_status IN ('VERIFIED', 'EXEMPT')` (`422 ACCOUNT_TAX_UNVERIFIED` nếu `UNVERIFIED`) và `M01.CheckContactAccountRole` (`C01-P03`, `required_roles = ["CLIENT_APPROVER", "DECISION_MAKER"]`); với `business_model = 'B2C'` (`U05`) bỏ qua `C01-P03` và kiểm trực tiếp `signer_contact_id == buyer_contact_id` & định danh hợp lệ qua `M01.LookupAuthorizedProfileBatch` (`C01-P02`). Tại `RECORD_SIGNED_EVIDENCE` hoặc lệnh gộp **`RECORD_SIGNED_AND_ACTIVATE`** *(1 chạm giảm ma sát ở `SL04` theo `GM3-07`, thực thi nguyên tử `PENDING_SIGNATURE -> SIGNED -> ACTIVE` khi thỏa đồng thời điều kiện ký + `effective_from <= now()` + cổng `O06`)*: nhánh `SIGNED_PDF_SCAN | WET_SIGNATURE_UPLOAD` bắt buộc `signed_asset_version_id NN` đạt `M23.Asset_Versions.scan_status = 'CLEAN'`; nhánh `PORTAL_CLIENT` bắt buộc chạy qua `C14 SECURITY DEFINER` Write Port xác thực server-side `actor_principal_id` liên kết đúng `signer_contact_id` + `M14.Contract_Workspace_Grants ACTIVE` trên `client_workspace_id`, ghi `portal_write_port_audit_ref NN` (cho phép `signed_asset_version_id = null` nhưng vẫn đóng băng `content_sha256` bản PDF hợp đồng đã phát hành) — sai điều kiện trả `422 SIGNER_AUTHORITY_OR_ASSET_INVALID`.
  4. Kiểm 2 chiều `RV10`: từ chối **`409 BUYER_ACCOUNT_LOCKED_BY_ACTIVE_GRANT`** nếu lệnh cố thay đổi `buyer_account_id` khi đang tồn tại `M14.Contract_Workspace_Grants` còn hiệu lực trên hợp đồng hoặc trên `MSA` cha.
  5. Khi `source_mode = 'CUTOVER_INFLIGHT'`: bắt buộc `suppress_automation_on_cutover = true` (nạp sạch hợp đồng retainer trả trước cả năm `CMO-U05`/`INT19`, không bắn nhắc `notice_deadline` quá khứ `INT30`, không tính thành Deal chốt mới tháng Go-Live `O01`).
  6. **Đồng nhất `4` giá trị `media_funding_mode`, Khóa cứng `CLIENT_DIRECT_PAY` & `tax_basis` (`GM3-02`, `AUD-W3-C03`, `M04`):** `C07`, `C08/M08` và `C17/M17` dùng chung 1-1 tập `4` enum chuẩn **`NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED`** (xóa bỏ hoàn toàn bảng dịch `1 -> 2`). Khi dòng `Order_Lines (MEDIA_PASS_THROUGH)` mang **`media_funding_mode = 'CLIENT_DIRECT_PAY'`**, `C08-P02` / `M08-F02` **CẤM TUYỆT ĐỐI sinh `Payment_Schedule_Milestones` loại `MEDIA_PREFUND`** gửi sang `M09` (từ chối cứng **`422 CLIENT_DIRECT_PAY_FORBIDS_MEDIA_PREFUND_MILESTONE`** nếu payload cố truyền mốc `MEDIA_PREFUND`; chỉ kiểm `client_ad_account_verified_ref IS NOT NULL` để mở quyền chạy Ads). Nhánh `AGENCY_PREPAID` bắt buộc có mốc `MEDIA_PREFUND`; nhánh `AGENCY_POSTPAID_EXPOSED` giữ khóa cứng `Fail-Closed` theo `O04` (`[OPEN-GAP: GAP-M08-02]`). Trường `tax_basis` trên `Order_Lines` mặc định **`NET_EXCL_TAX`** (`NET_EXCL_TAX | GROSS_INCL_TAX`) truyền xuyên suốt sang `M17`.

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN — AGENCY workspace hoặc CLIENT workspace khi actor_type = PORTAL_CLIENT)",
  "branch_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "business_line_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL | PORTAL_CLIENT, NN)",
  "client_workspace_id": "uuid | null (bắt buộc NN khi actor_type = PORTAL_CLIENT; kiểm M14.Contract_Workspace_Grants ACTIVE + khớp actor_principal_id <-> signer_contact_id)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(CREATE_DRAFT | SUBMIT_LEGAL_REVIEW | RETURN_FOR_REVISION | ISSUE_FOR_SIGNATURE | RECORD_SIGNED_EVIDENCE | ACTIVATE_CONTRACT | RECORD_SIGNED_AND_ACTIVATE | SUSPEND_CONTRACT | RESUME_CONTRACT, NN)",
  "contract_id": "uuid | null (null khi CREATE_DRAFT; bắt buộc NN với các operation cập nhật)",
  "expected_row_version": "integer | null (bắt buộc NN khi contract_id != null)",
  "document_type": "enum(MSA | STANDARD_CONTRACT | SOW_ORDER_FORM | ADDENDUM, NN)",
  "service_model": "enum(FRAMEWORK_ONLY | RETAINER | ONE_OFF | HYBRID, NN)",
  "business_model": "enum(B2B | B2C, NN)",
  "parent_contract_id": "uuid | null (bắt buộc NN với SOW_ORDER_FORM và ADDENDUM; null với MSA/STANDARD_CONTRACT)",
  "commercial_source_mode": "enum(M07_QUOTE_ACCEPTED | MSA_FRAMEWORK_QUOTE_FREE | M02_FAST_TRACK_GRANDFATHERED | CUTOVER_INFLIGHT, NN)",
  "source_mode": "enum(LIVE | CUTOVER_INFLIGHT, NN)",
  "suppress_automation_on_cutover": "boolean (NN — bắt buộc true khi source_mode = CUTOVER_INFLIGHT)",
  "deal_id": "uuid | null",
  "deal_handoff_version": "integer | null",
  "accepted_quote_id": "uuid | null (bắt buộc NN khi commercial_source_mode = M07_QUOTE_ACCEPTED)",
  "accepted_quote_revision_id": "uuid | null",
  "fast_track_quote_asset_id": "uuid | null (bắt buộc NN + CLEAN khi M02_FAST_TRACK_GRANDFATHERED)",
  "buyer_account_id": "uuid | null (bắt buộc NN với B2B / MSA / SOW_ORDER_FORM; null với B2C STANDARD_CONTRACT theo U05)",
  "buyer_contact_id": "uuid | null (bắt buộc NN với B2C STANDARD_CONTRACT khi buyer_account_id = null; CHECK buyer_account_id IS NOT NULL OR buyer_contact_id IS NOT NULL)",
  "signer_contact_id": "uuid | null (bắt buộc NN trước ISSUE_FOR_SIGNATURE/RECORD_SIGNED_EVIDENCE/RECORD_SIGNED_AND_ACTIVATE)",
  "signed_evidence_channel": "enum(PORTAL_CLIENT | SIGNED_PDF_SCAN | WET_SIGNATURE_UPLOAD) | null",
  "signed_asset_version_id": "uuid | null (bắt buộc NN + M23 CLEAN khi signed_evidence_channel IN (SIGNED_PDF_SCAN, WET_SIGNATURE_UPLOAD))",
  "portal_write_port_audit_ref": "string(160) | null (bắt buộc NN khi signed_evidence_channel = PORTAL_CLIENT qua C14 SECURITY DEFINER Write Port)",
  "signed_at": "timestamptz | null (UTC)",
  "effective_from": "timestamptz | null (UTC)",
  "effective_to": "timestamptz | null (UTC)",
  "notice_value": "integer | null",
  "notice_unit": "enum(CALENDAR_DAYS | BUSINESS_DAYS | MONTHS) | null",
  "notice_basis": "enum(BEFORE_EFFECTIVE_TO | BEFORE_CYCLE_END) | null",
  "notice_timezone": "string (NN, default Asia/Ho_Chi_Minh)",
  "renewal_mode": "enum(MANUAL_COMMERCIAL_REVIEW_ONLY | FIXED_END_NO_RENEWAL, NN)",
  "currency_code": "string(3) | null (bắt buộc NN và đồng nhất 1 ngoại tệ khi document_type != MSA)",
  "minimum_commitment_amount": "numeric(18,2) | null",
  "media_funding_mode": "enum(NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED) | null (đồng nhất 4 enum chuẩn với C07/C17)",
  "order_lines": [
    {
      "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH, NN)",
      "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
      "title": "string (NN)",
      "qty": "numeric(18,4) (NN)",
      "unit_price": "numeric(18,4) (NN)",
      "line_net_amount": "numeric(18,2) (NN)",
      "tax_basis": "enum(NET_EXCL_TAX | GROSS_INCL_TAX, NN — mặc định NET_EXCL_TAX)",
      "tax_code_ref": "string (NN — giữ POLICY_DRAFT_UNSET khi DEP-02 DRAFT)",
      "line_tax_amount": "numeric(18,2) | null"
    }
  ],
  "payment_milestones": [
    {
      "milestone_code": "string(60) (NN)",
      "milestone_kind": "enum(DEPOSIT | DELIVERABLE_ACCEPTANCE | RETAINER_PERIOD | MEDIA_PREFUND | FINAL_SETTLEMENT, NN — CẤM MEDIA_PREFUND khi media_funding_mode = CLIENT_DIRECT_PAY)",
      "due_basis": "enum(ON_SIGNATURE | FIXED_DATE | AFTER_DELIVERABLE_ACCEPTANCE | PERIOD_START, NN)",
      "scheduled_due_at": "timestamptz | null (UTC)",
      "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
      "expected_net_amount": "numeric(18,2) (NN)",
      "order_line_components": [
        {
          "order_line_index_or_id": "string (NN — tham chiếu dòng Order_Lines sinh ra để xuất order_line_id sang M09)",
          "line_category": "enum(SERVICE | PRODUCTION | MEDIA_PASS_THROUGH, NN)",
          "economic_scope": "enum(AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH, NN)",
          "net_amount": "numeric(18,2) (NN)",
          "tax_code_ref": "string (NN — giữ POLICY_DRAFT_UNSET khi DEP-02 DRAFT)"
        }
      ]
    }
  ]
}
```

- **Output Schema:**

```json
{
  "contract_id": "uuid (NN)",
  "contract_code": "string (NN)",
  "contract_status": "enum(DRAFT | IN_LEGAL_REVIEW | PENDING_SIGNATURE | SIGNED | ACTIVE | SUSPENDED, NN)",
  "sow_version_id": "uuid | null",
  "signed_snapshot_id": "uuid | null",
  "signed_snapshot_content_sha256": "string(64) | null",
  "order_id": "uuid | null (null khi MSA FRAMEWORK_ONLY)",
  "order_code": "string | null",
  "service_period_ids": ["uuid"],
  "payment_milestone_ids": ["uuid"],
  "notice_deadline_at": "timestamptz | null (UTC — tính qua M23.ComputeBusinessCalendarShift)",
  "calendar_computation_status": "enum(COMPUTED | PENDING_CALENDAR | NOT_APPLICABLE, NN)",
  "tax_verification_status_checked": "enum(VERIFIED | EXEMPT | SKIPPED_DRAFT | SKIPPED_B2C_CONTACT_VERIFIED, NN)",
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
  "branch_id": "11111111-1111-4111-8111-111111111101",
  "legal_entity_id": "11111111-1111-4111-8111-111111111102",
  "business_line_id": "11111111-1111-4111-8111-111111111103",
  "actor_principal_id": "55555555-5555-4555-8555-555555555502",
  "actor_type": "USER",
  "client_workspace_id": null,
  "expected_permission_version": 6,
  "idempotency_key": "idem-m08-create-sow-2026-0042-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0802",
  "operation": "CREATE_DRAFT",
  "contract_id": null,
  "expected_row_version": null,
  "document_type": "SOW_ORDER_FORM",
  "service_model": "RETAINER",
  "business_model": "B2B",
  "parent_contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd0",
  "commercial_source_mode": "M07_QUOTE_ACCEPTED",
  "source_mode": "LIVE",
  "suppress_automation_on_cutover": false,
  "deal_id": "44444444-4444-4444-8444-444444444409",
  "deal_handoff_version": 1,
  "accepted_quote_id": "77777777-7777-4777-8777-777777777701",
  "accepted_quote_revision_id": "77777777-7777-4777-8777-777777777702",
  "fast_track_quote_asset_id": null,
  "buyer_account_id": "66666666-6666-4666-8666-666666666610",
  "buyer_contact_id": null,
  "signer_contact_id": "88888888-8888-4888-8888-888888888815",
  "signed_evidence_channel": null,
  "signed_asset_version_id": null,
  "portal_write_port_audit_ref": null,
  "signed_at": null,
  "effective_from": "2026-12-01T00:00:00Z",
  "effective_to": "2027-05-31T16:59:59Z",
  "notice_value": 60,
  "notice_unit": "CALENDAR_DAYS",
  "notice_basis": "BEFORE_EFFECTIVE_TO",
  "notice_timezone": "Asia/Ho_Chi_Minh",
  "renewal_mode": "MANUAL_COMMERCIAL_REVIEW_ONLY",
  "currency_code": "VND",
  "minimum_commitment_amount": "110000000.00",
  "media_funding_mode": "AGENCY_PREPAID",
  "order_lines": [
    {
      "line_category": "SERVICE",
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "title": "Performance Ads Management Q4",
      "qty": "3.0000",
      "unit_price": "36666666.6667",
      "line_net_amount": "110000000.00",
      "tax_basis": "NET_EXCL_TAX",
      "tax_code_ref": "POLICY_DRAFT_UNSET",
      "line_tax_amount": null
    },
    {
      "line_category": "MEDIA_PASS_THROUGH",
      "economic_scope": "CLIENT_MEDIA_PASS_THROUGH",
      "title": "Meta & TikTok Paid Media Budget",
      "qty": "1.0000",
      "unit_price": "300000000.0000",
      "line_net_amount": "300000000.00",
      "tax_basis": "NET_EXCL_TAX",
      "tax_code_ref": "POLICY_DRAFT_UNSET",
      "line_tax_amount": null
    }
  ],
  "payment_milestones": [
    {
      "milestone_code": "MS-DEP-01",
      "milestone_kind": "DEPOSIT",
      "due_basis": "ON_SIGNATURE",
      "scheduled_due_at": "2026-12-01T10:00:00Z",
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "expected_net_amount": "55000000.00",
      "order_line_components": [
        {
          "order_line_index_or_id": "0",
          "line_category": "SERVICE",
          "economic_scope": "AGENCY_SERVICE_ECONOMICS",
          "net_amount": "55000000.00",
          "tax_code_ref": "POLICY_DRAFT_UNSET"
        }
      ]
    },
    {
      "milestone_code": "MS-MED-01",
      "milestone_kind": "MEDIA_PREFUND",
      "due_basis": "PERIOD_START",
      "scheduled_due_at": "2026-12-01T10:00:00Z",
      "economic_scope": "CLIENT_MEDIA_PASS_THROUGH",
      "expected_net_amount": "300000000.00",
      "order_line_components": [
        {
          "order_line_index_or_id": "1",
          "line_category": "MEDIA_PASS_THROUGH",
          "economic_scope": "CLIENT_MEDIA_PASS_THROUGH",
          "net_amount": "300000000.00",
          "tax_code_ref": "POLICY_DRAFT_UNSET"
        }
      ]
    }
  ]
}
```

- **Example Output:**

```json
{
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "contract_code": "SOW-2026-0042-01",
  "contract_status": "DRAFT",
  "sow_version_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbb0801",
  "signed_snapshot_id": null,
  "signed_snapshot_content_sha256": null,
  "order_id": "99999999-9999-4999-8999-999999990801",
  "order_code": "ORD-2026-0042-01",
  "service_period_ids": ["12121212-1212-4121-8121-121212120801"],
  "payment_milestone_ids": [
    "13131313-1313-4131-8131-131313130801",
    "13131313-1313-4131-8131-131313130802"
  ],
  "notice_deadline_at": "2027-04-01T16:59:59Z",
  "calendar_computation_status": "COMPUTED",
  "tax_verification_status_checked": "SKIPPED_DRAFT",
  "idempotent_replay": false,
  "row_version": 1,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0802"
}
```

---

### 2.3. `C08-P03` — `SubmitAndConfirmDeliveryHandoff` (`Command` — Bàn giao 2 pha & `handoff_key` sang `C16-P03`)

- **Mục đích:** Điều phối quy trình bàn giao 2 pha từ Sales sang Delivery (`M08-F03`, hỗ trợ `1`-click Handoff pre-fill từ `SOW_Versions` theo `GM3-07`) và khởi tạo hồ sơ Onboarding (`M08-F05` — active từ `SL06 / Wave 4`): Sales nộp gói bàn giao có `handoff_key` riêng cho từng SOW/Order dưới `MSA` (`CEO-U04`, `INT09`), Delivery PM xác nhận `ACCEPT_HANDOFF` hoặc mở `RAISE_CLIENT_INPUT_BLOCKER` (chỉ định `blocker_owner_id` & `blocker_due_at` cho tài sản/thông tin khách chưa cung cấp mà không mất dữ liệu bàn giao). Khi đạt `ACCEPT_HANDOFF`, `M08` suy dẫn `deliverable_seeds[]` cho `C16-P03` trực tiếp từ `SOW_Versions.deliverables_json` + `acceptance_criteria_text` đã khóa, truyền `max_revisions = SOW_Versions.revision_quota` (ở `SL04` `M16` đọc thẳng từ `SOW_Versions`; từ `SL06 / Wave 4` tạo thêm `Success_Plans`, `Entitlement_Snapshots`, `Customer_Promises`), tính tất định `C16-P03.idempotency_key` dạng `UUIDv5` từ `(tenant_id, workspace_id, handoff_key)`, và gọi `M16.InitializeProjectFromHandoff` (`C16-P03`) với `start_authorization_mode` hiện tại (`PENDING_START`, `CREATIVE_ONLY_NO_MEDIA`, hoặc `FULL`). **Với giao dịch `B2B` truyền `client_account_id = buyer_account_id` và `client_contact_id = signer_contact_id`; với giao dịch `B2C` (`U05`, `GM3-02`) truyền `client_account_id = null` và `client_contact_id = buyer_contact_id`**. Replay cùng `handoff_key` trả lại cùng `project_id` (`M08-AC01`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN — AGENCY workspace)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(SUBMIT_HANDOFF | ACCEPT_HANDOFF | RAISE_CLIENT_INPUT_BLOCKER | RESOLVE_CLIENT_INPUT_BLOCKER, NN)",
  "contract_id": "uuid (NN)",
  "sow_version_id": "uuid (NN)",
  "order_id": "uuid (NN)",
  "handoff_key": "string(160) (NN — duy nhất trọn đời cho từng SOW/Order dưới MSA)",
  "expected_row_version": "integer | null (bắt buộc NN khi operation != SUBMIT_HANDOFF)",
  "delivery_owner_id": "uuid (NN — Delivery PM / receiving_pm_id nhận bàn giao)",
  "client_workspace_id": "uuid | null (CLIENT workspace nếu đã cấp M14.Contract_Workspace_Grants)",
  "committed_due_at": "timestamptz | null (UTC)",
  "commercial_goals_summary": "string(4000) (NN — mục tiêu & baseline pre-fill 1 chạm từ SOW)",
  "customer_promises": [
    {
      "promise_title": "string(255) (NN — lưu vào Customer_Promises khi bật SL06/Wave 4)",
      "promise_owner_id": "uuid (NN)",
      "due_at": "timestamptz (UTC NN)",
      "verification_basis": "string(500) (NN)"
    }
  ],
  "authorized_client_approvers": [
    {
      "contact_id": "uuid (NN)",
      "portal_principal_id": "uuid | null",
      "role_code": "string(60) (NN)",
      "max_acceptance_scope": "enum(ALL_DELIVERABLES | MILESTONE_ONLY, NN)",
      "grant_valid_from": "timestamptz (UTC NN)",
      "grant_valid_until": "timestamptz | null (UTC)"
    }
  ],
  "client_input_blocker": {
    "missing_items_summary": "string(2000) | null (bắt buộc khi RAISE_CLIENT_INPUT_BLOCKER)",
    "blocker_owner_id": "uuid | null",
    "blocker_due_at": "timestamptz | null (UTC)"
  }
}
```

- **Output Schema:**

```json
{
  "delivery_handoff_id": "uuid (NN)",
  "handoff_key": "string(160) (NN)",
  "handoff_status": "enum(SUBMITTED | CLIENT_INPUT_BLOCKED | ACCEPTED, NN)",
  "m16_project_id": "uuid | null (NN khi handoff_status = ACCEPTED qua C16-P03)",
  "m16_initial_start_mode": "enum(PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL) | null",
  "success_plan_id": "uuid | null (null ở SL04; NN từ SL06/Wave 4)",
  "entitlement_snapshot_id": "uuid | null (null ở SL04; NN từ SL06/Wave 4)",
  "created_promise_ids": ["uuid"],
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
  "actor_principal_id": "55555555-5555-4555-8555-555555555508",
  "expected_permission_version": 6,
  "idempotency_key": "idem-m08-accept-handoff-sow-0042-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0803",
  "operation": "ACCEPT_HANDOFF",
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "sow_version_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbb0801",
  "order_id": "99999999-9999-4999-8999-999999990801",
  "handoff_key": "hoff:msa-0042:sow-01:v1",
  "expected_row_version": 1,
  "delivery_owner_id": "55555555-5555-4555-8555-555555555508",
  "client_workspace_id": "22222222-2222-4222-8222-222222222299",
  "committed_due_at": "2027-05-31T16:59:59Z",
  "commercial_goals_summary": "Trien khai Performance Ads Q4-Q1 voi bao cao dinh ky hang thang",
  "customer_promises": [
    {
      "promise_title": "To chuc Kickoff trong 3 ngay lam viec sau khi nhan quyen BM",
      "promise_owner_id": "55555555-5555-4555-8555-555555555508",
      "due_at": "2026-12-04T10:00:00Z",
      "verification_basis": "M13 Appointment KICKOFF COMPLETED"
    }
  ],
  "authorized_client_approvers": [
    {
      "contact_id": "88888888-8888-4888-8888-888888888815",
      "portal_principal_id": "33333333-3333-4333-8333-333333333333",
      "role_code": "CLIENT_APPROVER",
      "max_acceptance_scope": "ALL_DELIVERABLES",
      "grant_valid_from": "2026-12-01T00:00:00Z",
      "grant_valid_until": "2027-05-31T16:59:59Z"
    }
  ],
  "client_input_blocker": {
    "missing_items_summary": null,
    "blocker_owner_id": null,
    "blocker_due_at": null
  }
}
```

- **Example Output:**

```json
{
  "delivery_handoff_id": "14141414-1414-4141-8141-141414140801",
  "handoff_key": "hoff:msa-0042:sow-01:v1",
  "handoff_status": "ACCEPTED",
  "m16_project_id": "15151515-1515-4151-8151-151515150801",
  "m16_initial_start_mode": "PENDING_START",
  "success_plan_id": "16161616-1616-4161-8161-161616160801",
  "entitlement_snapshot_id": "ffffffff-ffff-4fff-8fff-ffffffff0801",
  "created_promise_ids": ["17171717-1717-4171-8171-171717170801"],
  "idempotent_replay": false,
  "row_version": 2,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0803"
}
```

---

### 2.4. `C08-P04` — `EvaluateOrGrantStartAuthorization` (`Command` — Single SSoT Media Auth `M08 <-> M17`, `M08-AC02`, `U08`)

- **Mục đích:** Quản trị SSoT thương mại cấp **`Order`** trên `Start_Authorizations` (`delivery_auth_status`, ngoại lệ `U08 -> CREATIVE_ONLY_NO_MEDIA`, `client_ad_account_verified_ref`, `blocker_owner_id`, và cổng xác nhận cọc thủ công tạm thời của `FINANCE_ACCOUNTING` tại `SL04`), đồng thời giữ ranh giới **Single SSoT Media Auth (`INV-03`, `GM3-03`)** với `M17` từ `SL05`.
- **Quy tắc Bất biến (`BLK-M08-03`, `DEC-20261122-WAVE3-GRILL-ME` `GM3-03`, `M08-AC02`, `U08`, `CEO-U05`, `INT16`, `AUD-W3-L03`, `[OPEN-GAP: GAP-M08-02]`):**
  1. **Ngoại lệ bắt đầu sớm (`GRANT_DELIVERY_EXCEPTION_U08`):** Yêu cầu `M23-F04 Approval_Requests` đạt `APPROVED` với `action_type = 'CONTRACT_START_EXCEPTION'` (`Maker != Checker` tại `TEAM`), ghi rõ `exposure_cap_amount` và `exception_expires_at`. Lệnh này chỉ được phép nâng `delivery_auth_status -> 'CREATIVE_ONLY_NO_MEDIA'` và **BẮT BUỘC giữ `media_auth_status = 'LOCKED'`**; nếu caller yêu cầu đồng thời mở `media_auth_status` trong cùng ngoại lệ `U08` $\rightarrow$ từ chối cứng **`422 START_AUTH_MEDIA_GATE_LOCKED`**.
  2. **Cổng Cọc Dịch vụ (`CONFIRM_DEPOSIT_OR_MEDIA_FUNDING`) & Chuyển tiếp `SL04 -> SL05` (`AUD-W3-L03`):** Cấm Sales tự bấm "đã cọc" bằng ảnh chụp (`403 DEPOSIT_CONFIRMATION_FINANCE_ONLY`). Chỉ chấp nhận: (a) từ `SL05`, sự kiện `M09.DepositOrPaymentAllocated` (`milestone_kind = 'DEPOSIT'`, `AGENCY_SERVICE_ECONOMICS`) từ `M09` (`C09`) để mở `delivery_auth_status -> FULL`; HOẶC (b) tại `SL04` (trước khi bật `M09`/`M17`), lệnh xác nhận thủ công của `FINANCE_ACCOUNTING` (`Maker != Sales`) đính kèm `finance_manual_receipt_asset_version_id` đạt `M23.Asset_Versions.scan_status = 'CLEAN'`. **Khi nâng cấp từ `SL04` lên `SL05`, toàn bộ các bản ghi `Start_Authorizations` đã xác nhận cọc/ký quỹ thủ công tại `SL04` bắt buộc chạy kịch bản backfill vào lô `CUTOVER_INFLIGHT` của `M09` (`opening_balance_no_live_commission = true` cho thực thu trước `T_cutover`, `false` cho các kỳ thu `LIVE` tương lai) và seed `M17.Media_Funding_Authorizations` 5-tuple khớp số dư trước khi mở live `SL05`**.
  3. **Phân định `1` SSoT Media Auth (`M08` cấp `Order` vs `M17` cấp `order_line_id` 5-tuple — `GM3-03`):** Từ `SL05`, **`M17` là SSoT duy nhất cấp `order_line_id` 5-tuple** (`Media_Funding_Authorizations` chỉ seed từ `M08.OrderScheduleCommitted` và biến thiên theo Single Ledger Source `M09.AllocationCommittedOrReversed`). Trên `M08`, `Start_Authorizations.media_auth_status` từ `SL05` chỉ là **Read-Only Worst-Line Projection** tổng hợp từ `M17.MediaFundingStatusChanged` (kèm `funding_mode`), không tự tính đè từ `M09`, và **TUYỆT ĐỐI CẤM phát ngược `M08.StartAuthorizationUpdated` khi chỉ nhận projection từ `M17`** (diệt 100% ping-pong loop). Cổng `AGENCY_POSTPAID_EXPOSED` (`O04`) giữ cứng **`Fail-Closed` (`422 MEDIA_CREDIT_POLICY_DRAFT_FAIL_CLOSED`)** khi `O04` chưa `ACTIVE`.
  4. Mọi thay đổi SSoT cấp `Order` do `M08` chủ động quyết định (`delivery_auth_status`, ngoại lệ `U08`, `client_ad_account_verified_ref`, hoặc xác nhận thủ công ở `SL04`) phát `M08.StartAuthorizationUpdated` (`Lane 2`) để `M16` mở khóa `Projects.status` (`PENDING_START -> ACTIVE` đúng `m16_effective_start_mode = CREATIVE_ONLY_NO_MEDIA | FULL`) và `M17` đọc đúng `(delivery_auth_status, media_auth_status, m16_effective_start_mode, client_ad_account_verified_ref)`.

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN — AGENCY workspace)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(EVALUATE_READINESS | CONFIRM_DEPOSIT_OR_MEDIA_FUNDING | GRANT_DELIVERY_EXCEPTION_U08 | AUTHORIZE_MEDIA_SPEND | SUSPEND_OR_REVOKE_GATE, NN)",
  "contract_id": "uuid (NN)",
  "order_id": "uuid (NN)",
  "expected_row_version": "integer (bigint NN)",
  "target_delivery_auth_status": "enum(PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL | REVOKED) | null",
  "target_media_auth_status": "enum(LOCKED | CLIENT_DIRECT_PAY_AUTHORIZED | AGENCY_PREPAID_AUTHORIZED | AGENCY_POSTPAID_AUTHORIZED | SUSPENDED) | null (ở SL05+ M17 là SSoT 5-tuple, M08 chỉ chiếu Worst-Line Projection)",
  "m09_allocation_ref": "uuid | null (từ M09 C09 qua M09.DepositOrPaymentAllocated cho DEPOSIT)",
  "finance_manual_receipt_asset_version_id": "uuid | null (SL04 Finance confirmation — bắt buộc M23 CLEAN, cấm Sales; backfill sang CUTOVER_INFLIGHT khi lên SL05)",
  "approval_request_id": "uuid | null (FK server-side tới M23-F04 Approval_Requests APPROVED cho U08 hoặc O04)",
  "exposure_cap_amount": "numeric(18,2) | null",
  "exception_expires_at": "timestamptz | null (UTC)",
  "client_ad_account_verified_ref": "string(160) | null (bắt buộc khi CLIENT_DIRECT_PAY)",
  "blocker_owner_id": "uuid | null (chủ thể chịu trách nhiệm gỡ kẹt cổng Start Auth — tham gia C08-P06 HANDOFF_OR_BLOCKER_OWNER)",
  "reason": "string(1000) (NN)"
}
```

- **Output Schema:**

```json
{
  "start_authorization_id": "uuid (NN)",
  "contract_id": "uuid (NN)",
  "order_id": "uuid (NN)",
  "delivery_auth_status": "enum(PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL | REVOKED, NN)",
  "media_auth_status": "enum(LOCKED | CLIENT_DIRECT_PAY_AUTHORIZED | AGENCY_PREPAID_AUTHORIZED | AGENCY_POSTPAID_AUTHORIZED | SUSPENDED, NN)",
  "m16_effective_start_mode": "enum(PENDING_START | CREATIVE_ONLY_NO_MEDIA | FULL) | null (null khi delivery_auth_status == REVOKED; M16 ánh xạ thành Projects.status = BLOCKED theo C16)",
  "client_ad_account_verified_ref": "string(160) | null",
  "blocker_owner_id": "uuid | null",
  "blocking_reasons": ["string"],
  "exception_approval_request_id": "uuid | null",
  "exposure_cap_amount": "numeric(18,2) | null",
  "exception_expires_at": "timestamptz | null (UTC)",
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
  "actor_principal_id": "55555555-5555-4555-8555-555555555590",
  "expected_permission_version": 7,
  "idempotency_key": "idem-m08-u08-exception-0042-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0804",
  "operation": "GRANT_DELIVERY_EXCEPTION_U08",
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "order_id": "99999999-9999-4999-8999-999999990801",
  "expected_row_version": 1,
  "target_delivery_auth_status": "CREATIVE_ONLY_NO_MEDIA",
  "target_media_auth_status": "LOCKED",
  "m09_allocation_ref": null,
  "finance_manual_receipt_asset_version_id": null,
  "approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0801",
  "exposure_cap_amount": "15000000.00",
  "exception_expires_at": "2026-12-08T16:59:59Z",
  "client_ad_account_verified_ref": null,
  "blocker_owner_id": "55555555-5555-4555-8555-555555555502",
  "reason": "Khach doi ky UNC coc trong 5 ngay; CEO duyet U08 chi mo sang tao Creative, khoa chi Media"
}
```

- **Example Output:**

```json
{
  "start_authorization_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeee0801",
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "order_id": "99999999-9999-4999-8999-999999990801",
  "delivery_auth_status": "CREATIVE_ONLY_NO_MEDIA",
  "media_auth_status": "LOCKED",
  "m16_effective_start_mode": "CREATIVE_ONLY_NO_MEDIA",
  "client_ad_account_verified_ref": null,
  "blocker_owner_id": "55555555-5555-4555-8555-555555555502",
  "blocking_reasons": ["MEDIA_PREFUND_NOT_RECEIVED"],
  "exception_approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0801",
  "exposure_cap_amount": "15000000.00",
  "exception_expires_at": "2026-12-08T16:59:59Z",
  "idempotent_replay": false,
  "row_version": 2,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0804"
}
```

---

### 2.5. `C08-P05` — `InitiateRenewalOrTerminationSettlement` (`Command` — `M08-F06`, `M08-F07`)

- **Mục đích:** Quản trị ba luồng kết thúc vòng đời có kiểm soát: (1) **Gia hạn thương mại (`START_RENEWAL_COMMERCIAL_FLOW` — `PA-A` theo `DEC-20261122-WAVE3-GRILL-ME` `GM3-02`)** sau khi AM rà soát thực chất: gọi thẳng **`M07.CreateRenewalOrChangeQuoteFromAgreement` (`C07-P03`)** với `origin_kind = 'CONTRACT_RENEWAL'`, `parent_contract_id = contract_id (NN)`, `deal_id = upsell_deal_id` *(mặc định `null` khi tái ký trực tiếp; chỉ truyền `deal_id` tùy chọn khi Sales/AM chủ động mở `Upsell / Expansion Deal` trên `M02`)* `-> M07 Quote -> M08` — **gỡ bỏ hoàn toàn bước ép gọi `C02-P01` tạo `Lead NEW` giả cho khách đang trả tiền (`RSK-02`)** và cấm tuyệt đối timer tự kéo dài hợp đồng hay tự sinh Order mới theo `UC10`/`INT30`/`RV03`; (2) **Đóng hết hạn (`CLOSE_EXPIRED`)** chuyển `ACTIVE -> EXPIRED` có kiểm soát sau `effective_to` (không auto-renew); và (3) **Hủy trước hiệu lực (`VOID_BEFORE_EFFECTIVE`) vs Thanh lý sớm (`SUBMIT_TERMINATION_SETTLEMENT` / `APPROVE_AND_EXECUTE_TERMINATION`)** cùng **Offboarding tài sản/quyền (`COMPLETE_OFFBOARDING_CHECKLIST` — active từ `SL06 / Wave 4`)**.
- **Quy tắc Bảo toàn Nghĩa vụ & Tranh chấp (`BLK-M08-04`, `DEC-20261122-WAVE3-GRILL-ME` `GM3-02/07`, `M08-AC04`, `CEO-U25`, `RV06`, `CX-U19`, `E02/03/06`):**
  1. `VOID_BEFORE_EFFECTIVE` bị từ chối **`422 VOID_FORBIDDEN_AFTER_OBLIGATION_OR_WORK`** nếu đã phát sinh bất kỳ hóa đơn/nghĩa vụ đã chốt tại `M09` hoặc đã có công việc thực thi tại `M16`. Khi thành công, chuyển `Contracts -> CANCELLED` và phát `M08.ContractCancelledOrTerminated (termination_kind = VOID_BEFORE_EFFECTIVE)` để `M02` mở lại cờ `downstream_contract_exists = false`.
  2. `APPROVE_AND_EXECUTE_TERMINATION` bắt buộc có `M23-F04 Approval_Requests` (`action_type = 'CONTRACT_TERMINATION_SETTLEMENT'`, `Maker != Checker`, `Finance + Legal` duyệt `[OPEN-GAP: GAP-M08-01]`): ở `SL04` cho phép chuyển `Contracts -> TERMINATED` bảo toàn `Contracts.dispute_active`; từ `SL05` (khi bật `Service_Periods` & `Termination_Settlements` đi cùng `M09`), dừng các `Service_Periods` chưa kích hoạt sau `termination_effective_at`, **bảo toàn 100% hóa đơn hợp lệ đã phát hành và `minimum_commitment`**, và phát `M08.TerminationSettlementApproved` mang `proposed_obligation_adjustments[]` sang `M09` (tuyệt đối không xóa cứng `M09.Payment_Obligations`).
  3. Khi `dispute_active = true` hoặc `cardinality(active_legal_hold_ids) > 0`: hệ thống đặt `evidence_deletion_frozen = true` và `client_owned_ad_assets_auto_revoke_blocked = true` (cấm xóa/ẩn chứng từ ký, cấm tự ý khóa hoặc chiếm giữ tài khoản quảng cáo/Pixel/Page thuộc sở hữu khách hàng; vẫn cho phép thu hồi `M14.Contract_Workspace_Grants` và hoàn tất bàn giao sạch qua `Client_Offboarding_Checklists` khi bật ở `SL06 / Wave 4`).

- **Input Schema:**

```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN — AGENCY workspace)",
  "actor_principal_id": "uuid (NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) (NN)",
  "correlation_id": "uuid (NN)",
  "operation": "enum(START_RENEWAL_COMMERCIAL_FLOW | CLOSE_EXPIRED | VOID_BEFORE_EFFECTIVE | SUBMIT_TERMINATION_SETTLEMENT | APPROVE_AND_EXECUTE_TERMINATION | COMPLETE_OFFBOARDING_CHECKLIST, NN)",
  "contract_id": "uuid (NN)",
  "expected_row_version": "integer (bigint NN)",
  "upsell_deal_id": "uuid | null (tùy chọn khi START_RENEWAL_COMMERCIAL_FLOW gắn Upsell/Expansion Deal đã mở trên M02; mặc định null cho Renewal PA-A)",
  "termination_effective_at": "timestamptz | null (UTC — bắt buộc cho TERMINATION)",
  "reason_code": "string(80) (NN — từ M23.Shared_Dictionaries)",
  "reason_detail": "string(2000) (NN)",
  "dispute_active": "boolean (NN, default false)",
  "settlement_approval_request_id": "uuid | null (bắt buộc NN + M23-F04 APPROVED khi APPROVE_AND_EXECUTE_TERMINATION)",
  "retained_minimum_commitment_amount": "numeric(18,2) | null",
  "proposed_obligation_adjustments": [
    {
      "payment_milestone_id": "uuid (NN)",
      "order_line_id": "uuid | null (đích xác định khi 1 milestone có > 1 dòng nghĩa vụ trên M09)",
      "adjustment_direction": "enum(CREDIT_FUTURE_REVERSAL | DEBIT_EARLY_EXIT_FEE | RETAIN_AS_IS, NN)",
      "currency_code": "string(3) (NN)",
      "adjustment_amount": "numeric(18,2) (NN — VND tuân thủ quantum amount % 1 == 0)",
      "accounting_note": "string(500) (NN)"
    }
  ],
  "offboarding_checklist_items": [
    {
      "item_code": "enum(REVOKE_PORTAL_GRANT | HANDOVER_CLIENT_AD_ASSETS | EXPORT_FINAL_REPORTS | RETURN_OR_ERASE_DPA_DATA, NN)",
      "completed": "boolean (NN)",
      "evidence_asset_version_id": "uuid | null (CLEAN)"
    }
  ]
}
```

- **Output Schema:**

```json
{
  "contract_id": "uuid (NN)",
  "resulting_contract_status": "enum(ACTIVE | EXPIRED | TERMINATED | CANCELLED, NN)",
  "termination_settlement_id": "uuid | null (active từ SL05)",
  "offboarding_checklist_id": "uuid | null (active từ SL06/Wave 4)",
  "renewal_deal_id": "uuid | null (null khi tái ký trực tiếp PA-A; chỉ non-null khi gắn Upsell/Expansion Deal tùy chọn trên M02)",
  "renewal_quote_id": "uuid | null (trả khi START_RENEWAL_COMMERCIAL_FLOW gọi thẳng C07-P03 origin_kind = CONTRACT_RENEWAL, parent_contract_id = contract_id NN)",
  "retained_minimum_commitment_amount": "numeric(18,2) | null",
  "dispatched_m09_adjustment_count": "integer (>= 0)",
  "evidence_deletion_frozen": "boolean (NN — luôn true nếu dispute_active hoặc có Legal_Hold)",
  "client_owned_ad_assets_auto_revoke_blocked": "boolean (NN)",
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
  "actor_principal_id": "55555555-5555-4555-8555-555555555590",
  "expected_permission_version": 8,
  "idempotency_key": "idem-m08-term-exec-0042-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0805",
  "operation": "APPROVE_AND_EXECUTE_TERMINATION",
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "expected_row_version": 5,
  "upsell_deal_id": null,
  "termination_effective_at": "2027-02-28T16:59:59Z",
  "reason_code": "EARLY_EXIT_WITH_DISPUTE",
  "reason_detail": "Khach dung som sau thang 3, dang doi soat tranh chap cong no ky 3; bao luu minimum commitment",
  "dispute_active": true,
  "settlement_approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0899",
  "retained_minimum_commitment_amount": "110000000.00",
  "proposed_obligation_adjustments": [
    {
      "payment_milestone_id": "13131313-1313-4131-8131-131313130804",
      "order_line_id": "99999999-9999-4999-8999-999999990811",
      "adjustment_direction": "CREDIT_FUTURE_REVERSAL",
      "currency_code": "VND",
      "adjustment_amount": "73333333",
      "accounting_note": "Giam tru ky 4-6 chua phuc vu; giu nguyen hoa don ky 1-3 va minimum commitment"
    }
  ],
  "offboarding_checklist_items": [
    {
      "item_code": "REVOKE_PORTAL_GRANT",
      "completed": true,
      "evidence_asset_version_id": null
    }
  ]
}
```

- **Example Output:**

```json
{
  "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
  "resulting_contract_status": "TERMINATED",
  "termination_settlement_id": "18181818-1818-4181-8181-181818180801",
  "offboarding_checklist_id": "19191919-1919-4191-8191-191919190801",
  "renewal_deal_id": null,
  "renewal_quote_id": null,
  "retained_minimum_commitment_amount": "110000000.00",
  "dispatched_m09_adjustment_count": 1,
  "evidence_deletion_frozen": true,
  "client_owned_ad_assets_auto_revoke_blocked": true,
  "idempotent_replay": false,
  "row_version": 6,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0805"
}
```

---

### 2.6. `C08-P06` — `ListOpenContractsForPrincipal` & `TransferContractOwnership` (`M14-F06` Offboarding Handover)

- **Mục đích:** Phục vụ quy trình bàn giao 2 pha chuẩn hóa (`M14-F06`: `case_type = OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE`, `handover_phase = PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER` theo `AUD-W3-M03` & `DEC-20261122-WAVE3-GRILL-ME`). Quét fan-out tuần tự từng workspace dưới `M14.BindDbTransactionContext` (`FORCE RLS`, cấm `BYPASSRLS`) và bàn giao đầy đủ các trường sở hữu của `M08` theo `source_subtype` **không tiền tố module** ánh xạ vào `13` bucket hiện hữu của `C14 §2.6`:
  - `CONTRACT_OWNER` (`Contracts.owner_id`) & `RENEWAL_OWNER` (`Contracts.renewal_owner_id`) $\rightarrow$ `c14_bucket_category = 'DEAL'`.
  - `HANDOFF_OR_BLOCKER_OWNER` (**gồm đầy đủ `Delivery_Handoffs.delivery_owner_id` / `receiving_pm_id`, `Delivery_Handoffs.custodian_id`, `Delivery_Handoffs.blocker_owner_id`, `Start_Authorizations.blocker_owner_id`, và `Success_Plans.owner_id`**) $\rightarrow$ `c14_bucket_category = 'TASK'`.
  - `PROMISE_OWNER` (`Customer_Promises.promise_owner_id`) $\rightarrow$ `c14_bucket_category = 'PROMISE'`.
  - Giữ bất biến `100%` `original_created_by_id`, lịch sử ký và `commission_policy_snapshot_id` (`CEO-U15`, `OC18`, `INT15`).

- **Input Schema:**

```json
{
  "mode": "enum(LIST_OPEN | TRANSFER_OWNERSHIP, NN)",
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid | null (null để fan-out từng workspace qua M14.BindDbTransactionContext)",
  "offboarding_case_id": "uuid (NN)",
  "case_type": "enum(OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE, NN)",
  "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER) | null (null khi LIST_OPEN; bắt buộc NN khi TRANSFER_OWNERSHIP)",
  "principal_user_id": "uuid (NN)",
  "successor_user_id": "uuid | null (null khi LIST_OPEN; bắt buộc NN khi TRANSFER_OWNERSHIP)",
  "item_ids": ["uuid"],
  "expected_row_version_map": {
    "item_uuid_example": "integer (map item_id -> expected_row_version khi TRANSFER_OWNERSHIP)"
  },
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(128) | null (bắt buộc NN khi TRANSFER_OWNERSHIP)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**

```json
{
  "offboarding_case_id": "uuid (NN)",
  "principal_user_id": "uuid (NN)",
  "open_count": "integer (>= 0)",
  "transferred_count": "integer (>= 0)",
  "items": [
    {
      "c14_bucket_category": "enum(DEAL | TASK | PROMISE, NN — khớp 13 bucket C14 §2.6)",
      "source_subtype": "enum(CONTRACT_OWNER | RENEWAL_OWNER | HANDOFF_OR_BLOCKER_OWNER | PROMISE_OWNER, NN — chuẩn không tiền tố module)",
      "target_field": "enum(Contracts.owner_id | Contracts.renewal_owner_id | Delivery_Handoffs.delivery_owner_id | Delivery_Handoffs.custodian_id | Delivery_Handoffs.blocker_owner_id | Start_Authorizations.blocker_owner_id | Success_Plans.owner_id | Customer_Promises.promise_owner_id, NN)",
      "item_id": "uuid (NN)",
      "contract_id": "uuid (NN)",
      "workspace_id": "uuid (NN)",
      "current_status": "string (NN)",
      "owner_id": "uuid (NN)",
      "original_created_by_id": "uuid (NN — bất biến INT15)",
      "commission_policy_snapshot_id": "uuid | null (bất biến OC18)",
      "row_version": "integer (bigint NN)"
    }
  ],
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Input:**

```json
{
  "mode": "TRANSFER_OWNERSHIP",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "offboarding_case_id": "30303030-1111-4111-8111-111111110801",
  "case_type": "OFFBOARD",
  "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
  "principal_user_id": "55555555-5555-4555-8555-555555555502",
  "successor_user_id": "55555555-5555-4555-8555-555555555509",
  "item_ids": [
    "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
    "14141414-1414-4141-8141-141414140801",
    "17171717-1717-4171-8171-171717170801"
  ],
  "expected_row_version_map": {
    "dddddddd-dddd-4ddd-8ddd-ddddddddddd1": 4,
    "14141414-1414-4141-8141-141414140801": 2,
    "17171717-1717-4171-8171-171717170801": 1
  },
  "expected_permission_version": 9,
  "idempotency_key": "idem-m14-handover-m08-01",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0806"
}
```

- **Example Output:**

```json
{
  "offboarding_case_id": "30303030-1111-4111-8111-111111110801",
  "principal_user_id": "55555555-5555-4555-8555-555555555502",
  "open_count": 0,
  "transferred_count": 3,
  "items": [
    {
      "c14_bucket_category": "DEAL",
      "source_subtype": "CONTRACT_OWNER",
      "target_field": "Contracts.owner_id",
      "item_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
      "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "current_status": "ACTIVE",
      "owner_id": "55555555-5555-4555-8555-555555555509",
      "original_created_by_id": "55555555-5555-4555-8555-555555555502",
      "commission_policy_snapshot_id": "10101010-1111-4111-8111-111111111111",
      "row_version": 5
    },
    {
      "c14_bucket_category": "TASK",
      "source_subtype": "HANDOFF_OR_BLOCKER_OWNER",
      "target_field": "Delivery_Handoffs.delivery_owner_id",
      "item_id": "14141414-1414-4141-8141-141414140801",
      "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "current_status": "ACCEPTED",
      "owner_id": "55555555-5555-4555-8555-555555555509",
      "original_created_by_id": "55555555-5555-4555-8555-555555555502",
      "commission_policy_snapshot_id": null,
      "row_version": 3
    },
    {
      "c14_bucket_category": "PROMISE",
      "source_subtype": "PROMISE_OWNER",
      "target_field": "Customer_Promises.promise_owner_id",
      "item_id": "17171717-1717-4171-8171-171717170801",
      "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "current_status": "OPEN",
      "owner_id": "55555555-5555-4555-8555-555555555509",
      "original_created_by_id": "55555555-5555-4555-8555-555555555502",
      "commission_policy_snapshot_id": null,
      "row_version": 2
    }
  ],
  "idempotent_replay": false,
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0806"
}
```

---

## 3. Miền Sự kiện (`Domain Events` — qua `M23-F12` Internal Outbox `Lane 2`)

### 3.1. Envelope chuẩn bắt buộc (`ADR-005` & `M23.PublishInternalOutboxEvent`)

Mọi sự kiện do `M08` phát hành qua `M23-F12` (`Lane 2 STANDARD_INTERACTIVE`) mang đủ `6` trường chuẩn (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) cùng `aggregate_type`, `aggregate_id`, `aggregate_version`, `workspace_id`, `causation_id`, `payload`. **Tuyệt đối không nhúng `cost/margin` BOPLA hay PII thô vào payload sự kiện.**

- **Event Envelope Schema:**

```json
{
  "event_id": "uuid (NN)",
  "event_type": "enum(M08.ContractLinkedToDeal | M08.ContractActivated | M08.OrderScheduleCommitted | M08.DeliveryHandoffUpdated | M08.StartAuthorizationUpdated | M08.NoticeDeadlineApproaching | M08.TerminationSettlementApproved | M08.ContractCancelledOrTerminated, NN)",
  "schema_version": "string (NN — '1.0')",
  "aggregate_type": "enum(CONTRACT | SOW_VERSION | ORDER | DELIVERY_HANDOFF | START_AUTHORIZATION | TERMINATION_SETTLEMENT | SUCCESS_PLAN, NN)",
  "aggregate_id": "uuid (NN)",
  "aggregate_version": "integer (bigint >= 1)",
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "occurred_at": "timestamptz (UTC NN)",
  "correlation_id": "uuid (NN)",
  "causation_id": "uuid | null",
  "payload": {
    "contract_id": "uuid (NN)",
    "detail_note": "Object field-map sạch BOPLA/no-PII theo từng dòng sự kiện Mục 3.2"
  }
}
```

- **Example Envelope (`M08.StartAuthorizationUpdated`):**

```json
{
  "event_id": "01933c80-0000-7000-8000-000000000801",
  "event_type": "M08.StartAuthorizationUpdated",
  "schema_version": "1.0",
  "aggregate_type": "START_AUTHORIZATION",
  "aggregate_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeee0801",
  "aggregate_version": 2,
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "occurred_at": "2026-12-01T03:15:00Z",
  "correlation_id": "cccccccc-cccc-4ccc-8ccc-cccccccc0804",
  "causation_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0801",
  "payload": {
    "start_authorization_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeee0801",
    "contract_id": "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
    "order_id": "99999999-9999-4999-8999-999999990801",
    "handoff_key": "hoff:msa-0042:sow-01:v1",
    "m16_project_id": "15151515-1515-4151-8151-151515150801",
    "delivery_auth_status": "CREATIVE_ONLY_NO_MEDIA",
    "media_auth_status": "LOCKED",
    "m16_effective_start_mode": "CREATIVE_ONLY_NO_MEDIA",
    "client_ad_account_verified_ref": null,
    "exception_approval_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0801",
    "exposure_cap_amount": "15000000.00",
    "exception_expires_at": "2026-12-08T16:59:59Z"
  }
}
```

### 3.2. Danh mục 8 Sự kiện `M08` Phát hành (`Published Events` — `Lane 2`)

| Event Name | Payload cốt lõi | Consumers | Ý nghĩa & Kỷ luật xử lý |
| :--- | :--- | :--- | :--- |
| `M08.ContractLinkedToDeal` | `contract_id`, `contract_code`, `document_type`, `service_model`, `business_model` (`B2B \| B2C`), `deal_id`, `deal_handoff_version`, `accepted_quote_id`, `buyer_account_id` (`uuid \| null`), `buyer_contact_id` (`uuid \| null` — B2C `U05`), `legal_entity_id`, `source_mode`, `row_version` | `M02`, `M07`, `M10` (`C10`), `M24-F06` | `M02` chốt `Deals.downstream_contract_exists = true` (chặn `Reopen Won` trực tiếp tại `M02`); `M07` đồng bộ trạng thái liên kết hợp đồng; `M10` liên kết `deal_id <-> contract_id` trên `Policy_Snapshots`; `M24-F06` lập chỉ mục `Command_Palette_Index` (`CONTRACT`) & `CUSTOMER_360_TIMELINE`. |
| `M08.ContractActivated` | `contract_id`, `contract_code`, `parent_contract_id`, `document_type`, `service_model`, `business_model` (`B2B \| B2C`), `buyer_account_id` (`uuid \| null`), `buyer_contact_id` (`uuid \| null` — B2C `U05`), `legal_entity_id`, `branch_id`, `business_line_id`, `effective_from`, `effective_to`, `notice_deadline_at`, `renewal_mode`, `source_mode`, `suppress_automation_on_cutover`, `client_workspace_data_mode`, `sow_version_id`, `signed_snapshot_id`, `row_version` | `M01`, `M02`, **`M04` (`C04`)**, **`M05` (`C05`)**, `M10` (`C10`), `M17` (`C17`), `M14`, `M11` (`C11`), `M15` (`C15`), `M12` (`C12` — 2-Way Synced Wave 4), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05`, `M24-F06` | Xác nhận hợp đồng chính thức có hiệu lực (`SIGNED != ACTIVE`); `M01` hiển thị trạng thái hợp đồng `ACTIVE` trên hồ sơ Account/Contact; **`M04` kích hoạt hành trình Onboarding (`Master L616`, khi `source_mode = 'LIVE'` & `suppress_automation_on_cutover = false`) & bật lá chắn chống Win-back giả khách trả trước năm đang có hợp đồng hiệu lực (`CMO-U05`/`INT19`)**; **`M05` kích hoạt `C05-P04 LockReferralAttribution` cho hồ sơ giới thiệu `ELIGIBLE` (vẫn chưa chi thưởng tiền mặt cho tới khi thực thu `M09` `INV-05`, bỏ qua tự động hóa khi `suppress_automation_on_cutover = true`)**; `M10` kích hoạt hiệu lực hợp đồng cho pool hoa hồng; `M14` xác minh điều kiện `O06` khi cấp grant `CLIENT`; `M17` khởi tạo khung ngân sách gắn hợp đồng (`M17-F01`); `M12` mở ngữ cảnh hợp đồng hợp lệ cho VoC/CSAT & Recovery (`CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`); **`M18` (`C18`) ghi `Outcome_Events (CONTRACT_ACTIVATED)` và đếm khách hàng đang hoạt động/mới ký theo `O01` (`Fail-Closed` tách `CUTOVER_INFLIGHT`)**; `M24-F05/06` cập nhật projection & thông báo nội bộ (bỏ qua spam nếu `suppress_automation_on_cutover = true`). |
| `M08.OrderScheduleCommitted` | `contract_id`, `order_id`, `order_code`, `sow_version_id`, `business_model` (`B2B \| B2C`), `buyer_account_id` (`uuid \| null`), `buyer_contact_id` (`uuid \| null` — B2C `U05`), `legal_entity_id`, `branch_id`, `business_line_id`, `currency_code`, `tax_basis` (`NET_EXCL_TAX \| GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX`), `agency_service_grand_total`, `client_media_pass_through_total`, `media_funding_mode`, `minimum_commitment_amount`, `service_periods[]`, `payment_milestones[]` (`[{milestone_id, milestone_code, milestone_kind, service_period_id \| null, due_basis, scheduled_due_at, economic_scope, expected_net_amount, tax_code_ref, order_line_components: [{order_line_id, line_category, economic_scope, net_amount, tax_basis, tax_code_ref, tax_amount \| null}]}]`), `source_mode`, `suppress_automation_on_cutover`, `row_version` | `M09` (`C09`), `M10` (`C10`), `M11` (`C11`), `M15` (`C15`), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F06` | `M09` tiêu thụ idempotent theo `(contract_id, order_id, payment_milestone_id := milestone_id, order_line_id)` sinh SSoT `Payment_Obligations` (khi `media_funding_mode == 'CLIENT_DIRECT_PAY'`, `payment_milestones[]` **chứa `0` mốc `MEDIA_PREFUND`** theo `GM3-02`; không suy thuế khi `tax_code_ref = POLICY_DRAFT_UNSET`); **`M17` chỉ seed `Media_Funding_Authorizations` 5-tuple duy nhất từ sự kiện này** (không seed từ `M07.QuoteAccepted`); `M15` đồng bộ tham chiếu `(order_id, order_line_id)` cho chiến dịch khách hàng; `M11` đồng bộ phụ lục CR thương mại đã chốt; `M10` ràng buộc `Commission_Pools` vào `(contract_id, order_id)`; **`M18` (`C18`) cập nhật `Contracted / Scheduled Value` tách `Rổ 2` khỏi `Rổ 3` (`INV-20`)**; `M24-F06` chiếu `Command_Palette_Index` (`ORDER`). |
| `M08.DeliveryHandoffUpdated` | `delivery_handoff_id`, `handoff_key`, `contract_id`, `sow_version_id`, `order_id`, `handoff_status` (`SUBMITTED \| CLIENT_INPUT_BLOCKED \| ACCEPTED`), `delivery_owner_id`, `m16_project_id`, `blocker_owner_id`, `blocker_due_at`, `success_plan_id`, `entitlement_snapshot_id`, `row_version` | `M13`, `M16`, `M11` (`C11`), `M15` (`C15`), `M12` (`C12` — 2-Way Synced Wave 4), `M24-F05`, `M24-F06` | `M24-F05` thông báo Delivery PM nhận bàn giao hoặc nhắc chủ thể xử lý `CLIENT_INPUT_BLOCKED`; `M13` mở ngữ cảnh đặt lịch `KICKOFF` (`subject_type = CONTRACT`); `M11`/`M15`/`M12` (`m08_success_plan_id`, Onboarding Survey & `Entitlement_Snapshots`) đồng bộ ngữ cảnh bàn giao. |
| `M08.StartAuthorizationUpdated` | `start_authorization_id`, `contract_id`, `order_id`, `handoff_key`, `m16_project_id`, `delivery_auth_status`, `media_auth_status`, `m16_effective_start_mode` (`PENDING_START \| CREATIVE_ONLY_NO_MEDIA \| FULL \| null` — `null` khi `delivery_auth_status == REVOKED`), `client_ad_account_verified_ref`, `exception_approval_request_id`, `exposure_cap_amount`, `exception_expires_at`, `row_version` | `M16`, `M17` (`C17`), `M11` (`C11`), `M15` (`C15`), `M24-F05`, `M24-F06` | **`M16` đồng bộ mở khóa/thu hồi `Projects.status` (`PENDING_START -> ACTIVE` đúng `start_authorization_mode = CREATIVE_ONLY_NO_MEDIA \| FULL`, hoặc `-> BLOCKED` khi `delivery_auth_status == REVOKED` / `m16_effective_start_mode == null`)**; `M17` đọc đúng `(delivery_auth_status, media_auth_status, m16_effective_start_mode, client_ad_account_verified_ref)` để giữ khóa chi Media khi `m16_effective_start_mode IN ('PENDING_START', 'CREATIVE_ONLY_NO_MEDIA', null)` (`M08-AC02`, `CEO-U05`). **CẤM phát sự kiện này khi `M08` chỉ cập nhật Read-Only Projection từ `M17.MediaFundingStatusChanged` (`GM3-03`)**. |
| `M08.NoticeDeadlineApproaching` | `contract_id`, `contract_code`, `business_model`, `buyer_account_id`, `buyer_contact_id`, `owner_id`, `renewal_owner_id`, `effective_to`, `notice_deadline_at`, `notice_timezone`, `days_remaining`, `reminder_step_code`, `renewal_mode` (`MANUAL_COMMERCIAL_REVIEW_ONLY`), `health_status` *(Read-Only Projection từ `M17/M18`; `UNKNOWN` khi `O07` chưa `ACTIVE`)* | `M24-F05`, `M24-F06`, `M02`, **`M04` (`C04`)**, `M12` (`C12` — 2-Way Synced Wave 4) | `M24-F05` phát cảnh báo nội bộ cho AM/Sales/Manager (tôn trọng `Quiet Hours`, cấm `CUTOVER_INFLIGHT` quá khứ); **`M04` lập/tính lại lịch nhắc gia hạn động theo `notice_deadline_at` (`60d != 45d`, `CX-U18`), cấm tuyệt đối timer tự gia hạn hợp đồng (`INT30`)**; `M12` kiểm tra tín hiệu VoC/CSAT & cảnh báo các `Recovery_Cases` chưa đóng trước cửa sổ gia hạn; **tuyệt đối không tự gia hạn hợp đồng hay tự tạo `Order` mới (`UC10`, `INT30`)**. |
| `M08.TerminationSettlementApproved` | `termination_settlement_id`, `contract_id`, `order_id`, `termination_effective_at`, `approval_request_id`, `retained_minimum_commitment_amount`, `dispute_active`, `proposed_obligation_adjustments[]` (`[{payment_milestone_id, order_line_id \| null, adjustment_direction, currency_code, adjustment_amount, accounting_note}]`), `row_version` | `M09` (`C09`), `M10` (`C10`), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05` | `M09` ánh xạ tất định `CREDIT_FUTURE_REVERSAL -> CREDIT`, `DEBIT_EARLY_EXIT_FEE -> DEBIT`, `RETAIN_AS_IS -> NO-OP` vào `Obligation_Adjustments` (`Append-Only`), giữ nguyên hóa đơn kỳ đã phục vụ & `minimum_commitment` (`M08-AC04`, `RV06`, `CEO-U25`); `M10` bảo toàn hoa hồng hợp lệ theo `minimum_commitment`; `M17` khóa giải ngân mới sau `termination_effective_at` và đóng băng `non_refundable_exposure_amount` (`CEO-U05`); **`M18` (`C18`) ghi nhận quyết toán thanh lý sớm & doanh thu cam kết giữ lại trên P&L**. |
| `M08.ContractCancelledOrTerminated` | `contract_id`, `contract_code`, `deal_id`, `parent_contract_id`, `termination_kind` (`VOID_BEFORE_EFFECTIVE \| TERMINATE_EARLY \| EXPIRED_CLOSED`), `termination_effective_at`, `dispute_active`, `active_legal_hold_ids[]`, `evidence_deletion_frozen`, `client_owned_ad_assets_auto_revoke_blocked`, `m16_project_ids[]`, `row_version` | `M02`, **`M04` (`C04`)**, **`M05` (`C05`)**, `M14`, `M16`, `M09` (`C09`), `M17` (`C17`), `M11` (`C11`), `M15` (`C15`), `M12` (`C12` — 2-Way Synced Wave 4), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24-F05`, `M24-F06` | **`M02`:** nếu `termination_kind == 'VOID_BEFORE_EFFECTIVE'`, đặt lại `Deals.downstream_contract_exists = false` (mở khả năng `Reopen Won` qua `M23-F04`); **`M04`:** thoát ngay hành trình Onboarding/Renewal liên kết & gọi `C19-P07` rút các intent chờ trước socket (`M04-AC02`); **`M05`:** hủy quyền hưởng chưa thực thu (`VOIDED_ON_CONTRACT_CANCEL` khi `VOID_BEFORE_EFFECTIVE`) và gắn cảnh báo đối soát nếu `dispute_active = true`; **`M16`:** chấm dứt (`TERMINATED`) các `Projects` liên kết `m16_project_ids[]` và chặn phát hành mới; **`M14`:** thu hồi `Contract_Workspace_Grants` hết hiệu lực & bump `permission_version` (giữ `evidence_deletion_frozen` khi `dispute_active = true` `CX-U19`); **`M17`:** đóng băng `Budgets -> FROZEN` và chuyển `Media_Funding_Authorizations -> SUSPENDED` + tạo Task `C16` tắt Ads (`CEO-U05`); **`M12`:** hủy lời mời khảo sát chưa gửi & giữ nguyên hồ sơ `Recovery_Cases`/`CAPA` có tranh chấp hoặc Legal Hold (`CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`); **`M18` (`C18`):** cập nhật chỉ số rời bỏ khách hàng (`Churn`), phân tách `VOID_BEFORE_EFFECTIVE` vs `TERMINATE_EARLY` vs `EXPIRED_CLOSED` và phát `RETRACTION` nếu conversion chưa chốt; **`M24`:** làm mới `Command_Palette_Index` & `Read_Model_Projections`. |

### 3.3. Sự kiện `M08` Lắng nghe (`Subscribed Events`)

| Event Name | Nguồn | Hành vi xử lý bắt buộc tại `M08` | Tham chiếu |
| :--- | :--- | :--- | :--- |
| `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` | `M01` | Đồng bộ ánh xạ `signer_contact_id` / `buyer_contact_id` trên Hợp đồng `DRAFT / IN_LEGAL_REVIEW`; giữ nguyên bất biến `Signed_Contract_Snapshots` & `Contract_Acceptance_Evidences` đã ký; cảnh báo tái kiểm `C01-P03` (`CLIENT_APPROVER \| DECISION_MAKER` cho `B2B`) hoặc `C01-P02` (`B2C U05`) nếu thẩm quyền/định danh thay đổi trước lúc ký. | [C01](M01-IDENTITY-PROFILE-EVENTS.md) |
| `M02.DealWonHandedOff`, `M02.DealLostOrReopened` | `M02` | Tiếp nhận snapshot Deal `WON` (`QUOTE_ACCEPTED` hoặc grandfathered `FAST_TRACK_APPROVED` `GM-09B`) khử trùng theo `(deal_id, handoff_version)` để sẵn sàng tạo Hợp đồng; nếu nhận `WON_CORRECTION_APPROVED` trước khi ký hợp đồng thì đánh dấu bản `DRAFT` liên kết sang `CANCELLED`. | [C02](M02-DEAL-WON-HANDOFF.md) |
| `M07.QuoteAccepted`, `M07.QuoteSuperseded`, `M07.QuoteExpiredOrRejected`, `M07.QuoteLostOrVoided` | `M07` | Liên kết Quote `ACCEPTED` (gồm cả Quote Gia hạn `origin_kind = CONTRACT_RENEWAL` theo `GM3-02` & Quote CR `ADDENDUM`) vào hàng chờ khởi tạo Hợp đồng (`C07-P02`); nếu Quote đang gắn vào bản `DRAFT` chưa reserve bị `Superseded`/`Expired`/`Voided` thì khóa bản nháp yêu cầu chọn Revision `ACCEPTED` mới nhất. | [C07](M07-QUOTE-COMMITMENT.md) |
| `M09.ObligationCreatedOrAdjusted`, `M09.DepositOrPaymentAllocated`, `M09.RefundReservedOrConfirmed` | `M09` | Khi nhận `M09.ObligationCreatedOrAdjusted`, đồng bộ `Payment_Schedule_Milestones.m09_sync_status`, nối idempotent `obligation_id` vào mảng `m09_obligation_refs uuid[]` (`1:N`) và cập nhật `dispute_active`. Khi nhận `M09.DepositOrPaymentAllocated` cho mốc **`DEPOSIT` (`AGENCY_SERVICE_ECONOMICS`)**, kích hoạt đánh giá `Start_Authorizations` (`C08-P04`) mở `delivery_auth_status -> FULL` *(từ `SL05`, `M08` **không** tự tính đè `media_auth_status` từ `M09`, nhường quyền SSoT 5-tuple duy nhất cho `M17` theo `GM3-03`)*. Khi nhận `M09.RefundReservedOrConfirmed (ALLOCATED_REVERSAL)` chạm mốc `DEPOSIT` trước kickoff, cảnh báo Finance/PM và tái đánh giá cổng `delivery_auth_status`. | [C09](M09-ALLOCATION-REFUND-EVENTS.md) |
| `M10.PolicySnapshotAndPoolLocked` | `M10` | Cập nhật idempotent cột `Contracts.commission_policy_snapshot_id = payload.policy_snapshot_id` (giữ `null` khi `snapshot_state == 'PENDING_POLICY_FAIL_CLOSED'`) theo `contract_id`, bảo toàn dấu vết chính sách hoa hồng bất biến khi chuyển giao sở hữu qua `C08-P06` (`OC18`, `CEO-U15`, `AUD-W3-H07`). | [C10](M10-COMMISSION-PAYOUT-ROUTE.md) |
| `M17.MediaFundingStatusChanged`, `M17.BudgetRevisionApproved`, `M17.BudgetClosedOrFrozen` | `M17` | **`GM3-03` (`Single SSoT Media Auth`):** Từ `SL05`, `M17` giữ SSoT duy nhất cấp `order_line_id` 5-tuple; khi nhận `M17.MediaFundingStatusChanged` (kèm `funding_mode`, `order_id`, `order_line_id`, `new_status`), `M08` cập nhật `Start_Authorizations.media_auth_status` như **Read-Only Worst-Line Projection** trên toàn bộ các dòng Media của `order_id` (`SUSPENDED` > `LOCKED` > `CLIENT_DIRECT_PAY_AUTHORIZED \| AGENCY_PREPAID_AUTHORIZED \| AGENCY_POSTPAID_AUTHORIZED`), và **TUYỆT ĐỐI CẤM phát ngược `M08.StartAuthorizationUpdated`** từ nhánh nhận projection này (chống ping-pong loop `INV-03`). Khi nhận `M17.BudgetRevisionApproved` & `M17.BudgetClosedOrFrozen`, đồng bộ trạng thái tham chiếu ngân sách read-only trên màn hình Hợp đồng/Order (không sửa điều khoản thương mại đã ký). | [C17](M17-MEDIA-FUNDING-EVENTS.md) |
| `M15.StrategyBriefApproved`, `M15.ImcPlanApprovedOrSuperseded`, `M15.CampaignLaunchGateEvaluated`, `M15.CampaignLifecycleTransitioned` | `M15` | Đồng bộ trạng thái tham chiếu Brief `EXECUTION_POST_SOW`, bản chụp `IMC_Plans` đã đóng băng và trạng thái thực thi chiến dịch (`LAUNCH_APPROVED_PENDING_CHANNEL_LIVE / LIVE / PAUSED / COMPLETED`) lên hồ sơ Onboarding/Hợp đồng read-only (không tự sửa điều khoản SOW đã ký). | [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md) |
| `M11.TicketCreatedOrTriaged`, `M11.TicketSlaClockCompletedOrBreached`, `M11.TicketUpdatePromiseScheduledOrMissed`, `M11.TicketResolutionRouteDispatched`, `M11.TicketRemedyProposalStatusChanged`, `M11.TicketResolvedOrReopened`, `M11.TicketClosed`, `M11.MajorIncidentOrEscalationUpdated` | `M11` | Đồng bộ trạng thái Ticket bảo hành/khiếu nại, lời hứa cập nhật hỗ trợ và cờ `has_blocking_severe_ticket` (`CMO-U10` cảnh báo khóa đề xuất Upsell khi đang có sự cố `S1` mở) lên hồ sơ Hợp đồng/`Success_Plans` read-only mà không tự sửa điều khoản SOW gốc. | [C11](M11-TICKET-SLA-EVENTS.md) |
| `M12.VocMetricSnapshotComputed`, `M12.QualityGateEvidenceEvaluated`, `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryRemedyProposalUpdated`, `M12.RecoveryCaseVerifiedOrClosed` | `M12` | Đồng bộ chỉ số VoC/CSAT/NPS theo vai trò B2B, tín hiệu bằng chứng chất lượng (`NO_SURVEY_RESPONSE != 100%`), trạng thái ca phục hồi trải nghiệm (`Recovery_Cases`) & đề xuất khắc phục trên hồ sơ Hợp đồng/`Success_Plans` read-only phục vụ đánh giá gia hạn (`M08-F06`); tuyệt đối không tự động sửa điều khoản SOW, nghĩa vụ thanh toán hay thay thế `Success_Plans.health_status` SSoT của `M17`/`M18` (`CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`). | [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) |
| `M04.JourneyInstanceCompletedOrExited` | `M04` | Đối chiếu read-only trạng thái hoàn tất hoặc thoát sớm của hành trình tự động Onboarding (`Master L616`) và chuỗi nhắc gia hạn trước `notice_deadline_at` (`UC10`, `CX-U18`) trên hồ sơ Hợp đồng/`Success_Plans` (tuyệt đối không tự gia hạn hợp đồng hay tự đổi trạng thái `Contracts`/`Orders` theo `INT30`, `INV-05`, `CR-20261123-M04-JOURNEY-ALIGNMENT`). | [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) |
| `M05.ReferralAttributionLockedOrAmended` | `M05` | Đồng bộ read-only tham chiếu `attribution_lock_id` và `beneficiary_route` trên ngữ cảnh nội bộ Hợp đồng (`AGENCY` only — ẩn `100%` khỏi `PORTAL_CLIENT` theo `INV-02`), phục vụ truy vết chống cộng trùng với `M10` (`U23-R`, `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`). | [C05](M05-REFERRAL-LOYALTY-EVENTS.md) |
| `M13.AppointmentConfirmed`, `M13.AppointmentOutcomeRecorded` | `M13` | Đối khớp trực tiếp theo **`Success_Plans.kickoff_appointment_id == payload.appointment_id`** (bỏ điều kiện lọc theo trường `appointment_type` không tồn tại trên `C13 §3.2` theo `AUD-W3-H03`): cập nhật lịch Kickoff đã chốt trên `Success_Plans`, và khi `outcome_status == 'COMPLETED'` tự động điền `kickoff_completed_at = payload.actual_end_at` & đóng `Customer_Promises` tương ứng (không tự chuyển `Start_Authorizations`; `NO-OP` an toàn ở `SL04` khi `Success_Plans` hoãn sang `SL06 / Wave 4`). | [C13](M13-APPOINTMENT-BOOKING-EVENTS.md) |
| `M14.WorkspaceActivated`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned`, `M14.PermissionVersionBumped` | `M14` | `WorkspaceActivated (CLIENT)`: kiểm cổng `O06` (giữ `AGGREGATE_ONLY` nếu thiếu DPA `CLEAN` + `M20.Processing_Records = ACTIVE`); `UserOffboardingLocked` & `WorkHandoverAssigned`: chạy `C08-P06` bàn giao 2 pha (`CONTRACT_OWNER`, `RENEWAL_OWNER`, `HANDOFF_OR_BLOCKER_OWNER`, `PROMISE_OWNER`); thu hồi BOPLA cache khi permission thay đổi. | [C14](M14-PRINCIPAL-ACCESS-DECISION.md) |
| `M16.ProjectInitialized`, `M16.DeliverableAccepted`, `M16.ProjectChangeRequestRaised`, `M16.ClientWaitIntervalRecorded` | `M16` | `ProjectInitialized`: neo `m16_project_id` về `Delivery_Handoffs`; `DeliverableAccepted`: cập nhật mốc nghiệm thu SOW/milestone sẵn sàng kích hoạt `Payment_Schedule_Milestones` (`AFTER_DELIVERABLE_ACCEPTANCE`); `ProjectChangeRequestRaised`: giữ bất biến `committed_due_at` & hợp đồng gốc chờ `M07 C07-P03 -> M08 ADDENDUM`; `ClientWaitIntervalRecorded`: chỉ lưu bằng chứng lịch sử, **không tự dời hạn hợp đồng `effective_to` hay `committed_due_at` (`CMO-U14`)**. | [C16](M16-TASK-CORE-COMMANDS.md) |
| `M19.OutboundDispatchResulted` | `M19` | Chỉ tiêu thụ khi `ENABLE_M08_EXTERNAL_ESIGN_P1 = ON` (tắt cứng ở `SL04`): ghi nhận trạng thái gửi/e-Sign ngoài (`SENT` / `UNKNOWN_OUTCOME` / `FAILED_TERMINAL`) theo `INV-26`, cấm tự đánh dấu `SIGNED` khi timeout. | [C19](M19-DURABLE-INGEST-OUTBOX.md) |
| `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged` | `M20` | **`INV-27` (`Lane 3`):** Worker `privacy_erasure_system_role` lấy khóa dòng **`SELECT ... FOR UPDATE`** trên **`SOW_Versions`, `Signed_Contract_Snapshots`, `Delivery_Handoffs`** (tuyệt đối không sửa bảng `Nhóm C` `Contract_Acceptance_Evidences` / `Contract_Lifecycle_Events`; đồng bộ `Contracts.pending_erasure_ledger_ids[]` cho `signer_contact_id`): nếu `cardinality(active_legal_hold_ids) > 0` hoặc `dispute_active = true` thì nối `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`; nếu `= 0` và không tranh chấp thì scrub PII tuần tự, nối `redacted_deletion_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc & tính lại `redacted_content_sha256`. Các tệp `Signed_Contract_Snapshots.signed_asset_version_id` & `Customer_Promises.evidence_asset_version_id` đăng ký trên `C23 §2.4`/`C20 §2.4` dưới `owner_resource_type = 'CONTRACT'`. Khi `M20.LegalHoldChanged (CONTRACT)` phát `ACTIVE/RELEASED`, `M08` đồng bộ cascade `active_legal_hold_ids[]` từ `Contracts` xuống các bảng con `SOW_Versions`, `Signed_Contract_Snapshots`, `Delivery_Handoffs` và tự động quét xóa bù `pending_erasure_ledger_ids[]` khi hold về `0` (và hết tranh chấp). | [C20](M20-SUPPRESSION-PRIVACY-GATE.md) |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | `M23` | Mở khóa chuyển bước sau kiểm tra CAS `row_version` cho `CONTRACT_NONSTANDARD_TERM`, `CONTRACT_START_EXCEPTION`, `CONTRACT_MEDIA_CREDIT_EXCEPTION`, `CONTRACT_TERMINATION_SETTLEMENT`, `CONTRACT_BUYER_GRANT_CHANGE`; mở quyền dùng tệp PDF ký / DPA / biên lai cọc Finance khi `scan_status = 'CLEAN'`; đồng bộ `ENABLE_M08_EXTERNAL_ESIGN_P1` (`OFF` ở `SL04`). | [C23](M23-PLATFORM-GOVERNANCE-OUTBOX.md) |
| `M18.AccountCompositeHealthAggregated`, `M18.ReportSnapshotPublishedOrRestated` | `M18` | Đồng bộ **Read-Only Projection** `Success_Plans.health_status` cấp Account/Contract từ SSoT BI Aggregator `M18` (giữ `UNKNOWN` khi `GAP-M18-01` ở `DRAFT`, công nhận `NOT_APPLICABLE_PARTNER_NONE` theo `INV-17`, và không phát ngược loop `GM3-05`), đồng thời gắn tham chiếu chỉ đọc các `Report_Snapshots` (`PUBLISHED` / `SUPERSEDED`) đã cấp quyền `O06 = AGGREGATE_ONLY` lên ngữ cảnh Hợp đồng/`Success_Plans` (`CR-20261204-M18-BI-REPORTING-ALIGNMENT`). | [C18](M18-METRIC-FACTS-EXPORT.md) |

---

## 4. Ma trận Kiểm thử Hợp đồng (Contract Test Matrix — `Not Run`)

| Test ID | Port / Event | Điều kiện & Trường hợp biên | Kết quả kỳ vọng (Contract Assertion) | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `C08-T01` | `C08-P01` | `PORTAL_CLIENT` và `AGENCY_SALES` (thiếu `FINANCIAL_COST_READ`) gọi đủ 3 cờ `include_orders_and_schedule`, `include_entitlements_and_promises`, `include_internal_cost_and_notes = true`; `PORTAL_CLIENT` khác tài khoản gọi vào `contract_id` bên ngoài | Trong phạm vi grant: `200 OK`, trả đủ `order_lines[]` (`tax_basis`), `service_periods[]`, `payment_milestones[]` (`m09_obligation_refs[]` `1:N`), `success_plan`, `customer_promises[]`, đồng thời đặt `commercial_cost_visibility = MASKED_BY_BOPLA` & `internal_cost_and_notes = null` (`CEO-U17`); ngoài phạm vi: `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`) | `Not Run` |
| `C08-T02` | `C08-P02` | Tạo `1` `MSA (FRAMEWORK_ONLY)` quote-free + `2` child `SOW_ORDER_FORM` (`C07-P02`), `1` hợp đồng `B2C` (`buyer_account_id = null, buyer_contact_id NN`, ký `RECORD_SIGNED_AND_ACTIVATE`), và thử truyền mốc `MEDIA_PREFUND` cho dòng `CLIENT_DIRECT_PAY` | `200 OK` cho `MSA`, `2` SOW con & hợp đồng `B2C` (`ContractLinkedToDeal` & `ContractActivated` mang đủ `buyer_contact_id` + `business_model`); truyền `MEDIA_PREFUND` cho `CLIENT_DIRECT_PAY` bị chặn cứng `422 CLIENT_DIRECT_PAY_FORBIDS_MEDIA_PREFUND_MILESTONE` (`GM3-02`) | `Not Run` |
| `C08-T03A` | `C08-P02` (`200 OK`) | Tạo `ADDENDUM` gắn `parent_contract_id` & Quote CR từ `C07-P03` để sửa phạm vi/giá cho hợp đồng đã `SIGNED/ACTIVE` (`INV-28`, `E01`) | `200 OK`: giữ nguyên 100% `Signed_Contract_Snapshots` & `SOW_Versions` gốc, tạo mới bản ghi `ADDENDUM` và `Order` chênh lệch | `Not Run` |
| `C08-T03B` | `C08-P02` (`409 Conflict`) | Cố gọi sửa trực tiếp giá/`Order_Lines`/điều khoản trên hợp đồng đã `SIGNED/ACTIVE` hoặc gửi lệch `expected_row_version` (`INV-28`) | Trả `409 CONTRACT_IMMUTABLE_USE_ADDENDUM` (hoặc `409 VERSION_CONFLICT` giữ nguyên form `Draft`); bản ghi gốc bất biến `100%` | `Not Run` |
| `C08-T04` | `C08-P02` Gate | Cố chuyển `Contract B2B` sang `PENDING_SIGNATURE` / `ACTIVE` khi `M01.Accounts.tax_verification_status = UNVERIFIED` (`C01 L687`), hoặc `signer_contact_id` thiếu `CLIENT_APPROVER`/`DECISION_MAKER` tại `C01-P03` (hay `B2C` lệch `buyer_contact_id`), hoặc file PDF ký `PENDING`/`INFECTED`, hoặc đổi `buyer_account_id` khi còn `Contract_Workspace_Grants` (`RV10`) | Chặn `422 ACCOUNT_TAX_UNVERIFIED`, `422 SIGNER_AUTHORITY_OR_ASSET_INVALID`, và `409 BUYER_ACCOUNT_LOCKED_BY_ACTIVE_GRANT`; không chuyển trạng thái | `Not Run` |
| `C08-T05A` | `C08-P03` (`200 OK`) | Chạy `ACCEPT_HANDOFF` cho `2` SOW dưới cùng `1 MSA` (và `1` hợp đồng `B2C` truyền `client_account_id = null, client_contact_id = buyer_contact_id` sang `C16-P03`), sau đó replay lại lệnh của SOW #1 cùng `handoff_key` (`M08-AC01`, `CEO-U04`, `INT09`, `U05`, `INV-28`) | Tạo đúng `M16.Projects` tương ứng cho cả `B2B` & `B2C`; lần replay trả `200 OK (idempotent_replay = true)` cùng `m16_project_id` cũ, tuyệt đối không tạo Project dư | `Not Run` |
| `C08-T05B` | `C08-P03` (`409 Conflict`) | Gửi cùng `handoff_key` nhưng khác `sow_version_id`/`order_id` hoặc lệch `expected_row_version` (`INV-28`) | Chặn `409 HANDOFF_KEY_CONFLICT` / `409 VERSION_CONFLICT`, giữ nguyên gói bàn giao và không phát sinh Project rác | `Not Run` |
| `C08-T06` | `C08-P04` & `M17.MediaFundingStatusChanged` | (a) Cấp ngoại lệ `GRANT_DELIVERY_EXCEPTION_U08` mở `CREATIVE_ONLY_NO_MEDIA` + `media_auth_status = LOCKED` vs cố mở kèm chi Media / Sales tự bấm cọc; (b) Ở `SL05` nhận `M17.MediaFundingStatusChanged` trên Order có 2 dòng Media (`FUNDED_ACTIVE` vs `SUSPENDED`) | (a) `200 OK` cho `CREATIVE_ONLY_NO_MEDIA`, chặn `422 START_AUTH_MEDIA_GATE_LOCKED` / `403 DEPOSIT_CONFIRMATION_FINANCE_ONLY`; (b) `M08` chiếu đúng Worst-Line `media_auth_status = SUSPENDED` và **0 phát ngược `M08.StartAuthorizationUpdated`** (`GM3-03`) | `Not Run` |
| `C08-T07` | `C08-P04` (`O04` Gate & Backfill `SL04->SL05`) | Yêu cầu `AGENCY_POSTPAID_AUTHORIZED` khi chính sách `O04` ở `DRAFT` (`[OPEN-GAP: GAP-M08-02]`), và kiểm tra backfill các `Start_Authorizations` cọc tay `SL04` sang `CUTOVER_INFLIGHT` khi nâng `SL05` (`AUD-W3-L03`) | Chặn cứng `422 MEDIA_CREDIT_POLICY_DRAFT_FAIL_CLOSED`; các đơn cọc tay `SL04` backfill khớp `100%` sang `M09`/`M17` (`opening_balance_no_live_commission = true` cho cọc đầu kỳ) | `Not Run` |
| `C08-T08` | `M08-F06` & `C08-P05` | Hợp đồng `notice_value = 60 CALENDAR_DAYS` (`Asia/Ho_Chi_Minh`) chạy qua `M23.ComputeBusinessCalendarShift` và AM bấm `START_RENEWAL_COMMERCIAL_FLOW` (`PA-A`, `BR05`, `UC10`, `RV03`, `CX-U18`, `INT30`, `GM3-02`) | Tính đúng `notice_deadline_at` 60 ngày; **0** hợp đồng/Order tự gia hạn bởi timer; `START_RENEWAL_COMMERCIAL_FLOW` gọi thẳng **`C07-P03 (origin_kind = CONTRACT_RENEWAL, parent_contract_id = contract_id NN, deal_id = null)`** trả `renewal_quote_id` (**0 gọi `C02-P01` tạo Lead giả**; `deal_id` tùy chọn khi Upsell) | `Not Run` |
| `C08-T09` | `C08-P05` | (a) Gọi `VOID_BEFORE_EFFECTIVE` trên hợp đồng đã có nghĩa vụ `M09`/work `M16` vs chưa có; (b) `APPROVE_AND_EXECUTE_TERMINATION` khi `dispute_active = true` có `minimum_commitment` (`M08-AC04`, `RV06`, `CX-U19`, `CEO-U25`) | (a) Chặn `422 VOID_FORBIDDEN_AFTER_OBLIGATION_OR_WORK` khi đã có nghĩa vụ/work; (b) `200 OK`: giữ `minimum_commitment` & hóa đơn cũ, phát `M08.TerminationSettlementApproved` sang `M09`, đặt `evidence_deletion_frozen = true` & `client_owned_ad_assets_auto_revoke_blocked = true` | `Not Run` |
| `C08-T10` | `C08-P02`, `O06`, `M10` & `M13` | Kích hoạt `CLIENT` Portal thiếu DPA (`O06`), nạp hợp đồng `CUTOVER_INFLIGHT`, nhận `M10.PolicySnapshotAndPoolLocked` và nhận `M13.AppointmentOutcomeRecorded` khớp `Success_Plans.kickoff_appointment_id` | Khóa cứng `AGGREGATE_ONLY` (`422 DPA_REQUIRED_FOR_CLIENT_PII`); `CUTOVER_INFLIGHT` tắt spam nhắc quá khứ; đồng bộ `Contracts.commission_policy_snapshot_id`; khớp đúng `kickoff_appointment_id` không cần `appointment_type` | `Not Run` |
| `C08-T11` | `M20.SubjectErasureExecuted` | Xóa PII đa chủ thể liên tiếp (`ledger_A`, `ledger_B`) trên `SOW_Versions` / `Signed_Contract_Snapshots` / `Delivery_Handoffs` (1 case không Hold/Dispute, 1 case đang `ACTIVE Legal Hold` hoặc `dispute_active = true`) (`INV-27`) | Case không Hold/Dispute: `Lane 3 SELECT ... FOR UPDATE`, giữ nguyên `content_sha256` gốc, tính `redacted_content_sha256`, nối `[ledger_A, ledger_B]` vào `redacted_deletion_ledger_ids[]`; Case Hold/Dispute: ghi `pending_erasure_ledger_ids[]`; `Nhóm C` `Contract_Acceptance_Evidences` bất biến | `Not Run` |
| `C08-T12` | `C08-P06` | `M14-F06` gọi `ListOpenContractsForPrincipal` & `TransferContractOwnership` (`case_type = OFFBOARD \| BRANCH_TRANSFER \| ROLE_CHANGE`, `handover_phase = PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER`) | Chuyển giao đầy đủ `CONTRACT_OWNER`, `RENEWAL_OWNER` (`DEAL`), `HANDOFF_OR_BLOCKER_OWNER` (`TASK` — gồm `Delivery_Handoffs.delivery_owner_id`, `Start_Authorizations.blocker_owner_id`, `Success_Plans.owner_id`), `PROMISE_OWNER` (`PROMISE`), giữ bất biến `original_created_by_id` & `commission_policy_snapshot_id` (`CEO-U15`, `OC18`, `AUD-W3-M03`) | `Not Run` |
