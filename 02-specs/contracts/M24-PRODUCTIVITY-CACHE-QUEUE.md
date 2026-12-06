# Contract `M24-PRODUCTIVITY-CACHE-QUEUE` — Cổng Lệnh Hàng loạt, Thông báo Nội bộ, Cache Quyền & Phân làn Hàng đợi

- **Contract ID:** `CONTRACT-M24-PRODUCTIVITY-SCALE-v1.0`
- **Provider Owner:** `M24` (Lớp Tăng Hiệu năng Hệ thống & Hiệu suất Người dùng — `[PROPOSED]`)
- **Consumers:** Toàn bộ `M01–M23` (đặc biệt `M01`, `M02`, `M03`, `M04`, `M05` [[C05](M05-REFERRAL-LOYALTY-EVENTS.md)], `M06` [[C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md)], `M07`, `M08`, `M09`, `M10`, `M11`, `M12` [[C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)], `M13`, `M14`, `M15`, `M16`, `M17`, `M18` [[C18](M18-METRIC-FACTS-EXPORT.md)], `M19`, `M20`, `M21`, `M22`, `M23`)
- **Baseline & ADRs liên quan:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`; Mục `3.3`, `3.10`, `3.14`, `6.1`, `6.2`, `6.4`, `6.6`, `6.8`, `7.1 NFR01–12`, `7.2`, `7.4`, `7.6 ONFR01–04`, `7.7`, `7.8 P-NFR06`, `U24`, `U21`, `INT23`, `INT26`, `CEO-U18`), [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-02`, `INV-03`, `INV-04`, `INV-05`, `INV-06`, `INV-09`, `INV-23`, `INV-24`, `INV-25`), [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md), [ADR-003](../../01-architecture/decisions/ADR-003-PERMISSION-VERSION-CACHE-AND-MODE-GOVERNANCE.md), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-006](../../01-architecture/decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md), [ADR-007](../../01-architecture/decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md)
- **Trạng thái:** `Reviewed (Wave 1.5 Foundation Hardening — CR-20261116-WAVE1-5-HARDENING Applied & Verified; CR-20261116-SKILL-TEMPLATE-ALIGN Applied; Documentation-Only)`
- **Approved_Scope:** `Wave 1.5 Productivity, Notification Dedup, Permission Cache & 3-Lane Queue Public Contract`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `CR-20261116-SKILL-TEMPLATE-ALIGN; CR-20261117-M01-SL02-ALIGNMENT; CR-20261117-M03-INBOX-ALIGNMENT; CR-20261117-M02-PIPELINE-ALIGNMENT; DEC-20261118-WAVE1-2-GRILL-ME; CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT; CR-20261118-M07-COMMERCIAL-ALIGNMENT; CR-20261119-M08-CONTRACT-START-ALIGNMENT; CR-20261122-M09-AR-FINANCE-ALIGNMENT; CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT; CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT; DEC-20261122-WAVE3-GRILL-ME; CR-20261122-WAVE3-BACKSYNC-CLOSING; CR-20261122-M15-CAMPAIGN-ALIGNMENT; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; DEC-20261206-STEP21-CLARIFY-GATE; CR-20261206-STEP21-M21-M22-ALIGNMENT`
- **Approved_At:** `2026-11-16` *(bổ sung additive consumer `M01.*`, `M03.*` & `M02.*` `8` events + guard `M02` Bulk: `2026-11-17`; bổ sung `APPOINTMENT` + Bulk Guard `M13` & `5` events `M13.*`: `2026-11-18`; đồng bộ additive `M12` Bulk Guard & `9` events `M12.*` `C12`: `2026-11-22`; đồng bộ đóng Wave 4 `12/12` bảng `M15` Bulk Guard `GM4-05`: `2026-11-23`)*
- **Chính sách Breaking Change:** Additive-only cho trường mới tùy chọn; mọi thay đổi cấu trúc bắt buộc của `Input`/`Output`, enum `lane_code`, `cache_status`, hoặc Event Envelope `schema_version = "1.0"` bắt buộc cập nhật đồng bộ `M01`, `M14`, `M16`, `M18`, `M19`, `M20`, `M23` và giữ tương thích ngược cho backlog `M23-F12.Internal_Outbox_Events` & `Internal_Notifications`.

---

## 1. Hợp đồng Kiểm tra Đặc tả (`12 Phần Chuẩn CONTRACT.md`)

