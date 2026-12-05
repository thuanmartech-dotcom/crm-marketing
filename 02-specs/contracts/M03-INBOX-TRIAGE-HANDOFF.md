# Contract C03: M03 — Inbox Triage, Subject Linking, SLA Clock & Domain Handoff

## 1. Tổng quan hợp đồng

- **Trạng thái:** `Reviewed (v1.0 — Quyết định Tầng 1 BLK-M03-02 & BLK-M03-03A/B ngày 2026-11-17 + Chốt Q02/Q03/Q01 + Áp dụng GM-01..05 & GM-09A theo DEC-20261118-WAVE1-2-GRILL-ME; Chủ dự án ký nâng Reviewed toàn Wave 2 ngày 2026-11-18; Documentation-Only)`
- **Approved_Scope:** `Wave 2 M03 Omnichannel Inbox, Triage & Subject Handoff Public Contract (C03 v1.0; 6 Sync Ports + 6 Lane 2 Events; Documentation-Only — application_tests: Not Run)`
- **Decision_Ref:** `WAVE2-M03-CLARIFY-A1..A3; CR-20261117-M03-INBOX-ALIGNMENT; CR-20261117-M02-PIPELINE-ALIGNMENT; WAVE2-M03-RESEARCH-Q02-Q03-Q01; CR-20261118-M03-THREAD-REVISION-SEND-GUARD; DEC-20261118-WAVE1-2-GRILL-ME; OWNER-SIGNOFF-WAVE2-REVIEWED-20261118; CR-20261118-M07-COMMERCIAL-ALIGNMENT; DEC-20261122-WAVE3-GRILL-ME; CR-20261122-WAVE3-BACKSYNC-CLOSING; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Approved_By:** `Chủ dự án` *(duyệt Tầng 1 `A1..A3` ngày `2026-11-17`, `Q02/Q03/Q01`, trọn gói `GM-01..10` [`DEC-20261118-WAVE1-2-GRILL-ME`] và ký nâng `Reviewed` toàn Wave 2 ngày `2026-11-18`)*
- **Approved_At:** `2026-11-18` *(đồng bộ additive 2 chiều `M11` [C11] & `M12` [C12]: `2026-11-22`)*

| Thành phần hợp đồng (12 phần) | Đặc tả tóm tắt & Quy định bắt buộc |
| :--- | :--- |
| **1. Mã & Tên hợp đồng (Contract)** | `C03` — `M03 — Inbox Triage, Subject Linking, SLA Clock & Domain Handoff` ([M03-OMNICHANNEL-INBOX.md](../modules/M03-OMNICHANNEL-INBOX.md)) |
| **2. Phiên bản (Version)** | `1.0` *(Khóa bề mặt Wave 2; mọi mở rộng tương thích giữ nguyên `1.x`, thay đổi breaking nâng major)* |
| **3. Ý nghĩa & Mục đích (Meaning)** | Đóng băng giao diện đồng bộ và bất đồng bộ để `M03` tiếp nhận/bảo vệ nội dung hội thoại trên đúng `5` kênh hai chiều P0 Master `2.7/3.3` (`ZALO \| FACEBOOK \| TELEGRAM \| EMAIL \| VOICE_CALL`; kênh `WEB_FORM` 1 chiều đi thẳng đường ingest form, hoãn Website Livechat Widget sang `SL07` theo `GM-02`), quản lý `Conversation_Episodes` (`episode_no`) & `Message_Revisions` (`source_mode` + `processing_mode`), phân loại Triage (`INQUIRY -> M02`, `COMPLAINT -> M11`, `M16_PROJECT_DELIVERY`, `M13_APPOINTMENT`), liên kết đa `Business_Subjects` (gồm cả `APPOINTMENT`, `SUPPORT_THREAD` & `RECOVERY_CASE`) & `response_targets[]`, khóa phiên bản phân công/episode khi gửi (`ASSIGNEE_MATCH \| LINKED_SUBJECT_OWNER \| SUPERVISOR_OVERRIDE`) & hủy trước socket, đo `SLA_Episodes`, nhả slot `RESOLVED` & bàn giao cả dormant `CONVERSATION` khi Offboarding (`M14-F06`), và cung cấp ngữ cảnh an toàn cho Consumer |
| **4. Tác nhân & Phạm vi (Actor/scope)** | **Provider (`SSoT`):** `M03` (`17` bảng độc lập gồm `Conversation_Episodes`, `Message_Revisions`, `Conversation_Drafts`, không module ngoài ghi trực tiếp `INV-03`). **Consumers:** `M01`, `M02`, `M04` ([C04](M04-JOURNEY-ARBITRATION-EVENTS.md) `2-Way Synced Wave 5` — nhánh gửi `M04_JOURNEY` qua `C03-P03` bị tắt/cắt bỏ ở `SL06–SL07` theo `GM5-02`, `100%` gửi ngoài `M04` đi qua `C19-P02`, giữ nguyên `100%` đối xứng sự kiện `M03.MessageDeliveryOrReadRecorded <-> M04` và `M04.JourneyStepExecutedOrHeld <-> M03`), **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) `2-Way Synced Wave 5` — chỉ đọc `C03-P05` & ghi nháp cá nhân qua `C03-P06 UpsertAiApprovedConversationDraft` sau xác thực `C06-P04` vào `M03.Conversation_Drafts`, CẤM TUYỆT ĐỐI gọi `C03-P03` / `M19`)**, `M11` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `M12` ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) `2-Way Synced Wave 4`), `M13`, `M14`, `M16`, `M19`, `M20`, `M23`, `M24`, `M07`, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) `2-Way Synced Wave 5`)**. Tham chiếu: [C01](M01-IDENTITY-PROFILE-EVENTS.md), [C02](M02-DEAL-WON-HANDOFF.md), [C04](M04-JOURNEY-ARBITRATION-EVENTS.md), [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md), [C11](M11-TICKET-SLA-EVENTS.md), [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md), [C14](M14-PRINCIPAL-ACCESS-DECISION.md), [C16](M16-TASK-CORE-COMMANDS.md), [C18](M18-METRIC-FACTS-EXPORT.md), [C19](M19-DURABLE-INGEST-OUTBOX.md), [C20](M20-SUPPRESSION-PRIVACY-GATE.md), [C23](M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](M24-PRODUCTIVITY-CACHE-QUEUE.md) |
| **5. Tiền điều kiện (Preconditions)** | Mọi lệnh đồng bộ chạy qua `C14.BindDbTransactionContext` (6-GUC) + `C14.EvaluateAccessDecision` + `C14.CompileScopeFilter` (`ADR-001/002`); `C03-P01` chấp nhận hội thoại đang chờ phân loại ở cả `PENDING_TRIAGE` lẫn `REOPEN_REVIEW_PENDING` (`Conversations.triage_state IN ('PENDING_TRIAGE', 'REOPEN_REVIEW_PENDING')` — tương ứng trạng thái chờ triage `Conversations.status IN ('PENDING_TRIAGE', 'REOPEN_REVIEW_PENDING')` trên giao diện liên miền `GM-01`); gửi tin outbound `EXTERNAL_CUSTOMER` bắt buộc khớp nguyên tử `(expected_conversation_version, expected_assignment_version, expected_episode_no)` + `send_authority_mode` (`ASSIGNEE_MATCH \| LINKED_SUBJECT_OWNER \| SUPERVISOR_OVERRIDE`), vượt `C20.EvaluateOutboundCompliance` và ủy thác `C19.EnqueueOutboundIntent` (kèm `domain_send_guard` có `send_authority_mode`); riêng `visibility = INTERNAL_NOTE` cho phép `Lead/Deal Owner` ghi chú phối hợp với CS không bị chặn `409` (`GM-04`); đồng bộ Vendor Inbox ngoài tắt mặc định (`GAP-M03-04`, `CRM_NATIVE_SSOT`) |
| **6. Đầu vào (Input)** | 6 cổng đồng bộ (`C03-P01..P06`): `TriageConversationSubject`, `LinkOrUnlinkBusinessSubject`, `SendScopedMessageFromDomain`, `ListOpenConversationsForPrincipal / TransferConversationOwnership`, `QueryAuthorizedConversationContext`, `UpsertAiApprovedConversationDraft`; mọi Command bắt buộc kèm `tenant_id`, `workspace_id`, `actor_principal_id` (hoặc `reviewer_principal_id` trên `C03-P06`), **`client_request_id` (`uuid`, `idempotency_key` chuẩn hóa theo `F06` / `GM-02`; kèm `request_hash` trên `C03-P06`)**, `correlation_id`, và `expected_conversation_version` / `expected_conversation_row_version` (cho `C03-P01..P03`, `C03-P06`) |
| **7. Đầu ra (Output)** | Kết quả Command/Query chuẩn hóa theo `Compact Field-Map Schema` (kèm `episode_no`, `conversation_version`, `assignment_version`, `active_sla_episodes[]`, `source_mode`, `processing_mode`) và 6 Domain Events (`M03.MessageReceived`, `M03.ConversationTriaged`, `M03.ConversationAssigned`, `M03.MessageDeliveryOrReadRecorded`, `M03.ResponseTargetCompleted`, `M03.ResponseTargetBreached`) phát qua `C23.PublishInternalOutboxEvent` (`M23-F12` `Lane 2`) theo `M03EventEnvelope` |
| **8. Giao dịch, Đồng thời & Idempotency (Transaction / Concurrency)** | Mỗi Command thực thi nguyên tử trong 1 DB transaction + `Lane 2` Outbox; sử dụng `client_request_id` (`uuid`) chống lặp, `CAS` (`expected_conversation_version` / `expected_assignment_version` / `expected_episode_no`) tách rành mạch `200 OK` vs `409 Conflict` (`INV-28`), khóa duy nhất `Message_Subject_Links` cho `RESPONSE_TO` theo `(tenant_id, workspace_id, message_id, sla_episode_id)` (`F07`), thứ tự bất biến `Message_Revisions` không lùi nội dung khi out-of-order, và gọi đồng giao dịch `C19.CancelStaleDomainOutboundIntents` (`http_attempted_at IS NULL`) khi đổi phân công/episode/subject link (`Q01`) |
| **9. Lỗi chuẩn hóa (Errors)** | `400 INVALID_ARGUMENT`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` (sai phiên hoặc phát hiện rollback DR `expected_permission_version > db_version` theo `ADR-003` / `C14`), `403 PORTAL_OR_ROLE_DENIED / AUTH_PERMISSION_VERSION_STALE_DOWNLOAD / CALLER_NOT_ALLOWED_M06_ONLY` (`UC22`, `SEC03`, `GM5-04`), `404 NOT_FOUND_OUT_OF_SCOPE` (`OM-G04` ẩn tồn tại), `409 AUTH_PERMISSION_VERSION_STALE` (lệch `expected_permission_version < db_version` ở `GUARDED_EXECUTION` theo `C14` / `F09`), `409 CONVERSATION_VERSION_CONFLICT / VERSION_OR_CAPACITY_CONFLICT / STALE_ASSIGNMENT_OR_EPISODE_VERSION / AI_DRAFT_TOCTOU_OR_VERSION_CONFLICT / IDEMPOTENCY_PAYLOAD_CONFLICT` (`INV-28`, `Q01`, `GM5-04`), `422 INVALID_INTERNAL_NOTE_LINK / PRIVACY_OR_SUPPRESSION_BLOCKED / ASSET_NOT_CLEAN / ASSET_QUARANTINED_OR_INFECTED / TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED / AI_DRAFT_TOKEN_INVALID_OR_EXPIRED / M04_JOURNEY_C03_ROUTE_DISABLED_USE_C19_P02`, `428 VENDOR_SYNC_DISABLED` |
| **10. Kiểm toán & Bảo mật (Audit/privacy)** | Áp dụng `A2` Strict Scoped Access: mask Phone/Email ở `Unassigned Queue` trước `Claim`, ẩn `EMAIL_BCC` (`OM-G05`), chặn `PORTAL_CLIENT` khỏi `AGENCY` (`UC22`), tải đính kèm qua `C20.EvaluateAssetDownloadPrivacyGate` + `C23.DownloadGatewayStep3` (`SEC03`, `OM-G09`), log `Nhóm C` & Outbox `Redact-Before-Insert`; worker `privacy_erasure_system_role` trên `Lane 3` bắt buộc khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn (nghiêm cấm dùng khóa `privacy_redacted_at IS NULL`), nối `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc & tính lại `redacted_content_sha256`, đồng thời ghi `pending_erasure_ledger_ids[]` khi vướng `active_legal_hold_ids[]` để quét xóa bù ngay khi gỡ hold (`GM-05`, `INV-27`) |
| **11. Tương thích (Compatibility)** | Chỉ mở rộng additive non-breaking trong toàn nhánh `v1.x`; Consumer phải bỏ qua unknown fields; bộ tham số Safe Default Pilot (`GM-09A`: `FRT = 15p`, `reopen_window_hours = 24h/72h`, dừng SLA ở `ACCEPTED/SENT`) nạp qua `M23.Policy_Versions` và giữ `Fail-Closed` cho các điểm chưa kích hoạt (`GAP-M03-01..05`); hạng mục `M11` ([C11](M11-TICKET-SLA-EVENTS.md)) và `M12` ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)) đã đồng bộ 2 chiều (`Wave 4`) |
| **12. Kiểm thử (Tests)** | `C03-T01A/B`, `C03-T02`, `C03-T03A/B`, `C03-T04A/B`, `C03-T05`, `C03-T06`, `C03-T07`, `C03-T08`, `C03-T09` định nghĩa tại `§4` và đối chiếu `§6.2` của [M03 Spec](../modules/M03-OMNICHANNEL-INBOX.md) — toàn bộ ở trạng thái `Not Run` (`N/A Docs-Only`) |

> **Phạm vi đóng băng & Chuẩn hóa Kênh P0 (`Surface Freeze & GM-02`):**
> - Hợp đồng `C03` khóa bề mặt phục vụ `M03` và khép kín giao diện hai chiều với `M02` (`C02`) cùng điểm nối `M13` (`M13_APPOINTMENT` / `APPOINTMENT`) và `M16` (`M16_PROJECT_DELIVERY`) tại Wave 2 (`DEC-20261118-WAVE1-2-GRILL-ME`).
> - Tập kênh hai chiều active P0 của `M03/C03` gồm đúng **`5` kênh chuẩn Master `2.7 / 3.3`**: `ZALO | FACEBOOK | TELEGRAM | EMAIL | VOICE_CALL` (`WEB_FORM` 1 chiều đi thẳng đường ingest form `M19 -> M02`; tính năng Website Livechat Widget được hoãn sang lát cắt `SL07` theo `GM-02`).
> - Ngữ nghĩa trường **`waiting_party`** thống nhất xuyên suốt `M03` và `C03` là ***"Bên phải hành động kế tiếp"*** (`AGENT` = nhân viên CRM phải phản hồi khách; `CUSTOMER` = CRM đã phản hồi, đang chờ khách trả lời; `INTERNAL` = chờ bộ phận nội bộ xử lý; `NONE` = đã đóng không còn nghĩa vụ chờ).
> - Điểm tiêu thụ thuộc `M11` (Ticket/Complaint, Wave 4) đã đồng bộ 2 chiều với [C11](M11-TICKET-SLA-EVENTS.md) qua `CR-20261122-M11-TICKET-SLA-ALIGNMENT`, và điểm tiêu thụ thuộc `M12` (VoC/Recovery/CAPA, Wave 4) đã đồng bộ 2 chiều với [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`. Đồng bộ hai chiều với Inbox vendor ngoài (`GAP-M03-04`) mặc định tắt (`EXTERNAL_SYNC = DISABLED`, `CRM_NATIVE_SSOT = ON`).

