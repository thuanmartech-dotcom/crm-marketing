# Public Contract: M04 — Controlled Journey Orchestration, Frequency Arbitration & Audience Segments (`C04`)

> **Tài liệu này là Public Contract ranh giới giữa `M04` (`Chăm sóc Tự động, Nuôi dưỡng, Phân khúc & Nhắc việc có Kiểm soát theo Hành trình`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M04-JOURNEY-ARBITRATION-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `4/4` cụm Wave 5 tại Phiên 2 ngày `2026-12-05` theo `DEC-20261205-WAVE5-GRILL-ME` [`GM5-01..09 = Option A`] & `OWNER-SIGNOFF-WAVE5-REVIEWED-20261205` sau Fresh-Context Re-Audit độc lập `Model: "inherit"` đạt **`0 CRITICAL | 0 HIGH`**; đồng bộ hai chiều qua `CR-20261123-M04-JOURNEY-ALIGNMENT`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT` & `CR-20261205-WAVE5-REAUDIT-HOTFIX` với `[PENDING-BACKSYNC] = 0`, bảo toàn tuyệt đối `0` chạm `00-master/` & `SL01/M16/C16` tới Bước `20b` Đầu Wave 6; các tham số định lượng [OPEN-GAP: GAP-M04-01..03], [OPEN-GAP: GAP-16], [OPEN-GAP: W-O03] giữ `Fail-Closed` trong `M23.Policy_Versions = DRAFT` chờ `Luồng C v5`; mọi sửa đổi sau mốc này bắt buộc đi qua OpenSpec `CR-*`; giữ nguyên giai đoạn `Documentation-Only` — `application_tests: Not Run`)*
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v5)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Producer:** `M04` ([M04-JOURNEY-AUTOMATION.md](../modules/M04-JOURNEY-AUTOMATION.md))
- **Consumers:** `M01`, `M02`, `M03`, **`M05` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md) — 2-Way Synced Wave 5)**, **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — 2-Way Synced Wave 5)**, `M07`, `M08`, `M09`, `M11`, `M12`, `M13`, `M14`, `M15`, `M16`, `M17`, **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)**, `M19`, `M20`, `M23`, `M24`
- **Decision_Ref:** `DEC-20261205-WAVE5-GRILL-ME (GM5-01, GM5-02, GM5-06, GM5-08); OWNER-SIGNOFF-WAVE5-REVIEWED-20261205; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; DEC-20261123-M04-GRILL-ME (BLK-M04-01..05 = Option A); CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261118-WAVE1-2-GRILL-ME (GM-01..10); DEC-20261122-WAVE3-GRILL-ME (GM3-01..10); DEC-20261123-WAVE4-GRILL-ME (GM4-01..08); ADR-002..005; ADR-008..009; INV-01..28`
- **Approved_At:** `2026-12-05`
- **Source Requirements:** `FR09`, `M04-F01..06`, `M04-AC01..04`, `ENTITY-L2781`, `UC10`, `UC11`, `UC19`, `UC21`, `U15`, `OC17`, `OC22`, `INT01`, `INT17`, `INT19`, `INT26`, `INT30`, `CEO-U24`, `CMO-U05`, `CMO-U07..10`, `CX-U15`, `CX-U18`, `CX-U20`, `RV11`, `RV17`, `CR12`, `SEC05`, `SEC-U05`, `NFR04`, `NFR06`, `NFR08`
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Version:** `1.0.0` (`schema_version: "1.0"`)
- **Scope:** `Documentation-Only | SL06 P0 PG-First MVP Thin-Slice (6/8 bảng active tại SL06: Journeys, Journey_Versions, Journey_Instances, Journey_Step_Executions, Send_Frequency_Reservations, Journey_Execution_Logs; Fast-Path 1 bước Task-only C16; 100% outbound qua C19-P02) + SL07A P1 Feature-Flagged (+2/8 bảng khóa cờ: Audience_Segments, Segment_Memberships & Multi-Branch Engine)`
- **Breaking-Change Policy:** Chỉ mở rộng additive cho trường tùy chọn mới trong cùng major version `1.x`; mọi thay đổi xóa trường, thu hẹp enum, đổi ngữ nghĩa `entry_dedup_key`, thang trọng tài `4` bậc hoặc giao thức hủy pre-socket `C19-P07` phải nâng major version và đi qua OpenSpec Change Proposal tại `02-specs/changes/` cho toàn bộ Consumer chịu ảnh hưởng.

---

## 1. Thông tin & Đặc tả Tổng quát (`12` Phần Bắt buộc)

| Phần | Quy chuẩn bắt buộc |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai điều phối trọn vẹn vòng đời hành trình chăm sóc tự động, nhắc việc có kiểm soát, trọng tài tần suất liên hành trình và phân khúc đối tượng tái sử dụng (`FR09`, `M04-F01..06`, `M04-AC01..04`, `ENTITY-L2781`) theo `[MASTER]` + `[PROPOSED]` (`decision_ref: DEC-20261123-M04-GRILL-ME`, `DEC-20261205-WAVE5-GRILL-ME`): (1) **Ranh giới Single-SSoT (`BLK-M04-01`, `GM5-08`):** `M04` sở hữu `8` bảng độc lập chuẩn `ADR-004` (`6` bảng active tại `SL06 P0` + `+2` bảng `Audience_Segments` / `Segment_Memberships` khóa cờ sang **`SL07A P1`**), chỉ đọc `M01.Contact_Rfm_Snapshots` (không tự tính lại RFM `M01-F06`), giữ nguyên nhắc lịch hẹn `fire-at-due` tại `M13` (`GM-03`), tái sử dụng `C16.CreateTaskByBusinessKey` với **`0` chạm `SL01/M16/C16`** (bật **`Fast-Path` `1` bước** cho Journey chỉ tạo Task nội bộ `C16`), và đọc lịch chuẩn/`Quiet Hours`/biểu mẫu từ `M23-F10/11` (`INV-23`); (2) **Máy trạng thái 2 tầng, Động hóa Notice Hợp đồng & Chống bão xả bù (`BLK-M04-02`, `GM5-02`, `M04-AC04`, `UC10`, `INT30`, `CX-U18`):** `Journey_Versions` chuyển bản cũ sang `DRAINING` khi kích hoạt bản mới `ACTIVE` (hỗ trợ `DRAINING <-> PAUSED`, cấm rơi khách đang chờ, di trú sang bản mới bắt buộc Dry-Run qua `C24-P01 MIGRATE_JOURNEY_VERSION` `Master L635`), lập lịch động theo `C08.notice_deadline_at` (`60d != 45d`, cấm timer tự gia hạn hợp đồng `INT30`), và bỏ qua (`EXPIRED_SKIPPED`) các bước quá `due_at + max_staleness_seconds` khi `RESUME_JOURNEY` hoặc sau sự cố ngừng chạy (middle-step tuân theo `allow_skip_stale_step`: `true` tiến bước kế, `false` thoát `EXITED_STALE` — `M04-AC04`); (3) **Bộ rào chắn An toàn Vào & Thoát Hành trình (`BLK-M04-03`, `GM5-02`, `M04-AC01`, `M04-AC02`, `INT01`, `CMO-U05`, `INT19`, `CEO-U24`, `CMO-U10`):** khóa `UNIQUE (tenant_id, workspace_id, journey_id, entry_dedup_key)` (`M04-AC01`) + partial `UNIQUE` B2B theo `(journey_id, contact_id, subject_resource_type, subject_resource_id)`, ngắt vòng lặp đệ quy `automation_hop_count > 3`, chặn cứng `intake_mode != 'LIVE'` / `cutover_origin_mode != 'LIVE'` / `suppress_automation_on_cutover = true` (`INT01`, `GM-05`), loại trừ khách trả trước cả năm đang có hợp đồng `M08` hiệu lực phục vụ khỏi `Win-back` (`CMO-U05`, `INT19`), **cắt bỏ route `C03-P03` ở `SL06–SL07` để `100%` tin gửi ngoài đi duy nhất `1` ống `C19-P02`**, và gọi ngay `C19-P07 CancelStaleDomainOutboundIntents(caller_module = 'M04')` hủy tin pre-socket không bỏ sót khi khách rút consent (`U15`, `OC17`), mở sự cố `S1` (`CMO-U10`), tranh chấp hóa đơn (`CEO-U24`), hoặc chốt Deal/Quote/Lịch hẹn; (4) **Giữ chỗ Hạn mức Nguyên tử & Thang Trọng tài 4 Bậc (`BLK-M04-04`, `GM5-02`, `M04-AC03`, `CMO-U07`, `INT17`, `CR12`):** khóa tuần tự `Send_Frequency_Reservations` dùng chung cho `caller_module IN ('M04','M05','M12')` (`RESERVED -> CONSUMED \| RELEASED \| EXPIRED`), phân xử theo `4` bậc (`TIER_1_INCIDENT_COMPLIANCE > TIER_2_CONTRACTUAL_SERVICE > TIER_3_VOC_SURVEY_RETENTION > TIER_4_MARKETING_NURTURE_UPSELL`) phối hợp `M12` survey cooldown, đủ `2` mức `CX-U15` (`GM4-04`) & `has_open_recovery_or_refund`, dời qua `Quiet Hours` (cập nhật `due_at = scheduled_dispatch_at`) kèm `deterministic_jitter_seconds` trên `Lane 3`, kiểm biến trộn `NULL / "Provisional #..."` trước `C19-P02`, và giữ `HELD_RECONCILE_REQUIRED` cấm retry mù khi `UNKNOWN_OUTCOME` (`INV-08`, `INV-26`). |
| **2. Actor/scope** | Nhân sự nội bộ (`CMO_LEAD`, `MARKETING_SPECIALIST`, `SALES_OPS`, `SALES_REP`, `ACCOUNT_MANAGER`, `CX_LEAD`, `PRIVACY_APPROVER`, `FINANCE_ACCOUNTING`, `OPS_ADMIN`, `INTEGRATION_CONNECTOR_ADMIN`) và `M04` `SERVICE_PRINCIPAL` (`acting_mode = 'SYSTEM_WORKER'`) gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode` — `RV15`, `ADR-002`). **Non-Disclosure & BOPLA (`INV-02`, `Master L639`, `U17`, [OPEN-GAP: GAP-M14-02] `O06`):** (a) `PORTAL_CLIENT` bị chặn cứng **`404 RESOURCE_NOT_FOUND_OR_DENIED`** trên toàn bộ cổng `C04-P01..P07` (`Journeys` và `Audience_Segments` thuộc không gian vận hành nội bộ `AGENCY`); (b) `INTEGRATION_CONNECTOR_ADMIN` (`Admin connector` theo `Master L639`) chỉ được xem cấu hình kỹ thuật và con số tổng hợp (`bopla_projection_tier = 'CONNECTOR_ADMIN_AGGREGATE_MASKED'`), bị che `100%` danh sách thành viên phân khúc, định danh PII khách hàng và `entry_context_redacted_json` nếu thiếu grant audience/contact hợp lệ; (c) `SALES_REP` / `ACCOUNT_MANAGER` chỉ thấy bước hành trình gắn với hồ sơ khách hàng thuộc phạm vi `C14` của mình. |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`) + kiểm `expected_permission_version` (`client_version > db_version -> 401`, stale `< db_version` ở `GUARDED_EXECUTION -> 409 AUTH_PERMISSION_VERSION_STALE` `ADR-003`). (2) **Khóa `Fail-Closed` khi Chính sách `M23.Policy_Versions = DRAFT` & `Fast-Path` Task-Only (`INV-14`, `Master L628, L639`, `GM5-08`, [OPEN-GAP: GAP-M04-01..03], [OPEN-GAP: GAP-16], [OPEN-GAP: W-O03], [OPEN-GAP: GAP-06], [OPEN-GAP: GAP-07]):** lệnh `ACTIVATE_VERSION` bị từ chối `422 JOURNEY_ACTIVATION_GATE_INCOMPLETE` nếu thiếu bất kỳ trường bắt buộc nào (`owner_user_id`, `purpose_code`, `exit_conditions`, `re_entry_mode`, `cap_scope`, `max_staleness_seconds`) hoặc (đối với mọi Journey có bước gửi ngoài `DISPATCH_C19_OUTBOUND`) nếu `M23.Policy_Versions != ACTIVE` / thiếu quyết định duyệt `M23-F04 JOURNEY_VERSION_ACTIVATION_APPROVAL` (bản nháp giữ ở `DRAFT`, việc tạo Task thủ công trên `M16` vẫn mở bình thường); riêng **Journey thuần tạo Task nội bộ `C16` (`0` bước `DISPATCH_C19_OUTBOUND`) được bật `Fast-Path` `1` bước** miễn duyệt kép `M23-F04` nhưng vẫn ghi đầy đủ `M23.Audit_Logs` (`GM5-08`). Khi thiếu `System_Calendars = ACTIVE` ([OPEN-GAP: GAP-16]), bước gửi ngoài giữ an toàn ở `HELD_PENDING_CALENDAR_POLICY` còn Task nội bộ `C16` áp fallback `due_at = now() + 24h UTC`; tại `SL06 P0`, hai cờ `ENABLE_M04_AUDIENCE_SEGMENTS_P1 = OFF` (`+2` bảng sang **`SL07A P1`**) và `ENABLE_M04_MULTI_BRANCH_ENGINE_P1 = OFF` khóa cứng tính năng `P1` trả `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE` (`RV20`). (3) **Hàng rào Khôi phục Thảm họa `DR Startup Fence` (`INT26`, `ADR-007`, `GM5-02/06`, [OPEN-GAP: GAP-12]):** khi hệ thống bật cờ `MAINTENANCE_COMPLIANCE_LOCK = true` sau PITR restore, mọi bước chờ giữ nguyên trạng thái `WAITING` (không nhảy `HELD`) và mọi scheduler/lệnh ghi của `M04` đóng băng hoàn toàn trả **`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`** cho tới khi `M20.VerifyPostRestoreComplianceGate` trả `PASSED` (`pending_reapply_count == 0`). |
| **4. Input** | Typed JSON Commands/Queries (`C04-P01..P07`) mang đủ scope tin cậy (`tenant_id`, `workspace_id`, `legal_entity_id`, `branch_id`, `business_line_id`), `idempotency_key` (`1..128` ký tự), `request_hash` (`SHA-256` payload chuẩn hóa), `expected_row_version`, `expected_permission_version`, `correlation_id`, mốc thời gian `UTC` ISO-8601. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`, không dùng comment, không đặt `{}` rỗng hay `[]` rỗng trong Schema. |
| **5. Output** | Server DTO tách biệt khỏi hàng vật lý DB, áp **BOPLA & `Master L639` PII Masking** theo `bopla_projection_tier`, công bố rõ `lifecycle_status`, `pinned_version_id`, `enrollment_decision`, `arbitration_tier`, `reservation_status`, `cancelled_pre_socket_intent_ids`, `in_flight_uninterruptible_intent_ids`, `row_version`, và `idempotent_replay`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN`, `403 SOD_MAKER_CHECKER_VIOLATION` (`INV-22`), `403 BULK_ACTIVATE_OR_SUPPRESSION_BYPASS_FORBIDDEN` (`INV-25`, `Master L635, L637`), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`INV-02`, `U17` — gồm `PORTAL_CLIENT` và truy cập ngoài scope), `409 STALE_ROW_VERSION` (`INV-09`), `409 HANDOVER_ROW_VERSION_CONFLICT` (`INV-09`), `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`), `409 AUTH_PERMISSION_VERSION_STALE` (`ADR-003`), `409 ACTIVE_INSTANCE_ALREADY_RUNNING`, `422 INVALID_CONTACT_OR_PURPOSE` (`RV11`, `OC22`), `422 JOURNEY_ACTIVATION_GATE_INCOMPLETE` (`Master L628, L639`, `INV-14`), `422 INVOICE_DISPUTE_DUNNING_PAUSED` (`CEO-U24`), `422 CALLBACK_REFUSED_VOICE_CHANNEL_FORBIDDEN` (`CX-U15`, `GM4-04`), `422 TEMPLATE_MERGE_VARIABLE_NULL_OR_PROVISIONAL` (`GM-04`), `422 AUTO_RENEW_CONTRACT_TIMER_FORBIDDEN` (`INT30`, `UC10`), `422 DRAINING_MIGRATION_DRY_RUN_REQUIRED` (`Master L635`, `INV-25`), `422 BLIND_RETRY_FORBIDDEN_ON_UNKNOWN_OUTCOME` (`INV-08`, `INV-26`), `422 RECIPIENT_INACTIVE_OR_SCOPE_MISMATCH` (`C14-P06`), `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE` (`RV20`), `423 RESOURCE_LOCKED_BY_LEGAL_HOLD` (`ADR-004`, `ADR-007`), `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` (`INT26`) *(lưu ý: các quyết định từ chối enroll hợp lệ theo chính sách trên `C04-P03` trả `200 OK` kèm `enrollment_decision = REJECTED_*` để consumer sự kiện `Lane 2` ACK sạch không đẩy nhầm vào DLQ)*. |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `DB03`): `Journeys (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Journey_Versions (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Audience_Segments (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Journey_Instances (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Journey_Step_Executions (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Send_Frequency_Reservations (SELECT ... FOR UPDATE, recipient_scope_key || ':' || cap_scope ASC)`. Đặt chỗ tần suất gửi (`C04-P04`) tuần tự hóa các worker chạy song song theo `(tenant_id, workspace_id, recipient_scope_key, cap_scope)` ngay trong giao dịch ghi Outbox (`M04-AC03`). **`INV-26` Ủy quyền Outbound Duy Nhất `1` Ống & PG Atomic Sweepers (`BLK-M04-05`, `GM5-02`, `W1-02..03`):** `M04` tuyệt đối không tự mở socket HTTP ra kênh ngoài mà ủy quyền `100%` ở `SL06–SL07` qua duy nhất **`C19.EnqueueOutboundIntent`** (`source_domain_ref = 'm04_step'`, mang `domain_send_guard: {journey_instance_id, step_execution_id}` bảo đảm `C19-P07` hủy pre-socket không bỏ sót `M04-AC02`; cắt bỏ hoàn toàn route `C03-P03` theo `GM5-02`), nơi `M19` thực thi `lease_token` fencing CAS 3 pha + Bảng Quyết định Reaper 8 nhánh (`INV-26`); Sweeper của `M04` quét **`step_status IN ('WAITING', 'DEFERRED_QUIET_HOURS') AND due_at <= now()`** và các job nền (`C24-P04`: `M04_QUIET_HOURS_DISPATCH`, `M04_SEGMENT_REFRESH`) chạy cô lập trên **`Lane 3`** bằng giao dịch PostgreSQL ngắn với `SELECT ... FOR UPDATE SKIP LOCKED` (và nếu có tác vụ chia pha nhả DB lock bắt buộc dùng `lease_token` CAS theo `INV-26`). |
| **8. Idempotency** | Mọi cổng ghi (`C04-P02..P07`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa): gửi lại cùng `(tenant_id, workspace_id, idempotency_key)` + cùng `request_hash` trả **`200 OK`** (`idempotent_replay = true`, `DUPLICATE_IDEMPOTENT_REPLAY`); cùng `idempotency_key` + khác `request_hash` trả **`409 IDEMPOTENCY_PAYLOAD_MISMATCH`** (`INV-09`, `INV-28`). Bảng `Journey_Instances` khóa cứng **`UNIQUE (tenant_id, workspace_id, journey_id, entry_dedup_key)`** trả về đúng `journey_instance_id` cũ (`DUPLICATE_DEDUP_REPLAY`) không nhân bản hiệu ứng phụ khi bus giao lặp sự kiện (`M04-AC01`, `CMO-U09`, `NFR08`). **Chuẩn gọi `C16.CreateTaskByBusinessKey` (`0` chạm `SL01/M16/C16`, `GM5-02`):** truyền `source_module = "M04"` (đã khai báo sẵn ở `C16`), `source_business_key = "m04:step:" \|\| journey_instance_id \|\| ":" \|\| step_code \|\| ":ep" \|\| attempt_seq` (`attempt_seq = 1` cho bước nhắc việc thường, tăng theo chu kỳ khi `RE_ENTRY_AFTER_EXIT_COOLDOWN` / leo thang, khớp `1:1` `M04 §3.4`), `target_resource_type = "JOURNEY"` (đã khai báo sẵn ở `C16`), chỉ gắn vào `typed_links` các thực thể người nhận Task có quyền đọc trên `C14` (`LEAD/DEAL/QUOTE/CONTRACT` khi hợp quyền, ngược lại `typed_links = []`, định danh qua `source_business_key` chống `403 BR-W09`), truyền `allow_sanitized_fallback?`, ràng buộc `assignee_user_id XOR queue_id`, `completion_criteria` NN, fallback `due_at` 2 tầng qua `C23-P04` (fallback **`due_at = now() + 24h UTC`** khi `C23-P04` trả lỗi `[OPEN-GAP: GAP-16]`), và `idempotency_key = UUIDv5(NAMESPACE_M04_TASK, tenant_id \|\| ':' \|\| source_business_key)`. **Công thức `UUIDv5` chuyển `idempotency_key` sang `C19-P02` & `C23-P03` (`AUD-W5-L01`):** (a) gọi `C19-P02 EnqueueOutboundIntent`: `idempotency_key = UUIDv5(NAMESPACE_M04_C19_OUTBOUND, tenant_id \|\| ':' \|\| workspace_id \|\| ':' \|\| COALESCE(step_execution_id::text, external_caller_ref_id::text) \|\| ':' \|\| attempt_seq::text)`; (b) gọi `C23-P03`: `idempotency_key = UUIDv5(NAMESPACE_M04_C23_CMD, tenant_id \|\| ':' \|\| workspace_id \|\| ':' \|\| aggregate_id \|\| ':' \|\| operation \|\| ':' \|\| source_idempotency_key)`. |
| **9. Transaction** | Mọi chuyển đổi trạng thái trên các bảng `Nhóm A` (`Journeys`, `Journey_Versions`, `Journey_Instances`, `Journey_Step_Executions`, `Send_Frequency_Reservations`, `Audience_Segments`, `Segment_Memberships`) được ghi đồng thời với sổ bất biến `Journey_Execution_Logs` (`Nhóm C`), `M23.Audit_Logs`, sự kiện miền vào `M23.Internal_Outbox_Events` (`Lane 2`), và (khi phát tin ngoài) bản ghi `M19.Outbound_Intents` qua `C19-P02` trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Không thực hiện cuộc gọi mạng ngoài khi đang giữ DB transaction. |
| **10. Compatibility** | SemVer `1.0.0` (`schema_version = "1.0"`). Đã đồng bộ `2` chiều (`[PENDING-BACKSYNC] = 0`) với `16` cặp Contract + Module thuộc Wave 1–4 (`C01/M01`, `C02/M02`, `C03/M03`, `C07/M07`, `C08/M08`, `C09/M09`, `C11/M11`, `C12/M12`, `C13/M13`, `C14/M14`, `C15/M15`, `C17/M17`, `C19/M19`, `C20/M20`, `C23/M23`, `C24/M24`) qua `CR-20261123-M04-JOURNEY-ALIGNMENT`, với **`M05` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md) — 2-Way Synced Wave 5)** qua `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`, với **`M06` ([C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) — 2-Way Synced Wave 5)** qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT`, và với **`M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — 2-Way Synced Wave 5)** qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`, giữ tuyệt đối **`0` dòng chỉnh sửa trên `SL01`, `M16`, `C16`** tới Bước `20b` Đầu Wave 6. Các `Journey_Instances` đang chạy neo chặt vào `pinned_version_id` trong pha `DRAINING` để bảo toàn ngữ nghĩa lịch sử, chỉ chuyển phiên bản khi chạy Dry-Run preview qua `C24-P01` (`Master L635`). |
| **11. Audit/privacy** | (1) `Journey_Execution_Logs` thuộc **`Nhóm C Append-Only`**: áp bộ lọc **`Redact-Before-Insert` PII Scrubber** (không lưu PII thô), có `occurred_at`, `received_at`, `correlation_id`, cấm tuyệt đối các cột sửa/xóa mềm và tước vĩnh viễn quyền `UPDATE/DELETE` đối với mọi runtime role kể cả `privacy_erasure_system_role` (`ADR-004`). (2) `Journey_Versions` (`design_notes_redacted`, định vị chủ thể erasure qua `referenced_subject_contact_ids[]` & `created_by`, có ngoại lệ tường minh trong trigger DB bất biến chỉ cho phép duy nhất `privacy_erasure_system_role` trên `Lane 3` sửa `design_notes_redacted` + `5` cột `INV-27`, đồng thời cấm tuyệt đối nhúng PII thô trong `entry_filter_ast_json.value_literal`) và `Journey_Instances` (`entry_context_redacted_json`) thuộc **`Nhóm A Content-Immutable / Scrubbable` (`INV-27`)**: khi nhận `M20.SubjectErasureExecuted`, nếu `cardinality(active_legal_hold_ids) > 0` thì ghi `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`; khi `cardinality(active_legal_hold_ids) = 0`, chỉ `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng **`SELECT ... FOR UPDATE`** với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (nghiêm cấm dùng `privacy_redacted_at IS NULL` làm khóa một lần), scrub sạch PII trên `design_notes_redacted` và `entry_context_redacted_json`, xóa dòng thành viên khỏi `Segment_Memberships`, thoát ngay `Journey_Instances` đang mở (`SUBJECT_ERASED`) + gọi `C19-P07` hủy intent chờ, nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at`, **giữ nguyên `content_sha256` gốc cùng số đếm phễu vô danh**, và tính lại `redacted_content_sha256`. (3) Khi nhận `M20.LegalHoldChanged` (`JOURNEY \| JOURNEY_VERSION \| JOURNEY_INSTANCE \| AUDIENCE_SEGMENT`), cập nhật `active_legal_hold_ids uuid[]` trên các bảng `Nhóm A` và tự động quét xóa bù `pending_erasure_ledger_ids[]` ngay khi mảng hold về `0`. |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `15` ca (`C04-CT01..C04-CT15` ánh xạ sang `M04-T01..M04-T18`, tách bạch rõ `C04-CT14` / `M04-T17` `200 OK` Idempotent Replay khỏi `C04-CT15` / `M04-T18` `409 Conflict` theo `INV-28`) tại Mục `4`, toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Cổng / Lệnh (`Ports / Commands` — `C04-P01` .. `C04-P07`)

| Mã Cổng | Tên Giao diện (`Port / Command`) | Phân loại | Allowed Callers | Mục đích Nghiệp vụ Cốt lõi |
| :--- | :--- | :--- | :--- | :--- |
| `C04-P01` | `QueryAuthorizedJourneyAndSegmentContext` | Query (`RO`) | Nhân sự `AGENCY` theo scope `C14`, `M18` `SERVICE_PRINCIPAL` (`PORTAL_CLIENT -> 404`) | Truy vấn cấu hình `Journeys`, `Journey_Versions`, tiến độ `Journey_Instances`, hàng đợi `HELD` và tóm tắt `Audience_Segments`; che `100%` PII danh sách thành viên với `INTEGRATION_CONNECTOR_ADMIN` (`Master L639`). |
| `C04-P02` | `ManageJourneyVersionLifecycle` | Command (`RW`) | `CMO_LEAD`, `MARKETING_SPECIALIST`, `PRIVACY_APPROVER`, `OPS_ADMIN` | Điều phối vòng đời `Journey_Versions` (`DRAFT -> IN_REVIEW -> REVIEWED -> ACTIVE <-> PAUSED` \| `ACTIVE -> DRAINING <-> PAUSED -> RETIRED`), bật `Fast-Path` `1` bước miễn `M23-F04` cho Journey thuần Task `C16` (`GM5-08`), giữ cổng `M23-F04` cho Journey có `DISPATCH_C19_OUTBOUND`, skip bước quá `max_staleness_seconds` khi `RESUME` (`M04-AC04`) và di trú `DRAINING` qua `C24-P01 MIGRATE_JOURNEY_VERSION` Dry-Run. |
| `C04-P03` | `EvaluateJourneyEntryAndEnrollment` | Command (`RW`) | `M04` `SERVICE_PRINCIPAL` (`Lane 2/3`), `SALES_OPS`, `CMO_LEAD` | Xét điều kiện vào hành trình idempotent theo `entry_dedup_key` (`1..200`, `M04-AC01`), khóa chống trùng B2B theo `(journey_id, contact_id, subject_resource_type, subject_resource_id)`, chặn `BACKFILL_HISTORY / CUTOVER_INFLIGHT` (`INT01`), ngắt vòng lặp `automation_hop_count > 3`, kiểm không có hợp đồng `M08` hiệu lực cho `Win-back` (`CMO-U05`, `INT19`) và neo động `C08.notice_deadline_at` (`60d != 45d`). |
| `C04-P04` | `ReserveOrArbitrateOutboundSendSlot` | Command (`RW`) | `M04` `SERVICE_PRINCIPAL`, `M05` (`C05` Advocacy Invite), `M12` (`C12` Cooldown Sync) | Giữ chỗ hạn mức gửi nguyên tử `Send_Frequency_Reservations` dùng chung cho `caller_module IN ('M04','M05','M12')` (`RESERVED -> CONSUMED \| RELEASED` `M04-AC03`), phân xử thang trọng tài `4` bậc phối hợp `M12`, `M05`, đủ `2` mức `CX-U15` & `has_open_recovery_or_refund`, tính `Quiet Hours + deterministic_jitter_seconds` qua `C23-P04` (cập nhật `due_at`), và chặn biến trộn `NULL / Provisional` trước duy nhất `C19-P02`. |
| `C04-P05` | `TriggerImmediateJourneyExitOrHold` | Command (`RW`) | `M04` `SERVICE_PRINCIPAL`, `OPS_ADMIN`, `ACCOUNT_MANAGER`, `FINANCE_ACCOUNTING` | Thoát hoặc kiểm dịch tức thì khi rút consent (`U15`, `OC17`), sự cố `S1` (`CMO-U10`), tranh chấp hóa đơn (`CEO-U24`), hoàn tiền, chốt Deal/Quote/Lịch hẹn hoặc gộp Contact; gọi `C19-P07` hủy pre-socket (`M04-AC02`), nhả suất `RESERVED`, và giữ `HELD_RECONCILE_REQUIRED` khi `UNKNOWN_OUTCOME` (`INV-26`). |
| `C04-P06` | `ManageAudienceSegmentAndRefresh` | Command (`RW`) | `CMO_LEAD`, `MARKETING_SPECIALIST`, `M04` `SERVICE_PRINCIPAL` (`Lane 3`) | Khóa dưới `ENABLE_M04_AUDIENCE_SEGMENTS_P1 = OFF` ở `SL06` (`422 CAPABILITY_DISABLED_IN_CURRENT_SLICE`); ở **`SL07A P1`** biên dịch AST sạch PII qua `C14.CompileScopeFilter` làm mới trên `Lane 3` (`C24-P04 M04_SEGMENT_REFRESH`), chỉ đọc `M01.Contact_Rfm_Snapshots` & `M06_AI_LEAD_SCORE`. |
| `C04-P07` | `ListOpenJourneyItemsForPrincipal` & `TransferJourneyOwnership` | Query + Command | `M14` (`M14-F06` Offboarding Orchestrator), `OPS_ADMIN`, `CMO_LEAD` | Liệt kê và bàn giao `2` pha quyền sở hữu `JOURNEY_OWNER` & `SEGMENT_OWNER` rollup vào bucket `RECURRING_TEMPLATE` của `M14-F06` (`Master L598`, `UC12`, `CEO-U15`). |

---

### 2.1. `C04-P01` — `QueryAuthorizedJourneyAndSegmentContext` (`M04-F01..06` — Query RO)

- **Mục đích & Quy tắc Khóa cứng (`ADR-002`, `INV-02`, `Master L639`, `U17`):**
  1. Bắt buộc kiểm đủ `6` GUC qua `C14`; mọi lời gọi từ `PORTAL_CLIENT` hoặc lệch workspace/grant trả cứng **`404 RESOURCE_NOT_FOUND_OR_DENIED`**.
  2. Với vai trò `INTEGRATION_CONNECTOR_ADMIN` (`Admin connector` theo `Master L639`), ép `bopla_projection_tier = 'CONNECTOR_ADMIN_AGGREGATE_MASKED'`: chỉ trả số lượng tổng hợp và trạng thái kỹ thuật, ẩn hoàn toàn danh sách thành viên `Segment_Memberships`, định danh PII khách hàng và `entry_context_redacted_json`.
  3. Thông tin RFM đính kèm trên hồ sơ phân khúc chỉ đọc từ snapshot của `M01.Contact_Rfm_Snapshots` (`M01-F06`), không tự tính lại điểm RFM.

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN — trusted from M14.BindDbTransactionContext)",
  "workspace_id": "uuid (NN — AGENCY workspace only; PORTAL_CLIENT rejected with 404)",
  "legal_entity_id": "uuid (NN)",
  "branch_id": "uuid | null",
  "caller_principal_id": "uuid (NN)",
  "caller_actor_type": "enum(INTERNAL_STAFF | INTEGRATION_CONNECTOR_ADMIN | SERVICE_PRINCIPAL | PORTAL_CLIENT, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "journey_id": "uuid | null",
  "journey_version_id": "uuid | null",
  "journey_instance_id": "uuid | null",
  "segment_id": "uuid | null",
  "contact_id": "uuid | null",
  "include_held_step_queue": "boolean (NN)",
  "include_segment_members_preview": "boolean (NN — masked/omitted for INTEGRATION_CONNECTOR_ADMIN per Master L639)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "bopla_projection_tier": "enum(FULL_AUTHORIZED_AUDIENCE | CONNECTOR_ADMIN_AGGREGATE_MASKED | SCOPED_ASSIGNEE_SUMMARY, NN)",
  "journey_summary": {
    "journey_id": "uuid (NN)",
    "journey_code": "string (NN)",
    "scenario_template_kind": "enum(LEAD_ASSET_FOLLOWUP | UNANSWERED_QUOTE_REMINDER | ONBOARDING_CADENCE | CONTRACT_RENEWAL_REVIEW | WINBACK_DORMANT | CUSTOM_CONTROLLED, NN)",
    "owner_user_id": "uuid (NN)",
    "active_version_id": "uuid | null",
    "draining_version_ids": ["uuid"],
    "purpose_code": "string (NN)",
    "cap_scope": "string (NN)",
    "row_version": "integer >= 1 (NN)"
  },
  "version_detail": {
    "journey_version_id": "uuid (NN)",
    "version_no": "integer >= 1 (NN)",
    "lifecycle_status": "enum(DRAFT | IN_REVIEW | REVIEWED | ACTIVE | DRAINING | PAUSED | RETIRED, NN)",
    "re_entry_mode": "enum(SINGLE_ENTRY_EVER | RE_ENTRY_AFTER_EXIT_COOLDOWN, NN)",
    "re_entry_cooldown_hours": "integer | null",
    "policy_version_id": "uuid | null",
    "approval_request_id": "uuid | null",
    "design_notes_redacted": "string | null"
  },
  "instance_detail": {
    "journey_instance_id": "uuid (NN)",
    "pinned_version_id": "uuid (NN)",
    "contact_id_masked_or_uuid": "string | null (null when CONNECTOR_ADMIN_AGGREGATE_MASKED)",
    "account_id": "uuid | null",
    "contract_id": "uuid | null",
    "status": "enum(SCHEDULED | RUNNING | WAITING | HELD | COMPLETED | EXITED | FAILED, NN)",
    "current_step_code": "string (NN)",
    "automation_hop_count": "integer >= 0 (NN)",
    "exit_reason_code": "string | null",
    "reassign_review_required": "boolean (NN)",
    "row_version": "integer >= 1 (NN)"
  },
  "held_steps_preview": [
    {
      "step_execution_id": "uuid (NN)",
      "step_code": "string (NN)",
      "hold_reason_code": "enum(HELD_PENDING_POLICY | HELD_PENDING_CALENDAR_POLICY | HELD_TEMPLATE_VARIABLE_INVALID | HELD_SEVERE_INCIDENT | HELD_INVOICE_DISPUTE | HELD_RECONCILE_REQUIRED, NN)",
      "due_at": "timestamptz (NN)",
      "max_staleness_seconds": "integer >= 60 (NN)",
      "escalation_owner_user_id": "uuid (NN)"
    }
  ],
  "segment_summary": {
    "segment_id": "uuid | null",
    "feature_flag_enabled": "boolean (NN)",
    "estimated_member_count": "integer >= 0 (NN)",
    "rfm_snapshot_source": "string (NN — M01.Contact_Rfm_Snapshots RO)",
    "last_refreshed_at": "timestamptz | null"
  },
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "branch_id": "22222222-2222-4222-8222-222222222201",
    "caller_principal_id": "14000001-0000-4000-8000-000000000015",
    "caller_actor_type": "INTEGRATION_CONNECTOR_ADMIN",
    "expected_permission_version": 24,
    "journey_id": "04000001-0000-4000-8000-000000000001",
    "journey_version_id": "04000002-0000-4000-8000-000000000001",
    "journey_instance_id": "04000003-0000-4000-8000-000000000001",
    "segment_id": null,
    "contact_id": null,
    "include_held_step_queue": true,
    "include_segment_members_preview": true,
    "correlation_id": "c0400001-0000-4000-8000-000000000001"
  },
  "output": {
    "bopla_projection_tier": "CONNECTOR_ADMIN_AGGREGATE_MASKED",
    "journey_summary": {
      "journey_id": "04000001-0000-4000-8000-000000000001",
      "journey_code": "JRN-2026-RENEWAL-60D",
      "scenario_template_kind": "CONTRACT_RENEWAL_REVIEW",
      "owner_user_id": "14000001-0000-4000-8000-000000000010",
      "active_version_id": "04000002-0000-4000-8000-000000000002",
      "draining_version_ids": ["04000002-0000-4000-8000-000000000001"],
      "purpose_code": "CONTRACTUAL_RENEWAL_REVIEW",
      "cap_scope": "WORKSPACE_COMMERCIAL_FOLLOWUP",
      "row_version": 4
    },
    "version_detail": {
      "journey_version_id": "04000002-0000-4000-8000-000000000001",
      "version_no": 1,
      "lifecycle_status": "DRAINING",
      "re_entry_mode": "RE_ENTRY_AFTER_EXIT_COOLDOWN",
      "re_entry_cooldown_hours": 720,
      "policy_version_id": "23000001-0000-4000-8000-000000000009",
      "approval_request_id": "23000002-0000-4000-8000-000000000044",
      "design_notes_redacted": "Nhac review gia han theo notice_deadline_at tren M08"
    },
    "instance_detail": {
      "journey_instance_id": "04000003-0000-4000-8000-000000000001",
      "pinned_version_id": "04000002-0000-4000-8000-000000000001",
      "contact_id_masked_or_uuid": null,
      "account_id": null,
      "contract_id": "08000001-0000-4000-8000-000000000001",
      "status": "HELD",
      "current_step_code": "STEP_ZNS_RENEWAL_NOTICE",
      "automation_hop_count": 1,
      "exit_reason_code": null,
      "reassign_review_required": false,
      "row_version": 2
    },
    "held_steps_preview": [
      {
        "step_execution_id": "04000004-0000-4000-8000-000000000001",
        "step_code": "STEP_ZNS_RENEWAL_NOTICE",
        "hold_reason_code": "HELD_RECONCILE_REQUIRED",
        "due_at": "2026-11-23T02:00:00Z",
        "max_staleness_seconds": 86400,
        "escalation_owner_user_id": "14000001-0000-4000-8000-000000000010"
      }
    ],
    "segment_summary": {
      "segment_id": null,
      "feature_flag_enabled": false,
      "estimated_member_count": 0,
      "rfm_snapshot_source": "M01.Contact_Rfm_Snapshots",
      "last_refreshed_at": null
    },
    "correlation_id": "c0400001-0000-4000-8000-000000000001"
  }
}
```

---

### 2.2. `C04-P02` — `ManageJourneyVersionLifecycle` (`M04-F01, M04-F06` — Command RW)

- **Mục đích & Quy tắc Khóa cứng (`BLK-M04-02`, `M04-AC04`, `Master L628, L635, L637, L639`, `INV-14`, `INV-22`, `INV-25`):**
  1. Hỗ trợ `8` thao tác vòng đời: `CREATE_DRAFT | UPDATE_DRAFT | SUBMIT_FOR_REVIEW | ACTIVATE_VERSION | PAUSE_JOURNEY | RESUME_JOURNEY | RETIRE_VERSION | MIGRATE_DRAINING_INSTANCES`. Cấm tuyệt đối bulk `ACTIVATE_VERSION` từ `C24-P01` (`403 BULK_ACTIVATE_OR_SUPPRESSION_BYPASS_FORBIDDEN`).
  2. **Cổng Kích hoạt `ACTIVATE_VERSION` (`Fail-Closed` & `Fast-Path` Task-Only `GM5-08`):** (a) **Nhánh `Fast-Path` `1` bước (`GM5-08`, `DEC-20261205-WAVE5-GRILL-ME`):** nếu `Journey_Versions` chỉ chứa các bước chờ và `CREATE_C16_TASK` (`0` bước `DISPATCH_C19_OUTBOUND`), được phép kích hoạt trực tiếp `DRAFT -> ACTIVE` miễn phiếu duyệt kép `M23-F04` (`m23_approval_request_id`, `m23_approval_decision_id`, `policy_version_id` cho phép `null`, vẫn bắt buộc ghi `M23.Audit_Logs` đầy đủ); (b) **Nhánh có bất kỳ bước gửi ngoài `DISPATCH_C19_OUTBOUND`:** bắt buộc kiểm tra phiếu phê duyệt `M23-F04` (`action_type = 'JOURNEY_VERSION_ACTIVATION_APPROVAL'`, `Maker != Checker` trả `403 SOD_MAKER_CHECKER_VIOLATION` ở chế độ `TEAM`, gắn `self_approved_in_pilot_mode = true` và cảnh báo `Owner/CEO` ở `SOLO_PILOT` theo `INV-22`) và `M23.Policy_Versions = ACTIVE` ([OPEN-GAP: GAP-M04-01..02]). Mọi nhánh đều từ chối `422 JOURNEY_ACTIVATION_GATE_INCOMPLETE` nếu thiếu `owner_user_id`, `purpose_code`, `exit_conditions`, `re_entry_mode`, `cap_scope`, `max_staleness_seconds` trên từng bước; từ chối `422 AUTO_RENEW_CONTRACT_TIMER_FORBIDDEN` nếu bất kỳ bước nào cấu hình tự động gia hạn hợp đồng không qua xác nhận thương mại (`INT30`, `UC10`).
  3. **Chuyển pha Xả cạn `DRAINING` (`DRAINING <-> PAUSED`) & Di trú có Dry-Run:** Khi phiên bản `v(N+1)` lên `ACTIVE`, phiên bản `v(N)` đang `ACTIVE` tự động chuyển sang `DRAINING` (chặn `100%` entry mới, bảo toàn `pinned_version_id = v(N)` cho các instance đang chạy; hỗ trợ `PAUSE_JOURNEY`: `DRAINING -> PAUSED` và `RESUME_JOURNEY`: `PAUSED -> DRAINING` khi khẩn cấp). Lệnh `MIGRATE_DRAINING_INSTANCES` bắt buộc truyền `verified_c24_dry_run_batch_id` từ `C24-P01 (MIGRATE_JOURNEY_VERSION)` (`422 DRAINING_MIGRATION_DRY_RUN_REQUIRED` nếu thiếu).
  4. **Chống bão xả bù khi `RESUME_JOURNEY` (`M04-AC04`) & Quy tắc `definition_spec` Nullable:** Mọi bước đang chờ có `now() > due_at + max_staleness_seconds` bị đánh dấu `EXPIRED_SKIPPED` không phát tin (nếu là bước giữa và `allow_skip_stale_step = true` thì tự tiến bước kế tiếp, ngược lại kết thúc `EXITED (EXITED_STALE)`); chỉ các bước còn hạn hiệu lực mới được kiểm lại `C20-P01` và xả có điều tiết (`throttled`). Khối `definition_spec` chỉ bắt buộc (`NN`) đối với `CREATE_DRAFT | UPDATE_DRAFT | SUBMIT_FOR_REVIEW` và được phép truyền `null` cho các lệnh chuyển trạng thái (`ACTIVATE_VERSION | PAUSE_JOURNEY | RESUME_JOURNEY | RETIRE_VERSION | MIGRATE_DRAINING_INSTANCES` — vốn cấm sửa `steps_definition_json` sau `DRAFT`).

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "branch_id": "uuid | null",
  "business_line_id": "uuid | null",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN — C14 GUARDED_EXECUTION)",
  "idempotency_key": "string(1..128) (NN)",
  "request_hash": "char(64) (NN — SHA-256 canonical payload)",
  "expected_row_version": "integer >= 1 | null (null when CREATE_DRAFT, NN for mutations)",
  "operation": "enum(CREATE_DRAFT | UPDATE_DRAFT | SUBMIT_FOR_REVIEW | ACTIVATE_VERSION | PAUSE_JOURNEY | RESUME_JOURNEY | RETIRE_VERSION | MIGRATE_DRAINING_INSTANCES, NN)",
  "journey_id": "uuid | null (null when CREATE_DRAFT creates new Journey)",
  "journey_version_id": "uuid | null",
  "target_migration_version_id": "uuid | null (NN when MIGRATE_DRAINING_INSTANCES)",
  "verified_c24_dry_run_batch_id": "uuid | null (NN when MIGRATE_DRAINING_INSTANCES per INV-25)",
  "m23_approval_request_id": "uuid | null (NN + APPROVED when ACTIVATE_VERSION has DISPATCH_C19_OUTBOUND; null permitted on Fast-Path C16 Task-only per GM5-08)",
  "m23_approval_decision_id": "uuid | null (NN + APPROVED when ACTIVATE_VERSION has DISPATCH_C19_OUTBOUND; null permitted on Fast-Path C16 Task-only per GM5-08)",
  "policy_version_id": "uuid | null (NN + ACTIVE in M23.Policy_Versions when ACTIVATE_VERSION has DISPATCH_C19_OUTBOUND; optional on Fast-Path C16 Task-only)",
  "definition_spec": {
    "journey_code": "string(1..64) (NN when definition_spec != null; entire definition_spec object is nullable / null valid when operation IN (PAUSE_JOURNEY, RESUME_JOURNEY, RETIRE_VERSION, MIGRATE_DRAINING_INSTANCES))",
    "owner_user_id": "uuid (NN)",
    "scenario_template_kind": "enum(LEAD_ASSET_FOLLOWUP | UNANSWERED_QUOTE_REMINDER | ONBOARDING_CADENCE | CONTRACT_RENEWAL_REVIEW | WINBACK_DORMANT | CUSTOM_CONTROLLED, NN)",
    "purpose_code": "string(1..64) (NN)",
    "cap_scope": "string(1..64) (NN)",
    "re_entry_mode": "enum(SINGLE_ENTRY_EVER | RE_ENTRY_AFTER_EXIT_COOLDOWN, NN)",
    "re_entry_cooldown_hours": "integer >= 0 | null",
    "exit_event_types": ["string (NN — at least 1 exit condition required)"],
    "steps": [
      {
        "step_code": "string(1..64) (NN)",
        "step_kind": "enum(WAIT_BUSINESS_CALENDAR | WAIT_CONTRACT_NOTICE_DEADLINE | CREATE_C16_TASK | DISPATCH_C19_OUTBOUND | BRANCH_CONDITION_P1, NN)",
        "max_staleness_seconds": "integer >= 60 (NN — expiry window per M04-AC04)",
        "allow_skip_stale_step": "boolean (NN — middle-step EXPIRED_SKIPPED: true advances to next step, false exits EXITED_STALE)",
        "shared_template_id": "uuid | null (ref M23.Shared_Templates)"
      }
    ],
    "design_notes_redacted": "string(1..2000) | null"
  },
  "reason": "string(1..500) (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "journey_id": "uuid (NN)",
  "journey_version_id": "uuid (NN)",
  "version_no": "integer >= 1 (NN)",
  "previous_lifecycle_status": "enum(DRAFT | IN_REVIEW | REVIEWED | ACTIVE | DRAINING | PAUSED | RETIRED) | null",
  "lifecycle_status": "enum(DRAFT | IN_REVIEW | REVIEWED | ACTIVE | DRAINING | PAUSED | RETIRED, NN)",
  "transitioned_draining_version_id": "uuid | null",
  "expired_skipped_steps_count": "integer >= 0 (NN — populated on RESUME_JOURNEY per M04-AC04)",
  "throttled_resumed_steps_count": "integer >= 0 (NN)",
  "migrated_instances_count": "integer >= 0 (NN)",
  "self_approved_in_pilot_mode": "boolean (NN)",
  "content_sha256": "char(64) (NN)",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "branch_id": "22222222-2222-4222-8222-222222222201",
    "business_line_id": null,
    "actor_principal_id": "14000001-0000-4000-8000-000000000010",
    "actor_type": "USER",
    "expected_permission_version": 24,
    "idempotency_key": "m04-activate-quote-followup-v2-20261123",
    "request_hash": "a9f5e1c2d3b4a5968778695a4b3c2d1e0f9e8d7c6b5a4938271605f4e3d2c1b0",
    "expected_row_version": 3,
    "operation": "ACTIVATE_VERSION",
    "journey_id": "04000001-0000-4000-8000-000000000011",
    "journey_version_id": "04000002-0000-4000-8000-000000000012",
    "target_migration_version_id": null,
    "verified_c24_dry_run_batch_id": null,
    "m23_approval_request_id": "23000002-0000-4000-8000-000000000088",
    "m23_approval_decision_id": "23000003-0000-4000-8000-000000000088",
    "policy_version_id": "23000001-0000-4000-8000-000000000019",
    "definition_spec": {
      "journey_code": "JRN-QUOTE-2BD-FOLLOWUP",
      "owner_user_id": "14000001-0000-4000-8000-000000000010",
      "scenario_template_kind": "UNANSWERED_QUOTE_REMINDER",
      "purpose_code": "COMMERCIAL_QUOTE_FOLLOWUP",
      "cap_scope": "WORKSPACE_COMMERCIAL_FOLLOWUP",
      "re_entry_mode": "RE_ENTRY_AFTER_EXIT_COOLDOWN",
      "re_entry_cooldown_hours": 168,
      "exit_event_types": ["M07.QuoteAccepted", "M07.QuoteExpiredOrRejected", "M02.DealWonHandedOff"],
      "steps": [
        {
          "step_code": "WAIT_2_BUSINESS_DAYS",
          "step_kind": "WAIT_BUSINESS_CALENDAR",
          "max_staleness_seconds": 172800,
          "allow_skip_stale_step": false,
          "shared_template_id": null
        },
        {
          "step_code": "CREATE_SALES_CALL_TASK",
          "step_kind": "CREATE_C16_TASK",
          "max_staleness_seconds": 172800,
          "allow_skip_stale_step": false,
          "shared_template_id": "23000009-0000-4000-8000-000000000004"
        }
      ],
      "design_notes_redacted": "Nhac Sales goi lai khi bao gia chua phan hoi sau 2 ngay lam viec"
    },
    "reason": "Kich hoat phien ban v2 sau khi duyet Maker != Checker tren M23-F04",
    "correlation_id": "c0400002-0000-4000-8000-000000000002"
  },
  "output": {
    "journey_id": "04000001-0000-4000-8000-000000000011",
    "journey_version_id": "04000002-0000-4000-8000-000000000012",
    "version_no": 2,
    "previous_lifecycle_status": "REVIEWED",
    "lifecycle_status": "ACTIVE",
    "transitioned_draining_version_id": "04000002-0000-4000-8000-000000000011",
    "expired_skipped_steps_count": 0,
    "throttled_resumed_steps_count": 0,
    "migrated_instances_count": 0,
    "self_approved_in_pilot_mode": false,
    "content_sha256": "1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01",
    "row_version": 4,
    "idempotent_replay": false,
    "correlation_id": "c0400002-0000-4000-8000-000000000002"
  }
}
```

---

### 2.3. `C04-P03` — `EvaluateJourneyEntryAndEnrollment` (`M04-F02, M04-F03` — Command RW)

- **Mục đích & Quy tắc Khóa cứng (`BLK-M04-02`, `BLK-M04-03`, `M04-AC01`, `INT01`, `CMO-U05`, `CMO-U09`, `INT19`, `CX-U18`, `INT30`, `NFR08`):**
  1. **Khóa chống lặp Entry (`M04-AC01`, `GM5-02`):** Áp ràng buộc `UNIQUE (tenant_id, workspace_id, journey_id, entry_dedup_key)`. Nếu sự kiện nguồn giao lặp `3..N` lần, trả về **`200 OK`** với đúng `journey_instance_id` ban đầu kèm `enrollment_decision = 'DUPLICATE_DEDUP_REPLAY'` (`0` hiệu ứng phụ trùng lặp); đồng thời áp partial `UNIQUE (tenant_id, workspace_id, journey_id, contact_id, subject_resource_type, subject_resource_id) WHERE status IN ('SCHEDULED','RUNNING','WAITING','HELD')` (tự suy xuất tất định non-null `'CONTACT_ONLY'`/`contact_id` cho kịch bản cấp Contact nhằm chống `NULL != NULL`, và `'QUOTE'`/`quote_id` hoặc `'CONTRACT'`/`contract_id` cho kịch bản neo thực thể B2B để `1` Contact B2B chạy đồng thời nhiều Báo giá/Hợp đồng hợp lệ; trả `409 ACTIVE_INSTANCE_ALREADY_RUNNING` khi trùng cùng thực thể) và từ chối `422 INVALID_CONTACT_OR_PURPOSE` khi thiếu `contact_id` hợp lệ (`RV11`, `OC22`).
  2. **Lá chắn Cutover / Backfill (`INT01`, `GM-05`):** Bỏ qua an toàn mọi sự kiện có `intake_mode != 'LIVE'`, `cutover_origin_mode != 'LIVE'` hoặc `suppress_automation_on_cutover = true` với **`200 OK`** kèm `enrollment_decision = 'REJECTED_NON_LIVE_ORIGIN'` (để consumer sự kiện `Lane 2` ACK sạch, không làm nghẽn `M23-F12 DLQ`); hỗ trợ `evaluation_mode = 'CUTOVER_DRY_RUN'` thẩm định không commit DB (`DRY_RUN_ELIGIBLE`).
  3. **Ngắt vòng lặp tự động hóa (`Loop Guard`):** Cấm hành trình tự kích hoạt lại chính nó; cho phép `automation_hop_count = 0` cho sự kiện gốc trực tiếp và `1..3` cho chuỗi kích hoạt liên hành trình, ngắt ngay với **`200 OK`** (`enrollment_decision = 'REJECTED_LOOP_HOP_LIMIT_EXCEEDED'`) kèm ghi `Journey_Execution_Logs` khi `automation_hop_count > 3`.
  4. **Chống Win-back giả khách trả trước cả năm & khiếu nại mở (`CMO-U05`, `INT19`, `Master L608, L618`):** Với kịch bản `WINBACK_DORMANT`, bắt buộc kiểm tra không có hợp đồng `M08` đang hiệu lực phục vụ (`200 OK` `REJECTED_ACTIVE_CONTRACT_BLOCKS_WINBACK`), không có `Recovery_Cases` mở trên `M12` và không có `Major_Incidents` / `has_blocking_severe_ticket = true` trên `M11` (`200 OK` `REJECTED_OPEN_RECOVERY_OR_SEVERE_INCIDENT`).
  5. **Lập lịch động theo Notice Hợp đồng (`CX-U18`, `INT30`):** Nếu bước đầu neo vào kỳ hạn hợp đồng, lấy trực tiếp `contract_notice_deadline_at` từ `C08` (chẳng hạn điều khoản báo trước `60` ngày, cấm dùng mặc định `45` ngày đè lên) kết hợp `C23-P04 ComputeBusinessCalendarShift`.

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "branch_id": "uuid | null",
  "business_line_id": "uuid | null",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(SERVICE_PRINCIPAL | USER, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(1..128) (NN)",
  "request_hash": "char(64) (NN)",
  "evaluation_mode": "enum(ENROLL_COMMIT | CUTOVER_DRY_RUN, NN)",
  "journey_id": "uuid (NN)",
  "entry_dedup_key": "string(1..200) (NN — UNIQUE per tenant_id, workspace_id, journey_id)",
  "trigger_event_id": "uuid (NN)",
  "trigger_event_type": "string(1..100) (NN — e.g. M02.LeadCreated, M07.QuoteSentToCustomer, M08.ContractActivated)",
  "trigger_occurred_at": "timestamptz (NN)",
  "intake_mode": "enum(LIVE | BACKFILL_HISTORY | REPLAY, NN)",
  "cutover_origin_mode": "enum(LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT, NN)",
  "suppress_automation_on_cutover": "boolean (NN)",
  "automation_hop_count": "integer >= 0 (NN — 0 for direct origin, 1..3 for chained journeys; > 3 returns REJECTED_LOOP_HOP_LIMIT_EXCEEDED)",
  "contact_id": "uuid (NN)",
  "account_id": "uuid | null",
  "lead_id": "uuid | null",
  "deal_id": "uuid | null",
  "quote_id": "uuid | null",
  "contract_id": "uuid | null",
  "m15_campaign_id": "uuid | null",
  "has_active_serving_m08_contract": "boolean (NN — verified via C08-P01 to block false Win-back CMO-U05/INT19)",
  "has_open_severe_incident_or_recovery": "boolean (NN — verified via C11/C12)",
  "contract_notice_deadline_at": "timestamptz | null (dynamic anchor from M08, e.g. T - 60d per CX-U18)",
  "entry_context_redacted": {
    "source_ref_code": "string (NN)",
    "business_model": "enum(B2B | B2C, NN)"
  },
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "enrollment_decision": "enum(ENROLLED_NEW | DUPLICATE_DEDUP_REPLAY | DRY_RUN_ELIGIBLE | REJECTED_NON_LIVE_ORIGIN | REJECTED_ACTIVE_CONTRACT_BLOCKS_WINBACK | REJECTED_OPEN_RECOVERY_OR_SEVERE_INCIDENT | REJECTED_REENTRY_COOLDOWN | REJECTED_LOOP_HOP_LIMIT_EXCEEDED, NN)",
  "journey_instance_id": "uuid | null",
  "pinned_version_id": "uuid | null (NN when ENROLLED_NEW or DUPLICATE_DEDUP_REPLAY)",
  "instance_status": "enum(SCHEDULED | RUNNING | WAITING | HELD) | null",
  "first_step_execution_id": "uuid | null",
  "first_step_due_at": "timestamptz | null",
  "calendar_schedule_basis": "enum(M23_BUSINESS_CALENDAR | M08_CONTRACT_NOTICE_DEADLINE | HELD_PENDING_CALENDAR_POLICY) | null",
  "content_sha256": "char(64) | null",
  "row_version": "integer >= 1 | null",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "branch_id": "22222222-2222-4222-8222-222222222201",
    "business_line_id": null,
    "actor_principal_id": "14000009-0000-4000-8000-000000000004",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 24,
    "idempotency_key": "m04-enroll-contract-08001-renewal-ep1",
    "request_hash": "2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0102",
    "evaluation_mode": "ENROLL_COMMIT",
    "journey_id": "04000001-0000-4000-8000-000000000001",
    "entry_dedup_key": "m08:contract:08000001-0000-4000-8000-000000000001:renewal_term_1",
    "trigger_event_id": "08000099-0000-4000-8000-000000000001",
    "trigger_event_type": "M08.ContractActivated",
    "trigger_occurred_at": "2026-11-23T03:00:00Z",
    "intake_mode": "LIVE",
    "cutover_origin_mode": "LIVE",
    "suppress_automation_on_cutover": false,
    "automation_hop_count": 1,
    "contact_id": "01000002-0000-4000-8000-000000000001",
    "account_id": "01000001-0000-4000-8000-000000000001",
    "lead_id": null,
    "deal_id": "02000001-0000-4000-8000-000000000001",
    "quote_id": "07000001-0000-4000-8000-000000000001",
    "contract_id": "08000001-0000-4000-8000-000000000001",
    "m15_campaign_id": null,
    "has_active_serving_m08_contract": true,
    "has_open_severe_incident_or_recovery": false,
    "contract_notice_deadline_at": "2027-09-24T02:00:00Z",
    "entry_context_redacted": {
      "source_ref_code": "HD-2026-RETAINER-0088",
      "business_model": "B2B"
    },
    "correlation_id": "c0400003-0000-4000-8000-000000000003"
  },
  "output": {
    "enrollment_decision": "ENROLLED_NEW",
    "journey_instance_id": "04000003-0000-4000-8000-000000000021",
    "pinned_version_id": "04000002-0000-4000-8000-000000000002",
    "instance_status": "WAITING",
    "first_step_execution_id": "04000004-0000-4000-8000-000000000021",
    "first_step_due_at": "2027-09-24T02:00:00Z",
    "calendar_schedule_basis": "M08_CONTRACT_NOTICE_DEADLINE",
    "content_sha256": "3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef010203",
    "row_version": 1,
    "idempotent_replay": false,
    "correlation_id": "c0400003-0000-4000-8000-000000000003"
  }
}
```

---

### 2.4. `C04-P04` — `ReserveOrArbitrateOutboundSendSlot` (`M04-F04, M04-F05` — Command RW)

- **Mục đích & Quy tắc Khóa cứng (`BLK-M04-04`, `BLK-M04-05`, `GM5-02`, `M04-AC03`, `CMO-U07`, `CMO-U10`, `CEO-U24`, `CX-U15`, `CX-U24`, `INT17`, `CR12`, `GM4-04`, `INV-17`, `INV-23`):**
  1. **Đặt chỗ nguyên tử liên hành trình dùng chung cho `M04 / M05 / M12` (`Send_Frequency_Reservations` — `M04-AC03`, `GM5-02`):** Khóa tuần tự hóa theo `(tenant_id, workspace_id, recipient_scope_key, cap_scope)` ngay trong cùng PostgreSQL transaction. Phân nhánh rõ theo `caller_module` & `operation` để chống gửi đúp và bảo toàn `C19-P07`: (a) Khi **`caller_module = 'M04'`**, bắt buộc dùng **`operation = 'RESERVE_AND_DISPATCH'`** (`dispatch_route = 'C19_OUTBOUND_INTENT'`): `M04` khóa suất và gọi duy nhất **`C19-P02 EnqueueOutboundIntent`** (`source_domain_ref = 'm04_step'`, mang `domain_send_guard: {journey_instance_id, step_execution_id}`; cắt bỏ hoàn toàn route `C03-P03` ở `SL06–SL07`) trong cùng DB transaction, trả `arbitration_outcome = 'RESERVED_AND_ENQUEUED'`, với `journey_id`, `journey_instance_id`, `step_execution_id`, `expected_step_row_version` (Input) và `step_status_after`, `step_row_version` (Output) bắt buộc `NN` (`external_caller_ref_id = null`); (b) Khi **`caller_module IN ('M05', 'M12')`**, bắt buộc dùng **`operation = 'RESERVE_SLOT_ONLY'`** (`dispatch_route = 'CALLER_MANAGED_C19_DISPATCH'`): `M04` **CHỈ** khóa suất trên `Send_Frequency_Reservations` + đánh giá trọng tài/Quiet Hours/`C20-P01`, **TUYỆT ĐỐI KHÔNG gọi `C19-P02`**, trả `arbitration_outcome = 'RESERVED_SLOT_ONLY'` & `c19_outbound_intent_id = null` (`external_caller_ref_id NN`, toàn bộ các trường `journey_*`/`step_*` truyền/trả `null`), để `M05`/`M12` tự gọi `C19-P02` với `source_domain_ref` (`m05_advocacy` / `m12_survey_invitation`) và `domain_send_guard` riêng của mình rồi báo lại `CONFIRM_CONSUMED` hoặc `RELEASE_PRE_SOCKET_RESERVATION` (kèm `frequency_reservation_id NN`, cho phép `11` trường dispatch (`connection_id..guard_signals`) là `null`). Vòng đời suất giữ chỗ: `RESERVED -> CONSUMED | RELEASED | EXPIRED` (partial `UNIQUE` chỉ áp dụng `WHERE reservation_status IN ('RESERVED', 'CONSUMED')`; nếu hủy pre-socket hoặc lỗi biến trộn trước khi chạm mạng, hoàn trả sang `RELEASED` không làm mất oan hạn mức của khách).
  2. **Thang Trọng tài Ưu tiên `4` Bậc (`4-Tier Arbitration`):**
     - `TIER_1_INCIDENT_COMPLIANCE`: Cảnh báo sự cố nghiêm trọng, bảo mật, xác nhận quyền dữ liệu — không bị chặn bởi marketing cap.
     - `TIER_2_CONTRACTUAL_SERVICE`: Thông báo thực thi hợp đồng/ticket dịch vụ thiết yếu (riêng nhắc nợ tự động bị chặn ngay `422 INVOICE_DISPUTE_DUNNING_PAUSED` khi `M09` bật `dispute_active = true` / `dunning_paused_by_dispute = true` theo `CEO-U24`).
     - `TIER_3_VOC_SURVEY_RETENTION`: Khảo sát VoC & nhắc review gia hạn hợp đồng — phối hợp hai chiều với cooldown khảo sát `M12` ([OPEN-GAP: GAP-M12-01]) và tuân thủ đầy đủ `2` mức từ chối liên hệ `CX-U15` (`GM4-04`: Mức 1 `m12_callback_refused_voice_only = true` chỉ khóa `VOICE_CALL` bằng `422 CALLBACK_REFUSED_VOICE_CHANNEL_FORBIDDEN`, giữ mở kênh văn bản hợp pháp `OC17`; Mức 2 `m12_preferred_contact_channel_none = true` khóa toàn bộ kênh chăm sóc/khảo sát).
     - `TIER_4_MARKETING_NURTURE_UPSELL`: Chào bán, nuôi dưỡng, Upsell — chịu trần `cap` dùng chung xuyên mọi Journey (`CMO-U07`, `INT17`), bị kiểm dịch ngay (`HELD_SEVERE_INCIDENT` / `HELD_GUARD_QUARANTINED`) khi `M11` báo `has_blocking_severe_ticket = true` (`CMO-U10`), khi `M17.CampaignProjectHealthUpdated` báo `upsell_eligible = false` (`CX-U24`, vẫn công nhận `outcome_performance_status = 'NOT_APPLICABLE_PARTNER_NONE'` là hợp lệ theo `INV-17`), hoặc khi `has_open_recovery_or_refund = true` (`M12` đang mở `Recovery_Cases` hoặc `M09` đang xử lý hoàn tiền `Master L608`).
  3. **Lịch `Quiet Hours` + `deterministic_jitter_seconds` (`INV-23`, `GM5-02`):** Đọc duy nhất `C23-P04 ComputeBusinessCalendarShift (CHECK_QUIET_HOURS / NEXT_SHIFT_START)`; các bước dời qua đêm sang `DEFERRED_QUIET_HOURS` bắt buộc cập nhật đồng thời **`due_at = scheduled_dispatch_at`** (`= next_shift_start + deterministic_jitter_seconds`) với `deterministic_jitter_seconds = (abs(hashtext(recipient_scope_key || ':' || COALESCE(step_execution_id, external_caller_ref_id)::text)) % jitter_window_seconds)` trên `Lane 3` (`C24-P04 task_type = 'M04_QUIET_HOURS_DISPATCH'`) để Sweeper (`step_status IN ('WAITING', 'DEFERRED_QUIET_HOURS') AND due_at <= now()`) nhặt đúng hạn và chống nghẽn đỉnh tải `08:00:00` (khớp `1:1` `M04 §3.5`).
  4. **Kiểm tra nghiêm ngặt Biến trộn & Tuân thủ (`GM-04`, `C20-P01`, `ADR-007`):** Nếu bất kỳ biến trộn bắt buộc nào bị `NULL`/rỗng hoặc chứa chuỗi tạm `"Provisional #..."`, chuyển bước sang `HELD_TEMPLATE_VARIABLE_INVALID` và nhả ngay suất `RESERVED` thay vì đẩy lỗi sang Zalo ZNS/Email; bắt buộc kiểm `C20-P01 (ENQUEUE_PREVIEW)` với đầy đủ `connection_id`, `sender_profile_id`, `message_category` (khớp `5` giá trị `C20-P01#L49`) và mảng `endpoint_hashes_by_version[{hmac_key_version, hash}]` (khớp `C20-P01#L56`/`C19#L139`) phủ trọn các phiên bản khóa HMAC `ACTIVE + VERIFY_ONLY` trước khi ghi `C19-P02`.

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(SERVICE_PRINCIPAL | USER, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(1..128) (NN)",
  "request_hash": "char(64) (NN)",
  "operation": "enum(RESERVE_AND_DISPATCH | RESERVE_SLOT_ONLY | RELEASE_PRE_SOCKET_RESERVATION | CONFIRM_CONSUMED, NN — M04 uses RESERVE_AND_DISPATCH; M05/M12 MUST use RESERVE_SLOT_ONLY)",
  "caller_module": "enum(M04 | M05 | M12, NN)",
  "frequency_reservation_id": "uuid | null (NN when operation IN (RELEASE_PRE_SOCKET_RESERVATION, CONFIRM_CONSUMED); null when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY))",
  "external_caller_ref_id": "uuid | null (NN when caller_module IN (M05, M12); null when caller_module = M04)",
  "contact_id": "uuid (NN)",
  "policy_version_id": "uuid (NN — ACTIVE M23.Policy_Versions for frequency cap & quiet hours)",
  "journey_id": "uuid | null (NN when caller_module = M04; null when caller_module IN (M05, M12))",
  "journey_instance_id": "uuid | null (NN when caller_module = M04; null when caller_module IN (M05, M12))",
  "step_execution_id": "uuid | null (NN when caller_module = M04; null when caller_module IN (M05, M12))",
  "expected_step_row_version": "integer >= 1 | null (NN when caller_module = M04; null when caller_module IN (M05, M12))",
  "recipient_scope_key": "string(1..160) (NN — canonical contact_id or endpoint_lookup_hash)",
  "cap_scope": "string(1..64) (NN)",
  "arbitration_tier": "enum(TIER_1_INCIDENT_COMPLIANCE | TIER_2_CONTRACTUAL_SERVICE | TIER_3_VOC_SURVEY_RETENTION | TIER_4_MARKETING_NURTURE_UPSELL, NN)",
  "connection_id": "uuid | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY) — verified ACTIVE M19.Channel_Connections; null valid for RELEASE/CONFIRM)",
  "sender_profile_id": "uuid | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY) AND channel IN (EMAIL, SMS, ZALO) per C20-P01; null valid for RELEASE/CONFIRM)",
  "channel": "enum(EMAIL | ZALO | SMS | FACEBOOK | TELEGRAM | VOICE_CALL) | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY); null valid for RELEASE/CONFIRM)",
  "purpose_code": "string(1..64) | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY); null valid for RELEASE/CONFIRM)",
  "message_category": "enum(AUTOMATED_JOURNEY | MARKETING_PROMO | SURVEY_VOC | SERVICE_REPLY | TRANSACTIONAL_TICKET_OR_APPOINTMENT) | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY) — forwarded 1:1 to C20-P01#L49 & C19-P02; null valid for RELEASE/CONFIRM)",
  "dispatch_route": "enum(C19_OUTBOUND_INTENT | CALLER_MANAGED_C19_DISPATCH) | null (NN when RESERVE_*: C19_OUTBOUND_INTENT for M04 [C03-P03 cut per GM5-02]; CALLER_MANAGED_C19_DISPATCH for M05/M12; null valid for RELEASE/CONFIRM)",
  "risk_class": "enum(STANDARD_MESSAGE | PAID_ZBS_TEMPLATE) | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY); null valid for RELEASE/CONFIRM)",
  "endpoint_lookup_hash": "char(64) | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY) — primary active HMAC hash; null valid for RELEASE/CONFIRM)",
  "hmac_key_version": "string(1..32) | null (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY); null valid for RELEASE/CONFIRM)",
  "endpoint_hashes_by_version": [
    {
      "hmac_key_version": "string(1..32) (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY) — covers all ACTIVE + VERIFY_ONLY HMAC keys per C20-P01/ADR-007; entire array nullable for RELEASE/CONFIRM)",
      "hash": "char(64) (NN — matches C20-P01#L56 & C19-P02#L139)"
    }
  ],
  "rendered_variables_check": {
    "has_null_required_variable": "boolean (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY); entire object nullable for RELEASE/CONFIRM)",
    "contains_provisional_placeholder": "boolean (NN — true if any variable matches Provisional #*)",
    "template_version_sha256": "char(64) (NN)"
  },
  "guard_signals": {
    "dunning_paused_by_dispute": "boolean (NN when operation IN (RESERVE_AND_DISPATCH, RESERVE_SLOT_ONLY) — from M09/M11 CEO-U24; entire object nullable for RELEASE/CONFIRM)",
    "has_blocking_severe_ticket": "boolean (NN — from M11 CMO-U10)",
    "m17_upsell_eligible": "boolean (NN — from M17 CampaignProjectHealthUpdated CX-U24)",
    "m12_callback_refused_voice_only": "boolean (NN — Mức 1 CX-U15 from M12 GM4-04)",
    "m12_preferred_contact_channel_none": "boolean (NN — Mức 2 CX-U15 from M12 GM4-04; blocks all care/survey channels)",
    "m12_active_survey_cooldown": "boolean (NN)",
    "has_open_recovery_or_refund": "boolean (NN — from M12 Recovery_Cases or M09 RefundReservedOrConfirmed Master L608)"
  },
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "arbitration_outcome": "enum(RESERVED_AND_ENQUEUED | RESERVED_SLOT_ONLY | DEFERRED_QUIET_HOURS_WITH_JITTER | SUPPRESSED_BY_FREQUENCY_CAP | HELD_TEMPLATE_VARIABLE_INVALID | HELD_GUARD_QUARANTINED | BLOCKED_BY_C20_COMPLIANCE | RESERVATION_RELEASED | RESERVATION_CONSUMED, NN)",
  "frequency_reservation_id": "uuid | null",
  "reservation_status": "enum(RESERVED | CONSUMED | RELEASED | EXPIRED) | null",
  "step_status_after": "enum(WAITING | EXECUTING | COMPLETED | DEFERRED_QUIET_HOURS | SUPPRESSED_BY_CAP | EXPIRED_SKIPPED | HELD_PENDING_POLICY | HELD_PENDING_CALENDAR_POLICY | HELD_TEMPLATE_VARIABLE_INVALID | HELD_SEVERE_INCIDENT | HELD_INVOICE_DISPUTE | HELD_RECONCILE_REQUIRED | CANCELLED_ON_EXIT | FAILED) | null (NN when caller_module = M04; null when caller_module IN (M05, M12))",
  "reason_code": "string (NN)",
  "scheduled_dispatch_at": "timestamptz | null (includes deterministic_jitter_seconds when shifted past Quiet Hours; synced to due_at)",
  "deterministic_jitter_seconds": "integer >= 0 (NN)",
  "c19_outbound_intent_id": "uuid | null",
  "step_row_version": "integer >= 1 | null (NN when caller_module = M04; null when caller_module IN (M05, M12))",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "actor_principal_id": "14000009-0000-4000-8000-000000000004",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 24,
    "idempotency_key": "m04-arb-step-04000004-20261123",
    "request_hash": "4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01020304",
    "operation": "RESERVE_AND_DISPATCH",
    "caller_module": "M04",
    "frequency_reservation_id": null,
    "external_caller_ref_id": null,
    "contact_id": "01000002-0000-4000-8000-000000000001",
    "policy_version_id": "23000001-0000-4000-8000-000000000019",
    "journey_id": "04000001-0000-4000-8000-000000000031",
    "journey_instance_id": "04000003-0000-4000-8000-000000000031",
    "step_execution_id": "04000004-0000-4000-8000-000000000031",
    "expected_step_row_version": 1,
    "recipient_scope_key": "contact:01000002-0000-4000-8000-000000000001",
    "cap_scope": "MARKETING_7D_SHARED_CAP",
    "arbitration_tier": "TIER_4_MARKETING_NURTURE_UPSELL",
    "connection_id": "19000009-0000-4000-8000-000000000001",
    "sender_profile_id": "19000008-0000-4000-8000-000000000001",
    "channel": "ZALO",
    "purpose_code": "MARKETING_PROMO",
    "message_category": "AUTOMATED_JOURNEY",
    "dispatch_route": "C19_OUTBOUND_INTENT",
    "risk_class": "PAID_ZBS_TEMPLATE",
    "endpoint_lookup_hash": "8f9e0d1c2b3a495867768594a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4",
    "hmac_key_version": "v1",
    "endpoint_hashes_by_version": [
      {
        "hmac_key_version": "v1",
        "hash": "8f9e0d1c2b3a495867768594a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4"
      }
    ],
    "rendered_variables_check": {
      "has_null_required_variable": false,
      "contains_provisional_placeholder": false,
      "template_version_sha256": "99887766554433221100ffeeddccbbaa99887766554433221100ffeeddccbbaa"
    },
    "guard_signals": {
      "dunning_paused_by_dispute": false,
      "has_blocking_severe_ticket": false,
      "m17_upsell_eligible": true,
      "m12_callback_refused_voice_only": false,
      "m12_preferred_contact_channel_none": false,
      "m12_active_survey_cooldown": false,
      "has_open_recovery_or_refund": false
    },
    "correlation_id": "c0400004-0000-4000-8000-000000000004"
  },
  "output": {
    "arbitration_outcome": "DEFERRED_QUIET_HOURS_WITH_JITTER",
    "frequency_reservation_id": "04000005-0000-4000-8000-000000000001",
    "reservation_status": "RESERVED",
    "step_status_after": "DEFERRED_QUIET_HOURS",
    "reason_code": "QUIET_HOURS_SHIFTED_TO_MORNING_JITTER",
    "scheduled_dispatch_at": "2026-11-24T01:07:23Z",
    "deterministic_jitter_seconds": 443,
    "c19_outbound_intent_id": null,
    "step_row_version": 2,
    "idempotent_replay": false,
    "correlation_id": "c0400004-0000-4000-8000-000000000004"
  }
}
```

---

### 2.5. `C04-P05` — `TriggerImmediateJourneyExitOrHold` (`M04-F06` — Command RW)

- **Mục đích & Quy tắc Khóa cứng (`BLK-M04-03`, `BLK-M04-05`, `M04-AC02`, `U15`, `OC17`, `CMO-U08`, `CMO-U10`, `CEO-U24`, `RV17`, `INV-08`, `INV-26`):**
  1. Xử lý thoát (`EXIT_IMMEDIATELY`) hoặc kiểm dịch treo (`HOLD_QUARANTINE`) tức thì khi phát sinh: rút consent / DNC (`CONSENT_OR_ENDPOINT_SUPPRESSED` — `U15`, `OC17`), sự cố `S1` (`SEVERE_INCIDENT_S1` — `CMO-U10`), tranh chấp hóa đơn (`INVOICE_DISPUTE_ACTIVE` — `CEO-U24`), hoàn tiền đang mở (`REFUND_IN_PROGRESS`), đạt mục tiêu chuyển đổi (`DEAL_WON | QUOTE_ACCEPTED | APPOINTMENT_CONFIRMED` — `Master L614, L615`), chấm dứt hợp đồng (`CONTRACT_TERMINATED`), gộp trùng Contact (`CONTACT_MERGED_DUPLICATE` — `CX-U20`), hoặc chờ đối soát `UNKNOWN_OUTCOME` (`PROVIDER_UNKNOWN_OUTCOME`).
  2. **Hủy Pre-Socket qua `C19-P07` & Nhả Suất Cap (`M04-AC02`, `RV17`):** Gọi đồng giao dịch `C19-P07 CancelStaleDomainOutboundIntents` (`caller_module = 'M04'`, `journey_instance_id`, `step_execution_id`, `invalidation_reason`) để rút toàn bộ `Outbound_Intents` (`source_domain_ref = 'm04_step'`) còn `http_attempted_at IS NULL`, hoàn trả suất `Send_Frequency_Reservations` đang `RESERVED` sang `RELEASED`, và ghi nhận trung thực `in_flight_uninterruptible_intent_ids[]` vào `Journey_Execution_Logs` (tuyệt đối không báo đã thu hồi giả đối với tin đã chạm socket mạng `RV17`).
  3. **Bảo toàn Thông báo Vận hành Hợp pháp & Cấm Xóa Nợ (`OC17`, `CEO-U24`, `CMO-U10`):** Rút consent marketing chỉ thoát hành trình marketing/upsell, không chặn tin xử lý Ticket `M11` hay hợp đồng `M08`; tranh chấp hóa đơn dừng ngay nhắc nợ tự động và mở Task `C16` cho AM/Finance xử lý nhưng bảo toàn nguyên vẹn số dư công nợ trên `M09`.
  4. **Cấm Retry Mù & Giữ Suất `RESERVED` khi `UNKNOWN_OUTCOME` (`INV-08`, `INV-26`):** Khi `M19` báo `UNKNOWN_OUTCOME` (`trigger_reason = 'PROVIDER_UNKNOWN_OUTCOME'`, đặc biệt `PAID_ZBS_TEMPLATE` có `allow_auto_retry = false`), chuyển bước sang `HELD_RECONCILE_REQUIRED`, **bắt buộc giữ nguyên suất `Send_Frequency_Reservations` ở trạng thái `RESERVED` (`released_frequency_reservation_ids = []`, cấm nhả mù để hành trình khác không chiếm suất gửi đúp)** và chờ đối soát biên nhận/webhook; khi Operator gọi `RESOLVE_HOLD_AFTER_RECONCILE`, bắt buộc truyền `reconcile_evidence_ref` kèm `reconcile_resolution` (`CONFIRMED_DELIVERED_CONSUME_CAP` chuyển `RESERVED -> CONSUMED`, hoặc `CONFIRMED_NOT_SENT_RELEASE_CAP` chuyển `RESERVED -> RELEASED`; riêng override gửi lại cho kênh tính phí bắt buộc kèm duyệt kép `M23-F04 JOURNEY_UNKNOWN_OUTCOME_OVERRIDE`).

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(SERVICE_PRINCIPAL | USER, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(1..128) (NN)",
  "request_hash": "char(64) (NN)",
  "journey_instance_id": "uuid (NN)",
  "step_execution_id": "uuid | null",
  "expected_instance_row_version": "integer >= 1 (NN)",
  "action_kind": "enum(EXIT_IMMEDIATELY | HOLD_QUARANTINE | RESOLVE_HOLD_AFTER_RECONCILE, NN)",
  "trigger_reason": "enum(CONSENT_OR_ENDPOINT_SUPPRESSED | SEVERE_INCIDENT_S1 | INVOICE_DISPUTE_ACTIVE | REFUND_IN_PROGRESS | DEAL_WON | QUOTE_ACCEPTED | APPOINTMENT_CONFIRMED | CONTRACT_TERMINATED | CONTACT_MERGED_DUPLICATE | PROVIDER_UNKNOWN_OUTCOME | SUBJECT_ERASED | MANUAL_OPERATOR_STOP, NN)",
  "c19_invalidation_reason": "enum(JOURNEY_EXIT_OR_CONSENT_REVOKED | INVOICE_DISPUTE_DUNNING_PAUSED | DEAL_OR_QUOTE_CONVERTED | CONTACT_MERGED_DUPLICATE | ENDPOINT_SUPPRESSED | MAJOR_INCIDENT_QUARANTINE) | null",
  "spawn_escalation_c16_task": "boolean (NN — true for SEVERE_INCIDENT_S1 or INVOICE_DISPUTE_ACTIVE)",
  "escalation_assignee_user_id": "uuid | null",
  "reconcile_evidence_ref": "string(1..255) | null (required when RESOLVE_HOLD_AFTER_RECONCILE)",
  "reconcile_resolution": "enum(CONFIRMED_DELIVERED_CONSUME_CAP | CONFIRMED_NOT_SENT_RELEASE_CAP) | null (NN when action_kind = RESOLVE_HOLD_AFTER_RECONCILE)",
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "journey_instance_id": "uuid (NN)",
  "previous_instance_status": "enum(SCHEDULED | RUNNING | WAITING | HELD | FAILED, NN)",
  "instance_status_after": "enum(EXITED | HELD | WAITING | COMPLETED, NN)",
  "exit_or_hold_reason_code": "string (NN)",
  "cancelled_waiting_steps_count": "integer >= 0 (NN)",
  "cancelled_pre_socket_intent_ids": ["uuid"],
  "in_flight_uninterruptible_intent_ids": ["uuid"],
  "released_frequency_reservation_ids": ["uuid"],
  "spawned_c16_task_id": "uuid | null",
  "operational_service_channels_preserved": "boolean (NN — always true per OC17)",
  "instance_row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "actor_principal_id": "14000009-0000-4000-8000-000000000004",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 24,
    "idempotency_key": "m04-exit-consent-revoke-inst-04000003-31",
    "request_hash": "5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0102030405",
    "journey_instance_id": "04000003-0000-4000-8000-000000000031",
    "step_execution_id": "04000004-0000-4000-8000-000000000031",
    "expected_instance_row_version": 2,
    "action_kind": "EXIT_IMMEDIATELY",
    "trigger_reason": "CONSENT_OR_ENDPOINT_SUPPRESSED",
    "c19_invalidation_reason": "JOURNEY_EXIT_OR_CONSENT_REVOKED",
    "spawn_escalation_c16_task": false,
    "escalation_assignee_user_id": null,
    "reconcile_evidence_ref": null,
    "reconcile_resolution": null,
    "correlation_id": "c0400005-0000-4000-8000-000000000005"
  },
  "output": {
    "journey_instance_id": "04000003-0000-4000-8000-000000000031",
    "previous_instance_status": "WAITING",
    "instance_status_after": "EXITED",
    "exit_or_hold_reason_code": "CONSENT_OR_ENDPOINT_SUPPRESSED",
    "cancelled_waiting_steps_count": 2,
    "cancelled_pre_socket_intent_ids": ["19000001-0000-4000-8000-000000000077"],
    "in_flight_uninterruptible_intent_ids": ["19000001-0000-4000-8000-000000000076"],
    "released_frequency_reservation_ids": ["04000005-0000-4000-8000-000000000001"],
    "spawned_c16_task_id": null,
    "operational_service_channels_preserved": true,
    "instance_row_version": 3,
    "idempotent_replay": false,
    "correlation_id": "c0400005-0000-4000-8000-000000000005"
  }
}
```

