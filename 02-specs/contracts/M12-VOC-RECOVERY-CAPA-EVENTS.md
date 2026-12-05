# Public Contract: M12 — Voice of Customer, Fair CSAT/NPS Surveys, CX Recovery & Sanitized CAPA (`C12`)

> **Tài liệu này là Public Contract ranh giới giữa `M12` (`Voice of Customer, CSAT/NPS, Phục hồi Trải nghiệm & CAPA`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M12-VOC-RECOVERY-CAPA-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `3/3` cụm Wave 4 tại Phiên 2 ngày `2026-11-23` theo `DEC-20261123-WAVE4-GRILL-ME` & `OWNER-SIGNOFF-WAVE4-REVIEWED-20261123` sau Fresh-Context Re-Audit `Model: "inherit"` đạt `0 CRITICAL | 0 HIGH`; kế thừa `DEC-20261122-M12-GRILL-ME` [`5/5` `BLK-M12-01..05 = Option A`], `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` và `CR-20261123-WAVE4-CLOSING-ALIGNMENT` [`[PENDING-BACKSYNC] = 0`]; các tham số cấu hình chính sách [OPEN-GAP: GAP-M12-01..03], [OPEN-GAP: GAP-06] (`O03`), [OPEN-GAP: GAP-M14-02] (`O06`), [OPEN-GAP: O07], [OPEN-GAP: GAP-M10-02], [OPEN-GAP: GAP-M17-03], [OPEN-GAP: GAP-M18-01] giữ `Fail-Closed` trên `M23.Policy_Versions = DRAFT` chờ `Luồng C v3`; giữ nguyên giai đoạn `Documentation-Only`)*
- **Producer:** `M12` ([M12-VOC-CSAT-CX-RECOVERY.md](../modules/M12-VOC-CSAT-CX-RECOVERY.md))
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v3)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `DEC-20261123-WAVE4-GRILL-ME; OWNER-SIGNOFF-WAVE4-REVIEWED-20261123; DEC-20261122-M12-GRILL-ME (BLK-M12-01..05); CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; MDQ-20; ADR-002..009; INV-01..28`
- **Approved_At:** `2026-11-23`
- **Consumers:** `M01, M03, M08, M09, M10, M11, M14, M15, M16, M17, M19, M20, M23, M24` *(2-Way Synced Wave 1–4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` & `CR-20261123-WAVE4-CLOSING-ALIGNMENT`)*, **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)**, **`M05` (`Draft — Surface Frozen` — [C05](M05-REFERRAL-LOYALTY-EVENTS.md) 2-Way Synced Wave 5)**, **`M06` (`Draft_Complete` — [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5)**, **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5)** & `PORTAL_CLIENT`
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only | SL04 PG-First MVP Thin-Slice (5 bảng active tại SL04 + 3 bảng mở cờ SL07)`

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai điều phối trọn vẹn vòng đời Voice of Customer (`VoC`), động cơ khảo sát công bằng, phục hồi trải nghiệm khách hàng (`Inner Loop`) và khắc phục nguyên nhân gốc (`CAPA Outer Loop`) (`FR19`, `M12-F01..08`, `M12-AC01..03`, `UC09`, `UC10`, `UC12`, `UC13`, `UC16`, `CR07`, `CR11`) theo `[PROPOSED]` (`decision_ref: DEC-20261122-M12-GRILL-ME` & `DEC-20261123-WAVE4-GRILL-ME`): (1) **Thu nhận Đa kênh & `Zero-Disclosure` (`M12-F01`, `U05`, `CX-U12`):** tiếp nhận phản hồi `SL04 P0` (cuộc họp, Portal, hội thoại `M03`), thẩm định `CUTOVER_DRY_RUN` (`suppress_automation_on_cutover`) và trả lời khảo sát `SL07 P1` cho cả `B2B` (`account_id NN`) và `B2C` (`account_id IS NULL, contact_id NN`), hỗ trợ `UNVERIFIED_PROVISIONAL` (`Zero-Disclosure` chỉ cấp biên nhận, che `100%` Account/hợp đồng/PII), chụp bất biến `contact_role_snapshot` theo bảng map tất định từ `C01-P03` (`CheckContactAccountRole`) và khóa bất biến `(scale_type, raw_score)` (`M12-AC01`); (2) **Bộ lọc Công bằng, Kiểm dịch 5 Tầng & `DR Fence` (`M12-F02/03`, `CX-U13`, `GM4-04`):** tại `SL07` (`ENABLE_M12_AUTOMATED_SURVEY_SL07 = ON`), tập mẫu KPI chính thức chỉ sinh từ luật cột mốc tất định (`SYSTEM_MILESTONE_RULE` — cấm cherry-picking thủ công), khử trùng bằng `UNIQUE survey_dedup_key` (trả `DUPLICATE_DEDUP_NOOP` ở tầng API, không lưu enum DB), chờ cửa sổ `grace_delay` (tạm dừng dưới cờ `MAINTENANCE_COMPLIANCE_LOCK` khi DR Restore giữ nguyên `SCHEDULED_GRACE` chờ `M20.VerifyPostRestoreComplianceGate`), tự hủy sang `CANCELLED_TICKET_REOPENED` nếu Ticket mở lại trước lúc phát (`CX-U13`), hoãn khi đang có `S1`/`Recovery_Cases` mở (`QUARANTINED_OPEN_INCIDENT`) hoặc chạm `cooldown_days` (`QUARANTINED_COOLDOWN`), và kiểm `C20-P01 (SURVEY_VOC)` trước khi ủy quyền `C19.EnqueueOutboundIntent`; (3) **Chuẩn hóa Thang đo, Phân tầng B2B & Tín hiệu Trung thực (`M12-F04`, `CX-U14`, `CEO-U16`, `CX-U24`, `RV18`):** cô lập tuyệt đối `CSAT_1_5`, `NPS_0_10`, `CES_1_7` (truy vấn live trên `Feedback_Entries` & `Recovery_Cases` tại `SL04`; lưu `Voc_Metric_Snapshots` tại `SL07`), giữ `EXPIRED_SILENT != 0`, cảnh báo `LOW_SAMPLE_WARNING` khi `responded_count < 30`, tách riêng `APPROVER_SPONSOR` bật `has_executive_detractor = true` độc lập dù `END_USER CSAT` cao (`CX-U14`), đẩy `NO_SURVEY_RESPONSE` sang `C10-P03` (`PendingEvidence` `CEO-U16`) và `UNKNOWN` sang `C17-P05` (`CX-U24`); (4) **Vòng lặp Phục hồi `Inner Loop` & 2 Mức Từ chối `CX-U15` (`M12-F05..07`, `M12-AC02`, `CX-U15`, `CX-U16`, `INV-05`, `RV19`, `GM4-03/04`):** gộp trùng theo `incident_group_key`, phân tách `2` mức từ chối liên hệ (`allow_callback = false` còn kênh văn bản `EMAIL/ZALO/PORTAL_ONLY` chỉ khóa `VOICE_CALL` + sync `REFUSED_CALLBACK` kênh thoại sang `M20.Endpoint_Suppressions` và **giữ mở `Recovery_Cases`**; chỉ khi `preferred_contact_channel = 'NONE'` mới đóng `CLOSED_CALLBACK_REFUSED` + sync DNC `SURVEY_VOC / SERVICE_REPLY` sang `M20`), khóa cổng duyệt tài chính `M23-F04 -> M12.RecoveryRemedyProposalUpdated -> FINANCE_ACCOUNTING gọi C09-P05 -> M09.RefundReservedOrConfirmed` trước khi hứa đền bù tiền/credit (`M12-AC02`, `CX-U16`, DB `promise_id` <-> DTO `remedy_id`), và tách cứng `REMEDY_DONE != VERIFIED` (`INV-05`; `>= 3` lần liên hệ không thành đóng `CLOSED_UNREACHABLE`); và (5) **`CAPA Outer Loop` & Xuất bản Bài học Sạch DLP (`M12-F08`, `M12-AC03`, `CX-U17`, `INT22`, `CEO-U19`, `GM4-03/06`):** gom lỗi hệ thống liên tài khoản, đối chiếu `M16.Client_Wait_Intervals` (`CEO-U19`), giao việc `C16.CreateTaskByBusinessKey` (`typed_links = []` cho CAPA liên Account chống `403 BR-W09` & `CX-U17`, `0` chạm `SL01/M16/C16`), hậu kiểm không tái diễn (`EFFECTIVENESS_VERIFIED`), và vượt cổng `C20-P02 (LEARNING_SANITIZATION_DLP)` (Deterministic Regex + Từ điển `M01.Accounts`) + duyệt `CMO/QA` trên `M23-F04` trước khi xuất bản sang `C15-P06` (`M15.Learning_Items`). |
| **2. Actor/scope** | Nhân sự nội bộ (`CX_SPECIALIST`, `CX_LEAD`, `ACCOUNT_MANAGER`, `DELIVERY_PM`, `DELIVERY_ASSIGNEE`, `QA_REVIEWER`, `CMO_LEAD`, `FINANCE_APPROVER`, `PRIVACY_OWNER`, `OPS_ADMIN`) và service principals nội bộ (`M12`, `M06`, `M18` `SERVICE_PRINCIPAL`) gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`RV15`). **BOPLA, Zero-Disclosure & Cross-Client Isolation (`INV-02`, `CX-U01`, `CX-U12`, `CEO-U17`, `O06`):** (a) `UNVERIFIED_PROVISIONAL` chỉ nhận `bopla_projection_tier = 'UNVERIFIED_PROVISIONAL_RECEIPT_ONLY'` (mã biên nhận, cắt `100%` Account/hợp đồng/PII); (b) `PORTAL_CLIENT` phân giải `client_workspace_id` sang `agency workspace_id` qua `M14.Contract_Workspace_Grants` (`FEEDBACK \| RECOVERY_CASE`) + `published_to_client_workspace_id == client_workspace_id`, đọc/nộp phản hồi & xác nhận đóng mở phục hồi của chính mình dưới `O06 = AGGREGATE_ONLY`, cắt `100%` ghi chú điều tra nội bộ, đề xuất tài chính chưa duyệt, chi phí/lương nội bộ và `100%` `Corrective_Actions_CAPA` (`CX-U17`); (c) `DELIVERY_ASSIGNEE` chỉ xem ngữ cảnh kỹ thuật cần sửa (`Master L971`), `CMO_LEAD` chỉ xem chỉ số tổng hợp và bài học đã ẩn danh; (d) `Survey_Programs_And_Questions` thuộc **`Nhóm B-Agency-Catalog`** (`workspace_id NULL`, RLS `app.current_workspace_type IN ('AGENCY', 'SYSTEM')`); truy cập ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`). |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`) + kiểm `expected_permission_version` (`client_version > db_version -> 401`, stale `< db_version` ở `GUARDED_EXECUTION -> 409 AUTH_PERMISSION_VERSION_STALE` `ADR-003`). (2) **Khóa `Fail-Closed` khi Chính sách `M23.Policy_Versions = DRAFT` (`INV-14`, [OPEN-GAP: GAP-M12-01..03], `O03`, `O06`, [OPEN-GAP: O07], [OPEN-GAP: GAP-M10-02], [OPEN-GAP: GAP-M17-03], [OPEN-GAP: GAP-M18-01]):** giữ tắt cứng **`ENABLE_M12_AUTOMATED_SURVEY_SL07 = OFF`** tại `SL04` (`3` bảng khảo sát tự động khóa cờ tới `SL07`, gọi bị từ chối `422 CAPABILITY_DISABLED` `RV20`); khi `O07` / `GAP-M12-02` còn `DRAFT`, hạn mức đền bù tài chính/credit tự duyệt của AM/CSKH **`= 0 VND`** (`100%` `COMMERCIAL_CREDIT_OR_REFUND` hoặc `proposed_remedy_amount > 0` qua `M23-F04 RECOVERY_REMEDY_APPROVAL` + `C09-P05`, `Maker != Checker` tại `TEAM`, gắn `self_approved_in_pilot_mode = true` tại `SOLO_PILOT` `INV-22`); khi `O06 = DRAFT`, giữ `CLIENT` ở `AGGREGATE_ONLY`; khi `GAP-M12-03` / `GAP-M10-02` / `GAP-M18-01` còn `DRAFT`, giữ `C10-P03 = PendingEvidence` (`NO_SURVEY_RESPONSE`) và `C17-P05 = UNKNOWN`. (3) **Số học tài chính & Quantum Tiền tệ (`DB04`, `FA06`):** mọi trường tiền trên `Recovery_Promises_And_Remedies` truyền dạng `decimal_string` hữu hạn không âm, chặn `NaN/±Infinity`, khớp `currency_code` allowlist và **bắt buộc nguyên đồng (`amount % 1 == 0`) khi `currency_code = 'VND'`** (`422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT`). (4) Mọi tệp đính kèm bằng chứng bắt buộc đạt `M23.Asset_Versions.scan_status = 'CLEAN'` (`INV-11`, `SEC03`). |
| **4. Input** | Typed JSON Commands/Queries (`C12-P01..P07`) mang đủ scope (`tenant_id`, `workspace_id`, `legal_entity_id`), `idempotency_key`, `request_hash`, `expected_row_version`, `expected_permission_version`, `correlation_id`, mốc thời gian `UTC` ISO-8601 và số tiền dạng `decimal_string` hữu hạn. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`, không dùng comment `//`, không đặt `{}` rỗng hay `[]` rỗng trong Schema. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, áp **BOPLA & Zero-Disclosure Masking** theo `bopla_projection_tier`, trả rõ `(scale_type, raw_score)` bất biến, `contact_role_snapshot`, `cohort_source_kind`, `sample_sufficiency_status` (`LOW_SAMPLE_WARNING` khi `n < 30`), trạng thái `Recovery_Cases` (`REMEDY_DONE != VERIFIED` / `CLOSED_UNREACHABLE` / `CLOSED_CALLBACK_REFUSED`), `Corrective_Actions_CAPA` (`EFFECTIVENESS_VERIFIED`), và `idempotent_replay`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN`, `403 SOD_MAKER_CHECKER_VIOLATION` (`INV-22`), `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`INV-25`), `403 MANUAL_COHORT_CHERRY_PICKING_FORBIDDEN` (`M12-F02`), `403 ZERO_DISCLOSURE_VERIFICATION_REQUIRED` (`CX-U12`), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`INV-02`, `U17`), `409 STALE_ROW_VERSION` (`INV-09`), `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`), `409 FEEDBACK_SCORE_IMMUTABLE` (`M12-AC01`), `409 AUTH_PERMISSION_VERSION_STALE` (`ADR-003`), `409 RECOVERY_CLAIM_CONFLICT` (`RV01`), `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT` (`DB04`, `FA06`), `422 MIXED_SCALE_AGGREGATION_FORBIDDEN` (`M12-F04`), `422 SILENT_NON_RESPONSE_ZERO_SCORE_FORBIDDEN` (`M12-AC03`), `422 CALLBACK_REFUSED_OUTBOUND_FORBIDDEN` (`CX-U15`, `M12-AC02`), `422 REMEDY_FINANCE_APPROVAL_REQUIRED` (`CX-U16`, `M12-AC02`), `422 CUSTOMER_VERIFICATION_EVIDENCE_REQUIRED` (`M12-F07`), `422 UNREACHABLE_ATTEMPT_QUOTA_NOT_MET` (`Master L969/973`), `422 CAPA_RECURRENCE_VERIFICATION_REQUIRED` (`M12-AC03`), `422 LEARNING_DLP_SANITIZATION_FAILED` (`CX-U17`, `INT22`), `422 ASSET_VERSION_NOT_CLEAN` (`INV-11`), `422 CAPABILITY_DISABLED` (`RV20`), `423 RESOURCE_LOCKED_BY_LEGAL_HOLD` (`ADR-004`, `ADR-007`). |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `DB03`): `Corrective_Actions_CAPA (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Recovery_Cases (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Recovery_Promises_And_Remedies (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Feedback_Entries (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Survey_Invitations (SELECT ... FOR UPDATE, UUID ASC)`. Nhận ca từ hàng đợi `M16.Work_Queues` dùng CAS `expected_row_version` (`409 RECOVERY_CLAIM_CONFLICT`). **`INV-26` Ủy quyền Outbound & PG Atomic Sweepers (`BLK-M12-05`):** `M12` không mở socket HTTP ra kênh ngoài mà ủy quyền gửi thư mời khảo sát (`SL07`) qua **`C19.EnqueueOutboundIntent`** (`source_domain_ref = 'm12_survey_invitation'`) và gửi tin phục hồi qua **`C03-P03` (`caller_module = 'M12_RECOVERY'`)**, nơi `M19` thực thi trọn vẹn `lease_token` fencing CAS 3 pha + Bảng Quyết định Reaper 8 nhánh (`INV-26`); các job quét nội bộ của `M12` (giải phóng thư mời khảo sát qua `grace_delay_until`, đánh dấu `EXPIRED_SILENT`, quét quá hạn hẹn gọi lại `Recovery_Promises_And_Remedies` `WallClock` và quét hạn hậu kiểm tái diễn `CAPA`) chạy thuần trong **`1` giao dịch PostgreSQL nguyên tử** với `SELECT ... FOR UPDATE SKIP LOCKED` và đẩy sự kiện qua **`M23-F12.Internal_Outbox_Events` (`Lane 2`)** (`GM-03/04`). |
| **8. Idempotency** | Mọi cổng ghi (`C12-P02..P07`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa): gửi lại cùng `(tenant_id, workspace_id, idempotency_key)` + cùng `request_hash` trả `200 OK` (`idempotent_replay = true`); cùng `idempotency_key` + khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`). Bảng `Survey_Invitations` khóa cứng **`UNIQUE (tenant_id, workspace_id, survey_dedup_key)`** ngăn bắn khảo sát trùng khi `TicketClosed` / `DeliverableAccepted` replay hoặc đóng–mở lại (`CX-U13`, `M12-AC01`; mã ảo `DUPLICATE_DEDUP_NOOP` chỉ trả ở tầng API, không lưu vào enum DB). **Khai báo chuẩn gọi `C16.CreateTaskByBusinessKey` (bảo toàn khóa `C16` tới Bước `20b`, `GM4-03` `DEC-20261123-WAVE4-GRILL-ME`):** truyền đủ `source_module = "M12"`, `source_business_key = "m12:recovery:" \|\| recovery_case_id \|\| ":ep" \|\| episode_no` (hoặc **`"m12:capa:" \|\| capa_id \|\| ":ep" \|\| episode_no`** cho Task `CAPA`), `episode_no >= 1`, `work_type = "PROJECT"` (`visibility_scope = "PROJECT"`, `project_id = m16_project_id`; nếu `Projects.status == 'PENDING_START'` thì truyền `initial_lifecycle = "DRAFT"`, ngược lại `"OPEN"`) hoặc `work_type = "CRM"` / `"INTERNAL"` (`visibility_scope = "TEAM"`, `initial_lifecycle = "OPEN"`), ràng buộc chặt **`assignee_user_id XOR queue_id`** + `assignment_mode` tương ứng (`DIRECT_AUTO_ACCEPT \| OFFER_ACCEPT` khi gán `assignee_user_id`, `QUEUE_POOL` khi gán `queue_id`), `priority` (`LOW \| NORMAL \| HIGH \| URGENT`, bắt buộc `priority_reason` khi `URGENT`), `completion_criteria` NN (`1..5000` ký tự), `due_at` NN (**fallback 2 tầng**: tầng 1 tính `+1440` phút làm việc [`24h`] qua `C23-P04 ComputeBusinessCalendarShift`; tầng 2 nếu `C23-P04` trả `422 CALENDAR_NOT_CONFIGURED` theo `GAP-16` thì gán tạm `now() + interval '24 hours'` UTC wall-clock), `idempotency_key = UUIDv5(NAMESPACE_M12_TASK, tenant_id \|\| ':' \|\| source_business_key)` (`uuid`), hỗ trợ `allow_sanitized_fallback?: boolean` & `sanitized_approval_ref?: uuid` (`BR-W09` khi giao sanitized task), và **`typed_links` chuẩn `C16` CHỈ chọn từ `FEEDBACK \| RECOVERY_CASE \| PROJECT \| DELIVERABLE`** — **tuyệt đối KHÔNG gắn `CONTRACT` trần và KHÔNG truyền `CAPA_ACTION` trong `C16.typed_links`; riêng đối với Task `CAPA` liên Account (`work_type = 'INTERNAL'`), truyền `typed_links = []` (hoặc chỉ gắn `PROJECT` nội bộ đơn lẻ, định danh hoàn toàn qua `source_business_key = "m12:capa:" \|\| capa_id \|\| ":ep" \|\| episode_no`), TUYỆT ĐỐI KHÔNG gắn mảng `RECOVERY_CASE` đa khách hàng vào `C16.typed_links`** (chống `403 TASK_TARGET_CONTEXT_ACL_DENIED` `BR-W09` & chống rò chéo khách `CX-U17`). |
| **9. Transaction** | Mọi chuyển đổi vòng đời VoC, phục hồi CX hoặc CAPA ghi đồng thời bản ghi `Nhóm A` + bản ghi sổ bất biến `Nhóm C` (`Recovery_Case_Events` / `Voc_Metric_Snapshots`) + `M23.Audit_Logs` + sự kiện miền vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Không giữ DB transaction mở khi gọi DLP/antivirus hay kênh gửi ngoài (`C19`). |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed (Conditional)`). Đã đồng bộ `2` chiều (`[PENDING-BACKSYNC] = 0`) với `14` cặp Contract + Module Wave 1–4 (`M01/C01`, `M03/C03`, `M08/C08`, `M09/C09`, `M10/C10`, `M11/C11`, `M14/C14`, `M15/C15`, `M16/C16`, `M17/C17`, `M19/C19`, `M20/C20`, `M23/C23`, `M24/C24`) qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` & `CR-20261123-WAVE4-CLOSING-ALIGNMENT` và với **`M04` (`C04`), `M05` (`C05`), `M06` (`C06`), `M18` ([C18](M18-METRIC-FACTS-EXPORT.md) — `Draft_Complete / Surface Frozen` 2-Way Synced Wave 5)** qua `CR-20261123-M04-JOURNEY-ALIGNMENT`, `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`, `CR-20261204-M06-AI-COPILOT-ALIGNMENT` & `CR-20261204-M18-BI-REPORTING-ALIGNMENT`, giữ nguyên `0` chạm khóa `SL01/M16/C16` tới Bước `20b`. Hỗ trợ `CUTOVER_DRY_RUN`, `suppress_automation_on_cutover` và `cutover_origin_mode IN ('LIVE', 'CUTOVER_INFLIGHT', 'HISTORICAL_IMPORT')` (`OC09`, `GM4-07`). |
| **11. Audit/privacy** | (1) `Recovery_Case_Events` & `Voc_Metric_Snapshots` thuộc **`Nhóm C Append-Only`**: áp bộ lọc **`Redact-Before-Insert` PII Scrubber** (không lưu văn bản PII thô), cấm cột sửa/xóa mềm và bị tước vĩnh viễn quyền `UPDATE/DELETE` cho mọi runtime role kể cả `privacy_erasure_system_role` (`ADR-004`). (2) `Survey_Programs_And_Questions` thuộc **`Nhóm B-Agency-Catalog`** (`workspace_id NULL`, RLS `AGENCY / SYSTEM`). (3) `Feedback_Entries`, `Recovery_Cases`, `Corrective_Actions_CAPA` thuộc **`Nhóm A Content-Immutable / Scrubbable` (`INV-27`)**: khi nhận `M20.SubjectErasureExecuted`, nếu `cardinality(active_legal_hold_ids) > 0` thì ghi `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`; khi `cardinality(active_legal_hold_ids) = 0`, chỉ `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng **`SELECT ... FOR UPDATE`** với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (nghiêm cấm dùng `privacy_redacted_at IS NULL` làm khóa một lần), scrub PII trên `verbatim_comment_redacted`, `case_summary_redacted`, `closure_notes_redacted`, `rca_internal_notes_redacted` (đồng thời hủy `Survey_Invitations` chưa gửi sang `BLOCKED_BY_COMPLIANCE`), nối thêm `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at`, **giữ nguyên `content_sha256` gốc cùng `raw_score` & `scale_type` vô danh**, và tính lại `redacted_content_sha256`. (4) Khi nhận `M20.LegalHoldChanged`, đồng bộ `active_legal_hold_ids uuid[]` trên các bảng `Nhóm A` liên quan và tự động quét xóa bù `pending_erasure_ledger_ids[]` khi mảng hold về rỗng. |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `14` ca (`C12-T01..C12-T14`, tách bạch rõ `C12-T13` `200 OK Replay` và `C12-T14` `409 Conflict` theo `INV-28`) tại Mục `4`, toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C12-P01` .. `C12-P07`)

### 2.1. `C12-P01` — `QueryAuthorizedVocAndRecoveryContext` (`Query RO — Zero-Disclosure & BOPLA Filtered`)

- **Mục đích:** Truy vấn chỉ đọc hồ sơ phản hồi `Feedback_Entries`, tiến độ xử lý ca phục hồi `Recovery_Cases`, lời hứa/bồi thường `Recovery_Promises_And_Remedies` và hồ sơ `Corrective_Actions_CAPA` (`AGENCY`-only), cưỡng chế nghiêm ngặt **`Zero-Disclosure`** cho `UNVERIFIED_PROVISIONAL` (`CX-U12`) và **`BOPLA`** cho `PORTAL_CLIENT`, `DELIVERY_ASSIGNEE`, `CMO_LEAD` (`INV-02`, `CEO-U17`, `O06 = AGGREGATE_ONLY`); đồng thời phục vụ tra cứu read-only cho `M06` (`C06`) và `M18` (`C18`).

**Input Payload Schema (`QueryAuthorizedVocAndRecoveryContextInput`):**
```json
{
  "QueryAuthorizedVocAndRecoveryContextInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "feedback_id": "uuid?",
    "recovery_case_id": "uuid?",
    "capa_id": "uuid?",
    "account_id": "uuid?",
    "contact_id": "uuid?",
    "contract_id": "uuid?",
    "m11_ticket_id": "uuid?",
    "caller_principal_id": "uuid",
    "caller_actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | PROVISIONAL_REPORTER | SYSTEM_SERVICE",
    "expected_permission_version": "integer",
    "include_recovery_promises_and_remedies": "boolean",
    "include_recovery_timeline_events": "boolean",
    "include_capa_context": "boolean",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`QueryAuthorizedVocAndRecoveryContextOutput`):**