---

## 2. Giao diện đồng bộ (Commands & Queries)

| Mã Port | Tên Port | Loại | Caller hợp lệ | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `C03-P01` | `TriageConversationSubject` | Command | `M03 UI`, `M02`, `M11` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `M16`, `M13` | `Frozen v1.0` |
| `C03-P02` | `LinkOrUnlinkBusinessSubject` | Command | `M03 UI`, `M02`, `M07`, `M11` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `M12` ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) `2-Way Synced Wave 4`), `M16`, `M13` | `Frozen v1.0` |
| `C03-P03` | `SendScopedMessageFromDomain` | Command | `M02`, `M04` ([C04](M04-JOURNEY-ARBITRATION-EVENTS.md) — **nhánh `M04_JOURNEY` qua `C03-P03` bị tắt/cắt bỏ ở `SL06–SL07` theo `GM5-02`**, `100%` gửi ngoài `M04` đi qua `C19-P02`; **GIỮ NGUYÊN `100%` đối xứng sự kiện `M03.MessageDeliveryOrReadRecorded <-> M04` và `M04.JourneyStepExecutedOrHeld <-> M03`**), `M07`, `M11` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `M12` ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) `2-Way Synced Wave 4`), `M16`, `M13` | `Frozen v1.0` |
| `C03-P04` | `ListOpenConversationsForPrincipal` / `TransferConversationOwnership` | Query + 2-Phase Command | `M14` (`C14.InitiateOffboardingOrTransfer` / `M14.UserOffboardingLocked` bucket `CONVERSATION`), `M03 UI` (Team Lead) | `Frozen v1.0` |
| `C03-P05` | `QueryAuthorizedConversationContext` | Query | `M02`, `M06`, `M07`, `M11` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `M12` ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) `2-Way Synced Wave 4`), `M16`, `M13`, `M18` ([C18](M18-METRIC-FACTS-EXPORT.md) `2-Way Synced Wave 5`), `M24` (`M24-F06`) | `Frozen v1.0` |
| `C03-P06` | `UpsertAiApprovedConversationDraft` | Command | **`M06 SERVICE_PRINCIPAL` only** ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — `[PROPOSED]` `GM5-04`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`, xác thực `C06-P04`, ghi `M03.Conversation_Drafts` cá nhân, **CẤM gọi `C03-P03`/`M19`**) | `Frozen v1.0 (Additive)` |

### 2.1 `TriageConversationSubject`

- **Mục đích (`[MASTER]` `FR39/5.17 L2852` + `[PROPOSED]`, `WAVE2-M03-CLARIFY-A3`, `DEC-20261118-WAVE1-2-GRILL-ME` `GM-01/GM-03`):** Phân loại hội thoại đang chờ rà soát ở trạng thái **`PENDING_TRIAGE` hoặc `REOPEN_REVIEW_PENDING`** (mở tiền điều kiện chấp nhận `Conversations.triage_state IN ('PENDING_TRIAGE', 'REOPEN_REVIEW_PENDING')` — tương đương trạng thái chờ phân loại `Conversations.status IN ('PENDING_TRIAGE', 'REOPEN_REVIEW_PENDING')` cho đợt mới `episode_no >= 1` hoặc tin sau `T_cutover` `CUTOVER_INFLIGHT`) thành luồng nghiệp vụ đích (`INQUIRY -> M02_LEAD_DEAL`, `COMPLAINT -> M11_TICKET` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `SUPPORT_OR_ORDER / PROJECT -> M16_PROJECT_DELIVERY`, `APPOINTMENT -> M13_APPOINTMENT`, `GENERAL_CARE -> M03_INTERNAL_ONLY`, hoặc `NOISE_SPAM`); tạo hoặc liên kết `Business_Subjects` theo `8` cột FK typed (`lead_id`, `deal_id`, `quote_id`, `ticket_id`, `conversation_id`, `project_id`, `deliverable_id`, `appointment_id`), truyền kèm **`episode_no`** sang `M03.ConversationTriaged` -> `C02.IntakeLeadFromChannel` để khách cũ nhắn lại ở `episode_no = 2+` tạo được `Lead` mới hợp lệ có lineage (`CMO-U01`) không đụng khóa `UNIQUE` của đợt cũ, và bảo toàn nguyên vẹn mốc `origin_occurred_at` của `SLA_Episodes` (`M03-F02`, `Master L2852`).
- **Ủy quyền & Cô lập (`C14`, `F09`):** Bắt buộc gọi `C14.BindDbTransactionContext` (6-GUC) + `C14.EvaluateAccessDecision` (`resource_type = CONVERSATION`, `action = UPDATE`, `execution_mode = GUARDED_EXECUTION`) + `C14.CompileScopeFilter`; phát hiện rollback `expected_permission_version > db_version` trả `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, lệch version `< db_version` ở `GUARDED_EXECUTION` trả `409 AUTH_PERMISSION_VERSION_STALE`; ngoài phạm vi trả `404` (`OM-G04`).
- **Đồng thời & Idempotency (`INV-28`, `F06`):** Yêu cầu `client_request_id` (`uuid`) + `expected_conversation_version` + `episode_no`. Hai request đồng thời trên cùng phiên bản: 1 thắng `200 OK`, request còn lại nhận `409 CONVERSATION_VERSION_CONFLICT`.
- **Safe Default Pilot & Bảo lưu Fail-Closed (`GM-09A`, `GAP-M03-02`):** Với Workspace đã bật cấu hình Safe Default Pilot (`[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`) trên `M23.Policy_Versions` và `M23.System_Calendars = ACTIVE`, hệ thống áp ngưỡng `FRT` Inbox giờ hành chính `= 15 phút`; nếu policy chưa `ACTIVE` (`DRAFT`), `M03` giữ `sla_policy_status = PENDING_POLICY` và `due_at = null` mà vẫn bảo toàn `origin_occurred_at`.

**Request Schema (Compact Field-Map):**
```json
{
  "tenant_id": "string (UUID, required)",
  "workspace_id": "string (UUID, required)",
  "conversation_id": "string (UUID, required)",
  "episode_no": "integer >= 1 (required)",
  "triage_outcome": "enum(INQUIRY|COMPLAINT|SUPPORT_OR_ORDER|GENERAL_CARE|NOISE_SPAM, required)",
  "target_domain": "enum(M02_LEAD_DEAL|M11_TICKET|M16_PROJECT_DELIVERY|M13_APPOINTMENT|M03_INTERNAL_ONLY, required)",
  "existing_subject_type": "enum(LEAD|DEAL|QUOTE|TICKET|CONVERSATION|SUPPORT_THREAD|PROJECT|DELIVERABLE|APPOINTMENT, nullable)",
  "existing_subject_id": "string (UUID targeting corresponding FK column on Business_Subjects, nullable)",
  "demand_summary": "string (max 2000 chars non-raw-credential summary for downstream intake, nullable)",
  "subject_label_code": "string (non-PII reference label max 80 chars, nullable)",
  "link_message_ids": "array<string(UUID)> (min 1 when binding request source message, optional)",
  "expected_conversation_version": "integer >= 1 (required)",
  "expected_permission_version": "integer >= 1 (required for GUARDED_EXECUTION)",
  "actor_principal_id": "string (UUID, required)",
  "client_request_id": "uuid (required)",
  "correlation_id": "string (UUID, required)"
}
```

**Response Schema (Compact Field-Map):**
```json
{
  "conversation_id": "string (UUID, required)",
  "episode_no": "integer >= 1 (required)",
  "triage_state": "enum(CLASSIFIED|NOISE_SPAM, required)",
  "business_subject_id": "string (UUID, nullable when NOISE_SPAM)",
  "subject_type": "enum(LEAD|DEAL|QUOTE|TICKET|CONVERSATION|SUPPORT_THREAD|PROJECT|DELIVERABLE|APPOINTMENT|TRIAGE_PLACEHOLDER, nullable)",
  "target_entity_id": "string (UUID corresponding to non-null typed FK column on Business_Subjects, nullable)",
  "sla_episode_id": "string (UUID, nullable)",
  "clock_type": "enum(INTAKE_TRIAGE|ATTEMPT|FRT|NRT|PROMISED_UPDATE|RESOLUTION, nullable)",
  "origin_occurred_at": "string (ISO-8601 UTC preserved immutable, nullable)",
  "sla_policy_status": "enum(ACTIVE|PENDING_POLICY, required)",
  "due_at": "string (ISO-8601 UTC or null if PENDING_POLICY, nullable)",
  "conversation_version": "integer >= 2 (required)",
  "idempotent_replay": "boolean (required)"
}
```

**Ví dụ (Example — Request):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "episode_no": 1,
  "triage_outcome": "INQUIRY",
  "target_domain": "M02_LEAD_DEAL",
  "existing_subject_type": null,
  "existing_subject_id": null,
  "demand_summary": "Khach hoi bao gia goi dich vu quang cao Q4",
  "subject_label_code": "INQUIRY_PRICING_G1",
  "link_message_ids": [
    "44444444-4444-4444-8444-444444444444"
  ],
  "expected_conversation_version": 1,
  "expected_permission_version": 4,
  "actor_principal_id": "55555555-5555-4555-8555-555555555555",
  "client_request_id": "a1000001-0000-4000-8000-000000000001",
  "correlation_id": "66666666-6666-4666-8666-666666666666"
}
```

**Ví dụ (Example — Response):**
```json
{
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "episode_no": 1,
  "triage_state": "CLASSIFIED",
  "business_subject_id": "77777777-7777-4777-8777-777777777777",
  "subject_type": "TRIAGE_PLACEHOLDER",
  "target_entity_id": "33333333-3333-4333-8333-333333333333",
  "sla_episode_id": "88888888-8888-4888-8888-888888888888",
  "clock_type": "FRT",
  "origin_occurred_at": "2026-11-17T06:50:12Z",
  "sla_policy_status": "ACTIVE",
  "due_at": "2026-11-17T07:05:12Z",
  "conversation_version": 2,
  "idempotent_replay": false
}
```

### 2.2 `LinkOrUnlinkBusinessSubject`

- **Mục đích (`[MASTER]` `FR39`, `L2869`, `L2870`, `L2889` + `[PROPOSED]`, `DEC-20261118-WAVE1-2-GRILL-ME` `GM-02/GM-03`):** Gắn, đổi chủ đề chính (`is_primary`) hoặc gỡ `Conversation_Subject_Links` / `Message_Subject_Links` đối với `Business_Subjects` (`LEAD | DEAL | QUOTE | TICKET | RECOVERY_CASE | CONVERSATION | SUPPORT_THREAD | PROJECT | DELIVERABLE | APPOINTMENT` qua `9` cột FK typed gồm `recovery_case_id`), kèm `purpose`, `evidence_ref`, `effective_from`/`effective_to`, và thông tin tập đích (`waiting_episode_key` / `sla_episode_id` / `clock_type`) khi `link_role = RESPONSE_TO`.
- **Quy tắc bất biến (`Master L2889`, `INV-27`, `INV-28`, `F06`, `F07`, `Q06`):**
  - Bắt buộc kiểm CAS **`expected_conversation_version`** trên `Conversations` (lệch trả `409 CONVERSATION_VERSION_CONFLICT`, thắng tăng `conversation_version` và trả kèm trong Response — `F07`); `client_request_id` kiểu `uuid` (`F06`).
  - Khóa duy nhất của `Message_Subject_Links` đối với `link_role = 'RESPONSE_TO'` là **`(tenant_id, workspace_id, message_id, sla_episode_id)`** (`sla_episode_id IS NOT NULL`), cho phép `1` tin trả lời đóng đồng thời nhiều đồng hồ (`FRT` + `PROMISED_UPDATE`) của cùng một `Business_Subjects` (`F07`).
  - Cấm gắn `Messages.visibility = INTERNAL_NOTE` làm `link_role = RESPONSE_TO` (chỉ được phép `CONTEXT` -> từ chối `422 INVALID_INTERNAL_NOTE_LINK`).
  - Caller phải qua `C14.EvaluateAccessDecision` (`GUARDED_EXECUTION`; `401` nếu rollback, `409 AUTH_PERMISSION_VERSION_STALE` nếu stale version) trên cả `CONVERSATION` lẫn đích `Business_Subject`; ngoài scope trả `404`.
  - Khi `UNLINK_CONVERSATION` / `UNLINK_MESSAGES`, gọi đồng giao dịch `C19.CancelStaleDomainOutboundIntents` hủy các intent chưa mở socket nhắm tới subject vừa gỡ (`Q01`) và phát sự kiện cập nhật trên `Lane 2` (`M03.ConversationTriaged` với `link_action = UNLINKED`) để làm mới tức thì projection `M24-F06` (`Q06`). Khi liên kết `target_entity_id` thật (`LEAD`/`TICKET`/`RECOVERY_CASE`/`APPOINTMENT`) thay cho `TRIAGE_PLACEHOLDER`, giữ nguyên `SLA_Episodes.origin_occurred_at` ban đầu.

**Request Schema (Compact Field-Map):**
```json
{
  "tenant_id": "string (UUID, required)",
  "workspace_id": "string (UUID, required)",
  "action": "enum(LINK_CONVERSATION|UNLINK_CONVERSATION|LINK_MESSAGES|UNLINK_MESSAGES|PROMOTE_PRIMARY, required)",
  "conversation_id": "string (UUID, required)",
  "expected_conversation_version": "integer >= 1 (required)",
  "subject_type": "enum(LEAD|DEAL|QUOTE|TICKET|RECOVERY_CASE|CONVERSATION|SUPPORT_THREAD|PROJECT|DELIVERABLE|APPOINTMENT, required)",
  "target_entity_id": "string (UUID mapping to corresponding FK column on Business_Subjects, required)",
  "purpose": "string (max 40 chars link purpose code, required)",
  "evidence_ref": "string (reference ID/note max 128 chars, nullable)",
  "set_as_primary": "boolean (required)",
  "message_bindings": "array<object{message_id:UUID,link_role:enum(REQUEST_SOURCE|RESPONSE_TO|CONTEXT),waiting_episode_key:string|null,sla_episode_id:UUID|null,clock_type:string|null}> (required for LINK_MESSAGES)",
  "reason_code": "enum(TRIAGE_MATERIALIZED|MULTI_TOPIC_SPLIT|MISCLASSIFIED_UNLINK|POST_MERGE_REVIEW, required)",
  "expected_permission_version": "integer >= 1 (required for GUARDED_EXECUTION)",
  "actor_principal_id": "string (UUID, required)",
  "client_request_id": "uuid (required)",
  "correlation_id": "string (UUID, required)"
}
```

**Response Schema (Compact Field-Map):**
```json
{
  "business_subject_id": "string (UUID, required)",
  "conversation_id": "string (UUID, required)",
  "conversation_version": "integer >= 1",
  "link_status": "enum(LINKED|UNLINKED|PRIMARY_UPDATED, required)",
  "primary_subject_id": "string (UUID, nullable)",
  "bound_message_count": "integer (>= 0, required)",
  "rejected_message_ids": "array<string(UUID)> (INTERNAL_NOTE violated RESPONSE_TO or out-of-scope, required)",
  "idempotent_replay": "boolean (required)"
}
```

**Ví dụ (Example — Request):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "action": "LINK_CONVERSATION",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "expected_conversation_version": 2,
  "subject_type": "LEAD",
  "target_entity_id": "99999999-9999-4999-8999-999999999999",
  "purpose": "INQUIRY_HANDOFF",
  "evidence_ref": "triage:33333333",
  "set_as_primary": true,
  "message_bindings": [],
  "reason_code": "TRIAGE_MATERIALIZED",
  "expected_permission_version": 4,
  "actor_principal_id": "55555555-5555-4555-8555-555555555555",
  "client_request_id": "a1000002-0000-4000-8000-000000000002",
  "correlation_id": "66666666-6666-4666-8666-666666666666"
}
```

