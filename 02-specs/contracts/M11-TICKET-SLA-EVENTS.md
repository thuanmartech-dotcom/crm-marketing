# Public Contract: M11 — Support Tickets, Entitlement Bindings, 4-Clock SLA, Tri-Route Resolution & Incident Coordination (`C11`)

> **Tài liệu này là Public Contract ranh giới giữa `M11` (`Tiếp nhận Hỗ trợ, Khiếu nại, SLA & Khắc phục Sự cố`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M11-TICKET-SLA-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `3/3` cụm Wave 4 tại Phiên 2 ngày `2026-11-23` theo `DEC-20261123-WAVE4-GRILL-ME` & `OWNER-SIGNOFF-WAVE4-REVIEWED-20261123` sau Fresh-Context Re-Audit `Model: "inherit"` đạt `0 CRITICAL | 0 HIGH`; kế thừa `DEC-20261122-M11-GRILL-ME` [`5/5` `BLK-M11-01..05 = Option A`] và `CR-20261123-WAVE4-CLOSING-ALIGNMENT` [`[PENDING-BACKSYNC] = 0`]; các tham số chính sách `GAP-M11-01..03`, `O02`, `O06`, `O08b`, `GAP-16` giữ `Fail-Closed` trên `M23.Policy_Versions = DRAFT` chờ `Luồng C v3` — tách rõ `O08` tại `Master A.6#L4216` thành `O08a` [`1` pháp nhân `2` chi nhánh — `Closed` theo `GM-08`], `O08b` [Năng lực trực hỗ trợ `24/7` — `Open` tại `GAP-M11-01`, khóa `is_24x7_authorized = false`] và `O08c` [DR hạ tầng CRM lõi — `Open` tại `GAP-12`]; giữ nguyên giai đoạn `Documentation-Only`)*
- **Producer:** `M11` ([M11-TICKETS-SLA-INCIDENTS.md](../modules/M11-TICKETS-SLA-INCIDENTS.md))
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v3)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `DEC-20261123-WAVE4-GRILL-ME; OWNER-SIGNOFF-WAVE4-REVIEWED-20261123; DEC-20261122-M11-GRILL-ME (BLK-M11-01..05); CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT; ADR-002..009; INV-01..28`
- **Approved_At:** `2026-11-23`
- **Consumers:** `M01` (`Reviewed` — đối chiếu/xác minh danh tính `C01-P02..P04`, cập nhật merge/unmerge & hiển thị Timeline 360), `M03` (`Reviewed` — liên kết `Business_Subjects (TICKET)` qua `C03-P02`, gửi phản hồi đa kênh gắn mục tiêu SLA qua `C03-P03 (M11_SUPPORT)` & đồng bộ mốc hoàn tất `ResponseTargetCompleted`), `M08` (`Reviewed (Conditional)` — cung cấp `Entitlement_Snapshots` / `Customer_Promises` qua `C08-P01` & lắng nghe tiến độ cam kết hỗ trợ/phụ lục CR), `M09` (`Reviewed (Conditional)` — tiếp nhận khoanh nợ hóa đơn tranh chấp `C09-P04 RECORD_OR_RESOLVE_INVOICE_DISPUTE` `CEO-U24` & phê duyệt/giữ chỗ hoàn tiền `C09-P05` `M11-AC04`), `M14` (`Reviewed` — kiểm quyền `6`-GUC RLS, `Entity_Team_Grants`, `PORTAL_CLIENT` Write/Read Port & bàn giao `2` pha `C11-P07` vào bucket `TICKET` & `PROMISE`), `M15` (`Reviewed (Conditional)` — liên kết sự cố landing/chiến dịch quảng cáo), `M16` (`Reviewed` — nhận `C16.CreateTaskByBusinessKey` cho sửa lỗi `DEFECT` & tái sử dụng `M16.Work_Queues`, giữ nguyên khóa `SL01/M16 Simple Mode` tới Bước `20b`), `M17` (`Reviewed (Conditional)` — nhận tín hiệu `RELATIONSHIP_CX_PULSE` đã khử trùng `deduped_root_incidents_count` theo `incident_group_key` `RV19` & khóa Upsell `CMO-U10` qua `C17-P05`), **`M12` (`Reviewed (Conditional)` — [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` & `DEC-20261123-WAVE4-GRILL-ME` — lắng nghe `M11.TicketClosed` kèm `survey_dedup_key`, `M11.TicketResolvedOrReopened`, `M11.MajorIncidentOrEscalationUpdated` & `M11.TicketEscalatedToRecovery`)**, `M20` (`Reviewed` — kiểm tuân thủ gửi ra `C20-P01`, `Download Gateway SEC03` `C20-P04`, tiếp nhận leo thang sự cố lộ dữ liệu `M20-F08` `CX-U12`, `LegalHoldChanged` & `SubjectErasureExecuted` `INV-27`), `M23` (`Reviewed` — `C23` Internal Outbox `Lane 2`, Approval Matrix `TICKET_REMEDY_PROPOSAL_APPROVAL | TICKET_SLA_EXCEPTION_OVERRIDE`, `ComputeBusinessCalendarShift`, `Policy_Versions` & `Asset_Versions CLEAN`), `M24` (`Reviewed` — `Command_Palette_Index`, `Internal_Notifications` khử bão theo `incident_group_key`, `Read_Model_Projections` sạch `BOPLA`/`Zero-Disclosure` & rào `Bulk_Command_Batches` `INV-25`); **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5 — khoanh nhắc nợ khi `dunning_paused_by_dispute = true` `CEO-U24` & chặn Upsell khi `has_blocking_severe_ticket = true` / `S1` `CMO-U10`, giữ mở tin xử lý Ticket)**; **`M06` (`Draft_Complete` — [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5 qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT` — đọc read-only `C11-P01` sạch `Zero-Disclosure/BOPLA` qua `C20-P02`, cấm sinh câu hứa hoàn tiền chưa duyệt & tiêu thụ `M11.TicketCreatedOrTriaged`, `M11.TicketResolvedOrReopened`)**; **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5 qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT` — đọc read-only `C11-P01` & tiêu thụ `9/10` sự kiện `M11.*` kèm `provider_delay_ms?` cho `CX-U08`, `deduped_root_incidents_count` `RV19` & `was_ever_breached` `M11-AC03`)** & `PORTAL_CLIENT` *(`M14` Client Workspace BOPLA Summary, Ticket Intake, Customer Reply & Closure Verification qua `C11-P01/P02/P04/P06`)*
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL04 PG-First MVP Thin-Slice` (`8` bảng active tại `SL04` + `1` bảng `Major_Incidents` khóa cờ mở tại `SL07` + `1` bảng `Ticket_Remedy_Proposals` khóa cờ lùi sang `P2 / Post-SL07`)

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai điều phối trọn vẹn vòng đời tiếp nhận hỗ trợ, khiếu nại, tính toán SLA 4 đồng hồ, khắc phục 3 nhánh và điều phối sự cố (`FR18`, `M11-F01..07`, `M11-AC01..04`, `UC09`, `UC20`, `UC22`): (1) **Tiếp nhận Không Bỏ Sót & `Zero-Disclosure` (`BLK-M11-02`, `CX-U12`, `U05`, `INT01`):** luôn nhận khiếu nại cho cả `B2B` (`account_id NN`) và khách lẻ `B2C` (`account_id IS NULL, contact_id NN`), kể cả khi chưa xác minh danh tính (`UNVERIFIED_PROVISIONAL` — chỉ trả biên nhận mã Ticket, khóa cứng không lộ bất kỳ dữ liệu hợp đồng/tài sản/PII của Account đích trước khi xác minh qua `C01-P04`) hoặc đã cạn lượt hỗ trợ (`OUT_OF_QUOTA_COMPLAINT_ACCEPTED`), đồng thời khử trùng inbound/backfill không nổ SLA mới (`INT01`); (2) **Tách `Severity (S1/S2/S3)` & Chụp Quyền SLA `Fail-Closed` (`BLK-M11-02`, `GM4-01`):** tách mức nghiêm trọng sự cố `S1/S2/S3` khỏi độ ưu tiên nội bộ `P0/P1/P2`, chụp bất biến `Ticket_Entitlement_Bindings` từ `C08-P01` và đóng dấu `PROVISIONAL_DEFAULT_INTERNAL` (`is_24x7_authorized = false`, chạy giờ hành chính `C23-P04`) khi `O02` hoặc `O08b` còn `DRAFT` *(tách rõ `O08` tại `Master A.6#L4216` thành `O08a` pháp nhân chi nhánh `Closed` tại `GM-08`, `O08b` trực hỗ trợ `24/7` `Open` tại `GAP-M11-01`, `O08c` DR hạ tầng CRM lõi `Open` tại `GAP-12`)*; (3) **Động cơ 4 Đồng hồ SLA `Zero Split-Brain` & Chống Lách Luật (`BLK-M11-03`):** kế thừa `origin_occurred_at` từ `M03` `TRIAGE_PLACEHOLDER`, bảo toàn tách biệt `occurred_at` / `received_at` khi tin đến trễ sau outage kênh (`CX-U08`), neo `NRT` vào tin chưa đáp đầu tiên (`M11-AC02`, `INT05`), chỉ dừng clock hội thoại khi `M03.ResponseTargetCompleted` khớp đúng `ticket_business_subject_id` (chặn trả lời hỏi giá/báo giá hoặc nhầm `Deal B` làm dừng SLA khiếu nại `M11-AC01`/`CX-U05`/`INT04`/`CX-U23`/`WF-U02`/`RV01` và chặn auto-ack/internal note `OC10`/`CX-U04`), chạy `PROMISED_UPDATE` theo **`WallClock`** tuyệt đối (`CX-U06`), chặn gán `WAITING_CUSTOMER` giả khi còn việc nội bộ (`RV13`), cấm tự đóng `S1` khi khách im lặng (`FR18`), và cộng nối tiếp `accumulated_elapsed_business_seconds` (`Carryover`) kèm bảo toàn `was_ever_breached = true` khi `Reopen` (`M11-AC03`, `U14`); (4) **Tam giác Khắc phục 3 Nhánh & Cổng Tài chính (`BLK-M11-04`, `GM4-03`, `GM4-06`):** định tuyến rạch ròi `AGENCY_DEFECT -> C16` (sửa lỗi ngay cả khi `revision_quota = 0`, `M16.TaskCompleted` không tự đóng Ticket `INV-05`), `COMMERCIAL_CHANGE_REQUEST -> M16.Project_Change_Requests -> C07/C08`, và `FINANCIAL_REMEDY_OR_DISPUTE -> M23-F04 -> C09-P05 (Refund) / C09-P04 (Invoice Dispute khoanh nhắc nợ CEO-U24)`, vận hành trực tiếp trên `Ticket_Resolution_Routes` (+ `M12.Recovery_Promises_And_Remedies`) xuyên `SL04–SL07` khi lùi `Ticket_Remedy_Proposals` sang `P2 / Post-SL07` và khóa cứng cấm hứa hoàn tiền trước khi Finance duyệt (`M11-AC04`, `CX-U16`); và (5) **Gom Sự cố Diện rộng & Handoff (`BLK-M11-04`):** khử phạt kép `deduped_root_incidents_count` theo `incident_group_key` gửi `C17-P05` (`RV19`) và sang `M12` (`TicketEscalatedToRecovery`), bật cổng chặn Upsell `CMO-U10`, leo thang lộ PII sang `M20-F08` (`CX-U12`), giới hạn tối đa `2` vòng thu hồi tự động (`U04`, không trừ lương tự động `Master 1.9 HRM`, `L3510`, `ENTITY-L3041`), bàn giao có audit không tự chuyển quyền hưởng lịch sử (`CEO-U15`, `CX-U09`), và phát sự kiện sang `M12`. |
| **2. Actor/scope** | Con người nội bộ (`SUPPORT_AGENT`, `SUPPORT_TEAM_LEAD`, `ACCOUNT_MANAGER`, `DELIVERY_PM`, `DELIVERY_ASSIGNEE`, `QA_REVIEWER`, `INCIDENT_COMMANDER`, `FINANCE_ACCOUNTING`, `FINANCE_APPROVER`, `OPS_ADMIN`) và service principals nội bộ (`M11`, `M06`, `M18` `SERVICE_PRINCIPAL`) gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`RV15`). **BOPLA, Zero-Disclosure & Cross-Client Isolation (`INV-02`, `CX-U01`, `CX-U12`, `CEO-U17`, `O06`):** (a) Với người gửi chưa xác minh (`UNVERIFIED_PROVISIONAL`), hệ thống chỉ xuất `bopla_projection_tier = 'UNVERIFIED_PROVISIONAL_RECEIPT_ONLY'` (mã biên nhận + thông báo yêu cầu xác minh, cắt `100%` tên Account, hợp đồng, lịch sử Ticket cũ và PII). (b) Khi `caller_actor_type = 'PORTAL_CLIENT'` (dành cho khách hàng `B2B` có `CLIENT workspace`), `C11-P01/P02/P04/P06` nhận `client_workspace_id`, phân giải sang `workspace_id` (`agency_workspace_id`) qua `M14.Contract_Workspace_Grants` (`allowed_relations` gồm `TICKET`) và kiểm tra `published_to_client_workspace_id == client_workspace_id`, cắt bỏ `100%` `INTERNAL_NOTE`, thảo luận lỗi nội bộ, dự thảo `Ticket_Remedy_Proposals` chưa duyệt, chi phí/lương nội bộ và dữ liệu khách khác (`O06 = AGGREGATE_ONLY`); `PORTAL_CLIENT` được tạo Ticket, gửi phản hồi/bằng chứng sạch `CLEAN` và bấm xác nhận đóng/mở lại Ticket của chính hợp đồng mình qua **`PORTAL_CLIENT SECURITY DEFINER` Write Port** (`C14 §2.2`); khách lẻ `B2C` (`account_id IS NULL` `U05`, không có `CLIENT workspace`) tương tác qua `5` kênh `M03` / Webform / link biên nhận xác thực; truy cập ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`). |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`). (2) **Khóa `Fail-Closed` khi Chính sách `M23.Policy_Versions = DRAFT` (`INV-14`, `O02`, `O06`, `O08a/O08b/O08c`, `GAP-12`, `GAP-16`, `GAP-M11-01..03`, `GM4-01`, `GM4-06`):** `O08a` (`1` pháp nhân `2` chi nhánh) đã đóng tại `GM-08`; khi `O02` hoặc `O08b` (`GAP-M11-01`) đang `DRAFT`, đóng băng `sla_policy_status = 'PROVISIONAL_DEFAULT_INTERNAL'`, `is_24x7_authorized = false` (tính theo lịch giờ hành chính `C23-P04` kèm Safe Default nội bộ `S1 FRT=30p/NRT=60p/Res=480p`, `S2 FRT=120p/NRT=240p/Res=1440p`, `S3 FRT=480p/NRT=960p/Res=2880p`; nếu `M23.System_Calendars` chưa `ACTIVE` theo `GAP-16` thì đặt `calendar_calc_status = 'PENDING_CALENDAR'` không nổ vi phạm giả); `O08c` (`GAP-12` DR CRM lõi) áp `Post-Restore DR Fence` (`ADR-007`); khi `GAP-M11-02` (`M23.Approval_Matrix_Rules`, cửa sổ im lặng tự đóng `S2/S3` & ngưỡng `Major_Incidents`) đang `DRAFT`, tắt timer tự đóng `S2/S3` và mọi đề xuất đền bù/ngoại lệ SLA bắt buộc duyệt tay `Finance Approver + CEO / Support Lead` (`Maker != Checker` tại `TEAM`, gắn `self_approved_in_pilot_mode = true` tại `SOLO_PILOT` `INV-22`); khi `GAP-M11-03` (paging kênh ngoài `SMS/Voice` qua `M19` ở `SL07`, `O06` & SLA thu hồi tự động; toàn bộ consumer hạ lưu Wave 4–5 gồm `M12`, `M04`, `M06` và `M18` đã hoàn tất đồng bộ 2 chiều) đang `DRAFT`, khóa `PORTAL_CLIENT` ở `O06 = AGGREGATE_ONLY` và thu hồi tối đa `2` vòng nội bộ; giữ tắt cứng `ENABLE_M11_MAJOR_INCIDENTS_SL07 = OFF` tại `SL04` (mở ở `SL07`) và lùi `ENABLE_M11_REMEDY_LEDGER_SL07 = OFF` sang **`P2 / Post-SL07`** (`422 CAPABILITY_DISABLED` `RV20`, dùng trực tiếp `Ticket_Resolution_Routes` + `Recovery_Promises_And_Remedies` xuyên `SL04–SL07`). (3) **Số học tài chính & Quantum Tiền tệ (`DB04`, `FA06`):** mọi trường tiền đề xuất đền bù/hoàn trả truyền dạng `decimal_string` hữu hạn không âm, chặn `NaN/±Infinity`, khớp `currency_code` allowlist và **bắt buộc nguyên đồng (`amount % 1 == 0`) khi `currency_code = 'VND'`** (`422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT`). (4) Mọi tệp đính kèm/bằng chứng khắc phục bắt buộc đạt `M23.Asset_Versions.scan_status = 'CLEAN'` (`INV-11`, `SEC03`). |
| **4. Input** | Typed JSON Commands/Queries (`C11-P01..P07`) mang đủ scope (`tenant_id`, `workspace_id`, `legal_entity_id`), định danh tác nhân tường minh (`caller_principal_id` / `caller_actor_type` ở `C11-P01`; `actor_principal_id` / `actor_type` ở toàn bộ `C11-P02..P07` lấy từ session/service context tin cậy `INV-01`), `idempotency_key`, `request_hash`, `expected_row_version`, `expected_permission_version`, `correlation_id`, mốc thời gian `UTC` ISO-8601 và số tiền dạng `decimal_string` hữu hạn. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, áp **BOPLA & Zero-Disclosure Masking** theo `bopla_projection_tier` (`UNVERIFIED_PROVISIONAL_RECEIPT_ONLY \| PORTAL_CLIENT_PUBLISHED_SUMMARY \| INTERNAL_MASKED_FINANCE \| FULL_INTERNAL`), trả rõ `requester_verification_state`, `sla_policy_status`, trạng thái 4 đồng hồ `Ticket_SLA_Clocks` (`FRT`, `NRT`, `RESOLUTION`, `PROMISED_UPDATE`), cờ `was_ever_breached`, đường dẫn khắc phục 3 nhánh và `idempotent_replay`. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN`, `403 SOD_MAKER_CHECKER_VIOLATION` (`INV-22`), `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`INV-25`), `403 ZERO_DISCLOSURE_VERIFICATION_REQUIRED` (`CX-U12`), `403 TASK_TARGET_CONTEXT_ACL_DENIED` (`BR-W09`), `404 RESOURCE_NOT_FOUND_OR_DENIED` (`INV-02`, `U17`), `409 STALE_ROW_VERSION` (`INV-09`, `CX-U09`), `409 TICKET_CLAIM_CONFLICT` (`OC04`), `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`), `409 AUTH_PERMISSION_VERSION_STALE` (`ADR-003`), `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT` (`DB04`, `FA06`), `422 SEVERITY_REQUIRED_AFTER_TRIAGE` (`BLK-M11-02`), `422 RESPONSE_SUBJECT_MISMATCH` (`M11-AC01`, `CX-U05`, `INT04`, `CX-U23`, `WF-U02`), `422 NON_SUBSTANTIAL_REPLY_CANNOT_STOP_SLA` (`OC10`, `CX-U04`), `422 INTERNAL_WORK_CANNOT_PAUSE_CUSTOMER_SLA` (`RV13`), `422 UPDATE_PROMISE_REQUIRED_ON_INTERNAL_WAIT` (`CX-U06`), `422 SANITIZED_FALLBACK_NOT_APPROVED` (`BR-W09`), `422 REMEDY_FINANCE_APPROVAL_REQUIRED` (`M11-AC04`, `CX-U16`), `422 S1_SILENT_AUTO_CLOSE_FORBIDDEN` (`FR18`), `422 RESOLUTION_EVIDENCE_OR_CODE_REQUIRED` (`M11-F06`), `422 REOPEN_REASON_REQUIRED` (`U14`), `422 ASSET_VERSION_NOT_CLEAN` (`INV-11`), `422 CUTOVER_RECONCILIATION_MISMATCH` (`OC09`), `422 CAPABILITY_DISABLED` (`RV20`), `423 RESOURCE_LOCKED_BY_LEGAL_HOLD` (`ADR-004`, `ADR-007`). |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `DB03`): `Major_Incidents (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Tickets (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Ticket_SLA_Clocks (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Ticket_Update_Promises (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Ticket_Resolution_Routes (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Ticket_Remedy_Proposals (SELECT ... FOR UPDATE, UUID ASC)`. Nhận Ticket từ hàng đợi `M16.Work_Queues` bắt buộc CAS theo `expected_row_version` (`409 TICKET_CLAIM_CONFLICT` `OC04`); gửi phản hồi từ tab trình duyệt cũ sau chuyển ca bị chặn `409 STALE_ROW_VERSION` (`CX-U09`). **`INV-26` Worker Lease Fencing CAS & PG Atomic Sweepers:** `M11` không mở kết nối mạng gửi tin trực tiếp mà uỷ quyền toàn bộ gửi phản hồi ra ngoài qua `C03-P03 SendScopedMessageFromDomain -> M19` (đã cưỡng chế `lease_token` fencing CAS 3 pha + Bảng Reaper 8 nhánh theo `INV-26`); các tiến trình nội bộ quét cảnh báo sắp trễ hạn/quá hạn SLA và thu hồi tối đa `2` vòng (`U04`) chạy thuần giao dịch PostgreSQL nguyên tử (`SELECT ... FOR UPDATE SKIP LOCKED`) ghi thẳng vào `Ticket_SLA_Ledger` + `M23.Internal_Outbox_Events` (`Lane 2`) theo `GM-03/04`. |
| **8. Idempotency** | Mọi Write Port (`C11-P02..P07`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa): gửi lại cùng `(tenant_id, workspace_id, idempotency_key)` + cùng `request_hash` trả `200 OK` (`idempotent_replay = true`); cùng `idempotency_key` + khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`). Bảng `Ticket_SLA_Clocks` khóa cứng `UNIQUE (tenant_id, workspace_id, ticket_id, clock_type, episode_no)` + partial unique `WHERE status IN ('RUNNING', 'PAUSED_WAITING_CUSTOMER', 'PENDING_CALENDAR')` chống sinh `2` episode đồng hồ mở trùng lặp (`WF05`). **Payload chuẩn gọi `C16.CreateTaskByBusinessKey` (bảo toàn khóa `C16` tới Bước `20b`):** truyền đủ `source_module = "M11"`, `source_business_key = "m11:" || task_kind || ":" || ticket_id || ":ep" || episode_no`, `episode_no >= 1`, `work_type = "PROJECT"` (`visibility_scope = "PROJECT"`, `project_id = m16_project_id`; nếu `Projects.status == 'PENDING_START'` thì truyền `initial_lifecycle = "DRAFT"`, ngược lại `"OPEN"`) hoặc `work_type = "CRM"` (`visibility_scope = "TEAM"`, `initial_lifecycle = "OPEN"`), ràng buộc chặt **`assignee_user_id XOR queue_id`** kèm `assignment_mode` tương ứng (`DIRECT_AUTO_ACCEPT \| OFFER_ACCEPT` khi gán `assignee_user_id`, `QUEUE_POOL` khi gán `queue_id`), `priority` (`LOW \| NORMAL \| HIGH \| URGENT`) kèm `priority_reason` bắt buộc khi `priority = "URGENT"`, `completion_criteria` tường minh non-null (`1..5000` ký tự), `due_at` non-null (**fallback 2 tầng**: tầng 1 tính `+1440` phút làm việc [`24h`] qua `C23-P04 ComputeBusinessCalendarShift`; tầng 2 nếu `C23-P04` trả `422 CALENDAR_NOT_CONFIGURED` theo `GAP-16` thì gán tạm `now() + interval '24 hours'` UTC wall-clock), `idempotency_key = UUIDv5(NAMESPACE_M11_TASK, tenant_id || ':' || ticket_id || ':' || task_kind || ':' || episode_no)` (`uuid`), và `typed_links` chuẩn `C16` **chỉ gắn `TICKET`, `PROJECT` hoặc `DELIVERABLE` — tuyệt đối KHÔNG gắn link `CONTRACT` trần** (`RV01`, kết hợp cấp quyền `Technical Context READ` trên `TICKET` cho `DELIVERY_PM / DELIVERY_ASSIGNEE` tại `M11 §4.5`; trường hợp ngoại lệ chuyên gia kỹ thuật chéo chi nhánh không có ACL đọc context đích thì bắt buộc truyền `allow_sanitized_fallback = true` kèm `sanitized_approval_ref` đã `APPROVED` trên `M23-F04` theo `C16 BR-W09`, thiếu trả `422 SANITIZED_FALLBACK_NOT_APPROVED`) để ngăn lỗi `403 TASK_TARGET_CONTEXT_ACL_DENIED`. |
| **9. Transaction** | Mọi chuyển đổi vòng đời hoặc biến động đồng hồ SLA ghi đồng thời bản ghi `Nhóm A` + bản ghi sổ bất biến `Nhóm C` (`Ticket_Entitlement_Bindings`, `Ticket_SLA_Ledger`, `Ticket_Lifecycle_Events`) + `M23.Audit_Logs` + sự kiện miền vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Không giữ DB transaction mở khi chờ quét antivirus hoặc gọi dịch vụ ngoài. |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed (Conditional)`). Đã đồng bộ `2` chiều (`[PENDING-BACKSYNC] = 0`) với `10` cặp Contract + Module thuộc Wave 1–4 (`C01/M01`, `C03/M03`, `C08/M08`, `C09/M09`, `C14/M14`, `C15/M15`, `C17/M17`, `C20/M20`, `C23/M23`, `C24/M24`) qua `CR-20261122-M11-TICKET-SLA-ALIGNMENT` & `CR-20261123-WAVE4-CLOSING-ALIGNMENT` (`DEC-20261123-WAVE4-GRILL-ME`), với `M12` (`C12` Wave 4) qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`, với **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)** qua `CR-20261123-M04-JOURNEY-ALIGNMENT`, với **`M06` (`Draft_Complete` — [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5)** qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT`, và với **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5)** qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`; giữ nguyên `0` chỉnh sửa trên `SL01` & `M16/C16` (đã khai báo sẵn `'M11'`, `'TICKET'` và đủ `5` sự kiện `M16.*` có `M11` tại `C16 §3.2`). |
| **11. Audit/privacy** | (1) `Ticket_Entitlement_Bindings`, `Ticket_SLA_Ledger`, `Ticket_Lifecycle_Events` thuộc **`Nhóm C Append-Only`**: áp bộ lọc **`Redact-Before-Insert` PII Scrubber** (chỉ lưu mã tham chiếu/hash, không lưu văn bản PII thô), không có các cột sửa/xóa mềm, và bị tước vĩnh viễn quyền `UPDATE/DELETE` cho mọi runtime role kể cả `privacy_erasure_system_role` (`ADR-004`). (2) `Tickets` và `Ticket_Interactions_And_Evidence` thuộc **`Nhóm A Content-Immutable / Scrubbable` (`INV-27`)**: khi nhận `M20.SubjectErasureExecuted`, nếu `cardinality(active_legal_hold_ids) > 0` thì ghi `deletion_ledger_id` vào `pending_erasure_ledger_ids[]`; khi `cardinality(active_legal_hold_ids) = 0`, chỉ `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng `SELECT ... FOR UPDATE` với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (nghiêm cấm dùng `privacy_redacted_at IS NULL` làm khóa một lần), scrub PII trên `subject_redacted`, `description_redacted`, `requester_raw_hint_redacted`, `body_redacted`, `evidence_notes_redacted`, nối thêm `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at`, **bảo toàn bất biến `content_sha256` gốc** và tính lại `redacted_content_sha256`. (3) Khi nhận `M20.LegalHoldChanged`, `M11` đồng bộ `active_legal_hold_ids uuid[]` trên toàn bộ `7` bảng `Nhóm A` liên quan (`TICKET`, `TICKET_INTERACTION_EVIDENCE`, `TICKET_SLA_CLOCK`, `TICKET_UPDATE_PROMISE`, `TICKET_RESOLUTION_ROUTE`, `TICKET_REMEDY_PROPOSAL`, `MAJOR_INCIDENT`) và tự động quét xóa bù `pending_erasure_ledger_ids[]` ngay khi mảng hold về rỗng. |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `14` ca (`C11-T01..C11-T14`, tách bạch rõ nhánh `200 OK Replay` `C11-T13` và `409 Conflict` `C11-T14` theo `INV-28`) tại Mục `4`, toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C11-P01` .. `C11-P07`)

### 2.1. `C11-P01` — `QueryAuthorizedTicketAndSlaContext` (`Query RO — Zero-Disclosure & BOPLA Filtered`)

- **Mục đích:** Truy vấn chỉ đọc thông tin `Tickets`, cam kết `Ticket_Entitlement_Bindings` hiện hành, đồng hồ `Ticket_SLA_Clocks` (`FRT`, `NRT`, `RESOLUTION`, `PROMISED_UPDATE`), lời hứa `Ticket_Update_Promises`, tiến độ khắc phục `Ticket_Resolution_Routes` và đề xuất `Ticket_Remedy_Proposals` (khi bật ở `P2 / Post-SL07`), cưỡng chế nghiêm ngặt **`Zero-Disclosure`** cho `UNVERIFIED_PROVISIONAL` (`CX-U12`) và **`BOPLA`** cho `PORTAL_CLIENT` (`INV-02`, `O06 = AGGREGATE_ONLY`); đồng thời phục vụ tra cứu read-only cho `M06` (`C06`, lọc sạch `Zero-Disclosure/BOPLA` qua `C20-P02`, cấm sinh câu hứa hoàn tiền khi `customer_commitment_unlocked != true`) và `M18` (`C18`, phục vụ drilldown SLA/Ticket sạch `BOPLA/Zero-Disclosure`).

**Input Payload Schema (`QueryAuthorizedTicketAndSlaContextInput`):**
```json
{
  "QueryAuthorizedTicketAndSlaContextInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "ticket_id": "uuid?",
    "ticket_code": "string?",
    "contract_id": "uuid?",
    "account_id": "uuid?",
    "contact_id": "uuid?",
    "major_incident_id": "uuid?",
    "caller_principal_id": "uuid",
    "caller_actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | PROVISIONAL_REPORTER | SYSTEM_SERVICE",
    "expected_permission_version": "integer",
    "include_sla_clocks": "boolean",
    "include_update_promises": "boolean",
    "include_resolution_routes": "boolean",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`QueryAuthorizedTicketAndSlaContextOutput`):**