```json
{
  "QueryAuthorizedVocAndRecoveryContextOutput": {
    "bopla_projection_tier": "UNVERIFIED_PROVISIONAL_RECEIPT_ONLY | PORTAL_CLIENT_PUBLISHED_SUMMARY | DELIVERY_TECHNICAL_SANITIZED | CMO_AGGREGATE_ONLY | FULL_INTERNAL",
    "feedback?": {
      "feedback_id": "uuid",
      "feedback_code": "string",
      "intake_origin": "MANUAL_LOGGED | PORTAL_VOLUNTARY | AUTOMATED_SURVEY",
      "cohort_source_kind": "NON_KPI_MANUAL_INTAKE | SYSTEM_MILESTONE_RULE",
      "feedback_stage": "INITIAL | POST_RECOVERY_FOLLOWUP",
      "prior_feedback_id": "uuid?",
      "scale_type": "CSAT_1_5 | NPS_0_10 | CES_1_7 | QUALITATIVE_ONLY",
      "raw_score": "integer?",
      "requester_verification_state": "VERIFIED | UNVERIFIED_PROVISIONAL",
      "business_model": "B2B | B2C | PROVISIONAL_UNKNOWN",
      "account_id": "uuid?",
      "contact_id": "uuid?",
      "contact_role_snapshot": "APPROVER_SPONSOR | CHAMPION_ADMIN | END_USER | B2C_INDIVIDUAL | UNKNOWN",
      "allow_callback": "boolean",
      "verbatim_comment_redacted": "string?",
      "submitted_at": "datetime"
    },
    "recovery_case?": {
      "recovery_case_id": "uuid",
      "case_code": "string",
      "status": "DETECTED | TRIAGED | OWNER_ACCEPTED | CONTACTED | REMEDY_AGREED | REMEDY_DONE | VERIFIED | CLOSED | CLOSED_UNREACHABLE | CLOSED_CALLBACK_REFUSED | REOPENED",
      "severity": "CRITICAL_EXEC_DETRACTOR | HIGH | MEDIUM | LOW",
      "incident_group_key": "string?",
      "m11_ticket_id": "uuid?",
      "owner_id": "uuid?",
      "queue_id": "uuid?",
      "published_to_client_workspace_id": "uuid?",
      "callback_refused": "boolean",
      "reach_attempt_count": "integer",
      "customer_verification_evidence_ref": "string?",
      "due_at": "datetime?",
      "row_version": "integer (bigint)"
    },
    "promises_and_remedies?": [
      {
        "remedy_id": "uuid",
        "remedy_kind": "CALLBACK_PROMISE | SERVICE_FIX_REMEDY | COMMERCIAL_CREDIT_OR_REFUND",
        "status": "DRAFT | PENDING_FINANCE_APPROVAL | APPROVED_RESERVED | AGREED_WITH_CUSTOMER | COMPLETED | CANCELLED | MISSED",
        "currency_code": "char(3)?",
        "proposed_remedy_amount": "decimal_string?",
        "customer_commitment_unlocked": "boolean",
        "promised_due_at": "datetime?",
        "promise_owner_id": "uuid"
      }
    ],
    "capa_summary?": {
      "capa_id": "uuid",
      "capa_code": "string",
      "status": "DRAFT | IN_EXECUTION | MONITORING_RECURRENCE | EFFECTIVENESS_VERIFIED | PUBLISHED_TO_M15 | CLOSED_CANCELLED",
      "attribution_cause_class": "INTERNAL_PROCESS_OR_QUALITY_GAP | CLIENT_APPROVAL_BOTTLENECK | MIXED_OR_EXTERNAL",
      "recurrence_verification_due_at": "datetime?",
      "published_m15_learning_item_id": "uuid?"
    }
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleQueryAuthorizedVocAndRecoveryContext": {
    "input": {
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "client_workspace_id": "22222222-2222-4222-8222-222222229999",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "feedback_id": "12000001-0000-4000-8000-000000000001",
      "recovery_case_id": "12000002-0000-4000-8000-000000000001",
      "capa_id": null,
      "account_id": "01000001-0000-4000-8000-000000000001",
      "contact_id": "01000002-0000-4000-8000-000000000001",
      "contract_id": "08000001-0000-4000-8000-000000000001",
      "m11_ticket_id": "11000001-0000-4000-8000-000000000001",
      "caller_principal_id": "14000001-0000-4000-8000-000000000091",
      "caller_actor_type": "PORTAL_CLIENT",
      "expected_permission_version": 18,
      "include_recovery_promises_and_remedies": true,
      "include_recovery_timeline_events": false,
      "include_capa_context": true,
      "correlation_id": "c1200001-0000-4000-8000-000000000001"
    },
    "output": {
      "bopla_projection_tier": "PORTAL_CLIENT_PUBLISHED_SUMMARY",
      "feedback": {
        "feedback_id": "12000001-0000-4000-8000-000000000001",
        "feedback_code": "FB-2026-00108",
        "intake_origin": "PORTAL_VOLUNTARY",
        "cohort_source_kind": "NON_KPI_MANUAL_INTAKE",
        "feedback_stage": "INITIAL",
        "prior_feedback_id": null,
        "scale_type": "NPS_0_10",
        "raw_score": 4,
        "requester_verification_state": "VERIFIED",
        "business_model": "B2B",
        "account_id": "01000001-0000-4000-8000-000000000001",
        "contact_id": "01000002-0000-4000-8000-000000000001",
        "contact_role_snapshot": "APPROVER_SPONSOR",
        "allow_callback": true,
        "verbatim_comment_redacted": "Bao cao tuan gui tre va thieu so lieu doi soat chuyen doi.",
        "submitted_at": "2026-11-22T09:15:00Z"
      },
      "recovery_case": {
        "recovery_case_id": "12000002-0000-4000-8000-000000000001",
        "case_code": "RCV-2026-00034",
        "status": "REMEDY_AGREED",
        "severity": "CRITICAL_EXEC_DETRACTOR",
        "incident_group_key": "INC-REPORTING-2026-11",
        "m11_ticket_id": "11000001-0000-4000-8000-000000000001",
        "owner_id": "14000001-0000-4000-8000-000000000012",
        "queue_id": null,
        "published_to_client_workspace_id": "22222222-2222-4222-8222-222222229999",
        "callback_refused": false,
        "reach_attempt_count": 1,
        "customer_verification_evidence_ref": null,
        "due_at": "2026-11-23T10:00:00Z",
        "row_version": 3
      },
      "promises_and_remedies": [
        {
          "remedy_id": "12000003-0000-4000-8000-000000000001",
          "remedy_kind": "SERVICE_FIX_REMEDY",
          "status": "AGREED_WITH_CUSTOMER",
          "currency_code": null,
          "proposed_remedy_amount": null,
          "customer_commitment_unlocked": true,
          "promised_due_at": "2026-11-23T10:00:00Z",
          "promise_owner_id": "14000001-0000-4000-8000-000000000012"
        }
      ],
      "capa_summary": null
    }
  }
}
```

