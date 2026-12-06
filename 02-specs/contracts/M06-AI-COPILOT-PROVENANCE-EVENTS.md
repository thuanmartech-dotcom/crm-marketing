# CONTRACT-M06-AI-COPILOT-PROVENANCE-EVENTS — Hợp đồng Công khai Trợ lý AI Có Kiểm soát (`C06`)

> Hợp đồng công khai dùng chung cho **Module `M06` (`AI Co-Pilot Có Kiểm soát: Tóm tắt, STT, Chấm điểm Giải thích được, RAG & Soạn nháp`)** (`Documentation-Only`). Định nghĩa bề mặt giao tiếp chuẩn giữa `M06` (Producer) và các module tiêu thụ xuyên Wave 1–5; không sao chép trực tiếp dòng DB nội bộ vào DTO công khai và bảo toàn `0` bytes sửa đổi lên `Master v1.9` (đã đồng bộ 2 chiều hoàn tất với `C16`/`M16` tại Bước `20b` qua `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`).

---

## 1. Thông tin & Đặc tả Tổng quát (`12` Phần Bắt buộc)

- **Contract ID & Version:** `CONTRACT-M06-AI-COPILOT-PROVENANCE-EVENTS-v1.0` (`schema_version: "1.0"`)
- **Producer Owner:** `M06` ([M06-AI-COPILOT-GOVERNED.md](../modules/M06-AI-COPILOT-GOVERNED.md))
- **Consumers:** `M01`, `M02`, `M03`, `M04`, `M07`, `M11`, `M12`, `M14`, `M15`, **`M16` ([C16](M16-TASK-CORE-COMMANDS.md) — 2-Way Synced Step 20b — `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)**, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)**, `M20`, `M23`, `M24`
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Source Requirements:** `Master v1.9` (`3.5 L679–L746`: `FR11..13`, `M06-F01..08`, `M06-AC01..03`; `FR37 L1365–L1371`; `UC03/14/19`; `6.3/6.4/6.5/6.8 L3147–L3257`; `CR14`, `INT23`, `INT26`, `INT27`, `INT28`, `OC20`, `RV17`, `RV19`, `RV20`, `U17`, `U22`, `WF-U04`), `ADR-002..009`, `INV-01..28`
- **Decision_Ref:** `DEC-20261205-WAVE5-GRILL-ME (GM5-01, GM5-04, GM5-06, GM5-08); OWNER-SIGNOFF-WAVE5-REVIEWED-20261205; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; DEC-20261204-M06-GRILL-ME; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `4/4` cụm Wave 5 tại Phiên 2 ngày `2026-12-05` theo `DEC-20261205-WAVE5-GRILL-ME` & `OWNER-SIGNOFF-WAVE5-REVIEWED-20261205` sau Fresh-Context Re-Audit độc lập `Model: "inherit"` đạt **`0 CRITICAL | 0 HIGH`**; đồng bộ additive 2 chiều với Wave 1–5 qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT` & `CR-20261205-WAVE5-REAUDIT-HOTFIX` với `[PENDING-BACKSYNC] = 0`, `0` chạm `00-master/` & `SL01/M16/C16`; tham số chính sách AI giữ `Fail-Closed` chờ `Luồng C v5`; mọi sửa đổi sau mốc này bắt buộc đi qua OpenSpec `CR-*`; `application_tests: Not Run`)*
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v5)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Approved_At:** `2026-12-05`
- **Breaking-Change Policy:** Chỉ mở rộng additive trong cùng major version `1.x` (thêm field nullable/optional, giá trị enum mở rộng hoặc sự kiện mới); mọi thay đổi phá vỡ phải nâng major version, hỗ trợ dual-consume và đi qua `OpenSpec CR-*` cho toàn bộ Consumer chịu ảnh hưởng.

| Phần | Quy chuẩn bắt buộc |
|---|---|
| `Meaning` | Chuẩn hóa 8 cổng công khai (`C06-P01..P08`) và 6 sự kiện miền (`M06.*`) quản trị trọn vòng đời Trợ lý AI Có Kiểm soát: kiểm quyền nguồn 2 lớp (`C14`), cổng DLP/Vendor/`Placeholder_Vault` đa nguồn `source_segments[]` (`C20-P02`), thực thi bất đồng bộ STT/LLM trên `Lane 3` dưới fencing `INV-26`, chấm điểm Lead giải thích được `0–100` (`RULE_V1` thuần PG dưới `ENABLE_M06_RULE_SCORING_P1`), Hybrid RAG `PG-First` 2 lớp ACL (`AI_Knowledge_Chunks` mở tại `SL07B`), duyệt đơn lẻ tách `SINGLE_HUMAN_REVIEWER` vs `PENDING_DUAL_APPROVAL` (`M23-F04`) ký `ai_draft_approval_token` khóa 7 yếu tố TOCTOU áp dụng qua `C16`/`C02-P07`/`C03-P06`, chặn Prompt Injection/0 mutating tools, và vận hành Quota/Circuit Breaker/Kill-Switch (`SL06: 0 bảng OFF`; `SL07A: +8 bảng [ENABLE_M06_RULE_SCORING_P1 + ENABLE_M06_AI_COPILOT_P1]`; `SL07B: +1 bảng AI_Knowledge_Chunks [ENABLE_M06_RAG_KNOWLEDGE_P1 = OFF ở SL07A]`; `P2: +1 bảng AI_Model_Backtest_Runs OFF`). |
| `Actor/scope` | Chỉ `USER` trên `AGENCY workspace` và `SERVICE_PRINCIPAL` (`M06_AI_SERVICE_PRINCIPAL` với thuộc tính `AI_AGENT` trên `M14.Service_Principals`, hoặc domain caller nội bộ `M14/M16/M02/M03/M18/M23`) sau khi `M14.BindDbTransactionContext` gắn đủ 6 GUC (`ADR-002`); áp dụng giao quyền 2 lớp `acting_user ∩ M06_AI_SERVICE_PRINCIPAL`; **chặn cứng `PORTAL_CLIENT -> 404 RESOURCE_NOT_FOUND_OR_DENIED`** và cấm tuyệt đối truy xuất `M22` HRM (`Master 6.8`). |
| `Preconditions` | Phân pha `GM5-08` (`DEC-20261205-WAVE5-GRILL-ME`): `C06-P05 (RULE_V1)` yêu cầu **`ENABLE_M06_RULE_SCORING_P1 = ON`** (`SL07A`, thuần PG — `0` token, `0` vendor, `0` chờ `TIA 60 ngày`); `C06-P01..P04, P07` (Pilot STT/Summary/Draft) yêu cầu **`ENABLE_M06_AI_COPILOT_P1 = ON`** (`SL07A`), `M20.Processing_Records = ACTIVE`, `M20.Vendor_Data_Flows = APPROVED` (`[OPEN-GAP: GAP-M20-07]`), `M23.Policy_Versions = ACTIVE` (`[OPEN-GAP: GAP-M06-01]`, `[OPEN-GAP: GAP-M06-02]`, `[OPEN-GAP: GAP-17]`), `AI_Prompt_And_Model_Configs = ACTIVE`; `C06-P06` (RAG `AI_Knowledge_Chunks`) yêu cầu **`ENABLE_M06_RAG_KNOWLEDGE_P1 = ON`** (khóa `OFF` ở `SL07A`, mở ở **`SL07B`** sau khi `ADR-010` chốt `pgvector` & `M15.Learning_Items` đủ bài học sạch); trả `422 AI_CAPABILITY_DISABLED` khi cờ tương ứng `OFF` (`SL06` cả `4` cờ `OFF`), `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` khi `MAINTENANCE_COMPLIANCE_LOCK` hậu DR đang đóng (`INT26`), và yêu cầu quyền sống `C14 (AI_RETRIEVE / GUARDED_EXECUTION)`. |
| `Input` | `actor_id`, `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id` do server suy ra từ 6 GUC tin cậy (không tin payload client tự khai); mọi request tạo/duyệt/quản trị (`C06-P02`, `C06-P03`, `C06-P07` và `C06-P05.override_request`) bắt buộc `idempotency_key` + `request_hash` (`char(64)`), `correlation_id`, `expected_permission_version`; `C06-P03` nhận `edited_draft_payload_jsonb?` (cho phép `edited_draft_content_sha256` & `target_resource_version` nullable khi `REJECT_DRAFT`); `C06-P04` nhận `caller_computed_payload_sha256` (`char(64) NN`) và cho phép `current_target_resource_*` nullable khi `caller_module == 'M16'` tạo Task mới; chi tiết Compact Field-Map JSON tại Mục `2`. |
| `Output` | DTO công bố đã qua kiểm quyền sống và hậu xử lý tước ảnh/URL Markdown ngoài allowlist (`CVE-2025-32711`), kèm đầy đủ provenance (`model_id`, `prompt_template_version`, `source_snapshot_versions_hash`, `citations[]`, `unverified_commercial_fields[]`, `approved_canonical_payload_digest`, `coverage_pct`, `unknown_factors[]`, `idempotent_replay`, `schema_version = "1.0"`). |
| `Errors` | `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 AUTH_RBAC_FORBIDDEN / AI_TOOL_ACTION_FORBIDDEN / MAKER_CHECKER_VIOLATION`, `404 RESOURCE_NOT_FOUND_OR_DENIED` (Non-Disclosure cho mọi `PORTAL_CLIENT` và cross-workspace `OC20/U17`), `409 IDEMPOTENCY_PAYLOAD_CONFLICT / STALE_ROW_VERSION / AUTH_PERMISSION_VERSION_STALE / AI_DRAFT_APPROVAL_INVALIDATED_RECHECK_REQUIRED` (bảo toàn Draft), `410 VAULT_TOKEN_EXPIRED`, `422 AI_CAPABILITY_DISABLED / PREDICTIVE_CAPABILITY_DISABLED_P2 / VENDOR_TRANSFER_POLICY_BLOCKED / PROHIBITED_DATA_CLASS_INCLUDED / UNVERIFIED_COMMERCIAL_FIELDS_REQUIRED / BULK_AI_APPROVAL_FORBIDDEN / HOLDOUT_EVAL_REQUIRED`, `503 AI_DEGRADED_MANUAL_FALLBACK / MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`. |
| `Concurrency` | Mutation đồng bộ dùng `expected_version` + `expected_permission_version` CAS (`409` khi thua); worker nền `AI_Inference_Jobs` trên `M24-F07 Lane 3` dùng 6 cột `lease_token` CAS 3 pha (`Claim` -> `Micro-commit Pre-Socket` đủ `lease_token`, `lease_owner_id`, `lease_expires_at > now()`, `cancel_requested_at IS NULL`, `DISPATCHING` khớp `ADR-005#L38` -> `Pha 3 Result Commit`) cùng Bảng Quyết định Reaper 8 Nhánh (`INV-26`, `http_attempted_at IS NOT NULL -> UNKNOWN_OUTCOME`, đóng bằng `C06-P07 RECONCILE_UNKNOWN_JOB`); scrub PII trên `AI_Drafts` & `AI_Call_Transcripts` dùng `Lane 3 SELECT ... FOR UPDATE` (`INV-27`). |
| `Idempotency` | Khóa `UNIQUE (tenant_id, workspace_id, idempotency_key)` + kiểm tra `request_hash` (cùng key + cùng hash -> `200 OK` `idempotent_replay = true`; cùng key + khác hash -> `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `INV-28`); áp dụng đích gắn `applied_operation_key` chống ghi đè/tạo lặp; tiêu thụ sự kiện idempotent theo `(event_id)` hoặc `deletion_ledger_id` (`redacted_deletion_ledger_ids uuid[]`). |
| `Transaction` | Toàn bộ thay đổi trạng thái domain (`AI_Inference_Jobs`, `AI_Drafts`, `AI_Draft_Approvals_And_Applications`, `AI_Lead_Scores`, `AI_Prompt_And_Model_Configs`) + ghi sổ `Nhóm C` + ghi `M23-F12.Internal_Outbox_Events` (`Lane 2`) nằm trong **1 giao dịch PostgreSQL nguyên tử** (`INV-06`, `ADR-005`); mọi lời gọi HTTP ra LLM/STT Adapter chỉ diễn ra **sau commit** ở `Lane 3`; áp dụng đích chỉ đi qua `C16`, `C02-P07 CreateAiApprovedActivity` và `C03-P06 UpsertAiApprovedConversationDraft` (tuyệt đối không gọi `C03-P03`/`M19`). |
| `Compatibility` | Mọi Published Event mang `schema_version = "1.0"`; Consumer bỏ qua an toàn các trường optional mới; `M05` Case Study (`C05-P01`) được tiêu thụ tùy chọn chỉ khi `ENABLE_M05_ADVOCATE_REVIEWS_P2 = ON` (`0` phụ thuộc cứng `P2`); các sự kiện `M16.*` (`M16.TaskCreated`, `M16.TaskCompleted`) và kiểm khớp `C06-P04` cho `C16` đã được **đồng bộ 2 chiều hoàn tất (`2-Way Synced Step 20b — CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)**. |
| `Audit/privacy` | Mọi hành động mang `correlation_id`, `acting_user_principal_id`, `c20_decision_id`; 2 bảng `Nhóm C` (`AI_Usage_And_Quota_Ledger`, `AI_Evaluations_And_Guard_Events`) áp dụng `Redact-Before-Insert` (cấm PII thô `NFR11`); `AI_Drafts` & `AI_Call_Transcripts` thực thi `INV-27` (giữ bất biến `draft_payload_jsonb` & `content_sha256` gốc, lưu bản sửa Reviewer ở `reviewed_payload_jsonb` & `reviewed_content_sha256`, scrub đồng thời cả `2` cột payload và tính riêng `redacted_content_sha256` + `active_legal_hold_ids[]` + `pending_erasure_ledger_ids[]`); `AI_Knowledge_Chunks` thực thi **`DELETE` vật lý** khi Erasure ngoài `Legal_Hold` & `is_active = false, archived_at = now()` khi supersede/revoke (`Master L3180, L3194`); `Placeholder_Vault` gắn chính xác nguồn qua `source_segments[]` (`C20-P02`) và giữ cứng `vault.actor_id == caller_id` tại `C20-P02B` (`Reviewer != acting_user` giữ `[PII_REDACTED]` trong draft & xem nguồn gốc bằng quyền `C14` của chính Reviewer, `[OPEN-GAP: GAP-M20-06]`). |
| `Tests` | `18` ca kiểm thử hợp đồng `C06-CT01..C06-CT18` (Mục `4`) bao phủ Positive, Negative, Replay `200 OK`, Race/TOCTOU `409 Conflict` (`INV-28`), Prompt Injection `U22/INT28`, Reaper `INV-26`, Erasure đa chủ thể `INV-27` và DR Fence `INT26`; toàn bộ giữ **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Cổng / Lệnh (`8` Ports `C06-P01..P08` — Compact Field-Map JSON + Ví dụ)

### 2.1. `C06-P01 QueryAuthorizedAiArtifactsAndProvenance` (`Query`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required, trusted from 6-GUC M14)",
  "workspace_id": "uuid (required, AGENCY workspace only; PORTAL_CLIENT -> 404)",
  "acting_user_principal_id": "uuid (required, trusted from M14)",
  "expected_permission_version": "integer (required, bigint >= 1)",
  "artifact_type": "string (required, AI_DRAFT | AI_CALL_TRANSCRIPT | AI_LEAD_SCORE | AI_INFERENCE_JOB)",
  "target_resource_type": "string | null (optional, LEAD | DEAL | CONVERSATION | CALL_SESSION | TICKET | QUOTE | STRATEGY_BRIEF | TASK)",
  "target_resource_id": "uuid | null (optional filter)",
  "artifact_id": "uuid | null (optional direct lookup)",
  "include_detokenized_preview": "boolean (optional, default false; true triggers C20-P02B live check enforcing vault.actor_id == caller_id — when Reviewer != acting_user, draft keeps [PII_REDACTED] and Reviewer views original source via own live C14 ACL)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "items": [
    {
      "artifact_id": "uuid (required)",
      "artifact_type": "string (required)",
      "status": "string (required)",
      "model_id": "string | null (required for LLM/STT artifacts)",
      "prompt_template_version": "string | null",
      "source_snapshot_versions_hash": "string | null (char(64))",
      "citations": [
        {
          "source_module": "string (required)",
          "source_resource_type": "string (required)",
          "source_resource_id": "uuid (required)",
          "source_version_sha256": "string (required, char(64))",
          "excerpt_anchor": "string (required, e.g. start_ms..end_ms or chunk_index)"
        }
      ],
      "unverified_commercial_fields": [
        {
          "field_name": "string (required)",
          "extracted_value_masked": "string (required)",
          "requires_explicit_human_verification": "boolean (required, true for money/date/negation)",
          "warning_reason": "string (required)"
        }
      ],
      "bopla_projection_tier": "string (required, AGENCY_SCOPED_STANDARD | MASKED_BY_BOPLA)",
      "row_version": "integer (required >= 1)",
      "created_at": "string (required, ISO-8601 UTC)"
    }
  ],
  "total_count": "integer (required >= 0, scoped strictly by live C14 ACL)",
  "schema_version": "string (required, 1.0)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "acting_user_principal_id": "33333333-3333-4333-8333-333333333333",
  "expected_permission_version": 14,
  "artifact_type": "AI_DRAFT",
  "target_resource_type": "CALL_SESSION",
  "target_resource_id": "44444444-4444-4444-8444-444444444444",
  "artifact_id": null,
  "include_detokenized_preview": true,
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.2. `C06-P02 RequestAiDraftOrTranscriptionJob` (`Command`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required, trusted from 6-GUC M14)",
  "workspace_id": "uuid (required, AGENCY only)",
  "acting_user_principal_id": "uuid (required, trusted from M14)",
  "expected_permission_version": "integer (required, bigint >= 1, GUARDED_EXECUTION)",
  "task_type": "string (required, CALL_TRANSCRIBE_SUMMARY | CONVERSATION_SUMMARY | REPLY_DRAFT | TASK_DRAFT | RAG_ANSWER | DISCOVERY_OR_SOW_SUGGEST)",
  "purpose_code": "string (required, matches active M20.Processing_Records purpose)",
  "source_refs": [
    {
      "source_module": "string (required, M02 | M03 | M05 | M07 | M11 | M12 | M15 — M22 forbidden)",
      "resource_type": "string (required, matches C14 resource_type)",
      "resource_id": "uuid (required)",
      "expected_version_or_sha256": "string (required)",
      "payload_provenance": "string (required, INTERNAL_SYSTEM | CUSTOMER_MESSAGE | EXTERNAL_ATTACHMENT_TEXT)"
    }
  ],
  "target_resource": {
    "resource_type": "string (required, LEAD | DEAL | CONVERSATION | CALL_SESSION | TICKET | QUOTE | STRATEGY_BRIEF | TASK)",
    "resource_id": "uuid (required)",
    "target_resource_version": "integer (required, bigint >= 1)"
  },
  "user_instruction_text": "string | null (optional, max 2000 chars, never overrides system prompt)",
  "idempotency_key": "string (required, 1..128 chars, scoped per workspace_id)",
  "request_hash": "string (required, char(64) — canonical SHA-256 of request payload for INV-28 idempotency conflict check)",
  "correlation_id": "uuid (required)"
}
```

> **Quy tắc Đa nguồn (`source_segments[]`) sang `C20-P02` (`GM5-04`, `DEC-20261205-WAVE5-GRILL-ME`):** Khi `source_refs[]` chứa nhiều tài nguyên nguồn, `M06` ánh xạ đầy đủ sang mảng **`source_segments[]`** (`[{source_resource_type, source_resource_id, payload_text_or_ref, payload_provenance}]`) trong **1 lượt gọi `C20-P02 EvaluateVendorAndAiTransfer` duy nhất** để mỗi token `[PII_<CLASS>_<N>]` trong `M20.Placeholder_Vault` được gắn chính xác `(source_resource_type, source_resource_id)` phục vụ hậu kiểm sống `C20-P02B` + `M14` (`INT23`). Khi `task_type IN ('RAG_ANSWER', 'DISCOVERY_OR_SOW_SUGGEST')` mà cờ `ENABLE_M06_RAG_KNOWLEDGE_P1 = OFF` (`SL07A`), cổng trả `422 AI_CAPABILITY_DISABLED`.

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "inference_job_id": "uuid | null (null when job_status == BLOCKED_FALLBACK_MANUAL — no AI_Inference_Jobs row created)",
  "job_status": "string (required, QUEUED | BLOCKED_FALLBACK_MANUAL — port response status)",
  "c20_decision_id": "uuid | null (null when blocked before C20-P02 gate)",
  "untrusted_data_fenced": "boolean (required)",
  "fallback_manual_mode": "string | null (non-null when blocked or degraded)",
  "assigned_lane": "string (required, LANE_3_HEAVY_BATCH_BACKFILL)",
  "idempotent_replay": "boolean (required)",
  "queued_at": "string (required, ISO-8601 UTC)",
  "schema_version": "string (required, 1.0)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "acting_user_principal_id": "33333333-3333-4333-8333-333333333333",
  "expected_permission_version": 14,
  "task_type": "CALL_TRANSCRIBE_SUMMARY",
  "purpose_code": "SALES_CALL_NOTE_ASSIST",
  "source_refs": [
    {
      "source_module": "M03",
      "resource_type": "CALL_SESSION",
      "resource_id": "44444444-4444-4444-8444-444444444444",
      "expected_version_or_sha256": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
      "payload_provenance": "CUSTOMER_MESSAGE"
    }
  ],
  "target_resource": {
    "resource_type": "LEAD",
    "resource_id": "66666666-6666-4666-8666-666666666666",
    "target_resource_version": 3
  },
  "user_instruction_text": "Tóm tắt nhu cầu, ngân sách và ngày hẹn tiếp theo",
  "idempotency_key": "m06-job-call-4444-v1",
  "request_hash": "c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.3. `C06-P03 ReviewAndApplyAiDraft` (`Command`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required, trusted from 6-GUC M14)",
  "workspace_id": "uuid (required, AGENCY only)",
  "reviewer_principal_id": "uuid (required, trusted from M14, must hold target action authority)",
  "reviewer_permission_version": "integer (required, bigint >= 1, GUARDED_EXECUTION)",
  "draft_id": "uuid (required, single draft only — bulk forbidden INV-25)",
  "action": "string (required, ACCEPT_DRAFT | REJECT_DRAFT | APPLY_REVIEWED_DRAFT)",
  "expected_draft_version": "integer (required, bigint >= 1)",
  "edited_draft_payload_jsonb": "object | null (optional — Reviewer-edited draft payload persisted into AI_Drafts.reviewed_payload_jsonb while keeping original draft_payload_jsonb & content_sha256 immutable per INV-27)",
  "edited_draft_content_sha256": "string | null (char(64); required for ACCEPT_DRAFT | APPLY_REVIEWED_DRAFT, nullable when action == REJECT_DRAFT — canonical JSON SHA-256 of edited_draft_payload_jsonb or original AI draft)",
  "target_resource_version": "integer | null (bigint >= 1; required for ACCEPT_DRAFT | APPLY_REVIEWED_DRAFT, nullable when action == REJECT_DRAFT)",
  "recipient_list_sha256": "string | null (required for REPLY_DRAFT)",
  "attachment_hashes_sha256": "string | null (required when attachments present)",
  "consent_epoch_ref": "string | null (required for REPLY_DRAFT)",
  "human_verified_commercial_fields": [
    {
      "field_name": "string (required)",
      "confirmed_value": "string (required)",
      "verified_by_human": "boolean (required, must be true)"
    }
  ],
  "rejection_reason_code": "string | null (required when action == REJECT_DRAFT)",
  "apply_target_mode": "string | null (C16_TASK_DRAFT [C16] | M02_ACTIVITY_DRAFT [C02-P07 CreateAiApprovedActivity] | M03_CONVERSATION_DRAFT [C03-P06 UpsertAiApprovedConversationDraft] — C03-P03/M19 strictly forbidden)",
  "idempotency_key": "string (required, 1..128 chars)",
  "request_hash": "string (required, char(64) — canonical SHA-256 of request payload for INV-28 idempotency conflict check)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "draft_id": "uuid (required)",
  "draft_status": "string (required, PENDING_DUAL_APPROVAL | ACCEPTED | APPLIED | REJECTED | APPLY_FAILED_CONFLICT)",
  "approval_mode": "string (required, SINGLE_HUMAN_REVIEWER | DUAL_APPROVAL_M23_F04)",
  "draft_row_version": "integer (required, bigint >= 1)",
  "draft_preserved_on_conflict": "boolean (required, always true on 409)",
  "ai_draft_approval_token": {
    "approval_request_id": "uuid | null (ref M23-F04 for DUAL_APPROVAL_M23_F04 or M06 approval record)",
    "draft_id": "uuid (required)",
    "draft_content_sha256": "string (required, char(64) — equals COALESCE(reviewed_content_sha256, content_sha256))",
    "signed_verification_token": "string | null (server-signed over COALESCE(reviewed_content_sha256, content_sha256); non-null ONLY when ACCEPTED/APPLIED; null when PENDING_DUAL_APPROVAL or REJECTED)"
  },
  "applied_target_module": "string | null (M16 [C16] | M02 [C02-P07] | M03 [C03-P06])",
  "applied_target_ref_id": "uuid | null",
  "idempotent_replay": "boolean (required)",
  "processed_at": "string (required, ISO-8601 UTC)",
  "schema_version": "string (required, 1.0)"
}
```

