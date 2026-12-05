# Contract C02 — `M02` Lead Intake, Pipeline Transitions & Deal Won Handoff (`v1.0`)

- **Mã hợp đồng:** `C02`
- **Tên giao diện:** `M02 — Lead Intake, Claim, Convert, Handover & Deal Won Commercial Handoff Contract`
- **Phạm vi & Trạng thái:** `Reviewed (v1.0 — Đã đồng bộ GM-01, GM-03, GM-04, GM-05, GM-09A, GM-09B theo DEC-20261118-WAVE1-2-GRILL-ME; Chủ dự án phê duyệt nâng Reviewed toàn Wave 2 ngày 2026-11-18; Documentation-Only)` *(Khóa bề mặt `v1.0` ở Wave 2; tuân thủ `INV-04`, `INV-05`, `INV-06`, `INV-14`, `INV-18`, `INV-23`, `INV-25`, `INV-26`, `INV-27`, `INV-28`; các tham số mở `[OPEN-GAP: O01]`, `[OPEN-GAP: O07]`, `[OPEN-GAP: GAP-06]`, `[OPEN-GAP: W-O03]`, `[OPEN-GAP: GAP-M02-01..05]` giữ `Fail-Closed` hoặc chạy theo `Safe Default` đã duyệt)*
- **Approved_Scope:** `Wave 2 — M02 Lead, Deal Pipeline & Deal Won Handoff Public Contract (C02 v1.0; Documentation-Only — application_tests: Not Run)`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `Clarify Pha 2 M02 (A1..A5 — 2026-11-17); CR-20261117-M02-PIPELINE-ALIGNMENT; DEC-20261118-WAVE1-2-GRILL-ME; OWNER-SIGNOFF-WAVE2-REVIEWED-2026-11-18; CR-20261118-M07-COMMERCIAL-ALIGNMENT; CR-20261119-M08-CONTRACT-START-ALIGNMENT; DEC-20261122-WAVE3-GRILL-ME; CR-20261122-WAVE3-BACKSYNC-CLOSING; CR-20261122-M15-CAMPAIGN-ALIGNMENT; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Approved_At:** `2026-11-18`
- **Phiên bản:** `v1.0` (`schema_version = "1.0"`, additive-only compatibility)
- **Module cung cấp (`SSoT Provider`):** `M02` — Quản trị Lead & Phễu Bán hàng ([M02-LEAD-DEAL-PIPELINE.md](../modules/M02-LEAD-DEAL-PIPELINE.md), đối chiếu thuật ngữ tại [GLOSSARY.md](../../01-architecture/GLOSSARY.md) & Biên bản [wave1-2-grill-me-decisions-20261118.md](../../03-planning/audits/wave1-2-grill-me-decisions-20261118.md))
- **Baseline Anchor (`requirements.json` SHA-256):** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Chính sách Tương thích:** Mọi thay đổi trên trường tùy chọn phải tuân thủ additive-only; Consumer bỏ qua unknown fields; cấm breaking-change trên `M02.DealWonHandedOff` và `conversion_key` sau khi Wave 3 (`M07`/`M08`) tiêu thụ; mọi điều chỉnh sau khi `C02` lên `Reviewed` bắt buộc lập `CR-*` tại `02-specs/changes/`.

---

## 1. Đặc tả Hợp đồng 12 Phần (`CONTRACT.md`)

| Thành phần | Quy định Hợp đồng Công khai `C02` |
|---|---|
| **Meaning** | `C02` là **Hợp đồng Công khai Vòng đời Nhu cầu & Cơ hội Bán hàng (`M02`)**, cung cấp **7 cổng đồng bộ nội bộ** (`IntakeLeadFromChannel`, `ClaimOrReassignLead`, `ConvertLeadToDeal`, `QueryAuthorizedPipelineContext`, `ListOpenPipelineItemsForPrincipal`, `TransferPipelineOwnership`, `CreateAiApprovedActivity`) và **8 sự kiện miền Lane 2** qua `M23-F12` (`ADR-005`) bao gồm payload snapshot thương mại `M02.DealWonHandedOff` phục vụ bàn giao sang `M07` ([C07](M07-QUOTE-COMMITMENT.md)) / `M08` ([C08](M08-START-AUTHORIZATION.md)), `M01`, `M03`, **`M04` ([C04](M04-JOURNEY-ARBITRATION-EVENTS.md) — 2-Way Synced Wave 5)**, **`M05` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md) — 2-Way Synced Wave 5)**, **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — 2-Way Synced Wave 5)**, `M10` ([C10](M10-COMMISSION-PAYOUT-ROUTE.md)), `M13` ([C13](M13-APPOINTMENT-BOOKING-EVENTS.md)), `M14`, `M15` ([C15](M15-CAMPAIGN-LAUNCH-EVENTS.md)), `M16`, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)**, `M19`, `M20`, `M23`, `M24`. |
| **Actor/scope** | **Provider (`SSoT`):** `M02` (`13` bảng độc lập theo `ADR-004`, không module ngoài ghi trực tiếp `INV-03`, tách hoàn toàn `M02.Activities` khỏi `M16.Tasks` theo `ADR-009`). **Actor Types Chuẩn (`C14`):** `USER \| SERVICE_PRINCIPAL \| PORTAL_CLIENT` *(worker nền chạy qua `SERVICE_PRINCIPAL` gắn `acting_mode = SYSTEM_WORKER` dưới `M14.BindDbTransactionContext`; `PORTAL_CLIENT` bị chặn `404/403` khi chạm dữ liệu Lead Queue, Deal nội bộ hay Activities của `AGENCY`)* **Callers/Consumers:** `M01`, `M03`, **`M04` ([C04](M04-JOURNEY-ARBITRATION-EVENTS.md) — 2-Way Synced Wave 5)**, **`M05` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md) — 2-Way Synced Wave 5)**, **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — 2-Way Synced Wave 5)**, `M07` ([C07](M07-QUOTE-COMMITMENT.md)), `M08` ([C08](M08-START-AUTHORIZATION.md)), `M10` ([C10](M10-COMMISSION-PAYOUT-ROUTE.md)), `M13` ([C13](M13-APPOINTMENT-BOOKING-EVENTS.md)), `M14`, `M15` ([C15](M15-CAMPAIGN-LAUNCH-EVENTS.md)), `M16`, `M19`, `M20`, `M23`, `M24`, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)**. Mọi truy cập buộc đi qua `M14.BindDbTransactionContext` (đủ `6` GUC Canonical: `app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) + `M14.EvaluateAccessDecision` trong phạm vi `(tenant_id, workspace_id, branch_id, legal_entity_id, business_line_id)` (`CX-U01`, `CR01`). |
| **Preconditions** | 1. Principal (`USER`, `SERVICE_PRINCIPAL`) ở trạng thái `ACTIVE`, khớp `expected_permission_version` khi `execution_mode = GUARDED_EXECUTION` (`ADR-003`).<br>2. `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id` hợp lệ (`workspace_type = 'AGENCY'`, cấm để Lead lẫn đơn hàng đối tác `M21` theo `INV-18`).<br>3. `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-01`, `GM-05`): Với `IntakeLeadFromChannel`, khi `source_channel = 'M03_INBOX'` bắt buộc `conversation_id IS NOT NULL`, `episode_no >= 1` và chấp nhận hội thoại ở **cả hai trạng thái `PENDING_TRIAGE` lẫn `REOPEN_REVIEW_PENDING`**; khi `intake_mode = 'CUTOVER_INFLIGHT'` bắt buộc `suppress_automation_on_cutover = true`.<br>4. `[MASTER]` + `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-04`): `ConvertLeadToDeal` yêu cầu `Lead.status = 'QUALIFIED'` (hoặc `'CONVERTED'` khi mở Deal phụ thứ `2+`), `Lead.contact_id IS NOT NULL`, và `business_model IN ('B2B', 'B2C')` (cấm `UNKNOWN`); `B2B` bắt buộc `account_id` + tối thiểu `1` thành viên `buying_group_roles[]` được `M01.CheckContactAccountRole` xác nhận active (`Master 4.3 L2114`); `B2C` bắt buộc `buyer_contact_id` không tạo Account giả (`U05`); ở Stage `DISCOVERY` **cho phép `service_amount = "0.00"` và `media_amount = "0.00"`**, chỉ bắt buộc `(service_amount + media_amount) > 0` từ Stage `PROPOSAL` trở đi (`B2B`) hoặc `OFFER / WON` (`B2C`).<br>5. `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-09B`): `M02.DealWonHandedOff` chỉ phát sau khi thỏa `commercial_gate_mode`: hoặc `QUOTE_ACCEPTED` (`M07`), hoặc `FAST_TRACK_APPROVED` (bắc cầu `SL03`, tự khóa ngay khi `M07 Quote` hoàn tất) bắt buộc đính kèm `fast_track_quote_asset_id` PDF đã quét sạch (`M23.Assets.scan_status = 'CLEAN'`) + phê duyệt phân tầng `2` cấp qua `M23-F04` (`Sales Manager` cho Deal thường; cấp 2 **`CEO / Owner`** cho Deal vượt ngưỡng giá trị lớn ở chế độ `TEAM` `[OPEN-GAP: GAP-M02-05]`). |
| **Input** | Xem đủ **7 cặp JSON Input Schema** tại Mục `2.1–2.7` (`IntakeLeadFromChannelInput`, `ClaimOrReassignLeadInput`, `ConvertLeadToDealInput`, `QueryAuthorizedPipelineContextInput`, `ListOpenPipelineItemsForPrincipalInput`, `TransferPipelineOwnershipInput`, `CreateAiApprovedActivityInput`). Bắt buộc `idempotency_key` ở mọi Command ghi, `request_hash` ở `C02-P07` và `expected_row_version` / `expected_target_resource_version` ở mọi Command đột biến hoặc ghi theo phiên bản bản ghi sẵn có. |
| **Output** | Xem đủ **7 cặp JSON Output Schema** tại Mục `2.1–2.7`: trả định danh bất biến (`lead_id`, `deal_id`, `activity_id`, `assignment_id`, `conversion_id`), `source_episode_no`, `previous_lead_id`, `idempotent_replay`, `row_version`, và dữ liệu ngữ cảnh đã lọc ACL + che SĐT/Email trước `Claim` + ẩn tiền Deal chéo nhóm (`GM-04`, `C14.EvaluateAccessDecision`). |
| **Errors** | - `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`: sai session hoặc phát hiện DR rollback (`expected_permission_version > db_version` `ADR-003` / `C14 L140–143`).<br>- `403 AUTH_RBAC_FORBIDDEN / BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN / PORTAL_CLIENT_FORBIDDEN / CALLER_NOT_ALLOWED_M06_ONLY`: thiếu quyền hành động ghi trên bản ghi thuộc scope nhìn thấy, vi phạm `INV-25`, hoặc caller ngoài `M06 SERVICE_PRINCIPAL` gọi `C02-P07`.<br>- **`404 RESOURCE_NOT_FOUND_OR_DENIED`** (*Non-Disclosure `U17` / `CX-U01`*): HTTP Read (`GET /v1/leads/{id}`, `GET /v1/deals/{id}`) không tồn tại, ngoài chi nhánh/Account (`CX-U01`), hoặc bị ẩn bởi Legal Hold *(trên RPC nội bộ `C02-P04` trả `authorized = false` + `deny_reason_code`, API HTTP ánh xạ thành `404`)*.<br>- **`409 CONFLICT_ALREADY_CLAIMED / CONFLICT_STALE_ROW_VERSION / CONFLICT_CONVERSION_INTENT_MISMATCH / STALE_ASSIGNMENT_OR_EPISODE_VERSION / AUTH_PERMISSION_VERSION_STALE / IDEMPOTENCY_PAYLOAD_CONFLICT / AI_DRAFT_TARGET_VERSION_OR_TOCTOU_CONFLICT`**: tranh claim `U02`/`M02-AC02`, sai `expected_row_version` / `expected_target_resource_version`, xung đột `conversion_key`, lệch `request_hash` cùng `idempotency_key`, `C06-P04` trả `INVALIDATED_TOCTOU`, lệch CAS hội thoại khi gửi tin liên miền qua `C03-P03`, hoặc lệch version ở `GUARDED_EXECUTION` (`C14 L25`).<br>- `422 VALIDATION_UNKNOWN_MODEL / IDENTITY_CONFLICT_BLOCKED / MISSING_BUYING_ROLE / COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL / ASSET_NOT_CLEAN / COMMERCIAL_GATE_NOT_SATISFIED / DOWNSTREAM_CONTRACT_EXISTS_USE_M08 / POLICY_MISSING_FAIL_CLOSED / AI_DRAFT_TOKEN_INVALID_OR_EXPIRED`: cố convert Lead `UNKNOWN` (`M02-AC01`) hoặc còn `contact_id = NULL`, sai vai trò B2B (`C01`), kéo sang `Proposal+`/`Offer+` mà giá trị thương mại `= 0` (`GM-04`), chứng từ chưa `CLEAN` (`M23`), chưa đạt gate Won 2 cấp (`GAP-M02-05` / `GM-09B`), cố reopen Deal Won đã có Contract/Order `M07/M08`, token bản nháp AI `EXPIRED / FORGED_OR_REVOKED` trên `C06-P04`, hoặc thiếu `Policy_Version = ACTIVE` (`INV-14`). |
| **Concurrency** | - Mọi mutation dùng **Optimistic CAS (`WHERE id = :id AND tenant_id = :t AND workspace_id = :w AND row_version = :expected`)**, trả `409` khi đụng độ (`INV-28`).<br>- `Lead_Assignments` khóa 1 active span duy nhất bằng partial unique index `WHERE assignment_status IN ('QUEUED', 'OFFERED', 'ACTIVE')` (`M02-AC02`, `U02`).<br>- `Conversion_Records` khóa duy nhất theo `(tenant_id, workspace_id, conversion_key)` và `(tenant_id, workspace_id, opportunity_intent_key)` (cấm `UNIQUE(lead_id)` toàn cục theo `Master L2629`, `Clarify A1`).<br>- `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-04`): `Lead_SLA_Trackers` giữ partial unique index `WHERE tracker_status IN ('RUNNING', 'PAUSED_OFFSHIFT', 'PENDING_POLICY')` và gộp toàn bộ thu hồi SLA nội bộ + phát sự kiện `M23-F12` `Lane 2` về **`1` giao dịch PostgreSQL ACID nguyên tử (`SELECT ... FOR UPDATE SKIP LOCKED` + `INV-06`)** — gỡ bỏ cơ chế tách 3 pha `http_attempted_at` / `UNKNOWN_OUTCOME` không cần thiết trên `Lead_SLA_Trackers` (chỉ áp dụng `INV-26` `lease_token` CAS & Reaper 8 nhánh cho các lệnh gọi kênh ngoài uỷ quyền qua `M03` / `M19`). |
| **Idempotency** | - `IntakeLeadFromChannel` (`[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-01`, `GM-05`): chống trùng 2 tầng — khóa kỹ thuật **`UNIQUE (tenant_id, workspace_id, source_channel, source_id, source_episode_no) WHERE source_id IS NOT NULL`** + `idempotency_key` (replay cùng `episode_no` chỉ tạo 1 Lead, 1 Assignment, trả `idempotent_replay = true` `U01`, `INT01`; khách cũ nhắn lại sau `CLOSED` mở `episode_no = 2+` tạo được `Lead` mới hợp lệ có lineage `previous_lead_id` `CMO-U01`). `intake_mode = 'BACKFILL_HISTORY'` không bật SLA live hay nurture (`OC09`); `intake_mode = 'CUTOVER_INFLIGHT'` bật `suppress_automation_on_cutover = true`, cấp ân hạn `72 giờ` cho `next_action_at` và tách riêng khỏi mẫu số chuyển đổi khách mới tháng Go-Live (`[OPEN-GAP: O01]`).<br>- `ConvertLeadToDeal`: `conversion_key = sha256(tenant_id, workspace_id, lead_id, demand_key, coalesce(opportunity_intent_key, 'PRIMARY'))` tách biệt khỏi HTTP `Idempotency-Key` (`WF-U05`); hai lệnh khác HTTP key cùng intent trả cùng `deal_id` (`M02-AC03`); Deal phụ thứ 2+ dùng `opportunity_intent_key` mới + `previous_deal_id` hợp lệ (`Clarify A1`). |
| **Transaction** | Mọi thay đổi trạng thái Lead/Deal/Assignment/Conversion/SLA Reclaim + ghi bảng lịch sử `Nhóm C` (`Lead_Transitions` / `Deal_Stage_History`) + ghi `M23.Internal_Outbox_Events` qua `C23.PublishInternalOutboxEvent` thực hiện **trong cùng 1 PostgreSQL ACID Transaction (`INV-06`, `ADR-005`)**. Không gọi API kênh ngoài hay giữ DB lock qua tác vụ I/O (`INV-26`). |
| **Compatibility** | `schema_version = "1.0"`. Additive-only cho trường optional mới. Bảo lưu tham số chưa chốt (`[OPEN-GAP: GAP-M02-01..05]`, `[OPEN-GAP: GAP-06]`, `[OPEN-GAP: O01]`, `[OPEN-GAP: O07]`, `[OPEN-GAP: W-O03]`) ở trạng thái `Fail-Closed` hoặc `Safe Default` nạp qua `M23.Policy_Versions`; đã khóa liên thông hai chiều với `M13` ([C13](M13-APPOINTMENT-BOOKING-EVENTS.md)), `M07` ([C07](M07-QUOTE-COMMITMENT.md)), `M08` ([C08](M08-START-AUTHORIZATION.md)), `M10` ([C10](M10-COMMISSION-PAYOUT-ROUTE.md)), `M15` ([C15](M15-CAMPAIGN-LAUNCH-EVENTS.md)), **`M04` ([C04](M04-JOURNEY-ARBITRATION-EVENTS.md) — 2-Way Synced Wave 5)**, **`M05` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md) — 2-Way Synced Wave 5)**, **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — 2-Way Synced Wave 5)** & **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)**. |
| **Audit/privacy** | - Mọi mutation trọng yếu (`Claim`, `Reassign`, `Handover Reject`, `Convert`, `Won`, `Lost`, `Reopen`, `Fast-Track`, `Ownership Transfer`) ghi audit qua `M23-F06`.<br>- `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-04`): Che SĐT/Email (`090***1234`, `a***@domain.com`) trong `Lead_Queues` trước khi Sales `Claim` CAS thành công; ẩn giá trị tiền của `Deal` (`service_amount`, `media_amount`, `total_amount`) giữa các Sales không thuộc cùng nhóm được cấp `M14.Entity_Team_Grants`.<br>- `Lead_Transitions` & `Deal_Stage_History` là bảng `Nhóm C` `Redact-Before-Insert` (chỉ ID và reason code từ `M23.Shared_Dictionaries`, không chứa PII).<br>- `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-05`, `INV-27`): `Leads`, `Deals`, `Activities` hỗ trợ `active_legal_hold_ids uuid[]`, `pending_erasure_ledger_ids uuid[]`, `subject_hmac_sha256`, `hmac_key_version`, và cơ chế scrub đa lần `redacted_deletion_ledger_ids uuid[]` + tách đôi `content_sha256` / `redacted_content_sha256` dưới `privacy_erasure_system_role` chạy trên `Lane 3` với khóa dòng **`SELECT ... FOR UPDATE` trong giao dịch ngắn** (nghiêm cấm dùng khóa `privacy_redacted_at IS NULL`); khi bản ghi đang vướng `cardinality(active_legal_hold_ids) > 0` thì ghi vào `pending_erasure_ledger_ids[]` để tự động quét xóa bù ngay khi `M20.LegalHoldChanged` đưa số hold về `0`. |
| **Tests** | Xem ma trận `C02-T01 .. C02-T15` tại Mục `4` (tách riêng `200 OK` vs `409 Conflict` theo `INV-28`; toàn bộ `Status = Not Run` trong giai đoạn `Documentation-Only`). |