**Ví dụ (Example — Response):**
```json
{
  "business_subject_id": "77777777-7777-4777-8777-777777777777",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "conversation_version": 3,
  "link_status": "LINKED",
  "primary_subject_id": "77777777-7777-4777-8777-777777777777",
  "bound_message_count": 1,
  "rejected_message_ids": [],
  "idempotent_replay": false
}
```

### 2.3 `SendScopedMessageFromDomain`

- **Mục đích (`[MASTER]` `FR34`, `5.17 L2850`, `L1519`, `L1545` + `[PROPOSED]`, `CR-20261118-M03-THREAD-REVISION-SEND-GUARD`, `DEC-20261118-WAVE1-2-GRILL-ME` `GM-01/GM-02/GM-03/GM-04`, `DEC-20261205-WAVE5-GRILL-ME` `GM5-02`):** Cho phép domain nghiệp vụ (`M02`, `M07`, `M11` `C11` `2-Way Synced Wave 4`, `M12` `C12` `2-Way Synced Wave 4` `M12_RECOVERY`, `M16` `M16_PROJECT_DELIVERY`, `M13` `M13_APPOINTMENT`; **lưu ý `GM5-02`: nhánh gửi `M04_JOURNEY` của `M04` [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) qua `C03-P03` bị tắt/cắt bỏ ở `SL06–SL07`, trả `422 M04_JOURNEY_C03_ROUTE_DISABLED_USE_C19_P02` — `100%` gửi ngoài của `M04` đi qua `C19-P02`, trong khi GIỮ NGUYÊN `100%` đối xứng sự kiện `M03.MessageDeliveryOrReadRecorded <-> M04` và `M04.JourneyStepExecutedOrHeld <-> M03`**) gửi phản hồi hoặc tin nhắn chủ động qua đúng `5` kênh hai chiều P0 trong `Inboxes` (`ZALO | FACEBOOK | TELEGRAM | EMAIL | VOICE_CALL`), khóa nguyên tử phiên bản phân công & episode hiện hành (`Q01`), mở quyền gửi liên miền **`LINKED_SUBJECT_OWNER`** cho Sales/Owner hồ sơ đang mở mà không bắt CS nhả `Conversations.assignee_id` (`GM-01`), và hỗ trợ danh sách đa mục tiêu **`response_targets[]`** (`Master L2850`, `F07`) để một phản hồi thực chất hoàn thành chính xác các `SLA_Episodes` được phép (hoặc ghi nhận nỗ lực liên hệ khắc phục `M12` tới ngưỡng `>= 3` lần mà tuân thủ chặn `allow_callback = false` `CX-U15` qua `C20`) mà không dừng nhầm nghĩa vụ khác (`M03-AC02`).
- **Quy tắc An toàn & Chuỗi Gọi Bắt buộc (`INV-26`, `INV-27`, `INV-28`, `C14`, `C19`, `C20`, `C23`, `Q01`, `GM-01`, `GM-04`, `F09`):**
  1. Kiểm quyền tại `C14.EvaluateAccessDecision` (`expected_permission_version`, `execution_mode = GUARDED_EXECUTION`; trả `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` khi phát hiện rollback `> db_version`, trả `409 AUTH_PERMISSION_VERSION_STALE` khi `< db_version`); quyền gửi/xem `EMAIL_BCC` được xác định **hoàn toàn ở phía server** dựa trên mailbox ACL của `Inboxes` và `C14`, không nhận cờ tin cậy từ caller.
  2. **Khóa Phiên bản Phân công, Episode & Ba chế độ `send_authority_mode` dưới cùng khóa Aggregate (`Q01`, `GM-01`, `CX-U09`):**
     - Khi `visibility = EXTERNAL_CUSTOMER`, dưới khóa dòng theo thứ tự xác định (`Conversations` $\rightarrow$ `Conversation_Assignments`), xác minh `Conversations.row_version == expected_conversation_version`, `Conversations.current_episode_no == expected_episode_no`, `Conversations.status != 'CLOSED'`, và kiểm tra `send_authority_mode`:
       - **`ASSIGNEE_MATCH`:** Bắt buộc có `Conversation_Assignments` đang hiệu lực (`released_at IS NULL`) khớp `assignee_id == actor_principal_id` và `assignment_version == expected_assignment_version`.
       - **`LINKED_SUBJECT_OWNER` (`GM-01`):** Cho phép `actor_principal_id` đang là `owner_id` hợp lệ của `Lead`, `Deal`, `Quote`, `Ticket` hoặc `Recovery_Case` đang mở (hoặc `Appointment` / `Project` active) gắn trong `Business_Subjects (lifecycle_status = 'ACTIVE')` qua `Conversation_Subject_Links` đang hiệu lực (`link_status = 'ACTIVE'`, `effective_to IS NULL`) gửi phản hồi hợp lệ mà không buộc CS phải nhả `Conversations.assignee_id`; vẫn bắt buộc khớp chặt CAS `(expected_conversation_version, expected_assignment_version, expected_episode_no)` (chấp nhận `expected_assignment_version = 0` khi hội thoại chưa có `assignee_id`, hoặc khớp `assignment_version` hiện hành khi có `assignee_id`).
       - **`SUPERVISOR_OVERRIDE`:** Bắt buộc caller có quyền cấp trên/override tại `C14`, `override_reason` khác rỗng, vẫn khớp `(expected_conversation_version, expected_assignment_version, expected_episode_no)` để chứng minh đã preview recipient/targets mới nhất, và ghi dấu vết `SUPERVISOR_SEND_OVERRIDE` vào `Conversation_Lifecycle_Events` (`Nhóm C`).
     - Nếu hội thoại chỉ có `<= 1` nghĩa vụ SLA mở thuộc phạm vi quyền của người gửi và `response_targets[]` để trống trên Composer nội bộ, hệ thống hỗ trợ tự điền ngầm target duy nhất đó; trên port liên miền hoặc khi có `>= 2` nghĩa vụ mở cạnh tranh, bắt buộc chỉ định rõ `response_targets[]` (`GM-04`), kiểm quyền `C14` trên từng `Business_Subjects`, xác nhận `Conversation_Subject_Links` còn hiệu lực (`effective_to IS NULL`) và `SLA_Episodes` thuộc đúng `expected_episode_no`. Bất kỳ sai lệch version nào đều trả ngay **`409 STALE_ASSIGNMENT_OR_EPISODE_VERSION`** trước khi ghi `Messages`/`Outbound_Intents` và bảo toàn nguyên vẹn `Conversation_Drafts`.
  3. **Chặn trộn tên giả `"Provisional #..."` & Kiểm tệp sạch (`GM-04`, `OM-G06`, `SEC03`):** Nếu `visibility = EXTERNAL_CUSTOMER` dùng mẫu/biến trộn mà tên khách hàng đang là chuỗi sinh tạm `"Provisional #..."` (chưa có tên thật) và thiếu fallback xưng hô an toàn, từ chối `422 TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED` và giữ nguyên nháp (`OM-G06`). Mọi `attachment_asset_ids` phải đạt `M23.Asset_Versions.scan_status = CLEAN` qua `C20.EvaluateAssetDownloadPrivacyGate`; tệp chưa sạch bị từ chối với **`422 ASSET_NOT_CLEAN` (`ASSET_QUARANTINED_OR_INFECTED`)**.
  4. Kiểm tra Suppression & Consent kênh qua **`C20.EvaluateOutboundCompliance`** (`ENQUEUE_PREVIEW` / `DISPATCH_AUTHORITATIVE`, truyền `endpoint_hashes_by_version[]`); nếu bị chặn (gồm `OUTBOUND_SUPPRESSED_REFUSED_CALLBACK` theo `CX-U15`), từ chối `422 PRIVACY_OR_SUPPRESSION_BLOCKED`.
  5. Ghi `Messages` (`Nhóm A`, `episode_no = expected_episode_no`, `source_mode = LIVE`, `processing_mode = REALTIME_SLA`, `client_request_id` `uuid` duy nhất chống lặp, `content_sha256`) + bản gốc trong `Message_Revisions` (`revision_no = 1`, `provider_event_id = NULL`, `internal_revision_key` duy nhất), gắn `Message_Subject_Links` theo khóa `(tenant_id, workspace_id, message_id, sla_episode_id)` cho `response_targets[]` (`F07`), chuyển `Conversations.waiting_party = 'CUSTOMER'` (*bên phải hành động kế tiếp là khách hàng*), và gọi đồng giao dịch **`C19.EnqueueOutboundIntent`** (`message_category = SERVICE_REPLY | TRANSACTIONAL_TICKET_OR_APPOINTMENT`, truyền kèm **`domain_send_guard`** gồm `{conversation_id, expected_assignment_version, expected_episode_no, send_authority_mode, target_subject_ids[]}`) — `M03` tuyệt đối không gọi HTTP vendor trực tiếp (`INV-26`). Nếu sau đó hội thoại đổi phân công/episode/subject link trước khi worker `M19` mở socket (`http_attempted_at IS NULL`), `C19.CancelStaleDomainOutboundIntents` tự động chặn phát (`CANCELLED_STALE_ASSIGNMENT_OR_EPISODE` $\rightarrow$ `Messages.delivery_status = CANCELLED_BEFORE_SEND`).
  6. **Ghi chú nội bộ phối hợp liên phòng ban (`visibility = INTERNAL_NOTE`, `GM-04`, `FR36`):** Cho phép `Lead/Deal Owner` (hoặc owner hợp lệ của subject liên kết đang mở) ghi `INTERNAL_NOTE` trao đổi với CS mà **không bị chặn `409`** bởi khác biệt `Conversations.assignee_id`; lưu `LOCAL_ONLY_NOTE` (`provider_event_id = NULL` trên `Message_Revisions`), cấm đẩy sang `M19` và không đóng bất kỳ `SLA_Episodes` nào.

**Request Schema (Compact Field-Map):**
```json
{
  "tenant_id": "string (UUID, required)",
  "workspace_id": "string (UUID, required)",
  "conversation_id": "string (UUID, required)",
  "inbox_id": "string (UUID, required)",
  "caller_module": "enum(M02_SALES|M04_JOURNEY|M07_QUOTING|M11_SUPPORT|M12_RECOVERY|M16_PROJECT_DELIVERY|M13_APPOINTMENT, nullable — null when invoked directly from M03 Inbox UI; M04_JOURNEY disabled/cut in SL06-SL07 per GM5-02, 100% M04 outbound uses C19-P02)",
  "channel": "enum(ZALO|FACEBOOK|TELEGRAM|EMAIL|VOICE_CALL, required)",
  "visibility": "enum(EXTERNAL_CUSTOMER|INTERNAL_NOTE, required)",
  "message_category": "enum(TRANSACTIONAL_TICKET_OR_APPOINTMENT|SERVICE_REPLY|SYSTEM_SYNC, required)",
  "response_targets": "array<object{business_subject_id:UUID,subject_type:enum(LEAD|DEAL|QUOTE|TICKET|RECOVERY_CASE|CONVERSATION|SUPPORT_THREAD|PROJECT|DELIVERABLE|APPOINTMENT|TRIAGE_PLACEHOLDER),waiting_episode_key:string|null,sla_episode_id:UUID|null,clock_type:enum(INTAKE_TRIAGE|ATTEMPT|FRT|NRT|PROMISED_UPDATE|RESOLUTION)}> (required non-empty when >= 2 open obligations; auto-filled when <= 1 open target per GM-04)",
  "content_type": "enum(TEXT|HTML_SANITIZED|TEMPLATE_REF, required)",
  "body_content": "string (max 32768 chars, required)",
  "template_code": "string (nullable when TEXT/HTML_SANITIZED)",
  "attachment_asset_ids": "array<string(UUID)> (M23 clean asset_version IDs, optional)",
  "is_substantial_reply": "boolean (verified server-side against GAP-M03-02 policy, required)",
  "expected_conversation_version": "integer >= 1 (required for Q01 aggregate lock)",
  "expected_assignment_version": "integer >= 0 (required — 0 only when unassigned with LINKED_SUBJECT_OWNER or SUPERVISOR_OVERRIDE)",
  "expected_episode_no": "integer >= 1 (required for Q01/Q02 episode lock)",
  "send_authority_mode": "enum(ASSIGNEE_MATCH|LINKED_SUBJECT_OWNER|SUPERVISOR_OVERRIDE, required)",
  "override_reason": "string (max 500 chars, required non-empty when SUPERVISOR_OVERRIDE, nullable otherwise)",
  "expected_permission_version": "integer >= 1 (required for GUARDED_EXECUTION)",
  "actor_principal_id": "string (UUID, required)",
  "client_request_id": "uuid (required)",
  "correlation_id": "string (UUID, required)"
}
```