| Phần | Quy định chuẩn hóa của Hợp đồng |
|---|---|
| **Meaning** | `M24` cung cấp **4 cổng hạ tầng hiệu năng & năng suất người dùng (`INV-24`, `INV-25`)** mà **không sở hữu quyền hay logic nghiệp vụ domain gốc (`INV-03`, `INV-04`)**: (1) `ExecuteDryRunAndCommitBulkCommand` (thực thi thao tác hàng loạt 2 bước `DRY_RUN -> COMMIT` kèm `expected_version` và cấm tuyệt đối thao tác tài chính/ký hợp đồng/xóa PII), (2) `EnqueueInternalNotificationDispatch` (điều phối thông báo nội bộ `Internal_Notifications` với lease dedup `SL01-T05`, che PII chat/lương, tôn trọng `M23-F10 Quiet Hours`, và recheck ACL khi mở deep-link), (3) `QueryOrInvalidatePermissionCache` (quản lý bản chiếu `Permission_Cache_Versions` từ SSoT `M14.Principal_Permission_Versions` theo nguyên tắc `MAX(permission_version)` chống out-of-order, **chặn rollback DR `client_version > db_version -> 401` theo `ADR-003`**, fallback Primary DB khi Redis/Cache sập `INV-25`, và xóa trắng 100% khi DR Restore), và (4) `EnqueueQueueLaneTask` (phân luồng việc nền vào đúng 3 làn cô lập `LANE_1_REALTIME_CRITICAL`, `LANE_2_STANDARD_INTERACTIVE`, `LANE_3_HEAVY_BATCH_BACKFILL` có backpressure & circuit breaker `GAP-18`). |
| **Actor/scope** | `principal_id` thuộc `USER | SERVICE_PRINCIPAL | PORTAL_CLIENT` được xác thực trong `tenant_id`, `workspace_id` & `workspace_type` (`AGENCY \| CLIENT \| SYSTEM`) từ server session/job context (không tin `tenant_id` trần từ client `INV-01`). Mọi truy vấn `Command_Palette_Index` / `Read_Model_Projections` bắt buộc qua `M14.CompileScopeFilter` trước khi trả snippet hay count (`NFR07`). `Internal_Notifications` chỉ gửi tới `recipient_id` còn `ACTIVE` và có ACL hợp lệ tại thời điểm mở (`Nhóm B-Gov`: `FORCE RLS` khóa `app.current_workspace_type IN ('AGENCY', 'SYSTEM')` hoặc đúng `recipient_id = current_principal_id` / `worker_runtime_role`). |
| **Preconditions** | Mọi giao dịch DB chạy `M14.BindDbTransactionContext` gắn đủ **bộ `6` GUC Canonical** (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`). `ExecuteDryRunAndCommitBulkCommand (COMMIT)` bắt buộc có phiếu `DRY_RUN` hợp lệ trước đó, kiểm `M14.EvaluateAccessDecision(execution_mode = 'GUARDED_EXECUTION', expected_permission_version)` và từ chối ngay các hành động nhạy cảm bị cấm (`FINANCIAL_APPROVAL`, `CONTRACT_SIGNING`, `PRIVACY_ERASURE`). `EnqueueInternalNotificationDispatch` bắt buộc kiểm `title_redacted` không chứa PII chat thô hoặc dữ liệu lương `M22`. |
| **Input** | Xem 4 cặp JSON Schema đầy đủ ở Mục 2 (`ExecuteDryRunAndCommitBulkCommandInput`, `EnqueueInternalNotificationDispatchInput`, `QueryOrInvalidatePermissionCacheInput`, `EnqueueQueueLaneTaskInput`). Mọi khối JSON hợp lệ chuẩn `json.loads()`. |
| **Output** | Xem 4 cặp Output JSON Schema đầy đủ ở Mục 2 (`ExecuteDryRunAndCommitBulkCommandOutput`, `EnqueueInternalNotificationDispatchOutput`, `QueryOrInvalidatePermissionCacheOutput`, `EnqueueQueueLaneTaskOutput`). Không trả raw DB row của domain hay bản ghi ngoài ACL. |
| **Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`. Mã lỗi chính: `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`; `403 AUTH_RBAC_FORBIDDEN`; `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`INV-25` chặn tài chính/hợp đồng/erasure); `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`); `409 AUTH_PERMISSION_VERSION_STALE` (`GUARDED_EXECUTION`); `409 BULK_ITEM_VERSION_CONFLICT`; `409 IDEMPOTENCY_PAYLOAD_CONFLICT`; `422 DRY_RUN_REQUIRED`; `422 NOTIFICATION_PII_REDACTION_VIOLATION`; `429 QUEUE_LANE_BACKPRESSURE_THROTTLED` / `503 QUEUE_CIRCUIT_OPEN` (`GAP-18`). |
| **Concurrency** | `ExecuteDryRunAndCommitBulkCommand` xử lý từng chunk trong transaction nhỏ với `expected_version` CAS trên từng `Bulk_Command_Items` (mục conflict báo `CONFLICT_409` riêng rẽ, không ghi đè last-write-wins). `Internal_Notifications` dùng lease atomic `(lease_owner_id, lease_expires_at)` + **`UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key)`** (`SL01-T05`, chống trùng tuyệt đối ngay cả khi `workspace_id IS NULL` thuộc `Nhóm B-Gov`). `Permission_Cache_Versions` cập nhật bằng `WHERE incoming_version > current_version` (`MAX(permission_version)`) và `Read_Model_Projections` kiểm `incoming_event_version > source_event_version` để miễn nhiễm với out-of-order events. |
| **Idempotency** | `ExecuteDryRunAndCommitBulkCommand`: `UNIQUE (tenant_id, workspace_id, actor_id, idempotency_key)` trên `Bulk_Command_Batches`. `EnqueueInternalNotificationDispatch`: **`UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key)`** trên `Internal_Notifications` (bảo đảm chống chèn trùng kể cả khi `workspace_id IS NULL` thuộc `Nhóm B-Gov`, và worker crash + retry sau hết lease không sinh trùng thông báo `SL01-T05`). `EnqueueQueueLaneTask`: `UNIQUE (tenant_id, lane_code, idempotency_key)`. `QueryOrInvalidatePermissionCache` là thao tác idempotent đơn điệu (`MAX()` hoặc wipe toàn bộ). |
| **Transaction** | `Bulk_Command_Batches` không giữ DB lock kéo dài qua nhiều nghìn bản ghi: chia chunk nhỏ (`<= 100` items/tx), mỗi item gọi domain command chuẩn của module nguồn (`M02/M16`) trong 1 tx nguyên tử cùng `Audit_Logs` (`M23-F06`). `Internal_Notifications` nhận từ `M23-F12.Internal_Outbox_Events` và phát push/email/in-app sau commit (`INV-06`). |
| **Compatibility** | `schema_version = "1.0"`. Trường mới tùy chọn theo quy tắc additive-only; upcaster bỏ qua trường lạ trong payload `Read_Model_Projections`. Khi `Redis / Cache` sập, `QueryOrInvalidatePermissionCache` tự chuyển sang chế độ `REDIS_UNAVAILABLE_DB_FALLBACK` đọc thẳng `M14` Primary DB (`INV-25`, bảo toàn tính đúng bảo mật 100%). |
| **Audit/privacy** | `Bulk_Command_Batches` ghi đầy đủ `actor_id`, `reason`, `correlation_id`, số lượng đạt/lỗi vào `M23.Audit_Logs`. `Internal_Notifications` ẩn tuyệt đối nội dung chat nhạy cảm, SĐT/CCCD và lương/lý do nghỉ `M22` (`6.6`, `6.8`); click deep-link ép recheck ACL `M14`. `M20.SubjectErasureExecuted` (`erased_subject_refs[]`) kích hoạt scrub toàn bộ `Command_Palette_Index`, `Read_Model_Projections`, `Notification_Preferences_Digest`, `Internal_Notifications` và `Cold_Archive_Partitions`; `Cold_Archive_Partitions` tôn trọng `active_legal_hold_ids[]`. |
| **Tests** | `PF-T01..PF-T11`, `NFR01`, `NFR02` (4G mô phỏng RTT/bandwidth), `NFR03`, `NFR07`, `NFR09` (`U24`), `SL01-T05` (`lease dedup`), `INT23` / `CEO-U18` (`GUARDED_EXECUTION`), `U21` / `INT26` (`DR cache wipe & notification expiry`). Toàn bộ ở trạng thái **`Not Run`**. |

---

## 2. Schemas Đầy đủ cho 4 Cổng Hiệu năng & Năng suất (`C24` JSON Schemas)

> **Quy ước kiểm chứng JSON:** Mọi khối `json` dưới đây tuân thủ cú pháp JSON chuẩn (`json.loads()` hợp lệ, không dùng comment).

### 2.1. Cổng 1 — `ExecuteDryRunAndCommitBulkCommandInput` & `ExecuteDryRunAndCommitBulkCommandOutput` (`M24-F03`, `INV-25`)

```json
{
  "ExecuteDryRunAndCommitBulkCommandInput": {
    "tenant_id": "uuid (NN — suy xuất từ verified session)",
    "workspace_id": "uuid (NN)",
    "actor_id": "uuid (NN)",
    "expected_permission_version": "integer (bigint NN — kiểm tra M14 GUARDED_EXECUTION)",
    "mode": "DRY_RUN | COMMIT",
    "dry_run_batch_id": "uuid | null (bắt buộc non-null khi mode = COMMIT)",
    "domain_module": "M02 | M03 | M04 | M11 | M12 | M13 | M16 (CẤM M04 bulk ACTIVATE_VERSION lên JOURNEY_VERSION hoặc bypass suppression, CẤM CỨNG M05 Referral/Reward/Payout/Dispute/Loyalty/Advocacy theo INV-25 & BLK-M05-05, CẤM CỨNG M06 AI Draft/Transcript/Inference/Score/RAG/Policy bulk approve/apply/send theo INV-25 & BLK-M06-04, CẤM M07 Quote/Financial Approval, CẤM M08 Contract/StartAuth/Termination, CẤM M09 AR/Payment/Allocation/Refund/Period, CẤM M10 Commission/Payout/Adjustment/Reservation, CẤM M15 BriefTemplate/Brief/IMC/Campaign/AspectApproval/LaunchGate/Spend/AdGroup/Experiment/Variant/LearningItem WF-U04, CẤM M17 Budget/Commitment/Actual/MediaFunding/Health, CẤM CỨNG M18 11/11 bảng KPI/Fact/Snapshot/Attribution/Export/DQ/Schedule theo INV-25 & BLK-M18-04, CẤM CỨNG M21 12/12 bảng Partner Data Profile/Dataset/Report/Reconciliation/Exception theo INV-25 & MDQ-02, CẤM CỨNG M22 35/35 bảng Employee/Employment_Contract/Attendance/Leave/Payroll/Salary_Payment_Batch theo INV-25 & MDQ-02, và CẤM M12 RECOVERY_* / CAPA_* / SURVEY_* / VOC_* theo INV-25)",
    "command_type": "ASSIGN_OWNER | ADD_TAG | REMOVE_TAG | CHANGE_DUE_DATE | CLOSE_NON_FINANCIAL | SNOOZE_TASK | MIGRATE_JOURNEY_VERSION",
    "items": [
      {
        "resource_type": "LEAD | DEAL | CONVERSATION | JOURNEY | JOURNEY_INSTANCE | AUDIENCE_SEGMENT | TICKET | APPOINTMENT | TASK | FEEDBACK_ENTRY (CẤM JOURNEY_VERSION / JOURNEY_STEP_EXECUTION / SEND_FREQUENCY_RESERVATION / JOURNEY_EXECUTION_LOG / REFERRAL_CODE / REFERRAL / REFERRAL_ATTRIBUTION_LOCK / REFERRAL_REWARD_LEDGER / REFERRAL_PAYOUT_BATCH / REFERRAL_PAYOUT_BATCH_ITEM / REFERRAL_DISPUTE / LOYALTY_ACCOUNT / LOYALTY_POINT_RESERVATION / LOYALTY_LEDGER / ADVOCATE_REVIEW_ATTESTATION / AI_PROMPT_MODEL_CONFIG / AI_INFERENCE_JOB / AI_CALL_TRANSCRIPT / AI_DRAFT / AI_DRAFT_APPROVAL / AI_LEAD_SCORE / AI_KNOWLEDGE_CHUNK / AI_USAGE_QUOTA / AI_EVALUATION_GUARD / AI_BACKTEST_RUN / QUOTE / CONTRACT / START_AUTHORIZATION / TERMINATION_SETTLEMENT / PAYMENT / PAYMENT_OBLIGATION / PAYMENT_ALLOCATION / REFUND_RESERVATION / FINANCE_PERIOD / OBLIGATION_ADJUSTMENT / COMMISSION / COMMISSION_POLICY_SNAPSHOT / COMMISSION_POOL / COMMISSION_POOL_SHARE / COMMISSION_ENTRY / COMMISSION_STATUS_EVENT / COMMISSION_ADJUSTMENT / COMMISSION_PAYOUT_BATCH / COMMISSION_PAYOUT_RESERVATION / PAYOUT_SETTLEMENT_EVENT / COMMISSION_DISPUTE / TICKET_SLA_CLOCK / TICKET_UPDATE_PROMISE / TICKET_REMEDY_PROPOSAL / MAJOR_INCIDENT / SURVEY_PROGRAM / SURVEY_INVITATION / RECOVERY_CASE / RECOVERY_PROMISE_REMEDY / RECOVERY_CASE_EVENT / CAPA_ACTION / VOC_METRIC_SNAPSHOT / BRIEF_TEMPLATE / STRATEGY_BRIEF / STRATEGY_BRIEF_REVISION / IMC_PLAN / CAMPAIGN / CAMPAIGN_ASPECT_APPROVAL / LAUNCH_GATE_DECISION / CAMPAIGN_SPEND_DAILY / AD_GROUP / EXPERIMENT / EXPERIMENT_VARIANT / LEARNING_ITEM / BUDGET / BUDGET_REVISION / BUDGET_LINE / COST_COMMITMENT / COST_ACTUAL_ENTRY / BUDGET_ADJUSTMENT / MEDIA_FUNDING_AUTHORIZATION / MEDIA_FUNDING_LEDGER_ENTRY / HEALTH_EVALUATION / BUDGET_LIFECYCLE_EVENT / KPI_DEFINITION / KPI_TARGET / METRIC_FACT / TOUCHPOINT / OUTCOME_EVENT / REPORT_SNAPSHOT / PNL_REPORT / ATTRIBUTION_CREDIT / PLATFORM_EXPORT_INTENT / DATA_QUALITY_ISSUE / ADHOC_REPORT_QUERY / REPORT_SCHEDULE / PARTNER_DATA_PROFILE / PARTNER_DATASET / PARTNER_REPORT / PARTNER_EXCEPTION_CASE / EMPLOYEE / EMPLOYMENT_CONTRACT / ATTENDANCE / LEAVE_REQUEST / PAYROLL / SALARY_PAYMENT_BATCH / FINANCIAL_APPROVAL)",
        "resource_id": "uuid (NN)",
        "expected_row_version": "integer (bigint NN — chống ghi đè mù)"
      }
    ],
    "command_params": {
      "target_owner_id": "uuid | null",
      "tag_codes": ["string"],
      "new_due_at": "timestamptz | null (UTC)",
      "target_status": "NURTURE | DORMANT | DISQUALIFIED | null (chỉ dùng khi domain_module = M02 & resource_type = LEAD & CLOSE_NON_FINANCIAL)",
      "reason_code": "string | null (từ M23.Shared_Dictionaries khi CLOSE_NON_FINANCIAL)",
      "reason": "string (NN — 1..1000 chars cho audit)"
    },
    "validation_note": "M02 matrix (INV-25): chi cho phep LEAD (ASSIGN_OWNER | ADD_TAG | REMOVE_TAG | CHANGE_DUE_DATE | CLOSE_NON_FINANCIAL) va DEAL (ASSIGN_OWNER | ADD_TAG | REMOVE_TAG | CHANGE_DUE_DATE); chan 403 neu gui CLOSE_NON_FINANCIAL len DEAL hoac SNOOZE_TASK len M02. M04 matrix (INV-25, Master L635, L637, DEC-20261205-WAVE5-GRILL-ME): chi cho phep JOURNEY | AUDIENCE_SEGMENT voi ASSIGN_OWNER | ADD_TAG | REMOVE_TAG va JOURNEY_INSTANCE voi ADD_TAG | REMOVE_TAG | CLOSE_NON_FINANCIAL | MIGRATE_JOURNEY_VERSION (dung cho bulk pause/cancel instance va di tru phien ban co Dry-Run preview khi DRAINING kem reason_code); CAM CUNG bulk ACTIVATE_VERSION len JOURNEY_VERSION va cam bypass suppression / send-frequency cap. M13 matrix: chi cho phep APPOINTMENT voi ASSIGN_OWNER | ADD_TAG | REMOVE_TAG | CLOSE_NON_FINANCIAL (huy lich kem reason_code); chan 403/422 neu bulk override suc chua vat ly hoac tao ket qua COMPLETED/NO_SHOW gia. M11 matrix (INV-25, FR18): chi cho phep TICKET voi ASSIGN_OWNER | ADD_TAG | REMOVE_TAG (giu nguyen dong ho SLA dang chay) va CLOSE_NON_FINANCIAL chi voi S2/S3 da RESOLVED du bang chung khong gan remedy tai chinh; chan 403/422 neu bulk close S1, bulk snooze/doi han SLA hoac bulk duyet TICKET_REMEDY_PROPOSAL / MAJOR_INCIDENT. M12 matrix (INV-25): chi cho phep FEEDBACK_ENTRY voi ADD_TAG | REMOVE_TAG; CAM CUNG bulk cho SURVEY_* / RECOVERY_* / CAPA_* / VOC_* de bao ve phe duyet tai chinh va dong xac minh trung thuc. M05 matrix (INV-25, BLK-M05-05): CAM CUNG toan bo domain_module = M05 (403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN) de bao ve duyet/chi thuong, so cai diem va dong thuan Advocate. M06 matrix (INV-25, BLK-M06-04): CAM CUNG toan bo domain_module = M06 va resource_type = AI_* (403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN) de chan bulk auto-approve, bulk apply sang M03/M16 hoac bulk send tin nhan AI. M18 matrix (INV-25, BLK-M18-04): CAM CUNG toan bo domain_module = M18 va 11/11 bang KPI/Fact/Snapshot/Attribution/Export/DQ/Schedule (403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN) de bao ve duyet KPI Dictionary, P&L Snapshot, Closed-Loop Export va Data Quality Governance. M21 matrix (INV-25, MDQ-02): CAM CUNG toan bo domain_module = M21 va 12/12 bang PARTNER_* (403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN) de bao ve duyet Profile, doi soat va xuat ban Partner Report. M22 matrix (INV-25, MDQ-02): CAM CUNG toan bo domain_module = M22 va 35/35 bang HRM/Payroll (403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN) de bao ve PII nhan su, chot cong, ky luong va lo chi luong",
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  },
  "ExecuteDryRunAndCommitBulkCommandOutput": {
    "batch_id": "uuid",
    "mode": "DRY_RUN | COMMIT",
    "status": "DRY_RUN_READY | COMPLETED | PARTIAL_COMPLETED | REJECTED_FORBIDDEN_DOMAIN | FAILED",
    "total_items": "integer (>= 0)",
    "eligible_or_succeeded_count": "integer (>= 0)",
    "blocked_or_conflict_count": "integer (>= 0)",
    "item_results": [
      {
        "resource_id": "uuid",
        "item_status": "PREVIEW_ELIGIBLE | PREVIEW_BLOCKED | SUCCEEDED | CONFLICT_409 | FORBIDDEN_403 | FAILED",
        "error_code": "string | null"
      }
    ],
    "audit_log_id": "uuid | null",
    "idempotent_replay": "boolean",
    "processed_at": "timestamptz (UTC)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

**Ví dụ (`Example`) `ExecuteDryRunAndCommitBulkCommandInput` & `Output`:**

```json
{
  "ExampleExecuteDryRunAndCommitBulkCommandInput": {
    "tenant_id": "22222222-2222-4222-8222-222222222222",
    "workspace_id": "33333333-3333-4333-8333-333333333333",
    "actor_id": "11111111-1111-4111-8111-111111111111",
    "expected_permission_version": 42,
    "mode": "COMMIT",
    "dry_run_batch_id": "99999999-1111-4111-8111-111111111111",
    "domain_module": "M16",
    "command_type": "ASSIGN_OWNER",
    "items": [
      {
        "resource_type": "TASK",
        "resource_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        "expected_row_version": 3
      }
    ],
    "command_params": {
      "target_owner_id": "aaaaaaaa-1111-4111-8111-111111111111",
      "tag_codes": [],
      "new_due_at": null,
      "target_status": null,
      "reason_code": null,
      "reason": "Phan cong lai dau viec tuan 46"
    },
    "idempotency_key": "bbbbbbbb-1111-4111-8111-111111111111",
    "correlation_id": "cccccccc-1111-4111-8111-111111111111"
  },
  "ExampleExecuteDryRunAndCommitBulkCommandOutput": {
    "batch_id": "99999999-1111-4111-8111-111111111111",
    "mode": "COMMIT",
    "status": "COMPLETED",
    "total_items": 1,
    "eligible_or_succeeded_count": 1,
    "blocked_or_conflict_count": 0,
    "item_results": [
      {
        "resource_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        "item_status": "SUCCEEDED",
        "error_code": null
      }
    ],
    "audit_log_id": "eeeeeeee-1111-4111-8111-111111111111",
    "idempotent_replay": false,
    "processed_at": "2026-11-16T10:10:00Z",
    "correlation_id": "cccccccc-1111-4111-8111-111111111111",
    "schema_version": "1.0"
  }
}
```

### 2.2. Cổng 2 — `EnqueueInternalNotificationDispatchInput` & `EnqueueInternalNotificationDispatchOutput` (`M24-F05`, `SL01-T05`)

```json
{
  "EnqueueInternalNotificationDispatchInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid | null",
    "recipient_id": "uuid (NN — user nhận thông báo)",
    "source_module": "M01 | M02 | M03 | M04 | M05 | M06 | M07 | M08 | M09 | M10 | M11 | M12 | M13 | M14 | M15 | M16 | M17 | M18 | M19 | M20 | M21 | M22 | M23 | M24",
    "source_event_id": "uuid (NN)",
    "source_resource_type": "string (NN)",
    "source_resource_id": "uuid (NN)",
    "priority_tier": "URGENT | ACTIONABLE | DIGEST",
    "title_redacted": "string (NN — max 180 chars, tuyệt đối không chứa PII chat thô hoặc lương M22)",
    "deep_link_ref": "string (NN — URI nội bộ; bắt buộc recheck M14 ACL khi click)",
    "dedup_key": "string (NN — UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key) chống trùng kể cả khi workspace_id IS NULL và khi retry/crash SL01-T05)",
    "respect_quiet_hours": "boolean (default true; URGENT có thể đánh thức theo policy M23-F10)",
    "expires_at": "timestamptz (UTC NN — dùng hủy thông báo quá khứ trước T_restore khi DR)",
    "lease_ttl_seconds": "integer (default 60, range 15..300)",
    "correlation_id": "uuid (NN)"
  },
  "EnqueueInternalNotificationDispatchOutput": {
    "notification_id": "uuid",
    "recipient_id": "uuid",
    "status": "PENDING | DEFERRED_QUIET_HOURS | BLOCKED_RECIPIENT_INACTIVE | DUPLICATE_DEDUP_NOOP (ánh xạ chuẩn: BLOCKED_RECIPIENT_INACTIVE -> trạng thái BLOCKED_ACL trong M24.Internal_Notifications)",
    "scheduled_deliver_at": "timestamptz | null (UTC)",
    "requires_acl_recheck_on_open": "boolean (bắt buộc true — luôn ép recheck M14 ACL khi mở deep-link)",
    "idempotent_replay": "boolean",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

### 2.3. Cổng 3 — `QueryOrInvalidatePermissionCacheInput` & `QueryOrInvalidatePermissionCacheOutput` (`M24-F06`, `ADR-003`, `INV-25`)

```json
{
  "QueryOrInvalidatePermissionCacheInput": {
    "tenant_id": "uuid (NN)",
    "operation": "QUERY_VERSION | INVALIDATE_AND_BUMP_MIRROR | WIPE_ALL_DR_RESET",
    "principal_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT | null (null chỉ cho WIPE_ALL_DR_RESET)",
    "principal_id": "uuid | null (null chỉ cho WIPE_ALL_DR_RESET)",
    "client_permission_version": "integer | null (bigint — gửi khi QUERY_VERSION để đối chiếu client_permission_version > db_version; kiểm rollback DR phải dùng authoritative_db_version từ Primary DB M14)",
    "authoritative_db_version": "integer | null (bigint — nhận từ M14.Principal_Permission_Versions Primary DB; nếu null hoặc cache miss / sau DR wipe thì M24 bắt buộc đọc fallback Primary DB M14 trước khi kết luận BLOCK_DR_ROLLBACK_401)",
    "observed_permission_version": "integer | null (bigint — chỉ cập nhật khi observed_permission_version > current MAX)",
    "acl_epoch": "integer | null (bigint — tăng nhảy cóc khi DR Startup Fence)",
    "reason": "string | null",
    "correlation_id": "uuid (NN)"
  },
  "QueryOrInvalidatePermissionCacheOutput": {
    "cache_status": "HIT | MISS_FALLBACK_PRIMARY_DB | STALE_INVALIDATED | MONOTONIC_UPDATED | IGNORED_OUT_OF_ORDER | REDIS_UNAVAILABLE_DB_FALLBACK | DR_CACHE_WIPED | BLOCK_DR_ROLLBACK_401",
    "principal_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT | null",
    "principal_id": "uuid | null",
    "effective_cache_version": "integer | null (bigint — giá trị MAX đang giữ)",
    "effective_acl_epoch": "integer | null (bigint)",
    "requires_primary_db_reload": "boolean (true khi MISS/STALE/REDIS_UNAVAILABLE/DR_CACHE_WIPED; bắt buộc false khi BLOCK_DR_ROLLBACK_401 vì phải fail-closed ngay)",
    "requires_session_revoke_401": "boolean (true khi client_permission_version > authoritative_db_version từ M14.Principal_Permission_Versions Primary DB — buộc M23-F02 cắt phiên & M23-F08 ghi cảnh báo)",
    "wiped_entries_count": "integer | null",
    "evaluated_at": "timestamptz (UTC)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

> **Quy tắc Rollback Guard `401` (`ADR-003`, `INV-25`):** Với luồng kiểm rollback `client_permission_version > db_version -> BLOCK_DR_ROLLBACK_401`, hệ thống **KHÔNG chỉ đọc bảng cache `M24.Permission_Cache_Versions`** (vốn có thể trống sau DR wipe hoặc bị trễ đồng bộ), mà bắt buộc nhận `authoritative_db_version` từ **`M14.Principal_Permission_Versions` (Primary DB)** — hoặc đọc fallback trực tiếp từ Primary DB `M14` khi cache miss / sau DR wipe — mới quyết định `BLOCK_DR_ROLLBACK_401` (`requires_session_revoke_401 = true`, cắt phiên `M23-F02`).

### 2.4. Cổng 4 — `EnqueueQueueLaneTaskInput` & `EnqueueQueueLaneTaskOutput` (`M24-F07`, `ADR-005`, `GAP-18`)

```json
{
  "EnqueueQueueLaneTaskInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid | null",
    "lane_code": "LANE_1_REALTIME_CRITICAL | LANE_2_STANDARD_INTERACTIVE | LANE_3_HEAVY_BATCH_BACKFILL",
    "task_type": "WEBHOOK_LIVE_INGEST | INBOX_LIVE_REPLY | INTERNAL_OUTBOX_DISPATCH | NOTIFICATION_DISPATCH | READ_MODEL_PROJECT | BULK_COMMAND_CHUNK | BACKFILL_SYNC | REMOTE_MEDIA_FETCH | ASYNC_EXPORT | BI_AGGREGATION | SCHEDULED_REPORT_BUILD | CLOSED_LOOP_EXPORT_DISPATCH | COLD_ARCHIVE_PARTITION | AI_CALL_TRANSCRIBE | AI_SUMMARY_OR_DRAFT | AI_RAG_REINDEX | AI_LEAD_SCORE_EVAL | M04_SEGMENT_REFRESH | M04_QUIET_HOURS_DISPATCH | M05_LOYALTY_EXPIRY_SWEEP | M21_PARTNER_IMPORT_VALIDATE | M21_PARTNER_API_BACKFILL | M22_HR_IMPORT_VALIDATE | M22_PAYROLL_CALC_BATCH",
    "actor_id": "uuid | null",
    "expected_permission_version": "integer | null (bắt buộc non-null cho tác vụ GUARDED_EXECUTION như ASYNC_EXPORT / BULK_COMMAND_CHUNK)",
    "payload_ref": "string (NN — tham chiếu payload, không chứa secret thô)",
    "priority_weight": "integer (default 100, range 1..1000)",
    "idempotency_key": "string (NN)",
    "correlation_id": "uuid (NN)"
  },
  "EnqueueQueueLaneTaskOutput": {
    "queued_job_id": "uuid",
    "assigned_lane": "LANE_1_REALTIME_CRITICAL | LANE_2_STANDARD_INTERACTIVE | LANE_3_HEAVY_BATCH_BACKFILL",
    "backpressure_applied": "ACCEPTED | THROTTLED_DEFERRED | REJECTED_CIRCUIT_OPEN",
    "lane1_oldest_pending_age_ms": "integer (>= 0)",
    "estimated_delay_ms": "integer (>= 0)",
    "idempotent_replay": "boolean",
    "queued_at": "timestamptz (UTC)",
    "correlation_id": "uuid",
    "schema_version": "1.0"
  }
}
```

---

## 3. Domain Events Phát hành & Tiêu thụ (Qua `M23-F12.Internal_Outbox_Events` — `ADR-005`)

### 3.1. Envelope Chuẩn Mọi Sự kiện `M24` (`schema_version = "1.0"`)

```json
{
  "event_id": "uuid",
  "event_type": "M24.BulkCommandBatchCompleted | M24.AsyncExportJobCompleted | M24.QueueBackpressureStateChanged",
  "aggregate_type": "BULK_COMMAND_BATCH | ASYNC_EXPORT_JOB | QUEUE_LANE_CONFIG",
  "aggregate_id": "uuid",
  "aggregate_version": "integer (bigint >= 1)",
  "schema_version": "1.0",
  "tenant_id": "uuid",
  "workspace_id": "uuid | null",
  "occurred_at": "timestamptz (UTC)",
  "correlation_id": "uuid",
  "causation_id": "uuid | null",
  "payload": {
    "batch_id": "uuid | null",
    "lane_code": "string | null",
    "detail_note": "Object field-map cụ thể theo từng dòng Sự kiện §3.2"
  }
}
```

### 3.2. Danh mục Sự kiện `M24` Phát hành (`Published Events`)

| Event Name | Payload Trọng yếu | Consumers Bắt buộc | Hành động Phải thực thi phía Consumer |
|---|---|---|---|
| `M24.BulkCommandBatchCompleted` | `batch_id`, `actor_id`, `domain_module`, `command_type`, `total_items`, `succeeded_count`, `conflict_count`, `forbidden_count`, `completed_at` | `M23-F06`, `M24-F05`, `M24-F06`, `M04` | `M23-F06` chốt bản ghi kiểm toán; `M24-F05` thông báo tổng kết cho `actor_id`; `M24-F06` đồng bộ Read Model bị ảnh hưởng; `M04` đối chiếu kết quả bulk pause/cancel `Journey_Instances` hoặc di trú `DRAINING` đã qua Dry-Run |
| `M24.AsyncExportJobCompleted` | `async_export_job_id`, `export_request_id`, `asset_id`, `asset_version_id`, `status` (`READY \| FAILED \| BLOCKED_STALE_PERMISSION`), `row_count`, `csv_formula_neutralized` | `M23-F07`, `M24-F05`, **`M18-F10`** (`C18`) | `M23-F07` cập nhật `Export_Requests` và mở link tải ngắn hạn qua `Download Gateway SEC03` (`INV-24`, đã trung hòa cả ASCII `=,+,-,@,\t,\r` lẫn Unicode full-width `＝,＋,－,＠` mà giữ nguyên số âm hợp lệ `P-NFR06` / `E07`); `M24-F05` gửi thông báo link tải an toàn; `M18` đối chiếu kết quả xuất báo cáo |
| `M24.QueueBackpressureStateChanged` | `lane_code`, `circuit_breaker_state` (`CLOSED \| OPEN \| HALF_OPEN`), `throttle_ratio`, `lane1_oldest_pending_age_ms`, `changed_at` | `M23-F12`, `M19-F06/08`, `M04`, **`M05`** (`C05`), **`M06`** (`C06`), **`M18`** (`C18`), **`M21`** (`C21`), **`M22`** (`C22`) | `M23-F12` hiển thị cảnh báo sức khỏe làn; `M19-F06/08`, `M04`, `M05`, `M06`, `M18`, **`M21`** & **`M22`** tự động giãn nhịp Backfill/Replay, nhịp xả hàng đợi hành trình, sweeper giữ chỗ điểm / lô `FIFO`, job `AI_Inference_Jobs`, job `BI_AGGREGATION` / Ad-hoc / Scheduled Report, job nạp tệp/backfill đối tác (`M21_PARTNER_IMPORT_VALIDATE`, `M21_PARTNER_API_BACKFILL`) và job nhập HR/tính lương hàng loạt (`M22_HR_IMPORT_VALIDATE`, `M22_PAYROLL_CALC_BATCH`) tại `LANE_3` bảo vệ `LANE_1` (giữ mở đường thủ công `M06-AC03`) |

### 3.3. Danh mục Sự kiện Liên Module mà `M24` Bắt buộc Tiêu thụ (`Subscribed Events`)

| Nguồn & Event | Ý nghĩa & Hành vi Xử lý Idempotent Tại `M24` |
|---|---|
| **`M14.PermissionVersionBumped`** (`C14` — `principal_type`, `principal_id`, `new_permission_version`, `acl_epoch`) | Cập nhật `Permission_Cache_Versions` theo quy tắc **chỉ giữ `MAX(permission_version)`** (`WHERE new_permission_version > permission_version`), xóa cache Redis của principal đó (`M24-F06`), và hủy các `Internal_Notifications` đang chờ gửi chứa thông tin vượt quyền mới. Khi Redis sập, fallback trực tiếp sang Primary DB `M14` (`INV-25`). |
| **`M14.UserOffboardingLocked`** & **`M14.WorkHandoverAssigned`** (`C14`) | Khi `case_type = 'OFFBOARD'`, đánh dấu hết hạn/hủy toàn bộ `Internal_Notifications` chưa giao của `user_id`; điều chỉnh lại notification assignee khi bàn giao `WorkHandoverAssigned`. |
| **`M16.TaskCreated`** (`C16`) | `M24-F06` chiếu vào `Read_Model_Projections` (`My Work` / `Team Board` với `source_event_version` check + ACL); `M24-F05` phát `Internal_Notifications` qua `SL01-T05` lease dedup (ẩn title `PERSONAL`/context cấm). |
| **`M16.TaskDeadlineOrAssignmentChanged`** (`C16`) | `M24-F06` cập nhật projection hạn/người làm (kiểm `source_event_version > current`); `M24-F05` thông báo assignee/reviewer mới sau khi kiểm ACL. |
| **`M16.TaskLifecycleOrStageChanged`** (`C16`) | `M24-F06` cập nhật `Team Board` Kanban count/stage theo `source_event_version` (bao gồm chuyển trạng thái `REOPEN` / `Task_Events.TaskReopened`); `M24-F05` gửi thông báo thay đổi trạng thái quan trọng (`IN_REVIEW`, `REOPEN`, `BLOCKED`) theo tùy chọn Digest/Quiet Hours. |
| **`M16.TaskCompleted`** (`C16`) | `M24-F06` cập nhật trạng thái `DONE` trên `My Work`/`Team Board` và cập nhật chỉ mục tìm kiếm `Command_Palette_Index` (`INV-05`: tuyệt đối không tự đánh dấu Deliverable accepted / Ticket closed / Paid). |
| **`M16.ProjectInitialized`** (`C16`) | `M24-F06` khởi tạo/cập nhật projection danh mục dự án (`Portfolio Load` / `Team Board`) theo `source_event_version` và ACL `AGENCY`/`CLIENT` workspace. |
| **`M16.DeliverablePublishedForReview`** (`C16`) | `M24-F06` cập nhật projection Portal (`CLIENT_REVIEW` sẵn sàng review); `M24-F05` gửi thông báo link an toàn qua `SEC03` tới `PORTAL_CLIENT` thuộc `authorized_client_approvers[]` (ẩn toàn bộ dữ liệu nội bộ `AGENCY`). |
| **`M16.DeliverableReworkRequested`** *(cùng `M16.DeliverableRevisionBatchOpened` `C16`)* | `M24-F06` cập nhật projection trạng thái `REWORK` & `Revision_Batches` (giữ nguyên Task vòng cũ ở `DONE`); `M24-F05` cảnh báo PM / Delivery Lead. |
| **`M16.DeliverableAccepted`** (`C16`) | `M24-F06` cập nhật projection nghiệm thu & độ tin cậy milestone; `M24-F05` thông báo tới PM/AM/Finance theo cấu hình. |
| **`M16.ClientWaitIntervalRecorded`** (`C16`) | `M24-F06` cập nhật projection chỉ báo chờ khách trên `Team Board` / `Portfolio Load` (giữ nguyên `committed_due_at`, tách bạch `Client-Wait` khỏi KPI nội bộ). |
| **`M20.SubjectErasureExecuted`** (`C20` — `erased_subject_refs[]`, `endpoint_hmac_hashes_by_version[]`) | `M24-F08` & `M24-F06` scrub sạch PII và dữ liệu đối tượng bị xóa trên **`Command_Palette_Index`**, **`Read_Model_Projections`**, **`Notification_Preferences_Digest`**, **`Internal_Notifications`** và **`Cold_Archive_Partitions`** khớp `erased_subject_refs[]` / `endpoint_hmac_hashes_by_version[]` (trừ phần có `active_legal_hold_ids` khác rỗng, thay bằng `REDACTED-SUBJECT-#...`). |
| **`M20.LegalHoldChanged`** (`C20`) | Cập nhật mảng **`active_legal_hold_ids uuid[]`** trên `Read_Model_Projections` và `Cold_Archive_Partitions`, chặn cứng job purge của `M24-F08` khi mảng không rỗng. |
| **`M23.FeatureFlagUpdated`** (`C23` — `flag_key`, `scope_type`, `scope_id`, `state`) | Kích hoạt/đóng các tính năng UX/Scale (`Ctrl+K`, `Split-View`, `Bulk`, `Quick Replies`, `Async Export`) đồng bộ cả giao diện lẫn endpoint. |
| **`M23.TenantOperatingModeChanged`**, **`M23.BreakGlassApproved`**, **`M23.BreakGlassRevoked`** (`C23`) | `M24-F05` phát cảnh báo tức thì về `Owner/CEO` khi phát sinh `self_approved_in_pilot_mode = true` hoặc hạ chế độ `TEAM -> SOLO_PILOT`; `M24-F06` làm mới trạng thái cache liên quan qua `M14`. |
| **`M01.ContactCreated`**, **`M01.IdentityLinked`**, **`M01.ContactProfileUpdated`**, **`M01.ContactMerged`**, **`M01.ContactUnmerged`**, **`M01.AccountRoleChanged`** (`C01`) | `M24-F06` cập nhật chỉ mục tìm kiếm `Command_Palette_Index` (`CONTACT \| ACCOUNT`) và làm mới con trỏ `Read_Model_Projections` (`CUSTOMER_360_TIMELINE`) theo thứ tự đơn điệu `source_event_version` (chỉ chiếu tóm tắt đã mask PII, không làm nguồn ghi `INV-03/04/25`); khi `ContactMerged`/`ContactUnmerged`, không hồi sinh dữ liệu đã xóa/ẩn bởi ACL hiện hành. |
| **`M03.MessageReceived`**, **`M03.ConversationTriaged`**, **`M03.ConversationAssigned`**, **`M03.MessageDeliveryOrReadRecorded`**, **`M03.ResponseTargetCompleted`**, **`M03.ResponseTargetBreached`** (`C03`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`CONVERSATION`) và làm mới `Read_Model_Projections` (`INBOX_CONVERSATION_QUEUE \| CUSTOMER_360_TIMELINE`) đơn điệu theo `source_event_version` (không lưu PII thô, áp ACL `M14` live & masking Queue trước `Claim` theo `C03`); `M24-F05` phát `Internal_Notifications` đã ẩn danh PII cho `ConversationAssigned` / `ResponseTargetBreached` và recheck ACL qua `C03.QueryAuthorizedConversationContext` khi bấm deep-link. |
| **`M02.LeadCreated`**, **`M02.LeadAssignedOrClaimed`**, **`M02.LeadStatusOrHandoverChanged`**, **`M02.LeadConvertedToDeal`**, **`M02.DealStageOrHoldChanged`**, **`M02.DealWonHandedOff`**, **`M02.DealLostOrReopened`**, **`M02.ActivityRecorded`** (`C02`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`LEAD \| DEAL`) và làm mới `Read_Model_Projections` (`LEAD_PIPELINE_BOARD \| DEAL_PIPELINE_BOARD \| TODAY_SALES_QUEUE \| CUSTOMER_360_TIMELINE`) đơn điệu theo `source_event_version` (giữ `CX-U01` cô lập cross-account, không lưu PII thô & không làm nguồn ghi `INV-03/04/25`); `M24-F05` phát thông báo phân bổ/leo thang SLA/quá hạn `hold_review_at` và recheck ACL qua `C02.QueryAuthorizedPipelineContext` khi mở deep-link. |
| **`M13.AppointmentTentativeOrHoldCreated`**, **`M13.AppointmentConfirmed`**, **`M13.AppointmentRescheduledOrCancelled`**, **`M13.AppointmentOutcomeRecorded`**, **`M13.ResourceHoldExpiredOrReleased`** (`C13`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`APPOINTMENT`) và làm mới `Read_Model_Projections` (`MY_WORK_SUMMARY` cho hạng mục `source_type = 'CRM_APPOINTMENT'` không nhân bản sang `M16.Tasks`, `TODAY_SALES_QUEUE`, `CUSTOMER_360_TIMELINE`) đơn điệu theo `schedule_version` / `source_event_version` (giữ che `"Busy (Shared Resource)"` chéo workspace); `M24-F05` phát thông báo nội bộ đã ẩn PII cho người dự/chủ lịch và recheck ACL `M14` khi mở deep-link. |
| **`M07.QuoteRevisionApproved`**, **`M07.QuoteSentToCustomer`**, **`M07.QuoteAccepted`**, **`M07.QuoteSuperseded`**, **`M07.QuoteExpiredOrRejected`**, **`M07.QuoteLostOrVoided`** ([C07](M07-QUOTE-COMMITMENT.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`QUOTE`) & `Read_Model_Projections` (`DEAL_PIPELINE_BOARD \| CUSTOMER_360_TIMELINE`) đơn điệu theo `source_event_version` (tuyệt đối không nhúng `cost/margin` vào projection công khai theo `BOPLA` & `INV-25`); `M24-F05` phát thông báo duyệt/gửi/chốt Quote cho Quote Owner và recheck ACL `C14` + `C07-P01` khi mở deep-link. |
| **`M08.ContractLinkedToDeal`**, **`M08.ContractActivated`**, **`M08.OrderScheduleCommitted`**, **`M08.DeliveryHandoffUpdated`**, **`M08.StartAuthorizationUpdated`**, **`M08.NoticeDeadlineApproaching`**, **`M08.TerminationSettlementApproved`**, **`M08.ContractCancelledOrTerminated`** (`C08`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`CONTRACT \| ORDER`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` (sạch BOPLA, tuyệt đối không nhúng `cost/margin/commission` `CEO-U17` & không làm nguồn ghi `INV-25`); `M24-F05` phát thông báo nội bộ cho Delivery Handoff, Start Auth, Notice Deadline (`Quiet Hours`, bỏ qua spam quá khứ `CUTOVER_INFLIGHT` `INT30`) & Termination và recheck ACL `C14` + `C08-P01` khi mở deep-link. |
| **`M09.ObligationCreatedOrAdjusted`**, **`M09.PaymentConfirmed`**, **`M09.DepositOrPaymentAllocated`**, **`M09.AllocationCommittedOrReversed`**, **`M09.InvoiceAllocationLinked`**, **`M09.RefundReservedOrConfirmed`**, **`M09.FinancePeriodClosed`** ([C09](M09-ALLOCATION-REFUND-EVENTS.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`PAYMENT \| PAYMENT_OBLIGATION`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE`) đơn điệu theo `aggregate_version` (sạch BOPLA, tuyệt đối không nhúng số TK ngân hàng/chi tiết trả hộ/xóa nợ & không làm nguồn ghi `INV-25`); `M24-F05` phát cảnh báo nội bộ cho `UNIDENTIFIED_PAYER`, `UNKNOWN_OUTCOME` vượt TTL (`RV08`), `Period Close`, và **tự động bỏ qua nhắc nợ khi `dispute_active = true` (`CEO-U24`) hoặc `suppress_automation_on_cutover = true` (`Master 9.6`)**, luôn recheck ACL `C14` + `C09-P01` khi mở deep-link. |
| **`M10.PolicySnapshotAndPoolLocked`**, **`M10.CommissionEntryPostedOrReversed`**, **`M10.CommissionStatusTransitioned`**, **`M10.CommissionPayoutReservedOrReleased`**, **`M10.CommissionPayoutSettled`**, **`M10.CommissionAdjustmentPosted`**, **`M10.CommissionDisputeOrClawbackCaseUpdated`** ([C10](M10-COMMISSION-PAYOUT-ROUTE.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`COMMISSION_PAYOUT_BATCH \| COMMISSION_DISPUTE`) & `Read_Model_Projections` đơn điệu theo `aggregate_version` (sạch BOPLA: **tuyệt đối không nhúng số tiền hoa hồng hay tỷ trọng cá nhân vào search subtitle/projection công khai, chặn cứng `PORTAL_CLIENT` `CEO-U17`** & không làm nguồn ghi `INV-25`); `M24-F05` gửi thông báo nội bộ chỉ tới đúng `beneficiary_user_id` / `FINANCE_APPROVER` / `HR_PAYROLL` (**ẩn tuyệt đối số tiền hoa hồng trong tiêu đề push notification**, cảnh báo `URGENT` khi `UNKNOWN_OUTCOME` `H-T38 + BR-H16`, bỏ qua spam khi `suppress_automation_on_cutover = true`) và luôn recheck ACL `C14` + `C10-P01` khi bấm deep-link. |
| **`M17.BudgetRevisionApproved`**, **`M17.BudgetAdjustedOrReallocated`**, **`M17.CostCommitmentReservedOrReleased`**, **`M17.ActualCostRecordedOrReversed`**, **`M17.BudgetPacingOrOverrunAlertRaised`**, **`M17.MediaFundingStatusChanged`**, **`M17.CampaignProjectHealthUpdated`**, **`M17.BudgetClosedOrFrozen`** ([C17](M17-MEDIA-FUNDING-EVENTS.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`BUDGET \| MEDIA_FUNDING_AUTHORIZATION`) & `Read_Model_Projections` (`PORTFOLIO_LOAD \| CUSTOMER_360_TIMELINE`) đơn điệu theo `aggregate_version` (sạch BOPLA: **tuyệt đối không nhúng `cost_rate_snapshot_json`, `standard_cost_rate` hay biên lợi nhuận gộp nội bộ vào search subtitle/projection công khai, ẩn hoàn toàn các dòng `AGENCY_SERVICE_ECONOMICS` & `AGENCY_ACQUISITION_COST` khỏi `PORTAL_CLIENT` `INV-02`, `CEO-U17`** & không làm nguồn ghi `INV-25`); `M24-F05` gửi thông báo nội bộ cho `BudgetPacingOrOverrunAlertRaised`, `MediaFundingStatusChanged` (`URGENT` khi `SUSPENDED` + `Kill-Switch Task` `INT16`), `CampaignProjectHealthUpdated` (khử trùng lặp theo `incident_group_key` `RV19`, bỏ qua spam khi `suppress_automation_on_cutover = true`) và luôn recheck ACL `C14` + `C17-P01` khi bấm deep-link. |
| **`M15.StrategyBriefApproved`**, **`M15.ImcPlanApprovedOrSuperseded`**, **`M15.CampaignAspectApprovalUpdated`**, **`M15.CampaignLaunchGateEvaluated`**, **`M15.CampaignLifecycleTransitioned`**, **`M15.CampaignDailySpendRecorded`**, **`M15.ExperimentConcludedOrStopped`**, **`M15.LearningItemSanitizedAndPublished`** ([C15](M15-CAMPAIGN-LAUNCH-EVENTS.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`STRATEGY_BRIEF \| IMC_PLAN \| CAMPAIGN \| LEARNING_ITEM`) & `Read_Model_Projections` (`PORTFOLIO_LOAD \| CUSTOMER_360_TIMELINE`) đơn điệu theo `aggregate_version` (sạch BOPLA: **ẩn hoàn toàn chiến dịch `AGENCY_OWN_ACQUISITION`, ghi chú nội bộ Agency và các `Learning_Items` mức `PRIVATE_CLIENT_WORKSPACE` khỏi `PORTAL_CLIENT` / khách hàng khác `INV-02`, `CEO-U17`, `CX-U17`** & không làm nguồn ghi `INV-25`); `M24-F05` gửi thông báo nội bộ/Portal khi khía cạnh bị vô hiệu hóa hạt mịn (`INVALIDATED_BY_CHANGE`), khi qua/trượt `Launch_Gate_Decisions`, hoặc khi cần dừng kênh khẩn cấp (bỏ qua spam khi `suppress_automation_on_cutover = true`) và luôn recheck ACL `C14` + `C15-P01` khi mở deep-link. |
| **`M11.TicketCreatedOrTriaged`**, **`M11.TicketSlaClockCompletedOrBreached`**, **`M11.TicketUpdatePromiseScheduledOrMissed`**, **`M11.TicketResolutionRouteDispatched`**, **`M11.TicketRemedyProposalStatusChanged`**, **`M11.TicketResolvedOrReopened`**, **`M11.TicketClosed`**, **`M11.MajorIncidentOrEscalationUpdated`**, **`M11.SecurityOrPrivacyIncidentEscalated`**, **`M11.TicketEscalatedToRecovery`** ([C11](M11-TICKET-SLA-EVENTS.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`TICKET \| MAJOR_INCIDENT`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` (sạch `Zero-Disclosure` cho `UNVERIFIED_PROVISIONAL` `CX-U12` và sạch BOPLA cho `PORTAL_CLIENT` — **cắt `100%` `INTERNAL_NOTE` `CX-U04`, dự thảo đền bù chưa duyệt & dữ liệu khách khác** `INV-02`, `INV-25`); `M24-F05` gửi thông báo cảnh báo sắp trễ/vi phạm SLA, lỡ hẹn `WallClock`, leo thang sau `2` vòng thu hồi (`U04`) và cảnh báo an ninh khẩn `Privacy/Security` (gom bão thông báo theo `incident_group_key` `RV19`, bỏ qua `HISTORICAL_IMPORT` `OC09`), luôn recheck ACL `C14` + `C11-P01` khi mở deep-link. |
| **`M12.FeedbackRecorded`**, **`M12.SurveyInvitationLifecycleUpdated`**, **`M12.VocMetricSnapshotComputed`**, **`M12.QualityGateEvidenceEvaluated`**, **`M12.RecoveryCaseCreatedOrTriaged`**, **`M12.RecoveryCallbackRefusalRecorded`**, **`M12.RecoveryRemedyProposalUpdated`**, **`M12.RecoveryCaseVerifiedOrClosed`**, **`M12.CapaActionUpdatedOrLessonPublished`** ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`FEEDBACK_ENTRY \| RECOVERY_CASE \| CAPA_ACTION`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` (sạch BOPLA & `Zero-Disclosure` `CX-U12`: chỉ hiển thị phản hồi/ca khắc phục của khách đã xác minh, **cắt `100%` `CAPA_ACTION` nội bộ, dự thảo `Recovery_Promises_And_Remedies` chưa duyệt và `rca_internal_notes` khỏi `PORTAL_CLIENT` `CEO-U17`**, không làm nguồn ghi `INV-25`); `M24-F05` gửi thông báo nội bộ đã ẩn danh PII (`Redact-Before-Insert`, tôn trọng `Quiet Hours` & chống bão) cho Detractor, `APPROVER_SPONSOR`, `RECOVERY_REMEDY_APPROVAL`, quá hạn `Recovery_Promise`, hay SLA `CAPA` và luôn recheck ACL `C14` + `C12-P01` khi mở deep-link. |
| **`M04.JourneyVersionLifecycleChanged`**, **`M04.JourneyInstanceEnrolled`**, **`M04.JourneyStepExecutedOrHeld`**, **`M04.FrequencyArbitrationRecorded`**, **`M04.JourneyInstanceCompletedOrExited`**, **`M04.AudienceSegmentRefreshed`** (`C04`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`JOURNEY \| AUDIENCE_SEGMENT`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` / `source_event_version` (sạch BOPLA: **ẩn hoàn toàn cấu hình kịch bản/phân khúc nội bộ `AGENCY` khỏi `PORTAL_CLIENT`, không lưu PII thô `INV-02`, `CEO-U17`** & không làm nguồn ghi `INV-25`); `M24-F05` gửi thông báo nội bộ đã ẩn danh PII cho chủ kịch bản khi bước rơi vào `HELD` chờ gỡ kẹt hoặc cảnh báo `self_approved_in_pilot_mode = true` (bỏ qua spam khi `suppress_automation_on_cutover = true`), luôn recheck ACL `C14` + `C04` khi mở deep-link. |
| **`M05.ReferralSubmittedOrEligibilityChanged`**, **`M05.ReferralAttributionLockedOrAmended`**, **`M05.ReferralRewardPostedOrReversed`**, **`M05.ReferralPayoutBatchStatusChanged`**, **`M05.LoyaltyPointsPostedOrReserved`**, **`M05.AdvocateAttestationUpdatedOrRevoked`** (`C05`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`REFERRAL \| REFERRAL_PAYOUT_BATCH \| REFERRAL_DISPUTE \| ADVOCATE_REVIEW_ATTESTATION`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` / `source_event_version` (sạch BOPLA & Non-Disclosure `CX-U12`: **tuyệt đối không nhúng số tiền thưởng, giá trị Deal/Hợp đồng bên mua hay lô chi nội bộ vào search subtitle/projection cho `PORTAL_CLIENT` `INV-02`, `CEO-U17`** & không làm nguồn ghi `INV-25`); `M24-F05` phát thông báo nội bộ đã ẩn PII cho Data Steward / Finance / Marketing (cảnh báo `URGENT` khi `PAYOUT_LOCKED_UNKNOWN_OUTCOME` `INV-26` hoặc rút đồng thuận Case Study `<= 72h`, bỏ qua khi `cutover_origin_mode != 'LIVE'`), luôn recheck ACL `C14` + `C05-P01` khi mở deep-link. |
| **`M06.AiInferenceJobStatusChanged`**, **`M06.AiDraftLifecycleUpdated`**, **`M06.AiLeadScoreComputedOrOverridden`**, **`M06.AiModelConfigLifecycleChanged`**, **`M06.PromptInjectionOrToolDenialDetected`**, **`M06.QuotaOrCircuitBreakerTripped`** (`C06`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`AI_DRAFT`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD \| TODAY_SALES_QUEUE`) đơn điệu theo `aggregate_version` / `source_event_version` (sạch BOPLA & Non-Disclosure `INV-02`, `INV-25`: **chặn cứng `PORTAL_CLIENT` khỏi mọi mục AI nội bộ, tuyệt đối không nhúng transcript thô, PII hay nội dung bản nháp chưa duyệt vào search subtitle/projection**); `M24-F05` phát thông báo nội bộ đã ẩn danh PII (`Redact-Before-Insert`, tôn trọng `Quiet Hours`) cho Reviewer phụ trách khi bản nháp sẵn sàng / cần xác minh STT và phát cảnh báo `URGENT` cho Privacy/Security Ops khi xảy ra `UNKNOWN_OUTCOME` (`INV-26`), `PromptInjectionOrToolDenialDetected` (`INT28`) hoặc `QuotaOrCircuitBreakerTripped`, luôn recheck ACL `C14` + `C06-P01` khi mở deep-link. |
| **`M18.KpiDefinitionOrTargetActivated`**, **`M18.ReportSnapshotPublishedOrRestated`**, **`M18.AccountCompositeHealthAggregated`**, **`M18.DataQualityIssueLifecycleChanged`**, **`M18.ClosedLoopConversionExportStatusChanged`**, **`M18.ScheduledReportDeliveryExecuted`** (`C18`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`KPI_DEFINITION \| REPORT_SNAPSHOT \| DATA_QUALITY_ISSUE`) & `Read_Model_Projections` (`M18_EXEC_KPI_CARDS \| M18_PNL_CONSOLIDATED_SUMMARY \| M18_DATA_QUALITY_COCKPIT \| CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` / `source_event_version` (sạch BOPLA & `k-anonymity` `BR-H21`/`H-T44`: **tuyệt đối không nhúng P&L nội bộ Agency, `standard_cost_rate`, lương cá nhân hay báo cáo nội bộ `M18-F08/09/11` vào search subtitle/projection cho `PORTAL_CLIENT` `INV-02`, `CEO-U17`**, hiển thị `last_refreshed_at` trung thực & không làm nguồn ghi `INV-03/04/25`); `M24-F05` phát thông báo nội bộ đã ẩn danh PII (`Redact-Before-Insert`, tôn trọng `Quiet Hours`) khi `ReportSnapshotPublishedOrRestated`, `DataQualityIssueLifecycleChanged` (`CRITICAL`), `ClosedLoopConversionExportStatusChanged` (`UNKNOWN_OUTCOME`) hoặc `ScheduledReportDeliveryExecuted` (link tải qua `SEC03`), luôn recheck ACL `C14` + `C18-P01` khi mở deep-link. |
| **`M21.PartnerDatasetCommitted`**, **`M21.PartnerDataCoverageChanged`**, **`M21.PartnerSharingRevoked`**, **`M21.PartnerReportPublished`**, **`M21.PartnerExceptionOpened`** (`C21`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`PARTNER_DATA_PROFILE \| PARTNER_REPORT \| PARTNER_EXCEPTION_CASE`) & `Read_Model_Projections` (`BI_KPI_WIDGET \| PORTFOLIO_LOAD`) đơn điệu theo `aggregate_version` / `source_event_version` (sạch BOPLA & `O06 = AGGREGATE_ONLY`: chỉ chiếu bản công bố đúng `client_workspace_id` cho `PORTAL_CLIENT`, xóa ngay projection khi nhận `M21.PartnerSharingRevoked` & không làm nguồn ghi `INV-02/03/25`); `M24-F05` phát thông báo nội bộ/Portal đã ẩn PII khi `PartnerReportPublished` hoặc `PartnerExceptionOpened` (link tải tệp qua `SEC03`, tôn trọng `Quiet Hours`) và luôn recheck ACL `C14` + `C21-P01` khi mở deep-link. |
| **`M22` HR Events** (`C22` — `hr.employment.changed.v1`, `hr.availability.changed.v1`, `hr.attendance.locked.v1`, `hr.payroll.locked.v1`, `hr.salary.settled.v1`, `hr.offboarding.effective.v1`) | `M24-F06` cập nhật chỉ mục `Command_Palette_Index` (`EMPLOYEE`) & `Read_Model_Projections` đơn điệu theo `aggregate_version` / `source_event_version` dưới khóa nghiêm ngặt **`Master 6.8` & `INV-02` (`PORTAL_CLIENT -> 404`, tuyệt đối KHÔNG lưu/nhúng số tiền lương, phụ cấp, số tài khoản ngân hàng, CCCD hay lý do nghỉ bệnh/thai sản vào search subtitle, projection hay tiêu đề thông báo)**; `M24-F05` chỉ gửi thông báo sự kiện chung (`"Phiếu lương kỳ MM/YYYY đã sẵn sàng"`, `"Chấm công kỳ đã chốt"`, cảnh báo `URGENT` khi `UNKNOWN_OUTCOME` lô chi lương `H-T38 + BR-H16` tới `Payroll/Finance`) và luôn recheck ACL `C14` khi mở deep-link. |

---

## 4. Compatibility, Privacy & Test Matrix (`MODULE-SPEC` Aligned)

| Mã Test | Mục tiêu Kiểm chứng Hợp đồng `C24` | Severity | Applicability | Status | Actual / Build / Fixture |
|---|---|---|---|---|---|
| `PF-T03` / `INV-25` | `ExecuteDryRunAndCommitBulkCommand`: chặn `COMMIT` thiếu `DRY_RUN` (`422`), chặn `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` cho tài chính/hợp đồng/erasure, chia chunk kiểm `expected_row_version` + `expected_permission_version` (`409`) | `P0 Blocker` | `SL03–SL06+` | `Not Run` | `Not Run / No Repo / Fixture-M24-BULK-03` |
| `PF-T05` / `SL01-T05` | `EnqueueInternalNotificationDispatch`: Worker crash sau dispatch trước ACK, hết lease worker khác nhận lại không gửi trùng (`dedup_key`), ẩn PII chat/lương, hoãn ngoài `Quiet Hours`, click deep-link recheck ACL `M14` | `P0 Blocker` | `SL01+` | `Not Run` | `Not Run / No Repo / Fixture-M24-NTF-05` |
| `PF-T06` / `NFR02` / `ADR-003` | `QueryOrInvalidatePermissionCache`: Nhận `M14.PermissionVersionBumped` lệch thứ tự (`v12` trước `v10`) giữ đúng `MAX = 12`; đối chiếu `client_permission_version > authoritative_db_version` (đọc từ `M14.Principal_Permission_Versions` Primary DB — không chỉ đọc bảng cache `Permission_Cache_Versions`, kể cả sau DR wipe/cache miss) trả ngay `401 BLOCK_DR_ROLLBACK_401`; khi Redis sập fallback Primary DB `M14`; Read Model mở danh sách Lead `<= 2s` trên 4G mô phỏng | `P0 Blocker` | `SL00+` | `Not Run` | `Not Run / No Repo / Fixture-M24-CACHE-06` |
| `PF-T07` / `GAP-18` | `EnqueueQueueLaneTask`: Tải bão `LANE_3` (Backfill/Export/AI) kích hoạt backpressure/circuit breaker, bảo vệ độ trễ `LANE_1` (`ONFR02 p95 <= 1s`) và `LANE_2` | `P0 Critical` | `SL00–SL07` | `Not Run` | `Not Run / No Repo / Fixture-M24-LANE-07` |
| `PF-T08` / `U21` / `INT26` | DR Restore xóa trắng 100% `Permission_Cache_Versions` + đánh dấu `EXPIRED_DR_SKIPPED` các `Internal_Notifications` trước `T_restore`; `M20.SubjectErasureExecuted` (`erased_subject_refs[]`) scrub index/projection/digest/cold partition và tôn trọng `active_legal_hold_ids` | `P0 Blocker` | `SL00+` / `SL04+` | `Not Run` | `Not Run / No Repo / Fixture-M24-DR-08` |