---

### 2.6. `C04-P06` — `ManageAudienceSegmentAndRefresh` (`M04-F01, M04-F02` — Command RW, **`SL07A P1`** Feature-Flagged)

- **Mục đích & Quy tắc Khóa cứng (`BLK-M04-01`, `BLK-M04-05`, `GM5-02`, `GM5-08`, `ADR-002`, `ADR-005`, `INV-03`, `RV20`, [OPEN-GAP: GAP-M04-03]):**
  1. **Khóa cờ Lát cắt `SL06 P0`:** Khi `ENABLE_M04_AUDIENCE_SEGMENTS_P1 = OFF` (mặc định suốt `SL06 P0`), mọi lời gọi vào `C04-P06` bị từ chối đồng bộ bằng **`422 CAPABILITY_DISABLED_IN_CURRENT_SLICE`** (`RV20`).
  2. **Biên dịch AST An toàn Sạch PII & Cách ly `Lane 3` tại `SL07A P1`:** Khi bật cờ ở **`SL07A P1`**, quy tắc lọc đối tượng trong `Audience_Segments` bắt buộc lưu dưới dạng cây biểu thức tham số hóa (`filter_ast`) biên dịch qua `C14.CompileScopeFilter` (`ADR-002`, cấm tuyệt đối SQL thô và **cấm tường minh nhúng PII thô vào `value_literal`** — chỉ nhận `enum`, `ID`, ngưỡng số/ngày hoặc tham chiếu segment/HMAC), thực thi làm mới `Segment_Memberships` bất đồng bộ trên `Lane 3` (`HEAVY_BATCH_BACKFILL`, `C24-P04 task_type = 'M04_SEGMENT_REFRESH'` — `ADR-005`) tôn trọng backpressure `M24`, chỉ đọc `M01.Contact_Rfm_Snapshots` (`M01-F06`) & `M06_AI_LEAD_SCORE` và không bao giờ ghi ngược sang `M01` (`INV-03`).

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "legal_entity_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(USER | SERVICE_PRINCIPAL, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "idempotency_key": "string(1..128) (NN)",
  "request_hash": "char(64) (NN)",
  "expected_row_version": "integer >= 1 | null",
  "operation": "enum(CREATE_SEGMENT | UPDATE_SEGMENT_AST | TRIGGER_ASYNC_REFRESH | ARCHIVE_SEGMENT, NN)",
  "segment_id": "uuid | null",
  "segment_code": "string(1..64) (NN)",
  "owner_user_id": "uuid (NN)",
  "purpose_code": "string(1..64) (NN — verified against M20 approved purposes)",
  "filter_ast": {
    "logical_operator": "enum(AND | OR, NN)",
    "predicates": [
      {
        "entity_source": "enum(M01_CONTACT | M01_CONTACT_RFM_SNAPSHOT | M06_AI_LEAD_SCORE | M08_CONTRACT_SUMMARY | M12_VOC_ELIGIBILITY, NN)",
        "field_name": "string(1..64) (NN — allowlisted in C14 Entity_Scope_Metadata)",
        "operator": "enum(EQ | IN | GTE | LTE | IS_FALSE, NN)",
        "value_literal": "string(1..255) (NN — PII-FREE ONLY: enum, ID, numeric/date threshold, segment ref or HMAC; raw PII strictly forbidden)"
      }
    ]
  },
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "segment_id": "uuid (NN)",
  "segment_code": "string (NN)",
  "segment_status": "enum(DRAFT | REFRESH_QUEUED_LANE3 | ACTIVE_READY | PAUSED | ARCHIVED, NN)",
  "execution_lane": "enum(HEAVY_BATCH_BACKFILL, NN — ADR-005 Lane 3)",
  "estimated_member_count": "integer >= 0 (NN)",
  "last_refreshed_at": "timestamptz | null",
  "row_version": "integer >= 1 (NN)",
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "legal_entity_id": "33333333-3333-4333-8333-333333333333",
    "actor_principal_id": "14000001-0000-4000-8000-000000000010",
    "actor_type": "USER",
    "expected_permission_version": 24,
    "idempotency_key": "m04-seg-create-b2b-champions-20261123",
    "request_hash": "60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef010203040506",
    "expected_row_version": null,
    "operation": "CREATE_SEGMENT",
    "segment_id": null,
    "segment_code": "SEG-B2B-RFM-CHAMPIONS",
    "owner_user_id": "14000001-0000-4000-8000-000000000010",
    "purpose_code": "MARKETING_PROMO",
    "filter_ast": {
      "logical_operator": "AND",
      "predicates": [
        {
          "entity_source": "M01_CONTACT_RFM_SNAPSHOT",
          "field_name": "rfm_segment_code",
          "operator": "EQ",
          "value_literal": "CHAMPIONS"
        }
      ]
    },
    "correlation_id": "c0400006-0000-4000-8000-000000000006"
  },
  "output": {
    "segment_id": "04000007-0000-4000-8000-000000000001",
    "segment_code": "SEG-B2B-RFM-CHAMPIONS",
    "segment_status": "REFRESH_QUEUED_LANE3",
    "execution_lane": "HEAVY_BATCH_BACKFILL",
    "estimated_member_count": 145,
    "last_refreshed_at": "2026-11-23T05:00:00Z",
    "row_version": 1,
    "idempotent_replay": false,
    "correlation_id": "c0400006-0000-4000-8000-000000000006"
  }
}
```

---

### 2.7. `C04-P07` — `ListOpenJourneyItemsForPrincipal` & `TransferJourneyOwnership` (`M14-F06` — Query + Command)

- **Mục đích & Quy tắc Khóa cứng (`M14-F06`, `Master L598`, `UC12`, `CEO-U15`, `INV-09`, [OPEN-GAP: GAP-M14-06]):**
  1. Phục vụ bàn giao `2` pha khi nhân sự `OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE` dưới mô hình fan-out từng `(tenant_id, workspace_id)` với `FORCE RLS` (`ADR-002`).
  2. Ánh xạ chuẩn cả hai `source_subtype` là **`JOURNEY_OWNER`** (`Journeys` đang có version `DRAFT | IN_REVIEW | REVIEWED | ACTIVE | DRAINING | PAUSED` hoặc có bước `HELD` chờ gỡ kẹt) và **`SEGMENT_OWNER`** (`Audience_Segments` chưa `ARCHIVED`) rollup vào đúng bucket **`RECURRING_TEMPLATE`** của `M14.Offboarding_Checklist_Items` (`C14 §2.6`).
  3. Pha 1 (`PHASE_1_CUSTODIAN_LOCK`) tạm gán sang `custodian_user_id`; Pha 2 (`PHASE_2_CONFIRMED_HANDOVER`) chuyển sang `confirmed_recipient_id` đã kiểm đủ quyền `C14` (từ chối ngay **`422 RECIPIENT_INACTIVE_OR_SCOPE_MISMATCH`** nếu người nhận bị khóa hoặc sai scope `C14-P06`), giữ nguyên `100%` `original_created_by_id` và lịch sử `Journey_Execution_Logs` (`CEO-U15`), đồng thời bước đến hạn luôn kiểm lại quyền thực thi hiện thời (`Master L598`).

- **Input Schema:**
```json
{
  "tenant_id": "uuid (NN)",
  "workspace_id": "uuid (NN)",
  "actor_principal_id": "uuid (NN)",
  "actor_type": "enum(SERVICE_PRINCIPAL | USER, NN)",
  "expected_permission_version": "integer >= 1 (NN)",
  "mode": "enum(LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP, NN)",
  "idempotency_key": "string(1..128) | null (NN when mode = TRANSFER_OWNERSHIP)",
  "request_hash": "char(64) | null (NN when mode = TRANSFER_OWNERSHIP)",
  "offboarding_case_id": "uuid | null",
  "from_user_id": "uuid (NN)",
  "handover_phase": "enum(PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER) | null",
  "handover_status": "enum(PENDING_ACCEPT | CONFIRMED | CANCELLED_BY_MANAGER) | null",
  "target_custodian_or_recipient_id": "uuid | null (NN when PHASE_1_CUSTODIAN_LOCK or CONFIRMED)",
  "expected_row_version_map": {
    "04000001-0000-4000-8000-000000000001": "integer >= 1 (expected row_version per resource_id; NN when mode = TRANSFER_OWNERSHIP, 409 HANDOVER_ROW_VERSION_CONFLICT on mismatch)"
  },
  "source_subtypes": ["enum(JOURNEY_OWNER | SEGMENT_OWNER, NN)"],
  "correlation_id": "uuid (NN)"
}
```

- **Output Schema:**
```json
{
  "rollup_m14_category": "enum(RECURRING_TEMPLATE, NN)",
  "open_items_count": "integer >= 0 (NN)",
  "transferred_count": "integer >= 0 (NN)",
  "open_items": [
    {
      "source_subtype": "enum(JOURNEY_OWNER | SEGMENT_OWNER, NN)",
      "resource_id": "uuid (NN)",
      "resource_code": "string (NN)",
      "lifecycle_status": "string (NN)",
      "current_owner_user_id": "uuid (NN)",
      "original_created_by_id": "uuid (NN)",
      "row_version": "integer >= 1 (NN)"
    }
  ],
  "idempotent_replay": "boolean (NN)",
  "correlation_id": "uuid (NN)"
}
```

- **Example Payload:**
```json
{
  "input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "actor_principal_id": "14000009-0000-4000-8000-000000000014",
    "actor_type": "SERVICE_PRINCIPAL",
    "expected_permission_version": 25,
    "mode": "TRANSFER_OWNERSHIP",
    "idempotency_key": "m14-handover-m04-case-9901-phase2",
    "request_hash": "718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01020304050607",
    "offboarding_case_id": "14000088-0000-4000-8000-000000000001",
    "from_user_id": "14000001-0000-4000-8000-000000000010",
    "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
    "handover_status": "CONFIRMED",
    "target_custodian_or_recipient_id": "14000001-0000-4000-8000-000000000022",
    "expected_row_version_map": {
      "04000001-0000-4000-8000-000000000001": 4
    },
    "source_subtypes": ["JOURNEY_OWNER", "SEGMENT_OWNER"],
    "correlation_id": "c0400007-0000-4000-8000-000000000007"
  },
  "output": {
    "rollup_m14_category": "RECURRING_TEMPLATE",
    "open_items_count": 1,
    "transferred_count": 1,
    "open_items": [
      {
        "source_subtype": "JOURNEY_OWNER",
        "resource_id": "04000001-0000-4000-8000-000000000001",
        "resource_code": "JRN-2026-RENEWAL-60D",
        "lifecycle_status": "ACTIVE",
        "current_owner_user_id": "14000001-0000-4000-8000-000000000022",
        "original_created_by_id": "14000001-0000-4000-8000-000000000010",
        "row_version": 5
      }
    ],
    "idempotent_replay": false,
    "correlation_id": "c0400007-0000-4000-8000-000000000007"
  }
}
```

---

## 3. Domain Events (`Published` & `Subscribed` — Qua `M23-F12` `Lane 2`)

### 3.1. Chuẩn Phong bì Sự kiện Nội bộ (`Event Envelope — ADR-005`)

Mọi sự kiện miền phát hành từ `M04` được ghi nguyên tử vào `M23.Internal_Outbox_Events` (`lane = 'STANDARD_INTERACTIVE'` — `Lane 2`) trong cùng giao dịch PostgreSQL với bản ghi nghiệp vụ, mang đủ `6` trường envelope bắt buộc (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) cùng `causation_id` và `payload` sạch PII thô:

```json
{
  "event_id": "uuid (required, unique per emitted event)",
  "event_type": "string (required, M04.JourneyVersionLifecycleChanged | M04.JourneyInstanceEnrolled | M04.JourneyStepExecutedOrHeld | M04.FrequencyArbitrationRecorded | M04.JourneyInstanceCompletedOrExited | M04.AudienceSegmentRefreshed)",
  "schema_version": "string (required, 1.0)",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required)",
  "legal_entity_id": "uuid (required)",
  "occurred_at": "string (required, ISO-8601 UTC)",
  "correlation_id": "uuid (required)",
  "causation_id": "uuid | null",
  "actor_principal_id": "uuid (required — M14 Users or Service_Principals UUID)",
  "actor_type": "string (required, USER | SERVICE_PRINCIPAL per ADR-002; sweepers run as SERVICE_PRINCIPAL with acting_mode = SYSTEM_WORKER)",
  "producer_module": "string (required, M04)",
  "aggregate_type": "string (required, JOURNEY | JOURNEY_VERSION | JOURNEY_INSTANCE | JOURNEY_STEP_EXECUTION | SEND_FREQUENCY_RESERVATION | AUDIENCE_SEGMENT)",
  "aggregate_id": "uuid (required)",
  "aggregate_version": "integer >= 1 (required)",
  "payload": {
    "journey_id": "uuid | null",
    "journey_instance_id": "uuid | null",
    "status_or_outcome": "string (required)"
  }
}
```

- **Ví dụ Event Payload (`Example`):**
```json
{
  "event_id": "04000099-0000-4000-8000-000000000001",
  "event_type": "M04.FrequencyArbitrationRecorded",
  "schema_version": "1.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "occurred_at": "2026-11-23T05:10:00Z",
  "correlation_id": "c0400004-0000-4000-8000-000000000004",
  "causation_id": "04000004-0000-4000-8000-000000000031",
  "actor_principal_id": "14000009-0000-4000-8000-000000000004",
  "actor_type": "SERVICE_PRINCIPAL",
  "producer_module": "M04",
  "aggregate_type": "SEND_FREQUENCY_RESERVATION",
  "aggregate_id": "04000005-0000-4000-8000-000000000001",
  "aggregate_version": 1,
  "payload": {
    "frequency_reservation_id": "04000005-0000-4000-8000-000000000001",
    "journey_id": "04000001-0000-4000-8000-000000000031",
    "journey_instance_id": "04000003-0000-4000-8000-000000000031",
    "step_execution_id": "04000004-0000-4000-8000-000000000031",
    "cap_scope": "MARKETING_7D_SHARED_CAP",
    "arbitration_tier": "TIER_4_MARKETING_NURTURE_UPSELL",
    "arbitration_outcome": "SUPPRESSED_BY_FREQUENCY_CAP",
    "reason_code": "SHARED_7D_CAP_EXHAUSTED",
    "status_or_outcome": "SUPPRESSED_BY_FREQUENCY_CAP"
  }
}
```

### 3.2. Danh sách 6 Sự kiện Phát hành (`Published Events` — `M23-F12 (Lane 2)`)

| Event Name | Khi phát sinh (`Trigger`) | Outbox Lane (`ADR-005`) | Payload Trọng yếu | Consumers Bắt buộc |
| :--- | :--- | :--- | :--- | :--- |
| `M04.JourneyVersionLifecycleChanged` | Tạo/trình duyệt/kích hoạt (`ACTIVE` đẩy bản cũ sang `DRAINING`), `PAUSE`, `RESUME` (`expired_skipped_steps_count` `M04-AC04`), `RETIRE` hoặc di trú `DRAINING` qua `C04-P02` | `M23-F12 (Lane 2)` | `journey_id`, `journey_code`, `journey_version_id`, `version_no`, `previous_status`, `new_status`, `transitioned_draining_version_id`, `owner_user_id`, `purpose_code`, `policy_version_id`, `m23_approval_request_id`, `self_approved_in_pilot_mode`, `expired_skipped_steps_count`, `row_version` | `M23` (`C23` — kiểm toán `self_approved_in_pilot_mode` ở `SOLO_PILOT` theo `INV-22` & `Master L639`), `M24` (`M24-F01` `Command_Palette_Index`, `M24-F05`, `M24-F06` `PORTFOLIO_LOAD`), **`M06` (`C06` — 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M04.JourneyInstanceEnrolled` | Tạo mới `Journey_Instances` hợp lệ (`ENROLLED_NEW`, `intake_mode = 'LIVE'`) tại `C04-P03` | `M23-F12 (Lane 2)` | `journey_instance_id`, `journey_id`, `pinned_version_id`, `entry_dedup_key`, `trigger_event_type`, `contact_id`, `account_id`, `contract_id`, `m15_campaign_id`, `first_step_due_at`, `calendar_schedule_basis`, `automation_hop_count`, `row_version` | `M01` (`C01` — đồng bộ `CUSTOMER_360_TIMELINE` / `JOURNEY_EVENT`), `M15` (`C15` — đối chiếu chiến dịch gắn `m15_campaign_id`), `M24` (`M24-F05`, `M24-F06` `CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`), **`M05` (`C05` — 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M04.JourneyStepExecutedOrHeld` | Thực thi bước sinh Task `C16`, enqueue tin gửi duy nhất qua `C19-P02` (`source_domain_ref = 'm04_step'`), đánh dấu `EXPIRED_SKIPPED`, hoặc chuyển bước sang `HELD_*` (`C04-P04` / `C04-P05`) | `M23-F12 (Lane 2)` | `step_execution_id`, `journey_instance_id`, `journey_id`, `pinned_version_id`, `step_code`, `step_kind`, `step_status`, `hold_or_skip_reason_code`, `c16_task_id`, `c19_outbound_intent_id`, `escalation_owner_user_id`, `row_version` | `M03` (`C03` — đồng bộ ngữ cảnh hiển thị read-only lên CS Inbox; không dùng route gửi `C03-P03` ở `SL06–SL07` theo `GM5-02`), `M24` (`M24-F05` cảnh báo SLA hàng đợi `HELD_*`, `M24-F06` `CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD`), **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M04.FrequencyArbitrationRecorded` | Ghi nhận kết quả giữ chỗ/trọng tài tần suất `Send_Frequency_Reservations` dùng chung cho `M04 / M05 / M12` (`RESERVED`, `CONSUMED`, `RELEASED`, `SUPPRESSED_BY_FREQUENCY_CAP`, `DEFERRED_QUIET_HOURS_WITH_JITTER`) tại `C04-P04` / `C04-P05` | `M23-F12 (Lane 2)` | `frequency_reservation_id`, `caller_module`, `external_caller_ref_id?`, `contact_id`, `policy_version_id`, `journey_id?`, `journey_instance_id?`, `step_execution_id?`, `cap_scope`, `arbitration_tier`, `arbitration_outcome`, `reservation_status`, `reason_code`, `deterministic_jitter_seconds`, `scheduled_dispatch_at` | `M12` (`C12` — đồng bộ trọng tài tần suất giữa khảo sát VoC và hành trình tự động), `M20` (`C20` — đối chiếu audit suppression/cap), `M24` (`M24-F05`, `M24-F06`), **`M18` (`C18` — 2-Way Synced Wave 5 — chỉ số `CMO-U07`, `INT17`)** |
| `M04.JourneyInstanceCompletedOrExited` | Hành trình hoàn tất tự nhiên (`COMPLETED`) hoặc thoát tức thì (`EXITED` kèm kết quả hủy pre-socket `C19-P07`) tại `C04-P05` | `M23-F12 (Lane 2)` | `journey_instance_id`, `journey_id`, `pinned_version_id`, `contact_id`, `account_id`, `contract_id`, `final_status` (`COMPLETED \| EXITED`), `exit_reason_code`, `cancelled_pre_socket_intent_ids[]`, `in_flight_uninterruptible_intent_ids[]`, `row_version` | `M01` (`C01` — cập nhật `CUSTOMER_360_TIMELINE`), `M02` (`C02` — đối chiếu kết thúc chuỗi nuôi dưỡng), `M08` (`C08` — đối chiếu tiến độ hành trình Onboarding / nhắc review gia hạn), `M24` (`M24-F05`, `M24-F06`), **`M05` (`C05` — 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)** |
| `M04.AudienceSegmentRefreshed` | Hoàn tất làm mới bất đồng bộ danh sách thành viên `Segment_Memberships` của `Audience_Segments` trên `Lane 3` tại **`SL07A P1`** (`C04-P06`) | `M23-F12 (Lane 2)` | `segment_id`, `segment_code`, `owner_user_id`, `purpose_code`, `member_count`, `added_count`, `removed_count`, `rfm_snapshot_as_of`, `refreshed_at`, `row_version` | `M15` (`C15` — đồng bộ quy mô & độ tươi phân khúc mục tiêu chiến dịch tại `SL07A`), `M24` (`M24-F01` `Command_Palette_Index`, `M24-F06` `PORTFOLIO_LOAD`), **`M05` (`C05` — 2-Way Synced Wave 5)**, **`M06` (`C06` — 2-Way Synced Wave 5)**, **`M18` (`C18` — 2-Way Synced Wave 5)** |

### 3.3. Danh sách Sự kiện Tiêu thụ (`Subscribed Events` — `100%` Đối xứng `Rule 4d`)

| Nguồn & Event | Idempotency Key | Hành vi Tiêu thụ Bắt buộc tại `M04` | Lỗi / DLQ |
| :--- | :--- | :--- | :--- |
| `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.ContactProfileUpdated`, `M01.AccountRoleChanged` | `(tenant_id, event_id)` | (1) `ContactMerged` (`CX-U20`): nếu cả `survivor_id` và `merged_contact_id` đang cùng chạy trong cùng `(journey_id, subject_resource_type, subject_resource_id)`, giữ instance của `survivor_id`, đóng nhánh trùng của `merged_contact_id` sang `EXITED (CONTACT_MERGED_DUPLICATE)` + gọi `C19-P07` hủy intent chờ của nhánh trùng; nếu chỉ `merged_contact_id` đang chạy (hoặc chạy trên thực thể B2B khác nhau) thì chuyển con trỏ sang `survivor_id` (lưu bất biến `origin_contact_id`), **cấm phép `OR` consent** và ép recheck `C20-P01`; (2) `ContactUnmerged`: giữ nguyên mọi suppression/revoke đã ghi nhận (`CX-U20`) và gắn `reassign_review_required = true` cho instance phát sinh sau `merged_at`; (3) `ContactProfileUpdated` & `AccountRoleChanged`: làm mới ngữ cảnh lọc phân khúc/vai trò đại diện B2B và gỡ kẹt bước `HELD_TEMPLATE_VARIABLE_INVALID` khi hồ sơ đã thoát trạng thái `Provisional`. | `M23-F12 DLQ` |
| `M02.LeadCreated`, `M02.LeadStatusOrHandoverChanged`, `M02.DealWonHandedOff`, `M02.DealLostOrReopened` | `(tenant_id, event_id)` | (1) `LeadCreated` & `LeadStatusOrHandoverChanged`: xét điều kiện vào kịch bản `Lead tải tài liệu` / nuôi dưỡng qua `C04-P03` chỉ khi `intake_mode == 'LIVE'` và `suppress_automation_on_cutover == false` (`INT01`, `M04-AC01`); (2) `DealWonHandedOff`: kích hoạt `C04-P05 (DEAL_WON)` thoát ngay chuỗi nuôi dưỡng/nhắc báo giá đang mở và gọi `C19-P07` hủy tin chào bán chờ gửi; (3) `DealLostOrReopened`: xét điều kiện đưa vào nhánh chăm sóc sau Lost (nếu đủ cooldown & consent) hoặc dừng nhánh Lost-nurture khi Deal được Reopen. | `M23-F12 DLQ` |
| `M03.MessageDeliveryOrReadRecorded` | `(tenant_id, event_id)` | Nhận biết khách hàng hoặc CS đã trao đổi/giao-đọc tin nhắn trên CS Inbox nhằm dừng hoặc kiểm dịch bước chăm sóc tự động tiếp theo (không dùng để gửi tin tự động qua `C03-P03` ở `SL06–SL07` theo `GM5-02`; tuyệt đối không tự đóng Task hay suy diễn khách đã đồng ý thương mại `INV-05`). | `M23-F12 DLQ` |
| `M07.QuoteSentToCustomer`, `M07.QuoteAccepted`, `M07.QuoteExpiredOrRejected` | `(tenant_id, event_id)` | Điều phối kịch bản `P0` *"Báo giá chưa phản hồi sau 2 ngày làm việc"* (`Master L615`): `QuoteSentToCustomer` đăng ký instance chờ `2` ngày làm việc qua `C04-P03`; nếu nhận `QuoteAccepted` hoặc `QuoteExpiredOrRejected` trước hạn, gọi `C04-P05` thoát ngay hành trình nhắc báo giá và rút mọi intent chờ qua `C19-P07`. | `M23-F12 DLQ` |
| `M08.ContractActivated`, `M08.NoticeDeadlineApproaching`, `M08.ContractCancelledOrTerminated` | `(tenant_id, event_id)` | (1) `ContractActivated`: kích hoạt kịch bản `Onboarding` (`Master L616`) khi `source_mode = 'LIVE'` & `suppress_automation_on_cutover = false`, đồng thời cập nhật lá chắn hợp đồng đang hiệu lực phục vụ để loại trừ khách trả trước cả năm khỏi `Win-back` (`CMO-U05`, `INT19`); (2) `NoticeDeadlineApproaching`: đặt/cập nhật động mốc `due_at` theo đúng `notice_deadline_at` thực tế trên hợp đồng (`60d != 45d` `CX-U18`, cấm tuyệt đối tự động gia hạn bằng timer `INT30`); (3) `ContractCancelledOrTerminated`: gọi `C04-P05 (CONTRACT_TERMINATED)` dừng ngay hành trình Onboarding/Renewal liên kết và gọi `C19-P07` hủy tin chờ. | `M23-F12 DLQ` |
| `M09.ObligationCreatedOrAdjusted`, `M09.RefundReservedOrConfirmed` | `(tenant_id, event_id)` | (1) `ObligationCreatedOrAdjusted`: khi `dispute_active = true` hoặc `dunning_paused_by_dispute = true` hoặc `suppress_automation_on_cutover = true`, gọi `C04-P05` tạm dừng/kiểm dịch ngay mọi bước nhắc nợ tự động (`HELD_INVOICE_DISPUTE` + hủy pre-socket `C19-P07`), định tuyến sang Finance/AM mà bảo toàn nguyên vẹn số dư nợ gốc trên `M09` (`CEO-U24`); (2) `RefundReservedOrConfirmed`: kiểm dịch/dừng nhánh chào bán Upsell khi khách đang trong quá trình hoàn tiền (`Master L608`). | `M23-F12 DLQ` |
| `M11.TicketResolutionRouteDispatched`, `M11.MajorIncidentOrEscalationUpdated` | `(tenant_id, event_id)` | (1) `TicketResolutionRouteDispatched`: khi nhánh `FINANCIAL_REMEDY_OR_DISPUTE` bật `dunning_paused_by_dispute = true`, khoanh ngay bước nhắc nợ tự động trên `M04` (`CEO-U24`); (2) `MajorIncidentOrEscalationUpdated`: khi `severity = 'S1'` hoặc `has_blocking_severe_ticket = true`, chuyển các hành trình `TIER_4_MARKETING_NURTURE_UPSELL` của khách hàng sang `HELD_SEVERE_INCIDENT` + tạo Task `C16` cho AM (`CMO-U10`), giữ mở thông báo cập nhật xử lý Ticket. | `M23-F12 DLQ` |
| `M12.SurveyInvitationLifecycleUpdated`, `M12.RecoveryCallbackRefusalRecorded`, `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryCaseVerifiedOrClosed` | `(tenant_id, event_id)` | (1) `SurveyInvitationLifecycleUpdated`: đồng bộ cửa sổ cooldown khảo sát VoC vào cổng trọng tài `C04-P04` tránh dồn dập tin nhắn ngay lúc khách vừa nhận khảo sát; (2) `RecoveryCallbackRefusalRecorded`: áp dụng chính xác `2` mức từ chối `CX-U15` (`GM4-04` — `allow_callback = false` còn kênh văn bản chỉ khóa bước `VOICE_CALL`; `preferred_contact_channel = 'NONE'` khóa các kênh phục hồi tương ứng); (3) `RecoveryCaseCreatedOrTriaged` & `RecoveryCaseVerifiedOrClosed`: bật cờ loại trừ khách đang có khiếu nại/ca phục hồi mở khỏi kịch bản `Win-back` / `Upsell` (`Master L608, L618`) và chỉ gỡ cờ sau khi ca phục hồi đã `VERIFIED / CLOSED`. | `M23-F12 DLQ` |
| `M13.AppointmentConfirmed` | `(tenant_id, event_id)` | Kích hoạt `C04-P05 (APPOINTMENT_CONFIRMED)` thoát ngay kịch bản `Lead tải tài liệu` / nhắc đặt lịch tư vấn khi khách đã đặt lịch thành công (`Master L614`), đồng thời giữ nguyên toàn bộ nhắc lịch hẹn `fire-at-due` tại `M13` (`GM-03`). | `M23-F12 DLQ` |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | `(tenant_id, event_id)` | Chống rollback quyền (`ADR-003`), vô hiệu hóa cache quyền tức thì (`INV-25`), và thực thi bàn giao `2` pha qua `C04-P07` (`JOURNEY_OWNER`, `SEGMENT_OWNER` $\rightarrow$ `RECURRING_TEMPLATE`) bảo toàn người tạo lịch sử (`Master L598`, `UC12`, `CEO-U15`). | `M23-F12 DLQ` |
| `M15.CampaignLifecycleTransitioned` | `(tenant_id, event_id)` | Đồng bộ trạng thái chiến dịch liên kết `m15_campaign_id`: khi chiến dịch chuyển sang `PAUSED` hoặc `CANCELLED`, tạm dừng hoặc thoát các nhánh hành trình phụ thuộc trực tiếp chiến dịch đó và rút intent chờ qua `C19-P07`. | `M23-F12 DLQ` |
| `M16.TaskCompleted` *(C16#L557 đã đăng ký sẵn `M04` — `0` chạm `SL01/M16/C16`)* | `(tenant_id, event_id)` | Ghi nhận đầu việc nội bộ do bước hành trình sinh ra (`source_module = 'M04'`) đã hoàn tất để mở điều kiện đánh giá bước kế tiếp nếu có; tuân thủ nghiêm `INV-05` (`does_not_confirm_contact_reach = true`, `does_not_imply_acceptance = true` — tuyệt đối không tự suy diễn khách hàng đã phản hồi hay đồng ý mua hàng). | `M23-F12 DLQ` |
| `M17.CampaignProjectHealthUpdated` | `(tenant_id, event_id)` | Đọc trường chuẩn **`upsell_eligible`** (`boolean`): khi `upsell_eligible = false`, kiểm dịch/tạm dừng ngay các hành trình chào bán thêm (`Upsell` `CX-U24`); khi `outcome_performance_status = 'NOT_APPLICABLE_PARTNER_NONE'` (`M21 = NONE` theo `INV-17`) và `3` chiều còn lại `HEALTHY` (`upsell_eligible = true`), không khóa oan hành trình của khách. | `M23-F12 DLQ` |
| `M19.OutboundDispatchResulted`, `M19.MessageReceiptUpdated` | `(tenant_id, event_id)` | Đối chiếu kết quả gửi thực tế cho `source_domain_ref = 'm04_step'`: chuyển suất `Send_Frequency_Reservations` sang `CONSUMED` khi đã phát ra mạng hoặc `RELEASED` nếu bị chặn trước socket (`http_attempted_at IS NULL`); khi `status = 'UNKNOWN_OUTCOME'` (đặc biệt `PAID_ZBS_TEMPLATE` `allow_auto_retry = false`), chuyển bước sang `HELD_RECONCILE_REQUIRED` và **bắt buộc giữ nguyên suất `Send_Frequency_Reservations` ở `RESERVED` (cấm nhả mù và cấm retry mù `INV-08`, `INV-26`)** chờ đối soát qua `C04-P05 (RESOLVE_HOLD_AFTER_RECONCILE)`; cập nhật biên nhận `DELIVERED / READ / BOUNCED_HARD / COMPLAINED` vào phễu bước. | `M23-F12 DLQ` |
| `M20.EndpointSuppressed`, `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `M20.DataIncidentEscalated` | `(tenant_id, deletion_ledger_id \| event_id)` | (1) `EndpointSuppressed`: gọi `C04-P05` thoát ngay nhánh tiếp thị khớp `(channel, endpoint_lookup_hash, hmac_key_version, purpose_scope)` + gọi `C19-P07` hủy pre-socket (`M04-AC02`, `U15`, `OC17`); (2) `SubjectErasureExecuted` (`INV-27`, `Lane 3`): thoát instance mở + gọi `C19-P07` + xóa dòng khỏi `Segment_Memberships`; trên `Journey_Versions` (định vị chủ thể qua `referenced_subject_contact_ids[]` & `created_by`, áp ngoại lệ tường minh trong trigger DB bất biến chỉ cho phép duy nhất `privacy_erasure_system_role` trên `Lane 3` sửa `design_notes_redacted` + `5` cột `INV-27`, và cấm PII thô trong `entry_filter_ast_json.value_literal`) và `Journey_Instances`, nếu `cardinality(active_legal_hold_ids) > 0` thì xếp `deletion_ledger_id` vào `pending_erasure_ledger_ids[]`, nếu `= 0` thì `privacy_erasure_system_role` lấy khóa dòng **`SELECT ... FOR UPDATE`** với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (nghiêm cấm dùng `privacy_redacted_at IS NULL` làm khóa một lần), scrub PII trên `design_notes_redacted` & `entry_context_redacted_json`, nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc, tính lại `redacted_content_sha256` và tuyệt đối không chạm sổ `Journey_Execution_Logs` (`Nhóm C`); (3) `LegalHoldChanged`: đồng bộ `active_legal_hold_ids uuid[]` cho `JOURNEY \| JOURNEY_VERSION \| JOURNEY_INSTANCE \| AUDIENCE_SEGMENT` và quét xóa bù khi hold về `0`; (4) `DataIncidentEscalated`: đóng băng ngay các hành trình gửi ra kết nối/vendor bị ảnh hưởng bởi sự cố `S1/S2`. | `M23-F12 DLQ` |
| `M23.ApprovalDecisionRecorded`, `M23.FeatureFlagUpdated` | `(tenant_id, event_id)` | (1) `ApprovalDecisionRecorded`: đồng bộ quyết định duyệt `JOURNEY_VERSION_ACTIVATION_APPROVAL` và `JOURNEY_UNKNOWN_OUTCOME_OVERRIDE` kiểm CAS `row_version` (`INV-22`), mở điều kiện kích hoạt `C04-P02` / đối soát `C04-P05`; (2) `FeatureFlagUpdated`: đóng/mở đồng bộ cả UI, API và worker `Lane 3` đối với `ENABLE_M04_AUDIENCE_SEGMENTS_P1` (`SL07A`) & `ENABLE_M04_MULTI_BRANCH_ENGINE_P1` (`RV20`). | `M23-F12 DLQ` |
| `M24.BulkCommandBatchCompleted`, `M24.QueueBackpressureStateChanged` | `(tenant_id, event_id)` | (1) `BulkCommandBatchCompleted`: ghi nhận kết quả thực thi lô bulk pause/cancel instance hoặc xác nhận hoàn tất Dry-Run preview `C24-P01 (MIGRATE_JOURNEY_VERSION)` phục vụ `MIGRATE_DRAINING_INSTANCES` (`Master L635`, `INV-25`); (2) `QueueBackpressureStateChanged`: tự động giãn nhịp sweeper bước chờ (`C24-P04 M04_QUIET_HOURS_DISPATCH`) và job làm mới `Audience_Segments` (`C24-P04 M04_SEGMENT_REFRESH`) trên `Lane 3` khi `circuit_breaker_state != 'CLOSED'` để bảo vệ tuyệt đối `Lane 1`. | `M23-F12 DLQ` |
| `M05.ReferralSubmittedOrEligibilityChanged`, `M05.LoyaltyPointsPostedOrReserved`, `M05.AdvocateAttestationUpdatedOrRevoked` ([C05](M05-REFERRAL-LOYALTY-EVENTS.md)) | `(tenant_id, event_id)` | Điều phối hành trình chăm sóc người giới thiệu (`LIVE`), kịch bản nhắc điểm sắp hết hạn (`P2`) và thoát ngay nhánh mời Advocate/Case Study + gọi `C19-P07` hủy lời mời chờ khi chứng thư chuyển sang `REVOKED_WITHDRAWN` (`INT17`, `UC11`). | `M23-F12 DLQ` |
| `M06.AiLeadScoreComputedOrOverridden` (`C06`) | `(tenant_id, event_id)` | Đồng bộ read-only `total_score`, `coverage_pct`, `unknown_factors[]`, `tier_label`, `human_override_tier`, `rule_policy_version_id` làm thuộc tính phân nhóm ngữ cảnh `M06_AI_LEAD_SCORE` trên `Audience_Segments` (khi bật `ENABLE_M04_AUDIENCE_SEGMENTS_P1 = ON` & `ENABLE_M06_RULE_SCORING_P1` / `ENABLE_M06_AI_COPILOT_P1 = ON` tại **`SL07A`**; **không tự đánh nhãn `HOT` khi `tier_label IS NULL` hoặc `coverage_pct` thấp theo `RV19`**), **tuyệt đối không dùng điểm AI làm căn cứ bỏ qua cổng `C20-P01` suppression/consent hay tự kích hoạt gửi ngoài**. | `M23-F12 DLQ` |

---

## 4. Ma trận Kiểm thử Contract (`Not Run`)

> **Trạng thái kiểm chứng hiện tại (`Documentation-Only`):** Toàn bộ `15` ca kiểm thử hợp đồng dưới đây (`C04-CT01..C04-CT15`, truy vết `1:1` sang `M04-T01..M04-T18`) đều ở trạng thái **`Not Run`**.

| Mã Test | Loại (`Positive / Negative / Replay / Race`) | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Status / Evidence |
| :--- | :--- | :--- | :--- | :--- |
| `C04-CT01` *(`M04-T01`)* | `Negative / Positive` | (a) `PORTAL_CLIENT` gọi `C04-P01`; `INTEGRATION_CONNECTOR_ADMIN` gọi `C04-P01` đòi xem PII thành viên; (b) `CMO_LEAD` gọi `C04-P02 (ACTIVATE_VERSION)` cho bản có `DISPATCH_C19_OUTBOUND` thiếu `exit_event_types` / `max_staleness_seconds` hoặc `M23.Policy_Versions = DRAFT`; (c) Bản thuần `CREATE_C16_TASK` (`0` bước gửi ngoài) kích hoạt `Fast-Path` `1` bước (`GM5-08`), nhận `2` Báo giá khác nhau của cùng `1` Contact B2B quá `2` ngày làm việc chưa có `QuoteAccepted`. | (a) `PORTAL_CLIENT` nhận `404 RESOURCE_NOT_FOUND_OR_DENIED`; Admin connector nhận `CONNECTOR_ADMIN_AGGREGATE_MASKED` ẩn `100%` PII (`Master L639`); (b) Từ chối `422 JOURNEY_ACTIVATION_GATE_INCOMPLETE`, giữ `DRAFT`; (c) Kích hoạt `Fast-Path` có ghi `Audit_Logs`, mở song song `2` instance B2B theo `(journey_id, contact_id, subject_resource_type, subject_resource_id)`, sinh đúng `1` Task mỗi báo giá qua `C16.CreateTaskByBusinessKey (source_module = 'M04')` với `typed_links` hợp quyền `BR-W09` (`0` chạm `C16`). | `Not Run` |
| `C04-CT02` *(`M04-T02`)* | `Replay` | Journey `ACTIVE`; sự kiện `M02.LeadCreated (intake_mode = 'LIVE')` cùng `entry_dedup_key` được giao lặp `10` lần liên tiếp vào `C04-P03`. | Lần 1 tạo `1` `Journey_Instance` (`ENROLLED_NEW`) + phát `M04.JourneyInstanceEnrolled`; `9` lần sau trả `200 OK` (`DUPLICATE_DEDUP_REPLAY`) trỏ đúng instance cũ, `0` Task/tin gửi trùng (`M04-AC01`, `CMO-U09`, `NFR08`). | `Not Run` |
| `C04-CT03` *(`M04-T03`)* | `Negative / Positive` | Đẩy lô `500` sự kiện `BACKFILL_HISTORY` và `200` sự kiện `CUTOVER_INFLIGHT` (`suppress_automation_on_cutover = true`) vào `C04-P03`; chạy thêm `1` request `evaluation_mode = 'CUTOVER_DRY_RUN'`. | Toàn bộ `700` sự kiện non-live trả `200 OK` kèm `enrollment_decision = 'REJECTED_NON_LIVE_ORIGIN'` để ACK sạch `Lane 2` (`0` instance tạo mới, `0` tin spam `INT01`, `GM-05`); `CUTOVER_DRY_RUN` trả kết quả thẩm định `DRY_RUN_ELIGIBLE` không ghi DB. | `Not Run` |
| `C04-CT04` *(`M04-T04`)* | `Positive / Negative` | Hợp đồng `M08` có `notice_deadline_at = T - 60d` (`!= 45d` mặc định); đang `WAITING` thì nhận `M08.NoticeDeadlineApproaching` cập nhật lùi kỳ hạn; thử kích hoạt kịch bản tự động gia hạn hợp đồng bằng timer. | `C04-P03` đặt `first_step_due_at` đúng mốc `60` ngày (`CX-U18`), tự dời `due_at` theo phụ lục mới, và chặn `422 AUTO_RENEW_CONTRACT_TIMER_FORBIDDEN` đối với cấu hình tự gia hạn hợp đồng (`INT30`, `UC10`). | `Not Run` |
| `C04-CT05` *(`M04-T05`)* | `Negative` | (a) Khách trả trước cả năm có `has_active_serving_m08_contract = true` đi vào kịch bản `WINBACK_DORMANT`; (b) Chuỗi sự kiện kích hoạt chéo giữa 2 Journey làm `automation_hop_count = 4 > 3`; (c) Gọi `C04-P03` thiếu `contact_id` hợp lệ. | (a) Bỏ qua an toàn với `200 OK (enrollment_decision = 'REJECTED_ACTIVE_CONTRACT_BLOCKS_WINBACK')` (`CMO-U05`, `INT19`); (b) Ngắt vòng lặp ngay với `200 OK (enrollment_decision = 'REJECTED_LOOP_HOP_LIMIT_EXCEEDED')` kèm log; (c) Từ chối `422 INVALID_CONTACT_OR_PURPOSE` (`RV11`, `OC22`). | `Not Run` |
| `C04-CT06` *(`M04-T06`)* | `Positive` | Bước marketing đã enqueue vào `M19` (`QUEUED`, `http_attempted_at IS NULL`) cho khách đang có `1` Ticket hỗ trợ mở ở `M11`; nhận `M20.EndpointSuppressed` rút consent marketing (`U15`). | `C04-P05` chuyển instance sang `EXITED`, gọi `C19-P07 (caller_module = 'M04')` hủy ngay intent pre-socket (`M04-AC02`), hoàn suất `RESERVED -> RELEASED`, giữ mở thông báo xử lý Ticket `M11` (`OC17`), và ghi trung thực `in_flight_uninterruptible_intent_ids[]` nếu có tin đã chạm mạng (`RV17`). | `Not Run` |
| `C04-CT07` *(`M04-T07`, `M04-T08`)* | `Negative / Positive` | Thực thi `C04-P04` / `C04-P05` khi: (a) `M11` phát `S1` (`has_blocking_severe_ticket = true`) hoặc `M17` phát `upsell_eligible = false` (kèm ca đối chứng `NOT_APPLICABLE_PARTNER_NONE` + `upsell_eligible = true`); (b) `M09` bật `dispute_active = true` / `dunning_paused_by_dispute = true`; (c) `M12` ghi `allow_callback = false` + `preferred_contact_channel = 'EMAIL'`. | (a) Chặn Upsell sang `HELD_SEVERE_INCIDENT` + sinh Task `C16` (`CMO-U10`, `CX-U24`), riêng ca `M21 = NONE` (`INV-17`) không bị khóa oan; (b) Dừng ngay nhắc nợ (`422 INVOICE_DISPUTE_DUNNING_PAUSED`) mà giữ nguyên công nợ `M09` (`CEO-U24`); (c) Chỉ chặn `VOICE_CALL` (`422 CALLBACK_REFUSED_VOICE_CHANNEL_FORBIDDEN`), giữ kênh văn bản hợp lệ (`CX-U15`, `GM4-04`). | `Not Run` |
| `C04-CT08` *(`M04-T09`)* | `Race` | Trần `cap = 2 tin / 7 ngày` (đã dùng `1`); `2` worker chạy song song lúc `21:30` (`Quiet Hours`) cùng gọi `C04-P04` cho `1` `recipient_scope_key` (kiểm cả `caller_module = 'M04'` và `caller_module IN ('M05','M12')` kèm `external_caller_ref_id`). | Khóa nguyên tử `Send_Frequency_Reservations` (`2` partial `UNIQUE` theo `caller_module`) chỉ cấp đúng `1` suất `RESERVED` cho nhánh ưu tiên cao hơn kèm cập nhật `due_at = scheduled_dispatch_at` (`08:00 + deterministic_jitter_seconds` qua `C23-P04`, Sweeper quét `IN ('WAITING','DEFERRED_QUIET_HOURS')`), và chặn nhánh thứ hai với `SUPPRESSED_BY_FREQUENCY_CAP` + phát `M04.FrequencyArbitrationRecorded` (`M04-AC03`, `CMO-U07`, `INT17`). | `Not Run` |
| `C04-CT09` *(`M04-T10`)* | `Positive / Negative` | (a) Kích hoạt `v2 ACTIVE` khi `50` khách đang `WAITING` ở `v1`, kiểm chuyển `DRAINING <-> PAUSED`, thử gọi `MIGRATE_DRAINING_INSTANCES` thiếu `verified_c24_dry_run_batch_id`; (b) `PAUSE` `36` giờ vượt `max_staleness_seconds = 86400` cho `20` bước (gồm middle-step `allow_skip_stale_step = true` & `false`) rồi gọi `RESUME_JOURNEY`. | (a) `v1` sang `DRAINING` (hỗ trợ `DRAINING <-> PAUSED`) bảo toàn `pinned_version_id` cho `50` khách, thiếu Dry-Run bị chặn `422 DRAINING_MIGRATION_DRY_RUN_REQUIRED` (`Master L635`, `INV-25`); (b) `20` bước quá hạn chuyển `EXPIRED_SKIPPED` không xả bù (`M04-AC04`: middle-step `true` tự tiến bước kế, `false` thoát `EXITED_STALE`). | `Not Run` |
| `C04-CT10` *(`M04-T11`)* | `Negative` | (a) Bước Zalo ZNS có biến trộn `NULL` hoặc chứa `"Provisional #12"`; (b) Bước `PAID_ZBS_TEMPLATE` gặp timeout sau `http_attempted_at` trả `M19.OutboundDispatchResulted (status = 'UNKNOWN_OUTCOME')`. | (a) `C04-P04` chặn trước `C19-P02`, chuyển `HELD_TEMPLATE_VARIABLE_INVALID` và nhả suất cap (`GM-04`); (b) `C04-P05` giữ `HELD_RECONCILE_REQUIRED` (`allow_auto_retry = false`), tuyệt đối không retry mù (`INV-08`, `INV-26`). | `Not Run` |
| `C04-CT11` *(`M04-T12`, `M04-T13`)* | `Positive / Race` | (a) Nhận `M01.ContactMerged` khi cả `2` hồ sơ đang chạy cùng `Journey` và `1` bên đã rút consent; (b) Nhận `2` sự kiện `M20.SubjectErasureExecuted` liên tiếp (có kiểm tra khi đang vướng `Legal_Hold` rồi gỡ Hold). | (a) Đóng nhánh trùng + gọi `C19-P07`, cấm `OR` consent giữ nguyên chặn gửi kể cả khi `ContactUnmerged` (`CX-U20`); (b) Khi vướng Hold ghi `pending_erasure_ledger_ids[]`, khi gỡ Hold chạy `Lane 3 SELECT ... FOR UPDATE` scrub theo `redacted_deletion_ledger_ids[]`, bảo toàn `content_sha256` gốc, tính lại `redacted_content_sha256` và không chạm `Journey_Execution_Logs` `Nhóm C` (`INV-27`). | `Not Run` |
| `C04-CT12` *(`M04-T14`, `M04-T15`)* | `Negative / Positive` | (a) Gọi `C04-P07` bàn giao `2` pha `JOURNEY_OWNER / SEGMENT_OWNER` và nhận `M16.TaskCompleted`; (b) Gọi `C04-P06` khi `ENABLE_M04_AUDIENCE_SEGMENTS_P1 = OFF` ở `SL06` và khi `ON` ở **`SL07A`** (kiểm `M06_AI_LEAD_SCORE`, `PAUSED`, và thử nhúng PII literal trong `value_literal`). | (a) Rollup đúng vào `RECURRING_TEMPLATE` giữ `original_created_by_id` (`M14-F06`), `M16.TaskCompleted` không tự suy diễn khách đồng ý (`INV-05`); (b) Ở `SL06` trả `422 CAPABILITY_DISABLED_IN_CURRENT_SLICE`; ở `SL07A` chặn PII literal trong AST, biên dịch AST qua `C14.CompileScopeFilter` chạy trên `Lane 3` (`M04_SEGMENT_REFRESH`) chỉ đọc `M01.Contact_Rfm_Snapshots` (`ADR-002`, `ADR-005`). | `Not Run` |
| `C04-CT13` *(`M04-T16`)* | `Negative` | (a) Khôi phục backup dưới cờ `MAINTENANCE_COMPLIANCE_LOCK = true`, worker `M04` quét bước đến hạn & client gọi lệnh ghi; (b) Tenant chưa có `System_Calendars = ACTIVE` gọi lập lịch bước gửi ngoài và bước tạo Task `C16`. | (a) Khóa cứng `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` cho mọi lệnh ghi và **giữ nguyên bước chờ ở `WAITING` (không nhảy `HELD`)** không phát tin cho tới khi `M20.VerifyPostRestoreComplianceGate` trả `PASSED` (`INT26`, `ADR-007`); (b) Bước gửi ngoài giữ an toàn ở `HELD_PENDING_CALENDAR_POLICY`, còn Task nội bộ `C16` áp fallback `due_at = now() + 24h UTC` ([OPEN-GAP: GAP-16]). | `Not Run` |
| `C04-CT14` *(`M04-T17`)* | `Replay` *(`200 OK` — `INV-28`)* | Client gửi lại bất kỳ lệnh ghi nào trên `C04-P02..P07` với cùng `(tenant_id, workspace_id, idempotency_key)` và cùng `request_hash`. | Trả nguyên kết quả đã lưu với mã **`200 OK`** (`idempotent_replay = true`, `DUPLICATE_IDEMPOTENT_REPLAY`), không sinh trùng bản ghi `Journey_Execution_Logs` (`Nhóm C`) hay sự kiện Outbox (`INV-28`). | `Not Run` |
| `C04-CT15` *(`M04-T18`)* | `Race / Negative` *(`409 Conflict` — `INV-28`)* | Hai CMO cùng cập nhật `Journey_Versions` với cùng `expected_row_version = 3`, hoặc gửi lại cùng `idempotency_key` nhưng thay đổi nội dung bước (`request_hash` khác). | Từ chối ghi đè với mã **`409 STALE_ROW_VERSION`** hoặc **`409 IDEMPOTENCY_PAYLOAD_MISMATCH`**, bảo toàn nguyên trạng dữ liệu DB và trả kèm bản mới nhất để UI hợp nhất không mất nháp (`INV-09`, `INV-28`). | `Not Run` |