**Response Schema (Compact Field-Map):**
```json
{
  "message_id": "string (UUID, required)",
  "conversation_id": "string (UUID, required)",
  "episode_no": "integer >= 1 (required)",
  "delivery_status": "enum(QUEUED|LOCAL_ONLY_NOTE|BLOCKED_BY_POLICY|REJECTED_ASSET_NOT_CLEAN|CANCELLED_BEFORE_SEND, required)",
  "m19_outbound_intent_id": "string (UUID, nullable when INTERNAL_NOTE)",
  "content_sha256": "string (64 hex chars immutable digest, required)",
  "outbound_pending_delivery": "boolean (required)",
  "sla_effect": "enum(NONE|PENDING_DELIVERY_WAIT|COMPLETED_ON_ACCEPT, required)",
  "conversation_version": "integer >= 1 (required)",
  "idempotent_replay": "boolean (required)"
}
```

**Ví dụ (Example — Request):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "inbox_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "caller_module": "M02_SALES",
  "channel": "ZALO",
  "visibility": "EXTERNAL_CUSTOMER",
  "message_category": "SERVICE_REPLY",
  "response_targets": [
    {
      "business_subject_id": "77777777-7777-4777-8777-777777777777",
      "subject_type": "LEAD",
      "waiting_episode_key": "turn-001",
      "sla_episode_id": "88888888-8888-4888-8888-888888888888",
      "clock_type": "FRT"
    }
  ],
  "content_type": "TEXT",
  "body_content": "Chao anh/chi, ben em xin gui thong tin tu van lo trinh chien dich Q4 theo yeu cau.",
  "template_code": null,
  "attachment_asset_ids": [],
  "is_substantial_reply": true,
  "expected_conversation_version": 3,
  "expected_assignment_version": 3,
  "expected_episode_no": 1,
  "send_authority_mode": "LINKED_SUBJECT_OWNER",
  "override_reason": null,
  "expected_permission_version": 4,
  "actor_principal_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
  "client_request_id": "a1000003-0000-4000-8000-000000000003",
  "correlation_id": "66666666-6666-4666-8666-666666666666"
}
```

**Ví dụ (Example — Response):**
```json
{
  "message_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "episode_no": 1,
  "delivery_status": "QUEUED",
  "m19_outbound_intent_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "content_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "outbound_pending_delivery": false,
  "sla_effect": "PENDING_DELIVERY_WAIT",
  "conversation_version": 4,
  "idempotent_replay": false
}
```

### 2.4 `ListOpenConversationsForPrincipal` & `TransferConversationOwnership`

- **Mục đích (`[PROPOSED]`, Kế thừa `C14.InitiateOffboardingOrTransfer` / `M14.UserOffboardingLocked` bucket `CONVERSATION`, Quyết định `A1/A2/A3` & `Q04` `DEC-20261118-WAVE1-2-GRILL-ME`):** Hỗ trợ giao thức bàn giao 2 pha khi nhân sự nghỉ việc/chuyển bộ phận/thu hồi quyền trong `M14` hoặc tái phân công theo lô bởi Team Lead trong phạm vi `Workspace`:
  1. **`ListOpenConversationsForPrincipal` (`mode = LIST_OPEN_FOR_PRINCIPAL`):** Liệt kê ổn định theo cursor **cả các `Conversations` đang `OPEN` LẪN các hội thoại dormant đang ở `RESOLVED`** (`include_resolved_dormant = true` mặc định theo `Q04`) có `Conversation_Assignments.released_at IS NULL` thuộc `source_principal_id`, kèm `assignment_version` và `conversation_status` để thu hồi triệt để không cho hội thoại `RESOLVED` tự quay về người đã nghỉ việc khi khách nhắn lại.
  2. **`TransferConversationOwnership` (`mode = TRANSFER_OWNERSHIP`):** Chuyển giao `CAS` từng hội thoại (`OPEN` và `RESOLVED` dormant) sang `target_principal_id` (đủ quyền `Workspace`; chỉ trừ slot ở `Agent_Channel_Capacity_States` cho các hội thoại đang `OPEN`, vì hội thoại `RESOLVED` đã nhả slot ngay lúc resolve theo `Q04`) hoặc trả về `Unassigned Queue` (`target_principal_id = null` + `release_to_queue = true`); gọi đồng giao dịch `C19.CancelStaleDomainOutboundIntents` hủy các intent chưa mở socket của người cũ và trả chi tiết `transferred_conversation_ids` + `released_to_queue_ids` vs `conflict_items` (`INV-28`).
- **Quy tắc An toàn:** Tuyệt đối không hoàn tất chuyển trạng thái user `OFFBOARDING_LOCKED -> OFFBOARDED` trên `M14` trước khi pha bàn giao `CONVERSATION` (bao gồm cả dormant `RESOLVED`) đưa `remaining_open_count = 0`.

**Request Schema (Compact Field-Map):**
```json
{
  "tenant_id": "string (UUID, required)",
  "workspace_id": "string (UUID, required)",
  "mode": "enum(LIST_OPEN_FOR_PRINCIPAL|TRANSFER_OWNERSHIP, required)",
  "source_principal_id": "string (UUID, required)",
  "include_resolved_dormant": "boolean (optional, default true — quét cả assignment dormant ở RESOLVED theo Q04)",
  "cursor": "string (opaque cursor, optional for LIST)",
  "page_size": "integer (1..200, optional for LIST)",
  "target_principal_id": "string (UUID, nullable when release_to_queue = true)",
  "release_to_queue": "boolean (required for TRANSFER_OWNERSHIP)",
  "transfer_items": "array<object{conversation_id:UUID,expected_assignment_version:integer}> (required for TRANSFER_OWNERSHIP)",
  "transfer_reason": "enum(M14_OFFBOARDING|TEAM_REBALANCE|IDLE_TIMEOUT_REASSIGN|ADMIN_OVERRIDE, required)",
  "expected_permission_version": "integer >= 1 (required for GUARDED_EXECUTION)",
  "actor_principal_id": "string (UUID, required)",
  "client_request_id": "uuid (required)",
  "correlation_id": "string (UUID, required)"
}
```

**Response Schema (Compact Field-Map):**
```json
{
  "mode": "enum(LIST_OPEN_FOR_PRINCIPAL|TRANSFER_OWNERSHIP, required)",
  "source_principal_id": "string (UUID, required)",
  "total_open_count": "integer (>= 0, includes OPEN + dormant RESOLVED active assignments, required)",
  "open_conversations": "array<object{conversation_id:UUID,inbox_id:UUID,channel:enum(ZALO|FACEBOOK|TELEGRAM|EMAIL|VOICE_CALL),conversation_status:enum(OPEN|RESOLVED|CLOSED),waiting_party:enum(AGENT|CUSTOMER|INTERNAL|NONE),assignment_id:UUID,assignment_version:integer}> (required)",
  "next_cursor": "string (nullable)",
  "transferred_conversation_ids": "array<string(UUID)> (required)",
  "released_to_queue_ids": "array<string(UUID)> (required)",
  "conflict_items": "array<object{conversation_id:UUID,reason_code:string,current_assignment_version:integer}> (required)",
  "remaining_open_count": "integer (>= 0, required)",
  "idempotent_replay": "boolean (required)"
}
```

**Ví dụ (Example — Request):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "mode": "TRANSFER_OWNERSHIP",
  "source_principal_id": "55555555-5555-4555-8555-555555555555",
  "include_resolved_dormant": true,
  "cursor": null,
  "page_size": 50,
  "target_principal_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  "release_to_queue": false,
  "transfer_items": [
    {
      "conversation_id": "33333333-3333-4333-8333-333333333333",
      "expected_assignment_version": 3
    }
  ],
  "transfer_reason": "M14_OFFBOARDING",
  "expected_permission_version": 4,
  "actor_principal_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  "client_request_id": "a1000004-0000-4000-8000-000000000004",
  "correlation_id": "66666666-6666-4666-8666-666666666666"
}
```

**Ví dụ (Example — Response):**
```json
{
  "mode": "TRANSFER_OWNERSHIP",
  "source_principal_id": "55555555-5555-4555-8555-555555555555",
  "total_open_count": 1,
  "open_conversations": [],
  "next_cursor": null,
  "transferred_conversation_ids": [
    "33333333-3333-4333-8333-333333333333"
  ],
  "released_to_queue_ids": [],
  "conflict_items": [],
  "remaining_open_count": 0,
  "idempotent_replay": false
}
```

### 2.5 `QueryAuthorizedConversationContext`

- **Mục đích (`[MASTER]` `FR37`, `L2819` + `[PROPOSED]`, `A2`, `OM-G04`, `OM-G05`, `OC12`, `DEC-20261118-WAVE1-2-GRILL-ME` `GM-01/GM-02` `F08/F09/Q06`, `CR-20261204-M06-AI-COPILOT-ALIGNMENT`, `CR-20261204-M18-BI-REPORTING-ALIGNMENT`):** Cung cấp dữ liệu hội thoại (`status`, `waiting_party` = *bên phải hành động kế tiếp*, `triage_state`, bộ 3 token phiên bản **`conversation_version`, `assignment_version`, `current_episode_no`** phục vụ gọi `C03-P03`), danh sách `Business_Subjects` liên kết, mảng đa đồng hồ **`active_sla_episodes[]`** (`F08`), chuỗi `messages[]` kèm cặp provenance **`source_mode` + `processing_mode`** (`Q06`), danh sách tùy chọn **`call_sessions[]`** (`recording_asset_id`, `call_recording_asset_version_id` qua `M23.Assets SEC03 CLEAN` cho `M06` STT ở `SL07`), và metadata đính kèm (`M23.Assets` -> `C20.EvaluateAssetDownloadPrivacyGate` + `C23.DownloadGatewayStep3` `SEC03`) cho `M02`, **`M06`** ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — chỉ đọc, cấm tuyệt đối gọi `C03-P03`), `M11` ([C11](M11-TICKET-SLA-EVENTS.md) `2-Way Synced Wave 4`), `M16`, `M13`, **`M18`** ([C18](M18-METRIC-FACTS-EXPORT.md) — chỉ đọc đối soát SLA `CX-U08`, cấm gọi `C03-P03`), và worker `M24-F06` (`Read_Model_Projections`).
- **Bộ lọc An toàn bắt buộc tại điểm đọc (`FR08`, `FR37`, `A2`, `F09`):**
  1. Gọi `C14.BindDbTransactionContext` + `C14.EvaluateAccessDecision` + `C14.CompileScopeFilter`; đối chiếu `expected_permission_version` khớp chuẩn `C14` (`401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` nếu `> db_version` phát hiện rollback DR; ở `INTERACTIVE_READ` nếu `< db_version` thì xóa cache `M24-F06` và đọc lại Primary DB; ở `GUARDED_EXECUTION` nếu `< db_version` trả `409 AUTH_PERMISSION_VERSION_STALE`); ngoài scope/sai Page trả `404` (`OM-G04`); chặn hoàn toàn `PORTAL_CLIENT` đọc inbox `AGENCY` (`UC22`).
  2. Nếu hội thoại đang ở `Unassigned Queue` (`assignee_id IS NULL`) và principal không thuộc `M14.Entity_Team_Grants` / `M14.Delegations` / Team Lead theo scope, **mask** toàn bộ `phone`, `email`, và ẩn trường nội dung nhạy cảm (`masking_applied = true`).
  3. Lọc bỏ hoàn toàn `INTERNAL_NOTE` khỏi mọi consumer bên ngoài/portal; ẩn `EMAIL_BCC` trừ sender hoặc authorized mailbox (`OM-G05`).
  4. Không trả URL gốc nhà mạng; mọi đính kèm chỉ trả `m23_asset_id` / `m23_asset_version_id` để client xin signed token qua `C20.EvaluateAssetDownloadPrivacyGate` + `C23.DownloadGatewayStep3` (`OM-G09`).

**Request Schema (Compact Field-Map):**
```json
{
  "tenant_id": "string (UUID, required)",
  "workspace_id": "string (UUID, required)",
  "conversation_id": "string (UUID, required)",
  "requester_domain": "enum(M02|M06|M07|M11|M12|M16|M13|M18|M24_PROJECTION|ADMIN_AUDIT, required)",
  "requester_principal_type": "enum(USER|SERVICE_PRINCIPAL|PORTAL_CLIENT, required)",
  "execution_mode": "enum(INTERACTIVE_READ|GUARDED_EXECUTION, optional, default INTERACTIVE_READ)",
  "expected_permission_version": "integer >= 1 (nullable for INTERACTIVE_READ, required for GUARDED_EXECUTION)",
  "include_internal_notes": "boolean (always rejected/ignored for external/portal, required)",
  "include_call_sessions": "boolean (optional, default false — chỉ trả call_sessions[] cho caller nội bộ hợp lệ gồm M06, chặn PORTAL_CLIENT)",
  "include_messages_limit": "integer (1..100, required)",
  "cursor": "string (opaque cursor, optional)",
  "correlation_id": "string (UUID, required)"
}
```