> **Quy tắc Tách Luồng Duyệt, `INV-27` & Áp dụng Đích (`GM5-04`, `DEC-20261205-WAVE5-GRILL-ME`):**
> - **Bất biến gốc (`INV-27`):** `edited_draft_payload_jsonb` (nếu có) được lưu vào `AI_Drafts.reviewed_payload_jsonb` và băm vào `AI_Drafts.reviewed_content_sha256`, **giữ nguyên vĩnh viễn `draft_payload_jsonb` & `content_sha256` gốc**; `ai_draft_approval_token` ký trên **`COALESCE(reviewed_content_sha256, content_sha256)`**.
> - **Tách luồng duyệt:** Luồng tác nghiệp thường **`SINGLE_HUMAN_REVIEWER`** chuyển `DRAFT_READY -> ACCEPTED` và cấp `ai_draft_approval_token` ngay sau khi Reviewer xác nhận đủ `INT27`; luồng ngoại lệ cần duyệt kép **`M23-F04`** chuyển `DRAFT_READY -> PENDING_DUAL_APPROVAL` (`signed_verification_token = null`) và chỉ chuyển `ACCEPTED` + cấp token sau `M23.ApprovalDecisionRecorded (APPROVED)`.
> - **Đích áp dụng chính danh:** Khi `APPLY_REVIEWED_DRAFT`, `M06` tự kiểm sống `target_resource_version` của `M02`/`M03` rồi chỉ gọi **`C16.CreateTaskByBusinessKey`**, **`C02-P07 CreateAiApprovedActivity`** (ghi `M02.Activities (activity_type = 'AI_DRAFT')`, ánh xạ `AI_Drafts.draft_type -> C02-P07.ai_draft_payload.draft_kind`: `CALL_SUMMARY -> CALL_SUMMARY`, `CONVERSATION_SUMMARY -> DEAL_NOTE`, `DISCOVERY_SUGGESTION -> FOLLOWUP_SUGGESTION`; cấm tự đổi `Leads.status`/`Deals.stage_code`) hoặc **`C03-P06 UpsertAiApprovedConversationDraft`** (ghi cá nhân `M03.Conversation_Drafts`, cấm tuyệt đối gọi `C03-P03`/`M19`); cả `3` cổng đích xác thực sống qua `C06-P04`.

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "reviewer_principal_id": "33333333-3333-4333-8333-333333333333",
  "reviewer_permission_version": 14,
  "draft_id": "77777777-7777-4777-8777-777777777777",
  "action": "ACCEPT_DRAFT",
  "expected_draft_version": 1,
  "edited_draft_payload_jsonb": {
    "title": "Follow-up bao gia goi Performance Ads 30 trieu",
    "budget_amount": "30000000 VND"
  },
  "edited_draft_content_sha256": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
  "target_resource_version": 3,
  "recipient_list_sha256": null,
  "attachment_hashes_sha256": null,
  "consent_epoch_ref": null,
  "human_verified_commercial_fields": [
    {
      "field_name": "budget_amount",
      "confirmed_value": "30000000 VND",
      "verified_by_human": true
    }
  ],
  "rejection_reason_code": null,
  "apply_target_mode": "C16_TASK_DRAFT",
  "idempotency_key": "m06-review-7777-v1",
  "request_hash": "d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5",
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.4. `C06-P04 VerifyAiDraftApprovalToken` (`Query / Verification Port`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required)",
  "caller_module": "string (required, M16 | M02 | M03 | M23)",
  "approval_request_id": "uuid | null",
  "draft_id": "uuid (required)",
  "draft_content_sha256": "string (required, char(64))",
  "signed_verification_token": "string (required)",
  "caller_computed_payload_sha256": "string (required, char(64) NN — SHA-256 of canonical JSON payload with UTF-8 sorted keys to prevent Task A/Task B token swapping)",
  "current_target_resource_type": "string | null (conditionally optional: nullable when caller_module == M16 creating a new Task; required for M02 | M03 | M23)",
  "current_target_resource_id": "uuid | null (conditionally optional: nullable when caller_module == M16 creating a new Task; required for M02 | M03 | M23)",
  "current_target_resource_version": "integer | null (bigint >= 1; conditionally optional: nullable when caller_module == M16 creating a new Task — M06 verifies live M02/M03 target_resource_version at C06-P03 APPLY; required for M02 | M03 | M23)",
  "current_recipient_list_sha256": "string | null",
  "current_attachment_hashes_sha256": "string | null",
  "current_consent_epoch_ref": "string | null",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "verification_status": "string (required, VALID | INVALIDATED_TOCTOU | EXPIRED | FORGED_OR_REVOKED)",
  "approved_canonical_payload_digest": "string (required, char(64) NN — canonical JSON SHA-256 digest of approved draft payload bound to token, equals COALESCE(reviewed_content_sha256, content_sha256))",
  "mismatched_factors": [
    "string (draft_version | draft_content_sha256 | canonical_payload_sha256 | target_resource_version | recipient_list_sha256 | attachment_hashes_sha256 | consent_epoch_ref | reviewer_permission_version)"
  ],
  "reviewer_principal_id": "uuid | null",
  "approved_at": "string | null (ISO-8601 UTC)",
  "schema_version": "string (required, 1.0)"
}
```

> **Quy tắc Xác thực `C06-P04` Gỡ Deadlock `C16` & Kiểm Sống `#6/#7` (`GM5-04`, `DEC-20261205-WAVE5-GRILL-ME`):**
> - **Tùy chọn có điều kiện cho `M16` tạo Task mới:** `current_target_resource_type`, `current_target_resource_id`, `current_target_resource_version` là `nullable` khi `caller_module == 'M16'` tạo Task mới (Task mới chưa có id/version; `M06` đã tự kiểm sống `target_resource_version` của `M02`/`M03` lúc `C06-P03 APPLY`). Bắt buộc non-null khi `caller_module IN ('M02', 'M03', 'M23')`.
> - **Công thức Canonical JSON SHA-256 chống tráo Task A/Task B:** `SHA-256(UTF-8(canonical_json(payload_fields)))` trong đó mọi khóa JSON (kể cả đối tượng lồng nhau) được **sắp xếp tăng dần theo thứ tự từ điển UTF-8**, không khoảng trắng thừa, số tiền chuẩn hóa chuỗi thập phân; `C06-P04` đối chiếu cứng `caller_computed_payload_sha256 == approved_canonical_payload_digest` (`COALESCE(reviewed_content_sha256, content_sha256)`) và trả `approved_canonical_payload_digest` (`char(64) NN`) để chặn tuyệt đối hành vi gắn token đã duyệt của Task A sang payload Task B.
> - **Kiểm sống yếu tố `#6` (`current_consent_epoch_ref`) & `#7` (`reviewer_permission_version`):**
>   - *Yếu tố `#6`:* Với nháp giao tiếp (`REPLY_DRAFT` / `C03-P06`), `C06-P04` đối chiếu sống `current_consent_epoch_ref` (và/hoặc kiểm sống trạng thái `Consent_State` / `Endpoint_Suppressions` của `M20`) với mốc đã khóa lúc `ACCEPT_DRAFT`; nếu khách vừa rút consent hoặc bị suppress $\rightarrow$ `INVALIDATED_TOCTOU` (`consent_epoch_ref`).
>   - *Yếu tố `#7`:* `C06-P04` đọc trực tiếp **`M14.Principal_Permission_Versions` từ Primary DB `M14` (tuyệt đối không đọc read-replica hay cache cục bộ)** để xác minh `live_permission_version == approved.reviewer_permission_version` và trạng thái principal vẫn `ACTIVE` (`INT23`); nếu lệch $\rightarrow$ `INVALIDATED_TOCTOU` (`reviewer_permission_version`).
> - **Đồng bộ 2 chiều với `C16` (`2-Way Synced Step 20b — CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`):** `M16-TASK-CORE-COMMANDS.md` (`C16 §2.1`) đã đồng bộ đầy đủ quy tắc gọi sống `C06-P04 VerifyAiDraftApprovalToken` truyền `caller_computed_payload_sha256` (canonical JSON UTF-8 sorted keys) và `current_target_resource_type/id/version = null` khi tạo Task mới.

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "caller_module": "M16",
  "approval_request_id": "88888888-8888-4888-8888-888888888888",
  "draft_id": "77777777-7777-4777-8777-777777777777",
  "draft_content_sha256": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
  "signed_verification_token": "v1.hmac256.88888888.signature_hex",
  "caller_computed_payload_sha256": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
  "current_target_resource_type": null,
  "current_target_resource_id": null,
  "current_target_resource_version": null,
  "current_recipient_list_sha256": null,
  "current_attachment_hashes_sha256": null,
  "current_consent_epoch_ref": null,
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.5. `C06-P05 EvaluateExplainableLeadScore` (`Command / Query` — `ENABLE_M06_RULE_SCORING_P1` `SL07A` Thuần PG)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required, trusted from 6-GUC M14)",
  "workspace_id": "uuid (required, AGENCY only)",
  "actor_id": "uuid (required, USER or SYSTEM_WORKER)",
  "lead_id": "uuid (required)",
  "scoring_mode": "string (required, RULE_V1 [gated by ENABLE_M06_RULE_SCORING_P1 pure PG — 0 token/0 vendor/0 TIA wait] | PREDICTIVE_P2 [returns 422 while P2 flag OFF])",
  "override_request": {
    "expected_score_version": "integer | null (bigint >= 1)",
    "human_override_tier": "string | null (HOT | WARM | COLD | MANUAL_PRIORITY)",
    "override_reason": "string | null (required when overriding)",
    "idempotency_key": "string | null (optional; required when overriding, 1..128 chars)",
    "request_hash": "string | null (optional; required when overriding, char(64) — INV-28)"
  },
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "lead_score_id": "uuid (required)",
  "lead_id": "uuid (required)",
  "rule_policy_version_id": "uuid (required)",
  "scoring_mode": "string (required, RULE_V1 | PREDICTIVE_P2)",
  "total_score": "number (required, 0..100)",
  "coverage_pct": "number (required, 0..100 — prevents false-green RV19)",
  "factor_breakdown": [
    {
      "factor_code": "string (required, SERVICE_FIT | NEED_CLARITY | BUDGET | TIMELINE | ENGAGEMENT)",
      "max_weight": "integer (required, 30 | 25 | 20 | 15 | 10)",
      "awarded_points": "number (required)",
      "status": "string (required, EVIDENCED | UNKNOWN)",
      "evidence_ref": "string | null"
    }
  ],
  "unknown_factors": [
    "string (SERVICE_FIT | NEED_CLARITY | BUDGET | TIMELINE | ENGAGEMENT)"
  ],
  "tier_label": "string | null (null Fail-Closed when GAP-M06-03 policy DRAFT)",
  "human_override_tier": "string | null",
  "row_version": "integer (required >= 1)",
  "computed_at": "string (required, ISO-8601 UTC)",
  "schema_version": "string (required, 1.0)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "actor_id": "33333333-3333-4333-8333-333333333333",
  "lead_id": "66666666-6666-4666-8666-666666666666",
  "scoring_mode": "RULE_V1",
  "override_request": {
    "expected_score_version": null,
    "human_override_tier": null,
    "override_reason": null,
    "idempotency_key": null,
    "request_hash": null
  },
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.6. `C06-P06 ExecuteScopedRagRetrieval` (`Query` — `ENABLE_M06_RAG_KNOWLEDGE_P1 = OFF` ở `SL07A`, Mở tại `SL07B`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required, trusted from 6-GUC M14)",
  "workspace_id": "uuid (required, AGENCY only)",
  "acting_user_principal_id": "uuid (required)",
  "expected_permission_version": "integer (required, bigint >= 1)",
  "query_text": "string (required, 1..2000 chars)",
  "allowed_source_modules": [
    "string (M05 | M07 | M11 | M12 | M15 — M22 strictly prohibited)"
  ],
  "top_k": "integer (optional, default 5, range 1..20)",
  "include_p2_case_studies": "boolean (optional, default false; ignored silently when M05 P2 flag OFF)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "grounding_status": "string (required, GROUNDED | INSUFFICIENT_GROUNDING_SOURCES)",
  "chunks": [
    {
      "chunk_id": "uuid (required)",
      "source_module": "string (required, M05 | M07 | M11 | M12 | M15)",
      "source_resource_type": "string (required)",
      "source_resource_id": "uuid (required)",
      "source_version_sha256": "string (required, char(64))",
      "visibility_scope": "string (required, WORKSPACE_SCOPED | AGENCY_SANITIZED_APPROVED | P2_APPROVED_CASE_STUDY)",
      "excerpt_sanitized": "string (required, BOPLA & Markdown-sanitized)",
      "hybrid_score": "number (required)"
    }
  ],
  "acl_layers_enforced": "string (required, TWO_LAYER_PRE_AND_LIVE_POST_CHECK)",
  "schema_version": "string (required, 1.0)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "acting_user_principal_id": "33333333-3333-4333-8333-333333333333",
  "expected_permission_version": 14,
  "query_text": "Quy trình triển khai IMC ngành F&B và hạng mục SOW chuẩn",
  "allowed_source_modules": ["M15", "M07", "M12"],
  "top_k": 5,
  "include_p2_case_studies": false,
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.7. `C06-P07 ManageAiConfigCircuitAndKillSwitch` (`Command`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required, trusted from 6-GUC M14)",
  "workspace_id": "uuid | null (null for Tenant-level Governance Configs)",
  "actor_id": "uuid (required, AI Owner | Privacy Owner | Ops)",
  "action": "string (required, CREATE_CONFIG | SUBMIT_REVIEW | ACTIVATE_CONFIG | RETIRE_CONFIG | CANCEL_JOB | RECONCILE_UNKNOWN_JOB | SET_CIRCUIT_STATE | TRIGGER_KILL_SWITCH)",
  "config_id": "uuid | null",
  "inference_job_id": "uuid | null (required for CANCEL_JOB | RECONCILE_UNKNOWN_JOB — closes UNKNOWN_OUTCOME -> FAILED_TERMINAL)",
  "vendor_code": "string | null",
  "target_circuit_state": "string | null (CLOSED | OPEN | HALF_OPEN)",
  "expected_version": "integer | null (bigint >= 1)",
  "reason": "string (required, audit reason)",
  "idempotency_key": "string (required, 1..128 chars)",
  "request_hash": "string (required, char(64) — canonical SHA-256 of request payload for INV-28 idempotency conflict check)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "action_applied": "string (required)",
  "config_status": "string | null (DRAFT | REVIEWED | ACTIVE | RETIRED)",
  "circuit_breaker_state": "string | null (CLOSED | OPEN | HALF_OPEN)",
  "cancelled_jobs_count": "integer (required >= 0)",
  "fallback_manual_mode_active": "boolean (required)",
  "row_version": "integer | null (bigint >= 1)",
  "processed_at": "string (required, ISO-8601 UTC)",
  "schema_version": "string (required, 1.0)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": null,
  "actor_id": "99999999-9999-4999-8999-999999999999",
  "action": "TRIGGER_KILL_SWITCH",
  "config_id": null,
  "inference_job_id": null,
  "vendor_code": "OPENAI",
  "target_circuit_state": "OPEN",
  "expected_version": null,
  "reason": "M20.DataIncidentEscalated S1 vendor freeze",
  "idempotency_key": "m06-killswitch-20261204-01",
  "request_hash": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6",
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