---

### 2.2. `C12-P02` — `RecordCustomerFeedback` (`Command RW — Multi-Channel Intake, Provisional Zero-Disclosure, B2B Role Snapshot & Immutable Score`)

- **Mục đích:** Thu nhận phản hồi khách hàng từ mọi kênh (`MANUAL_MEETING_LOG`, `PORTAL_CLIENT`, `M03_CONVERSATION`, `AUTOMATED_SURVEY_RESPONSE` ở `SL07`, hoặc nạp lịch sử `HISTORICAL_IMPORT` / chạy thẩm định không commit **`CUTOVER_DRY_RUN`** kèm cờ **`suppress_automation_on_cutover`** `OC09`, `GM4-07`), hỗ trợ cả `B2B` (`account_id NN`) và khách lẻ `B2C` (`account_id = null, contact_id NN` `U05`), cưỡng chế `Zero-Disclosure` cho `UNVERIFIED_PROVISIONAL` (`CX-U12`), chụp bất biến `contact_role_snapshot` từ `C01-P03 CheckContactAccountRole` theo **bảng ánh xạ tất định** (`DECISION_MAKER | CLIENT_APPROVER | FINANCE -> APPROVER_SPONSOR`, `INFLUENCER | BILLING | TECHNICAL -> CHAMPION_ADMIN`, `END_USER -> END_USER`, `business_model = 'B2C' -> B2C_INDIVIDUAL`, còn lại / chưa gán vai trò / `UNVERIFIED_PROVISIONAL -> UNKNOWN`; ưu tiên `APPROVER_SPONSOR > CHAMPION_ADMIN > END_USER` khi Contact có nhiều vai trò hiệu lực tại `submitted_at::date`, `CX-U14`, `INT21`, `GM4-03`), lưu bất biến `(scale_type, raw_score)` & `content_sha256` gốc (`M12-AC01` — cấm sửa điểm cũ; đánh giá lại sau phục hồi tạo bản ghi `POST_RECOVERY_FOLLOWUP` trỏ `prior_feedback_id`), tự động mở `Recovery_Cases` khi `Detractor` / khiếu nại (trừ `HISTORICAL_IMPORT`, `CUTOVER_DRY_RUN` hoặc `suppress_automation_on_cutover = true`), và thực thi **quy tắc `2` mức từ chối liên hệ `CX-U15` (`GM4-04`, `DEC-20261123-WAVE4-GRILL-ME`):** (1) khi `allow_callback = false` **nhưng** `preferred_contact_channel IN ('EMAIL', 'ZALO', 'PORTAL_ONLY')`, chỉ chặn kênh thoại `VOICE_CALL` (`422 CALLBACK_REFUSED_OUTBOUND_FORBIDDEN` trên thoại + đồng bộ `reason_code = 'REFUSED_CALLBACK'` trên thoại sang `M20.Endpoint_Suppressions`, không khóa nhầm Email hóa đơn/hợp đồng `OC17`) và **giữ `Recovery_Cases` mở (`TRIAGED`)** để đi tiếp qua kênh văn bản khách chọn; (2) chỉ khi `allow_callback = false` **kèm** `preferred_contact_channel = 'NONE'` mới chuyển ngay sang `CLOSED_CALLBACK_REFUSED` + đồng bộ DNC `SURVEY_VOC / SERVICE_REPLY` sang `M20`.