**Response Schema (Compact Field-Map):**
```json
{
  "conversation_id": "string (UUID, required)",
  "inbox_id": "string (UUID, required)",
  "branch_id": "string (UUID, required — đồng bộ scope chi nhánh sang M02/M11/M16/M13)",
  "legal_entity_id": "string (UUID, required)",
  "business_line_id": "string (UUID, required)",
  "channel": "enum(ZALO|FACEBOOK|TELEGRAM|EMAIL|VOICE_CALL, required)",
  "provider": "enum(ZALO_OA|FACEBOOK_PAGE|TELEGRAM|GMAIL|MS_GRAPH|VOIP_SIP, required)",
  "conversation_status": "enum(OPEN|RESOLVED|CLOSED, required)",
  "conversation_version": "integer >= 1",
  "assignment_version": "integer >= 1",
  "current_episode_no": "integer >= 1",
  "waiting_party": "enum(AGENT|CUSTOMER|INTERNAL|NONE, required — bên phải hành động kế tiếp)",
  "triage_state": "enum(PENDING_TRIAGE|CLASSIFIED|NOISE_SPAM|REOPEN_REVIEW_PENDING, required)",
  "post_merge_review_status": "enum(NONE|REASSIGN_REVIEW_REQUIRED|RECONCILED, required)",
  "masking_applied": "boolean (required)",
  "privacy_redacted": "boolean (required)",
  "legal_hold_restricted": "boolean (required)",
  "assignee_id": "string (UUID, nullable)",
  "contact_id": "string (UUID, nullable when ANONYMOUS_EVENT)",
  "linked_subjects": [
    {
      "business_subject_id": "uuid",
      "subject_type": "LEAD | DEAL | QUOTE | TICKET | RECOVERY_CASE | CONVERSATION | SUPPORT_THREAD | PROJECT | DELIVERABLE | APPOINTMENT | TRIAGE_PLACEHOLDER",
      "target_entity_id": "uuid",
      "is_primary": "boolean"
    }
  ],
  "active_sla_episodes": [
    {
      "sla_episode_id": "uuid",
      "subject_id": "uuid | null",
      "metric_type": "INTAKE_TRIAGE | ATTEMPT | FRT | NRT | PROMISED_UPDATE | RESOLUTION",
      "sla_status": "OPEN | PENDING_POLICY | PAUSED_WAITING_CUSTOMER | BREACHED",
      "due_at": "timestamptz | null"
    }
  ],
  "active_sla_summary": "object{sla_episode_id:UUID,clock_type:string,sla_policy_status:string,origin_occurred_at:string,due_at:string} (nullable, backward-compatible primary summary)",
  "messages": [
    {
      "message_id": "uuid",
      "episode_no": "integer >= 1",
      "direction": "INBOUND | OUTBOUND",
      "visibility": "EXTERNAL_CUSTOMER | INTERNAL_NOTE",
      "source_mode": "LIVE | CUTOVER_INFLIGHT | BACKFILL",
      "processing_mode": "REALTIME_SLA | CONTEXT_ONLY_NO_SLA",
      "occurred_at": "timestamptz",
      "current_revision_no": "integer >= 1",
      "is_edited": "boolean",
      "has_unreviewed_edit": "boolean",
      "body_preview": "string",
      "email_bcc_redacted": "boolean",
      "attachment_asset_ids": [
        "uuid"
      ]
    }
  ],
  "call_sessions": [
    {
      "call_session_id": "uuid",
      "call_status": "RINGING | CONNECTED | WRAP_UP | COMPLETED | MISSED | NO_ANSWER | FAILED",
      "duration_seconds": "integer >= 0",
      "recording_asset_id": "uuid | null (M23.Assets — đọc qua SEC03 CLEAN)",
      "call_recording_asset_version_id": "uuid | null (phiên bản CLEAN phục vụ M06 STT qua C20-P02)",
      "started_at": "timestamptz",
      "ended_at": "timestamptz | null"
    }
  ],
  "next_cursor": "string (nullable)"
}
```