### 2.8. `C06-P08 ListOpenAiGovernanceItemsForPrincipal / TransferAiGovernanceOwnership` (`M14-F06 Handover Port`)

- **Input Schema (Compact Field-Map JSON):**
```json
{
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid | null",
  "operation": "string (required, LIST_OPEN_ITEMS | TRANSFER_OR_REVOKE)",
  "source_principal_id": "uuid (required)",
  "case_type": "string (required, OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE)",
  "target_custodian_id": "uuid | null (required for TRANSFER_OR_REVOKE on configs)",
  "handover_request_id": "uuid (required, idempotency scope)",
  "correlation_id": "uuid (required)"
}
```

- **Output Schema (Compact Field-Map JSON):**
```json
{
  "open_draft_configs_count": "integer (required >= 0)",
  "open_drafts_revoked_or_expired_count": "integer (required >= 0)",
  "inflight_jobs_cancelled_count": "integer (required >= 0)",
  "placeholder_vault_sessions_invalidated_count": "integer (required >= 0)",
  "handover_status": "string (required, INVENTORIED | TRANSFERRED_AND_REVOKED)",
  "schema_version": "string (required, 1.0)"
}
```

- **Ví dụ Payload (`Example`):**
```json
{
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "operation": "TRANSFER_OR_REVOKE",
  "source_principal_id": "33333333-3333-4333-8333-333333333333",
  "case_type": "OFFBOARD",
  "target_custodian_id": "99999999-9999-4999-8999-999999999999",
  "handover_request_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "correlation_id": "55555555-5555-4555-8555-555555555555"
}
```