```json
{
  "QueryAuthorizedTicketAndSlaContextOutput": {
    "bopla_projection_tier": "UNVERIFIED_PROVISIONAL_RECEIPT_ONLY | PORTAL_CLIENT_PUBLISHED_SUMMARY | INTERNAL_MASKED_FINANCE | FULL_INTERNAL",
    "ticket": {
      "ticket_id": "uuid",
      "ticket_code": "string",
      "triage_state": "PENDING | TRIAGED",
      "status": "NEW | TRIAGED | IN_PROGRESS | WAITING_CUSTOMER | WAITING_INTERNAL_DEPENDENCY | RESOLVED | CLOSED | REOPENED",
      "severity": "S1 | S2 | S3?",
      "internal_priority": "P0 | P1 | P2?",
      "requester_verification_state": "VERIFIED | UNVERIFIED_PROVISIONAL | OUT_OF_QUOTA_COMPLAINT_ACCEPTED",
      "business_model": "B2B | B2C | PROVISIONAL_UNKNOWN",
      "account_id": "uuid?",
      "contact_id": "uuid?",
      "contract_id": "uuid?",
      "published_to_client_workspace_id": "uuid?",
      "incident_group_key": "string?",
      "sla_policy_status": "CONTRACT_COMMITTED_ACTIVE | PROVISIONAL_DEFAULT_INTERNAL | OUT_OF_QUOTA_ADVISORY",
      "was_ever_breached": "boolean",
      "has_blocking_severe_ticket": "boolean",
      "subject_redacted": "string?",
      "owner_id": "uuid?",
      "queue_id": "uuid?",
      "row_version": "integer (bigint)"
    },
    "sla_clocks?": [
      {
        "sla_clock_id": "uuid",
        "clock_type": "FRT | NRT | RESOLUTION | PROMISED_UPDATE",
        "episode_no": "integer",
        "calendar_basis": "BUSINESS_CALENDAR | WALL_CLOCK",
        "status": "RUNNING | PAUSED_WAITING_CUSTOMER | COMPLETED_ON_TIME | COMPLETED_BREACHED | BREACHED_OPEN | PENDING_CALENDAR | FROZEN_HISTORICAL",
        "anchor_started_at": "datetime",
        "due_at": "datetime?",
        "accumulated_elapsed_seconds": "integer",
        "target_duration_seconds": "integer",
        "was_breached": "boolean"
      }
    ],
    "active_update_promise?": {
      "promise_id": "uuid",
      "promised_update_due_at": "datetime",
      "promise_owner_id": "uuid",
      "status": "PENDING | FULFILLED_ON_TIME | FULFILLED_LATE | MISSED_OPEN | SUPERSEDED"
    },
    "resolution_routes?": [
      {
        "route_id": "uuid",
        "route_branch": "AGENCY_DEFECT | COMMERCIAL_CHANGE_REQUEST | FINANCIAL_REMEDY_OR_DISPUTE",
        "route_status": "DISPATCHED | IN_EXECUTION | FINANCE_PENDING_APPROVAL | FINANCE_RESERVED_OR_APPROVED | COMPLETED | REJECTED",
        "linked_m16_task_id": "uuid?",
        "linked_m16_project_cr_id": "uuid?",
        "linked_m09_dispute_or_refund_ref": "uuid?"
      }
    ]
  }
}
```