---

## 2. Giao diện Lệnh & Truy vấn Công khai (`Compact Field-Map Schemas`)

> Quy ước chung: Mọi JSON đều hợp lệ chuẩn `json.loads()`, không chứa object rỗng `{}` hay chuỗi rỗng `""` ở phần lược đồ, và đi kèm dữ liệu minh họa đối xứng cho từng cổng.

### 2.1. `C02-P01` — `IntakeLeadFromChannel` (`Command` — `M02-F01`, `UC01`, `U01`, `INT01`, `OC09`, `WF-U01`, `GM-01`, `GM-05`)

- **Mục đích (`[MASTER]` `FR04/05`, `CONTRACT-L0264` + `[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`):** Tiếp nhận nhu cầu từ `M03.ConversationTriaged` (`source_channel = 'M03_INBOX'`, chấp nhận cả `PENDING_TRIAGE` lẫn `REOPEN_REVIEW_PENDING` kèm `episode_no >= 1`, `branch_id`, `legal_entity_id`, `business_line_id`, `contact_id`, `sla_episode_id`, `due_at` và sau đó gọi `C03.LinkOrUnlinkBusinessSubject` kèm `expected_conversation_version` thay `TRIAGE_PLACEHOLDER`), `M19.InboundEventPersisted` (`LEAD_FORM`), **`M05` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md) — `source_channel = 'REFERRAL'`)** / `M08` ([C08](M08-START-AUTHORIZATION.md)), batch chuyển đổi dữ liệu sống (`intake_mode = 'CUTOVER_INFLIGHT'` bật `suppress_automation_on_cutover = true`), hoặc nhập tay UI; giải quyết danh tính tạm qua `M01.ResolveOrCreateProvisionalContact` nếu `contact_id = null`. Khóa chống trùng nguồn kênh **`UNIQUE (tenant_id, workspace_id, source_channel, source_id, source_episode_no) WHERE source_id IS NOT NULL`** bảo đảm replay cùng `episode_no` idempotent `100%`, trong khi khách cũ nhắn lại sau `CLOSED` mở `episode_no = 2+` (được Triage phân loại nhu cầu mua mới) tạo được `Lead` mới hợp lệ mang lineage `previous_lead_id` (`CMO-U01`). Trường hợp `C01` trả `contact_id = null` (`CONFLICT_CANDIDATE_QUEUED` hoặc `QUARANTINED_NO_CONTACT`), `M02-F01` vẫn lưu bản ghi `Leads` vào hàng đợi chờ Steward rà soát (`identity_resolution_status` <> `'RESOLVED'`, không bỏ sót nhu cầu `BR01`) nhưng khóa `Qualify`/`Convert` cho tới khi `M01` gắn `contact_id NN` (`Master 5.2 L2558`).