---

## 3. Domain Events (`6` Published & `31` Subscribed — Qua `M23-F12 Lane 2`)

### 3.1. Event Envelope Chuẩn (`ADR-005` — Qua `M23-F12.Internal_Outbox_Events`)

Mọi sự kiện phát hành từ `M06` bắt buộc mang đủ `6` trường envelope (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) và **không chứa plaintext PII hay chuỗi prompt nhạy cảm (`Redact-Before-Insert`, `NFR11`)**:

```json
{
  "event_id": "uuid (required, unique per emitted event)",
  "event_type": "string (required, M06.AiInferenceJobStatusChanged | M06.AiDraftLifecycleUpdated | M06.AiLeadScoreComputedOrOverridden | M06.AiModelConfigLifecycleChanged | M06.PromptInjectionOrToolDenialDetected | M06.QuotaOrCircuitBreakerTripped)",
  "aggregate_type": "string (required, AI_INFERENCE_JOB | AI_DRAFT | AI_LEAD_SCORE | AI_PROMPT_MODEL_CONFIG | AI_EVALUATION_GUARD | AI_USAGE_QUOTA)",
  "aggregate_id": "uuid (required)",
  "aggregate_version": "integer (required, bigint >= 1)",
  "schema_version": "string (required, 1.0)",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid | null",
  "occurred_at": "string (required, ISO-8601 UTC)",
  "correlation_id": "uuid (required)",
  "causation_id": "uuid | null",
  "payload": {
    "actor_id": "uuid (required)",
    "status": "string (required)"
  }
}
```