---

### 2.2. `C11-P02` — `CreateOrIntakeTicket` (`Command RW — Zero-Drop Omnichannel Intake, Zero-Disclosure & Cutover`)

- **Mục đích:** Tiếp nhận yêu cầu hỗ trợ/khiếu nại từ mọi nguồn (`M03_INBOX_HANDOFF`, `PORTAL_CLIENT`, `WEB_FORM`, `VOICE_CALL_LOG`, `INTERNAL_ESCALATION`, `FOLLOW_UP_FROM_CLOSED`), không bao giờ từ chối ghi nhận kể cả khi người báo chưa xác minh danh tính (`UNVERIFIED_PROVISIONAL` `CX-U12`), khách lẻ `B2C` (`account_id = null, contact_id NN` `U05`), hoặc hợp đồng đã dùng hết lượt hỗ trợ định kỳ (`OUT_OF_QUOTA_COMPLAINT_ACCEPTED` `M11-F01`); kế thừa nguyên vẹn `origin_occurred_at` từ `M03` `TRIAGE_PLACEHOLDER` (`Zero Split-Brain`), tự động gọi `C03-P02 LinkOrUnlinkBusinessSubject(subject_type = 'TICKET')` nếu xuất phát từ hội thoại `M03` (`RV01`), và hỗ trợ chuyển đổi dữ liệu qua `cutover_origin_mode` (`CUTOVER_DRY_RUN` kiểm đối soát không ghi DB/Outbox $\rightarrow$ `CUTOVER_INFLIGHT` / `HISTORICAL_IMPORT`) kèm cờ `suppress_automation_on_cutover` tắt gửi tin/cảnh báo/khảo sát giả khi nạp dữ liệu chuyển đổi/backfill (`OC09`, `INT01`, `GM4-07`).