**Input Payload Schema (`RecordCustomerFeedbackInput`):**
```json
{
  "RecordCustomerFeedbackInput": {
    "operation": "RECORD_FEEDBACK | CUTOVER_DRY_RUN?",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "branch_id": "uuid?",
    "business_line_id": "uuid?",
    "intake_channel": "MANUAL_MEETING_LOG | PORTAL_CLIENT | M03_CONVERSATION | AUTOMATED_SURVEY_RESPONSE | HISTORICAL_IMPORT",
    "intake_origin": "MANUAL_LOGGED | PORTAL_VOLUNTARY | AUTOMATED_SURVEY",
    "cutover_origin_mode": "LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
    "suppress_automation_on_cutover": "boolean?",
    "survey_invitation_id": "uuid?",
    "feedback_stage": "INITIAL | POST_RECOVERY_FOLLOWUP",
    "prior_feedback_id": "uuid?",
    "requester_verification_state": "VERIFIED | UNVERIFIED_PROVISIONAL",
    "business_model": "B2B | B2C | PROVISIONAL_UNKNOWN",
    "account_id": "uuid?",
    "contact_id": "uuid?",
    "contract_id": "uuid?",
    "m08_success_plan_id": "uuid?",
    "m11_ticket_id": "uuid?",
    "m16_project_id": "uuid?",
    "m16_deliverable_id": "uuid?",
    "m15_campaign_id": "uuid?",
    "m03_conversation_id": "uuid?",
    "scale_type": "CSAT_1_5 | NPS_0_10 | CES_1_7 | QUALITATIVE_ONLY",
    "raw_score": "integer?",
    "question_version": "string(1..64)?",
    "verbatim_comment": "string(1..20000)?",
    "allow_callback": "boolean",
    "preferred_contact_channel": "EMAIL | ZALO | VOICE_CALL | PORTAL_ONLY | NONE?",
    "endpoint_hashes_by_version?": [
      {
        "hmac_key_version": "string",
        "hash": "char(64)"
      }
    ],
    "incident_group_key": "string(1..120)?",
    "submitted_at": "datetime",
    "actor_principal_id": "uuid",
    "actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | PROVISIONAL_REPORTER | SYSTEM_SERVICE",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`RecordCustomerFeedbackOutput`):**
```json
{
  "RecordCustomerFeedbackOutput": {
    "feedback_id": "uuid?",
    "feedback_code": "string?",
    "cohort_source_kind": "NON_KPI_MANUAL_INTAKE | SYSTEM_MILESTONE_RULE",
    "contact_role_snapshot": "APPROVER_SPONSOR | CHAMPION_ADMIN | END_USER | B2C_INDIVIDUAL | UNKNOWN",
    "sentiment_classification": "PROMOTER_OR_SATISFIED | PASSIVE | DETRACTOR | QUALITATIVE_NEUTRAL | QUALITATIVE_COMPLAINT",
    "score_immutable": "boolean",
    "content_sha256": "char(64)",
    "zero_disclosure_enforced": "boolean",
    "cutover_dry_run_validated": "boolean?",
    "auto_opened_recovery_case_id": "uuid?",
    "auto_opened_recovery_case_status": "TRIAGED | CLOSED_CALLBACK_REFUSED?",
    "callback_refusal_dnc_synced": "boolean",
    "row_version": "integer (bigint)?",
    "idempotent_replay": "boolean"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleRecordCustomerFeedback": {
    "input": {
      "operation": "RECORD_FEEDBACK",
      "idempotency_key": "m12-fb-portal-20261122-0108",
      "request_hash": "8a1f3c5e7d9b0a2c4e6f8a1b3c5d7e9f0a2b4c6d8e0f1a3b5c7d9e0f2a4b6c8d",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "client_workspace_id": "22222222-2222-4222-8222-222222229999",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "branch_id": "33333333-3333-4333-8333-333333330001",
      "business_line_id": "33333333-3333-4333-8333-333333330002",
      "intake_channel": "PORTAL_CLIENT",
      "intake_origin": "PORTAL_VOLUNTARY",
      "cutover_origin_mode": "LIVE",
      "suppress_automation_on_cutover": false,
      "survey_invitation_id": null,
      "feedback_stage": "INITIAL",
      "prior_feedback_id": null,
      "requester_verification_state": "VERIFIED",
      "business_model": "B2B",
      "account_id": "01000001-0000-4000-8000-000000000001",
      "contact_id": "01000002-0000-4000-8000-000000000001",
      "contract_id": "08000001-0000-4000-8000-000000000001",
      "m08_success_plan_id": "08000002-0000-4000-8000-000000000001",
      "m11_ticket_id": "11000001-0000-4000-8000-000000000001",
      "m16_project_id": "16000001-0000-4000-8000-000000000001",
      "m16_deliverable_id": null,
      "m15_campaign_id": null,
      "m03_conversation_id": null,
      "scale_type": "NPS_0_10",
      "raw_score": 3,
      "question_version": "VOC-PORTAL-V1",
      "verbatim_comment": "Khong hai long ve tien do bao cao, khong muon nhan cuoc goi dien thoai lam phien.",
      "allow_callback": false,
      "preferred_contact_channel": "EMAIL",
      "endpoint_hashes_by_version": [
        {
          "hmac_key_version": "kv-2026-11-active",
          "hash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
        }
      ],
      "incident_group_key": "INC-REPORTING-2026-11",
      "submitted_at": "2026-11-22T09:15:00Z",
      "actor_principal_id": "14000001-0000-4000-8000-000000000091",
      "actor_type": "PORTAL_CLIENT",
      "expected_permission_version": 18,
      "correlation_id": "c1200002-0000-4000-8000-000000000002"
    },
    "output": {
      "feedback_id": "12000001-0000-4000-8000-000000000002",
      "feedback_code": "FB-2026-00109",
      "cohort_source_kind": "NON_KPI_MANUAL_INTAKE",
      "contact_role_snapshot": "APPROVER_SPONSOR",
      "sentiment_classification": "DETRACTOR",
      "score_immutable": true,
      "content_sha256": "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
      "zero_disclosure_enforced": false,
      "cutover_dry_run_validated": null,
      "auto_opened_recovery_case_id": "12000002-0000-4000-8000-000000000002",
      "auto_opened_recovery_case_status": "TRIAGED",
      "callback_refusal_dnc_synced": true,
      "row_version": 1,
      "idempotent_replay": false
    }
  }
}
```

---

### 2.3. `C12-P03` — `EvaluateAndScheduleFairSurveyInvitation` (`Command RW — 5-Gate Fair Cohort, Dedup Key, Grace Delay, S1/Cooldown Quarantine & C20-P01 Gate`)

- **Mục đích:** Điều phối bộ lọc công bằng & kiểm dịch `5` tầng cho động cơ khảo sát tự động `SL07` (khi `ENABLE_M12_AUTOMATED_SURVEY_SL07 = OFF` ở `SL04` trả ngay `422 CAPABILITY_DISABLED` `RV20`): (1) chặn cherry-picking thủ công (`MANUAL_AGENT_PICKED` $\rightarrow$ `403 MANUAL_COHORT_CHERRY_PICKING_FORBIDDEN`), (2) khử trùng theo `UNIQUE (tenant_id, workspace_id, survey_dedup_key)` (trả `DUPLICATE_DEDUP_NOOP` ở tầng phản hồi API idempotent, không lưu vào enum DB của `Survey_Invitations` — `CX-U13`, `M12-AC01`), (3) giữ trạng thái chờ `SCHEDULED_GRACE` tới `grace_delay_until` (khi hệ thống `DR Restore`, tạm dừng sweeper dưới cờ **`MAINTENANCE_COMPLIANCE_LOCK`** giữ nguyên các dòng hợp lệ ở `SCHEDULED_GRACE`, chỉ chuyển sang `BLOCKED_BY_COMPLIANCE` hoặc `CANCELLED_TICKET_REOPENED` cho các dòng thực sự dính suppression/erasure/reopen sau khi `M20.VerifyPostRestoreComplianceGate` hoàn tất — `GM4-04`) và tự hủy `CANCELLED_TICKET_REOPENED` / `CANCELLED_CONTRACT_TERMINATED` nếu Ticket mở lại hoặc hợp đồng chấm dứt (`CX-U19`), (4) kiểm dịch `QUARANTINED_OPEN_INCIDENT` (khi đang mở `S1`/`Recovery_Cases`) hoặc `QUARANTINED_COOLDOWN` (`cooldown_days` & trọng tài `M04`), và (5) kiểm `C20-P01 EvaluateOutboundCompliance (message_category = 'SURVEY_VOC')` (`BLOCKED_BY_COMPLIANCE` nếu không `ALLOW`) trước khi ủy quyền gửi kênh ngoài qua `C19.EnqueueOutboundIntent` (`source_domain_ref = 'm12_survey_invitation'`, kênh `EMAIL | ZALO | SMS` — nhắc in-app Portal dùng `C24.EnqueueInternalNotificationDispatch`).

**Input Payload Schema (`EvaluateAndScheduleFairSurveyInvitationInput`):**
```json
{
  "EvaluateAndScheduleFairSurveyInvitationInput": {
    "operation": "EVALUATE_MILESTONE_TRIGGER | CANCEL_GRACE_ON_REOPEN_OR_TERMINATION | DISPATCH_AFTER_GRACE | EXPIRE_SILENT_INVITATION",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "program_id": "uuid",
    "cohort_source_kind": "SYSTEM_MILESTONE_RULE | MANUAL_AGENT_PICKED",
    "trigger_event_type": "M11_TICKET_CLOSED | M16_DELIVERABLE_ACCEPTED | M08_ONBOARDING_MILESTONE | M15_CAMPAIGN_COMPLETED | PERIODIC_RELATIONSHIP_CADENCE",
    "trigger_source_id": "uuid",
    "survey_dedup_key": "string(1..200)",
    "contact_id": "uuid",
    "account_id": "uuid?",
    "contract_id": "uuid?",
    "channel": "EMAIL | ZALO | SMS",
    "connection_id": "uuid?",
    "sender_profile_id": "uuid?",
    "endpoint_hashes_by_version": [
      {
        "hmac_key_version": "string",
        "hash": "char(64)"
      }
    ],
    "cancel_reason_code": "TICKET_REOPENED_IN_GRACE | CONTRACT_TERMINATED | SUBJECT_ERASED?",
    "expected_row_version": "integer (bigint)?",
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`EvaluateAndScheduleFairSurveyInvitationOutput`):**
```json
{
  "EvaluateAndScheduleFairSurveyInvitationOutput": {
    "survey_invitation_id": "uuid?",
    "survey_dedup_key": "string",
    "invitation_status": "SCHEDULED_GRACE | DISPATCHED_TO_C19 | DELIVERED | RESPONDED | EXPIRED_SILENT | CANCELLED_TICKET_REOPENED | CANCELLED_CONTRACT_TERMINATED | QUARANTINED_OPEN_INCIDENT | QUARANTINED_COOLDOWN | BLOCKED_BY_COMPLIANCE | FAILED | DUPLICATE_DEDUP_NOOP",
    "funnel_disposition_reason": "string",
    "grace_delay_until": "datetime?",
    "cooldown_expires_at": "datetime?",
    "c19_outbound_intent_id": "uuid?",
    "c20_compliance_decision": "ALLOW | BLOCK | NOT_EVALUATED_YET",
    "silent_assigned_score": "null (luôn null — cấm gán điểm 0 cho EXPIRED_SILENT)",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleEvaluateAndScheduleFairSurveyInvitation": {
    "input": {
      "operation": "EVALUATE_MILESTONE_TRIGGER",
      "idempotency_key": "m12-survey-trigger-tck-888842",
      "request_hash": "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "program_id": "12000010-0000-4000-8000-000000000001",
      "cohort_source_kind": "SYSTEM_MILESTONE_RULE",
      "trigger_event_type": "M11_TICKET_CLOSED",
      "trigger_source_id": "88888888-8888-4888-8888-888888888842",
      "survey_dedup_key": "m11-csat:11111111-1111-4111-8111-111111111111:88888888-8888-4888-8888-888888888842:root",
      "contact_id": "01000002-0000-4000-8000-000000000001",
      "account_id": "01000001-0000-4000-8000-000000000001",
      "contract_id": "08000001-0000-4000-8000-000000000001",
      "channel": "EMAIL",
      "connection_id": "19000001-0000-4000-8000-000000000001",
      "sender_profile_id": "19000002-0000-4000-8000-000000000001",
      "endpoint_hashes_by_version": [
        {
          "hmac_key_version": "kv-2026-11-active",
          "hash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
        }
      ],
      "cancel_reason_code": null,
      "expected_row_version": null,
      "actor_principal_id": "14000009-0000-4000-8000-000000000012",
      "expected_permission_version": 18,
      "correlation_id": "c1200003-0000-4000-8000-000000000003"
    },
    "output": {
      "survey_invitation_id": "12000011-0000-4000-8000-000000000001",
      "survey_dedup_key": "m11-csat:11111111-1111-4111-8111-111111111111:88888888-8888-4888-8888-888888888842:root",
      "invitation_status": "SCHEDULED_GRACE",
      "funnel_disposition_reason": "ELIGIBLE_WAITING_GRACE_WINDOW",
      "grace_delay_until": "2026-11-22T14:00:00Z",
      "cooldown_expires_at": null,
      "c19_outbound_intent_id": null,
      "c20_compliance_decision": "NOT_EVALUATED_YET",
      "silent_assigned_score": null,
      "row_version": 1,
      "idempotent_replay": false
    }
  }
}
```

---

### 2.4. `C12-P04` — `ComputeStratifiedVocMetricsAndSyncSignals` (`Command/Query — Isolated Scales, n < 30 Guard, B2B Exec Detractor -> C17-P05 & Quality Gate -> C10-P03`)

- **Mục đích:** Tính toán hoặc truy vấn chỉ số VoC tách riêng từng thang đo (`CSAT_1_5`, `NPS_0_10`, `CES_1_7` — chặn cứng `422 MIXED_SCALE_AGGREGATION_FORBIDDEN` nếu yêu cầu gộp chung), loại bỏ `EXPIRED_SILENT` khỏi tử/mẫu điểm (chỉ tính vào `response_rate_pct` & `coverage_rate_pct`), tách tập mẫu KPI chính thức (`SYSTEM_MILESTONE_RULE`) khỏi phản hồi nhập tay (`NON_KPI_MANUAL_INTAKE` / `MANUAL_LOGGED`), gắn cờ `LOW_SAMPLE_WARNING` khi `responded_count < 30`, phân tầng vai trò B2B (`APPROVER_SPONSOR` bật `has_executive_detractor = true` độc lập dù `END_USER CSAT` cao `CX-U14`), đồng bộ `quality_evidence_status` sang `C10-P03` (`NO_SURVEY_RESPONSE -> PendingEvidence` `CEO-U16`), và đồng bộ `cx_sentiment_tier` (`UNKNOWN` khi thiếu/quá hạn `CX-U24`) + `deduped_root_incidents_count` (`RV19`) sang `C17-P05`. **Cơ chế phân kỳ `SL04` vs `SL07` (`GM4-03`, `DEC-20261123-WAVE4-GRILL-ME`):** tại **`SL04`**, hai chế độ `QUERY_ACCOUNT_OR_CONTRACT_SIGNALS` và `SYNC_TO_C10_AND_C17` hoạt động bằng **truy vấn trực tiếp (`live query`) trên `Feedback_Entries` & `Recovery_Cases`** (`snapshot_id = null`); chế độ `COMPUTE_AND_SNAPSHOT` ghi bảng `Voc_Metric_Snapshots` chỉ mở ở `SL07` (trả `422 CAPABILITY_DISABLED` khi `ENABLE_M12_AUTOMATED_SURVEY_SL07 = OFF`).

**Input Payload Schema (`ComputeStratifiedVocMetricsAndSyncSignalsInput`):**
```json
{
  "ComputeStratifiedVocMetricsAndSyncSignalsInput": {
    "mode": "COMPUTE_AND_SNAPSHOT | QUERY_ACCOUNT_OR_CONTRACT_SIGNALS | SYNC_TO_C10_AND_C17",
    "idempotency_key": "string(1..128)?",
    "request_hash": "char(64)?",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "scope_type": "TENANT_WORKSPACE | ACCOUNT | CONTRACT | CAMPAIGN | PROJECT",
    "scope_id": "uuid",
    "requested_scales": [
      "CSAT_1_5 | NPS_0_10 | CES_1_7"
    ],
    "allow_mixed_scale_composite": "boolean (bắt buộc false — true bị chặn 422 MIXED_SCALE_AGGREGATION_FORBIDDEN)",
    "cohort_filter": "OFFICIAL_KPI_SURVEYS_ONLY | MANUAL_LOGGED_ONLY | SEPARATED_BREAKDOWN",
    "period_start": "datetime",
    "period_end": "datetime",
    "commission_entry_id": "uuid?",
    "m17_budget_id": "uuid?",
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`ComputeStratifiedVocMetricsAndSyncSignalsOutput`):**
```json
{
  "ComputeStratifiedVocMetricsAndSyncSignalsOutput": {
    "snapshot_id": "uuid?",
    "funnel_counts": {
      "eligible_count": "integer",
      "quarantined_or_blocked_count": "integer",
      "sent_count": "integer",
      "delivered_count": "integer",
      "responded_count": "integer",
      "expired_silent_count": "integer",
      "response_rate_pct": "decimal_string",
      "coverage_rate_pct": "decimal_string"
    },
    "scale_metrics": [
      {
        "scale_type": "CSAT_1_5 | NPS_0_10 | CES_1_7",
        "cohort_source_kind": "SYSTEM_MILESTONE_RULE | NON_KPI_MANUAL_INTAKE",
        "scored_responses_count": "integer",
        "qualitative_only_count": "integer",
        "csat_top2box_pct": "decimal_string?",
        "nps_net_score": "decimal_string?",
        "ces_mean_score": "decimal_string?",
        "sample_sufficiency_status": "SUFFICIENT | LOW_SAMPLE_WARNING"
      }
    ],
    "b2b_role_stratification": {
      "exec_approver_responses_count": "integer",
      "exec_approver_nps": "decimal_string?",
      "has_executive_detractor": "boolean",
      "end_user_responses_count": "integer",
      "end_user_csat_pct": "decimal_string?"
    },
    "c10_quality_gate_signal": {
      "quality_evidence_status": "VERIFIED_SCORE | NO_SURVEY_RESPONSE | RECOVERY_OPEN_DISPUTED",
      "default_100pct_on_silence_forbidden": "boolean",
      "quality_evidence_ref_id": "uuid?"
    },
    "c17_cx_health_signal": {
      "cx_sentiment_tier": "POSITIVE | NEUTRAL | NEGATIVE | UNKNOWN",
      "cx_synced_at": "datetime?",
      "open_recovery_cases_count": "integer",
      "deduped_root_incidents_count": "integer",
      "incident_group_keys": [
        "string"
      ]
    },
    "idempotent_replay": "boolean"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleComputeStratifiedVocMetricsAndSyncSignals": {
    "input": {
      "mode": "SYNC_TO_C10_AND_C17",
      "idempotency_key": "m12-sync-signals-acc-01000001-20261122",
      "request_hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "scope_type": "ACCOUNT",
      "scope_id": "01000001-0000-4000-8000-000000000001",
      "requested_scales": [
        "CSAT_1_5",
        "NPS_0_10"
      ],
      "allow_mixed_scale_composite": false,
      "cohort_filter": "SEPARATED_BREAKDOWN",
      "period_start": "2026-11-01T00:00:00Z",
      "period_end": "2026-11-22T23:59:59Z",
      "commission_entry_id": "10101010-1010-4010-8010-101010100001",
      "m17_budget_id": "17000000-0000-4000-8000-000000000101",
      "actor_principal_id": "14000009-0000-4000-8000-000000000012",
      "expected_permission_version": 18,
      "correlation_id": "c1200004-0000-4000-8000-000000000004"
    },
    "output": {
      "snapshot_id": "12000020-0000-4000-8000-000000000001",
      "funnel_counts": {
        "eligible_count": 20,
        "quarantined_or_blocked_count": 2,
        "sent_count": 18,
        "delivered_count": 18,
        "responded_count": 6,
        "expired_silent_count": 12,
        "response_rate_pct": "33.33",
        "coverage_rate_pct": "30.00"
      },
      "scale_metrics": [
        {
          "scale_type": "CSAT_1_5",
          "cohort_source_kind": "SYSTEM_MILESTONE_RULE",
          "scored_responses_count": 5,
          "qualitative_only_count": 0,
          "csat_top2box_pct": "100.00",
          "nps_net_score": null,
          "ces_mean_score": null,
          "sample_sufficiency_status": "LOW_SAMPLE_WARNING"
        },
        {
          "scale_type": "NPS_0_10",
          "cohort_source_kind": "NON_KPI_MANUAL_INTAKE",
          "scored_responses_count": 1,
          "qualitative_only_count": 0,
          "csat_top2box_pct": null,
          "nps_net_score": "-100.00",
          "ces_mean_score": null,
          "sample_sufficiency_status": "LOW_SAMPLE_WARNING"
        }
      ],
      "b2b_role_stratification": {
        "exec_approver_responses_count": 1,
        "exec_approver_nps": "-100.00",
        "has_executive_detractor": true,
        "end_user_responses_count": 5,
        "end_user_csat_pct": "100.00"
      },
      "c10_quality_gate_signal": {
        "quality_evidence_status": "RECOVERY_OPEN_DISPUTED",
        "default_100pct_on_silence_forbidden": true,
        "quality_evidence_ref_id": "12000021-0000-4000-8000-000000000001"
      },
      "c17_cx_health_signal": {
        "cx_sentiment_tier": "NEGATIVE",
        "cx_synced_at": "2026-11-22T10:00:00Z",
        "open_recovery_cases_count": 1,
        "deduped_root_incidents_count": 1,
        "incident_group_keys": [
          "INC-REPORTING-2026-11"
        ]
      },
      "idempotent_replay": false
    }
  }
}
```

---

### 2.5. `C12-P05` — `TriageAndCoordinateRecoveryCase` (`Command RW — Inner Loop Triage, Root Incident Dedup, Callback Refusal DNC Sync, C16 Task Dispatch & Financial Remedy Gate`)

- **Mục đích:** Điều phối ca phục hồi trải nghiệm (`Inner Loop` `M12-F05/F06`, ánh xạ 1:1 khóa chính DB `Recovery_Promises_And_Remedies.promise_id <-> remedy_id`): mở hoặc gộp vào ca đang mở cùng `incident_group_key` (`RV19`), nhận ca với CAS `409 RECOVERY_CLAIM_CONFLICT`, ghi nhận liên hệ qua `C03-P03 (caller_module = 'M12_RECOVERY')` tuân thủ **quy tắc `2` mức từ chối `CX-U15` (`GM4-04`, `DEC-20261123-WAVE4-GRILL-ME`):** (1) khi `allow_callback = false` **nhưng** `preferred_contact_channel IN ('EMAIL', 'ZALO', 'PORTAL_ONLY')`, chỉ chặn kênh thoại `VOICE_CALL` (`422 CALLBACK_REFUSED_OUTBOUND_FORBIDDEN` trên thoại + đồng bộ `reason_code = 'REFUSED_CALLBACK'` trên thoại sang `M20.Endpoint_Suppressions`, không khóa nhầm Email hóa đơn/hợp đồng `OC17`) và **giữ `Recovery_Cases` mở** đi tiếp qua kênh văn bản khách chọn; (2) chỉ khi `allow_callback = false` **kèm** `preferred_contact_channel = 'NONE'` mới chuyển ngay sang `CLOSED_CALLBACK_REFUSED` + đồng bộ DNC `SURVEY_VOC / SERVICE_REPLY` sang `M20`. Giao Task qua `C16.CreateTaskByBusinessKey` (`source_module = 'M12'`, `typed_links` CHỈ gồm `FEEDBACK | RECOVERY_CASE | PROJECT | DELIVERABLE` — cấm gắn `CONTRACT` trần và cấm `CAPA_ACTION`, `assignee_user_id XOR queue_id`, `completion_criteria` NN, fallback `due_at` 2 tầng `C23-P04 +1440m` -> `now() + 24h UTC`, hỗ trợ `allow_sanitized_fallback?: boolean` & `sanitized_approval_ref?: uuid` theo `BR-W09`), và khóa cổng duyệt tài chính theo đúng choreography **`M23-F04 (RECOVERY_REMEDY_APPROVAL) -> M12.RecoveryRemedyProposalUpdated -> FINANCE_ACCOUNTING gọi C09-P05 (M09.ReserveAndConfirmPaymentRefund) -> M09.RefundReservedOrConfirmed`** trước khi mở khóa thỏa thuận đền bù tài chính với khách (`M12-AC02`, `CX-U16`, `DB04/FA06` nguyên đồng VND).

**Input Payload Schema (`TriageAndCoordinateRecoveryCaseInput`):**
```json
{
  "TriageAndCoordinateRecoveryCaseInput": {
    "operation": "OPEN_OR_LINK_BY_INCIDENT | TRIAGE_AND_ACCEPT_OWNER | RECORD_CONTACT_ATTEMPT | RECORD_CALLBACK_REFUSAL | DISPATCH_C16_RECOVERY_TASK | PROPOSE_OR_SUBMIT_REMEDY | LOCK_AGREED_REMEDY",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "recovery_case_id": "uuid?",
    "expected_row_version": "integer (bigint)?",
    "feedback_id": "uuid?",
    "m11_ticket_id": "uuid?",
    "incident_group_key": "string(1..120)?",
    "severity": "CRITICAL_EXEC_DETRACTOR | HIGH | MEDIUM | LOW?",
    "owner_id": "uuid?",
    "due_at": "datetime?",
    "preferred_contact_channel": "EMAIL | ZALO | PORTAL_ONLY | NONE?",
    "contact_attempt_payload?": {
      "channel": "ZALO | EMAIL | VOICE_CALL | FACEBOOK | TELEGRAM | VOICE_CALL_LOG | PORTAL_COMMENT",
      "m03_conversation_id": "uuid?",
      "m03_inbox_id": "uuid?",
      "attempt_outcome": "CONNECTED_SPOKE | NO_ANSWER | VOICEMAIL | BOUNCED_OR_FAILED | CUSTOMER_REFUSED_CALLBACK",
      "message_body_redacted": "string(1..5000)?",
      "next_callback_promised_at": "datetime?"
    },
    "c16_task_payload?": {
      "work_type": "PROJECT | CRM | INTERNAL",
      "m16_project_id": "uuid?",
      "m16_deliverable_id": "uuid?",
      "assignment_mode": "DIRECT_AUTO_ACCEPT | OFFER_ACCEPT | QUEUE_POOL",
      "assignee_user_id": "uuid?",
      "queue_id": "uuid?",
      "priority": "LOW | NORMAL | HIGH | URGENT",
      "priority_reason": "string(1..500)?",
      "title": "string(1..255)",
      "completion_criteria": "string(1..5000)",
      "allow_sanitized_fallback": "boolean?",
      "sanitized_approval_ref": "uuid?"
    },
    "remedy_payload?": {
      "remedy_id": "uuid?",
      "remedy_kind": "CALLBACK_PROMISE | SERVICE_FIX_REMEDY | COMMERCIAL_CREDIT_OR_REFUND",
      "remedy_summary": "string(1..2000)",
      "currency_code": "char(3)?",
      "proposed_remedy_amount": "decimal_string?",
      "m23_approval_request_id": "uuid?",
      "m23_approval_decision_id": "uuid?",
      "m09_refund_reservation_id": "uuid?",
      "publish_commitment_to_customer": "boolean",
      "promised_due_at": "datetime?"
    },
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`TriageAndCoordinateRecoveryCaseOutput`):**
```json
{
  "TriageAndCoordinateRecoveryCaseOutput": {
    "recovery_case_id": "uuid",
    "case_code": "string",
    "deduped_to_existing_case": "boolean",
    "case_status": "DETECTED | TRIAGED | OWNER_ACCEPTED | CONTACTED | REMEDY_AGREED | REOPENED | CLOSED_CALLBACK_REFUSED",
    "callback_refused": "boolean",
    "m20_dnc_suppression_synced": "boolean",
    "reach_attempt_count": "integer",
    "spawned_c16_task_id": "uuid?",
    "remedy_id": "uuid?",
    "remedy_status": "DRAFT | PENDING_FINANCE_APPROVAL | APPROVED_RESERVED | AGREED_WITH_CUSTOMER | COMPLETED | CANCELLED | MISSED?",
    "customer_commitment_unlocked": "boolean",
    "c03_dispatched_message_id": "uuid?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleTriageAndCoordinateRecoveryCase": {
    "input": {
      "operation": "PROPOSE_OR_SUBMIT_REMEDY",
      "idempotency_key": "m12-remedy-submit-rc-0034",
      "request_hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "recovery_case_id": "12000002-0000-4000-8000-000000000001",
      "expected_row_version": 2,
      "feedback_id": "12000001-0000-4000-8000-000000000001",
      "m11_ticket_id": "11000001-0000-4000-8000-000000000001",
      "incident_group_key": "INC-REPORTING-2026-11",
      "severity": "CRITICAL_EXEC_DETRACTOR",
      "owner_id": "14000001-0000-4000-8000-000000000012",
      "due_at": "2026-11-23T10:00:00Z",
      "preferred_contact_channel": null,
      "contact_attempt_payload": null,
      "c16_task_payload": null,
      "remedy_payload": {
        "remedy_id": null,
        "remedy_kind": "COMMERCIAL_CREDIT_OR_REFUND",
        "remedy_summary": "Hoan phi dich vu thang 11 do bao cao sai lech nghiem trong sau duyet Finance",
        "currency_code": "VND",
        "proposed_remedy_amount": "15000000",
        "m23_approval_request_id": "23000001-0000-4000-8000-000000000012",
        "m23_approval_decision_id": "23000002-0000-4000-8000-000000000012",
        "m09_refund_reservation_id": "09000005-0000-4000-8000-000000000012",
        "publish_commitment_to_customer": true,
        "promised_due_at": "2026-11-24T10:00:00Z"
      },
      "actor_principal_id": "14000001-0000-4000-8000-000000000012",
      "expected_permission_version": 18,
      "correlation_id": "c1200005-0000-4000-8000-000000000005"
    },
    "output": {
      "recovery_case_id": "12000002-0000-4000-8000-000000000001",
      "case_code": "RCV-2026-00034",
      "deduped_to_existing_case": false,
      "case_status": "REMEDY_AGREED",
      "callback_refused": false,
      "m20_dnc_suppression_synced": false,
      "reach_attempt_count": 1,
      "spawned_c16_task_id": null,
      "remedy_id": "12000003-0000-4000-8000-000000000002",
      "remedy_status": "AGREED_WITH_CUSTOMER",
      "customer_commitment_unlocked": true,
      "c03_dispatched_message_id": null,
      "row_version": 3,
      "idempotent_replay": false
    }
  }
}
```

---

### 2.6. `C12-P06` — `VerifyCloseOrReopenRecoveryCase` (`Command RW — RemedyDone != Verified, Honest Unreachable/Refused Outcomes & Reopen`)

- **Mục đích:** Hoàn tất bước sửa nội bộ (`REMEDY_DONE`), xác minh phản hồi hài lòng thực tế của khách (`VERIFIED -> CLOSED`, cấm `M16.TaskCompleted` tự đóng `VERIFIED` `INV-05`), đóng trung thực khi quá `>= 3` lần liên hệ bất thành (`CLOSED_UNREACHABLE` — từ chối nếu cố đánh dấu `VERIFIED` khi thiếu phản hồi khách `Master L969/973`), đóng khi khách từ chối mọi kênh liên hệ phục hồi (`CLOSED_CALLBACK_REFUSED` khi `allow_callback = false` & `preferred_contact_channel = 'NONE'` `CX-U15`), và xử lý mở lại `REOPEN_CASE` có `reopen_reason_code` mà **bảo toàn bất biến `100%` điểm gốc `Feedback_Entries.raw_score`** (`M12-AC01`).

**Input Payload Schema (`VerifyCloseOrReopenRecoveryCaseInput`):**
```json
{
  "VerifyCloseOrReopenRecoveryCaseInput": {
    "operation": "MARK_REMEDY_DONE | VERIFY_AND_CLOSE | CLOSE_UNREACHABLE | CLOSE_CALLBACK_REFUSED | REOPEN_CASE",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "recovery_case_id": "uuid",
    "expected_row_version": "integer (bigint)",
    "remedy_completion_evidence_summary": "string(1..2000)?",
    "remedy_evidence_asset_version_ids?": [
      "uuid"
    ],
    "closure_outcome": "VERIFIED_BY_CUSTOMER | CLOSED_UNREACHABLE | CLOSED_CALLBACK_REFUSED?",
    "customer_verification_basis": "PORTAL_CLIENT_SIGN_OFF | CALL_RECORDED_CONFIRMATION | EMAIL_OR_ZALO_CONFIRMATION?",
    "customer_verification_evidence_ref": "string(1..500)?",
    "reopen_reason_code": "REMEDY_INEFFECTIVE | NEW_COMPLAINT_SAME_ROOT | CUSTOMER_REJECTED_CLOSURE?",
    "reopen_notes": "string(1..2000)?",
    "actor_principal_id": "uuid",
    "actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | SYSTEM_SERVICE",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`VerifyCloseOrReopenRecoveryCaseOutput`):**
```json
{
  "VerifyCloseOrReopenRecoveryCaseOutput": {
    "recovery_case_id": "uuid",
    "status": "REMEDY_DONE | VERIFIED | CLOSED | CLOSED_UNREACHABLE | CLOSED_CALLBACK_REFUSED | REOPENED",
    "closure_outcome": "VERIFIED_BY_CUSTOMER | CLOSED_UNREACHABLE | CLOSED_CALLBACK_REFUSED?",
    "reopen_count": "integer",
    "original_feedback_score_preserved": "boolean",
    "c10_quality_evidence_updated": "boolean",
    "c17_health_signal_updated": "boolean",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleVerifyCloseOrReopenRecoveryCase": {
    "input": {
      "operation": "VERIFY_AND_CLOSE",
      "idempotency_key": "m12-verify-close-rc-0034",
      "request_hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "client_workspace_id": "22222222-2222-4222-8222-222222229999",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "recovery_case_id": "12000002-0000-4000-8000-000000000001",
      "expected_row_version": 4,
      "remedy_completion_evidence_summary": "Da bo sung bao cao doi soat chuyen doi va hoan phi thang 11 theo xac nhan Portal.",
      "remedy_evidence_asset_version_ids": [
        "23000009-0000-4000-8000-000000000012"
      ],
      "closure_outcome": "VERIFIED_BY_CUSTOMER",
      "customer_verification_basis": "PORTAL_CLIENT_SIGN_OFF",
      "customer_verification_evidence_ref": "portal-ack:12000002-0000-4000-8000-000000000001",
      "reopen_reason_code": null,
      "reopen_notes": null,
      "actor_principal_id": "14000001-0000-4000-8000-000000000091",
      "actor_type": "PORTAL_CLIENT",
      "expected_permission_version": 18,
      "correlation_id": "c1200006-0000-4000-8000-000000000006"
    },
    "output": {
      "recovery_case_id": "12000002-0000-4000-8000-000000000001",
      "status": "CLOSED",
      "closure_outcome": "VERIFIED_BY_CUSTOMER",
      "reopen_count": 0,
      "original_feedback_score_preserved": true,
      "c10_quality_evidence_updated": true,
      "c17_health_signal_updated": true,
      "row_version": 5,
      "idempotent_replay": false
    }
  }
}
```

---

### 2.7. `C12-P07` — `ManageCapaAndTransferVocOwnership` (`Command + Query — Outer Loop CAPA, M16 Client-Wait Fair Attribution, Recurrence Verification, C20-P02/M23-F04 -> C15-P06 Sanitized Publish & M14-F06 2-Phase Handover`)

- **Mục đích:** (1) Quản trị **`CAPA Outer Loop` (`M12-F08`):** gom các `Recovery_Cases` cùng nguyên nhân gốc liên tài khoản vào `Corrective_Actions_CAPA`, nạp bối cảnh chờ khách từ `M16.Client_Wait_Intervals` (`CEO-U19`) tránh đổ lỗi nhầm cho Delivery, giao Task sửa quy trình qua `C16.CreateTaskByBusinessKey` (`source_business_key = "m12:capa:" || capa_id || ":ep" || episode_no`, hỗ trợ `allow_sanitized_fallback?: boolean` & `sanitized_approval_ref?: uuid`; **đối với Task `CAPA` liên Account `work_type = 'INTERNAL'`, bắt buộc truyền `typed_links = []` hoặc chỉ gắn `PROJECT` nội bộ đơn lẻ, TUYỆT ĐỐI KHÔNG gắn mảng `RECOVERY_CASE` đa khách hàng vào `C16.typed_links`** chống lỗi `403 TASK_TARGET_CONTEXT_ACL_DENIED` `BR-W09` và chống rò chéo khách `CX-U17`, không gắn `CONTRACT` trần và không truyền `CAPA_ACTION` — `GM4-03`), hậu kiểm tái diễn sau `recurrence_verification_due_at` (`M12-AC03`), và xuất bản bài học ẩn danh sang `C15-P06 RecordDailyCampaignSpendAndOutcomeSignal (operation = 'CAPTURE_OR_PUBLISH_LEARNING_ITEM')` **chỉ sau khi vượt `C20-P02 EvaluateVendorAndAiTransfer (feature_code = 'LEARNING_SANITIZATION_DLP', vendor_code = 'INTERNAL_AGENCY_KNOWLEDGE_BASE', allow_placeholder_pseudonymization = false) == 'ALLOW'` (khóa gọn nhẹ ở mức Deterministic Regex + Từ điển tên/thương hiệu `M01.Accounts`, không dựng engine AI/NLP DLP riêng) + duyệt `CMO_LEAD / QA_REVIEWER` trên `M23-F04 (CAPA_LESSON_PUBLISH_APPROVAL)`** (tại `SL04` khi `ENABLE_M15_LEARNING_LIBRARY_P1 = OFF`, `CAPA` dừng sạch tại `EFFECTIVENESS_VERIFIED` và `PUBLISH_SANITIZED_LESSON_TO_M15` trả `422 CAPABILITY_DISABLED` chờ `SL06/07` — `GM4-06`, `CX-U17`, `INT22`); (2) Thực thi **Bàn giao nhân sự `2` pha `M14-F06` (`LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP`, `PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER`, `UC12`, `CEO-U15`):** ánh xạ **`RECOVERY_CASE_OWNER | CAPA_OWNER -> c14_bucket_category = 'TASK'`** và **`RECOVERY_PROMISE_OWNER -> c14_bucket_category = 'PROMISE'`** trên bộ `13` bucket của `C14 §2.6`, bảo toàn `original_created_by_id`, điểm gốc `Feedback_Entries` và lịch sử `Recovery_Case_Events`.

**Input Payload Schema (`ManageCapaAndTransferVocOwnershipInput`):**
```json
{
  "ManageCapaAndTransferVocOwnershipInput": {
    "mode": "CREATE_OR_UPDATE_CAPA | DISPATCH_CAPA_C16_TASK | VERIFY_CAPA_EFFECTIVENESS | PUBLISH_SANITIZED_LESSON_TO_M15 | LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP",
    "idempotency_key": "string(1..128)?",
    "request_hash": "char(64)?",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "capa_id": "uuid?",
    "expected_row_version": "integer (bigint)?",
    "capa_payload?": {
      "root_cause_theme_code": "string(1..80)",
      "attribution_cause_class": "INTERNAL_PROCESS_OR_QUALITY_GAP | CLIENT_APPROVAL_BOTTLENECK | MIXED_OR_EXTERNAL",
      "linked_recovery_case_ids?": [
        "uuid"
      ],
      "linked_m16_client_wait_interval_ids?": [
        "uuid"
      ],
      "capa_owner_principal_id": "uuid",
      "action_due_at": "datetime",
      "recurrence_verification_due_at": "datetime",
      "capa_episode_no": "integer?",
      "rca_internal_notes_redacted": "string(1..10000)",
      "title_sanitized": "string(1..255)?",
      "preventive_lesson_sanitized_draft": "string(1..10000)?",
      "industry_tag_code": "string(1..80)?",
      "channel_tag_code": "string(1..80)?",
      "target_m15_campaign_id": "uuid?",
      "m23_sanitization_approval_decision_id": "uuid?",
      "recurrence_observed_count": "integer?",
      "effectiveness_evidence_asset_version_ids?": [
        "uuid"
      ]
    },
    "c16_task_payload?": {
      "work_type": "PROJECT | CRM | INTERNAL",
      "m16_project_id": "uuid?",
      "m16_deliverable_id": "uuid?",
      "assignment_mode": "DIRECT_AUTO_ACCEPT | OFFER_ACCEPT | QUEUE_POOL",
      "assignee_user_id": "uuid?",
      "queue_id": "uuid?",
      "priority": "LOW | NORMAL | HIGH | URGENT",
      "priority_reason": "string(1..500)?",
      "title": "string(1..255)",
      "completion_criteria": "string(1..5000)",
      "allow_sanitized_fallback": "boolean?",
      "sanitized_approval_ref": "uuid?"
    },
    "handover_payload?": {
      "offboarding_case_id": "uuid",
      "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE",
      "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER",
      "source_subtype": "RECOVERY_CASE_OWNER | CAPA_OWNER | RECOVERY_PROMISE_OWNER",
      "from_principal_id": "uuid",
      "to_principal_id": "uuid?",
      "expected_row_version_map": [
        {
          "resource_type": "RECOVERY_CASE | CAPA_ACTION | RECOVERY_PROMISE_REMEDY",
          "resource_id": "uuid",
          "expected_row_version": "integer (bigint)"
        }
      ]
    },
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`ManageCapaAndTransferVocOwnershipOutput`):**
```json
{
  "ManageCapaAndTransferVocOwnershipOutput": {
    "capa_id": "uuid?",
    "capa_status": "DRAFT | IN_EXECUTION | MONITORING_RECURRENCE | EFFECTIVENESS_VERIFIED | PUBLISHED_TO_M15 | CLOSED_CANCELLED?",
    "spawned_c16_task_id": "uuid?",
    "c16_source_business_key": "string?",
    "dlp_scan_verdict": "CLEAN_ALLOWED | BLOCKED_PII_OR_CLIENT_SECRET | NOT_RUN_YET?",
    "published_m15_learning_item_id": "uuid?",
    "c14_bucket_category": "TASK | PROMISE?",
    "source_subtype": "RECOVERY_CASE_OWNER | CAPA_OWNER | RECOVERY_PROMISE_OWNER?",
    "open_items_count": "integer?",
    "transferred_count": "integer?",
    "open_items": [
      {
        "resource_type": "RECOVERY_CASE | CAPA_ACTION | RECOVERY_PROMISE_REMEDY",
        "resource_id": "uuid",
        "status": "string",
        "current_owner_id": "uuid",
        "original_created_by_id": "uuid",
        "row_version": "integer (bigint)"
      }
    ],
    "row_version": "integer (bigint)?",
    "idempotent_replay": "boolean"
  }
}
```

**Payload Example (JSON hợp lệ):**
```json
{
  "ExampleManageCapaPublishLesson": {
    "input": {
      "mode": "PUBLISH_SANITIZED_LESSON_TO_M15",
      "idempotency_key": "m12-capa-publish-0001",
      "request_hash": "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "capa_id": "12000030-0000-4000-8000-000000000001",
      "expected_row_version": 3,
      "capa_payload": {
        "root_cause_theme_code": "MISSING_UTM_AND_REPORT_RECONCILE_QA",
        "attribution_cause_class": "INTERNAL_PROCESS_OR_QUALITY_GAP",
        "linked_recovery_case_ids": [
          "12000002-0000-4000-8000-000000000001"
        ],
        "linked_m16_client_wait_interval_ids": [
          "16000077-0000-4000-8000-000000000001"
        ],
        "capa_owner_principal_id": "14000001-0000-4000-8000-000000000025",
        "action_due_at": "2026-11-30T10:00:00Z",
        "recurrence_verification_due_at": "2026-12-30T10:00:00Z",
        "capa_episode_no": 1,
        "rca_internal_notes_redacted": "Da doi chieu Client_Wait_Intervals va chot quy trinh QA checklist truoc ngay chot bao cao.",
        "title_sanitized": "Checklist doi soat chuyen doi B2B Paid Search truoc gio gui bao cao",
        "preventive_lesson_sanitized_draft": "Kiem tra cheo so lieu chuyen doi giua CRM va nen tang quang cao truoc 24h khi gui bao cao tuan cho khach B2B.",
        "industry_tag_code": "B2B_SAAS",
        "channel_tag_code": "PAID_SEARCH",
        "target_m15_campaign_id": "15000001-0000-4000-8000-000000000001",
        "m23_sanitization_approval_decision_id": "23000008-0000-4000-8000-000000000001",
        "recurrence_observed_count": 0,
        "effectiveness_evidence_asset_version_ids": [
          "23000010-0000-4000-8000-000000000001"
        ]
      },
      "c16_task_payload": null,
      "handover_payload": null,
      "actor_principal_id": "14000001-0000-4000-8000-000000000025",
      "expected_permission_version": 18,
      "correlation_id": "c1200007-0000-4000-8000-000000000007"
    },
    "output": {
      "capa_id": "12000030-0000-4000-8000-000000000001",
      "capa_status": "PUBLISHED_TO_M15",
      "spawned_c16_task_id": "16000088-0000-4000-8000-000000000001",
      "c16_source_business_key": "m12:capa:12000030-0000-4000-8000-000000000001:ep1",
      "dlp_scan_verdict": "CLEAN_ALLOWED",
      "published_m15_learning_item_id": "15000099-0000-4000-8000-000000000001",
      "c14_bucket_category": null,
      "source_subtype": null,
      "open_items_count": 0,
      "transferred_count": 0,
      "open_items": [],
      "row_version": 4,
      "idempotent_replay": false
    }
  },
  "ExampleTransferVocOwnershipM14F06": {
    "input": {
      "mode": "TRANSFER_OWNERSHIP",
      "idempotency_key": "m12-handover-offb-20261122",
      "request_hash": "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "capa_id": null,
      "expected_row_version": null,
      "capa_payload": null,
      "handover_payload": {
        "offboarding_case_id": "14000050-0000-4000-8000-000000000001",
        "case_type": "OFFBOARD",
        "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
        "source_subtype": "RECOVERY_PROMISE_OWNER",
        "from_principal_id": "14000001-0000-4000-8000-000000000012",
        "to_principal_id": "14000001-0000-4000-8000-000000000033",
        "expected_row_version_map": [
          {
            "resource_type": "RECOVERY_PROMISE_REMEDY",
            "resource_id": "12000003-0000-4000-8000-000000000001",
            "expected_row_version": 2
          }
        ]
      },
      "actor_principal_id": "14000001-0000-4000-8000-000000000001",
      "expected_permission_version": 18,
      "correlation_id": "c1200007-0000-4000-8000-000000000077"
    },
    "output": {
      "capa_id": null,
      "capa_status": null,
      "spawned_c16_task_id": null,
      "c16_source_business_key": null,
      "dlp_scan_verdict": null,
      "published_m15_learning_item_id": null,
      "c14_bucket_category": "PROMISE",
      "source_subtype": "RECOVERY_PROMISE_OWNER",
      "open_items_count": 1,
      "transferred_count": 1,
      "open_items": [
        {
          "resource_type": "RECOVERY_PROMISE_REMEDY",
          "resource_id": "12000003-0000-4000-8000-000000000001",
          "status": "AGREED_WITH_CUSTOMER",
          "current_owner_id": "14000001-0000-4000-8000-000000000033",
          "original_created_by_id": "14000001-0000-4000-8000-000000000012",
          "row_version": 3
        }
      ],
      "row_version": null,
      "idempotent_replay": false
    }
  }
}
```

---

## 3. Sự kiện Miền Phát hành & Tiêu thụ (Published & Subscribed Domain Events — `M23-F12` `Lane 2`)

### 3.1. Chuẩn Phong bì Sự kiện Nội bộ (`Event Envelope — ADR-005`)

Mọi sự kiện phát hành từ `M12` ghi vào `M23.Internal_Outbox_Events` (`lane = 'LANE_2_STANDARD_INTERACTIVE'`) trong cùng giao dịch PostgreSQL với bản ghi gốc:

```json
{
  "event_id": "12000099-0000-4000-8000-000000000001",
  "event_type": "M12.RecoveryCaseVerifiedOrClosed",
  "schema_version": "1.0.0",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "occurred_at": "2026-11-22T17:10:00Z",
  "correlation_id": "c1200006-0000-4000-8000-000000000006",
  "causation_id": "12000002-0000-4000-8000-000000000001",
  "producer_module": "M12",
  "aggregate_type": "RECOVERY_CASE",
  "aggregate_id": "12000002-0000-4000-8000-000000000001",
  "aggregate_version": 5,
  "payload": {
    "recovery_case_id": "12000002-0000-4000-8000-000000000001",
    "case_code": "RCV-2026-00034",
    "previous_status": "REMEDY_DONE",
    "new_status": "CLOSED",
    "closure_outcome": "VERIFIED_BY_CUSTOMER",
    "original_feedback_score_preserved": true,
    "cx_sentiment_tier": "NEUTRAL"
  }
}
```

### 3.2. Danh mục 9 Sự kiện Phát hành (`Published Events`)

| Event Name | Khi phát sinh (`Trigger`) | Payload Trọng yếu (`Key Fields`) | Consumers Bắt buộc |
| :--- | :--- | :--- | :--- |
| `M12.FeedbackRecorded` | Tiếp nhận phản hồi mới qua `C12-P02` (nhập tay `SL04 P0`, Portal, `M03` hoặc khảo sát `SL07 P1`, trừ `HISTORICAL_IMPORT` `OC09`) | `feedback_id`, `feedback_code`, `intake_origin`, `cohort_source_kind`, `feedback_stage`, `prior_feedback_id`, `scale_type`, `raw_score`, `requester_verification_state`, `business_model`, `account_id`, `contact_id`, `contact_role_snapshot`, `contract_id`, `m11_ticket_id`, `m16_project_id`, `m16_deliverable_id`, `m15_campaign_id`, `allow_callback`, `content_sha256`, `cutover_origin_mode` | `M01`, **`M05` (`C05` — xét đề cử Promoter/Advocate khi `ENABLE_M05_ADVOCATE_REVIEWS_P2 = ON`)**, **`M06` (`C06` — 2-Way Synced Wave 5 — ngữ cảnh tóm tắt phản hồi sạch `Zero-Disclosure/BOPLA` qua `C20-P02`)**, `M11`, `M17`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M12.SurveyInvitationLifecycleUpdated` | Chuyển trạng thái thư mời khảo sát `Survey_Invitations` (`SCHEDULED_GRACE`, `DISPATCHED_TO_C19`, `DELIVERED`, `RESPONDED`, `EXPIRED_SILENT`, `CANCELLED_TICKET_REOPENED`, `CANCELLED_CONTRACT_TERMINATED`, `QUARANTINED_OPEN_INCIDENT`, `QUARANTINED_COOLDOWN`, `BLOCKED_BY_COMPLIANCE`, `FAILED`) qua `C12-P03` / `M19` | `survey_invitation_id`, `program_id`, `survey_dedup_key`, `cohort_source_kind`, `trigger_event_type`, `trigger_source_id`, `previous_status`, `new_status`, `funnel_disposition_reason`, `contact_id`, `account_id`, `contract_id`, `c19_outbound_intent_id` | `M11`, **`M18` (`C18` — 2-Way Synced Wave 5)**, **`M04` (`C04` — phối hợp cooldown khảo sát)**, `M24` (`M24-F05`, `M24-F06`) |
| `M12.VocMetricSnapshotComputed` | Chốt hoặc cập nhật `Voc_Metric_Snapshots` phân tầng theo thang đo & vai trò B2B (`CSAT_1_5`, `NPS_0_10`, `CES_1_7`, `has_executive_detractor`, `sample_sufficiency_status`) qua `C12-P04` | `snapshot_id`, `scope_type`, `scope_id`, `scale_type`, `cohort_source_kind`, `eligible_count`, `quarantined_or_blocked_count`, `sent_count`, `delivered_count`, `responded_count`, `expired_silent_count`, `response_rate_pct`, `coverage_rate_pct`, `csat_top2box_pct`, `nps_net_score`, `ces_mean_score`, `sample_sufficiency_status`, `has_executive_detractor`, `cx_sentiment_tier`, `cx_synced_at`, `incident_group_keys[]` | `M08`, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F06`) |
| `M12.QualityGateEvidenceEvaluated` | Đánh giá hoặc cập nhật bằng chứng chất lượng cho `QUALITY_BONUS_COMPONENT` / `HOLDBACK` (`VERIFIED_SCORE \| NO_SURVEY_RESPONSE \| RECOVERY_OPEN_DISPUTED`) qua `C12-P04` hoặc `C12-P06` | `quality_evidence_ref_id`, `contract_id`, `order_id`, `m16_deliverable_id`, `commission_entry_id`, `quality_evidence_status`, `scale_type`, `raw_score`, `feedback_id`, `recovery_case_id`, `default_100pct_on_silence_forbidden` *(luôn `true`)* | `M08`, `M10` (`C10-P03`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F06`) |
| `M12.RecoveryCaseCreatedOrTriaged` | Mở mới, gộp trùng theo `incident_group_key`, nhận bàn giao owner hoặc giao Task đồng bộ `C16.CreateTaskByBusinessKey` trên `Recovery_Cases` qua `C12-P02` / `C12-P05` | `recovery_case_id`, `case_code`, `feedback_id`, `m11_ticket_id`, `incident_group_key`, `deduped_to_existing_case`, `status`, `severity`, `account_id`, `contact_id`, `contract_id`, `owner_id`, `spawned_c16_task_id`, `due_at`, `cutover_origin_mode` | `M01`, `M03`, **`M04` (`C04` — loại trừ khách đang khiếu nại chưa giải quyết khỏi Win-back/Upsell `Master L608, L618`)**, **`M05` (`C05` — cách ly khỏi mời Advocate/Testimonial `CX-U14`)**, `M08`, `M11`, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M12.RecoveryCallbackRefusalRecorded` | Khách hàng chọn `allow_callback = false` (từ chối gọi điện giữ kênh văn bản `EMAIL \| ZALO \| PORTAL_ONLY`, hoặc `preferred_contact_channel = 'NONE'` từ chối mọi kênh liên hệ phục hồi — `CX-U15`, `M12-AC02`, `GM4-04`) | `recovery_case_id`, `feedback_id`, `contact_id`, `account_id`, `preferred_contact_channel` *(`EMAIL \| ZALO \| PORTAL_ONLY \| NONE`)*, `channel` *(`VOICE_CALL` khi giữ kênh văn bản; đa kênh phục hồi khi `NONE`)*, `purpose_scope[]` *(`['VOICE_CALLBACK']` hoặc `['SURVEY_VOC', 'SERVICE_REPLY']` — không khóa Email hóa đơn/hợp đồng `OC17`)*, `endpoint_hashes_by_version[]`, `suppression_reason_code` *(`REFUSED_CALLBACK` / `OUTBOUND_SUPPRESSED_REFUSED_CALLBACK`)*, `recorded_at`, `case_status` *(`TRIAGED \| OWNER_ACCEPTED \| CONTACTED` khi giữ mở kênh văn bản, hoặc `CLOSED_CALLBACK_REFUSED` khi `NONE`)* | `M03`, `M20` (`M20-F03` ghi `M20.Endpoint_Suppressions` với `reason_code = 'REFUSED_CALLBACK'`), **`M04` (`C04` — tuân thủ 2 mức từ chối `CX-U15` `GM4-04`)**, **`M05` (`C05` — tuân thủ 2 mức từ chối & rút lời mời Advocate chờ qua `C19-P07`)**, `M24` (`M24-F05`, `M24-F06`) |
| `M12.RecoveryRemedyProposalUpdated` | Tạo, trình duyệt tài chính (`M23-F04 RECOVERY_REMEDY_APPROVAL`), thông báo `FINANCE_ACCOUNTING` gọi `C09-P05`, đồng bộ giữ chỗ hoàn tiền (`M09.RefundReservedOrConfirmed`) hoặc khóa thỏa thuận `Recovery_Promises_And_Remedies` (`promise_id <-> remedy_id`, `C12-P05`) | `remedy_id`, `recovery_case_id`, `remedy_kind`, `contract_id`, `currency_code`, `proposed_remedy_amount`, `status`, `m23_approval_request_id`, `m23_approval_decision_id`, `m09_refund_reservation_id`, `customer_commitment_unlocked`, `promised_due_at`, `promise_owner_id` | `M08`, `M09` (`C09-P05`), `M11`, `M17`, `M23`, `M24` (`M24-F05`, `M24-F06`) |
| `M12.RecoveryCaseVerifiedOrClosed` | Ca phục hồi đạt `REMEDY_DONE`, được khách xác nhận `VERIFIED -> CLOSED`, đóng trung thực `CLOSED_UNREACHABLE`, đóng `CLOSED_CALLBACK_REFUSED`, hoặc `REOPENED` (`C12-P06`) | `recovery_case_id`, `case_code`, `previous_status`, `new_status`, `closure_outcome`, `customer_verification_basis`, `reach_attempt_count`, `reopen_count`, `reopen_reason_code`, `original_feedback_score_preserved` *(luôn `true`)*, `account_id`, `contract_id`, `incident_group_key`, `cx_sentiment_tier` | `M01`, `M03`, **`M04` (`C04` — gỡ cờ ca phục hồi mở khi đóng, bật lại kiểm dịch nếu `REOPENED`)**, **`M05` (`C05` — gỡ cờ cách ly Advocate khi đóng, bật lại nếu `REOPENED`)**, `M08`, `M11`, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M12.CapaActionUpdatedOrLessonPublished` | Tạo/cập nhật `Corrective_Actions_CAPA`, giao việc đồng bộ `C16.CreateTaskByBusinessKey` (`m12:capa:...`), hậu kiểm `EFFECTIVENESS_VERIFIED`, hoặc xuất bản bài học sạch DLP sang `C15-P06` (`PUBLISHED_TO_M15`) (`C12-P07`) | `capa_id`, `capa_code`, `status`, `root_cause_theme_code`, `attribution_cause_class`, `linked_recovery_case_ids[]`, `linked_m16_client_wait_interval_ids[]`, `capa_owner_principal_id`, `spawned_c16_task_id`, `recurrence_verification_due_at`, `dlp_scan_verdict`, `m23_approval_decision_id`, `published_m15_learning_item_id`, `content_sha256` | `M15` (`C15-P06`), **`M18` (`C18` — 2-Way Synced Wave 5)**, **`M06` (`C06` — 2-Way Synced Wave 5 — chỉ đọc bài học sạch DLP sau khi xuất bản sang `M15`)**, `M20`, `M23`, `M24` (`M24-F05`, `M24-F06`) |

### 3.3. Sự kiện Tiêu thụ (`Subscribed Events`)

| Sự kiện Nguồn (`Producer.Event`) | Hành vi Xử lý Idempotent tại `M12` |
| :--- | :--- |
| `M01.IdentityLinked`, `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` | Cập nhật tham chiếu `contact_id` / `account_id` trên `Feedback_Entries`, `Recovery_Cases` đang mở và `Survey_Invitations` chưa gửi; khi `M01.IdentityLinked` xác minh danh tính người báo, gỡ nhãn `UNVERIFIED_PROVISIONAL` sang `VERIFIED` theo `C01-P04`; khi `M01.ContactMerged` / `M01.ContactUnmerged`, **tuyệt đối bảo toàn cờ `callback_refused` & suppression đã ghi (`CX-U20`)** và giữ nguyên bất biến `contact_role_snapshot` lịch sử; khi `M01.AccountRoleChanged`, cập nhật tra cứu vai trò hiện hành (`APPROVER_SPONSOR` vs `END_USER` `INT21`) cho phản hồi mới kế tiếp. |
| `M03.MessageReceived`, `M03.ResponseTargetCompleted`, `M03.MessageDeliveryOrReadRecorded` | Ghi nhận phản hồi trực tiếp hoặc xác nhận liên hệ phục hồi qua hội thoại `M03` gắn `Recovery_Cases`; cập nhật trạng thái giao/đọc tin phục hồi gửi qua `C03-P03 (M12_RECOVERY)` mà không tự chuyển ca phục hồi sang `VERIFIED` nếu thiếu xác nhận hài lòng thực tế của khách. |
| `M08.ContractActivated`, `M08.DeliveryHandoffUpdated`, `M08.NoticeDeadlineApproaching`, `M08.ContractCancelledOrTerminated` | Đồng bộ ngữ cảnh `contract_id` / `m08_success_plan_id` cho đánh giá Onboarding & chuẩn bị rà soát trước kỳ gia hạn (`UC10`, kiểm tra `has_executive_detractor` qua `C12-P04`); khi nhận `M08.ContractCancelledOrTerminated`, tự động hủy các `Survey_Invitations` định kỳ tương lai còn ở `SCHEDULED_GRACE` sang `CANCELLED_CONTRACT_TERMINATED` (`CX-U19`) trong khi vẫn giữ nguyên ca phục hồi/bằng chứng đang mở nếu còn tranh chấp. |
| `M09.RefundReservedOrConfirmed` | Sau khi `M23-F04` phê duyệt và `M12` phát `M12.RecoveryRemedyProposalUpdated`, `FINANCE_ACCOUNTING` / `FINANCE_APPROVER` gọi `C09-P05` (`M09.ReserveAndConfirmPaymentRefund`) phát ngược `M09.RefundReservedOrConfirmed`: `M12` đồng bộ trạng thái giữ chỗ (`RESERVED` $\rightarrow$ `APPROVED_RESERVED`, mở khóa `customer_commitment_unlocked = true` theo DB `CHECK` `M12-AC02`, `CX-U16`) và xác nhận chi hoàn tiền (`CONFIRMED` $\rightarrow$ `COMPLETED`, hoặc `RELEASED_REJECTED` $\rightarrow$ `DRAFT/CANCELLED`) sang `Recovery_Promises_And_Remedies` (`promise_id <-> remedy_id`), vẫn yêu cầu xác minh hài lòng của khách ở `C12-P06` trước `VERIFIED`. |
| `M11.TicketResolvedOrReopened`, `M11.TicketClosed`, `M11.MajorIncidentOrEscalationUpdated`, `M11.TicketEscalatedToRecovery` | Khi `M11.TicketClosed` mang `survey_eligible = true` + `survey_dedup_key` (ở `SL07`), đánh giá Bộ lọc `5` tầng `C12-P03` tạo `Survey_Invitations (SCHEDULED_GRACE)`; nếu nhận `M11.TicketResolvedOrReopened (new_status = 'REOPENED')` trước khi hết `grace_delay_until`, hủy nguyên tử sang `CANCELLED_TICKET_REOPENED` (`CX-U13`, `M12-AC01`); khi nhận `M11.MajorIncidentOrEscalationUpdated`, kiểm dịch `QUARANTINED_OPEN_INCIDENT` đối với tài khoản đang có `S1` mở; khi nhận `M11.TicketEscalatedToRecovery`, mở hoặc gộp vào `Recovery_Cases` theo `incident_group_key` (`RV19`). |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | Thực thi chống rollback quyền (`ADR-003`, `client_version > db_version -> 401`, stale `GUARDED_EXECUTION -> 409`); khi nhân sự nghỉ việc/chuyển chi nhánh (`UC12`), thực hiện bàn giao `2` pha qua `C12-P07` (`RECOVERY_CASE_OWNER \| CAPA_OWNER -> TASK`, `RECOVERY_PROMISE_OWNER -> PROMISE`), bảo toàn `100%` `original_created_by_id`, điểm gốc `Feedback_Entries` và lịch sử `Recovery_Case_Events` (`CEO-U15`). |
| `M15.CampaignLifecycleTransitioned`, `M15.LearningItemSanitizedAndPublished` | Ghi nhận cột mốc chiến dịch `COMPLETED` cho chương trình khảo sát sau chiến dịch (`SL07`) và cập nhật trạng thái xuất bản `PUBLISHED_TO_M15` + `published_m15_learning_item_id` trên `Corrective_Actions_CAPA` khi `M15-F07` hoàn tất lưu `M15.Learning_Items` sạch DLP (`INT22`). |
| `M16.DeliverablePublishedForReview`, `M16.DeliverableAccepted`, `M16.TaskCompleted`, `M16.DeliverableReworkRequested` *(C16 §3.2 Pending Step 20b Back-Sync)*, `M16.ClientWaitIntervalRecorded` *(C16 §3.2 Pending Step 20b Back-Sync)* | Khi `M16.DeliverableAccepted` (ở `SL07`), đánh giá kích hoạt khảo sát cột mốc nghiệm thu theo `survey_dedup_key` (hoãn nếu có rework/sự cố mở `M16.DeliverableReworkRequested`); nạp `M16.ClientWaitIntervalRecorded` làm bối cảnh phân tích công bằng `CAPA` (`CEO-U19`, không đổ lỗi oan Delivery khi chờ khách); khi nhận `M16.TaskCompleted` (`does_not_confirm_contact_reach = true`), chỉ cập nhật tiến độ thực thi nội bộ hoặc gợi ý `REMEDY_DONE` và **tuyệt đối không tự đóng `Recovery_Cases` sang `VERIFIED/CLOSED` (`INV-05`)**. *(Lưu ý khóa Bước `20b`: `M16.DeliverablePublishedForReview`, `M16.DeliverableAccepted` & `M16.TaskCompleted` đã có `M12` tại `C16 §3.2`; `2` tham chiếu back-link tiêu thụ ở `C16 §3.2` cho `M16.DeliverableReworkRequested` & `M16.ClientWaitIntervalRecorded` được xếp vào CR Bước `20b` Đầu Wave 6 để giữ `0` chạm `SL01/M16/C16` theo `GM-06/GM3-06`.)* |
| `M17.CampaignProjectHealthUpdated` | Đối chiếu ngược trạng thái tổng thể `overall_health_status` và `incident_group_key` để ưu tiên độ khẩn của hàng đợi `Recovery_Cases` khi `RELATIONSHIP_CX` và `DELIVERY_PROGRESS` cùng suy giảm. |
| `M19.OutboundDispatchResulted`, `M19.MessageReceiptUpdated` | Cập nhật trạng thái phát thư mời khảo sát `Survey_Invitations` (`DISPATCHED_TO_C19 -> DELIVERED / BLOCKED_BY_COMPLIANCE / FAILED`) ở `SL07` và ghi nhận biên nhận `BOUNCED_HARD` / `COMPLAINED` để giữ phễu đối soát `4` bậc chính xác. |
| `M20.EndpointSuppressed`, `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `M20.DataIncidentEscalated` | (1) `M20.EndpointSuppressed`: hủy ngay `Survey_Invitations` chưa phát khớp `(channel, endpoint_lookup_hash, hmac_key_version)` sang `BLOCKED_BY_COMPLIANCE` và khóa outbound kênh bị cấm trên `Recovery_Cases` (`CX-U15`). (2) `M20.SubjectErasureExecuted` (`INV-27`, `Lane 3`): hủy `Survey_Invitations` chưa phát sang `BLOCKED_BY_COMPLIANCE`, truy tìm đa nguồn trên `Feedback_Entries`, `Recovery_Cases`, `Corrective_Actions_CAPA`; nếu `cardinality(active_legal_hold_ids) > 0` thì ghi `deletion_ledger_id` vào `pending_erasure_ledger_ids[]`; nếu `= 0`, worker `privacy_erasure_system_role` lấy khóa dòng **`SELECT ... FOR UPDATE`** với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (nghiêm cấm dùng `privacy_redacted_at IS NULL` làm khóa một lần), scrub PII trên `verbatim_comment_redacted`, `case_summary_redacted`, `closure_notes_redacted`, `rca_internal_notes_redacted`, gỡ liên kết định danh trực tiếp theo quy định ẩn danh, nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at`, **giữ nguyên `content_sha256` gốc cùng `raw_score` / `scale_type` vô danh**, và tính lại `redacted_content_sha256` (tuyệt đối không chạm `Recovery_Case_Events` & `Voc_Metric_Snapshots` `Nhóm C`). (3) `M20.LegalHoldChanged`: cập nhật `active_legal_hold_ids uuid[]` trên các bảng `Nhóm A` của `M12` và quét xóa bù `pending_erasure_ledger_ids[]` khi mảng hold về rỗng. (4) `M20.DataIncidentEscalated`: cách ly khóa ghi/xuất bản `CAPA` liên quan sự cố bảo mật mức `S1/S2`. |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | Đồng bộ quyết định `M23-F04` (`RECOVERY_REMEDY_APPROVAL`, `CAPA_LESSON_PUBLISH_APPROVAL`) kiểm CAS `row_version` (`INV-22`); mở khóa tệp bằng chứng phục hồi/CAPA khi `scan_status = 'CLEAN'` và cách ly khi `INFECTED` (`INV-11`); đóng/mở an toàn `ENABLE_M12_AUTOMATED_SURVEY_SL07` (`RV20`). |
| `M04.FrequencyArbitrationRecorded` | Đồng bộ read-only quyết định trọng tài tần suất `4` bậc (`TIER_3_VOC_SURVEY_RETENTION` vs `TIER_4_MARKETING_NURTURE_UPSELL`, `M04-AC03`, `[OPEN-GAP: GAP-M12-01]`) giữa thư mời khảo sát VoC (`Survey_Invitations` tại `SL07`) và các hành trình chăm sóc tự động `M04` (`C04`) để phối hợp `cooldown` chống bão tin nhắn lên cùng một người nhận (`CR-20261123-M04-JOURNEY-ALIGNMENT`). |

---

## 4. Ma trận Kiểm thử Hợp đồng (`Contract Test Matrix` — `C12-T01..C12-T14`)

> **Trạng thái kiểm chứng hiện tại (`Documentation-Only`):** Toàn bộ ca kiểm thử hợp đồng dưới đây đều ở trạng thái **`Not Run`**.

| Mã Test | Cổng / Sự kiện | Kịch bản Kiểm thử & Kỳ vọng Hợp đồng (`Expected Semantics`) | Kết quả Kỳ vọng (`HTTP / Event`) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `C12-T01` | `C12-P01` & `C12-P02` (`Zero-Disclosure, B2C & BOPLA`) | (a) Người báo `UNVERIFIED_PROVISIONAL` (`CX-U12`) gửi phản hồi qua `C12-P02` và truy vấn `C12-P01` $\rightarrow$ chỉ nhận `UNVERIFIED_PROVISIONAL_RECEIPT_ONLY`, che `100%` Account/hợp đồng/PII; (b) Khách lẻ `B2C` (`account_id = null, contact_id NN` `U05`) nộp phản hồi thành công; (c) `PORTAL_CLIENT` chỉ xem được `Feedback_Entries`/`Recovery_Cases` của đúng Account mình (`404 RESOURCE_NOT_FOUND_OR_DENIED` chéo Account `CX-U01`/`U17`), cắt `100%` ghi chú nội bộ và `CAPA` (`CEO-U17`). | `200 OK` / `404` | `Not Run` |
| `C12-T02` | `C12-P02` (`Immutable Original Score & Follow-up — M12-AC01`) | Khách đã nộp `CSAT = 2/5`; sau phục hồi CX, khách đánh giá lại $\rightarrow$ hệ thống tạo bản ghi mới `feedback_stage = 'POST_RECOVERY_FOLLOWUP'` liên kết `prior_feedback_id`, giữ nguyên `100%` `raw_score = 2` và `content_sha256` gốc (`M12-AC01`). | `200 OK` + `M12.FeedbackRecorded` | `Not Run` |
| `C12-T03` | `C12-P03` (`SL07 Flag, Anti-Cherry-Picking, Grace Reopen & DR Fence — CX-U13, GM4-04`) | (a) Ở `SL04` (`ENABLE_M12_AUTOMATED_SURVEY_SL07 = OFF`) gọi `C12-P03` trả `422 CAPABILITY_DISABLED` (`RV20`); (b) Ở `SL07`, truyền `cohort_source_kind = 'MANUAL_AGENT_PICKED'` bị chặn `403 MANUAL_COHORT_CHERRY_PICKING_FORBIDDEN`; (c) Khi DR Restore, sweeper tạm dừng dưới `MAINTENANCE_COMPLIANCE_LOCK` giữ nguyên các dòng hợp lệ ở `SCHEDULED_GRACE`, sau `M20.VerifyPostRestoreComplianceGate` chỉ chuyển các dòng dính suppression/reopen sang `BLOCKED_BY_COMPLIANCE` / `CANCELLED_TICKET_REOPENED`; replay `TicketClosed` trả API `DUPLICATE_DEDUP_NOOP` (không lưu vào enum DB, `CX-U13`, `M12-AC01`). | `422` / `403` / `200 OK` | `Not Run` |
| `C12-T04` | `C12-P03` (`Quarantine S1, Cooldown & C20-P01 SURVEY_VOC`) | (a) Contact có Ticket `S1`/`Recovery_Case` mở $\rightarrow$ `QUARANTINED_OPEN_INCIDENT`; (b) Chạm `cooldown_days` $\rightarrow$ `QUARANTINED_COOLDOWN`; (c) `C20-P01 (SURVEY_VOC)` trả `BLOCK` $\rightarrow$ `BLOCKED_BY_COMPLIANCE` (không gọi `C19.EnqueueOutboundIntent`) và ghi đầy đủ lý do vào phễu. | `200 OK` + `M12.SurveyInvitationLifecycleUpdated` | `Not Run` |
| `C12-T05` | `C12-P04` (`Live SL04 Query, Isolated Scales, Silent != 0 & n < 30 — M12-F04, M12-AC03`) | (a) Tại `SL04` truy vấn live trên `Feedback_Entries` & `Recovery_Cases` (`snapshot_id = null`), truyền `allow_mixed_scale_composite = true` bị chặn `422 MIXED_SCALE_AGGREGATION_FORBIDDEN`; (b) `EXPIRED_SILENT` và `QUALITATIVE_ONLY` giữ `raw_score = null` (cấm ép `0`); (c) `responded_count = 16 < 30` trả `sample_sufficiency_status = 'LOW_SAMPLE_WARNING'` và tách riêng từng thang `CSAT_1_5`, `NPS_0_10`, `CES_1_7`. | `422` / `200 OK` + `M12.VocMetricSnapshotComputed` | `Not Run` |
| `C12-T06` | `C12-P04` (`B2B Role Stratification & Honest C10/C17 — CX-U14, CEO-U16, CX-U24`) | (a) Account B2B có `5` `END_USER` chấm `CSAT = 5/5` nhưng `1` `APPROVER_SPONSOR` (map tất định từ `C01-P03`) chấm `NPS = 4/10` $\rightarrow$ giữ hai vector độc lập, bật `has_executive_detractor = true` và đẩy `cx_sentiment_tier = 'NEGATIVE'` sang `C17-P05` (`CX-U14`); (b) Thiếu khảo sát hoặc quá hạn `freshness_ttl` $\rightarrow$ phát `quality_evidence_status = 'NO_SURVEY_RESPONSE'` sang `C10-P03` (`PendingEvidence`, cấm `1.0` `CEO-U16`) và `cx_sentiment_tier = 'UNKNOWN'` sang `C17-P05` (`CX-U24`). | `200 OK` + `M12.QualityGateEvidenceEvaluated` | `Not Run` |
| `C12-T07` | `C12-P05` (`Incident Dedup & 2-Level Callback Refusal — RV19, CX-U15, GM4-04`) | (a) Nhiều phản hồi/Ticket cùng `incident_group_key` gộp vào `1` `Recovery_Case`, giữ `deduped_root_incidents_count = 1` sang `C17-P05` (`RV19`); (b) `allow_callback = false` + `preferred_contact_channel = 'EMAIL'` $\rightarrow$ chặn `422 CALLBACK_REFUSED_OUTBOUND_FORBIDDEN` trên `VOICE_CALL` + sync `REFUSED_CALLBACK` kênh thoại sang `M20.Endpoint_Suppressions` (không khóa Email HĐ `OC17`) và **giữ mở `Recovery_Case`** xử lý qua Email; (c) `allow_callback = false` + `preferred_contact_channel = 'NONE'` $\rightarrow$ chuyển ngay `CLOSED_CALLBACK_REFUSED` + đồng bộ DNC `SURVEY_VOC / SERVICE_REPLY` sang `M20`. | `200 OK` / `422` + Events | `Not Run` |
| `C12-T08` | `C12-P05` (`C16 Task Dispatch & Financial Remedy Gate — M12-AC02, CX-U16, DB04`) | (a) Tạo Task đơn Account qua `C16.CreateTaskByBusinessKey` chỉ gắn `typed_links` trong `FEEDBACK \| RECOVERY_CASE \| PROJECT \| DELIVERABLE` (không gắn `CONTRACT` trần, không truyền `CAPA_ACTION`), hỗ trợ `allow_sanitized_fallback` + `sanitized_approval_ref` (`BR-W09`), `assignee_user_id XOR queue_id`, `completion_criteria` NN và fallback `due_at` 2 tầng; (b) Truyền `VND` thập phân bị chặn `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT`; hứa `COMMERCIAL_CREDIT_OR_REFUND` bắt buộc đi qua `M23-F04 -> M12.RecoveryRemedyProposalUpdated -> FINANCE_ACCOUNTING gọi C09-P05 -> M09.RefundReservedOrConfirmed` (`422 REMEDY_FINANCE_APPROVAL_REQUIRED` nếu thiếu). | `200 OK` / `422` | `Not Run` |
| `C12-T09` | `C12-P06` (`RemedyDone != Verified, Unreachable & Reopen — INV-05, M12-F07`) | (a) `M16.TaskCompleted` chỉ chuyển tối đa `REMEDY_DONE`, không tự chuyển `VERIFIED` (`INV-05`); (b) Thiếu bằng chứng phản hồi khách khi gọi `VERIFY_AND_CLOSE` trả `422 CUSTOMER_VERIFICATION_EVIDENCE_REQUIRED`; (c) Chưa đủ `3` lần liên hệ gọi `CLOSE_UNREACHABLE` trả `422 UNREACHABLE_ATTEMPT_QUOTA_NOT_MET`, đủ `>= 3` lần đóng trung thực `CLOSED_UNREACHABLE` (`Master L969/973`); (d) `REOPEN_CASE` giữ `original_feedback_score_preserved = true`. | `422` / `200 OK` + `M12.RecoveryCaseVerifiedOrClosed` | `Not Run` |
| `C12-T10` | `C12-P07` (`CAPA typed_links=[], Recurrence & Regex/M01 DLP -> C15-P06 — CX-U17, INT22`) | (a) Tạo `CAPA` liên Account gắn `M16.Client_Wait_Intervals` (`CEO-U19`) và giao Task `C16` (`work_type = 'INTERNAL'`) với `typed_links = []` (hoặc chỉ `PROJECT` nội bộ đơn lẻ, định danh hoàn toàn qua `source_business_key = "m12:capa:" \|\| capa_id \|\| ":ep" \|\| episode_no"`, tuyệt đối không gắn mảng `RECOVERY_CASE` đa khách hàng chống `403 BR-W09` & `CX-U17`); (b) Thiếu hậu kiểm tái diễn bị chặn `422 CAPA_RECURRENCE_VERIFICATION_REQUIRED` (`M12-AC03`); (c) Xuất bản bài học còn PII/tên thương hiệu `M01.Accounts` bị `C20-P02` chặn `422 LEARNING_DLP_SANITIZATION_FAILED`; khi sạch + duyệt `CMO/QA` trên `M23-F04` gọi `C15-P06` và phát `M12.CapaActionUpdatedOrLessonPublished`. | `422` / `200 OK` + Event | `Not Run` |
| `C12-T11` | `C12-P07` & `M14-F06` (`2-Phase Handover & M01 Merge DNC — CEO-U15, CX-U20`) | (a) `TRANSFER_OWNERSHIP` ánh xạ chuẩn `RECOVERY_CASE_OWNER \| CAPA_OWNER -> TASK` và `RECOVERY_PROMISE_OWNER -> PROMISE`, bảo toàn `original_created_by_id` và lịch sử (`CEO-U15`); (b) `M01.ContactMerged` / `ContactUnmerged` giữ nguyên `callback_refused` và `contact_role_snapshot` lịch sử (`CX-U20`). | `200 OK` | `Not Run` |
| `C12-T12` | `C12-P02` (`Cutover Dry-Run & OC09`), `INV-27` (`Lane 3`) & `M24` (`INV-25`) | (a) Chạy `CUTOVER_DRY_RUN` thẩm định không commit DB; nạp `HISTORICAL_IMPORT` (`suppress_automation_on_cutover = true`) giữ nguyên phân tích xu hướng, không mở `Recovery_Case` hay bắn khảo sát (`OC09`); (b) Nhận `2` lệnh `M20.SubjectErasureExecuted` liên tiếp trên `Feedback_Entries`, `Recovery_Cases`, `Corrective_Actions_CAPA` chạy `Lane 3 SELECT ... FOR UPDATE` (xếp hàng `pending_erasure_ledger_ids[]` khi vướng `Legal_Hold`, scrub tuần tự theo `redacted_deletion_ledger_ids[]` khi hết Hold, bảo toàn `content_sha256` gốc + điểm vô danh `raw_score` và cập nhật `redacted_content_sha256` `INV-27`); (c) Chặn `M24` Bulk đóng `Recovery_Cases` (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` `INV-25`). | `200 OK` / `403` | `Not Run` |
| `C12-T13` | `C12-P02..P07` (`Idempotent Replay — 200 OK`, `INV-28`) | Gửi lại bất kỳ lệnh ghi nào với cùng `(tenant_id, workspace_id, idempotency_key)` và cùng `request_hash` $\rightarrow$ trả nguyên kết quả cũ với `idempotent_replay = true`, không sinh trùng bản ghi `Nhóm C` hay sự kiện Outbox (`INV-28`). | `200 OK` | `Not Run` |
| `C12-T14` | `C12-P02..P07` (`Hash Mismatch, Stale Version & Immutable Score — 409 Conflict`, `INV-28`) | Gửi lại cùng `idempotency_key` nhưng khác `request_hash`, gửi lệnh cập nhật với `expected_row_version` cũ, hoặc cố sửa `raw_score`/`scale_type` đã nộp $\rightarrow$ từ chối tức thì và bảo toàn nguyên trạng bản ghi gốc (`INV-09`, `INV-28`, `M12-AC01`). | `409 IDEMPOTENCY_PAYLOAD_MISMATCH` / `409 STALE_ROW_VERSION` / `409 FEEDBACK_SCORE_IMMUTABLE` | `Not Run` |