**Ví dụ (Example — Request):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "requester_domain": "M02",
  "requester_principal_type": "USER",
  "execution_mode": "INTERACTIVE_READ",
  "expected_permission_version": 4,
  "include_internal_notes": true,
  "include_messages_limit": 20,
  "cursor": null,
  "correlation_id": "66666666-6666-4666-8666-666666666666"
}
```

**Ví dụ (Example — Response):**
```json
{
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "inbox_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "branch_id": "bbbbbbbb-1111-4111-8111-111111111111",
  "legal_entity_id": "cccccccc-1111-4111-8111-111111111111",
  "business_line_id": "dddddddd-1111-4111-8111-111111111111",
  "channel": "ZALO",
  "provider": "ZALO_OA",
  "conversation_status": "OPEN",
  "conversation_version": 3,
  "assignment_version": 3,
  "current_episode_no": 1,
  "waiting_party": "AGENT",
  "triage_state": "CLASSIFIED",
  "post_merge_review_status": "NONE",
  "masking_applied": false,
  "privacy_redacted": false,
  "legal_hold_restricted": false,
  "assignee_id": "55555555-5555-4555-8555-555555555555",
  "contact_id": "ffffffff-ffff-4fff-8fff-ffffffffffff",
  "linked_subjects": [
    {
      "business_subject_id": "77777777-7777-4777-8777-777777777777",
      "subject_type": "LEAD",
      "target_entity_id": "99999999-9999-4999-8999-999999999999",
      "is_primary": true
    }
  ],
  "active_sla_episodes": [
    {
      "sla_episode_id": "88888888-8888-4888-8888-888888888888",
      "subject_id": "77777777-7777-4777-8777-777777777777",
      "metric_type": "FRT",
      "sla_status": "OPEN",
      "due_at": "2026-11-17T07:05:12Z"
    }
  ],
  "active_sla_summary": {
    "sla_episode_id": "88888888-8888-4888-8888-888888888888",
    "clock_type": "FRT",
    "sla_policy_status": "ACTIVE",
    "origin_occurred_at": "2026-11-17T06:50:12Z",
    "due_at": "2026-11-17T07:05:12Z"
  },
  "messages": [
    {
      "message_id": "44444444-4444-4444-8444-444444444444",
      "episode_no": 1,
      "direction": "INBOUND",
      "visibility": "EXTERNAL_CUSTOMER",
      "source_mode": "LIVE",
      "processing_mode": "REALTIME_SLA",
      "occurred_at": "2026-11-17T06:50:12Z",
      "current_revision_no": 1,
      "is_edited": false,
      "has_unreviewed_edit": false,
      "body_preview": "Cho minh hoi bao gia dich vu...",
      "email_bcc_redacted": false,
      "attachment_asset_ids": []
    }
  ],
  "next_cursor": null
}
```

### 2.6 `C03-P06` — `UpsertAiApprovedConversationDraft` (`Command` — `M03-F04`, `M06-AC01`, `INV-03`, `INV-05`, `GM5-04`, `AUD-W5-C09`)

- **Mục đích & Ràng buộc Bắt buộc (`[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`):**
  1. **Allowed Caller (`M06 SERVICE_PRINCIPAL` only):** Chỉ chấp nhận duy nhất **`M06 SERVICE_PRINCIPAL`** (đã gắn `6` GUC qua `C14.BindDbTransactionContext`); mọi caller khác (gồm `USER` hay `PORTAL_CLIENT`) bị từ chối ngay **`403 CALLER_NOT_ALLOWED_M06_ONLY`**.
  2. **Xác thực sống bắt buộc qua `C06-P04 VerifyAiDraftApprovalToken`:** Trước khi upsert, `M03` tự tính `caller_computed_payload_sha256` từ payload nháp sạch Markdown Zero-Click (`INT28`), xác minh `Conversations.row_version == expected_conversation_row_version`, rồi gọi đồng bộ **`C06-P04 VerifyAiDraftApprovalToken`** truyền `caller_module = 'M03'`, `approval_request_id`, `draft_id`, `draft_content_sha256`, `caller_computed_payload_sha256`, `signed_verification_token`, `current_target_resource_type = 'CONVERSATION'`, `current_target_resource_id = conversation_id`, `current_target_resource_version = expected_conversation_row_version`, cùng `current_recipient_list_sha256`, `current_attachment_hashes_sha256`, `current_consent_epoch_ref`. Nếu `C06-P04` trả `INVALIDATED_TOCTOU` hoặc `Conversations.row_version` lệch -> trả **`409 AI_DRAFT_TOCTOU_OR_VERSION_CONFLICT`**; nếu `EXPIRED | FORGED_OR_REVOKED` -> trả **`422 AI_DRAFT_TOKEN_INVALID_OR_EXPIRED`**.
  3. **Upsert `M03.Conversation_Drafts` cá nhân qua `SECURITY DEFINER` khớp RLS cá nhân:** Xác nhận `reviewer_principal_id` (khớp `reviewer_principal_id` do `C06-P04` trả về) đang giữ quyền hợp lệ trên `conversation_id` tại `C14.EvaluateAccessDecision`, sau đó thực thi upsert nguyên tử vào **`M03.Conversation_Drafts`** (`UNIQUE (tenant_id, workspace_id, conversation_id, author_principal_id)`) với **`author_principal_id = reviewer_principal_id`** và **`bcc_blocked = true`** (khóa cứng `true`) thông qua hàm DB **`SECURITY DEFINER`** có kiểm soát quyền chặt khớp RLS cá nhân (`không bao giờ đọc/ghi đè nháp của principal khác`).
  4. **Cấm tuyệt đối tự gửi tin (`M06-AC01`, `INV-05`):** **CẤM TUYỆT ĐỐI** gọi `C03-P03 SendScopedMessageFromDomain`, tạo dòng `M03.Messages` hay gọi `M19` / xếp hàng gửi kênh ngoài; nhân viên CS/Sales phải trực tiếp mở màn hình Preview từ `Conversation_Drafts` và chủ động bấm Gửi qua luồng `M03-F04`.
  5. **Idempotency & Request Integrity:** Bắt buộc `idempotency_key` (`uuid` / `client_request_id`), `request_hash` (`char(64)`) và `expected_conversation_row_version` (`integer >= 1`). Replay trùng `idempotency_key` + `request_hash` trả `idempotent_replay = true`; lệch `request_hash` trả **`409 IDEMPOTENCY_PAYLOAD_CONFLICT`**.

**Request Schema (Compact Field-Map):**
```json
{
  "tenant_id": "string (UUID, required — 6-GUC M14)",
  "workspace_id": "string (UUID, required — AGENCY only)",
  "caller_module": "enum(M06, required — Allowed Caller: M06 SERVICE_PRINCIPAL only)",
  "actor_type": "enum(SERVICE_PRINCIPAL, required)",
  "reviewer_principal_id": "string (UUID, required — phải khớp reviewer_principal_id từ C06-P04 & dùng làm author_principal_id)",
  "expected_permission_version": "integer >= 1 (required — GUARDED_EXECUTION)",
  "conversation_id": "string (UUID, required)",
  "expected_conversation_row_version": "integer >= 1 (required — khớp Conversations.row_version hiện tại)",
  "channel": "enum(ZALO|FACEBOOK|TELEGRAM|EMAIL|VOICE_CALL, required)",
  "ai_draft_approval_token": {
    "approval_request_id": "string (UUID, nullable)",
    "draft_id": "string (UUID, required)",
    "draft_content_sha256": "string (char(64), required)",
    "signed_verification_token": "string (required — xác thực sống qua C06-P04 với caller_module = M03 & caller_computed_payload_sha256)"
  },
  "draft_body_sanitized_text": "string (max 32768 chars, required — sạch Markdown Zero-Click INT28, M03 mã hóa lưu draft_body_ciphertext)",
  "attachment_asset_ids": "array<string(UUID)> (optional, default [] — chỉ nhận M23 Asset CLEAN)",
  "bcc_blocked": "boolean (required, locked true)",
  "response_targets_snapshot": "array<object{business_subject_id:UUID,sla_episode_id:UUID|null}> (optional, default [])",
  "recipient_list_sha256": "string (char(64), required — truyền đối chiếu C06-P04)",
  "attachment_hashes_sha256": "string (char(64), nullable — bắt buộc khi có attachment_asset_ids)",
  "consent_epoch_ref": "string (required — truyền đối chiếu C06-P04)",
  "idempotency_key": "string (UUID, required — client_request_id chống lặp)",
  "request_hash": "string (char(64), required — SHA-256 canonical request payload)",
  "correlation_id": "string (UUID, required)"
}
```

**Response Schema (Compact Field-Map):**
```json
{
  "conversation_draft_id": "string (UUID, required)",
  "conversation_id": "string (UUID, required)",
  "author_principal_id": "string (UUID, required — bằng reviewer_principal_id)",
  "bcc_blocked": "boolean (required, always true)",
  "draft_row_version": "integer >= 1 (required)",
  "conversation_row_version_verified": "integer >= 1 (required)",
  "outbound_dispatch_triggered": "boolean (required, always false — CẤM gọi C03-P03/M19)",
  "idempotent_replay": "boolean (required)",
  "processed_at": "string (ISO-8601 UTC, required)",
  "correlation_id": "string (UUID, required)",
  "schema_version": "string (fixed 1.0, required)"
}
```

**Example Request (`C03-P06`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "caller_module": "M06",
  "actor_type": "SERVICE_PRINCIPAL",
  "reviewer_principal_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
  "expected_permission_version": 18,
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "expected_conversation_row_version": 4,
  "channel": "ZALO",
  "ai_draft_approval_token": {
    "approval_request_id": "88888888-8888-4888-8888-888888888888",
    "draft_id": "77777777-7777-4777-8777-777777777777",
    "draft_content_sha256": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
    "signed_verification_token": "v1.hmac256.88888888.signature_hex"
  },
  "draft_body_sanitized_text": "Chao anh/chi, ben em da nhan thong tin nhu cau goi SEO 6 thang va se gui de xuat chi tiet trong hom nay.",
  "attachment_asset_ids": [],
  "bcc_blocked": true,
  "response_targets_snapshot": [
    {
      "business_subject_id": "77777777-7777-4777-8777-777777777777",
      "sla_episode_id": "88888888-8888-4888-8888-888888888888"
    }
  ],
  "recipient_list_sha256": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6",
  "attachment_hashes_sha256": null,
  "consent_epoch_ref": "consent-epoch-20261205-01",
  "idempotency_key": "61616161-1111-4111-8111-111111111111",
  "request_hash": "f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1",
  "correlation_id": "99999999-9999-4999-8999-999999999999"
}
```

**Example Response (`C03-P06`):**
```json
{
  "conversation_draft_id": "71717171-1111-4111-8111-111111111111",
  "conversation_id": "33333333-3333-4333-8333-333333333333",
  "author_principal_id": "eeeeeee1-eeee-4eee-8eee-eeeeeeeeeeee",
  "bcc_blocked": true,
  "draft_row_version": 1,
  "conversation_row_version_verified": 4,
  "outbound_dispatch_triggered": false,
  "idempotent_replay": false,
  "processed_at": "2026-12-05T03:05:00Z",
  "correlation_id": "99999999-9999-4999-8999-999999999999",
  "schema_version": "1.0"
}
```

---

## 3. Giao diện bất đồng bộ (Domain Events — Lane 2 qua C23.PublishInternalOutboxEvent)

### 3.1. Phong bì sự kiện chuẩn (`M03EventEnvelope`) & Kỷ luật Outbox

Mọi Domain Event của `M03` được ghi đồng giao dịch thông qua `C23.PublishInternalOutboxEvent` vào `M23-F12.Internal_Outbox_Events` (`Lane 2 STANDARD_INTERACTIVE`) kèm khóa phân vùng `conversation_id` và `source_event_version` tăng đơn điệu. Áp dụng nguyên tắc **`Redact-Before-Insert` (`ADR-004`, `INV-27`)**: tuyệt đối không đưa nội dung tin nhắn thô, địa chỉ email, SĐT hay `EMAIL_BCC` vào `payload` sự kiện; mọi consumer cần chi tiết phải gọi lại `C03.QueryAuthorizedConversationContext` dưới ACL live (`A2`).

**`M03EventEnvelope` Schema (Compact Field-Map):**
```json
{
  "event_id": "string (UUID v7, required)",
  "event_type": "enum(M03.MessageReceived|M03.ConversationTriaged|M03.ConversationAssigned|M03.MessageDeliveryOrReadRecorded|M03.ResponseTargetCompleted|M03.ResponseTargetBreached, required)",
  "schema_version": "string (fixed 1.0 in v1.x, required)",
  "tenant_id": "string (UUID, required)",
  "workspace_id": "string (UUID, required)",
  "occurred_at": "string (ISO-8601 UTC event time, required)",
  "correlation_id": "string (UUID, required)",
  "causation_id": "string (UUID, nullable)",
  "actor_principal_id": "string (UUID, nullable when system/inbound)",
  "actor_type": "enum(USER|SYSTEM_WORKER|CHANNEL_WEBHOOK, required)",
  "source_event_version": "integer (>= 1 monotonic per conversation_id, required)",
  "partition_key": "string (conversation_id UUID, required)",
  "payload": "object (event-specific non-PII payload, required)"
}
```

**Ví dụ (Example — `M03EventEnvelope` cho nhánh `AUTO_CONTINUED_SINGLE_SUBJECT` phát kèm `opened_sla_episode_id`):**
```json
{
  "event_id": "01933a10-0000-7000-8000-000000000001",
  "event_type": "M03.MessageReceived",
  "schema_version": "1.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "occurred_at": "2026-11-17T06:50:12Z",
  "correlation_id": "66666666-6666-4666-8666-666666666666",
  "causation_id": null,
  "actor_principal_id": null,
  "actor_type": "CHANNEL_WEBHOOK",
  "source_event_version": 1,
  "partition_key": "33333333-3333-4333-8333-333333333333",
  "payload": {
    "conversation_id": "33333333-3333-4333-8333-333333333333",
    "message_id": "44444444-4444-4444-8444-444444444444",
    "episode_no": 2,
    "message_event_kind": "CREATED",
    "revision_no": 1,
    "source_mode": "LIVE",
    "processing_mode": "REALTIME_SLA",
    "inbox_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "channel": "ZALO",
    "provider": "ZALO_OA",
    "direction": "INBOUND",
    "visibility": "EXTERNAL_CUSTOMER",
    "channel_identity_id": "12121212-1212-4121-8121-121212121212",
    "contact_id": "ffffffff-ffff-4fff-8fff-ffffffffffff",
    "origin_occurred_at": "2026-11-17T06:50:12Z",
    "has_attachments": false,
    "reopen_candidate": true,
    "reopen_disposition": "AUTO_CONTINUED_SINGLE_SUBJECT",
    "opened_sla_episode_id": "88888888-8888-4888-8888-888888888899"
  }
}
```

### 3.2. Danh mục 6 Published Events & Consumer Matrix

| Sự kiện (`M03.*`) | Chủ đề (`Lane 2`) & Payload chính | Consumers chính thức & Tác dụng |
| :--- | :--- | :--- |
| **`M03.MessageReceived`** | `crm.m03.inbox.message.received`: `conversation_id`, `message_id`, `episode_no`, `message_event_kind` (`CREATED\|EDITED`), `revision_no`, `source_mode` (`LIVE\|CUTOVER_INFLIGHT\|BACKFILL`), `processing_mode` (`REALTIME_SLA\|CONTEXT_ONLY_NO_SLA`), `inbox_id`, `channel`, `provider`, `direction`, `visibility`, `channel_identity_id`, `contact_id`, `origin_occurred_at`, `has_attachments`, `reopen_candidate`, `reopen_disposition`, **`opened_sla_episode_id`** | `M01` (tần suất/tín hiệu identity gắn `CHANNEL_IDENTITY`/`MESSAGE` khi `CREATED` & `source_mode != BACKFILL`), `M02` (timeline/chăm sóc Lead; ở nhánh `AUTO_CONTINUED_SINGLE_SUBJECT` nhận `opened_sla_episode_id` để đồng bộ `m03_sla_episode_id` mới không trôi đồng hồ phối hợp theo `GM-01`; khi `EDITED` hoặc `CONTEXT_ONLY_NO_SLA` chỉ làm mới ngữ cảnh, tuyệt đối không tạo Lead/Activity trùng hay mở/lùi SLA theo `Q03/Q06/GM-04`), **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — `2-Way Synced Wave 5` — làm mới ngữ cảnh tóm tắt/soạn nháp AI khi nhân sự mở Co-Pilot, tuyệt đối không tự gửi tin)**, `M07` (ngữ cảnh trao đổi trên `QUOTE` liên kết `Business_Subjects`), `M11` (`C11` `2-Way Synced Wave 4`), **`M12 ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) — 2-Way Synced Wave 4)`**, `M16` (ngữ cảnh dự án giao nhận `M16_PROJECT_DELIVERY`), `M13` (ngữ cảnh lịch hẹn `M13_APPOINTMENT`), `M24` (`M24-F06` cập nhật `Read_Model_Projections` & cờ `has_unreviewed_edit` không copy PII thô) |
| **`M03.ConversationTriaged`** | `crm.m03.inbox.conversation.triaged`: `conversation_id`, **`episode_no`**, `branch_id`, `legal_entity_id`, `business_line_id`, `contact_id`, `demand_summary`, `triage_outcome`, `target_domain` (`M02_LEAD_DEAL\|M11_TICKET\|M16_PROJECT_DELIVERY\|M13_APPOINTMENT\|M03_INTERNAL_ONLY`), `link_action` (`TRIAGED\|LINKED\|UNLINKED\|PRIMARY_UPDATED`), `business_subject_id`, `subject_type`, `sla_episode_id`, `due_at`, `origin_occurred_at`, `sla_policy_status` | `M02` (tạo/liên kết Lead qua `C02.IntakeLeadFromChannel` truyền kèm `episode_no` khi `INQUIRY -> M02_LEAD_DEAL` theo `GM-01`, kế thừa `origin_occurred_at` & gọi `C03.LinkOrUnlinkBusinessSubject` thay `TRIAGE_PLACEHOLDER`), `M11` (`C11` — tạo/liên kết Ticket qua `C11-P02` khi `COMPLAINT -> M11_TICKET`, kế thừa `origin_occurred_at`), `M16` (`M16_PROJECT_DELIVERY`), `M13` (`M13_APPOINTMENT`), `M24` (`M24-F06` cập nhật `Command_Palette_Index CONVERSATION` & làm mới `INBOX_CONVERSATION_QUEUE` / `CUSTOMER_360_TIMELINE` cả khi `UNLINKED` theo `Q06`) |
| **`M03.ConversationAssigned`** | `crm.m03.inbox.conversation.assigned`: `conversation_id`, `episode_no`, `conversation_status` (`OPEN\|RESOLVED\|CLOSED`), `assignment_id`, `previous_assignee_id`, `new_assignee_id`, `assignment_reason` (`AGENT_CLAIM_CAS\|LEAD_ASSIGN\|AUTO_ROUTE\|M14_OFFBOARDING\|IDLE_RELEASE\|RESOLVED_SLOT_RELEASED\|CLOSED_ARCHIVED`), `assignment_version` | `M02` (đồng bộ người phục vụ hội thoại hiển thị & SLA phối hợp khi `Lead` gắn hội thoại), `M14` (xác nhận bàn giao bucket `CONVERSATION` gồm cả dormant `RESOLVED` theo `Q04`), `M24` (`M24-F05` thông báo via `C24.EnqueueInternalNotificationDispatch` + `M24-F06` làm mới tức thì `INBOX_CONVERSATION_QUEUE` & `CUSTOMER_360_TIMELINE` khi đổi chủ hoặc `Resolve / Close` theo `Q06`) |
| **`M03.MessageDeliveryOrReadRecorded`** | `crm.m03.inbox.message.receipt`: `conversation_id`, `message_id`, `delivery_status` (`ACCEPTED\|SENT\|DELIVERED\|DEFERRED\|READ\|BOUNCED_HARD\|BOUNCED_SOFT\|COMPLAINED\|FAILED\|CANCELLED_BEFORE_SEND\|UNKNOWN_OUTCOME`), `outbound_pending_delivery`, `completion_receipt_met`, `provider_receipt_at` | `M02`, **`M04` (`C04` — `2-Way Synced Wave 5`)**, `M07` (biên nhận gửi chào giá gắn thread `WF-U02`), `M11` (`C11` `2-Way Synced Wave 4`), **`M12 ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) — 2-Way Synced Wave 4)`**, `M24` (`M24-F06` cập nhật trạng thái biên nhận / hủy trước socket / bất định trên projection) |
| **`M03.ResponseTargetCompleted`** | `crm.m03.inbox.sla.completed`: `conversation_id`, `sla_episode_id`, `business_subject_id`, `clock_type`, `origin_occurred_at`, `provider_received_at`, `completed_at`, `response_duration_ms`, `provider_delay_ms`, `agent_net_response_ms`, `sla_policy_status` | `M02` (chuyển bước sequence/pipeline & đồng bộ hoàn tất chạm đầu tiên), `M11` (`C11` `2-Way Synced Wave 4`), **`M12 ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) — 2-Way Synced Wave 4)`**, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — `2-Way Synced Wave 5` — báo cáo tốc độ phản hồi thực chất tách `provider_delay_ms` khỏi `agent_net_response_ms` theo `CX-U08`)**, `M24` (`M24-F06` bỏ cờ chờ SLA) |
| **`M03.ResponseTargetBreached`** | `crm.m03.inbox.sla.breached`: `conversation_id`, `sla_episode_id`, `business_subject_id`, `clock_type`, `due_at`, `breached_at`, `assignee_id` *(khóa hoàn toàn khi `sla_policy_status = PENDING_POLICY`)* | `M02`, `M11` (`C11` `2-Way Synced Wave 4`), `M16` (gọi `C16.CreateTaskByBusinessKey` nếu policy leo thang bật), **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — `2-Way Synced Wave 5` — KPI trễ hẹn)**, `M24` (`M24-F05` cảnh báo Team Lead + `M24-F06` gắn cờ trễ SLA) |