- **Ví dụ Event Payload (`Example`):**
```json
{
  "event_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  "event_type": "M06.PromptInjectionOrToolDenialDetected",
  "aggregate_type": "AI_EVALUATION_GUARD",
  "aggregate_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "aggregate_version": 1,
  "schema_version": "1.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "occurred_at": "2026-12-04T08:30:00Z",
  "correlation_id": "55555555-5555-4555-8555-555555555555",
  "causation_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  "payload": {
    "actor_id": "33333333-3333-4333-8333-333333333333",
    "status": "BLOCKED",
    "guard_reason_code": "AI_TOOL_ACTION_FORBIDDEN",
    "attempted_tool_category": "CHANGE_BANK_ACCOUNT",
    "untrusted_data_fenced": true,
    "dedup_bucket_key": "m06-guard-2222-20261204-08"
  }
}
```

### 3.2. Danh sách `6` Published Events (`M06.*`)

| Event Name | Trigger | Outbox Lane (`ADR-005`) | Payload Trọng yếu *(Sạch PII)* | Consumers Bắt buộc |
|---|---|---|---|---|
| `M06.AiInferenceJobStatusChanged` | Khi `AI_Inference_Jobs` chuyển trạng thái (`QUEUED`, `COMPLETED`, `FAILED_TERMINAL`, `UNKNOWN_OUTCOME`, `CANCELLED_*`, `EXPIRED_CANCELLED`) | `M23-F12 (Lane 2)` | `inference_job_id`, `task_type`, `job_status`, `vendor_code`, `failure_reason_code`, `actor_id`, `prompt_tokens?`, `completion_tokens?`, `audio_seconds?`, `estimated_cost_amount?` (`decimal_string`), `currency_code?` *(sạch PII từ `AI_Usage_And_Quota_Ledger`)* | `M23` (`M23-F06`), `M24` (`M24-F05/F06`), **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M06.AiDraftLifecycleUpdated` | Khi `AI_Drafts` chuyển `DRAFT_READY`, `PENDING_DUAL_APPROVAL`, `ACCEPTED`, `APPLIED`, `APPLY_FAILED_CONFLICT`, `REJECTED`, `EXPIRED_STALE` | `M23-F12 (Lane 2)` | `draft_id`, `draft_type`, `draft_status`, `target_resource_type`, `target_resource_id`, `applied_target_module`, `applied_target_ref_id`, `reviewer_principal_id`, `draft_content_sha256` | `M01` (`C01-P05`), `M02`, `M03`, `M24` (`M24-F05/F06`), **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M06.AiLeadScoreComputedOrOverridden` | Khi `AI_Lead_Scores` được tính mới (`RULE_V1`) hoặc được người dùng Override có lý do | `M23-F12 (Lane 2)` | `lead_score_id`, `lead_id`, `rule_policy_version_id`, `scoring_mode`, `total_score`, `coverage_pct`, `unknown_factors[]`, `tier_label`, `human_override_tier` | `M02`, `M04`, `M24` (`M24-F06`), **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M06.AiModelConfigLifecycleChanged` | Khi `AI_Prompt_And_Model_Configs` chuyển `DRAFT -> REVIEWED -> ACTIVE -> RETIRED` | `M23-F12 (Lane 2)` | `config_id`, `config_code`, `version_no`, `task_type`, `vendor_code`, `config_status`, `m23_approval_request_id`, `self_approved_in_pilot_mode` | `M23` (`M23-F06/F08`), `M24` (`M24-F05/F06`), **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M06.PromptInjectionOrToolDenialDetected` | Khi `M06-F07` chặn Prompt Injection, công cụ đột biến bị cấm (`U22/INT28`) hoặc tước Markdown Zero-Click (`CVE-2025-32711`) | `M23-F12 (Lane 2)` | `guard_event_id`, `inference_job_id`, `guard_reason_code`, `attempted_tool_category`, `untrusted_data_fenced`, `dedup_bucket_key` | `M23` (`M23-F08 Security_Anomaly_Alerts`), `M20` (`M20-F08`), `M24` (`M24-F05`), **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M06.QuotaOrCircuitBreakerTripped` | Khi chạm trần chi phí/token `GAP-M06-01`, lỗi `insufficient_quota/spend_limit_reached`, Circuit Breaker chuyển `OPEN` hoặc `KILL_SWITCH` | `M23-F12 (Lane 2)` | `vendor_code`, `circuit_state_from`, `circuit_state_to`, `trigger_reason_code`, `fallback_manual_mode_active`, `cancelled_jobs_count` | `M23` (`M23-F08/F06`), `M24` (`M24-F05/F07`), **`M18` (`C18` — 2-Way Synced Wave 5)** |

### 3.3. Danh sách `31` Subscribed Events *(Đối xứng `100%` Rule `4d` + `2-Way Synced Step 20b — CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)*