**Input Payload Schema (`CreateOrIntakeTicketInput`):**
```json
{
  "CreateOrIntakeTicketInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "branch_id": "uuid?",
    "actor_principal_id": "uuid",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT",
    "intake_channel": "M03_INBOX_HANDOFF | PORTAL_CLIENT | WEB_FORM | VOICE_CALL_LOG | INTERNAL_ESCALATION | FOLLOW_UP_FROM_CLOSED",
    "cutover_origin_mode": "LIVE | CUTOVER_DRY_RUN | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
    "suppress_automation_on_cutover": "boolean?",
    "requester_verification_state": "VERIFIED | UNVERIFIED_PROVISIONAL | OUT_OF_QUOTA_COMPLAINT_ACCEPTED",
    "business_model": "B2B | B2C | PROVISIONAL_UNKNOWN",
    "account_id": "uuid?",
    "contact_id": "uuid?",
    "provisional_contact_id": "uuid?",
    "contract_id": "uuid?",
    "m16_project_id": "uuid?",
    "m16_deliverable_id": "uuid?",
    "m15_campaign_id": "uuid?",
    "parent_ticket_id": "uuid?",
    "m03_conversation_id": "uuid?",
    "m03_source_message_id": "uuid?",
    "origin_occurred_at": "datetime?",
    "opening_elapsed_business_seconds": "integer?",
    "subject": "string(1..300)",
    "description": "string(1..20000)",
    "initial_evidence_asset_version_ids": "uuid[]?",
    "initial_severity": "S1 | S2 | S3?",
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`CreateOrIntakeTicketOutput`):**
```json
{
  "CreateOrIntakeTicketOutput": {
    "ticket_id": "uuid?",
    "ticket_code": "string?",
    "triage_state": "PENDING | TRIAGED",
    "status": "NEW | TRIAGED | IN_PROGRESS | CLOSED | CUTOVER_DRY_RUN_VALIDATED",
    "requester_verification_state": "VERIFIED | UNVERIFIED_PROVISIONAL | OUT_OF_QUOTA_COMPLAINT_ACCEPTED",
    "zero_disclosure_enforced": "boolean",
    "m03_ticket_business_subject_id": "uuid?",
    "origin_occurred_at": "datetime",
    "cutover_origin_mode": "LIVE | CUTOVER_DRY_RUN | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
    "suppress_automation_on_cutover": "boolean",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

**Ví dụ Payload Hợp lệ (`CreateOrIntakeTicket` từ `M03_INBOX_HANDOFF`):**
```json
{
  "idempotency_key": "m11-intake-conv-8f31a290-ep1",
  "request_hash": "9a7d6c4e2b1f0e8a5c3d7b9e1f2a4c6d8e0b2a4c6d8e0f1a3b5c7d9e1f3a5b7c",
  "tenant_id": "11111111-1111-4111-8111-111111111111",
  "workspace_id": "22222222-2222-4222-8222-222222222222",
  "legal_entity_id": "33333333-3333-4333-8333-333333333333",
  "actor_principal_id": "55555555-5555-4555-8555-555555555501",
  "actor_type": "USER",
  "intake_channel": "M03_INBOX_HANDOFF",
  "cutover_origin_mode": "LIVE",
  "suppress_automation_on_cutover": false,
  "requester_verification_state": "VERIFIED",
  "business_model": "B2B",
  "account_id": "44444444-4444-4444-8444-444444444444",
  "contact_id": "55555555-5555-4555-8555-555555555555",
  "contract_id": "66666666-6666-4666-8666-666666666666",
  "m03_conversation_id": "77777777-7777-4777-8777-777777777777",
  "m03_source_message_id": "88888888-8888-4888-8888-888888888888",
  "origin_occurred_at": "2026-11-22T02:15:00Z",
  "subject": "Landing page chiến dịch Black Friday báo lỗi 502",
  "description": "Khách truy cập từ quảng cáo Meta click vào landing page bị lỗi 502 từ 09:10 sáng.",
  "expected_permission_version": 12,
  "correlation_id": "99999999-9999-4999-8999-999999999999"
}
```

---

### 2.3. `C11-P03` — `TriageTicketAndBindEntitlement` (`Command RW — S1/S2/S3 Triage, CAS Claim & Fail-Closed Entitlement Snapshot`)

- **Mục đích:** Phân loại yêu cầu (`triage_state = 'TRIAGED'`), bắt buộc gán `NOT NULL` cho `severity IN ('S1', 'S2', 'S3')`, `internal_priority IN ('P0', 'P1', 'P2')`, `impact_level`, `urgency_level`, `request_type` khi `operation = 'TRIAGE_AND_BIND'` (`422 SEVERITY_REQUIRED_AFTER_TRIAGE`; cho phép `nullable` khi `operation IN ('VERIFY_PROVISIONAL_REQUESTER', 'REASSIGN_OWNER_OR_QUEUE', 'CLAIM_FROM_QUEUE')` theo `GM4-03`), xác minh nâng cấp danh tính từ `UNVERIFIED_PROVISIONAL -> VERIFIED` (sau khi đối chiếu `C01-P04 BindOrVerifyIdentityEvidence` / `C01-P03 CheckContactAccountRole`), phân công theo bất biến `owner_id XOR queue_id` (`M16.Work_Queues` với khóa CAS chống hai agent bấm nhận cùng lúc `409 TICKET_CLAIM_CONFLICT` `OC04`), chụp bản ghi bất biến `Ticket_Entitlement_Bindings` (`Nhóm C`) từ `C08-P01 QueryAuthorizedContractContext` (tự động ép `sla_policy_status = 'PROVISIONAL_DEFAULT_INTERNAL'` và `is_24x7_authorized = false` khi `O02` hoặc `O08b` tại `GAP-M11-01` còn `DRAFT`), và kích hoạt đồng hồ `FRT` + `RESOLUTION` trong `Ticket_SLA_Clocks`.

**Input Payload Schema (`TriageTicketAndBindEntitlementInput`):**
```json
{
  "TriageTicketAndBindEntitlementInput": {
    "operation": "TRIAGE_AND_BIND | CLAIM_FROM_QUEUE | REASSIGN_OWNER_OR_QUEUE | VERIFY_PROVISIONAL_REQUESTER",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "actor_type": "USER | SERVICE_PRINCIPAL",
    "ticket_id": "uuid",
    "expected_row_version": "integer (bigint)",
    "expected_permission_version": "integer",
    "severity": "S1 | S2 | S3?",
    "internal_priority": "P0 | P1 | P2?",
    "impact_level": "SINGLE_USER | DEPARTMENT_OR_CAMPAIGN | TENANT_OR_REVENUE_CRITICAL?",
    "urgency_level": "LOW | MEDIUM | HIGH | IMMEDIATE?",
    "request_type": "SUPPORT_QUESTION | SERVICE_INCIDENT | DELIVERABLE_DEFECT | SCOPE_CHANGE_REQUEST | BILLING_INVOICE_DISPUTE | REFUND_CREDIT_REQUEST | PRIVACY_SECURITY_CONCERN?",
    "verified_contact_id": "uuid?",
    "verified_account_id": "uuid?",
    "c01_verification_evidence_ref": "uuid?",
    "contract_id": "uuid?",
    "owner_id": "uuid?",
    "queue_id": "uuid?",
    "publish_to_client_workspace": "boolean?",
    "incident_group_key": "string?",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`TriageTicketAndBindEntitlementOutput`):**
```json
{
  "TriageTicketAndBindEntitlementOutput": {
    "ticket_id": "uuid",
    "triage_state": "PENDING | TRIAGED",
    "status": "NEW | TRIAGED | IN_PROGRESS",
    "severity": "S1 | S2 | S3?",
    "requester_verification_state": "VERIFIED | UNVERIFIED_PROVISIONAL | OUT_OF_QUOTA_COMPLAINT_ACCEPTED",
    "entitlement_binding_id": "uuid?",
    "sla_policy_status": "CONTRACT_COMMITTED_ACTIVE | PROVISIONAL_DEFAULT_INTERNAL | OUT_OF_QUOTA_ADVISORY",
    "is_24x7_authorized": "boolean",
    "calendar_calc_status": "ACTIVE_CALENDAR | PENDING_CALENDAR",
    "frt_due_at": "datetime?",
    "resolution_due_at": "datetime?",
    "owner_id": "uuid?",
    "queue_id": "uuid?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.4. `C11-P04` — `RecordTicketInteractionAndManageSlaClock` (`Command RW — Scoped Reply, WallClock Update Promise & Anti-Gaming Wait Guard`)

- **Mục đích:** Ghi nhận tương tác khách hàng/nội bộ và bằng chứng `M23.Asset_Versions (CLEAN)` vào `Ticket_Interactions_And_Evidence` (bảo toàn tách biệt `occurred_at` và `received_at` để phản ánh trung thực độ trễ kênh ngoài khi có outage mà không quy oan lỗi vi phạm nội bộ cho Agent `CX-U08`, đồng thời chặn `409 STALE_ROW_VERSION` khi người cũ bấm gửi từ tab trình duyệt cũ sau lúc chuyển ca `CX-U09`), gửi phản hồi thực chất cho khách qua `C03-P03 SendScopedMessageFromDomain (caller_module = 'M11_SUPPORT')` đính đúng `ticket_business_subject_id` (chặn trả lời hỏi giá/báo giá hoặc nhầm `Deal B` / `Ticket B` làm dừng SLA khiếu nại `M11-AC01`, `CX-U05`, `INT04`, `CX-U23`, `WF-U02`, `RV01` và chặn tin tự động/ghi chú nội bộ làm dừng SLA `OC10`, `CX-U04`), neo cứng `NRT` vào tin chưa trả lời đầu tiên của khách (`M11-AC02`, `INT05`), đặt lời hứa `Ticket_Update_Promises` chạy theo **`WallClock`** tuyệt đối (`CX-U06`), kiểm soát chặt chuyển sang `WAITING_CUSTOMER` (từ chối `422 INTERNAL_WORK_CANNOT_PAUSE_CUSTOMER_SLA` khi `has_blocking_internal_work = true` hoặc thiếu câu hỏi cụ thể gửi khách `RV13`), và ghi nhận ngoại lệ SLA có phê duyệt `M23-F04` (`TICKET_SLA_EXCEPTION_OVERRIDE`).

**Input Payload Schema (`RecordTicketInteractionAndManageSlaClockInput`):**
```json
{
  "RecordTicketInteractionAndManageSlaClockInput": {
    "operation": "SEND_SCOPED_CUSTOMER_REPLY | ADD_INTERNAL_NOTE_OR_EVIDENCE | RECORD_PORTAL_OR_FORM_CUSTOMER_REPLY | ENTER_WAITING_CUSTOMER | SET_OR_FULFILL_UPDATE_PROMISE | APPLY_APPROVED_SLA_OVERRIDE",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT",
    "ticket_id": "uuid",
    "expected_row_version": "integer (bigint)",
    "expected_permission_version": "integer",
    "interaction_visibility": "PUBLIC_CUSTOMER | INTERNAL_NOTE",
    "is_automated_acknowledgement": "boolean",
    "contains_unapproved_financial_commitment": "boolean",
    "target_business_subject_id": "uuid?",
    "m03_conversation_id": "uuid?",
    "occurred_at": "datetime?",
    "received_at": "datetime?",
    "body_text": "string(1..20000)?",
    "attachment_asset_version_ids": "uuid[]?",
    "has_blocking_internal_work": "boolean?",
    "waiting_for_customer_prompt_summary": "string(1..1000)?",
    "update_promise_payload?": {
      "promised_update_due_at": "datetime",
      "promise_owner_id": "uuid",
      "promise_note": "string(1..500)"
    },
    "m23_sla_override_decision_id": "uuid?",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`RecordTicketInteractionAndManageSlaClockOutput`):**
```json
{
  "RecordTicketInteractionAndManageSlaClockOutput": {
    "ticket_id": "uuid",
    "interaction_id": "uuid?",
    "ticket_status": "IN_PROGRESS | WAITING_CUSTOMER | WAITING_INTERNAL_DEPENDENCY",
    "sla_clock_effect": "NONE_INTERNAL_OR_AUTO_ACK | DISPATCHED_AWAITING_C03_RECEIPT | PAUSED_ON_CUSTOMER_WAIT | RESUMED_ON_CUSTOMER_REPLY | OVERRIDE_APPLIED",
    "nrt_anchor_started_at": "datetime?",
    "active_promise_id": "uuid?",
    "promised_update_due_at": "datetime?",
    "c03_dispatched_message_id": "uuid?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.5. `C11-P05` — `OrchestrateTicketResolutionAndRemedy` (`Command RW — Tri-Route Defect / CR / Financial Remedy & Dispute Pause`)

- **Mục đích:** Thực thi định tuyến khắc phục 3 nhánh trên `Ticket_Resolution_Routes` (`BLK-M11-04`, `GM4-03`, `GM4-06`):
  1. **`AGENCY_DEFECT`:** tạo Task sửa lỗi đồng bộ qua `M16.CreateTaskByBusinessKey` (`source_module = 'M11'`, chỉ gắn `typed_links` tới `TICKET / PROJECT / DELIVERABLE`, không gắn `CONTRACT` trần `RV01`; trường hợp assignee thiếu ACL đọc context đích phải truyền `allow_sanitized_fallback = true` kèm `sanitized_approval_ref` đã `APPROVED` trên `M23-F04` theo `C16 BR-W09`, thiếu trả `422 SANITIZED_FALLBACK_NOT_APPROVED`) và cho phép xử lý ngay cả khi `Deliverables.used_revisions >= max_revisions` (`quota_consumed = false`, `CX-U10`, `CEO-U20`, `INT06`); khi `M16.TaskCompleted` bắn về, `M11` chỉ ghi nhận hoàn tất bước kỹ thuật và **tuyệt đối không tự đóng Ticket/SLA** (`INV-05`).
  2. **`COMMERCIAL_CHANGE_REQUEST`:** liên kết sang `M16.Project_Change_Requests` $\rightarrow$ báo giá/phụ lục `M07/M08` giữ nguyên truy vết `source_ticket_id` (`CX-U11`, `U13`).
  3. **`FINANCIAL_REMEDY_OR_DISPUTE`:** với bật tranh chấp hóa đơn (`sub_action = 'RAISE_INVOICE_DISPUTE'`, `SL04+`), `M11` ủy quyền qua `SERVICE_PRINCIPAL (M11)` gọi đồng bộ `M09.LinkExternalInvoiceOrClassifyShortfall` (`C09-P04` `operation = 'RECORD_OR_RESOLVE_INVOICE_DISPUTE'`, truyền đủ `obligation_id`, `expected_obligation_row_version` tra từ `C09-P01`, `posting_date`, `currency_code`, `external_invoice_id` dạng chuỗi mã hóa đơn ERP `string(1..120)`, `dispute_reason` ánh xạ vào `C09-P04.reason` và `dispute_active = true` $\rightarrow$ bật `dunning_paused_by_dispute = true` tạm dừng nhắc nợ tự động nhưng bảo toàn nợ gốc `CEO-U24`; riêng `RESOLVE_INVOICE_DISPUTE` đặt `dispute_active = false` bắt buộc actor `FINANCE_ACCOUNTING` / `FINANCE_APPROVER`); với đề xuất hoàn tiền/service credit (`GAP-M11-02`), do bảng `Ticket_Remedy_Proposals` được lùi sang **`P2 / Post-SL07`** (`ENABLE_M11_REMEDY_LEDGER_SL07 = OFF`), các thao tác `SUBMIT_REMEDY_PROPOSAL` và **`RECORD_FINANCE_REMEDY_RESERVATION` vận hành trực tiếp trên `Ticket_Resolution_Routes` xuyên suốt `SL04–SL07`** (hoặc phối hợp qua `M12.Recovery_Promises_And_Remedies`), bắt buộc qua `M23.EvaluateApprovalMatrix` (`TICKET_REMEDY_PROPOSAL_APPROVAL`, `Maker != Checker`, lưu đủ `m23_approval_request_id` + `m23_approval_decision_id`) $\rightarrow$ `M09.ReserveAndConfirmPaymentRefund` (`C09-P05`), chặn cứng `422 REMEDY_FINANCE_APPROVAL_REQUIRED` nếu gửi thông điệp hứa hoàn tiền cho khách khi chưa có quyết định phê duyệt và giữ chỗ của Finance (`M11-AC04`, `CX-U16`).

**Input Payload Schema (`OrchestrateTicketResolutionAndRemedyInput`):**
```json
{
  "OrchestrateTicketResolutionAndRemedyInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "actor_type": "USER | SERVICE_PRINCIPAL",
    "ticket_id": "uuid",
    "expected_row_version": "integer (bigint)",
    "expected_permission_version": "integer",
    "route_branch": "AGENCY_DEFECT | COMMERCIAL_CHANGE_REQUEST | FINANCIAL_REMEDY_OR_DISPUTE",
    "defect_task_payload?": {
      "m16_project_id": "uuid?",
      "m16_deliverable_id": "uuid?",
      "assignment_mode": "DIRECT_AUTO_ACCEPT | OFFER_ACCEPT | QUEUE_POOL",
      "assignee_user_id": "uuid?",
      "queue_id": "uuid?",
      "priority": "LOW | NORMAL | HIGH | URGENT",
      "priority_reason": "string(1..500)?",
      "title": "string(1..255)",
      "completion_criteria": "string(1..5000)",
      "due_at": "datetime?",
      "allow_sanitized_fallback": "boolean?",
      "sanitized_approval_ref": "uuid?"
    },
    "commercial_cr_payload?": {
      "m16_project_cr_id": "uuid?",
      "scope_change_summary": "string(1..2000)"
    },
    "financial_remedy_or_dispute_payload?": {
      "sub_action": "RAISE_INVOICE_DISPUTE | RESOLVE_INVOICE_DISPUTE | SUBMIT_REMEDY_PROPOSAL | RECORD_FINANCE_REMEDY_RESERVATION",
      "obligation_id": "uuid?",
      "expected_obligation_row_version": "integer (bigint)?",
      "posting_date": "date?",
      "external_invoice_record_id": "uuid?",
      "external_invoice_id": "string(1..120)?",
      "dispute_reason": "string?",
      "remedy_type": "REFUND_CASH | SERVICE_CREDIT_NEXT_CYCLE | FEE_WAIVER_PROPOSAL?",
      "currency_code": "char(3)?",
      "proposed_amount": "decimal_string?",
      "evidence_asset_version_ids": "uuid[]?",
      "m23_approval_request_id": "uuid?",
      "m23_approval_decision_id": "uuid?",
      "m09_refund_reservation_id": "uuid?",
      "publish_commitment_to_customer": "boolean"
    },
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`OrchestrateTicketResolutionAndRemedyOutput`):**
```json
{
  "OrchestrateTicketResolutionAndRemedyOutput": {
    "ticket_id": "uuid",
    "resolution_route_id": "uuid",
    "route_branch": "AGENCY_DEFECT | COMMERCIAL_CHANGE_REQUEST | FINANCIAL_REMEDY_OR_DISPUTE",
    "route_status": "DISPATCHED | IN_EXECUTION | FINANCE_PENDING_APPROVAL | FINANCE_RESERVED_OR_APPROVED | COMPLETED | REJECTED",
    "spawned_c16_task_id": "uuid?",
    "quota_consumed_for_defect": "boolean?",
    "linked_m16_project_cr_id": "uuid?",
    "dunning_paused_by_dispute": "boolean?",
    "remedy_proposal_id": "uuid?",
    "customer_commitment_unlocked": "boolean",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.6. `C11-P06` — `ResolveVerifyCloseOrReopenTicket` (`Command RW — Evidence-Backed Resolve, Anti-Silent S1 Close & Carryover Reopen`)

- **Mục đích:** Chuyển Ticket sang `RESOLVED` (bắt buộc `resolution_code`, `resolution_summary` và bằng chứng `M23 CLEAN` cho `S1` / `AGENCY_DEFECT` `FR18`, `M11-F06`), chốt `CLOSED` tách bạch `closure_outcome IN ('VERIFIED_BY_CUSTOMER', 'CLOSED_NO_RESPONSE', 'DUPLICATE_MERGED')` (cấm tuyệt đối `CLOSED_NO_RESPONSE` đối với `severity = 'S1'` bằng cả logic ứng dụng lẫn DB `CHECK` `422 S1_SILENT_AUTO_CLOSE_FORBIDDEN` `FR18`), niêm phong `Ticket_SLA_Ledger` kèm phát `M11.TicketClosed` mang `survey_dedup_key` (`varchar(200)`) sang `M12` (`CX-U13`), và xử lý `REOPEN_TICKET`: nếu trong `reopen_window_days`, bắt buộc `reopen_reason_code`, cộng nối tiếp `accumulated_elapsed_business_seconds` (`Carryover`, chỉ còn đúng phần thời gian còn lại `target - elapsed`) và bảo toàn bất biến `was_ever_breached = true` (`M11-AC03`, `U14`); nếu quá cửa sổ hoặc sang vấn đề mới thì giữ nguyên Ticket cũ `CLOSED` và mở `Follow-up Ticket` gắn `parent_ticket_id` (`Master L2684`).

**Input Payload Schema (`ResolveVerifyCloseOrReopenTicketInput`):**
```json
{
  "ResolveVerifyCloseOrReopenTicketInput": {
    "operation": "MARK_RESOLVED | VERIFY_AND_CLOSE | REOPEN_OR_SPAWN_FOLLOWUP",
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "client_workspace_id": "uuid?",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "actor_type": "USER | SERVICE_PRINCIPAL | PORTAL_CLIENT",
    "ticket_id": "uuid",
    "expected_row_version": "integer (bigint)",
    "expected_permission_version": "integer",
    "resolution_code": "FIXED_DEFECT | WORKAROUND_ACCEPTED | CHANGE_QUOTED_SEPARATELY | BILLING_CLARIFIED_OR_ADJUSTED | DUPLICATE | CANNOT_REPRODUCE?",
    "resolution_summary": "string(1..5000)?",
    "resolution_evidence_asset_version_ids": "uuid[]?",
    "closure_outcome": "VERIFIED_BY_CUSTOMER | CLOSED_NO_RESPONSE | DUPLICATE_MERGED?",
    "reopen_reason_code": "FIX_FAILED_REGRESSION | INCOMPLETE_RESOLUTION | CUSTOMER_REJECTED_RESOLUTION | NEW_RELATED_ISSUE?",
    "reopen_comment": "string(1..2000)?",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`ResolveVerifyCloseOrReopenTicketOutput`):**
```json
{
  "ResolveVerifyCloseOrReopenTicketOutput": {
    "ticket_id": "uuid",
    "status": "RESOLVED | CLOSED | REOPENED",
    "closure_outcome": "VERIFIED_BY_CUSTOMER | CLOSED_NO_RESPONSE | DUPLICATE_MERGED?",
    "reopen_disposition": "CARRYOVER_REOPENED_SAME_TICKET | SPAWNED_FOLLOW_UP_TICKET?",
    "follow_up_ticket_id": "uuid?",
    "carried_over_elapsed_business_seconds": "integer?",
    "remaining_resolution_target_seconds": "integer?",
    "was_ever_breached": "boolean",
    "survey_dedup_key": "string(1..200)?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.7. `C11-P07` — `CoordinateMajorIncidentAndTransferTicketOwnership` (`Command + Query — Root Incident Dedup, Escalation & M14-F06 2-Phase Handover`)

- **Mục đích:** (1) Gom nhóm Ticket con theo `incident_group_key` (`SL04+`) hoặc hồ sơ sự cố lớn `Major_Incidents` (`SL07` khi `ENABLE_M11_MAJOR_INCIDENTS_SL07 = ON`), tính `deduped_root_incidents_count = COUNT(DISTINCT COALESCE(incident_group_key, ticket_id::text))` đẩy sang `M17.EvaluateCampaignProjectHealthVector` (`C17-P05`) chống nhân bản phạt điểm sức khỏe/bão thông báo (`RV19`) và bật cờ `has_blocking_severe_ticket = true` khóa Upsell (`CMO-U10`); (2) leo thang nghi ngờ rò rỉ PII/bảo mật sang `M20-F08` (`M11.SecurityOrPrivacyIncidentEscalated`, `CX-U12`) hoặc leo thang quản lý sau tối đa `max_auto_reclaim_cycles = 2` vòng thu hồi tự động (`U04`, `GAP-M11-03`, cấm khấu trừ lương/hoa hồng tự động `Master 1.9 HRM`, `L3510`, `ENTITY-L3041`); và (3) phục vụ bàn giao nhân sự/đổi chi nhánh/chuyển ca `2` pha của `M14-F06` (`PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER`, `CEO-U15`, `UC12`, `UC20`, `CX-U09`), ánh xạ `TICKET_OWNER` & `MAJOR_INCIDENT_COMMANDER` vào `c14_bucket_category = 'TICKET'` và `TICKET_PROMISE_OWNER` vào `c14_bucket_category = 'PROMISE'` (`C14 §2.6`), bảo toàn đồng hồ SLA đang chạy, ghi chú bàn giao, không tự chuyển quyền hưởng lịch sử (`CEO-U15`) và tăng `row_version` để chặn gửi đè từ tab cũ (`CX-U09`, `CX-U21`).

**Input Payload Schema (`CoordinateMajorIncidentAndTransferTicketOwnershipInput`):**
```json
{
  "CoordinateMajorIncidentAndTransferTicketOwnershipInput": {
    "mode": "LINK_INCIDENT_GROUP_AND_SYNC_HEALTH | ESCALATE_SECURITY_OR_PRIVACY_INCIDENT | LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP",
    "idempotency_key": "string(1..128)?",
    "request_hash": "char(64)?",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "actor_type": "USER | SERVICE_PRINCIPAL",
    "ticket_ids": "uuid[]?",
    "incident_group_key": "string(1..120)?",
    "major_incident_id": "uuid?",
    "security_escalation_reason": "SUSPECTED_PII_EXPOSURE | SOCIAL_ENGINEERING_ATTEMPT | UNAUTHORIZED_ACCESS_REPORT?",
    "offboarding_case_id": "uuid?",
    "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE | SHIFT_HANDOVER?",
    "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER?",
    "source_subtype": "TICKET_OWNER | MAJOR_INCIDENT_COMMANDER | TICKET_PROMISE_OWNER?",
    "from_principal_id": "uuid?",
    "to_principal_id": "uuid?",
    "expected_row_version_map?": [
      {
        "resource_type": "TICKET | MAJOR_INCIDENT | TICKET_UPDATE_PROMISE",
        "resource_id": "uuid",
        "expected_row_version": "integer (bigint)"
      }
    ],
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`CoordinateMajorIncidentAndTransferTicketOwnershipOutput`):**
```json
{
  "CoordinateMajorIncidentAndTransferTicketOwnershipOutput": {
    "incident_group_key": "string?",
    "major_incident_id": "uuid?",
    "deduped_root_incidents_count": "integer?",
    "has_blocking_severe_ticket": "boolean?",
    "escalated_to_m20_incident": "boolean?",
    "c14_bucket_category": "TICKET | PROMISE?",
    "source_subtype": "TICKET_OWNER | MAJOR_INCIDENT_COMMANDER | TICKET_PROMISE_OWNER?",
    "open_items_count": "integer?",
    "transferred_count": "integer?",
    "sla_clocks_preserved_running": "boolean?",
    "idempotent_replay": "boolean"
  }
}
```

---

## 3. Sự kiện Miền Phát hành & Tiêu thụ (Published & Subscribed Domain Events — `M23-F12` `Lane 2`)

### 3.1. Chuẩn Phong bì Sự kiện Nội bộ (`Event Envelope — ADR-005`)

Mọi sự kiện phát hành từ `M11` ghi vào `M23.Internal_Outbox_Events` (`lane = 'LANE_2_STANDARD_INTERACTIVE'`) trong cùng giao dịch PostgreSQL với bản ghi gốc:

```json
{
  "event_id": "uuid",
  "event_type": "M11.TicketClosed",
  "schema_version": "1.0.0",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "occurred_at": "2026-11-22T15:30:00Z",
  "correlation_id": "uuid",
  "causation_id": "uuid",
  "producer_module": "M11",
  "aggregate_type": "TICKET",
  "aggregate_id": "uuid",
  "aggregate_version": 8,
  "payload": {
    "ticket_id": "88888888-8888-4888-8888-888888888842",
    "ticket_code": "TCK-2026-00042",
    "severity": "S2",
    "closure_outcome": "VERIFIED_BY_CUSTOMER",
    "account_id": "44444444-4444-4444-8444-444444444444",
    "contact_id": "55555555-5555-4555-8555-555555555555",
    "contract_id": "66666666-6666-4666-8666-666666666666",
    "was_ever_breached": false,
    "requester_verification_state": "VERIFIED",
    "survey_eligible": true,
    "survey_dedup_key": "m11-csat:11111111-1111-4111-8111-111111111111:88888888-8888-4888-8888-888888888842:root"
  }
}
```

### 3.2. Danh mục 10 Sự kiện Phát hành (`Published Events`)

| Event Name | Khi phát sinh (`Trigger`) | Payload Trọng yếu (`Key Fields`) | Consumers Bắt buộc |
| :--- | :--- | :--- | :--- |
| `M11.TicketCreatedOrTriaged` | Tạo mới Ticket (`C11-P02`, trừ `HISTORICAL_IMPORT` & `CUTOVER_DRY_RUN`) hoặc hoàn tất phân loại & chụp quyền SLA (`C11-P03`) | `ticket_id`, `ticket_code`, `triage_state`, `status`, `severity`, `request_type`, `requester_verification_state`, `business_model`, `account_id`, `contact_id`, `contract_id`, `m03_ticket_business_subject_id`, `sla_policy_status`, `incident_group_key`, `cutover_origin_mode` | `M01` (Timeline 360 sạch `Zero-Disclosure`), `M03` (`C03`), **`M06` (`C06` — 2-Way Synced Wave 5 — ngữ cảnh tóm tắt/nháp phản hồi sạch `Zero-Disclosure/BOPLA`, cấm hứa hoàn tiền chưa duyệt)**, `M08` (`C08`), `M15` (`C15`), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M11.TicketSlaClockCompletedOrBreached` | Đồng hồ `FRT`, `NRT` hoặc `RESOLUTION` chuyển sang sắp quá hạn (`WARNING`), vi phạm (`BREACHED_OPEN`) hoặc hoàn tất (`COMPLETED_ON_TIME \| COMPLETED_BREACHED`) | `sla_clock_id`, `ticket_id`, `clock_type`, `episode_no`, `verdict`, `anchor_started_at`, `provider_received_at?`, `provider_delay_ms?`, `agent_net_response_seconds?` *(additive `CX-U08` tách độ trễ outage kênh khỏi SLA ròng của Agent)*, `due_at`, `completed_or_breached_at`, `accumulated_elapsed_seconds`, `incident_group_key`, `auto_reclaim_cycle_no` | `M03` (`C03`), `M08`, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05` chống bão theo `incident_group_key`, `M24-F06`) |
| `M11.TicketUpdatePromiseScheduledOrMissed` | Đặt mới, hoàn thành hoặc để lỡ hạn `Ticket_Update_Promises` (`WallClock` `CX-U06`) | `promise_id`, `ticket_id`, `promise_owner_id`, `promised_update_due_at`, `status` (`PENDING \| FULFILLED_ON_TIME \| FULFILLED_LATE \| MISSED_OPEN`), `fulfilled_at` | `M08` (`Customer_Promises` tracking), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M11.TicketResolutionRouteDispatched` | Kích hoạt nhánh khắc phục `AGENCY_DEFECT` (đã gọi đồng bộ `C16.CreateTaskByBusinessKey`), `COMMERCIAL_CHANGE_REQUEST` hoặc `FINANCIAL_REMEDY_OR_DISPUTE` (`C11-P05`) | `resolution_route_id`, `ticket_id`, `route_branch`, `route_status`, `spawned_c16_task_id`, `linked_m16_project_cr_id`, `obligation_id`, `dunning_paused_by_dispute` | **`M04` (`C04` — khoanh nhắc nợ tự động khi `dunning_paused_by_dispute = true` `CEO-U24`)**, `M08`, `M09` (`C09` đồng bộ trạng thái tranh chấp), `M17`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M11.TicketRemedyProposalStatusChanged` | Đề xuất đền bù/hoàn tiền (vận hành trực tiếp trên `Ticket_Resolution_Routes` xuyên `SL04–SL07` hoặc trên `Ticket_Remedy_Proposals` khi bật ở `P2 / Post-SL07`) chuyển trạng thái phê duyệt/giữ chỗ | `remedy_proposal_id?`, `resolution_route_id?`, `ticket_id`, `contract_id`, `remedy_type`, `currency_code`, `proposed_amount`, `status`, `m23_approval_decision_id`, `m09_refund_reservation_id`, `customer_commitment_unlocked` | `M08`, `M09` (`C09`), `M17`, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M23`, `M24` (`M24-F05`, `M24-F06`) |
| `M11.TicketResolvedOrReopened` | Ticket chuyển sang `RESOLVED` hoặc bị mở lại `REOPENED` (`Carryover` giữ `was_ever_breached = true` `M11-AC03`, `U14`) | `ticket_id`, `previous_status`, `new_status`, `resolution_code`, `reopen_reason_code`, `carried_over_elapsed_business_seconds`, `was_ever_breached`, `follow_up_ticket_id` | `M01`, `M03`, **`M06` (`C06` — 2-Way Synced Wave 5 — đồng bộ ngữ cảnh đóng/mở lại Ticket cho Co-Pilot)**, `M08`, `M12` (`C12` — 2-Way Synced Wave 4 — hủy lời mời khảo sát đang chờ khi Ticket mở lại trong grace), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M11.TicketClosed` | Ticket chốt `CLOSED` (`VERIFIED_BY_CUSTOMER \| CLOSED_NO_RESPONSE \| DUPLICATE_MERGED`, cấm `CLOSED_NO_RESPONSE` cho `S1` `FR18`) | `ticket_id`, `ticket_code`, `severity`, `closure_outcome`, `account_id`, `contact_id`, `contract_id`, `was_ever_breached`, `requester_verification_state`, `survey_eligible`, `survey_dedup_key` | `M01`, `M03`, `M08`, `M12` (`C12` — 2-Way Synced Wave 4 — kích hoạt khảo sát CSAT/CES chống gửi lặp qua `survey_dedup_key` `CX-U13`), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F06`) |
| `M11.MajorIncidentOrEscalationUpdated` | Gom/cập nhật sự cố diện rộng (`incident_group_key` / `Major_Incidents`), chạm trần thu hồi `2` vòng (`U04`) hoặc thay đổi cờ chặn Upsell (`CMO-U10`) | `incident_group_key`, `major_incident_id`, `account_id`, `contract_id`, `m15_campaign_id`, `severity`, `affected_tickets_count`, `deduped_root_incidents_count`, `has_blocking_severe_ticket`, `escalated_to_manager_queue` | `M08` (cảnh báo Renewal/Upsell `CMO-U10`), `M12` (`C12` — 2-Way Synced Wave 4 — cách ly/gộp sự cố diện rộng tránh spam khảo sát `S1` & gộp `Recovery_Cases`), `M15` (`C15`), `M17` (`C17-P05` cập nhật `RELATIONSHIP_CX_PULSE` & `upsell_eligible = false` `RV19`), **`M04` (`C04` — chặn Upsell & hủy pre-socket `C19-P07` khi `has_blocking_severe_ticket = true` / `S1` `CMO-U10`, giữ mở tin xử lý Ticket)**, **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F01`, `M24-F05`, `M24-F06`) |
| `M11.SecurityOrPrivacyIncidentEscalated` | Phát hiện nghi vấn lộ dữ liệu chéo khách, giả mạo danh tính `social engineering` hoặc khiếu nại xâm phạm quyền riêng tư (`CX-U12`) | `ticket_id`, `severity`, `security_escalation_reason`, `suspected_account_id`, `suspected_contact_id`, `awareness_at`, `evidence_asset_version_ids[]` | `M20` (`M20-F08` khởi tạo/liên kết `Data_Incidents`), `M23` (`M23-F08` `Security_Anomaly_Alerts`), `M24` (`M24-F05` cảnh báo khẩn `Privacy Owner + Security`) |
| `M11.TicketEscalatedToRecovery` | Ticket mức `S1`, vi phạm SLA nghiêm trọng hoặc mở lại nhiều lần cần quy trình chăm sóc phục hồi khách hàng (`UC09`) | `ticket_id`, `ticket_code`, `severity`, `account_id`, `contact_id`, `contract_id`, `incident_group_key`, `m16_project_id`, `m15_campaign_id`, `m03_conversation_id`, `escalation_trigger` (`S1_CRITICAL \| SLA_BREACHED \| REPEATED_REOPEN \| VIP_COMPLAINT`), `was_ever_breached` | `M12` (`C12` — 2-Way Synced Wave 4 — khởi tạo/gộp `Recovery_Cases` theo `incident_group_key` tại `M12-F05` `RV19`), `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |

### 3.3. Sự kiện Tiêu thụ (`Subscribed Events`)

| Sự kiện Nguồn (`Producer.Event`) | Hành vi Xử lý Idempotent tại `M11` |
| :--- | :--- |
| `M01.IdentityLinked`, `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` | Cập nhật tham chiếu `contact_id` / `account_id` trên các `Tickets` đang mở (bảo toàn bất biến các dòng `Nhóm C` đã ghi); đánh giá lại quyền truy cập `PORTAL_CLIENT` và nâng cấp trạng thái xác minh nếu đã gắn `c01_verification_evidence_ref` hợp lệ (`FR02`). |
| `M03.ConversationTriaged`, `M03.MessageReceived`, `M03.ResponseTargetCompleted`, `M03.ResponseTargetBreached`, `M03.MessageDeliveryOrReadRecorded` | Khi `M03.ConversationTriaged` chuyển sang nhánh hỗ trợ, kế thừa đúng `origin_occurred_at` của `TRIAGE_PLACEHOLDER` (`Zero Split-Brain`); khi `M03.MessageReceived` gắn `ticket_business_subject_id`, lưu nguyên vẹn `occurred_at` / `received_at` (`CX-U08`), nếu Ticket đang `WAITING_CUSTOMER` thì đánh thức sang `IN_PROGRESS` + mở `NRT` neo tại tin đầu tiên chưa đáp (`M11-AC02`, `INT05`); chỉ dừng đồng hồ `FRT/NRT` khi nhận `M03.ResponseTargetCompleted` khớp đúng `ticket_business_subject_id` (`M11-AC01`, `CX-U05`, `INT04`, `CX-U23`, `OC10`, `RV01`). |
| `M08.ContractActivated`, `M08.OrderScheduleCommitted`, `M08.DeliveryHandoffUpdated`, `M08.StartAuthorizationUpdated`, `M08.ContractCancelledOrTerminated` | Đồng bộ ngữ cảnh hợp đồng/phụ lục CR vừa ký (`Addendum ACTIVE` mở khóa nhánh `COMMERCIAL_CHANGE_REQUEST`); khi nhận `M08.ContractCancelledOrTerminated`, đóng dấu cảnh báo trên Ticket đang mở và cập nhật quyền SLA tiếp nhận hậu chấm dứt hợp đồng. |
| `M09.ObligationCreatedOrAdjusted`, `M09.InvoiceAllocationLinked`, `M09.RefundReservedOrConfirmed` | Đồng bộ kết quả xử lý tranh chấp hóa đơn (`dunning_paused_by_dispute` `CEO-U24`) và kết quả giữ chỗ/chi hoàn tiền từ `M09` (`Refund_Reservations`): chỉ khi nhận trạng thái đã giữ chỗ/duyệt hợp lệ mới mở khóa `customer_commitment_unlocked = true` trên `Ticket_Resolution_Routes` (và `Ticket_Remedy_Proposals` khi bật ở `P2 / Post-SL07`) (`M11-AC04`, `CX-U16`). |
| `M12.FeedbackRecorded`, `M12.SurveyInvitationLifecycleUpdated`, `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryRemedyProposalUpdated`, `M12.RecoveryCaseVerifiedOrClosed` | Đồng bộ read-only ngữ cảnh phản hồi CSAT/CES gắn `m11_ticket_id`, trạng thái lời mời khảo sát (`survey_dedup_key`), ca `Recovery_Cases`, đề xuất khắc phục & trạng thái `allow_callback` / `OUTBOUND_SUPPRESSED_REFUSED_CALLBACK` (`CX-U15`) lên hồ sơ Ticket để tránh gọi làm phiền khách đã từ chối; **tuyệt đối không tự động đóng hoặc mở lại Ticket khi thiếu thao tác xác nhận `C11-P06` (`INV-05`, `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`, `DEC-20261123-WAVE4-GRILL-ME`)** ([C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)). |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | Chống dùng quyền cũ (`ADR-003`); khi nhân sự nghỉ việc/đổi chi nhánh/đổi ca (`CEO-U15`, `UC12`, `UC20`, `CX-U09`), chuyển nguyên tử `Tickets`/`Major_Incidents` sang Custodian/Successor thuộc bucket `TICKET` và `Ticket_Update_Promises` thuộc bucket `PROMISE` có audit đầy đủ mà **không tự chuyển quyền hưởng lịch sử, không reset đồng hồ SLA đang chạy** và không tự động đóng Ticket (`CX-U21`). |
| `M15.CampaignLifecycleTransitioned` | Ghi nhận bối cảnh chiến dịch `LIVE` / `PAUSED` gắn với Ticket sự cố quảng cáo/landing page (`m15_campaign_id`) để hỗ trợ gom nhóm `incident_group_key`. |
| `M16.TaskCreated`, `M16.TaskDeadlineOrAssignmentChanged`, `M16.TaskLifecycleOrStageChanged`, `M16.TaskCompleted`, `M16.DeliverableReworkRequested` | Cập nhật tiến độ Task sửa lỗi kỹ thuật trên `Ticket_Resolution_Routes` và đồng bộ vòng trả sửa `DEFECT` (`CX-U10`, `INT06`); khi nhận `M16.TaskCompleted` (`does_not_close_ticket_sla = true`), chuyển bước kỹ thuật sang hoàn tất để Agent kiểm tra phản hồi khách nhưng **tuyệt đối không tự đóng Ticket hay dừng đồng hồ `RESOLUTION`** (`INV-05`). *(Đã kiểm chứng `5/5` sự kiện `M16.*` trên đều đã liệt kê `M11` tại `C16 §3.2`.)* |
| `M17.MediaFundingStatusChanged`, `M17.CampaignProjectHealthUpdated` | Đồng bộ bối cảnh tạm dừng quỹ Media (`SUSPENDED`) khi khách gửi khiếu nại "tại sao quảng cáo dừng chạy" và đối chiếu trạng thái vector sức khỏe `RELATIONSHIP_CX_PULSE`. |
| `M20.EndpointSuppressed`, `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `M20.DataIncidentEscalated` | Cảnh báo kênh bị chặn DNC/Hard-Bounce (`OC17`) để chuyển kênh phản hồi hợp pháp cho giao dịch hỗ trợ đang mở; đồng bộ `active_legal_hold_ids uuid[]` trên toàn bộ `7` bảng `Nhóm A` và chạy scrub PII đa chủ thể `INV-27` (`Lane 3 SELECT ... FOR UPDATE`) trên `Tickets` & `Ticket_Interactions_And_Evidence`; khóa cứng hồ sơ liên quan khi nhận `M20.DataIncidentEscalated`. |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | Đồng bộ quyết định duyệt `TICKET_REMEDY_PROPOSAL_APPROVAL` và `TICKET_SLA_EXCEPTION_OVERRIDE`; cách ly tệp bằng chứng nếu `M23.AssetScanStatusUpdated` báo `INFECTED` (`INV-11`); đóng/mở an toàn `ENABLE_M11_MAJOR_INCIDENTS_SL07` (`SL07`) & `ENABLE_M11_REMEDY_LEDGER_SL07` (lùi sang `P2 / Post-SL07`) (`RV20`). |

---

## 4. Ma trận Kiểm thử Hợp đồng (`Contract Test Matrix` — `C11-T01..C11-T14`)

> **Trạng thái kiểm chứng hiện tại (`Documentation-Only`):** Toàn bộ ca kiểm thử hợp đồng dưới đây đều ở trạng thái **`Not Run`**.

| Mã Test | Cổng / Sự kiện | Kịch bản Kiểm thử & Kỳ vọng Hợp đồng (`Expected Semantics`) | Kết quả Kỳ vọng (`HTTP / Event`) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `C11-T01` | `C11-P01` & `C11-P02` (`Zero-Disclosure & B2C Intake`) | (a) Người gửi lạ khai tên công ty VIP tạo Ticket ở `UNVERIFIED_PROVISIONAL` (`CX-U12`) $\rightarrow$ nhận mã biên nhận nhưng gọi `C11-P01` chỉ nhận `UNVERIFIED_PROVISIONAL_RECEIPT_ONLY`, không lộ bất kỳ hợp đồng/tài sản/PII nào trước khi qua `C01-P04`; (b) Khách lẻ `B2C` (`account_id = null, contact_id NN` `U05`) hoặc khách hết quota (`OUT_OF_QUOTA_COMPLAINT_ACCEPTED`) vẫn mở được Ticket hợp lệ. | `200 OK` (`Zero-Disclosure`) | `Not Run` |
| `C11-T02` | `C11-P03` (`S1/S2/S3 Triage, CAS Claim & Fail-Closed SLA`) | (a) Chuyển `TRIAGE_AND_BIND` thiếu `severity` bị chặn `422 SEVERITY_REQUIRED_AFTER_TRIAGE`, còn `VERIFY_PROVISIONAL_REQUESTER` / `CLAIM_FROM_QUEUE` cho phép `severity` nullable; (b) Hai agent cùng gọi `CLAIM_FROM_QUEUE` với cùng `expected_row_version` $\rightarrow$ `1` người thành công, người thứ hai nhận `409 TICKET_CLAIM_CONFLICT` (`OC04`); (c) Khi `O02` hoặc `O08b` (`GAP-M11-01`) đang `DRAFT`, `Ticket_Entitlement_Bindings` tự khóa `PROVISIONAL_DEFAULT_INTERNAL` và `is_24x7_authorized = false`. | `422` / `409` / `200 OK` | `Not Run` |
| `C11-T03` | `C11-P02` & `C11-P04` (`M03 Origin Inheritance, Outage Delay & Subject-Scoped Reply`) | (a) Chuyển hội thoại `M03` lúc `09:00` thành Ticket lúc `09:12` $\rightarrow$ `FRT` kế thừa `origin_occurred_at = 09:00` (`Zero Split-Brain`) và bảo toàn tách biệt `occurred_at` / `received_at` khi tin đến trễ sau outage kênh (`CX-U08`); (b) Trong cùng hội thoại đa chủ đề (`UC22`, `RV01`), Agent trả lời câu hỏi báo giá (`CX-U05`, `INT04`), gắn tin vào `Deal B` (khác `ticket_business_subject_id` của `Ticket A`), gửi ghi chú nội bộ (`INTERNAL_NOTE` `CX-U04`) hoặc bot gửi auto-ack (`OC10`) $\rightarrow$ đồng hồ `FRT/NRT` của `Ticket A` **không dừng** (`M11-AC01`, `CX-U23`, `WF-U02`). | `200 OK` / `422` (SLA vẫn chạy) | `Not Run` |
| `C11-T04` | `C11-P04` (`Burst NRT Anchor & WallClock Promise`) | (a) Khách nhắn liên tiếp `5` tin lúc `10:00, 10:02, 10:05, 10:08, 10:10` khi chưa có phản hồi $\rightarrow$ `NRT` giữ cố định `anchor_started_at = 10:00` (`M11-AC02`, `INT05`); (b) Hẹn cập nhật `Ticket_Update_Promises` lúc `18:00` chạy theo **`WallClock`** tuyệt đối xuyên giờ nghỉ, quá `18:00` phát `M11.TicketUpdatePromiseScheduledOrMissed (MISSED_OPEN)` (`CX-U06`). | `200 OK` + Event | `Not Run` |
| `C11-T05` | `C11-P04` (`Anti-Gaming WAITING_CUSTOMER Guard — RV13`) | Agent chỉ nhắn câu giữ chỗ "Để bên em kiểm tra nội bộ" rồi gọi `ENTER_WAITING_CUSTOMER` khi `has_blocking_internal_work = true` hoặc thiếu câu hỏi cụ thể cho khách $\rightarrow$ bị từ chối `422 INTERNAL_WORK_CANNOT_PAUSE_CUSTOMER_SLA` và buộc đặt `Ticket_Update_Promises` (`RV13`). | `422 INTERNAL_WORK_CANNOT_PAUSE_CUSTOMER_SLA` | `Not Run` |
| `C11-T06` | `C11-P05` (`Defect Zero-Quota Override, BR-W09 & TaskCompleted Non-Closure`) | (a) Định tuyến `AGENCY_DEFECT` khi `Deliverables.used_revisions == max_revisions` vẫn đẻ thành công Task sửa lỗi qua `C16.CreateTaskByBusinessKey` (`quota_consumed = false`, `typed_links` không chứa `CONTRACT` trần `CX-U10`, `CEO-U20`, `INT06`; bật `allow_sanitized_fallback = true` thiếu `sanitized_approval_ref` bị chặn `422 SANITIZED_FALLBACK_NOT_APPROVED` `BR-W09`); (b) Nhận `M16.TaskCompleted` không tự chuyển Ticket sang `RESOLVED/CLOSED` (`INV-05`). | `200 OK` / `422` (`Ticket` giữ `IN_PROGRESS`) | `Not Run` |
| `C11-T07` | `C11-P05` (`Commercial CR Handoff & Financial Remedy Gate`) | (a) Yêu cầu ngoài SOW định tuyến sang `COMMERCIAL_CHANGE_REQUEST` gắn `m16_project_cr_id` (`CX-U11`, `U13`); (b) Gửi phản hồi hoặc mở khóa cam kết hoàn tiền trên `Ticket_Resolution_Routes` (`RECORD_FINANCE_REMEDY_RESERVATION`) khi chưa qua duyệt `M23-F04` + giữ chỗ `C09-P05` (hoặc nhập `VND` lẻ thập phân) $\rightarrow$ bị chặn cứng `422 REMEDY_FINANCE_APPROVAL_REQUIRED` / `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT` (`M11-AC04`, `CX-U16`, `DB04`). | `422` / `200 OK` | `Not Run` |
| `C11-T08` | `C11-P05` (`Invoice Dispute Dunning Pause — CEO-U24`) | Khách khiếu nại sai số liệu hóa đơn $\rightarrow$ `C11-P05 (RAISE_INVOICE_DISPUTE)` truyền `dispute_reason` gọi `C09-P04` bật `dunning_paused_by_dispute = true` tạm dừng nhắc nợ tự động trên khoản đang tranh chấp nhưng giữ nguyên công nợ gốc. | `200 OK` + `M11.TicketResolutionRouteDispatched` | `Not Run` |
| `C11-T09` | `C11-P06` (`S1 Silent Close Ban & Survey Dedup Key`) | (a) Gọi `VERIFY_AND_CLOSE` với `closure_outcome = 'CLOSED_NO_RESPONSE'` trên Ticket `severity = 'S1'` bị chặn bởi cả app và DB `CHECK` (`422 S1_SILENT_AUTO_CLOSE_FORBIDDEN` `FR18`); (b) Đóng hợp lệ phát `M11.TicketClosed` mang đủ `account_id`, `contact_id`, `contract_id`, `requester_verification_state`, `survey_eligible` & `survey_dedup_key` tất định cho `M12` (`CX-U13`). | `422` / `200 OK` + `M11.TicketClosed` | `Not Run` |
| `C11-T10` | `C11-P06` (`Carryover Reopen & Historical Breach Immutability`) | Ticket có hạn `RESOLUTION = 240p`, đã tiêu thụ `180p` (hoặc đã từng `was_ever_breached = true`) rồi đóng; khách `REOPEN` trong `reopen_window_days` $\rightarrow$ bắt buộc `reopen_reason_code`, cộng nối tiếp `180p` (`remaining = 60p`) và giữ bất biến `was_ever_breached = true` (`M11-AC03`, `U14`); quá cửa sổ sinh `Follow-up Ticket` gắn `parent_ticket_id`. | `200 OK` + `M11.TicketResolvedOrReopened` | `Not Run` |
| `C11-T11` | `C11-P07` (`Root Incident Dedup, Upsell Gate, Security Escalation & Handover`) | (a) `15` Ticket con chung `incident_group_key` đẩy sang `C17-P05` đúng `deduped_root_incidents_count = 1` (`RV19`), phát `M11.TicketEscalatedToRecovery` mang kèm `incident_group_key` sang `M12`, kèm `has_blocking_severe_ticket = true` khóa Upsell (`CMO-U10`); (b) Nghi lộ PII phát `M11.SecurityOrPrivacyIncidentEscalated` sang `M20-F08` (`CX-U12`); (c) Bàn giao `M14-F06` ánh xạ đúng bucket `TICKET` & `PROMISE` có audit, không tự chuyển quyền hưởng lịch sử và không làm đứt đồng hồ SLA (`CEO-U15`, `UC20`, `CX-U21`). | `200 OK` + Events | `Not Run` |
| `C11-T12` | `C11-P02` (`Cutover OC09/INT01`), Feature Flags (`RV20`) & `M20` (`INV-27`) | (a) Ở `SL04` gọi tính năng bảng `Major_Incidents` (`SL07`) hoặc `Ticket_Remedy_Proposals` (`P2 / Post-SL07`) trả `422 CAPABILITY_DISABLED`; (b) `CUTOVER_DRY_RUN` kiểm đối soát không ghi DB; nạp `HISTORICAL_IMPORT` đóng băng `FROZEN_HISTORICAL` không bắn SLA/survey giả (`INT01`, `OC09`), còn `CUTOVER_INFLIGHT` nạp đúng `opening_elapsed_business_seconds` kèm `suppress_automation_on_cutover`; (c) Nhận `2` lệnh `M20.SubjectErasureExecuted` liên tiếp trên `Tickets` / `Ticket_Interactions_And_Evidence` ngoài `Legal_Hold` chạy `Lane 3 SELECT ... FOR UPDATE` scrub đủ cả `2` chủ thể theo `redacted_deletion_ledger_ids[]`, bảo toàn `content_sha256` gốc (`INV-27`). | `422` / `200 OK` | `Not Run` |
| `C11-T13` | `C11-P02..P07` (`Idempotent Replay — 200 OK`) | Gửi lại bất kỳ lệnh ghi nào với cùng `(tenant_id, workspace_id, idempotency_key)` và cùng `request_hash` $\rightarrow$ trả nguyên kết quả cũ với `idempotent_replay = true`, không sinh trùng dòng `Nhóm C` hay sự kiện Outbox (`INV-28`). | `200 OK` | `Not Run` |
| `C11-T14` | `C11-P02..P07` (`Hash Mismatch & Stale Shift Tab — 409 Conflict`) | Gửi lại cùng `idempotency_key` nhưng khác `request_hash`, hoặc người cũ bấm gửi từ tab cũ khi `expected_row_version` đã tăng sau chuyển ca (`CX-U09`) $\rightarrow$ từ chối tức thì không ghi đè (`INV-09`, `INV-28`). | `409 IDEMPOTENCY_PAYLOAD_MISMATCH` / `409 STALE_ROW_VERSION` | `Not Run` |