**Payload Schema của 6 Published Events (Compact Field-Map):**
```json
{
  "M03.MessageReceived": {
    "conversation_id": "string (UUID, required)",
    "message_id": "string (UUID, required)",
    "episode_no": "integer >= 1 (required)",
    "message_event_kind": "enum(CREATED|EDITED, required)",
    "revision_no": "integer >= 1 (required)",
    "source_mode": "enum(LIVE|CUTOVER_INFLIGHT|BACKFILL, required)",
    "processing_mode": "enum(REALTIME_SLA|CONTEXT_ONLY_NO_SLA, required)",
    "inbox_id": "string (UUID, required)",
    "channel": "enum(ZALO|FACEBOOK|TELEGRAM|EMAIL|VOICE_CALL, required)",
    "provider": "enum(ZALO_OA|FACEBOOK_PAGE|TELEGRAM|GMAIL|MS_GRAPH|VOIP_SIP, required)",
    "direction": "enum(INBOUND|OUTBOUND, required)",
    "visibility": "enum(EXTERNAL_CUSTOMER|INTERNAL_NOTE, required)",
    "channel_identity_id": "string (UUID, required)",
    "contact_id": "string (UUID, nullable when ANONYMOUS_EVENT)",
    "origin_occurred_at": "string (ISO-8601 UTC, required)",
    "has_attachments": "boolean (required)",
    "reopen_candidate": "boolean (required)",
    "reopen_disposition": "enum(INITIAL_OPEN|AUTO_CONTINUED_SINGLE_SUBJECT|REOPEN_REVIEW_PENDING, nullable)",
    "opened_sla_episode_id": "string (UUID, nullable — non-null when AUTO_CONTINUED_SINGLE_SUBJECT opens new SLA_Episodes)"
  },
  "M03.ConversationTriaged": {
    "conversation_id": "string (UUID, required)",
    "episode_no": "integer >= 1",
    "branch_id": "string (UUID, required — đồng bộ scope chi nhánh sang M02/M11/M16/M13)",
    "legal_entity_id": "string (UUID, required)",
    "business_line_id": "string (UUID, required)",
    "contact_id": "string (UUID, nullable when ANONYMOUS_EVENT)",
    "demand_summary": "string (nullable, tóm tắt ngữ cảnh phân loại chuyển M02)",
    "triage_outcome": "enum(INQUIRY|COMPLAINT|SUPPORT_OR_ORDER|GENERAL_CARE|NOISE_SPAM, required)",
    "target_domain": "enum(M02_LEAD_DEAL|M11_TICKET|M16_PROJECT_DELIVERY|M13_APPOINTMENT|M03_INTERNAL_ONLY, required)",
    "link_action": "enum(TRIAGED|LINKED|UNLINKED|PRIMARY_UPDATED, optional)",
    "business_subject_id": "string (UUID, nullable)",
    "subject_type": "enum(LEAD|DEAL|QUOTE|TICKET|CONVERSATION|SUPPORT_THREAD|PROJECT|DELIVERABLE|APPOINTMENT|TRIAGE_PLACEHOLDER, nullable)",
    "sla_episode_id": "string (UUID, nullable)",
    "due_at": "string (ISO-8601 UTC, nullable)",
    "origin_occurred_at": "string (ISO-8601 UTC immutable, required)",
    "sla_policy_status": "enum(ACTIVE|PENDING_POLICY, required)"
  },
  "M03.ConversationAssigned": {
    "conversation_id": "string (UUID, required)",
    "episode_no": "integer >= 1 (required)",
    "conversation_status": "enum(OPEN|RESOLVED|CLOSED, required)",
    "assignment_id": "string (UUID, nullable when CLOSED_ARCHIVED without active span)",
    "previous_assignee_id": "string (UUID, nullable)",
    "new_assignee_id": "string (UUID, nullable when released to queue)",
    "assignment_reason": "enum(AGENT_CLAIM_CAS|LEAD_ASSIGN|AUTO_ROUTE|M14_OFFBOARDING|IDLE_RELEASE|RESOLVED_SLOT_RELEASED|CLOSED_ARCHIVED, required)",
    "assignment_version": "integer >= 1 (required)"
  },
  "M03.MessageDeliveryOrReadRecorded": {
    "conversation_id": "string (UUID, required)",
    "message_id": "string (UUID, required)",
    "delivery_status": "enum(ACCEPTED|SENT|DELIVERED|DEFERRED|READ|BOUNCED_HARD|BOUNCED_SOFT|COMPLAINED|FAILED|CANCELLED_BEFORE_SEND|UNKNOWN_OUTCOME, required)",
    "outbound_pending_delivery": "boolean (required)",
    "completion_receipt_met": "boolean (required)",
    "provider_receipt_at": "string (ISO-8601 UTC, required)"
  },
  "M03.ResponseTargetCompleted": {
    "conversation_id": "string (UUID, required)",
    "sla_episode_id": "string (UUID, required)",
    "business_subject_id": "string (UUID, nullable)",
    "clock_type": "enum(INTAKE_TRIAGE|ATTEMPT|FRT|NRT|PROMISED_UPDATE|RESOLUTION, required)",
    "origin_occurred_at": "string (ISO-8601 UTC, required)",
    "provider_received_at": "string (ISO-8601 UTC, optional — server webhook ingest timestamp from M19 for CX-U08)",
    "completed_at": "string (ISO-8601 UTC, required)",
    "response_duration_ms": "integer (>= 0, required)",
    "provider_delay_ms": "integer (>= 0, optional — max(0, provider_received_at - origin_occurred_at) for CX-U08)",
    "agent_net_response_ms": "integer (>= 0, optional — net human response duration excluding provider delivery lag for CX-U08)",
    "sla_policy_status": "enum(ACTIVE|PENDING_POLICY, required)"
  },
  "M03.ResponseTargetBreached": {
    "conversation_id": "string (UUID, required)",
    "sla_episode_id": "string (UUID, required)",
    "business_subject_id": "string (UUID, nullable)",
    "clock_type": "enum(INTAKE_TRIAGE|ATTEMPT|FRT|NRT|PROMISED_UPDATE|RESOLUTION, required)",
    "due_at": "string (ISO-8601 UTC non-null when ACTIVE, required)",
    "breached_at": "string (ISO-8601 UTC, required)",
    "assignee_id": "string (UUID, nullable)"
  }
}
```

**Ví dụ (Example — `M03.ConversationTriaged` & `M03.ResponseTargetCompleted` bọc đầy đủ `M03EventEnvelope`):**
```json
{
  "example_conversation_triaged_envelope": {
    "event_id": "01933a10-0000-7000-8000-000000000002",
    "event_type": "M03.ConversationTriaged",
    "schema_version": "1.0",
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "occurred_at": "2026-11-17T06:51:00Z",
    "correlation_id": "66666666-6666-4666-8666-666666666666",
    "causation_id": "01933a10-0000-7000-8000-000000000001",
    "actor_principal_id": "55555555-5555-4555-8555-555555555555",
    "actor_type": "USER",
    "source_event_version": 2,
    "partition_key": "33333333-3333-4333-8333-333333333333",
    "payload": {
      "conversation_id": "33333333-3333-4333-8333-333333333333",
      "episode_no": 1,
      "branch_id": "bbbbbbbb-1111-4111-8111-111111111111",
      "legal_entity_id": "cccccccc-1111-4111-8111-111111111111",
      "business_line_id": "dddddddd-1111-4111-8111-111111111111",
      "contact_id": "ffffffff-ffff-4fff-8fff-ffffffffffff",
      "demand_summary": "Khach hoi bao gia goi dich vu quang cao Q4",
      "triage_outcome": "INQUIRY",
      "target_domain": "M02_LEAD_DEAL",
      "link_action": "TRIAGED",
      "business_subject_id": "77777777-7777-4777-8777-777777777777",
      "subject_type": "TRIAGE_PLACEHOLDER",
      "sla_episode_id": "88888888-8888-4888-8888-888888888888",
      "due_at": "2026-11-17T07:05:12Z",
      "origin_occurred_at": "2026-11-17T06:50:12Z",
      "sla_policy_status": "ACTIVE"
    }
  },
  "example_response_target_completed_envelope": {
    "event_id": "01933a10-0000-7000-8000-000000000005",
    "event_type": "M03.ResponseTargetCompleted",
    "schema_version": "1.0",
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "occurred_at": "2026-11-17T06:53:40Z",
    "correlation_id": "66666666-6666-4666-8666-666666666666",
    "causation_id": null,
    "actor_principal_id": "55555555-5555-4555-8555-555555555555",
    "actor_type": "SYSTEM_WORKER",
    "source_event_version": 5,
    "partition_key": "33333333-3333-4333-8333-333333333333",
    "payload": {
      "conversation_id": "33333333-3333-4333-8333-333333333333",
      "sla_episode_id": "88888888-8888-4888-8888-888888888888",
      "business_subject_id": "77777777-7777-4777-8777-777777777777",
      "clock_type": "FRT",
      "origin_occurred_at": "2026-11-17T06:50:12Z",
      "provider_received_at": "2026-11-17T06:50:15Z",
      "completed_at": "2026-11-17T06:53:40Z",
      "response_duration_ms": 208000,
      "provider_delay_ms": 3000,
      "agent_net_response_ms": 205000,
      "sla_policy_status": "ACTIVE"
    }
  }
}
```

### 3.3. Subscribed Events & Upstream Dependencies (Sự kiện & Cổng M03 tiêu thụ)

| Sự kiện / Cổng tiêu thụ | Hợp đồng nguồn & Hành động bắt buộc tại `M03` |
| :--- | :--- |
| **`M01.ContactCreated`**, **`M01.IdentityLinked`**, **`M01.ContactProfileUpdated`**, **`M01.ContactMerged`**, **`M01.ContactUnmerged`**, **`M01.AccountRoleChanged`** + **`C01.ResolveOrCreateProvisionalContact`**, **`C01.LookupAuthorizedProfileBatch`**, **`C01.BindOrVerifyIdentityEvidence`**, **`C01.CheckContactAccountRole`** | `C01`: Truyền đủ `branch_id`, `legal_entity_id`, `business_line_id` (`NN`) và `endpoint_hashes_by_version[].endpoint_lookup_hash` khi gọi `C01`; cập nhật tham chiếu `contact_id` trên `Conversations`; khi `M01.ContactUnmerged`, đặt cờ `post_merge_review_status = REASSIGN_REVIEW_REQUIRED` (`OC12`), giải quyết xác minh sang `RECONCILED`; gửi tín hiệu nghi trùng sang `M01.Duplicate_Candidates` gắn `CHANNEL_IDENTITY`/`MESSAGE`. |
| **`M19.InboundEventPersisted`**, **`M19.OutboundDispatchResulted`**, **`M19.MessageReceiptUpdated`**, **`M19.ConnectionHealthChanged`**, **`M19.SyncCoverageGapReported`** + **`C19.EnqueueOutboundIntent`**, **`C19.CancelStaleDomainOutboundIntents`**, **`C19.ExecuteSafeRemoteFetch`**, **`C19.ReplayConnectionEvents`** | `C19`: Tách khử trùng sự kiện (`event_key` / `provider_event_id`) khỏi định danh message `(connection_id, provider_thread_id, provider_message_id)` để lưu `Message_Revisions` không mất bản sửa (`OM-G02`, `Q03`); bảo toàn `source_mode` + `processing_mode` trên từng tin nhắn (`REPLAY` sự kiện live bị sót giữ `source_mode = LIVE` & `processing_mode = REALTIME_SLA` idempotent, tách biệt với `BACKFILL -> CONTEXT_ONLY_NO_SLA` theo `Q06`); gọi đồng giao dịch `C19.CancelStaleDomainOutboundIntents` hủy trước socket (`http_attempted_at IS NULL`) khi đổi phân công/episode/subject link (`Q01`) và phát `M03.MessageDeliveryOrReadRecorded` với `CANCELLED_BEFORE_SEND` / `UNKNOWN_OUTCOME`; dừng đồng hồ `FRT/NRT` ngay khi đạt `ACCEPTED / SENT` theo Safe Default `GM-09A`; ủy thác tải media `SEC04` qua `C19.ExecuteSafeRemoteFetch`. |
| **`M20.EndpointSuppressed`**, **`M20.SubjectErasureExecuted`**, **`M20.LegalHoldChanged`**, **`M20.DataIncidentEscalated`** + **`C20.EvaluateOutboundCompliance`**, **`C20.EvaluateVendorAndAiTransfer`**, **`C20.EvaluateAssetDownloadPrivacyGate`** | `C20`: Khóa gửi ngay khi `M20.EndpointSuppressed`; kiểm `C20.EvaluateOutboundCompliance` trước khi vào `M19`; khi nhận `M20.SubjectErasureExecuted`, worker `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng **`SELECT ... FOR UPDATE` trong giao dịch ngắn** (nghiêm cấm dùng khóa `privacy_redacted_at IS NULL`), nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc & tính lại `redacted_content_sha256` tuần tự trên `Messages` và `Message_Revisions` (cùng các bảng PII); nếu vướng `cardinality(active_legal_hold_ids) > 0` thì ghi vào `pending_erasure_ledger_ids[]` để tự động quét xóa bù ngay khi `M20.LegalHoldChanged` đưa số hold về `0` (`GM-05`, `INV-27`). |
| **`M14.PermissionVersionBumped`**, **`M14.UserOffboardingLocked`**, **`M14.WorkHandoverAssigned`**, **`M14.WorkspaceActivated`** + **`C14.BindDbTransactionContext`**, **`C14.EvaluateAccessDecision`**, **`C14.CompileScopeFilter`**, **`C14.InitiateOffboardingOrTransfer`** | `C14`: Chạy 6-GUC `BindDbTransactionContext` + `CompileScopeFilter`; trả `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` khi phát hiện rollback `> db_version` và `409 AUTH_PERMISSION_VERSION_STALE` khi `< db_version` ở `GUARDED_EXECUTION` (`F09`); phối hợp bàn giao 2 pha bucket `CONVERSATION` thu hồi **cả hội thoại `OPEN` lẫn dormant `RESOLVED`** (`Q04`) trước khi user chuyển sang `OFFBOARDED`. |
| **`M23.AssetScanStatusUpdated`**, **`M23.FeatureFlagUpdated`**, **`M23.BreakGlassApproved`**, **`M23.BreakGlassRevoked`**, **`M23.TenantOperatingModeChanged`** + **`C23.PublishInternalOutboxEvent`**, **`C23.RegisterAssetVersion`**, **`C23.DownloadGatewayStep3`**, **`C23.LookupPolicyVersion`**, **`C23.ComputeBusinessCalendarShift`** | `C23`: Phát 6 sự kiện `M03.*` qua `C23.PublishInternalOutboxEvent` (`Lane 2`); giữ khóa hiển thị/tải `Message_Attachments` đến khi `M23.AssetScanStatusUpdated` đạt `CLEAN`, chỉ tải qua chuỗi `SEC03` (`C14 -> C20.EvaluateAssetDownloadPrivacyGate -> C23.DownloadGatewayStep3`); tính `SLA_Episodes` theo lịch `C23.ComputeBusinessCalendarShift` & Safe Default Pilot từ `C23.LookupPolicyVersion` (`GM-09A`). |
| **`M16.TaskCreated`**, **`M16.TaskLifecycleOrStageChanged`**, **`M16.TaskCompleted`** + **`C16.CreateTaskByBusinessKey`** | `C16`: Tạo Callback Task qua `C16.CreateTaskByBusinessKey` (`source_module = M03`, `target_resource_type = CONVERSATION \| MESSAGE`); liên kết chủ đề `PROJECT` / `DELIVERABLE` (`M16_PROJECT_DELIVERY`); tuân thủ `INV-05` (`TaskCompleted` mang `does_not_close_ticket_sla: true`, `does_not_confirm_contact_reach: true`). |
| **`M24.QueueBackpressureStateChanged`** + **`C24.EnqueueInternalNotificationDispatch`**, **`C24.EnqueueQueueLaneTask`**, **`C24.QueryOrInvalidatePermissionCache`** | `C24`: Đẩy cảnh báo/assignment vào `C24.EnqueueInternalNotificationDispatch` (`requires_acl_recheck_on_open = true`), đẩy job reply/backfill/erasure vào đúng làn (`LANE_1`/`LANE_3`) qua `C24.EnqueueQueueLaneTask`, đối chiếu `permission_version` qua `C24.QueryOrInvalidatePermissionCache` (hoặc đọc thẳng PostgreSQL ở MVP theo `GM-07`). |
| **`M02.LeadCreated`**, **`M02.LeadAssignedOrClaimed`**, **`M02.LeadStatusOrHandoverChanged`**, **`M02.LeadConvertedToDeal`** + **`C02.IntakeLeadFromChannel`**, **`C02.QueryAuthorizedPipelineContext`** (`C02`) | `C02`: Khi `M02` tạo `Lead` từ `source_conversation_id` & `episode_no` (kết hợp `C03.LinkOrUnlinkBusinessSubject(LINK_CONVERSATION, LEAD, reason_code = TRIAGE_MATERIALIZED)` hoặc tiêu thụ `M02.LeadCreated`), `M03` thay `TRIAGE_PLACEHOLDER` bằng `lead_id` thật trong `Business_Subjects` mà giữ nguyên `origin_occurred_at`; đồng bộ `owner_id` phục vụ kiểm quyền gửi `LINKED_SUBJECT_OWNER` (`GM-01`); khi `M02.LeadConvertedToDeal`, gắn bổ sung `deal_id` theo đúng ngữ cảnh nhu cầu. |
| **`M11.TicketCreatedOrTriaged`**, **`M11.TicketSlaClockCompletedOrBreached`**, **`M11.TicketResolvedOrReopened`**, **`M11.TicketClosed`** + **`C11.QueryAuthorizedTicketAndSlaContext`** ([C11](M11-TICKET-SLA-EVENTS.md)) | `C11`: Khi `M11` tạo `Ticket` từ hội thoại hỗ trợ/khiếu nại, `M03` liên kết `ticket_id` trong `Business_Subjects` bảo toàn `origin_occurred_at` (`Zero Split-Brain`), đồng bộ `Tickets.owner_id` phục vụ chế độ gửi `LINKED_SUBJECT_OWNER` (`M11_SUPPORT`), và đồng bộ trạng thái đóng/mở lại `Ticket` lên ngữ cảnh hội thoại (`RV12`) mà không đóng nhầm các chủ đề mở khác trên cùng thread (`UC22`). |
| **`M12.RecoveryCaseCreatedOrTriaged`**, **`M12.RecoveryCallbackRefusalRecorded`**, **`M12.RecoveryCaseVerifiedOrClosed`** + **`C12.QueryAuthorizedVocAndRecoveryContext`** ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)) | `C12`: Khi `M12` mở ca khắc phục `Recovery_Cases` gắn hội thoại gốc, `M03` liên kết `RECOVERY_CASE` (`recovery_case_id`) trên `Business_Subjects` bảo toàn `origin_occurred_at` (`Zero Split-Brain`), đồng bộ `owner_id` phục vụ chế độ gửi `LINKED_SUBJECT_OWNER` (`M12_RECOVERY`), đồng bộ trạng thái từ chối liên hệ lại `allow_callback = false` (`CX-U15`) và trạng thái đóng xác minh `VERIFIED` lên ngữ cảnh hội thoại mà không đóng nhầm các chủ đề mở khác trên cùng thread (`UC22`). |
| **`M04.JourneyStepExecutedOrHeld`** (`C04`) | `C04`: Đồng bộ ngữ cảnh bước chăm sóc tự động theo hành trình đã gửi hoặc đang giữ (`HELD`) gắn với hội thoại/khách hàng trên `M03` để CS nắm lịch sử chạm tự động (`M04_JOURNEY`) mà không mở hoặc dừng nhầm đồng hồ `SLA_Episodes` của hội thoại hai chiều (`M03-AC02`). |
| **`M06.AiDraftLifecycleUpdated`** (`C06`) | `C06`: Luồng ghi nội dung nháp phản hồi sạch Markdown Zero-Click (`INT28`) vào **`M03.Conversation_Drafts`** cá nhân của đúng **`author_principal_id = reviewer_principal_id`** (`bcc_blocked = true`, qua hàm `SECURITY DEFINER` kiểm soát quyền khớp RLS cá nhân) kèm màn hình Preview chỉ diễn ra tại bước **`APPLY_REVIEWED_DRAFT`** thông qua cổng công khai **`C03-P06 UpsertAiApprovedConversationDraft`** (`Allowed Caller: M06 SERVICE_PRINCIPAL` only, truyền `ai_draft_approval_token` để `M03` xác thực sống qua `C06-P04` với `caller_module = 'M03'` & `caller_computed_payload_sha256` — `[PROPOSED]`, `GM5-04`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT`); còn sự kiện Outbox sạch PII `M06.AiDraftLifecycleUpdated` (không chở plaintext hay token) chỉ dùng để `M03` đồng bộ trạng thái/dấu vết hiển thị khi `draft_status == 'APPLIED' AND applied_target_module == 'M03'` (không nạp sớm ở `ACCEPTED`); **tuyệt đối giữ cấm `M06` gọi `C03-P03 SendScopedMessageFromDomain` hoặc `M19`**. |