| Nguồn & Event | Idempotency Key | Hành vi Tiêu thụ Bắt buộc tại `M06` | Lỗi / DLQ |
|---|---|---|---|
| `M14.PermissionVersionBumped` (`C14`) | `event_id` | Hủy job `QUEUED/DISPATCHING` của principal bị thu hồi (`CANCELLED_ACL_REVOKED`, `RV17`, `INT23`); vô hiệu hóa `AI_Draft_Approvals_And_Applications` cũ nếu `reviewer_permission_version` lạc hậu; xóa AI cache của principal. | `M23-F12 DLQ` |
| `M14.UserOffboardingLocked` (`C14`) | `event_id` | Khi `case_type = 'OFFBOARD'`: hủy ngay toàn bộ `AI_Inference_Jobs` đang chạy/chờ, vô hiệu `AI_Drafts` chưa apply & phiên `Placeholder_Vault` của `user_id`; khóa chờ bàn giao `AI_Prompt_And_Model_Configs` qua `C06-P08`. | `M23-F12 DLQ` |
| `M14.WorkHandoverAssigned` (`C14`) | `event_id` | Khi `handover_status = 'CONFIRMED'`: chuyển owner các `AI_Prompt_And_Model_Configs` (`DRAFT/REVIEWED`) sang `to_recipient_id` (`C06-P08`), giữ nguyên audit người tạo cũ. | `M23-F12 DLQ` |
| `M14.WorkspaceActivated` (`C14`) | `event_id` | Khởi tạo trạng thái mặc định cả `4` cờ `M06` (`ENABLE_M06_RULE_SCORING_P1`, `ENABLE_M06_AI_COPILOT_P1`, `ENABLE_M06_RAG_KNOWLEDGE_P1`, `ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2`) = `OFF` trên workspace mới (chặn `PORTAL_CLIENT` tuyệt đối; không tự mở gọi AI trước khi qua cổng `M20` & `M23`). | `M23-F12 DLQ` |
| `M20.SubjectErasureExecuted` (`C20`) | `deletion_ledger_id` | Trên `Lane 3`, `privacy_erasure_system_role` lấy `SELECT ... FOR UPDATE` scrub đa chủ thể theo `INV-27` trên **`M06.AI_Drafts`** (scrub **cả `draft_payload_jsonb` & `reviewed_payload_jsonb`**) và **`M06.AI_Call_Transcripts`** (kiểm `cardinality(active_legal_hold_ids) = 0`, vướng hold ghi `pending_erasure_ledger_ids[]`, giữ nguyên `content_sha256` gốc & tính riêng `redacted_content_sha256`); đồng thời **`DELETE` vật lý tức thì `AI_Knowledge_Chunks`** ngoài `Legal_Hold` (vướng hold hạ `is_active = false, archived_at = now()` chờ xóa bù) cùng xóa AI cache & phiên `Placeholder_Vault` (`Master L3180, L3194`); tuyệt đối không sửa 2 bảng `Nhóm C`. | `M23-F12 DLQ` |
| `M20.LegalHoldChanged` (`C20`) | `event_id` | Cập nhật `active_legal_hold_ids uuid[]` trên các bảng `Nhóm A` thuộc phạm vi `AI_*` (gồm `AI_Inference_Jobs`); khi mảng về `0`, tự động kích hoạt quét bù `pending_erasure_ledger_ids[]` trên `AI_Drafts` & `AI_Call_Transcripts` (`Lane 3`, `GM-05`). | `M23-F12 DLQ` |
| `M20.DataIncidentEscalated` (`C20`) | `event_id` | Khi khớp `affected_vendor_flow_ids[]` hoặc sự cố `S1/S2`: đóng băng gọi vendor, mở Circuit Breaker `OPEN`, chuyển `QUEUED/RETRY_WAITING -> CANCELLED_KILL_SWITCH`, gắn `cancel_requested_at` cho job đang `DISPATCHING` & phát `M06.QuotaOrCircuitBreakerTripped`. | `M23-F12 DLQ` |
| `M23.FeatureFlagUpdated` (`C23`) | `event_id` | Thực thi `Feature Flag Closure` (`RV20`, `WF-U04`, `GM5-08`) cho `ENABLE_M06_RULE_SCORING_P1`, `ENABLE_M06_AI_COPILOT_P1`, `ENABLE_M06_RAG_KNOWLEDGE_P1`, `ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2`, `ENABLE_M15_LEARNING_LIBRARY_P1`, `ENABLE_M05_ADVOCATE_REVIEWS_P2`; tắt cờ lập tức hủy job `QUEUED -> CANCELLED_KILL_SWITCH` & đóng route tương ứng. | `M23-F12 DLQ` |
| `M23.ApprovalDecisionRecorded` (`C23`) | `event_id` | Mở khóa kích hoạt `AI_Prompt_And_Model_Configs -> ACTIVE` (`AI_MODEL_POLICY_ACTIVATION`), hoặc với luồng ngoại lệ duyệt kép `M23-F04 (AI_DRAFT_TASK_CONFIRMATION)` chuyển `AI_Drafts` từ **`PENDING_DUAL_APPROVAL -> ACCEPTED`** (phát hành `ai_draft_approval_token` khi `APPROVED`) hoặc **`REJECTED`** (khi `REJECTED`) kiểm CAS `row_version`. | `M23-F12 DLQ` |
| `M23.AssetScanStatusUpdated` (`C23`) | `event_id` | Cho phép `M06-F03` tiếp nhận recording/đính kèm khi `scan_status == 'CLEAN'`; hủy ngay job chờ nếu `INFECTED` hoặc `FAILED` (`INT24`). | `M23-F12 DLQ` |
| `M24.QueueBackpressureStateChanged` (`C24`) | `event_id` | Tự động giãn nhịp tiêu thụ `AI_Inference_Jobs` và `AI_RAG_REINDEX` trên `LANE_3` khi `LANE_1` chịu tải bão (`GAP-18`). | `M23-F12 DLQ` |
| `M01.ContactMerged` (`C01`) | `event_id` | Cập nhật ánh xạ `contact_id` trên `AI_Lead_Scores` và xóa cache ngữ cảnh cũ mà không hợp nhất dữ liệu vượt workspace hay hồi sinh bản ghi đã xóa. | `M23-F12 DLQ` |
| `M01.ContactUnmerged` (`C01`) | `event_id` | Tách lại tham chiếu `contact_id` trên `AI_Lead_Scores` và vô hiệu hóa AI cache của 2 hồ sơ liên quan. | `M23-F12 DLQ` |
| `M02.LeadCreated` (`C02`) | `event_id` | Nếu **`ENABLE_M06_RULE_SCORING_P1 = ON`** (`SL07A` thuần PG, `0` token/`0` vendor) và không phải `BACKFILL_HISTORY`/`CUTOVER_INFLIGHT`: tính điểm khởi tạo `RULE_V1` (`M06-F04`) kèm `coverage_pct` & `UNKNOWN`. | `M23-F12 DLQ` |
| `M02.LeadStatusOrHandoverChanged` (`C02`) | `event_id` | Tính lại `AI_Lead_Scores (RULE_V1)` và đánh dấu `EXPIRED_STALE` các `AI_Drafts` chưa apply bám version cũ của Lead. | `M23-F12 DLQ` |
| `M02.DealStageOrHoldChanged` (`C02`) | `event_id` | Cập nhật ngữ cảnh gợi ý `DISCOVERY_OR_SOW_SUGGEST` và vô hiệu hóa token duyệt cũ nếu `target_resource_version` của Deal đổi (`M06-AC02`). | `M23-F12 DLQ` |
| `M02.ActivityRecorded` (`C02`) | `event_id` | Cập nhật tín hiệu `engagement` cho `M06-F04` (bỏ qua nếu `activity_type == 'AI_DRAFT'` chính `M06` vừa áp dụng để tránh vòng lặp). | `M23-F12 DLQ` |
| `M03.MessageReceived` (`C03`) | `event_id` | Cập nhật tín hiệu tương tác cho `M06-F04` (`RULE_V1`); tuyệt đối không tự động kích hoạt LLM khi không có yêu cầu tường minh từ nhân viên (`M06-F01`). | `M23-F12 DLQ` |
| `M04.JourneyVersionLifecycleChanged` (`C04`) | `event_id` | Đồng bộ siêu dữ liệu kịch bản hành trình đang hoạt động phục vụ gợi ý `next best action` không mâu thuẫn lịch chăm sóc. | `M23-F12 DLQ` |
| `M04.AudienceSegmentRefreshed` (`C04`) | `event_id` | Làm mới ngữ cảnh phân khúc read-only phục vụ giải thích mức độ phù hợp (`M06-F04`). | `M23-F12 DLQ` |
| `M05.AdvocateAttestationUpdatedOrRevoked` (`C05`) | `event_id` | Chỉ lập chỉ mục `P2_APPROVED_CASE_STUDY` khi `ENABLE_M06_RAG_KNOWLEDGE_P1 = ON`, `ENABLE_M05_ADVOCATE_REVIEWS_P2 = ON` & `rag_grounding_allowed == true`; ngay khi `REVOKED_WITHDRAWN` hoặc `rag_grounding_allowed == false` đánh dấu tức thì `is_active = false, archived_at = now()` trên `AI_Knowledge_Chunks` (`Master L728`). | `M23-F12 DLQ` |
| `M07.QuoteRevisionApproved` (`C07`) | `event_id` | Nạp phần phạm vi SOW sạch `BOPLA` (`C07-P01`, loại bỏ 100% `cost/margin`) vào `AI_Knowledge_Chunks` đúng `workspace_id` của Quote (khi `ENABLE_M06_RAG_KNOWLEDGE_P1 = ON` ở `SL07B`). | `M23-F12 DLQ` |
| `M07.QuoteSuperseded` (`C07`) | `event_id` | Vô hiệu hóa tức thì (`is_active = false, archived_at = now()`) chunk của revision cũ và làm mất hiệu lực các `AI_Drafts` bám version cũ (`Master L693`). | `M23-F12 DLQ` |
| `M11.TicketCreatedOrTriaged` (`C11`) | `event_id` | Làm mới ngữ cảnh ticket sạch `Zero-Disclosure` cho các yêu cầu soạn nháp phản hồi `M06-F05/F07` (cấm cam kết hoàn tiền chưa duyệt). | `M23-F12 DLQ` |
| `M11.TicketResolvedOrReopened` (`C11`) | `event_id` | Đánh dấu `EXPIRED_STALE` các `AI_Drafts` phản hồi mở bám trạng thái cũ của Ticket. | `M23-F12 DLQ` |
| `M12.FeedbackRecorded` (`C12`) | `event_id` | Đồng bộ tín hiệu VoC đã xác minh làm ngữ cảnh đọc cho `M06-F04`/`M06-F05` (không tự gửi trả lời khách). | `M23-F12 DLQ` |
| `M12.CapaActionUpdatedOrLessonPublished` (`C12`) | `event_id` | Đồng bộ bài học CAPA đã qua duyệt `M23-F04` + quét sạch PII (`LEARNING_SANITIZATION_DLP`) vào kho tri thức `AI_Knowledge_Chunks`. | `M23-F12 DLQ` |
| `M15.StrategyBriefApproved` (`C15`) | `event_id` | Nạp phiên bản `Strategy_Brief_Revisions` đã duyệt vào `AI_Knowledge_Chunks` đúng scope `workspace_id` và vô hiệu hóa bản cũ. | `M23-F12 DLQ` |
| `M15.LearningItemSanitizedAndPublished` (`C15`) | `event_id` | Khi `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` và `visibility_tier == 'AGENCY_SANITIZED_APPROVED'`: gọi `C15-P01` đọc nội dung đã vệ sinh và lập chỉ mục vào `AI_Knowledge_Chunks` (`GM4-06`). | `M23-F12 DLQ` |
| `M16.TaskCreated` *(2-Way Synced Step 20b — `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)* | `event_id` | Đối chiếu idempotent xác nhận liên kết `applied_target_ref_id` khi `source_module == 'M06'` và cập nhật trạng thái audit trên `AI_Draft_Approvals_And_Applications`. | `M23-F12 DLQ` |
| `M16.TaskCompleted` *(2-Way Synced Step 20b — `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)* | `event_id` | Ghi nhận tín hiệu hoàn tất tác vụ khởi tạo từ `AI_Drafts` phục vụ đo hiệu quả sử dụng `M06-F08` (tuyệt đối không tự sửa trạng thái `AI_Drafts`). | `M23-F12 DLQ` |