```json
{
  "IntakeLeadFromChannelInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN — chỉ AGENCY/tổ chức sở hữu Lead theo INV-18)",
    "branch_id": "uuid (NN)",
    "legal_entity_id": "uuid (NN)",
    "business_line_id": "uuid (NN)",
    "actor_id": "uuid (NN)",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT (PORTAL_CLIENT bị chặn 403)",
    "expected_permission_version": "integer | null (NN khi USER GUARDED_EXECUTION)",
    "source_channel": "M03_INBOX | WEB_FORM | FB_LEAD_ADS | ZALO_OA | MANUAL | IMPORT | REFERRAL | RENEWAL (chấp nhận bí danh legacy INBOX_TRIAGE ánh xạ về M03_INBOX)",
    "source_id": "string (NN — external lead/form submission id hoặc conversation_id chống trùng theo đợt episode_no)",
    "intake_mode": "LIVE | CUTOVER_INFLIGHT | BACKFILL_HISTORY | REPLAY",
    "episode_no": "integer >= 1 | null (bắt buộc >= 1 khi source_channel = 'M03_INBOX', mặc định 1 cho nguồn một lần)",
    "suppress_automation_on_cutover": "boolean (default false; bắt buộc true khi intake_mode = CUTOVER_INFLIGHT)",
    "connection_id": "uuid | null (bắt buộc nếu từ kênh ngoài M19/M03)",
    "conversation_id": "uuid | null (NN khi source_channel = 'M03_INBOX' — gán vào Leads.source_conversation_id)",
    "expected_conversation_version": "integer >= 1 | null (truyền kèm sang C03.LinkOrUnlinkBusinessSubject theo GM-02 F07 khi source_channel = 'M03_INBOX')",
    "conversation_triage_state": "PENDING_TRIAGE | REOPEN_REVIEW_PENDING | null (hợp lệ cho cả hai trạng thái khi source_channel = 'M03_INBOX' theo GM-01)",
    "business_subject_id": "uuid | null (ID TRIAGE_PLACEHOLDER từ M03.ConversationTriaged để thay thế bằng LEAD)",
    "m03_sla_episode_id": "uuid | null (ID SLA_Episodes từ M03 khi có hội thoại)",
    "m03_due_at": "timestamptz | null (UTC — hạn đồng bộ từ M03.SLA_Episodes)",
    "contact_id": "uuid | null (nếu NULL, M02 gọi C01.ResolveOrCreateProvisionalContact)",
    "account_id": "uuid | null (nếu đã rõ B2B)",
    "previous_lead_id": "uuid | null (lineage trỏ về Lead đợt trước khi episode_no >= 2 hoặc khách cũ quay lại theo CMO-U01)",
    "provisional_identity": {
      "display_name": "string | null",
      "phone_or_email_raw": "string | null (M02 chuyển tiếp cho C01 chuẩn hóa/băm, không log plaintext)",
      "channel_provider": "string | null",
      "provider_subject_id": "string | null",
      "marketing_consent_granted": "boolean (mặc định false — không tự suy diễn opt-in)"
    },
    "business_model": "UNKNOWN | B2B | B2C",
    "demand_key": "string (NN — khóa định danh đợt nhu cầu mặc định hoặc sinh từ source_id + episode_no)",
    "demand_summary": "string (NN — tóm tắt nhu cầu tối đa 2000 ký tự)",
    "requested_service_tags": ["string"],
    "preferred_owner_id": "uuid | null (đề xuất từ Marketing/continuity)",
    "source_campaign_ref": {
      "campaign_id": "uuid | null",
      "utm_source": "string | null",
      "utm_medium": "string | null",
      "utm_campaign": "string | null"
    },
    "referral_id": "uuid | null (hồ sơ giới thiệu gốc tùy chọn từ M05 C05-P02 khi source_channel = REFERRAL)",
    "referral_code": "string(64) | null (mã giới thiệu tùy chọn từ M05 C05-P02 khi source_channel = REFERRAL)",
    "occurred_at": "timestamptz (UTC NN — mốc phát sinh gốc từ nguồn)",
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  },
  "IntakeLeadFromChannelOutput": {
    "lead_id": "uuid",
    "lead_code": "string",
    "source_episode_no": "integer >= 1",
    "previous_lead_id": "uuid | null",
    "contact_id": "uuid | null (NULL chỉ khi identity_resolution_status IN ('CONFLICT_CANDIDATE_QUEUED', 'QUARANTINED_NO_CONTACT'))",
    "identity_resolution_status": "RESOLVED | CONFLICT_CANDIDATE_QUEUED | QUARANTINED_NO_CONTACT",
    "duplicate_candidate_id": "uuid | null (từ C01 khi kẹt hotline/conflict)",
    "account_id": "uuid | null",
    "business_model": "UNKNOWN | B2B | B2C",
    "status": "NEW | ASSIGNED | CONTACTING | QUALIFIED | CONVERTED | NURTURE | DORMANT | DISQUALIFIED",
    "handover_status": "PENDING | ACCEPTED | REJECTED | RECYCLED",
    "owner_id": "uuid | null",
    "queue_id": "uuid | null (đảm bảo ít nhất owner_id hoặc queue_id khác null theo BR01)",
    "sla_clock_source": "M03_CONVERSATION_SLA | M02_LEAD_SLA_TRACKER | NONE_BACKFILL",
    "sla_due_at": "timestamptz | null (UTC — null nếu BACKFILL_HISTORY, CUTOVER_INFLIGHT tắt SLA mới, hoặc PENDING_POLICY)",
    "is_duplicate_suspected": "boolean",
    "related_active_lead_id": "uuid | null",
    "idempotent_replay": "boolean",
    "row_version": "integer (bigint)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `IntakeLeadFromChannelInput` & `Output`:**

```json
{
  "ExampleIntakeLeadFromChannelInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "branch_id": "33333333-3333-4333-8333-333333333333",
    "legal_entity_id": "44444444-4444-4444-8444-444444444444",
    "business_line_id": "55555555-5555-4555-8555-555555555555",
    "actor_id": "66666666-6666-4666-8666-666666666666",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": null,
    "source_channel": "M03_INBOX",
    "source_id": "33333333-3333-4333-8333-333333333333",
    "intake_mode": "LIVE",
    "episode_no": 2,
    "suppress_automation_on_cutover": false,
    "connection_id": "77777777-7777-4777-8777-777777777777",
    "conversation_id": "33333333-3333-4333-8333-333333333333",
    "expected_conversation_version": 5,
    "conversation_triage_state": "REOPEN_REVIEW_PENDING",
    "business_subject_id": "77777777-7777-4777-8777-777777777778",
    "m03_sla_episode_id": "88888888-8888-4888-8888-888888888889",
    "m03_due_at": "2026-11-20T01:15:00Z",
    "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "account_id": null,
    "previous_lead_id": "bbbbbbbb-0000-4bbb-8bbb-bbbbbbbb0001",
    "provisional_identity": {
      "display_name": "Nguyen Van A",
      "phone_or_email_raw": "+84901234567",
      "channel_provider": "ZALO_OA",
      "provider_subject_id": "zalo-uid-99887766",
      "marketing_consent_granted": false
    },
    "business_model": "UNKNOWN",
    "demand_key": "conv-33333333-ep-2",
    "demand_summary": "Khach cu quay lai hoi goi dich vu tu van chien dich Q1 nam sau",
    "requested_service_tags": ["PERFORMANCE_ADS"],
    "preferred_owner_id": null,
    "source_campaign_ref": {
      "campaign_id": "88888888-8888-4888-8888-888888888888",
      "utm_source": "zalo_oa",
      "utm_medium": "organic_reopen",
      "utm_campaign": "q1_retainer_inquiry"
    },
    "occurred_at": "2026-11-20T01:00:00Z",
    "idempotency_key": "99999999-9999-4999-8999-999999999999",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleIntakeLeadFromChannelOutput": {
    "lead_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "lead_code": "LD-202611-0042",
    "source_episode_no": 2,
    "previous_lead_id": "bbbbbbbb-0000-4bbb-8bbb-bbbbbbbb0001",
    "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "identity_resolution_status": "RESOLVED",
    "duplicate_candidate_id": null,
    "account_id": null,
    "business_model": "UNKNOWN",
    "status": "NEW",
    "handover_status": "PENDING",
    "owner_id": null,
    "queue_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "sla_clock_source": "M03_CONVERSATION_SLA",
    "sla_due_at": "2026-11-20T01:15:00Z",
    "is_duplicate_suspected": false,
    "related_active_lead_id": null,
    "idempotent_replay": false,
    "row_version": 1,
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

> **Quy ước `NEW` vs `ASSIGNED` (`L-02`):** Khi Lead `LIVE` được đẩy vào hàng đợi (`queue_id NN`, `owner_id = null`), `Leads.status = 'NEW'` và `Lead_Assignments.assignment_status = 'QUEUED'`; ngay khi được auto-route hoặc `Claim` tới nhân sự (`owner_id NN`), `Leads.status` chuyển thành `'ASSIGNED'` và `Lead_Assignments.assignment_status = 'ACTIVE'`.

### 2.2. `C02-P02` — `ClaimOrReassignLead` (`Command` — `M02-F02`, `CONTRACT-L0265`, `U02`, `U04`, `M02-AC02`, `OC18`)

- **Mục đích (`[MASTER]` `FR05`, `CONTRACT-L0265` + `[PROPOSED]`):** Hỗ trợ nhận việc nguyên tử từ Queue (`CLAIM_FROM_QUEUE`), phân công/điều phối chủ động (`ASSIGN_TO_OWNER`), trả về hàng đợi (`RETURN_TO_QUEUE`), hoặc leo thang quản lý (`ESCALATE_MANAGER_QUEUE`). Mọi đổi chủ sở hữu bắt buộc kiểm tra `expected_row_version`, ghi lịch sử đóng span `Lead_Assignments` cũ và mở span active mới + `Lead_Transitions` `Nhóm C`, và **giữ nguyên `sla_due_at` hiện hành**.

```json
{
  "ClaimOrReassignLeadInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "lead_id": "uuid (NN)",
    "actor_id": "uuid (NN)",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT (PORTAL_CLIENT bị chặn 403)",
    "expected_permission_version": "integer (bigint NN — GUARDED_EXECUTION)",
    "expected_row_version": "integer (bigint NN — CAS chống race U02)",
    "operation": "CLAIM_FROM_QUEUE | ASSIGN_TO_OWNER | RETURN_TO_QUEUE | ESCALATE_MANAGER_QUEUE",
    "target_owner_id": "uuid | null (NN khi CLAIM_FROM_QUEUE hoặc ASSIGN_TO_OWNER)",
    "target_queue_id": "uuid | null (NN khi RETURN_TO_QUEUE hoặc ESCALATE_MANAGER_QUEUE)",
    "reason_code": "string (NN — mã lý do chuẩn hoặc SLA_RECLAIM / OFFBOARD_HANDOVER)",
    "bypass_capacity_check_by_manager": "boolean (mặc định false; chỉ Manager trở lên mới dùng khi khẩn cấp)",
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  },
  "ClaimOrReassignLeadOutput": {
    "lead_id": "uuid",
    "assignment_id": "uuid (ID bản ghi Lead_Assignments active mới)",
    "active_assignment_status": "QUEUED | OFFERED | ACTIVE (trạng thái span mới đang hoạt động)",
    "closed_span_status": "QUEUED | OFFERED | ACTIVE | RELEASED | SLA_RECLAIMED | ESCALATED | null",
    "lead_status": "NEW | ASSIGNED | CONTACTING | QUALIFIED | CONVERTED | NURTURE | DORMANT | DISQUALIFIED",
    "previous_owner_id": "uuid | null",
    "new_owner_id": "uuid | null",
    "queue_id": "uuid | null",
    "sla_due_at": "timestamptz | null (UTC — bảo toàn nguyên trạng không reset)",
    "reclaim_cycle_no": "integer (>= 0)",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean",
    "updated_at": "timestamptz (UTC)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `ClaimOrReassignLeadInput` & `Output`:**

```json
{
  "ExampleClaimOrReassignLeadInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "lead_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "actor_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "actor_type": "USER",
    "expected_permission_version": 15,
    "expected_row_version": 1,
    "operation": "CLAIM_FROM_QUEUE",
    "target_owner_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "target_queue_id": null,
    "reason_code": "SELF_CLAIM_QUEUE",
    "bypass_capacity_check_by_manager": false,
    "idempotency_key": "12345678-1111-4111-8111-111111111111",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleClaimOrReassignLeadOutput": {
    "lead_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "assignment_id": "ffffffff-1111-4111-8111-111111111111",
    "active_assignment_status": "ACTIVE",
    "closed_span_status": "RELEASED",
    "lead_status": "ASSIGNED",
    "previous_owner_id": null,
    "new_owner_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "queue_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "sla_due_at": "2026-11-20T02:00:00Z",
    "reclaim_cycle_no": 0,
    "row_version": 2,
    "idempotent_replay": false,
    "updated_at": "2026-11-20T01:35:00Z",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

### 2.3. `C02-P03` — `ConvertLeadToDeal` (`Command` — `M02-F05`, `M02-AC03`, `UC03`, `WF-U05`, `Clarify A1`, `GM-04`, `GM-09B`)

- **Mục đích (`[MASTER]` `FR04/UC03/5.5 L2629` + `[PROPOSED]` theo `Clarify A1` & `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`):** Chuyển đổi Lead đã `QUALIFIED` (`contact_id NN`, `business_model` đã xác nhận `B2B` hoặc `B2C`) sang `Deals` dựa trên công thức **`conversion_key = sha256(tenant_id + workspace_id + lead_id + demand_key + coalesce(opportunity_intent_key, 'PRIMARY'))`** tách biệt khỏi HTTP `Idempotency-Key` (`H-04`). Không đặt `UNIQUE(lead_id)` toàn cục trên `Deals`:
  - Lần Convert chính đầu tiên mặc định khóa intent `'PRIMARY'` (hoặc `opportunity_intent_key` được cấp); lặp lại cùng intent trả về chính Deal gốc (`idempotent_replay = true`, `200 OK`).
  - Lần tạo Deal thứ `2+` từ cùng Lead/Account/Contact bắt buộc cung cấp `opportunity_intent_key` mới chưa từng tồn tại, `previous_deal_id` hợp lệ (cùng `tenant_id`, `workspace_id` & cùng khách hàng), `intent_split_reason_code` (`4` mã chuẩn), và ít nhất `intent_evidence_asset_id` (`CLEAN` tại `M23.Asset_Versions`) hoặc `intent_split_note`.
  - **Chống ma sát ngân sách đầu phễu (`GM-04`):** Ở Stage mở đầu `DISCOVERY` (khi khách chưa chốt ngân sách), **cho phép `service_amount = "0.00"` và `media_amount = "0.00"`**; hệ thống chỉ kiểm chặn bắt buộc giá trị thương mại `(service_amount + media_amount) > 0` khi kéo sang Stage `PROPOSAL` trở đi (bên `B2B`) hoặc `OFFER / WON` (bên `B2C`). Khi liên kết hội thoại trong `link_conversation_ids[]`, `M02` gọi `C03.LinkOrUnlinkBusinessSubject` truyền đủ `expected_conversation_version` (`GM-02 F07`).
  - **Cổng đóng `Deal Won` bắc cầu trước `M07` (`GM-09B`, `[OPEN-GAP: GAP-M02-05]`):** Sau khi Convert sang `Deals`, muốn chốt `WON` theo `commercial_gate_mode = 'FAST_TRACK_APPROVED'` bắt buộc đính kèm `fast_track_quote_asset_id` PDF đã quét sạch (`M23.Assets.scan_status = 'CLEAN'`) + phê duyệt phân tầng `2` cấp qua `M23-F04` (`Sales Manager` cho Deal thường; cấp 2 `CEO / Owner` cho Deal vượt ngưỡng giá trị lớn ở chế độ `TEAM`), và cổng này tự động khóa/thu hồi ngay khi module `M07 Quote` hoàn tất.
- **Ánh xạ Bắt buộc `deal_buying_role_code` (`M02`) $\leftrightarrow$ `c01_account_role_code` (`C01.CheckContactAccountRole` `L280, L297` — `H-01`):**
  - `ECONOMIC_BUYER` $\rightarrow$ `DECISION_MAKER | FINANCE`
  - `SIGNER` $\rightarrow$ `CLIENT_APPROVER | DECISION_MAKER`
  - `TECHNICAL_EVALUATOR` $\rightarrow$ `TECHNICAL | INFLUENCER`
  - `CHAMPION` $\rightarrow$ `INFLUENCER | END_USER`
  - `BENEFICIARY` $\rightarrow$ `END_USER | BILLING`
  - *Bắt buộc tối thiểu `1` phần tử `buying_group_roles[]` hợp lệ với `M01.CheckContactAccountRole = is_valid_link: true` cho mọi Deal `B2B` (`Master 4.3 L2114`).*

```json
{
  "ConvertLeadToDealInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "lead_id": "uuid (NN)",
    "actor_id": "uuid (NN)",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT (PORTAL_CLIENT bị chặn 403)",
    "expected_permission_version": "integer (bigint NN — GUARDED_EXECUTION)",
    "expected_lead_version": "integer (bigint NN)",
    "demand_key": "string (NN — khớp nhu cầu đang convert)",
    "opportunity_intent_key": "string | null (null cho primary convert mặc định PRIMARY; bắt buộc chuỗi mới khác PRIMARY khi tạo Deal thứ 2+)",
    "previous_deal_id": "uuid | null (bắt buộc NN khi tạo Deal thứ 2+ tách nhu cầu từ cùng Lead/Account cũ)",
    "intent_split_reason_code": "NEW_SERVICE_LINE | SEPARATE_CAMPAIGN_CYCLE | UPSELL_EXPANSION | RENEWAL_SCOPE | null (bắt buộc khi previous_deal_id <> null)",
    "intent_evidence_asset_id": "uuid | null (tệp M23.Assets phải đạt scan_status = CLEAN; bắt buộc ít nhất asset_id hoặc intent_split_note khi tạo Deal thứ 2+)",
    "intent_split_note": "string | null (tối thiểu 10 ký tự nếu tạo Deal thứ 2+ không đính kèm asset)",
    "deal_title": "string (NN — 3..255 chars)",
    "pipeline_id": "uuid (NN — phải khớp Leads.business_model B2B hoặc B2C và status = ACTIVE)",
    "account_id": "uuid | null (B2B bắt buộc NN; B2C bắt buộc null)",
    "buyer_contact_id": "uuid (NN — đại diện mua B2B hoặc người mua B2C; B2C không tạo Account giả U05)",
    "buying_group_roles": [
      {
        "contact_id": "uuid",
        "contact_account_role_id": "uuid | null",
        "deal_buying_role_code": "ECONOMIC_BUYER | CHAMPION | TECHNICAL_EVALUATOR | SIGNER | BENEFICIARY",
        "c01_account_role_code": "DECISION_MAKER | FINANCE | CLIENT_APPROVER | END_USER | INFLUENCER | TECHNICAL | BILLING",
        "is_primary_contact": "boolean"
      }
    ],
    "owner_id": "uuid (NN — mặc định owner hiện tại của Lead)",
    "currency": "string (NN — char(3) trong M23.Shared_Dictionaries CURRENCY_ALLOWLIST)",
    "service_amount": "string (NN — decimal >= 0, cấm float; cho phép 0.00 ở stage DISCOVERY khi ngân sách chưa rõ, bắt buộc service_amount + media_amount > 0 từ stage PROPOSAL / OFFER / WON theo GM-04)",
    "media_amount": "string (NN — decimal >= 0, cấm float; Scope 3 Client Media Pass-Through tách khỏi doanh thu dịch vụ Agency theo GLOSSARY.md)",
    "next_action_due_at": "timestamptz (UTC NN — khởi tạo Task mở đầu qua C16.CreateTaskByBusinessKey hoặc lịch hẹn M13 Confirmed để Deals.next_action_at NN & next_action_state = SCHEDULED khi OPEN)",
    "next_action_title": "string (NN — tiêu đề task đầu tiên của Deal trên M16)",
    "expected_close_date": "string | null (YYYY-MM-DD)",
    "link_conversation_ids": ["uuid"],
    "expected_conversation_versions": {
      "conversation_id_ref": "integer >= 1 (map tùy chọn truyền sang C03.LinkOrUnlinkBusinessSubject theo GM-01/GM-02 F07)"
    },
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  },
  "ConvertLeadToDealOutput": {
    "lead_id": "uuid",
    "lead_status": "CONVERTED",
    "deal_id": "uuid",
    "deal_code": "string",
    "conversion_id": "uuid",
    "conversion_key": "string",
    "opportunity_intent_key": "string",
    "previous_deal_id": "uuid | null",
    "pipeline_id": "uuid",
    "pipeline_version": "integer",
    "stage_code": "string",
    "next_action_at": "timestamptz (UTC NN)",
    "next_action_state": "SCHEDULED | UNSCHEDULED_NEEDS_FOLLOWUP",
    "initial_task_id": "uuid (Task mở đầu tạo từ C16)",
    "idempotent_replay": "boolean",
    "converted_at": "timestamptz (UTC)",
    "lead_row_version": "integer (bigint)",
    "deal_row_version": "integer (bigint)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `ConvertLeadToDealInput` & `Output`:**

```json
{
  "ExampleConvertLeadToDealInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "lead_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "actor_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "actor_type": "USER",
    "expected_permission_version": 15,
    "expected_lead_version": 4,
    "demand_key": "q4_perf_ads_package",
    "opportunity_intent_key": "opp-q4-perf-ads-2026",
    "previous_deal_id": null,
    "intent_split_reason_code": null,
    "intent_evidence_asset_id": null,
    "intent_split_note": null,
    "deal_title": "Chien dich Performance Ads Q4 - Cong ty ABC",
    "pipeline_id": "99999991-1111-4111-8111-111111111111",
    "account_id": "aaaaaaaa-1111-4111-8111-111111111111",
    "buyer_contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "buying_group_roles": [
      {
        "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        "contact_account_role_id": "ddddddd1-1111-4111-8111-111111111111",
        "deal_buying_role_code": "ECONOMIC_BUYER",
        "c01_account_role_code": "DECISION_MAKER",
        "is_primary_contact": true
      }
    ],
    "owner_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "currency": "VND",
    "service_amount": "0.00",
    "media_amount": "0.00",
    "next_action_due_at": "2026-11-22T02:00:00Z",
    "next_action_title": "Hop Discovery lam ro ngan sach voi Cong ty ABC",
    "expected_close_date": "2026-12-15",
    "link_conversation_ids": ["33333333-3333-4333-8333-333333333333"],
    "expected_conversation_versions": {
      "33333333-3333-4333-8333-333333333333": 6
    },
    "idempotency_key": "22222229-1111-4111-8111-111111111111",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleConvertLeadToDealOutput": {
    "lead_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "lead_status": "CONVERTED",
    "deal_id": "77777771-1111-4111-8111-111111111111",
    "deal_code": "DL-202611-0018",
    "conversion_id": "88888881-1111-4111-8111-111111111111",
    "conversion_key": "ck_hash_11111111_22222222_bbbbbbbb_q4_perf_ads_2026",
    "opportunity_intent_key": "opp-q4-perf-ads-2026",
    "previous_deal_id": null,
    "pipeline_id": "99999991-1111-4111-8111-111111111111",
    "pipeline_version": 1,
    "stage_code": "DISCOVERY",
    "next_action_at": "2026-11-22T02:00:00Z",
    "next_action_state": "SCHEDULED",
    "initial_task_id": "66666661-1111-4111-8111-111111111111",
    "idempotent_replay": false,
    "converted_at": "2026-11-20T04:00:00Z",
    "lead_row_version": 5,
    "deal_row_version": 1,
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

### 2.4. `C02-P04` — `QueryAuthorizedPipelineContext` (`Query` — `M02-F04/F06/F07`, `M03`, `M07`, `M08`, `M13`, `M16`, `M24`, `CX-U01`, `GM-04`)

- **Mục đích (`[MASTER]` `FR04/FR06` + `[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`):** Trả ngữ cảnh Lead hoặc Deal đã lọc ACL runtime qua **`C14.EvaluateAccessDecision`** (truyền `requested_fields[]` để nhận `field_policy {allowed_fields, masked_fields, forbidden_fields}`) cho module liên quan (`M03`, `M13`, `M16`, `M24-F06` deep-link recheck, và `M07`/`M08` tại Wave 3):
  1. Bảo đảm `CX-U01` (ngoài phạm vi Account/chi nhánh trả `authorized: false` và HTTP caller ánh xạ sang **`404 RESOURCE_NOT_FOUND_OR_DENIED`** để chống rò rỉ tồn tại), đồng thời tôn trọng `active_legal_hold_ids[]` và dữ liệu đã ẩn danh PII sau erasure.
  2. **Che SĐT/Email trước khi `Claim` (`GM-04`):** Nếu `target_type = 'LEAD'` đang ở `Lead_Queues` (`owner_id IS NULL`) và người gọi không phải `Queue Manager / Sales Manager / Data Steward`, bắt buộc bật `pii_masked_before_claim = true` và che liên hệ thành `090***1234` / `a***@domain.com`.
  3. **Ẩn giá trị tiền của `Deal` chéo nhóm (`GM-04`):** Nếu `target_type = 'DEAL'` mà người gọi không phải `Deals.owner_id`, không thuộc cùng nhóm được cấp quyền thương mại trên `M14.Entity_Team_Grants`, và không giữ vai trò quản lý cấp trên hợp lệ (`Sales Manager / Finance / CEO`), bắt buộc bật `commercial_amounts_masked = true` và trả `null` cho `service_amount_masked_or_value`, `media_amount_masked_or_value`, `total_amount_masked_or_value`.

```json
{
  "QueryAuthorizedPipelineContextInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "actor_id": "uuid (NN)",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT (PORTAL_CLIENT nhận authorized = false trên Lead/Deal nội bộ AGENCY)",
    "execution_mode": "INTERACTIVE_READ | GUARDED_EXECUTION",
    "expected_permission_version": "integer | null (bắt buộc NN khi execution_mode = GUARDED_EXECUTION)",
    "target_type": "LEAD | DEAL",
    "target_id": "uuid (NN)",
    "requested_fields": ["string"],
    "include_recent_activities": "boolean (default false)",
    "recent_activities_limit": "integer (1..50, default 10)",
    "include_buying_group": "boolean (default true cho DEAL)",
    "correlation_id": "uuid (NN)"
  },
  "QueryAuthorizedPipelineContextOutput": {
    "authorized": "boolean",
    "http_status_hint": "200 | 401 | 404 (404 RESOURCE_NOT_FOUND_OR_DENIED cho mọi từ chối đọc ngoài scope U17/CX-U01)",
    "deny_reason_code": "string | null",
    "target_type": "LEAD | DEAL",
    "target_id": "uuid",
    "entity_code": "string | null",
    "business_model": "UNKNOWN | B2B | B2C | null",
    "account_id": "uuid | null",
    "buyer_contact_id": "uuid | null",
    "pii_masked_before_claim": "boolean (true trên Lead_Queues trước khi Sales Claim CAS thành công theo GM-04)",
    "masked_contact_phone_hint": "string | null (090***1234 khi pii_masked_before_claim = true)",
    "masked_contact_email_hint": "string | null (a***@domain.com khi pii_masked_before_claim = true)",
    "buying_group_refs": [
      {
        "contact_id": "uuid",
        "deal_buying_role_code": "string",
        "c01_account_role_code": "string",
        "is_primary_contact": "boolean"
      }
    ],
    "recent_activities": [
      {
        "activity_id": "uuid",
        "activity_type": "CALL | EMAIL | MEETING | MESSAGE | NOTE | AI_DRAFT",
        "outcome_code": "string",
        "is_substantial_contact": "boolean",
        "summary_masked_or_text": "string | null (đã lọc C14 field_policy / REDACTED sau erasure)",
        "occurred_at": "timestamptz (UTC)"
      }
    ],
    "owner_id": "uuid | null",
    "queue_id": "uuid | null",
    "status_or_lifecycle": "string | null",
    "work_state": "ACTIVE | ON_HOLD | null",
    "stage_code": "string | null",
    "pipeline_id": "uuid | null",
    "pipeline_version": "integer | null",
    "commercial_gate_mode": "NONE | QUOTE_ACCEPTED | FAST_TRACK_APPROVED | null",
    "accepted_quote_id": "uuid | null",
    "fast_track_quote_asset_id": "uuid | null (PDF báo giá CLEAN khi dùng FAST_TRACK_APPROVED theo GM-09B)",
    "commercial_amounts_masked": "boolean (true khi Sales không thuộc cùng nhóm Entity_Team_Grants thương mại theo GM-04)",
    "currency": "string | null",
    "service_amount_masked_or_value": "string | null (null khi commercial_amounts_masked = true)",
    "media_amount_masked_or_value": "string | null (null khi commercial_amounts_masked = true)",
    "total_amount_masked_or_value": "string | null (null khi commercial_amounts_masked = true)",
    "sla_due_at": "timestamptz | null (UTC)",
    "next_action_at": "timestamptz | null (UTC — projection từ M16.Tasks và lịch hẹn M13 Confirmed)",
    "next_action_state": "SCHEDULED | UNSCHEDULED_NEEDS_FOLLOWUP | null (GM-04)",
    "demand_summary": "string | null (tùy chọn — tóm tắt nhu cầu sạch field_policy cho M06 Rule Score & tóm tắt AI)",
    "requested_service_tags": ["string (tùy chọn — nhãn dịch vụ quan tâm phục vụ M06 Rule Score)"],
    "source_channel": "string | null (tùy chọn — kênh nguồn Lead phục vụ M06 Rule Score)",
    "source_campaign_ref": "string | null (tùy chọn — mã chiến dịch nguồn phục vụ M06 Rule Score)",
    "response_time_sec": "integer | null (tùy chọn — thời gian phản hồi thực tế tính bằng giây phục vụ M06 Rule Score, null nếu chưa chạm)",
    "legal_hold_status": "NONE | RESTRICTED_LEGAL_HOLD",
    "active_legal_hold_ids": ["uuid"],
    "reassign_review_required": "boolean",
    "row_version": "integer | null",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `QueryAuthorizedPipelineContextInput` & `Output`:**

```json
{
  "ExampleQueryAuthorizedPipelineContextInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "actor_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "actor_type": "USER",
    "execution_mode": "INTERACTIVE_READ",
    "expected_permission_version": 15,
    "target_type": "DEAL",
    "target_id": "77777771-1111-4111-8111-111111111111",
    "requested_fields": ["service_amount", "media_amount", "total_amount", "recent_activities"],
    "include_recent_activities": true,
    "recent_activities_limit": 10,
    "include_buying_group": true,
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleQueryAuthorizedPipelineContextOutput": {
    "authorized": true,
    "http_status_hint": 200,
    "deny_reason_code": null,
    "target_type": "DEAL",
    "target_id": "77777771-1111-4111-8111-111111111111",
    "entity_code": "DL-202611-0018",
    "business_model": "B2B",
    "account_id": "aaaaaaaa-1111-4111-8111-111111111111",
    "buyer_contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "pii_masked_before_claim": false,
    "masked_contact_phone_hint": null,
    "masked_contact_email_hint": null,
    "buying_group_refs": [
      {
        "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        "deal_buying_role_code": "ECONOMIC_BUYER",
        "c01_account_role_code": "DECISION_MAKER",
        "is_primary_contact": true
      }
    ],
    "recent_activities": [
      {
        "activity_id": "55555551-1111-4111-8111-111111111111",
        "activity_type": "MEETING",
        "outcome_code": "COMPLETED",
        "is_substantial_contact": true,
        "summary_masked_or_text": "Da hop thong nhat pham vi KPI Q4",
        "occurred_at": "2026-11-20T05:00:00Z"
      }
    ],
    "owner_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "queue_id": null,
    "status_or_lifecycle": "OPEN",
    "work_state": "ACTIVE",
    "stage_code": "NEGOTIATION",
    "pipeline_id": "99999991-1111-4111-8111-111111111111",
    "pipeline_version": 1,
    "commercial_gate_mode": "NONE",
    "accepted_quote_id": null,
    "fast_track_quote_asset_id": null,
    "commercial_amounts_masked": false,
    "currency": "VND",
    "service_amount_masked_or_value": "120000000.00",
    "media_amount_masked_or_value": "300000000.00",
    "total_amount_masked_or_value": "420000000.00",
    "sla_due_at": null,
    "next_action_at": "2026-11-22T02:00:00Z",
    "next_action_state": "SCHEDULED",
    "legal_hold_status": "NONE",
    "active_legal_hold_ids": [],
    "reassign_review_required": false,
    "row_version": 4,
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

### 2.5. `C02-P05` — `ListOpenPipelineItemsForPrincipal` (`Query / Handover` — `M14-F06`, `M22-F22`, `OC18`)

- **Mục đích (`[MASTER]` `UC12`, `OC18` + `[PROPOSED]`):** Liệt kê toàn bộ `Leads`, `Deals`, và `Lead_Queues` (`manager_user_id` hoặc `backup_custodian_id`) thuộc nhân sự đang `OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE` phục vụ `M14.InitiateOffboardingOrTransfer`; ánh xạ chuẩn vào `C14.open_items_by_category` (`LEAD`, `DEAL`, `QUEUE_MANAGER`). Khi quét toàn Tenant (`workspace_id = null`), bắt buộc thực thi **fan-out tuần tự từng `workspace_id`** và gọi `M14.BindDbTransactionContext` trên mỗi workspace để tuân thủ tuyệt đối `FORCE RLS` (`ADR-002`).

```json
{
  "ListOpenPipelineItemsForPrincipalInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid | null (null chỉ để fan-out từng workspace qua BindDbTransactionContext dưới FORCE RLS)",
    "offboarding_case_id": "uuid (NN)",
    "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE",
    "from_branch_id": "uuid | null (bắt buộc lọc theo chi nhánh cũ khi case_type = BRANCH_TRANSFER)",
    "target_user_id": "uuid (NN — nhân sự đang Offboard/Transfer/Role Change)",
    "actor_id": "uuid (NN — Principal của M14 hoặc HR/Ops được cấp quyền)",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT (PORTAL_CLIENT bị chặn 403)",
    "expected_permission_version": "integer (bigint NN — GUARDED_EXECUTION)",
    "cursor": "string | null",
    "page_size": "integer (1..200, default 100)",
    "correlation_id": "uuid (NN)"
  },
  "ListOpenPipelineItemsForPrincipalOutput": {
    "offboarding_case_id": "uuid",
    "target_user_id": "uuid",
    "total_open_items": "integer (>= 0)",
    "items": [
      {
        "c14_bucket_category": "LEAD | DEAL | QUEUE_MANAGER",
        "source_subtype": "LEAD_OWNER | DEAL_OWNER | QUEUE_MANAGER | QUEUE_BACKUP_CUSTODIAN",
        "item_id": "uuid",
        "workspace_id": "uuid",
        "branch_id": "uuid | null",
        "current_status": "string",
        "sla_or_next_action_due_at": "timestamptz | null (UTC)",
        "original_created_by_id": "uuid (bất biến INT15)",
        "commission_policy_snapshot_id": "uuid | null (bất biến bảo toàn quyền hoa hồng OC18)",
        "recommended_custodian_id": "uuid (Queue Backup / Branch Manager / Tenant Owner)",
        "row_version": "integer (bigint)"
      }
    ],
    "next_cursor": "string | null",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `ListOpenPipelineItemsForPrincipalInput` & `Output`:**

```json
{
  "ExampleListOpenPipelineItemsForPrincipalInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "offboarding_case_id": "30303030-1111-4111-8111-111111111111",
    "case_type": "BRANCH_TRANSFER",
    "from_branch_id": "33333333-3333-4333-8333-333333333333",
    "target_user_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "actor_id": "66666666-6666-4666-8666-666666666666",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 15,
    "cursor": null,
    "page_size": 100,
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleListOpenPipelineItemsForPrincipalOutput": {
    "offboarding_case_id": "30303030-1111-4111-8111-111111111111",
    "target_user_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "total_open_items": 2,
    "items": [
      {
        "c14_bucket_category": "DEAL",
        "source_subtype": "DEAL_OWNER",
        "item_id": "77777771-1111-4111-8111-111111111111",
        "workspace_id": "22222222-2222-4222-8222-222222222222",
        "branch_id": "33333333-3333-4333-8333-333333333333",
        "current_status": "OPEN:NEGOTIATION",
        "sla_or_next_action_due_at": "2026-11-22T02:00:00Z",
        "original_created_by_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
        "commission_policy_snapshot_id": "10101010-1111-4111-8111-111111111111",
        "recommended_custodian_id": "20202020-1111-4111-8111-111111111111",
        "row_version": 4
      },
      {
        "c14_bucket_category": "QUEUE_MANAGER",
        "source_subtype": "QUEUE_MANAGER",
        "item_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        "workspace_id": "22222222-2222-4222-8222-222222222222",
        "branch_id": "33333333-3333-4333-8333-333333333333",
        "current_status": "ACTIVE_QUEUE",
        "sla_or_next_action_due_at": null,
        "original_created_by_id": "20202020-1111-4111-8111-111111111111",
        "commission_policy_snapshot_id": null,
        "recommended_custodian_id": "20202020-1111-4111-8111-111111111111",
        "row_version": 2
      }
    ],
    "next_cursor": null,
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

### 2.6. `C02-P06` — `TransferPipelineOwnership` (`Command / Handover 2 Pha` — `M14-F06`, `OC18`, `H-05`)

- **Mục đích (`[MASTER]` `UC12`, `OC18` + `[PROPOSED]`):** Thực thi chuyển giao quyền sở hữu 2 pha (`PHASE_1_CUSTODIAN_LOCK` khi `M14.UserOffboardingLocked`, `PHASE_2_CONFIRMED_HANDOVER` khi `M14.WorkHandoverAssigned = CONFIRMED`, hoặc `CANCELLED_BY_MANAGER`) trên đồng thời `Leads.owner_id`, `Deals.owner_id`, `Lead_Queues.manager_user_id` (`NN`) và `Lead_Queues.backup_custodian_id` cho cả 3 loại `OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE`; dùng CAS `expected_row_version` trả riêng `conflict_items[]` (`409` nếu bản ghi vừa chuyển chủ trước đó) và **bảo toàn `original_created_by_id`, `sla_due_at`, `commission_policy_snapshot_id` (`OC18`)**.

```json
{
  "TransferPipelineOwnershipInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN — truyền từng workspace khi fan-out theo FORCE RLS)",
    "offboarding_case_id": "uuid (NN)",
    "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE",
    "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER | CANCELLED_BY_MANAGER",
    "from_user_id": "uuid (NN)",
    "to_user_id": "uuid (NN — Custodian ở Pha 1 hoặc Confirmed Recipient ở Pha 2)",
    "actor_id": "uuid (NN)",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT (PORTAL_CLIENT bị chặn 403)",
    "expected_permission_version": "integer (bigint NN — GUARDED_EXECUTION)",
    "items": [
      {
        "source_subtype": "LEAD_OWNER | DEAL_OWNER | QUEUE_MANAGER | QUEUE_BACKUP_CUSTODIAN",
        "item_id": "uuid (NN)",
        "expected_row_version": "integer (bigint NN)"
      }
    ],
    "reason_code": "string (NN — OFFBOARD_HANDOVER | BRANCH_TRANSFER | ROLE_CHANGE)",
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  },
  "TransferPipelineOwnershipOutput": {
    "offboarding_case_id": "uuid",
    "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER | CANCELLED_BY_MANAGER",
    "transferred_items": [
      {
        "source_subtype": "LEAD_OWNER | DEAL_OWNER | QUEUE_MANAGER | QUEUE_BACKUP_CUSTODIAN",
        "item_id": "uuid",
        "new_owner_or_manager_id": "uuid",
        "new_row_version": "integer (bigint)"
      }
    ],
    "conflict_items": [
      {
        "source_subtype": "string",
        "item_id": "uuid",
        "error_code": "CONFLICT_409 | ALREADY_CLOSED",
        "current_row_version": "integer (bigint)"
      }
    ],
    "sla_clocks_preserved": "boolean (luôn true)",
    "commission_snapshots_preserved": "boolean (luôn true theo OC18)",
    "idempotent_replay": "boolean",
    "processed_at": "timestamptz (UTC)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `TransferPipelineOwnershipInput` & `Output`:**

```json
{
  "ExampleTransferPipelineOwnershipInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "offboarding_case_id": "30303030-1111-4111-8111-111111111111",
    "case_type": "OFFBOARD",
    "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
    "from_user_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "to_user_id": "20202020-1111-4111-8111-111111111111",
    "actor_id": "66666666-6666-4666-8666-666666666666",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 16,
    "items": [
      {
        "source_subtype": "DEAL_OWNER",
        "item_id": "77777771-1111-4111-8111-111111111111",
        "expected_row_version": 4
      },
      {
        "source_subtype": "QUEUE_MANAGER",
        "item_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        "expected_row_version": 2
      }
    ],
    "reason_code": "OFFBOARD_HANDOVER",
    "idempotency_key": "40404040-1111-4111-8111-111111111111",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleTransferPipelineOwnershipOutput": {
    "offboarding_case_id": "30303030-1111-4111-8111-111111111111",
    "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
    "transferred_items": [
      {
        "source_subtype": "DEAL_OWNER",
        "item_id": "77777771-1111-4111-8111-111111111111",
        "new_owner_or_manager_id": "20202020-1111-4111-8111-111111111111",
        "new_row_version": 5
      },
      {
        "source_subtype": "QUEUE_MANAGER",
        "item_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        "new_owner_or_manager_id": "20202020-1111-4111-8111-111111111111",
        "new_row_version": 3
      }
    ],
    "conflict_items": [],
    "sla_clocks_preserved": true,
    "commission_snapshots_preserved": true,
    "idempotent_replay": false,
    "processed_at": "2026-11-20T06:00:00Z",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

### 2.7. `C02-P07` — `CreateAiApprovedActivity` (`Command` — `M02-F07`, `M06-AC01`, `INV-03`, `INV-05`, `GM5-04`, `AUD-W5-C09`)

- **Mục đích & Ràng buộc Bắt buộc (`[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`):**
  1. **Allowed Caller (`M06 SERVICE_PRINCIPAL` only):** Chỉ chấp nhận duy nhất **`M06 SERVICE_PRINCIPAL`** (đã xác thực `6` GUC qua `M14.BindDbTransactionContext`); mọi caller khác (kể cả `USER` gọi trực tiếp hay `PORTAL_CLIENT`) bị từ chối ngay **`403 CALLER_NOT_ALLOWED_M06_ONLY`**.
  2. **Xác thực sống bắt buộc qua `C06-P04 VerifyAiDraftApprovalToken`:** Trước khi ghi, `M02` tự tính `caller_computed_payload_sha256` (canonical JSON SHA-256 trên `ai_draft_payload` + `summary_redacted_text`), kiểm tra tồn tại và đối chiếu `expected_target_resource_version` khớp `row_version` hiện tại của `Leads` / `Deals`, rồi gọi đồng bộ **`C06-P04 VerifyAiDraftApprovalToken`** truyền `caller_module = 'M02'`, `approval_request_id`, `draft_id`, `draft_content_sha256`, `caller_computed_payload_sha256`, `signed_verification_token`, `current_target_resource_type` (`'LEAD' | 'DEAL'`), `current_target_resource_id` (`subject_id`), `current_target_resource_version` (`expected_target_resource_version`). Nếu `C06-P04` trả `INVALIDATED_TOCTOU` hoặc `row_version` lệch -> trả **`409 AI_DRAFT_TARGET_VERSION_OR_TOCTOU_CONFLICT`**; nếu `EXPIRED | FORGED_OR_REVOKED` -> trả **`422 AI_DRAFT_TOKEN_INVALID_OR_EXPIRED`**; đồng thời xác minh `reviewer_user_id` (khớp `reviewer_principal_id` do `C06-P04` trả về) có quyền ghi `ACTIVITY` hợp lệ trên `subject_id` tại `M14.EvaluateAccessDecision`.
  3. **Ghi nguyên tử 1 giao dịch & Cấm tuyệt đối đổi trạng thái Pipeline (`INV-05`, `M06-AC01`):** Trong **1 PostgreSQL ACID Transaction**, chèn bản ghi vào **`M02.Activities`** với `activity_type = 'AI_DRAFT'`, `ai_draft_payload`, `ai_verified_by = reviewer_user_id`, `summary_redacted_text`, `idempotency_key`, `content_sha256` (cùng cột `INV-27`), và phát sự kiện `M02.ActivityRecorded` qua `C23.PublishInternalOutboxEvent` (`Lane 2`). **CẤM TUYỆT ĐỐI** tự động thay đổi `Leads.status`, `Leads.handover_status`, `Deals.stage_code`, `Deals.lifecycle_status` hay tự động convert `Lead -> Deal`.
  4. **Idempotency & Request Integrity:** Bắt buộc `idempotency_key` (`uuid`), `request_hash` (`char(64)`) và `expected_target_resource_version` (`integer >= 1`). Replay trùng `idempotency_key` + trùng `request_hash` trả lại `activity_id` cũ với `idempotent_replay = true`; khác `request_hash` trả **`409 IDEMPOTENCY_PAYLOAD_CONFLICT`**.

```json
{
  "CreateAiApprovedActivityInput": {
    "tenant_id": "uuid (NN — lấy từ 6-GUC M14)",
    "workspace_id": "uuid (NN — AGENCY only)",
    "branch_id": "uuid (NN)",
    "legal_entity_id": "uuid (NN)",
    "business_line_id": "uuid (NN)",
    "caller_module": "enum(M06, NN — Allowed Caller: M06 SERVICE_PRINCIPAL only)",
    "actor_type": "enum(SERVICE_PRINCIPAL, NN)",
    "reviewer_user_id": "uuid (NN — phải khớp reviewer_principal_id từ C06-P04)",
    "expected_permission_version": "integer >= 1 (NN — GUARDED_EXECUTION)",
    "subject_type": "enum(LEAD | DEAL, NN)",
    "subject_id": "uuid (NN — Lead hoặc Deal đích trong cùng workspace_id)",
    "expected_target_resource_version": "integer >= 1 (NN — khớp Leads.row_version hoặc Deals.row_version hiện tại)",
    "contact_id": "uuid | null",
    "account_id": "uuid | null",
    "ai_draft_approval_token": {
      "approval_request_id": "uuid | null",
      "draft_id": "uuid (NN)",
      "draft_content_sha256": "string (NN, char(64))",
      "signed_verification_token": "string (NN — xác thực sống qua C06-P04 với caller_module = M02 & caller_computed_payload_sha256)"
    },
    "activity_type": "enum(AI_DRAFT, NN — khóa cứng AI_DRAFT)",
    "direction": "enum(INTERNAL | OUTBOUND | INBOUND, NN — mặc định INTERNAL)",
    "outcome_code": "string(30) (NN — ví dụ AI_SUMMARY_APPROVED | AI_FOLLOWUP_NOTE_APPROVED)",
    "is_substantial_contact": "boolean (NN — luôn false cho AI_DRAFT, không tự dừng SLA chạm khách)",
    "summary_redacted_text": "string (NN, 1..4000 chars — nội dung tóm tắt sạch Markdown Zero-Click đã được Reviewer duyệt)",
    "ai_draft_payload": {
      "draft_id": "uuid (NN)",
      "draft_kind": "enum(CALL_SUMMARY | DEAL_NOTE | FOLLOWUP_SUGGESTION, NN)",
      "provenance_refs": [
        {
          "source_resource_type": "string (NN)",
          "source_resource_id": "uuid (NN)"
        }
      ],
      "human_verified_fields": [
        {
          "field_name": "string (NN)",
          "confirmed_value": "string (NN)"
        }
      ]
    },
    "occurred_at": "timestamptz (UTC NN)",
    "idempotency_key": "uuid (NN)",
    "request_hash": "string (NN, char(64) SHA-256 canonical request body)",
    "correlation_id": "uuid (NN)"
  },
  "CreateAiApprovedActivityOutput": {
    "activity_id": "uuid (NN)",
    "subject_type": "enum(LEAD | DEAL, NN)",
    "subject_id": "uuid (NN)",
    "activity_type": "enum(AI_DRAFT, NN)",
    "ai_verified_by": "uuid (NN — bằng reviewer_user_id)",
    "target_status_mutated": "boolean (NN — luôn false theo INV-05 / M06-AC01)",
    "target_resource_version_verified": "integer >= 1 (NN)",
    "activity_row_version": "integer >= 1 (NN)",
    "idempotent_replay": "boolean (NN)",
    "processed_at": "timestamptz (UTC NN)",
    "correlation_id": "uuid (NN)",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `CreateAiApprovedActivityInput` & `Output`:**

```json
{
  "ExampleCreateAiApprovedActivityInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "branch_id": "33333333-3333-4333-8333-333333333333",
    "legal_entity_id": "44444444-4444-4444-8444-444444444444",
    "business_line_id": "55555555-5555-4555-8555-555555555555",
    "caller_module": "M06",
    "actor_type": "SERVICE_PRINCIPAL",
    "reviewer_user_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "expected_permission_version": 18,
    "subject_type": "DEAL",
    "subject_id": "77777771-1111-4111-8111-111111111111",
    "expected_target_resource_version": 5,
    "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "account_id": "66666666-6666-4666-8666-666666666610",
    "ai_draft_approval_token": {
      "approval_request_id": "88888888-8888-4888-8888-888888888888",
      "draft_id": "77777777-7777-4777-8777-777777777777",
      "draft_content_sha256": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
      "signed_verification_token": "v1.hmac256.88888888.signature_hex"
    },
    "activity_type": "AI_DRAFT",
    "direction": "INTERNAL",
    "outcome_code": "AI_SUMMARY_APPROVED",
    "is_substantial_contact": false,
    "summary_redacted_text": "Khach xac nhan nhu cau goi SEO 6 thang, de nghi gui bao gia truoc thu Sau.",
    "ai_draft_payload": {
      "draft_id": "77777777-7777-4777-8777-777777777777",
      "draft_kind": "CALL_SUMMARY",
      "provenance_refs": [
        {
          "source_resource_type": "CALL_SESSION",
          "source_resource_id": "99999999-1111-4111-8111-111111111111"
        }
      ],
      "human_verified_fields": [
        {
          "field_name": "budget_band",
          "confirmed_value": "30000000 VND/thang"
        }
      ]
    },
    "occurred_at": "2026-12-05T03:00:00Z",
    "idempotency_key": "50505050-1111-4111-8111-111111111111",
    "request_hash": "d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
  },
  "ExampleCreateAiApprovedActivityOutput": {
    "activity_id": "60606060-1111-4111-8111-111111111111",
    "subject_type": "DEAL",
    "subject_id": "77777771-1111-4111-8111-111111111111",
    "activity_type": "AI_DRAFT",
    "ai_verified_by": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
    "target_status_mutated": false,
    "target_resource_version_verified": 5,
    "activity_row_version": 1,
    "idempotent_replay": false,
    "processed_at": "2026-12-05T03:00:02Z",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "schema_version": "1.0"
  }
}
```

---

## 3. Domain Events Phát hành & Tiêu thụ (`Lane 2` via `M23-F12` — `ADR-005`)

### 3.1. Envelope Chuẩn Mọi Sự kiện `M02` (`schema_version = "1.0"`)

Mọi sự kiện do `M02` phát hành qua `C23.PublishInternalOutboxEvent` bắt buộc mang đủ 6 trường chuẩn (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) cùng metadata truy vết phiên bản aggregate, áp dụng `Redact-Before-Insert` (không chứa SĐT/Email hay nội dung chat thô).

```json
{
  "event_id": "uuid (NN)",
  "event_type": "M02.LeadCreated | M02.LeadAssignedOrClaimed | M02.LeadStatusOrHandoverChanged | M02.LeadConvertedToDeal | M02.DealStageOrHoldChanged | M02.DealWonHandedOff | M02.DealLostOrReopened | M02.ActivityRecorded",
  "aggregate_type": "LEAD | DEAL | ACTIVITY",
  "aggregate_id": "uuid (NN)",
  "aggregate_version": "integer (bigint >= 1)",
  "schema_version": "1.0",
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "occurred_at": "timestamptz (UTC NN)",
  "correlation_id": "uuid (NN)",
  "causation_id": "uuid | null",
  "payload": {
    "branch_id": "uuid",
    "legal_entity_id": "uuid",
    "business_line_id": "uuid",
    "source_episode_no": "integer >= 1 (cho M02.LeadCreated theo GM-01)",
    "previous_lead_id": "uuid | null (cho M02.LeadCreated lineage theo GM-01 / CMO-U01)",
    "detail_note": "Object field-map cụ thể theo từng dòng Sự kiện §3.2"
  }
}
```

**Ví dụ (`Example`) `M02.LeadCreated` bọc đầy đủ Envelope (`GM-01` — `source_episode_no` & `previous_lead_id`):**

```json
{
  "ExampleM02LeadCreatedEnvelope": {
    "event_id": "01933b20-0000-7000-8000-000000000001",
    "event_type": "M02.LeadCreated",
    "aggregate_type": "LEAD",
    "aggregate_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "aggregate_version": 1,
    "schema_version": "1.0",
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "occurred_at": "2026-11-20T01:00:05Z",
    "correlation_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "causation_id": "01933a10-0000-7000-8000-000000000002",
    "payload": {
      "lead_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      "lead_code": "LD-202611-0042",
      "source_episode_no": 2,
      "previous_lead_id": "bbbbbbbb-0000-4bbb-8bbb-bbbbbbbb0001",
      "contact_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      "identity_resolution_status": "RESOLVED",
      "duplicate_candidate_id": null,
      "account_id": null,
      "business_model": "UNKNOWN",
      "source_channel": "M03_INBOX",
      "source_id": "33333333-3333-4333-8333-333333333333",
      "source_conversation_id": "33333333-3333-4333-8333-333333333333",
      "business_subject_id": "77777777-7777-4777-8777-777777777778",
      "m03_sla_episode_id": "88888888-8888-4888-8888-888888888889",
      "intake_mode": "LIVE",
      "suppress_automation_on_cutover": false,
      "queue_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      "owner_id": null,
      "handover_status": "PENDING",
      "sla_due_at": "2026-11-20T01:15:00Z",
      "source_campaign_ref": null,
      "attribution_source_ids": [],
      "branch_id": "33333333-3333-4333-8333-333333333333",
      "legal_entity_id": "44444444-4444-4444-8444-444444444444",
      "business_line_id": "55555555-5555-4555-8555-555555555555",
      "row_version": 1
    }
  }
}
```

### 3.2. Danh mục 8 Sự kiện `M02` Phát hành (`Published Events` — `Lane 2`)

| Event Name | Aggregate & Payload Trọng yếu | Consumers Bắt buộc | Hành động Phải thực thi phía Consumer |
|---|---|---|---|
| `M02.LeadCreated` | `LEAD`: `lead_id`, `lead_code`, **`source_episode_no`**, **`previous_lead_id`**, `contact_id`, `identity_resolution_status`, `duplicate_candidate_id`, `account_id`, `business_model`, `source_channel`, `source_id`, `source_conversation_id`, `business_subject_id`, `m03_sla_episode_id`, `intake_mode`, **`suppress_automation_on_cutover`**, `queue_id`, `owner_id`, `handover_status`, `sla_due_at`, **`source_campaign_ref`**, `attribution_source_ids[]`, `branch_id`, `legal_entity_id`, `business_line_id`, `row_version` | `M01`, `M03`, **`M04` (`C04` — 2-Way Synced Wave 5)**, **`M05` (`C05` — 2-Way Synced Wave 5)**, **`M06` (`C06` — 2-Way Synced Wave 5)**, `M15` (`C15`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | `M01` gợi ý `Contacts.lifecycle_stage = LEAD` khi `contact_id NN`; `M03` thay `TRIAGE_PLACEHOLDER` của đúng `source_episode_no` bằng `lead_id` thật trên `Business_Subjects` khi có `source_conversation_id` (song hành với `C03.LinkOrUnlinkBusinessSubject` truyền `expected_conversation_version`); `M05` (`C05`) liên kết `linked_m02_lead_id` cho `source_channel = 'REFERRAL'` (chặn tự sinh thưởng khi `intake_mode != 'LIVE'` `INT01`); `M06` (`C06`) tính điểm ưu tiên giải thích được `Explainable Rule Score` (`FR12`) khi bật `SL07` mà không tự đổi `Leads.status`; `M15` đối chiếu Lead gắn `source_campaign_ref` của chiến dịch tự marketing `AGENCY_OWN_ACQUISITION`; `M04` (`C04`) chỉ kích hoạt nurture khi `intake_mode == 'LIVE'`, `suppress_automation_on_cutover == false`, `contact_id NN` và consent hợp lệ (`C20`); `M18` (`C18`) ghi `Touchpoints` / `Metric_Daily_Facts` và tách riêng `CUTOVER_INFLIGHT`/`BACKFILL_HISTORY` khỏi mẫu số khách mới tháng Go-Live (`[OPEN-GAP: O01]`/`[OPEN-GAP: O07] Fail-Closed`); `M24` lập chỉ mục `Command_Palette_Index` (`LEAD`) & `Read_Model_Projections` (`LEAD_PIPELINE_BOARD \| TODAY_SALES_QUEUE`) |
| `M02.LeadAssignedOrClaimed` | `LEAD`: `lead_id`, `assignment_id`, `assignment_action` (`AUTO_ASSIGNED \| CLAIMED \| REASSIGNED \| RETURNED_TO_QUEUE \| SLA_RECLAIMED \| ESCALATED_MANAGER_QUEUE`), `previous_owner_id`, `new_owner_id`, `queue_id`, `reclaim_cycle_no`, `sla_due_at`, `reason_code`, `row_version` | `M03`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | `M03` hiển thị nhãn phối hợp chủ sở hữu Lead gắn hội thoại (hỗ trợ quyền gửi `LINKED_SUBJECT_OWNER` trên `C03-P03`); `M24-F05` phát thông báo nội bộ cho chủ mới / Manager (khi leo thang sau `max_auto_reclaim_cycles = 2` vòng thu hồi `GM-09A`, trừ khi `suppress_automation_on_cutover = true`); `M24-F06` cập nhật queue/owner board theo `row_version`; `M18` (`C18`) thống kê phân bổ/reclaim SLA |
| `M02.LeadStatusOrHandoverChanged` | `LEAD`: `lead_id`, `previous_status`, `new_status`, `previous_handover_status`, `new_handover_status`, `handover_policy_version`, `business_model`, `reject_or_disqualify_reason_code`, `next_action_at`, `sla_due_at`, `episode_seq`, `row_version` | `M01`, `M03`, **`M04` (`C04` — 2-Way Synced Wave 5)**, **`M06` (`C06` — 2-Way Synced Wave 5)**, `M15` (`C15`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | `M01` cập nhật `Contacts.lifecycle_stage` (`C01 §4`); `M04` (`C04`) kích hoạt/thoát kịch bản nuôi dưỡng `NURTURE / RECYCLED` theo khóa chống lặp `entry_dedup_key`; `M06` (`C06`) cập nhật ngữ cảnh chấm điểm `Rule Score` & vô hiệu hóa gợi ý cũ khi Lead đóng/đổi trạng thái; `M15`/`M18` (`C18`) phân biệt rõ `NoCapacity` vs `NoFit` (`CMO-U02`) và giữ tách `episode_seq` khi `RECYCLED -> MQL` (`CMO-U03`); `M24-F06` cập nhật projection |
| `M02.LeadConvertedToDeal` | `DEAL`: `lead_id`, `deal_id`, `conversion_id`, `conversion_key`, `opportunity_intent_key`, `previous_deal_id`, `business_model`, `account_id`, `buyer_contact_id`, `buying_group_refs[]`, `pipeline_id`, `pipeline_version`, `stage_code`, `service_amount`, `media_amount`, `next_action_at`, `next_action_state`, `owner_id`, `branch_id`, `legal_entity_id`, `business_line_id`, `row_version` | `M01`, `M03`, **`M05` (`C05`)**, `M07` (`C07`), `M15` (`C15`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | `M01` cập nhật timeline & liên kết cơ hội; `M03` gắn bổ sung `deal_id` vào `Business_Subjects`; `M05` (`C05`) gắn `linked_m02_deal_id` và tái kiểm va chạm Deal mở độc lập (`M05-AC01`, `CMO-U26`); `M07` mở ngữ cảnh tạo Quote trên `deal_id`; `M15` mở ngữ cảnh `DISCOVERY_PRE_SALES` Brief & theo dõi chuyển đổi chiến dịch `AGENCY_OWN_ACQUISITION`; `M18` (`C18`) ghi `Outcome_Events (QUALIFIED_LEAD / DEAL_CONVERTED)` và giữ lineage giữa Deal gốc và Deal phụ (`CMO-U01`); `M24-F06` đồng bộ `Command_Palette_Index` (`DEAL` + `LEAD`) & `CUSTOMER_360_TIMELINE` |
| `M02.DealStageOrHoldChanged` | `DEAL`: `deal_id`, `lead_id`, `previous_stage_code`, `new_stage_code`, `pipeline_id`, `pipeline_version`, `previous_work_state`, `new_work_state`, `hold_reason_code`, `hold_review_at`, `accumulated_hold_seconds`, `next_action_state`, `reopen_flag`, `approval_request_id`, `owner_id`, `row_version` | **`M06` (`C06` — 2-Way Synced Wave 5)**, `M07` (`C07`), `M13` (`C13`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | `M06` (`C06`) đồng bộ trạng thái Deal cho tóm tắt/gợi ý Next Action khi nhân sự mở Co-Pilot (`SL07`); `M13` cảnh báo rà soát cuộc hẹn tương lai đang mở nếu Deal tạm hoãn; `M18` (`C18`) ghi nhận vận tốc pipeline & tách thời gian `OnHold` (`RV02`); `M24-F05` nhắc quá hạn `hold_review_at` cho Manager; `M24-F06` cập nhật Kanban stage/hold trên `DEAL_PIPELINE_BOARD` |
| `M02.DealWonHandedOff` | `DEAL`: **`deal_id`, `lead_id`, `business_model` (`B2B \| B2C`), `account_id`, `buyer_contact_id`, `buying_group_refs[]`, `legal_entity_id`, `branch_id`, `business_line_id`, `owner_id`, `won_reason_code`, `currency`, `service_amount`, `media_amount`, `commercial_gate_mode` (`QUOTE_ACCEPTED \| FAST_TRACK_APPROVED`), `accepted_quote_id`, `quote_revision_no`, `fast_track_quote_asset_id`, `fast_track_approval_request_id`, `fast_track_approval_tier` (`MANAGER_TIER_1 \| CEO_TIER_2 \| null`), `commission_policy_snapshot_id`, `expected_close_date`, `closed_at`, `is_paid: false` (`INV-05`), `handoff_version`, `row_version`** | `M01`, **`M04` (`C04`)**, **`M05` (`C05`)**, `M07` (`C07`), `M08` (`C08`), `M10` (`C10`), `M15` (`C15`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | **`M08` nhận snapshot thương mại bất biến (khóa idempotent theo `(deal_id, handoff_version)`) để khởi tạo Hợp đồng/SOW & Dự án Onboarding**; **`M04` (`C04`) thoát ngay hành trình nuôi dưỡng chào bán đang chạy và gọi `C19-P07` hủy các tin chờ gửi trước socket (`M04-AC02`)**; **`M05` (`C05`) cập nhật tiến độ cơ hội giới thiệu (`is_paid = false` — chưa chi thưởng tiền mặt theo `INV-05`)**; `M15` liên kết Deal Won (`FAST_TRACK_APPROVED` hoặc `QUOTE_ACCEPTED`) sẵn sàng nâng `Strategy_Briefs` lên `EXECUTION_POST_SOW`; với `FAST_TRACK_APPROVED` (`GM-09B`) đã kèm `fast_track_quote_asset_id` PDF `CLEAN` & phê duyệt 2 cấp (`Sales Manager` / `CEO` khi vượt trần `M23-F04`) và tự động khóa cổng này ngay khi `M07 Quote` lên sóng; `M01` nâng gợi ý `Contacts.lifecycle_stage = CUSTOMER` (`C01 §4`); `M10` neo `commission_policy_snapshot_id` (chỉ dự kiến, không tính trên `media_amount` mặc định theo `GLOSSARY.md` và cấm chi hoa hồng cho tới khi `M09` có dòng thu `Paid` theo `INV-05`); `M18` (`C18`) ghi `Outcome_Events (DEAL_WON)` phân tách `Booked Value` (`Scope 2`) khỏi `Client Media Pass-Through` (`Scope 3`) & `Collected Cash` (`INV-20`); `M24-F06` cập nhật `Command_Palette_Index` & `CUSTOMER_360_TIMELINE` |
| `M02.DealLostOrReopened` | `DEAL`: `deal_id`, `lead_id`, `transition_kind` (`LOST \| REOPEN_FROM_LOST \| WON_CORRECTION_APPROVED`), `previous_lifecycle_status`, `new_lifecycle_status`, `restored_stage_code`, `new_stage_code`, `lost_reason_code`, `reopen_reason`, `approval_request_id`, `handoff_version_invalidated`, `owner_id`, `closed_at`, `reopened_at`, `row_version` | **`M04` (`C04` — 2-Way Synced Wave 5)**, **`M05` (`C05` — 2-Way Synced Wave 5)**, `M07` (`C07`), `M08` (`C08`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | Khi `WON_CORRECTION_APPROVED` (`Clarify A3`), `Deals.lifecycle_status` chuyển **`WON -> OPEN`** (`work_state = ACTIVE`) về đúng `pre_won_stage_code` (`restored_stage_code`) và đánh dấu `handoff_version_invalidated` (tăng `handoff_version` nếu sau này Won lại); `M04` (`C04`) đánh giá điều kiện nuôi dưỡng lại / Win-back khi `LOST` (bắt buộc kiểm tra không có hợp đồng `M08` đang hiệu lực hay ca khiếu nại mở theo `CMO-U05`, `INT19`, `Master L618`); `M05` (`C05`) đồng bộ trạng thái đóng/mở lại cơ hội giới thiệu mà không xóa dấu vết giới thiệu; `M07` (`C07`) đóng/hủy hiệu lực Quote nháp chưa ký khi `LOST`; `M08` (`C08`) thu hồi/đánh dấu stale snapshot handoff chưa kích hoạt hợp đồng khi `WON_CORRECTION_APPROVED`; `M18` (`C18`) giữ lịch sử cũ và phát `RETRACTION / RESTATEMENT` nếu `WON_CORRECTION_APPROVED`; `M24-F06` cập nhật board & chỉ mục |
| `M02.ActivityRecorded` | `ACTIVITY`: `activity_id`, `subject_type` (`LEAD \| DEAL`), `subject_id`, `contact_id`, `account_id`, `activity_type` (`CALL \| EMAIL \| MEETING \| MESSAGE \| NOTE \| AI_DRAFT`), `outcome_code`, `is_substantial_contact`, `intake_mode`, `actor_id`, `occurred_at` | `M01`, **`M06` (`C06` — 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` | `M01` đồng bộ `QueryFederatedTimeline360` (`C01 §4`); `M06` (`C06`) cập nhật đặc trưng tốc độ phản hồi/tương tác cho `Explainable Rule Score` và ngữ cảnh tóm tắt Co-Pilot (`SL07`); `M24-F06` chiếu tóm tắt đã mask PII lên `CUSTOMER_360_TIMELINE` & `TODAY_SALES_QUEUE` (`INV-04`, `INV-25`); `M18` (`C18`) ghi nhận adoption hoạt động bán hàng (phân biệt `NO_ANSWER` attempt vs liên hệ thực chất `is_substantial_contact = true`) |

### 3.3. Danh mục Sự kiện & Giao diện Liên Module mà `M02` Bắt buộc Tiêu thụ (`Subscribed Events & Upstream Calls`)

| Nguồn & Event / Port | Ý nghĩa & Hành vi Xử lý Idempotent Tại `M02` |
|---|---|
| **`M01.ContactCreated`**, **`M01.IdentityLinked`**, **`M01.ContactMerged`**, **`M01.ContactUnmerged`**, **`M01.ContactProfileUpdated`**, **`M01.AccountRoleChanged`** (`C01`) | `IdentityLinked`: khi `M01` / `Steward` giải quyết `Duplicate_Candidates` hoặc gán `contact_id` cho `Leads` đang ở `CONFLICT_CANDIDATE_QUEUED` (`H-02`), cập nhật `Leads.contact_id`, đặt `identity_resolution_status = 'RESOLVED'` và mở khóa `Qualify`/`Convert`. `ContactMerged`: cập nhật con trỏ hiển thị `merged_contact_id -> survivor_id` trên Lead/Deal đang mở, giữ nguyên `origin_contact_id` trên `Activities` và khóa đổi chủ thể Deal `Won` đã chốt (`C01 L543`). `ContactUnmerged`: giữ nguyên bản ghi sinh sau `merged_at` nhưng gắn cờ **`reassign_review_required = true`** (`OC12`). `AccountRoleChanged`: kiểm tra lại hiệu lực vai trò mua B2B (`CX-U01`, `CMO-U04`). |
| **`M03.MessageReceived`**, **`M03.ConversationTriaged`**, **`M03.ConversationAssigned`**, **`M03.MessageDeliveryOrReadRecorded`**, **`M03.ResponseTargetCompleted`**, **`M03.ResponseTargetBreached`** + **`M03.QueryAuthorizedConversationContext`** (`C03-P05`), **`M03.SendScopedMessageFromDomain`** (`C03-P03`), **`M03.LinkOrUnlinkBusinessSubject`** (`C03-P02`) (`GM-01`, `GM-04`) | 1. `MessageReceived`: **lọc bỏ sự kiện có `message_event_kind = 'EDITED'`** (chỉ làm mới ngữ cảnh đọc, tuyệt đối không sinh bản ghi `M02.Activities` trùng hay mở/lùi SLA theo `GM-04`); khi `reopen_disposition = 'AUTO_CONTINUED_SINGLE_SUBJECT'` và `opened_sla_episode_id IS NOT NULL`, `M02` **tự động đồng bộ cập nhật `m03_sla_episode_id` mới** (cùng `source_episode_no`) sang `Lead_SLA_Trackers` / bản ghi `M02` liên kết để không trôi đồng hồ phối hợp (`GM-01`).<br>2. `ConversationTriaged` (`target_domain = M02_LEAD_DEAL`, chấp nhận cả `PENDING_TRIAGE` lẫn `REOPEN_REVIEW_PENDING`): nhận `episode_no`, `branch_id`, `legal_entity_id`, `business_line_id`, `contact_id`, `demand_summary`, `sla_episode_id`, `due_at` để gọi idempotent `IntakeLeadFromChannel` (`source_channel = 'M03_INBOX'`) và gọi `M03.LinkOrUnlinkBusinessSubject` (`C03-P02`) truyền kèm **`expected_conversation_version`** (`GM-02 F07`).<br>3. **Gửi tin liên miền từ màn hình Lead/Deal (`GM-01`, `GM-04`):** `M02` đọc `conversation_version`, `assignment_version`, `current_episode_no`, `active_sla_episodes[]` từ `M03.QueryAuthorizedConversationContext` (`C03-P05`) và gọi `M03.SendScopedMessageFromDomain` (`C03-P03` với `caller_module = 'M02_SALES'`, `client_request_id` kiểu `UUID`) dùng **`send_authority_mode = 'LINKED_SUBJECT_OWNER'`** (kiểm chặt CAS `(expected_conversation_version, expected_assignment_version, expected_episode_no)` mà không buộc CS nhả `Conversations.assignee_id`), đồng thời cho phép `Deal/Lead Owner` ghi `INTERNAL_NOTE` phối hợp với CS không bị chặn `409`.<br>4. `MessageDeliveryOrReadRecorded` / `ResponseTargetCompleted` / `ResponseTargetBreached`: đồng bộ `Leads.sla_due_at` & ghi nhận tương tác thực chất khi phản hồi đạt chuẩn hoàn tất (`ACCEPTED / SENT` theo `GM-09A`). |
| **`M13.AppointmentConfirmed`**, **`M13.AppointmentRescheduledOrCancelled`**, **`M13.AppointmentOutcomeRecorded`** ([C13](M13-APPOINTMENT-BOOKING-EVENTS.md) — `GM-03`) | `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-03`): Khi nhận `M13.AppointmentConfirmed` (hoặc `RESCHEDULE`) gắn với `Deal OPEN`, `M02` **tự động gán `Deals.next_action_at = least(coalesce(next_action_at, start_at), start_at)` & `next_action_state = 'SCHEDULED'`** (cấm ép Sales tạo thêm `Task` giả trên `M16`); khi nhận `M13.AppointmentOutcomeRecorded` (`COMPLETED \| NO_SHOW`), `M02` tiêu thụ idempotent (`provider_event_id = "m13-outcome-" \|\| appointment_outcome_id`) để **tự động sinh bản ghi `M02.Activities (activity_type = 'MEETING')`**; khi nhận `M13.AppointmentRescheduledOrCancelled (CANCEL)` hoặc `M13.AppointmentOutcomeRecorded` mà không còn Task mở hay lịch hẹn `Confirmed` tương lai trên `Deal OPEN`, chuyển `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'`. |
| **`M19.InboundEventPersisted`** (`C19`, `event_type = LEAD_FORM`) | Tiếp nhận sự kiện `LEAD_FORM` (Facebook Lead Ads / Web Form) định tuyến qua `M19.Connector_Mappings (LEAD_FORM_MAP)` sang `IntakeLeadFromChannel` idempotent theo `external_event_id` (`source_id`, `source_episode_no = 1`); tôn trọng `source_mode = BACKFILL` (`INT01`, `OC09`) và `CUTOVER_INFLIGHT` (`GM-05`). |
| **`M16.TaskCreated`**, **`M16.TaskDeadlineOrAssignmentChanged`**, **`M16.TaskLifecycleOrStageChanged`**, **`M16.TaskCompleted`** (`C16`, `GM-04`) | Chỉ cập nhật **read projection `Leads.next_action_at`, `Deals.next_action_at` & `Deals.next_action_state`** bằng mốc sớm nhất của các Task CRM đang mở (`M16`) hoặc lịch hẹn `Confirmed` (`M13`) gắn `LEAD`/`DEAL` (`INV-04`, `ADR-009`). **`[PROPOSED]` (`GM-04`):** Khi sự kiện `M16.TaskCompleted` hoàn tất (hoặc được duyệt xong) task duy nhất đang gánh `Deals.next_action_at` mà chưa có Task/lịch hẹn kế tiếp, `M02` chuyển **`Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'`** để nhắc tạo hành động tiếp theo trên màn hình `Today` mà **không báo "quá hạn giả"**. **Cấm tuyệt đối (`INV-05`)**: `M16.TaskCompleted` không tự chuyển Lead sang `Contacted/Qualified` và không xác nhận đã chạm khách hàng. |
| **`M14.PermissionVersionBumped`**, **`M14.UserOffboardingLocked`**, **`M14.WorkHandoverAssigned`** (`C14`) | Ngừng phân bổ Lead mới cho user bị khóa/chuyển chi nhánh/đổi vai trò; thực thi **`C02-P06 TransferPipelineOwnership`** cho cả `OFFBOARD`, `BRANCH_TRANSFER` (`to_branch` khác `from_branch_id`), và `ROLE_CHANGE` (chuyển sang Custodian Pha 1 rồi `to_recipient_id` Pha 2 cho `LEAD`, `DEAL`, và `Lead_Queues.manager_user_id NN` / `backup_custodian_id`), **không reset `sla_due_at`**, **không đổi `created_by`**, và **không đổi `commission_policy_snapshot_id` (`OC18`)**. |
| **`M20.SubjectErasureExecuted`**, **`M20.LegalHoldChanged`** (`C20`, `GM-05`, `INV-27`) | `[PROPOSED]` (`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-05`): Worker `privacy_erasure_system_role` chạy trên **`Lane 3`** lấy khóa dòng **`SELECT ... FOR UPDATE` trong giao dịch ngắn** trên `Activities`, `Leads`, `Deals` (nghiêm cấm dùng khóa `privacy_redacted_at IS NULL`): nếu `cardinality(active_legal_hold_ids) > 0`, nối `deletion_ledger_id` vào **`pending_erasure_ledger_ids uuid[]`** chờ gỡ hold; nếu `= 0`, scrub PII tuần tự, nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc và tính lại `redacted_content_sha256` không bao giờ ghi đè mất dấu nhau. Khi `M20.LegalHoldChanged` (`RELEASED`) đưa `cardinality(active_legal_hold_ids)` về `0`, tự động quét xóa bù toàn bộ `pending_erasure_ledger_ids[]` và làm rỗng hàng đợi chờ trên dòng đó. |
| **`M23.ApprovalDecisionRecorded`**, **`M23.AssetScanStatusUpdated`**, **`M23.FeatureFlagUpdated`** (`C23`, `GM-01`, `GM-09B`, `BLK-M07-04`) | 1. `AssetScanStatusUpdated`: mở khóa sử dụng `fast_track_quote_asset_id`, `evidence_asset_id`, `intent_evidence_asset_id` khi đạt `scan_status = 'CLEAN'` và chặn `422 ASSET_NOT_CLEAN` nếu `INFECTED / FAILED`.<br>2. `ApprovalDecisionRecorded` (`domain_module = M02`) đạt `APPROVED`: với `DEAL_WON_FAST_TRACK` (`GM-09B` phân tầng 2 cấp: `Sales Manager` cho Deal thường, cấp 2 `CEO / Owner` khi vượt ngưỡng giá trị lớn `M23-F04` ở `TEAM` mode, bắt buộc kèm `fast_track_quote_asset_id` PDF `CLEAN`) mở khóa ghi `Deals.commercial_gate_mode = 'FAST_TRACK_APPROVED'` khi `M07_QUOTE_GATE_ENABLED != ON`; với `DEAL_WON_REOPEN_CORRECTION` mở khóa `Deals` (`WON -> OPEN` về `pre_won_stage_code`, `downstream_contract_exists = false`) sau kiểm tra CAS `row_version` (`Clarify A3`).<br>3. `FeatureFlagUpdated` (`M07_QUOTE_GATE_ENABLED = ON` theo `BLK-M07-04`): khóa vĩnh viễn `FAST_TRACK_APPROVED` trên mọi **`Deal OPEN`** (bắt buộc phải có `M07.QuoteAccepted`), đồng thời **Grandfathering** giữ nguyên các Deal đã `WON (FAST_TRACK_APPROVED)` trước thời điểm bật cờ đi tiếp sang `M08` (trừ khi chạy `ReopenDealWon` thì phải qua `M07`). |
| **`M07.QuoteRevisionApproved`**, **`M07.QuoteSentToCustomer`**, **`M07.QuoteAccepted`**, **`M07.QuoteSuperseded`**, **`M07.QuoteExpiredOrRejected`**, **`M07.QuoteLostOrVoided`** + `C07-P01` ([C07](M07-QUOTE-COMMITMENT.md)) | Khi `M07_QUOTE_GATE_ENABLED = ON` (`BLK-M07-04`): `M07.QuoteAccepted` mở cổng chuyển `Deal OPEN -> WON` (`commercial_gate_mode = 'QUOTE_ACCEPTED'`) và đồng bộ snapshot `4` rổ tiền từ `C07-P01`; `M07.QuoteSuperseded` hoặc `M07.QuoteExpiredOrRejected` hoặc `M07.QuoteLostOrVoided` vô hiệu hóa quyền `WON` bằng bản Quote cũ trên `Deal OPEN` cho tới khi có bản thay thế `ACCEPTED` hợp lệ mới. |
| **`M08.ContractLinkedToDeal`**, **`M08.ContractCancelledOrTerminated`** (`C08`) | `M08.ContractLinkedToDeal` cập nhật idempotent `Deals.downstream_contract_exists = true` (chặn `Reopen Won` trực tiếp tại `M02` theo `Clarify A3`). Khi `M08.ContractCancelledOrTerminated` mang `termination_kind == 'VOID_BEFORE_EFFECTIVE'` và không còn hợp đồng sống nào khác gắn cùng `deal_id`, `M02` đặt lại `Deals.downstream_contract_exists = false` để không làm kẹt quy trình `Reopen Won` qua `M23-F04`. Theo `GM3-02` (`DEC-20261122-WAVE3-GRILL-ME`), luồng Gia hạn chuẩn đi thẳng **`M08 → M07 Quote (`C07-P03`) → M08`** (không sinh `Lead NEW` giả trên `M02`; trường `deal_id` là tùy chọn khi AM/Sales chủ động mở Renewal/Upsell Deal trên `M02`), tuyệt đối không tự gia hạn bằng timer. |
| **`M15.CampaignLifecycleTransitioned`** (`C15`) | Đồng bộ danh mục `source_campaign_ref` hợp lệ đang `LIVE / PAUSED / COMPLETED` thuộc `campaign_purpose_scope = 'AGENCY_OWN_ACQUISITION'` (`AGENCY workspace`) phục vụ gắn nguồn Lead nội bộ trên `C02-P01 IntakeLeadFromChannel` và tính `CPL / CAC` tại `M18` (cô lập tuyệt đối khỏi chiến dịch khách hàng `CLIENT_SERVICE_CAMPAIGN` theo `BLK-M15-01`, `CMO-U18`). |
| **`M04.JourneyInstanceCompletedOrExited`** (`C04`) | Đồng bộ kết quả hoàn tất hoặc thoát chuỗi nuôi dưỡng tự động (`COMPLETED \| EXITED` kèm `exit_reason_code`) lên ngữ cảnh chăm sóc Lead/Deal trên `M02` mà không tự chuyển trạng thái `Qualified`/`Won` thay cho Sales (`INV-05`). |
| **`M05.ReferralSubmittedOrEligibilityChanged`** (`C05`) | Đồng bộ huy hiệu nguồn giới thiệu (`referral_number`, `eligibility_status`) trên Lead/Deal thuộc `source_channel = 'REFERRAL'` mà không lộ thông tin nội bộ của Deal sang bề mặt ngoài của người giới thiệu (`CX-U12`, `INV-02`). |
| **`M06.AiDraftLifecycleUpdated`**, **`M06.AiLeadScoreComputedOrOverridden`** (`C06`) | Chỉ chiếu read-only thẻ gợi ý `Explainable Rule Score` (`total_score`, `coverage_pct`, `unknown_factors[]`, `tier_label`, `human_override_tier`, `rule_policy_version_id`; gọi `C06-P05` khi mở chi tiết `factor_breakdown[]`, **bắt buộc hiển thị độ phủ `coverage_pct` chống xanh giả `RV19`**) và liên kết `AI_Drafts` trên màn hình `M02` (khi `ENABLE_M06_AI_COPILOT_P1 = ON` tại `SL07`). Việc ghi `M02.Activities (activity_type = 'AI_DRAFT', ai_draft_payload, ai_verified_by = reviewer_user_id, summary_redacted_text, idempotency_key)` **chỉ diễn ra qua cổng công khai `C02-P07 CreateAiApprovedActivity`** (`Allowed Caller: M06 SERVICE_PRINCIPAL` only, bắt buộc xác thực sống `C06-P04 VerifyAiDraftApprovalToken` với `caller_module = 'M02'` & `caller_computed_payload_sha256` trong 1 giao dịch nguyên tử sau khi nhân sự Sales trực tiếp xác nhận áp dụng — `[PROPOSED]`, `GM5-04`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`); sự kiện Outbox sạch PII `M06.AiDraftLifecycleUpdated` (không chở plaintext/token) chỉ dùng đồng bộ dấu vết hiển thị; **tuyệt đối cấm tự sửa `Leads.status`, `Deals.stage_code` hoặc tự convert `Lead -> Deal` (`R-M02-F04-03`, `INV-05`, `M06-AC01`)**. |
| **`M18.DataQualityIssueLifecycleChanged`** (`C18`) | Chiếu read-only huy hiệu cảnh báo thiếu hụt dữ liệu phễu/nguồn chiến dịch (`Data_Quality_Issues` gắn `affected_domain_code = 'M02'`) cho Sales Ops / Steward khắc phục mà tuyệt đối không tự động điền `0` hay tự chuyển trạng thái `Leads`/`Deals` (`INV-05`, `CR-20261204-M18-BI-REPORTING-ALIGNMENT`). |

---

## 4. Compatibility, Privacy & Test Matrix (`Not Run`)

| Mã Test | Mục tiêu Kiểm chứng Hợp đồng `C02` | Severity | Applicability | Status | Actual / Build / Fixture |
|---|---|---|---|---|---|
| `C02-T01` / `U01` / `WF-U01` / `GM-01` | `IntakeLeadFromChannel`: Phát lặp cùng `(source_channel, source_id, source_episode_no = 1)` -> chỉ tạo đúng `1` `Lead` & `1` `Lead_Assignments` (`idempotent_replay = true`); khách cũ nhắn lại sau `CLOSED` ở `REOPEN_REVIEW_PENDING` với `episode_no = 2` tạo `Lead` mới hợp lệ có `previous_lead_id` (`CMO-U01`) | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-INT-01` |
| `C02-T02` / `OC09` / `INT01` | `IntakeLeadFromChannel` (`intake_mode = BACKFILL_HISTORY`): Ghi nhận lịch sử Lead và timeline nhưng `sla_due_at = null` (`NONE_BACKFILL`) và `M04` không chạy live nurture | `P0 Critical` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-BKF-02` |
| `C02-T03A` / `M02-AC02` / `GM-04` / `INV-28` | `ClaimOrReassignLead` (`200 OK`): Trước `Claim` SĐT/Email che `090***1234` / `a***@domain.com`; Sales claim từ Queue với `expected_row_version = 1` thành công (`200 OK`, mở che PII cho chủ mới), giữ nguyên `sla_due_at` (`60p` ca hành chính `GM-09A`) | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-CLM-03A` |
| `C02-T03B` / `M02-AC02` / `INV-28` | `ClaimOrReassignLead` (`409 Conflict`): Request claim cạnh tranh thứ 2 cùng `expected_row_version = 1` nhận `409 CONFLICT_ALREADY_CLAIMED`, không tạo `Lead_Assignments` thứ 2 và không lộ PII của Lead đã bị người khác nhận | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-CLM-03B` |
| `C02-T04` / `M02-AC01` / `U05` / `GM-04` | `ConvertLeadToDeal`: Chặn `422 VALIDATION_UNKNOWN_MODEL` nếu `business_model = UNKNOWN` hoặc `contact_id = NULL`; cho phép `B2C` Convert không cần `M01.Accounts` giả và cho phép `service_amount = "0.00"`, `media_amount = "0.00"` ở `DISCOVERY` (chỉ chặn `422 COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL` khi kéo sang `PROPOSAL+` / `OFFER+`) | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-CVT-04` |
| `C02-T05A` / `M02-AC03` / `INV-28` | `ConvertLeadToDeal` (`200 OK` Multi-Deal & Idempotent): Hai lệnh khác `Idempotency-Key` cùng `(lead_id, demand_key, PRIMARY)` trả cùng `deal_id`; mở Deal thứ 2 trên cùng Lead/Account với `opportunity_intent_key` mới + `previous_deal_id` + `intent_split_reason_code` + chứng từ `CLEAN` thành công `200 OK` | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-CVT-05A` |
| `C02-T05B` / `WF-U05` / `INV-28` | `ConvertLeadToDeal` (`409 Conflict` & `422` Guard): Lệnh trùng `conversion_key` nhưng khác `pipeline_id`/`account_id` trả `409 CONFLICT_CONVERSION_INTENT_MISMATCH`; thiếu ánh xạ `c01_account_role_code` B2B trả `422 MISSING_BUYING_ROLE` | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-CVT-05B` |
| `C02-T06` / `INV-05` / `GM-09B` | `M02.DealWonHandedOff`: Phát snapshot đầy đủ (`won_reason_code`, `service_amount`, `media_amount`, `commercial_gate_mode`, `fast_track_quote_asset_id`, `handoff_version`, `is_paid = false`); kiểm cổng `FAST_TRACK_APPROVED` 2 cấp (`Sales Manager` + PDF `CLEAN`; vượt trần `M23-F04` ở `TEAM` bắt buộc cấp 2 `CEO / Owner`; tự khóa khi `M07` bật) | `P0 Blocker` | `SL03+` / `SL04+` | `Not Run` | `Not Run / No Repo / Fixture-C02-WON-06` |
| `C02-T07A` / `Clarify A3` / `INV-28` | `Reopen Deal Won/Lost` (`200 OK`): `ReopenLostDeal` bởi Manager đúng `expected_row_version` chuyển `LOST -> OPEN` giữ lịch sử cũ; `Reopen Won` trước Contract (`downstream_contract_exists = false`) đạt `APPROVED` từ `M23-F04` chuyển `WON -> OPEN` về `pre_won_stage_code` | `P0 Blocker` | `SL03+` / `SL04+` | `Not Run` | `Not Run / No Repo / Fixture-C02-REO-07A` |
| `C02-T07B` / `Clarify A3` / `INV-28` | `Reopen Deal Won/Lost` (`409` / `422`): Chặn `422` `PATCH` tự do; `ReopenLostDeal` sai `expected_row_version` trả `409`; `Reopen Won` khi `downstream_contract_exists = true` trả `422 DOWNSTREAM_CONTRACT_EXISTS_USE_M08` | `P0 Blocker` | `SL03+` / `SL04+` | `Not Run` | `Not Run / No Repo / Fixture-C02-REO-07B` |
| `C02-T08` / `CX-U01` / `U17` / `GM-04` | `QueryAuthorizedPipelineContext`: Ngoài Account/chi nhánh trả `authorized = false` (`404` non-disclosure); giữa các Sales khác nhóm thiếu `M14.Entity_Team_Grants` thương mại đặt `commercial_amounts_masked = true` và ẩn `service_amount`/`media_amount`/`total_amount`; `client_version > db_version` trả `401` | `P0 Blocker` | `SL02+` | `Not Run` | `Not Run / No Repo / Fixture-C02-ACL-08` |
| `C02-T09` / `GM-03` / `GM-04` / `GM-05` / `INV-27` | `M16.TaskCompleted` hết task mở chuyển `Deals.next_action_state = 'UNSCHEDULED_NEEDS_FOLLOWUP'` không báo quá hạn giả; lịch `M13 Confirmed` thỏa `next_action_at` & `Completed/NoShow` sinh `Activities (MEETING)`; `M20.SubjectErasureExecuted` khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` + quét bù `pending_erasure_ledger_ids[]` khi gỡ `Legal_Hold` | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-PRV-09` |
| `C02-T10` / `C-01` / `GM-01` / `GM-04` | `M03.ConversationTriaged` gọi `IntakeLeadFromChannel` + `C03.LinkOrUnlinkBusinessSubject` kèm `expected_conversation_version`; `M03.MessageReceived` bỏ qua `EDITED` không sinh `Activities` trùng, và tự đồng bộ `m03_sla_episode_id` mới khi `AUTO_CONTINUED_SINGLE_SUBJECT` | `P0 Critical` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-M03-10` |
| `C02-T11` / `H-05` / `OC18` | `ListOpenPipelineItemsForPrincipal` + `TransferPipelineOwnership` xử lý đủ `OFFBOARD`, `BRANCH_TRANSFER`, `ROLE_CHANGE` gồm `Lead_Queues.manager_user_id NN`; chuyển 2 pha bảo toàn `original_created_by_id`, `sla_due_at`, `commission_policy_snapshot_id` | `P0 Critical` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-HND-11` |
| `C02-T12` / `H-02` / `C01` | `IntakeLeadFromChannel` khi `C01.ResolveOrCreateProvisionalContact` trả `CONFLICT_CANDIDATE_QUEUED` (`contact_id = null`, `duplicate_candidate_id NN`) vẫn tạo Lead vào Queue giám sát (`identity_resolution_status = CONFLICT_CANDIDATE_QUEUED`), chặn `Qualify`/`Convert` cho tới khi `M01.IdentityLinked` gắn `contact_id` | `P0 Critical` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-ID-12` |
| `C02-T13A` / `GM-01` / `GM-04` / `INV-28` | Gửi tin liên miền hợp lệ (`200 OK`): `Deal/Lead Owner` đọc version từ `C03-P05` và gọi `C03-P03` (`caller_module = 'M02_SALES'`, `client_request_id` UUID, `send_authority_mode = 'LINKED_SUBJECT_OWNER'` hoặc `INTERNAL_NOTE`) thành công mà không buộc CS nhả `Conversations.assignee_id` | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-SND-13A` |
| `C02-T13B` / `GM-01` / `INV-28` | Gửi tin liên miền xung đột CAS (`409 Conflict`): Lệch `(expected_conversation_version, expected_assignment_version, expected_episode_no)` khi gọi `C03-P03` trả `409 STALE_ASSIGNMENT_OR_EPISODE_VERSION` và bảo toàn nháp soạn thảo trên UI `M02` | `P0 Blocker` | `SL03+` | `Not Run` | `Not Run / No Repo / Fixture-C02-SND-13B` |
| `C02-T14` / `GM-05` / `O01` | `In-flight Cutover` (`intake_mode = 'CUTOVER_INFLIGHT'`): Nạp Deal đang đàm phán từ Excel vào thẳng `Proposal`/`Negotiation`/`OnHold` kèm ân hạn `72h` (`cutover_next_action_grace_until`), bật `suppress_automation_on_cutover = true` tắt thông báo hàng loạt, và tách khỏi mẫu số chuyển đổi khách mới tháng Go-Live (`[OPEN-GAP: O01]`) | `P0 Critical` | `SL03` Cutover | `Not Run` | `Not Run / No Repo / Fixture-C02-CUT-14` |
| `C02-T15` / `GM5-04` / `AUD-W5-C09` / `INV-05` | `C02-P07 CreateAiApprovedActivity`: `M06 SERVICE_PRINCIPAL` truyền `ai_draft_approval_token`, `expected_target_resource_version`, `idempotency_key`, `request_hash` và vượt `C06-P04` (`caller_module = 'M02'`, `caller_computed_payload_sha256`) -> ghi nguyên tử `M02.Activities (activity_type = 'AI_DRAFT', ai_verified_by = reviewer_user_id)` & phát `M02.ActivityRecorded` (`target_status_mutated = false`, cấm sửa `Leads.status`/`Deals.stage_code`); replay cùng `idempotency_key` + `request_hash` trả `idempotent_replay = true`; caller ngoài `M06` trả `403`, sai `request_hash` / stale version / `INVALIDATED_TOCTOU` trả `409`, token `EXPIRED`/`FORGED_OR_REVOKED` trả `422` | `P0 Blocker` | `SL07A+` | `Not Run` | `Not Run / No Repo / Fixture-C02-AI-15` |