---

## 4. Chính sách Tương thích, Guardrails & Conformance Tests

1. **Tương thích ngược (`Backward Compatibility`):** Trong toàn bộ dòng `1.x`, các consumer phải bỏ qua các field mới (unknown fields) trong `payload` sự kiện và `QueryAuthorizedConversationContext`; `M03` tuyệt đối không xóa hoặc đổi kiểu trường bắt buộc đã khóa.
2. **Safe Default Pilot (`GM-09A`) & Tuân thủ GAP Fail-Closed (`GAP-M03-01..05`):**
   - Khi `GAP-M03-01` chưa đóng (`MVP SL02` theo `GM-07`): auto-routing tắt, đẩy về `Unassigned Queue` để `Claim CAS` thủ công.
   - Với `GAP-M03-02` (`GM-09A`, `[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`): nạp sẵn Safe Default Pilot qua `M23.Policy_Versions` đặt **`FRT` Inbox giờ hành chính `= 15 phút`** (khi `M23.System_Calendars = ACTIVE`); nếu một Workspace chưa kích hoạt policy version (`DRAFT`), giữ `Fail-Closed`: `sla_policy_status = PENDING_POLICY`, `due_at = null`, không phát `M03.ResponseTargetBreached`.
   - Với `GAP-M03-03` (`GM-09A`, `[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`): nạp sẵn Safe Default Pilot qua `M23.Policy_Versions` dừng đồng hồ `FRT / NRT` ngay khi kênh trả về **`ACCEPTED / SENT`**, và đặt **`reopen_window_hours = 24 giờ`** cho Chat/Zalo/Messaging (`ZALO | FACEBOOK | TELEGRAM`) cùng **`72 giờ`** cho `EMAIL` (nối tiếp `AUTO_CONTINUED_SINGLE_SUBJECT` kèm phát `opened_sla_episode_id` khi chỉ có 1 subject hợp lệ; nếu đa subject, quá cửa sổ hoặc policy ở `DRAFT` thì vào `REOPEN_REVIEW_PENDING` kèm `TRIAGE_PLACEHOLDER` mới — `Q02`).
   - Khi `GAP-M03-04` chưa đóng: `EXTERNAL_SYNC = DISABLED`, vận hành 100% `CRM_NATIVE_SSOT`.
   - Khi `GAP-M03-05` chưa đóng (`GM-07`): VoIP Callbar live & tự xóa `Conversation_Drafts` TTL tắt qua Feature Flag.
3. **Contract Conformance Tests (`Not Run — Documentation-Only`):** Áp dụng bộ kiểm thử hợp đồng `C03-T01A..C03-T09` liên thông với `§6.2` của `M03` (tách riêng `200 OK` vs `409 Conflict` theo `INV-28`).

| Mã Test | Mục tiêu kiểm chứng bề mặt `C03` | Điều kiện kích hoạt & Assertion kỳ vọng | Build | Actual | Status / Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `C03-T01A` | `TriageConversationSubject` thắng CAS (`200 OK`) trên `PENDING_TRIAGE / REOPEN_REVIEW_PENDING` & giữ `origin_occurred_at` | Chuyển `PENDING_TRIAGE` hoặc `REOPEN_REVIEW_PENDING -> CLASSIFIED` đúng `expected_conversation_version`, `episode_no` & `client_request_id` UUID; trả `200 OK`, `origin_occurred_at` không đổi, phát `M03.ConversationTriaged` kèm `episode_no` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T01B` | `TriageConversationSubject` đụng độ đồng thời (`409 CONVERSATION_VERSION_CONFLICT`) | Request thứ hai dùng `expected_conversation_version` cũ ngay sau `C03-T01A`; trả `409 CONVERSATION_VERSION_CONFLICT`, không ghi đè hoặc nhân đôi `SLA_Episodes` (`INV-28`) | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T02` | `LinkOrUnlinkBusinessSubject` kiểm `expected_conversation_version`, khóa `F07` & chặn `INTERNAL_NOTE` | `LINK_MESSAGES` 1 tin `RESPONSE_TO` đóng đồng thời `FRT + PROMISED_UPDATE` theo `(tenant_id, workspace_id, message_id, sla_episode_id)`; `INTERNAL_NOTE` làm `RESPONSE_TO` trả `422 INVALID_INTERNAL_NOTE_LINK`; lệch version trả `409` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T03A` | `SendScopedMessageFromDomain` hợp lệ (`200 OK`, `INV-28`) với `ASSIGNEE_MATCH / LINKED_SUBJECT_OWNER / SUPERVISOR_OVERRIDE` | Khớp `(expected_conversation_version, expected_assignment_version, expected_episode_no)` cho cả CS (`ASSIGNEE_MATCH`), Sales Owner Lead/Deal mở (`LINKED_SUBJECT_OWNER`) và Supervisor (`SUPERVISOR_OVERRIDE`); truyền `send_authority_mode` vào `domain_send_guard` của `C19.EnqueueOutboundIntent`; `Lead/Deal Owner` ghi `INTERNAL_NOTE` không bị chặn `409` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T03B` | `SendScopedMessageFromDomain` chặn stale tab (`409`), hủy trước socket (`S02`) & chặn `422` (`Q01`, `GM-04`, `F09`) | Lệch `expected_assignment_version` / `expected_episode_no` trả `409 STALE_ASSIGNMENT_OR_EPISODE_VERSION` giữ nguyên nháp; lệch `expected_permission_version < db_version` trả `409 AUTH_PERMISSION_VERSION_STALE` (`> db_version` trả `401`); đổi assignee trước mở socket chuyển `CANCELLED_BEFORE_SEND`; trộn `"Provisional #..."` / suppress / file bẩn trả `422` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T04A` | `TransferConversationOwnership` 2-pha CAS thắng (`200 OK`) từ `M14-F06` gồm cả dormant `RESOLVED` (`Q04`) | Quét `ListOpenConversationsForPrincipal(include_resolved_dormant = true)` và chuyển cả hội thoại `OPEN` lẫn dormant `RESOLVED` đúng `expected_assignment_version`; trả `200 OK`, `remaining_open_count = 0` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T04B` | `TransferConversationOwnership` 2-pha CAS lệch version (`409 Conflict`, `INV-28`) | Request song song dùng `expected_assignment_version` cũ; tách rành mạch `409` vào `conflict_items` kèm `current_assignment_version`, không tự ghi đè sở hữu mới | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T05` | `QueryAuthorizedConversationContext` trả đủ versions, `active_sla_episodes[]`, `source_mode/processing_mode` & Masking (`F08`, `Q06`) | Trả đủ `conversation_version`, `assignment_version`, `current_episode_no`, `active_sla_episodes[]` và `messages[].(source_mode, processing_mode)`; ngoài scope trả `404`; `Unassigned Queue` đặt `masking_applied = true`; ẩn `EMAIL_BCC`; chặn `PORTAL_CLIENT` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T06` | `Lane 2` Outbox `Redact-Before-Insert`, `M24-F06` refresh & `GAP-M03-02` Fail-Closed | Inspect toàn bộ payload 6 event bọc `M03EventEnvelope`: không chứa phone/email/body thô; `Resolve / Close / Unlink` phát sự kiện làm mới `M24-F06`; khi `sla_policy_status = PENDING_POLICY`, không phát `M03.ResponseTargetBreached` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T07` | `Q02` Thread/Episode sau `CLOSED` (`opened_sla_episode_id`) & `Q03` `Message_Revisions` context-only edit | Cùng `provider_thread_id` sau `CLOSED` mở `episode_no + 1` (nhánh `AUTO_CONTINUED_SINGLE_SUBJECT` phát kèm `opened_sla_episode_id` trên `M03.MessageReceived`); `EDITED` mang `revision_no >= 2` + `has_unreviewed_edit = true` không tạo Lead/mở lại SLA | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T08` | Chuẩn hóa `GM-01..03`: `5` kênh P0 không còn `Website Livechat` trong enum, `client_request_id` UUID, nhãn `M16_PROJECT_DELIVERY \| M13_APPOINTMENT` & `APPOINTMENT` | Xác nhận toàn bộ schema/event P0 chỉ nhận `ZALO\|FACEBOOK\|TELEGRAM\|EMAIL\|VOICE_CALL`, từ chối `400` khi `client_request_id` không phải UUID, và ánh xạ chính xác `APPOINTMENT` / `M16_PROJECT_DELIVERY` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `C03-T09` | `C03-P06 UpsertAiApprovedConversationDraft`, `C03-P05 (M12)` & tắt tuyến `M04_JOURNEY` trên `C03-P03` ở `SL06–SL07` (`GM5-02`, `GM5-04`, `AUD-W5-C09`, `AUD-W5-L02`) | `M06 SERVICE_PRINCIPAL` gọi `C03-P06` vượt `C06-P04` (`caller_module = 'M03'`, `caller_computed_payload_sha256`, `CONVERSATION` + `expected_conversation_row_version`) -> upsert `M03.Conversation_Drafts` cho đúng `author_principal_id = reviewer_principal_id` với `bcc_blocked = true` qua hàm `SECURITY DEFINER` khớp RLS cá nhân (`outbound_dispatch_triggered = false`, `0` gọi `C03-P03`/`M19`); caller ngoài `M06` trả `403`, stale version / `INVALIDATED_TOCTOU` / lệch `request_hash` trả `409`, token hết hạn/giả trả `422`; `C03-P05` chấp nhận `requester_domain = 'M12'`; `C03-P03 (caller_module = 'M04_JOURNEY')` bị từ chối `422` ở `SL06–SL07` trong khi giữ nguyên đối xứng sự kiện `M03.MessageDeliveryOrReadRecorded <-> M04` và `M04.JourneyStepExecutedOrHeld <-> M03` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