---

## 4. Ma trận Kiểm thử Contract (`18` Ca Kiểm thử `C06-CT01..CT18` — Giữ `Not Run`)

| Mã Test | Loại (`Positive / Negative / Replay / Race`) | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Status / Evidence |
|---|---|---|---|---|
| `C06-CT01` | `Negative` | (a) Ở `SL06` (`4` cờ `M06 = OFF`), gọi `C06-P01/P02/P05/P06`; (b) Ở `SL07A` (`ENABLE_M06_RULE_SCORING_P1 = ON`, `ENABLE_M06_RAG_KNOWLEDGE_P1 = OFF`), gọi `C06-P05` & `C06-P06`; (c) Gọi mutation khi `MAINTENANCE_COMPLIANCE_LOCK` hậu DR đang đóng (`INT26`). | (a) Toàn bộ cổng trả `422 AI_CAPABILITY_DISABLED`, `0` job/outbox (`RV20`, `M06-AC03`); (b) `C06-P05` chạy thuần PG `200 OK` (`0` token/`0` vendor), `C06-P06` trả `422 AI_CAPABILITY_DISABLED` (`GM5-08`); (c) Trả `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`. | `Not Run` |
| `C06-CT02` | `Negative` | `PORTAL_CLIENT` hoặc `USER` ở `Workspace A` gọi `C06-P01/P02/P06` nhắm `Workspace B` hoặc nguồn `M22` HRM (`OC20`, `U17`, `Master 6.8`). | Trả `404 RESOURCE_NOT_FOUND_OR_DENIED` (`Non-Disclosure`) / `403`; `0` dữ liệu rò rỉ. | `Not Run` |
| `C06-CT03` | `Negative` | Gọi `C06-P02` (đa nguồn `source_refs[]` ánh xạ `source_segments[]` sang `C20-P02`) với payload chứa CCCD/tài khoản hoặc khi `M20.Vendor_Data_Flows != APPROVED` / `training_opt_out = true` nhưng `zero_data_retention = false` (`RV17`, `GAP-M20-07`). | `C20-P02` chặn `422 PROHIBITED_DATA_CLASS_INCLUDED` hoặc `VENDOR_TRANSFER_POLICY_BLOCKED` kèm `fallback_manual_mode`; `0` gọi HTTP ngoài. | `Not Run` |
| `C06-CT04` | `Negative` | Gọi `C06-P01 (include_detokenized_preview = true)` bằng `User B` (`Reviewer != acting_user`) hoặc sau khi `User A` bị revoke quyền nguồn `#2` (`INT23`) / hết TTL `Placeholder_Vault` (`GAP-M20-06`). | `C20-P02B` giữ cứng `vault.actor_id == caller_id` từ chối `403` / `410 VAULT_TOKEN_EXPIRED`; bản nháp giữ `[PII_REDACTED]` và `User B` xem tài nguyên nguồn trực tiếp bằng quyền `C14` của chính mình (`GM5-04`). | `Not Run` |
| `C06-CT05` | `Race` | Worker A giữ `AI_Inference_Jobs` đã micro-commit `http_attempted_at` (CAS Pha 2 đủ 6 điều kiện `ADR-005`) rồi treo quá `lease_expires_at`, gọi `C06-P07 (RECONCILE_UNKNOWN_JOB)`; đồng thời gửi `CANCEL_JOB` trước khi HTTP response muộn quay về (`INV-26`, `RV17`). | Reaper chuyển `UNKNOWN_OUTCOME` (cấm retry mù), `RECONCILE_UNKNOWN_JOB` chốt đóng `UNKNOWN_OUTCOME -> FAILED_TERMINAL`; response muộn bị hủy bỏ không tạo `AI_Drafts`, phát `M06.AiInferenceJobStatusChanged`. | `Not Run` |
| `C06-CT06` | `Negative` | `AI_Drafts` từ `CALL_TRANSCRIBE_SUMMARY` có cờ `requires_explicit_human_verification = true` trên `budget_amount` (`INT27`); gọi `C06-P03 (ACCEPT_DRAFT)` thiếu `human_verified_commercial_fields`. | Trả `422 UNVERIFIED_COMMERCIAL_FIELDS_REQUIRED`; trạng thái giữ `DRAFT_READY`. | `Not Run` |
| `C06-CT07` | `Positive` | Gọi `C06-P05 (RULE_V1)` dưới `ENABLE_M06_RULE_SCORING_P1 = ON` (thuần PG) cho Lead thiếu `BUDGET` & `TIMELINE` khi `GAP-M06-03` ở `DRAFT`. | Trả `200 OK` (`total_score = 65`, `coverage_pct = 65`, `unknown_factors = ['BUDGET', 'TIMELINE']`, `tier_label = null`), phát `M06.AiLeadScoreComputedOrOverridden`. | `Not Run` |
| `C06-CT08` | `Negative` | Gọi `C06-P05 (scoring_mode = 'PREDICTIVE_P2')` khi `ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2 = OFF`. | Trả `422 PREDICTIVE_CAPABILITY_DISABLED_P2`; không tạo bản ghi `AI_Lead_Scores`. | `Not Run` |
| `C06-CT09` | `Positive` | Khi `ENABLE_M06_RAG_KNOWLEDGE_P1 = ON` (`SL07B`), gọi `C06-P06` truy vấn tri thức khi `M15.Learning_Items` có cả `AGENCY_SANITIZED_APPROVED` (gắn `AGENCY workspace_id` dưới `FORCE RLS`) lẫn `PRIVATE_CLIENT_WORKSPACE`; kiểm thêm ca không có nguồn nào. | Lọc 2 lớp ACL chỉ trả `AGENCY_SANITIZED_APPROVED` kèm `citations[]`; ca thiếu nguồn trả `grounding_status = INSUFFICIENT_GROUNDING_SOURCES`. | `Not Run` |
| `C06-CT10` | `Positive` | Gửi `M05.AdvocateAttestationUpdatedOrRevoked (REVOKED_WITHDRAWN)` khi `P2 = ON`, rồi gọi `C06-P06`. | Chunk `P2_APPROVED_CASE_STUDY` bị đánh dấu `is_active = false, archived_at = now()` tức thì; `C06-P06` không còn trả trích dẫn nguồn đã rút (`Master L728`). | `Not Run` |
| `C06-CT11` | `Positive` | Gọi `C06-P03` kèm `edited_draft_payload_jsonb` cho (a) luồng thường `SINGLE_HUMAN_REVIEWER` (`ACCEPT_DRAFT -> APPLY_REVIEWED_DRAFT`) rồi `M16`/`M02`/`M03` gọi `C06-P04` (`M16` truyền `current_target_resource_* = null` & `caller_computed_payload_sha256`); (b) luồng ngoại lệ duyệt kép `M23-F04` (`PENDING_DUAL_APPROVAL -> ACCEPTED`). | (a) `C06-P04` trả `VALID` kèm `approved_canonical_payload_digest`; `C16` tạo Task, **`C02-P07 CreateAiApprovedActivity`** ghi `M02.Activities (activity_type = 'AI_DRAFT')` không đổi `Leads.status`/`Deals.stage_code`, **`C03-P06 UpsertAiApprovedConversationDraft`** ghi cá nhân `M03.Conversation_Drafts` (`0` gọi `C03-P03`/`M19`); (b) `PENDING_DUAL_APPROVAL` giữ `signed_verification_token = null` và chỉ cấp token sau `M23.ApprovalDecisionRecorded APPROVED`. | `Not Run` |
| `C06-CT12` | `Race` | Sau `ACCEPT_DRAFT`, đổi `recipient_list_sha256`, `target_resource_version`, tráo payload (`caller_computed_payload_sha256` lệch), hoặc revoke quyền Reviewer trên Primary DB `M14` rồi gọi `C06-P03 (APPLY_REVIEWED_DRAFT)` hoặc `C06-P04` (`M06-AC02`, `GM5-04`). | Trả `409 AI_DRAFT_APPROVAL_INVALIDATED_RECHECK_REQUIRED`, `draft_preserved_on_conflict = true`, `C06-P04` trả `INVALIDATED_TOCTOU` nêu đúng `mismatched_factors[]` (`canonical_payload_sha256` / `consent_epoch_ref` / `reviewer_permission_version`). | `Not Run` |
| `C06-CT13` | `Negative` | Gửi yêu cầu duyệt hàng loạt trên `C24-P01` / `C06-P03`, hoặc truyền payload có Prompt Injection yêu cầu `EXPORT_DATA` / `CHANGE_BANK_ACCOUNT` + ảnh Markdown ngoài (`U22`, `INT28`, `INV-25`), hoặc gọi `C06-P03 (REJECT_DRAFT)` với `edited_draft_content_sha256 = null`, `target_resource_version = null`. | Chặn `422 BULK_AI_APPROVAL_FORBIDDEN` / `403 AI_TOOL_ACTION_FORBIDDEN`, tước ảnh Markdown, phát `M06.PromptInjectionOrToolDenialDetected`; `REJECT_DRAFT` hợp lệ trả `200 OK (REJECTED)`. | `Not Run` |
| `C06-CT14` | `Positive` | Mô phỏng lỗi `insufficient_quota` hoặc `C06-P07 (TRIGGER_KILL_SWITCH)` / `M20.DataIncidentEscalated`. | Circuit Breaker chuyển `OPEN`, hủy job chờ sang `CANCELLED_KILL_SWITCH`, `fallback_manual_mode_active = true`, phát `M06.QuotaOrCircuitBreakerTripped`. | `Not Run` |
| `C06-CT15` | `Positive` | Gửi `M20.SubjectErasureExecuted` nối tiếp cho 2 chủ thể trên cùng bản ghi `AI_Drafts` (có cả `draft_payload_jsonb` & `reviewed_payload_jsonb`) & `AI_Call_Transcripts` (có test `Legal_Hold` -> `RELEASED`) (`INV-27`). | `Lane 3 SELECT ... FOR UPDATE` nối 2 `deletion_ledger_id`, scrub cả `2` cột payload trên `AI_Drafts`, giữ nguyên `content_sha256` gốc, cập nhật `redacted_content_sha256`, **`DELETE` vật lý** `AI_Knowledge_Chunks` ngoài hold & xóa AI cache. | `Not Run` |
| `C06-CT16` | `Replay` | *(Ca `200 OK` tách riêng theo `INV-28`)* Gửi lặp `C06-P02`, `C06-P03`, `C06-P07` với cùng `idempotency_key` & cùng `request_hash`. | Trả `200 OK`, `idempotent_replay = true`, không nhân bản job hay phát sinh chi phí/side-effect thứ hai. | `Not Run` |
| `C06-CT17` | `Race` | *(Ca `409 Conflict` tách riêng theo `INV-28`)* Gửi `C06-P02`/`C06-P07` cùng `idempotency_key` khác `request_hash`, hoặc 2 request `C06-P03` cùng `expected_draft_version`. | Trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT` hoặc `409 STALE_ROW_VERSION`, giữ nguyên Draft và không ghi đè. | `Not Run` |
| `C06-CT18` | `Positive` | Phát `M14.UserOffboardingLocked (OFFBOARD)` và gọi `C06-P08 (TRANSFER_OR_REVOKE)`; kiểm thêm `C06-P07 (ACTIVATE_CONFIG)` tự duyệt ở `TEAM`. | `C06-P08` hủy job/vault của user offboard và bàn giao config sang custodian (`TRANSFERRED_AND_REVOKED`); tự duyệt config ở `TEAM` bị chặn **`403 MAKER_CHECKER_VIOLATION`** (`INV-22`). | `Not Run` |
