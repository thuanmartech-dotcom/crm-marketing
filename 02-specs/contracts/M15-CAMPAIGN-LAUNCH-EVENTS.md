# Public Contract: M15 — Brief, Strategy, IMC Plan, 5-Aspect Approvals, Launch Gate & Sanitized Learning (`C15`)

> **Tài liệu này là Public Contract ranh giới giữa `M15` (`Brief, Chiến lược, Kế hoạch IMC & Phê duyệt Launch`) và toàn bộ các module tiêu thụ.** Mọi thay đổi phá vỡ chữ ký hoặc semantics sau khi đóng băng bề mặt phải đi qua OpenSpec Change Proposal tại `02-specs/changes/` và giữ tương thích ngược SemVer.

- **Contract ID:** `CONTRACT-M15-CAMPAIGN-LAUNCH-EVENTS-v1.0`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `3/3` cụm Wave 4 tại Phiên 2 ngày `2026-11-23` theo `DEC-20261123-WAVE4-GRILL-ME` & `OWNER-SIGNOFF-WAVE4-REVIEWED-20261123` sau Fresh-Context Re-Audit `Model: "inherit"` đạt `0 CRITICAL | 0 HIGH`; kế thừa `DEC-20261122-M15-GRILL-ME` [`BLK-M15-01..05 = Option A`] và `CR-20261123-WAVE4-CLOSING-ALIGNMENT` [`[PENDING-BACKSYNC] = 0`]; các tham số chính sách `GAP-M15-01..03`, `O02`, `O05`, `O06`, `O07` giữ `Fail-Closed` trên `M23.Policy_Versions = DRAFT` kèm `Safe Default Pilot — Fast-Path Aspect Auto-Match` chờ `Luồng C v3`; `Documentation-Only`)*
- **Producer:** `M15` ([M15-BRIEF-STRATEGY-IMC-LAUNCH.md](../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md))
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v3)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `DEC-20261123-WAVE4-GRILL-ME; OWNER-SIGNOFF-WAVE4-REVIEWED-20261123; DEC-20261122-M15-GRILL-ME (BLK-M15-01..05); CR-20261122-M15-CAMPAIGN-ALIGNMENT; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT; DEC-20261206-STEP21-CLARIFY-GATE; CR-20261206-STEP21-M21-M22-ALIGNMENT; ADR-002..010; INV-01..28`
- **Approved_At:** `2026-11-23`
- **Consumers:** `M02` (`Reviewed` — nhận `source_campaign_ref` qua `C02-P01 IntakeLeadFromChannel` cho chiến dịch tự marketing `AGENCY_OWN_ACQUISITION` phục vụ attribution `CAC`), `M07` (`Reviewed (Conditional)` — gọi `C15-P01` xác thực `brief_ref: {brief_id, brief_version_sha256}` & lấy `brief_snapshot_summary` trên `C07-P01..P03`), `M08` (`Reviewed (Conditional)` — cung cấp ngữ cảnh SOW/`Start_Authorizations`/`Customer_Promises` qua `C08-P01` & lắng nghe `M15.StrategyBriefApproved`, `M15.CampaignLifecycleTransitioned`), `M14` (`Reviewed` — ACL `6`-GUC, `PORTAL_CLIENT` Write Port & bàn giao `2` pha `C15-P07`), `M16` (`Reviewed` — nhận `C16.CreateTaskByBusinessKey` cho xác minh baseline `UNKNOWN`, bật kênh Launch, tắt kênh Pause/Kill-Switch & đồng bộ nghiệm thu `DeliverableAccepted`), `M17` (`Reviewed (Conditional)` — kiểm cổng `C17-P04 EVALUATE_GATE` cho Paid Media hoặc `C17-P01` `Budgets ACTIVE` cho nhánh Non-Paid `NOT_APPLICABLE` & nhận `RECORD_MEDIA_SPEND_SYNC`, `C17-P03` chi phí nội bộ, `C17-P05` tín hiệu `Outcome KPI` / `metric_polarity` / `DEGRADED_STALE` với ngoại lệ `M21 = NONE` `INV-17`), `M19` (`Reviewed` — ingest `CAMPAIGN_METRIC` `P1 SL07` & báo gián đoạn `SyncCoverageGapReported`), `M20` (`Reviewed` — `C20-P02` DLP scan xuất bản `Learning_Items`, `C20-P04` `Download Gateway SEC03`, `LegalHoldChanged` & `SubjectErasureExecuted` `INV-27` trên `3` bảng `Nhóm A Content-Immutable`), `M23` (`Reviewed` — `C23` Internal Outbox `Lane 2`, Approval Matrix, Policy Versions, Calendars & `Asset_Versions CLEAN`), `M24` (`Reviewed` — Command Palette, `Internal_Notifications`, `Read_Model_Projections` sạch `BOPLA` & cấm `Bulk_Command_Batches` `INV-25`); **`M11` (`Reviewed (Conditional)` — [C11](M11-TICKET-SLA-EVENTS.md) 2-Way Synced Wave 4 — tra cứu `C15-P01`, lắng nghe `M15.CampaignLifecycleTransitioned` & báo sự cố landing/chiến dịch gắn `m15_campaign_id`)**; **`M12` (`Reviewed (Conditional)` — [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) 2-Way Synced Wave 4 qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT` & `DEC-20261123-WAVE4-GRILL-ME` — tiêu thụ `M15.CampaignLifecycleTransitioned` & `M15.LearningItemSanitizedAndPublished`, đẩy bài học sạch từ CAPA qua cổng kép `C20-P02 DLP Clean + M23-F04 Approval -> C15-P06` khi bật `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` ở `SL06/07`, còn tại `SL04` bài học CAPA dừng sạch tại `M12.Corrective_Actions_CAPA = EFFECTIVENESS_VERIFIED`)**; **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5 — lắng nghe `M15.CampaignLifecycleTransitioned` gắn `campaign_id` & phát `M04.JourneyInstanceEnrolled`, `M04.AudienceSegmentRefreshed` về `M15`)**; **`M06` (`Draft_Complete` — [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5 qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT` — đọc read-only `C15-P01` Brief/Campaign/`Learning_Items` đã `AGENCY_SANITIZED_APPROVED` qua `C20-P02` & tiêu thụ `M15.StrategyBriefApproved`, `M15.LearningItemSanitizedAndPublished` khi mở `SL07`)**; **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5 qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT` — đọc read-only `C15-P01`, đẩy bài học chiến lược đúc rút từ `Report_Snapshots` qua cổng kép `C20-P02 DLP Clean + M23-F04 Approval -> C15-P06` `UC16`, tiêu thụ `7/8` sự kiện `M15.*` & phát `3` sự kiện `M18.*` về `M15`)**; **`M21` (`Draft_Complete` — [C21](M21-PARTNER-RESULTS-EVENTS.md) 2-Way Synced Wave 6 Bước 21 qua `CR-20261206-STEP21-M21-M22-ALIGNMENT` — tra cứu `C21-P01` & tiêu thụ `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked`, công nhận `partner_sharing_mode = 'NONE' -> NOT_APPLICABLE_PARTNER_NONE` theo `INV-17`)** & `PORTAL_CLIENT` *(`M14` Client Workspace BOPLA Summary qua `C15-P01` & Aspect Sign-off qua `C15-P04`, trong đó làn UI khách tự ký trực tiếp `PORTAL_CLIENT_DIRECT` hoãn sang `SL08` theo `GM4-06`)*
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`
- **Version:** `1.0.0`
- **Scope:** `Documentation-Only` | `SL04 PG-First MVP Thin-Slice` (`8` bảng active tại `SL04` + `4` bảng hoãn sang `SL06/07`: `Learning_Items` mở cùng `M06` ở `SL06/07`, `Ad_Groups` / `Experiments` / `Experiment_Variants` mở ở `SL07` — `GM4-06`)

---

## 1. Tóm tắt Hợp đồng (Contract Specification — 12 phần chuẩn)

| Mục | Đặc tả chi tiết |
| :--- | :--- |
| **1. Meaning** | Hợp đồng công khai điều phối trọn vẹn chuỗi chiến lược & thực thi chiến dịch (`M15-F01..07`, `FR22..24`, `UC04`, `M15-AC01..04`, `[PROPOSED]` `decision_ref: DEC-20261122-M15-GRILL-ME & DEC-20261123-WAVE4-GRILL-ME`): (1) cô lập cứng mục đích kinh tế `campaign_purpose_scope IN ('AGENCY_OWN_ACQUISITION', 'CLIENT_SERVICE_CAMPAIGN')` khớp `4` rổ tiền `GLOSSARY.md` (`AGENCY_ACQUISITION_COST` tính `CAC` đẩy `source_campaign_ref` về `C02-P01` không bao giờ trộn vào `300M` media khách `CMO-U18` vs `CLIENT_SERVICE_CAMPAIGN` khóa theo `C08/C17`, che giá vốn `total_planned_production_amount` & chi phí nội bộ `AGENCY_SERVICE_ECONOMICS` trên Portal theo `BOPLA CEO-U17`, giữ `O06 = AGGREGATE_ONLY` và công nhận `M21 = NONE` theo `INV-17`); (2) quản lý `Strategy_Briefs` `2` giai đoạn (`DISCOVERY_PRE_SALES` cấp `brief_ref` cho `C07` $\rightarrow$ `EXECUTION_POST_SOW` cho cả `B2B` & `B2C` `U05`, `FAST_TRACK_APPROVED`, `1 MSA -> N SOW`), tách rõ `source_mode` (`LIVE \| CUTOVER_INFLIGHT \| HISTORICAL_IMPORT`) khỏi `commercial_source_mode`, cấm bịa baseline `0` (`UNKNOWN` $\rightarrow$ tạo Task `C16`) và cưỡng chế `4` nhãn nhận thức luận (`CONTRACTUAL_COMMITMENT` bắt buộc `sow_promise_ref` từ `C08`); (3) đóng băng `IMC_Plans` trên `M23.Asset_Versions (CLEAN + sha256)` (cấm duyệt URL Google Doc/Canva sống `CMO-U11`); (4) vô hiệu hóa hạt mịn `5` khía cạnh phê duyệt (`CREATIVE`, `OFFER_CLAIM`, `AUDIENCE_PURPOSE`, `BUDGET_SPEND`, `COMMERCIAL_TERMS`) theo `approved_aspect_sha256` (`M15-AC01`, `M15-AC03`, `U19`) kèm **`Safe Default Pilot — Fast-Path Aspect Auto-Match`** (`GM4-06`: tự kế thừa `APPROVED` cho `BUDGET_SPEND & COMMERCIAL_TERMS` khi khớp `100%` `M08.Orders` & `M17.Budgets ACTIVE`); (5) thực thi cổng cứng `Launch_Gate_Decisions` `6` điều kiện (tách `3` nhánh Paid Media khách hàng, Dịch vụ phi Paid Media `NOT_APPLICABLE` và Tự marketing nội bộ `GM4-02`), hỗ trợ `CANCEL_CAMPAIGN`, chặn kéo thả Kanban/Bulk sang `LIVE` (`WF-U04`, `INV-25`), chuyển qua `2` trạng thái bật/tắt kênh trung thực đòi bằng chứng `CLEAN` trên `C16` (`INT16`), khóa `Optimization_Envelope = 0% / 0 VND` khi `O05 = DRAFT`, cấm auto-pause/scale khi `spend_freshness_status = 'STALE'` (`CMO-U25`, `U20`); và (6) kiểm soát `Experiments` (`SL07`, cấm gắn `'WINNER'` non mẫu `M15-AC04`) cùng `Learning_Items` (`Nhóm A Content-Immutable` `INV-27`, khóa `ENABLE_M15_LEARNING_LIBRARY_P1 = OFF` ở `SL04` chờ `SL06/07` cùng `M06`) qua cổng DLP `C20-P02` + duyệt kép `CMO/QA` (`INT22`, `CX-U17`). |
| **2. Actor/scope** | Con người nội bộ (`ACCOUNT_MANAGER`, `STRATEGY_PLANNER`, `CAMPAIGN_MANAGER`, `PERFORMANCE_LEAD`, `MEDIA_BUYER`, `ADOPS_SPECIALIST`, `CREATIVE_LEAD`, `CMO_APPROVER`, `FINANCE_APPROVER`, `LEGAL_REVIEWER`, `QA_REVIEWER`, `OPS_ADMIN`) và service principals nội bộ gọi qua `M14.EvaluateAccessDecision` + `M14.BindDbTransactionContext` đủ `6` GUC Canonical (`RV15`). **BOPLA, Cross-Client Isolation & Non-Disclosure (`INV-02`, `CEO-U17`, `OC03`, `CX-U17`, `GM4-02`):** Khi `bopla_projection_tier IN ('PORTAL_CLIENT_PUBLISHED_SUMMARY', 'INTERNAL_MASKED_FINANCE')`, `C15-P01` trả `null`/ẩn hoàn toàn `total_planned_production_amount`; riêng khi `caller_actor_type = 'PORTAL_CLIENT'`, `C15-P01` kiểm tra `published_to_client_workspace_id == workspace_id` và `M14.Contract_Workspace_Grants` (`allowed_relations` gồm `STRATEGY_BRIEF \| IMC_PLAN \| CAMPAIGN \| CAMPAIGN_ASPECT_APPROVAL`), cắt bỏ `100%` chiến dịch `AGENCY_OWN_ACQUISITION`, bản nháp nội bộ, ghi chú nội bộ (`internal_strategy_notes`), giá vốn/biên lợi nhuận Agency, bài học `PRIVATE_CLIENT_WORKSPACE` của khách khác, và **chỉ trả số tiền chi tiêu (`planned_spend_amount`, `cumulative_actual_spend_amount`) của chiến dịch `CLIENT_MEDIA_PASS_THROUGH` (trả `null`/ẩn hoàn toàn chi phí nội bộ của `AGENCY_SERVICE_ECONOMICS`)** dưới chế độ `O06 = AGGREGATE_ONLY`. `C15-P04` hỗ trợ `PORTAL_CLIENT` ký duyệt khía cạnh khách hàng qua **`PORTAL_CLIENT SECURITY DEFINER` Write Port** khi `published_to_client_workspace_id == workspace_id`, `actor_principal_id` thuộc `authorized_client_approvers[]` (được khởi tạo/kế thừa trên `C15-P03`) và khớp `M14.Contract_Workspace_Grants` *(lưu ý Thin-Slice `GM4-06`: làn UI khách tự ký trực tiếp `PORTAL_CLIENT_DIRECT` hoãn sang `SL08`, ở `SL04` dùng `OFFLINE_CLIENT_EVIDENCE` có tệp `M23 CLEAN` hoặc `M16_DELIVERABLE_ACCEPTANCE_SYNC`)*; ngoài phạm vi trả `404 RESOURCE_NOT_FOUND_OR_DENIED`. |
| **3. Preconditions** | (1) Phiên DB gắn đủ `6` GUC `FORCE RLS` (`RV15`); riêng bảng `Brief_Templates` thuộc **`Nhóm B-Agency-Catalog`** chỉ mở cho `app.current_workspace_type IN ('AGENCY', 'SYSTEM')`. (2) **Khóa `Fail-Closed` & `Safe Default Pilot` khi Chính sách `M23.Policy_Versions = DRAFT` (`INV-14`, `GAP-M15-01..03`, `GAP-M17-01..03`, `DEC-20261123-WAVE4-GRILL-ME` `GM4-06`):** với **`Safe Default Pilot [PROPOSED] — Fast-Path Aspect Auto-Match`**, khi chiến dịch `CLIENT_SERVICE_CAMPAIGN` nằm gọn `100%` trong `M08.Orders` & `M17.Budgets ACTIVE` (`0` vượt trần, `0` ngoại lệ thương mại, `media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`), `C15-P03` tự động kế thừa `APPROVED` (`approval_lane = 'AUTO_MATCHED_FROM_M08_M17'`) cho `BUDGET_SPEND` & `COMMERCIAL_TERMS`, chỉ yêu cầu `1` lượt duyệt gộp của `CMO / Performance Lead` (`Maker != Checker` tại `TEAM`, gắn `self_approved_in_pilot_mode = true` tại `SOLO_PILOT` `INV-22`) cho `3` khía cạnh chuyên môn (`CREATIVE`, `OFFER_CLAIM`, `AUDIENCE_PURPOSE`); mọi trường hợp vượt trần/`AGENCY_POSTPAID_EXPOSED`/ngoại lệ buộc rơi về duyệt tay đầy đủ của `Finance + CEO`; khi `O05 = DRAFT`, khóa cứng `Optimization_Envelope = 0% / 0 VND`; khi `O06 = DRAFT`, giữ cứng `CLIENT` workspace ở `AGGREGATE_ONLY`; tại `SL04`, khóa cứng `4` cờ `ENABLE_M15_LEARNING_LIBRARY_P1 = OFF` (chờ `SL06/07` cùng `M06`), `ENABLE_M15_ADS_API_SYNC_P1 = OFF`, `ENABLE_M15_AD_GROUPS_P1 = OFF`, `ENABLE_M15_EXPERIMENTS_P1 = OFF` (`422 CAPABILITY_DISABLED`). (3) **Số học tài chính, `decimal_string` & Quantum Tiền tệ (`DB04`, `FA06`, `CMO-U18`):** mọi trường tiền trên `IMC_Plans`, `Campaigns`, `Campaign_Spend_Daily` truyền dạng `decimal_string` hữu hạn không âm, chặn `NaN/±Infinity`, khớp `currency_code` allowlist và **cưỡng chế nguyên đồng (`amount % 1 == 0`) khi `currency_code = 'VND'`** (`422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT`). (4) Mọi tệp snapshot IMC, creative, biên bản ký và ảnh chứng cứ bật/tắt quảng cáo bắt buộc đạt `M23.Asset_Versions.scan_status = 'CLEAN'` (`INV-11`, `SEC03`). (5) **`Post-Restore DR Startup Fence` (`ADR-007`, `GM4-02`):** khi hệ thống đang bật cờ `MAINTENANCE_COMPLIANCE_LOCK` sau khôi phục thảm họa, khóa mọi lệnh cấp phép/bật kênh Launch mới và khóa worker `SL07` cho tới khi `M20.VerifyPostRestoreComplianceGate` và đối soát `M17.Media_Funding_Authorizations` hoàn tất. |
| **4. Input** | Typed JSON Commands/Queries (`C15-P01..P07`) mang đủ scope (`tenant_id`, `workspace_id`, `legal_entity_id`), `idempotency_key`, `request_hash`, `expected_row_version` (`integer (bigint)`), `expected_permission_version`, `correlation_id`, số tiền dạng `decimal_string` hữu hạn và mã băm SHA-256 định danh snapshot. Toàn bộ khối JSON hợp lệ chuẩn `json.loads()`. |
| **5. Output** | Server DTO tách biệt khỏi hàng DB vật lý, mọi trường tiền xuất dạng `decimal_string` (hoặc `decimal_string?` trả `null` khi bị che bởi **BOPLA Masking** theo `bopla_projection_tier`: `FULL_INTERNAL \| INTERNAL_MASKED_FINANCE \| PORTAL_CLIENT_PUBLISHED_SUMMARY`), `row_version` chuẩn hóa kiểu `integer (bigint)`, trả rõ `campaign_purpose_scope`, `economic_scope`, `metric_polarity`, trạng thái `5` khía cạnh phê duyệt kèm `current_aspect_sha256` vs `approved_aspect_sha256`, kết quả `6` điều kiện `Launch_Gate_Decisions`, trạng thái tươi dữ liệu `spend_freshness_status` và ID Task `C16` điều phối vận hành. |
| **6. Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`: `400 VALIDATION_ERROR`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 FORBIDDEN`, `403 SOD_MAKER_CHECKER_VIOLATION` (`INV-22`), `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` (`INV-25`, `WF-U04`), `403 UNAUTHORIZED_CLIENT_APPROVER`, `404 RESOURCE_NOT_FOUND_OR_DENIED` (`INV-02`), `409 STALE_ROW_VERSION` (`INV-09`), `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`), `409 ASPECT_HASH_CHANGED_SINCE_REVIEW` (`U19` TOCTOU), `409 ASPECT_APPROVAL_INVALIDATED_OR_MISSING` (`M15-AC01`), `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT` (`DB04`, `FA06`), `422 CAMPAIGN_ECONOMIC_SCOPE_MISMATCH` (`CMO-U18`), `422 FAKE_ZERO_BASELINE_FORBIDDEN` (`M15-F02`), `422 UNBACKED_CONTRACTUAL_COMMITMENT` (`CMO-U14`, `CMO-U15`), `422 UNTRUSTED_LIVE_DOC_SNAPSHOT_REQUIRED` (`CMO-U11`), `422 ASSET_VERSION_NOT_CLEAN` (`INV-11`), `422 CREATIVE_ONLY_PAID_MEDIA_BLOCKED` (`CEO-U05`, `U08`), `422 MEDIA_FUNDING_GATE_DENIED` (`M15-AC03`, `C17-P04`), `422 TRACKING_UTM_OR_URL_INVALID` (`M15-AC02`, `CMO-U13`), `422 CHANNEL_ACCESS_UNVERIFIED`, `422 CHANNEL_LIVE_OR_STOP_EVIDENCE_REQUIRED` (`INT16`), `422 AUTOMATED_OPTIMIZATION_BLOCKED_ON_STALE_DATA` (`CMO-U25`), `422 ENVELOPE_LIMIT_EXCEEDED_REQUIRES_BUDGET_APPROVAL` (`O05`, `M15-AC03`), `422 EXPERIMENT_SAMPLE_OR_DURATION_INSUFFICIENT` (`M15-AC04`, `CMO-U24`), `422 LEARNING_DLP_SANITIZATION_FAILED` (`INT22`, `CX-U17`), `422 CUTOVER_RECONCILIATION_MISMATCH` (`OC09`), `422 CAPABILITY_DISABLED` (`RV20`), `423 RESOURCE_LOCKED_BY_LEGAL_HOLD` (`ADR-004`, `ADR-007`), `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` (`ADR-007` DR Fence). |
| **7. Concurrency** | Thứ tự khóa DB bất biến (**Canonical Lock Order** — `DB03`): `Strategy_Briefs (UUID ASC)` $\rightarrow$ `Strategy_Brief_Revisions (UUID ASC)` $\rightarrow$ `IMC_Plans (UUID ASC)` $\rightarrow$ `Campaigns (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Campaign_Aspect_Approvals (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Campaign_Spend_Daily (SELECT ... FOR UPDATE, UUID ASC)` $\rightarrow$ `Learning_Items (SELECT ... FOR UPDATE, UUID ASC)`. Khi `C15-P05` hoặc `C15-P06` gọi sang `C17-P04` / `C17-P03`, lớp `M17` tự thu nhận khóa chia sẻ `C09-P08 AcquireOpenFinancePeriodFence (FOR KEY SHARE, ledger_kind = 'COST_BUDGET')` theo đúng trật tự chuẩn. **`INV-26` Worker Lease Fencing CAS (Điều kiện bật ở `SL07`):** tại `SL04 PG-First`, `M15` không chạy worker gọi mạng ngoài; khi mở cờ `ENABLE_M15_ADS_API_SYNC_P1 = ON` ở `SL07`, mọi worker kéo spend/đẩy lệnh kênh ngoài qua `M19`/`C19` bắt buộc tuân thủ `lease_token` fencing CAS 3 pha và Bảng Reaper 8 nhánh (`INV-26`). |
| **8. Idempotency** | Mọi Write Port (`C15-P02..P07`) bắt buộc `idempotency_key` (`1..128` ký tự) kèm `request_hash` (`SHA-256` payload chuẩn hóa): gửi lại cùng `idempotency_key` + cùng `request_hash` trả `200 OK` (`idempotent_replay = true`); cùng `idempotency_key` + khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_MISMATCH` (`INV-09`, `INV-28`). Bảng `Campaign_Spend_Daily` khóa thêm natural key `UNIQUE (tenant_id, workspace_id, campaign_id, ad_channel, spend_date, currency_code)` kèm thứ tự ưu tiên nguồn `VERIFIED_INVOICE_FINAL > API_SYNC_P1 > MANUAL_DAILY_P0` chống đếm trùng `200%`. **Payload chuẩn gọi `C16.CreateTaskByBusinessKey` (`0` chạm `C16` — `DEC-20261123-WAVE4-GRILL-ME` `GM4-03`):** truyền đủ `source_module = "M15"`, `source_business_key = "m15:" || task_kind || ":" || resource_id || ":ep" || episode_no`, `episode_no >= 1`, `work_type = "PROJECT"` (`visibility_scope = "PROJECT"`, `project_id = m16_project_id`; nếu `Projects.status == 'PENDING_START'` thì truyền `initial_lifecycle = "DRAFT"`, ngược lại `"OPEN"`) hoặc `work_type = "INTERNAL"` (`visibility_scope = "TEAM"`, `initial_lifecycle = "OPEN"`), khai báo tường minh **`assignment_mode` (`DIRECT_ASSIGN \| QUEUE_OFFER`) kèm `assignee_user_id XOR queue_id`** (gán đích danh `assignee_user_id` hoặc đẩy vào hàng đợi `queue_id = adops_execution_queue_id` đã có `queue_manager_user_id NOT NULL`, tuyệt đối không truyền đồng thời cả hai hoặc bỏ trống cả hai khi `initial_lifecycle = "OPEN"`), `completion_criteria` tường minh non-null (`1..5000` ký tự), **`due_at` non-null có `2` tầng fallback** (Tầng 1: lấy theo SLA chính sách `ACTIVE` hoặc fallback `+1440` phút làm việc [`24h`] cho task thường / `+30` phút làm việc cho dừng kênh khẩn cấp qua `C23-P04 ComputeBusinessCalendarShift` khi `GAP-M15-01 / GAP-M15-02` đang `DRAFT`; **Tầng 2 khi `C23-P04` trả `422 CALENDAR_NOT_CONFIGURED` `[OPEN-GAP: GAP-16]`: fallback cứng sang giờ thực `now() + 24h UTC` cho task thường [xác minh baseline / bật kênh] và `now() + 30m UTC` cho task dừng kênh khẩn cấp** để không bao giờ kẹt Kill-Switch), `idempotency_key = UUIDv5(NAMESPACE_M15_TASK, tenant_id || ':' || resource_id || ':' || task_kind || ':' || episode_no)` (`uuid`), và `typed_links` chuẩn `C16` **chỉ liên kết `STRATEGY_BRIEF` hoặc `CAMPAIGN` — tuyệt đối KHÔNG gắn link `CONTRACT` trần**; đồng thời **trước khi gọi `C16`, `M15` cấp sẵn quyền đọc `CAMPAIGN` sạch `BOPLA` (`INTERNAL_MASKED_FINANCE` — ẩn giá bán hợp đồng & biên lợi nhuận gộp) qua `Entity_Team_Grants` cho `ADOPS_SPECIALIST` / `adops_execution_queue_id` xuyên cả `2` chi nhánh (`1` pháp nhân `O08a`)** để vượt qua Target Verification Port `BR-W09` không bị lỗi `403 TASK_TARGET_CONTEXT_ACL_DENIED`. |
| **9. Transaction** | Mọi lệnh thay đổi trạng thái ghi đồng thời bản ghi `Nhóm A` + dòng quyết định bất biến `Launch_Gate_Decisions` (`Nhóm C` khi đánh giá Launch/Pause/Cutover; miễn ghi khi `CUTOVER_DRY_RUN`) + `M23.Audit_Logs` + sự kiện miền vào `M23.Internal_Outbox_Events` (`Lane 2`) trong **cùng `1` PostgreSQL ACID transaction** (`INV-06`). Không giữ DB transaction mở khi chờ kết quả quét antivirus hoặc webhook ngoài. |
| **10. Compatibility** | SemVer `1.0.0` (`Reviewed (Conditional)`). Đã đồng bộ `2` chiều (`[PENDING-BACKSYNC] = 0`) với các hợp đồng `Reviewed` / `Reviewed (Conditional)` của Wave 1–3 (`C01`, `C02`, `C07`, `C08`, `C14`, `C17`, `C19`, `C20`, `C23`, `C24`) qua `CR-20261122-M15-CAMPAIGN-ALIGNMENT` & `CR-20261123-WAVE4-CLOSING-ALIGNMENT` (`DEC-20261123-WAVE4-GRILL-ME` `GM4-05`), với `M11` (`C11` Wave 4) qua `CR-20261122-M11-TICKET-SLA-ALIGNMENT`, với `M12` (`C12` Wave 4) qua `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`, với **`M04` (`Draft — Surface Frozen` — [C04](M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5)** qua `CR-20261123-M04-JOURNEY-ALIGNMENT`, với **`M06` (`Draft_Complete` — [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5)** qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT`, với **`M18` (`Draft — Surface Frozen` — [C18](M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5)** qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`, với `M16/C16` qua `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT` (`2-Way Synced Step 20b`), và với **`M21` (`Draft_Complete` — [C21](M21-PARTNER-RESULTS-EVENTS.md) 2-Way Synced Wave 6 Bước 21)** qua `CR-20261206-STEP21-M21-M22-ALIGNMENT` (`[PENDING-BACKSYNC] = 0`). |
| **11. Audit/privacy** | (1) `Brief_Templates` thuộc **`Nhóm B-Agency-Catalog`** (`workspace_id NULL`, RLS `app.current_workspace_type IN ('AGENCY', 'SYSTEM')`, không gắn `Legal_Hold` độc lập theo mẫu `M07.Service_Catalog_Items`). (2) `Launch_Gate_Decisions` thuộc **`Nhóm C Append-Only`**: áp bộ lọc **`Redact-Before-Insert` PII Scrubber** trên `gate_summary_redacted` và `check_details_json`, không có `updated_at/updated_by/row_version/archived_at`, và bị tước vĩnh viễn quyền `UPDATE/DELETE` cho mọi runtime role kể cả `privacy_erasure_system_role` (`ADR-004`). (3) **`Strategy_Brief_Revisions`, `IMC_Plans` và `Learning_Items` thuộc `Nhóm A Content-Immutable` (`INV-27`, `GM4-02`)**: khi nhận `M20.SubjectErasureExecuted`, nếu `cardinality(active_legal_hold_ids) > 0` thì ghi `deletion_ledger_id` vào `pending_erasure_ledger_ids[]`; khi `cardinality(active_legal_hold_ids) = 0`, chỉ `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng `SELECT ... FOR UPDATE` với điều kiện `NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (cấm dùng `privacy_redacted_at IS NULL` làm khóa một lần), scrub PII trên `customer_context_redacted` / `brief_snapshot_summary` (`Strategy_Brief_Revisions`), `notes_redacted` (`IMC_Plans`), và `title_sanitized` / `lesson_body_markdown` (`Learning_Items`), nối thêm `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at`, **bảo toàn bất biến `content_sha256` gốc**, tính lại `redacted_content_sha256`, đồng thời **đối với các bản nháp `Learning_Items` chưa duyệt xuất bản (`PRIVATE_CLIENT_WORKSPACE` / `PENDING_DLP_AND_QA_REVIEW`) có dính dữ liệu chủ thể xóa thì thu hồi ngay sang `REJECTED_UNSANITIZED` kèm đặt `archived_at = now()` (`ARCHIVED`)**. (4) Khi nhận `M20.LegalHoldChanged`, `M15` đồng bộ `active_legal_hold_ids uuid[]` trên các thực thể `Nhóm A` thuộc phạm vi hold (`STRATEGY_BRIEF`, `STRATEGY_BRIEF_REVISION`, `IMC_PLAN`, `CAMPAIGN`, `CAMPAIGN_ASPECT_APPROVAL`, `LEARNING_ITEM`) và tự động quét xóa bù `pending_erasure_ledger_ids[]` trên `Lane 3` ngay khi `cardinality(active_legal_hold_ids)` về `0`. |
| **12. Tests** | Ma trận kiểm thử hợp đồng gồm `14` ca (`C15-T01..C15-T14`, tách bạch rõ nhánh `200 OK Replay` `C15-T13` và `409 Conflict` `C15-T14` theo `INV-28`) tại Mục `4`, toàn bộ ở trạng thái **`Not Run`** (`Documentation-Only`). |

---

## 2. Giao diện Đồng bộ (Synchronous Ports — `C15-P01` .. `C15-P07`)

### 2.1. `C15-P01` — `QueryAuthorizedBriefAndCampaignContext` (`Query RO — BOPLA Filtered & C07 Brief Verification`)

- **Mục đích:** Truy vấn chỉ đọc thông tin `Strategy_Briefs` (bao gồm xác thực `brief_ref: {brief_id, brief_version_sha256}` và trả `brief_snapshot_summary` cho `M07` `C07-P01..P03`), `IMC_Plans`, `Campaigns`, trạng thái `5` khía cạnh `Campaign_Aspect_Approvals`, quyết định `Launch_Gate_Decisions` gần nhất và tiến độ `Campaign_Spend_Daily`, áp dụng lọc **BOPLA Server DTO Masking** (`INV-02`, `CEO-U17`, `O06 = AGGREGATE_ONLY`, `DEC-20261123-WAVE4-GRILL-ME` `GM4-02`): khi `bopla_projection_tier IN ('PORTAL_CLIENT_PUBLISHED_SUMMARY', 'INTERNAL_MASKED_FINANCE')`, trường `total_planned_production_amount` bắt buộc trả `null` / ẩn hoàn toàn; khi `caller_actor_type = 'PORTAL_CLIENT'`, chỉ trả số tiền chi tiêu (`planned_spend_amount`, `cumulative_actual_spend_amount`) của chiến dịch `CLIENT_MEDIA_PASS_THROUGH` và trả `null` / ẩn hoàn toàn chi phí nội bộ của `AGENCY_SERVICE_ECONOMICS`.

**Input Payload Schema (`QueryAuthorizedBriefAndCampaignContextInput`):**
```json
{
  "QueryAuthorizedBriefAndCampaignContextInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "brief_id": "uuid?",
    "expected_brief_version_sha256": "char(64)?",
    "imc_plan_id": "uuid?",
    "campaign_id": "uuid?",
    "contract_id": "uuid?",
    "order_id": "uuid?",
    "deal_id": "uuid?",
    "learning_item_id": "uuid?",
    "caller_principal_id": "uuid",
    "caller_actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | SYSTEM_SERVICE",
    "expected_permission_version": "integer",
    "include_aspect_approvals": "boolean",
    "include_latest_launch_gate": "boolean",
    "include_spend_summary": "boolean",
    "include_sanitized_learning": "boolean?",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`QueryAuthorizedBriefAndCampaignContextOutput`):**
```json
{
  "QueryAuthorizedBriefAndCampaignContextOutput": {
    "bopla_projection_tier": "FULL_INTERNAL | INTERNAL_MASKED_FINANCE | PORTAL_CLIENT_PUBLISHED_SUMMARY",
    "brief?": {
      "brief_id": "uuid",
      "brief_code": "string",
      "brief_stage": "DISCOVERY_PRE_SALES | EXECUTION_POST_SOW",
      "source_mode": "LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
      "status": "DRAFT | IN_REVIEW | APPROVED | SUPERSEDED | ARCHIVED",
      "business_model": "B2B | B2C",
      "buyer_account_id": "uuid?",
      "buyer_contact_id": "uuid?",
      "published_to_client_workspace_id": "uuid?",
      "active_revision_id": "uuid",
      "active_revision_no": "integer",
      "brief_version_sha256": "char(64)",
      "sha256_verified": "boolean",
      "baseline_status": "VERIFIED | UNKNOWN | NOT_APPLICABLE",
      "brief_snapshot_summary": {
        "headline": "string",
        "target_kpis_summary": "string",
        "epistemic_commitments_count": "integer",
        "exclusions_digest": "string"
      }
    },
    "imc_plan?": {
      "imc_plan_id": "uuid",
      "plan_version_no": "integer",
      "status": "DRAFT | IN_REVIEW | APPROVED_FROZEN | SUPERSEDED | ARCHIVED",
      "plan_snapshot_asset_version_id": "uuid",
      "plan_snapshot_sha256": "char(64)",
      "currency_code": "char(3)",
      "total_planned_media_amount": "decimal_string",
      "total_planned_production_amount": "decimal_string?"
    },
    "campaign?": {
      "campaign_id": "uuid",
      "campaign_code": "string",
      "campaign_purpose_scope": "AGENCY_OWN_ACQUISITION | CLIENT_SERVICE_CAMPAIGN",
      "economic_scope": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH",
      "source_mode": "LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
      "status": "DRAFT | READY_FOR_REVIEW | LAUNCH_BLOCKED | LAUNCH_APPROVED_PENDING_CHANNEL_LIVE | LIVE | PAUSE_REQUESTED_PENDING_CHANNEL_STOP | PAUSED | COMPLETED | CANCELLED",
      "primary_kpi_code": "string",
      "metric_polarity": "HIGHER_IS_BETTER | LOWER_IS_BETTER",
      "planned_spend_amount": "decimal_string?",
      "cumulative_actual_spend_amount": "decimal_string?",
      "spend_freshness_status": "FRESH | STALE | SYNC_GAP_DEGRADED | NOT_STARTED",
      "last_spend_synced_at": "timestamptz?",
      "aspect_approvals": [
        {
          "aspect_code": "CREATIVE | OFFER_CLAIM | AUDIENCE_PURPOSE | BUDGET_SPEND | COMMERCIAL_TERMS",
          "approval_status": "NOT_APPLICABLE | PENDING_INTERNAL | PENDING_CLIENT | APPROVED | INVALIDATED_BY_CHANGE | REJECTED",
          "approval_lane": "INTERNAL_M23_MATRIX | AUTO_MATCHED_FROM_M08_M17 | PORTAL_CLIENT_DIRECT | OFFLINE_CLIENT_EVIDENCE | M16_DELIVERABLE_ACCEPTANCE_SYNC?",
          "current_aspect_sha256": "char(64)",
          "approved_aspect_sha256": "char(64)?"
        }
      ],
      "latest_launch_gate_verdict": "PASSED_AUTHORIZED | BLOCKED | LEGACY_CUTOVER_BASELINE?"
    },
    "learning_item?": {
      "learning_item_id": "uuid",
      "source_module": "M15 | M12 | M18",
      "source_snapshot_id": "uuid?",
      "visibility_tier": "AGENCY_SANITIZED_APPROVED (chỉ trả khi đã duyệt xuất bản sạch DLP + ENABLE_M15_LEARNING_LIBRARY_P1 = ON; chặn cứng PRIVATE_CLIENT_WORKSPACE/PENDING/REJECTED và chặn cứng PORTAL_CLIENT)",
      "industry_tag_code": "string?",
      "channel_tag_code": "string?",
      "title_sanitized": "string",
      "lesson_body_markdown": "string",
      "dlp_scan_verdict": "CLEAN_ALLOWED",
      "content_sha256": "char(64)",
      "redacted_content_sha256": "char(64)?"
    }
  }
}
```

**Ví dụ Input/Output (`Example`):**
```json
{
  "ExampleQueryAuthorizedBriefAndCampaignContext": {
    "input": {
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "brief_id": "b1500001-0000-4000-8000-000000000001",
      "expected_brief_version_sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      "campaign_id": "c1500001-0000-4000-8000-000000000001",
      "caller_principal_id": "a0000001-0000-4000-8000-000000000001",
      "caller_actor_type": "INTERNAL_STAFF",
      "expected_permission_version": 12,
      "include_aspect_approvals": true,
      "include_latest_launch_gate": true,
      "include_spend_summary": true,
      "correlation_id": "d1500001-0000-4000-8000-000000000001"
    },
    "output": {
      "bopla_projection_tier": "FULL_INTERNAL",
      "brief": {
        "brief_id": "b1500001-0000-4000-8000-000000000001",
        "brief_code": "BRF-2026-0042",
        "brief_stage": "EXECUTION_POST_SOW",
        "source_mode": "LIVE",
        "status": "APPROVED",
        "business_model": "B2B",
        "buyer_account_id": "ac000001-0000-4000-8000-000000000001",
        "buyer_contact_id": "ct000001-0000-4000-8000-000000000001",
        "active_revision_id": "br150001-0000-4000-8000-000000000002",
        "active_revision_no": 2,
        "brief_version_sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
        "sha256_verified": true,
        "baseline_status": "VERIFIED",
        "brief_snapshot_summary": {
          "headline": "Chiến dịch Q4 LeadGen B2B SaaS",
          "target_kpis_summary": "250 MQL (ASPIRATIONAL_TARGET)",
          "epistemic_commitments_count": 1,
          "exclusions_digest": "SLA giao bài 5 ngày làm việc (CONTRACTUAL_COMMITMENT gắn SOW); loại trừ kênh nhạy cảm"
        }
      },
      "campaign": {
        "campaign_id": "c1500001-0000-4000-8000-000000000001",
        "campaign_code": "CMP-2026-0088",
        "campaign_purpose_scope": "CLIENT_SERVICE_CAMPAIGN",
        "economic_scope": "CLIENT_MEDIA_PASS_THROUGH",
        "source_mode": "LIVE",
        "status": "LIVE",
        "primary_kpi_code": "CPL",
        "metric_polarity": "LOWER_IS_BETTER",
        "planned_spend_amount": "300000000",
        "cumulative_actual_spend_amount": "120000000",
        "spend_freshness_status": "FRESH",
        "last_spend_synced_at": "2026-11-22T09:00:00Z",
        "aspect_approvals": [
          {
            "aspect_code": "CREATIVE",
            "approval_status": "APPROVED",
            "approval_lane": "INTERNAL_M23_MATRIX",
            "current_aspect_sha256": "1111111111111111111111111111111111111111111111111111111111111111",
            "approved_aspect_sha256": "1111111111111111111111111111111111111111111111111111111111111111"
          },
          {
            "aspect_code": "BUDGET_SPEND",
            "approval_status": "APPROVED",
            "approval_lane": "AUTO_MATCHED_FROM_M08_M17",
            "current_aspect_sha256": "2222222222222222222222222222222222222222222222222222222222222222",
            "approved_aspect_sha256": "2222222222222222222222222222222222222222222222222222222222222222"
          }
        ],
        "latest_launch_gate_verdict": "PASSED_AUTHORIZED"
      }
    }
  }
}
```

---

### 2.2. `C15-P02` — `CreateOrAdvanceStrategyBrief` (`Command — 2-Stage Brief, 4 Epistemic Labels & Baseline Task Gate`)

- **Mục đích:** Tạo mới, sinh revision bất biến (`Strategy_Brief_Revisions`), nâng cấp từ `DISCOVERY_PRE_SALES` lên `EXECUTION_POST_SOW` (hỗ trợ cả `B2B` & `B2C` `U05`, `QUOTE_ACCEPTED`, `FAST_TRACK_APPROVED`, `1 MSA -> N SOW` và `AGENCY_INTERNAL_ACQUISITION`), tách rõ `source_mode` (`LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT` — khi `HISTORICAL_IMPORT` tắt phát sự kiện/Task live `OC09`) khỏi `commercial_source_mode`, cưỡng chế `4` nhãn nhận thức luận (`FACT | ASSUMPTION | ASPIRATIONAL_TARGET | CONTRACTUAL_COMMITMENT` — chặn `422 UNBACKED_CONTRACTUAL_COMMITMENT` nếu thiếu `sow_promise_ref` hợp lệ từ `C08`), cấm bịa baseline `0` (`422 FAKE_ZERO_BASELINE_FORBIDDEN`) và tự động sinh Task xác minh baseline qua `C16.CreateTaskByBusinessKey` khi `baseline_status = 'UNKNOWN'` (kèm `assignment_mode` + `assignee_user_id XOR queue_id` và `due_at` fallback tầng 2 `now() + 24h UTC` khi `C23-P04` trả `422 CALENDAR_NOT_CONFIGURED` `[OPEN-GAP: GAP-16]` — `GM4-03`).

**Input Payload Schema (`CreateOrAdvanceStrategyBriefInput`):**
```json
{
  "CreateOrAdvanceStrategyBriefInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "branch_id": "uuid?",
    "legal_entity_id": "uuid",
    "business_line_id": "uuid?",
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "expected_row_version": "integer (bigint)?",
    "operation": "CREATE_DISCOVERY_BRIEF | CREATE_REVISION | SUBMIT_BRIEF_REVIEW | APPROVE_BRIEF_REVISION | PROMOTE_TO_EXECUTION_POST_SOW | SUPERSEDE_BRIEF",
    "brief_id": "uuid?",
    "brief_template_id": "uuid",
    "brief_stage": "DISCOVERY_PRE_SALES | EXECUTION_POST_SOW",
    "campaign_purpose_scope": "AGENCY_OWN_ACQUISITION | CLIENT_SERVICE_CAMPAIGN",
    "source_mode": "LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
    "commercial_source_mode": "PRE_QUOTE_DISCOVERY | QUOTE_ACCEPTED | FAST_TRACK_APPROVED | MSA_CHILD_SOW | AGENCY_INTERNAL_ACQUISITION",
    "business_model": "B2B | B2C",
    "buyer_account_id": "uuid?",
    "buyer_contact_id": "uuid?",
    "deal_id": "uuid?",
    "quote_id": "uuid?",
    "contract_id": "uuid?",
    "sow_version_id": "uuid?",
    "m16_project_id": "uuid?",
    "baseline_status": "VERIFIED | UNKNOWN | NOT_APPLICABLE",
    "baseline_metric_value": "decimal_string?",
    "baseline_evidence_asset_version_id": "uuid?",
    "na_sections": [
      {
        "section_code": "string",
        "na_reason_code": "NON_PAID_BRANDING_SCOPE | OFFLINE_EVENT_ONLY | INTERNAL_OWN_ACQUISITION | CLIENT_NO_HISTORICAL_DATA"
      }
    ],
    "objectives": [
      {
        "objective_code": "string",
        "kpi_code": "string",
        "target_value": "decimal_string",
        "epistemic_type": "FACT | ASSUMPTION | ASPIRATIONAL_TARGET | CONTRACTUAL_COMMITMENT",
        "sow_promise_ref": "uuid?",
        "dependency_condition_text": "string?"
      }
    ],
    "mandatory_exclusions_and_risks_json": {
      "brand_safety_exclusions": ["string"],
      "regulatory_disclaimer_required": "boolean"
    },
    "customer_context_redacted": "string",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`CreateOrAdvanceStrategyBriefOutput`):**
```json
{
  "CreateOrAdvanceStrategyBriefOutput": {
    "brief_id": "uuid",
    "brief_code": "string",
    "brief_revision_id": "uuid",
    "revision_no": "integer",
    "brief_stage": "DISCOVERY_PRE_SALES | EXECUTION_POST_SOW",
    "source_mode": "LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT",
    "status": "DRAFT | IN_REVIEW | APPROVED | SUPERSEDED | ARCHIVED",
    "content_sha256": "char(64)",
    "baseline_status": "VERIFIED | UNKNOWN | NOT_APPLICABLE",
    "baseline_verification_task_id": "uuid?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.3. `C15-P03` — `FreezeImcPlanAndEvaluateAspects` (`Command — Immutable M23 CLEAN Snapshot & 5-Aspect Invalidation Matrix`)

- **Mục đích:** Tạo hoặc đóng băng phiên bản `IMC_Plans` bắt buộc gắn `M23.Asset_Versions (scan_status = 'CLEAN' + content_sha256)` (từ chối phê duyệt trên URL Google Doc/Sheet/Canva sống `422 UNTRUSTED_LIVE_DOC_SNAPSHOT_REQUIRED` — `CMO-U11`; khi `operation = 'FREEZE_IMC_SNAPSHOT'` cho phép trả `campaign_id = null, campaign_status = null`), khởi tạo/cập nhật `Campaigns` với đầy đủ bề mặt ghi (`economic_scope`, `primary_kpi_code`, `metric_polarity`, `ad_account_access_verified`, `ad_account_verified_ref`, và `authorized_client_approvers[]` kế thừa mặc định từ `M08/M16.authorized_client_approvers[]` — `DEC-20261123-WAVE4-GRILL-ME` `GM4-02`), tính lại `5` mã băm `current_aspect_sha256`, áp dụng **`Safe Default Pilot [PROPOSED] — Fast-Path Aspect Auto-Match`** (`GM4-06`: tự kế thừa `APPROVED / AUTO_MATCHED_FROM_M08_M17` cho `BUDGET_SPEND & COMMERCIAL_TERMS` khi khớp `100%` `M08.Orders` & `M17.Budgets ACTIVE`, `0` vượt trần, `0` ngoại lệ, `media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`) và thực thi **Ma trận Vô hiệu hóa Hạt mịn `5` Khía cạnh (`M15-AC01`, `M15-AC03`, `U19`)** sao cho đổi Creative `v1 -> v2` chỉ vô hiệu hóa `CREATIVE` còn thay ngân sách vượt envelope vô hiệu hóa `BUDGET_SPEND`.

**Input Payload Schema (`FreezeImcPlanAndEvaluateAspectsInput`):**
```json
{
  "FreezeImcPlanAndEvaluateAspectsInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "expected_row_version": "integer (bigint)?",
    "operation": "FREEZE_IMC_SNAPSHOT | UPSERT_CAMPAIGN_WITH_ASPECTS",
    "brief_id": "uuid",
    "brief_revision_id": "uuid",
    "imc_plan_id": "uuid?",
    "working_doc_url_untrusted": "string?",
    "plan_snapshot_asset_version_id": "uuid",
    "plan_snapshot_sha256": "char(64)",
    "currency_code": "char(3)",
    "channel_items": [
      {
        "ad_channel": "META_ADS | GOOGLE_ADS | TIKTOK_ADS | ZALO_ADS | EMAIL_OWNED | KOL_PR | SEO_ORGANIC | OFFLINE_ACTIVATION",
        "is_paid_media": "boolean",
        "planned_media_amount": "decimal_string",
        "planned_production_amount": "decimal_string",
        "primary_kpi_code": "string",
        "target_kpi_value": "decimal_string"
      }
    ],
    "campaign_payload?": {
      "campaign_id": "uuid?",
      "campaign_purpose_scope": "AGENCY_OWN_ACQUISITION | CLIENT_SERVICE_CAMPAIGN",
      "economic_scope": "CLIENT_MEDIA_PASS_THROUGH | AGENCY_SERVICE_ECONOMICS | AGENCY_ACQUISITION_COST",
      "source_mode": "LIVE | CUTOVER_INFLIGHT | HISTORICAL_IMPORT?",
      "budget_id": "uuid",
      "contract_id": "uuid?",
      "order_id": "uuid?",
      "order_line_id": "uuid?",
      "m16_project_id": "uuid?",
      "published_to_client_workspace_id": "uuid?",
      "media_funding_auth_id": "uuid?",
      "primary_kpi_code": "string",
      "metric_polarity": "HIGHER_IS_BETTER | LOWER_IS_BETTER",
      "ad_account_access_verified": "boolean",
      "ad_account_verified_ref": "string?",
      "authorized_client_approvers?": ["uuid"],
      "creative_asset_version_ids": ["uuid"],
      "offer_claim_summary": "string",
      "audience_purpose_code": "string",
      "planned_spend_amount": "decimal_string",
      "destination_https_url": "string?",
      "utm_parameters_json?": {
        "utm_source": "string",
        "utm_medium": "string",
        "utm_campaign": "string"
      },
      "tracking_na_reason_code": "NON_PAID_BRANDING_SCOPE | OFFLINE_EVENT_ONLY?"
    },
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`FreezeImcPlanAndEvaluateAspectsOutput`):**
```json
{
  "FreezeImcPlanAndEvaluateAspectsOutput": {
    "imc_plan_id": "uuid",
    "plan_version_no": "integer",
    "imc_status": "DRAFT | IN_REVIEW | APPROVED_FROZEN | SUPERSEDED",
    "campaign_id": "uuid?",
    "campaign_status": "DRAFT | READY_FOR_REVIEW | LAUNCH_BLOCKED | LAUNCH_APPROVED_PENDING_CHANNEL_LIVE | LIVE | PAUSED | COMPLETED | CANCELLED?",
    "auto_matched_aspects?": ["BUDGET_SPEND | COMMERCIAL_TERMS"],
    "invalidated_aspects": ["CREATIVE | OFFER_CLAIM | AUDIENCE_PURPOSE | BUDGET_SPEND | COMMERCIAL_TERMS"],
    "preserved_approved_aspects": ["CREATIVE | OFFER_CLAIM | AUDIENCE_PURPOSE | BUDGET_SPEND | COMMERCIAL_TERMS"],
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.4. `C15-P04` — `RecordCampaignAspectDecision` (`Command — Dual Internal C23 & PORTAL_CLIENT Sign-off`)

- **Mục đích:** Ghi nhận quyết định phê duyệt hoặc từ chối trên đúng `1` khía cạnh xác định (`aspect_code`) gắn chặt với `expected_aspect_sha256` (`409 ASPECT_HASH_CHANGED_SINCE_REVIEW` nếu nội dung đã bị sửa sau khi mở màn hình duyệt — `U19`): nhánh nội bộ đồng bộ với `C23-P02/P03` theo bộ `5` `action_type` chuẩn (`CAMPAIGN_ASPECT_CREATIVE_APPROVAL | CAMPAIGN_ASPECT_OFFER_CLAIM_APPROVAL | CAMPAIGN_ASPECT_AUDIENCE_PURPOSE_APPROVAL | CAMPAIGN_ASPECT_BUDGET_SPEND_APPROVAL | CAMPAIGN_ASPECT_COMMERCIAL_TERMS_APPROVAL`, `Maker != Checker` tại `TEAM`, gắn cờ `self_approved_in_pilot_mode = true` tại `SOLO_PILOT` `INV-22`, kết hợp `AUTO_MATCHED_FROM_M08_M17` cho `BUDGET_SPEND & COMMERCIAL_TERMS` trên `C15-P03` theo `Safe Default Pilot` `DEC-20261123-WAVE4-GRILL-ME` `GM4-06` chỉ cần `1` lượt duyệt gộp của `CMO / Performance Lead` cho `3` khía cạnh chuyên môn), nhánh khách hàng đi qua `PORTAL_CLIENT SECURITY DEFINER` Write Port (kiểm `published_to_client_workspace_id == workspace_id`, `Contract_Workspace_Grants` khớp `CAMPAIGN_ASPECT_APPROVAL` và `actor_principal_id` thuộc `authorized_client_approvers[]` — làn UI `PORTAL_CLIENT_DIRECT` hoãn sang `SL08` theo `GM4-06`, ở `SL04` dùng chứng từ `OFFLINE_CLIENT_EVIDENCE` đạt `M23 CLEAN` xác minh quyền ký `C01-P03` cho B2B / `C01-P02` `buyer_contact_id` cho B2C `U05` hoặc liên kết `M16.DeliverableAccepted`). Duyệt `CREATIVE` tuyệt đối không tự đánh dấu `BUDGET_SPEND = APPROVED`.

**Input Payload Schema (`RecordCampaignAspectDecisionInput`):**
```json
{
  "RecordCampaignAspectDecisionInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "campaign_id": "uuid",
    "aspect_code": "CREATIVE | OFFER_CLAIM | AUDIENCE_PURPOSE | BUDGET_SPEND | COMMERCIAL_TERMS",
    "expected_aspect_sha256": "char(64)",
    "expected_row_version": "integer (bigint)",
    "approval_lane": "INTERNAL_M23_MATRIX | PORTAL_CLIENT_DIRECT | OFFLINE_CLIENT_EVIDENCE | M16_DELIVERABLE_ACCEPTANCE_SYNC",
    "decision": "APPROVE | REJECT",
    "actor_principal_id": "uuid",
    "actor_type": "INTERNAL_STAFF | PORTAL_CLIENT | SYSTEM_SERVICE",
    "expected_permission_version": "integer",
    "m23_approval_decision_id": "uuid?",
    "client_evidence_asset_version_id": "uuid?",
    "m16_acceptance_id": "uuid?",
    "decision_note_redacted": "string?",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`RecordCampaignAspectDecisionOutput`):**
```json
{
  "RecordCampaignAspectDecisionOutput": {
    "campaign_aspect_approval_id": "uuid",
    "campaign_id": "uuid",
    "aspect_code": "CREATIVE | OFFER_CLAIM | AUDIENCE_PURPOSE | BUDGET_SPEND | COMMERCIAL_TERMS",
    "approval_status": "PENDING_CLIENT | APPROVED | REJECTED",
    "approved_aspect_sha256": "char(64)?",
    "self_approved_in_pilot_mode": "boolean",
    "all_applicable_aspects_approved": "boolean",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.5. `C15-P05` — `EvaluateAndConfirmCampaignLaunchGate` (`Command — 6-Check Hard Launch Gate, Honest Channel States C16, CANCEL_CAMPAIGN & CUTOVER_INFLIGHT`)

- **Mục đích:** Cổng duy nhất được phép cấp quyền Launch, xác nhận đã bật kênh thật (`LAUNCH_APPROVED_PENDING_CHANNEL_LIVE -> LIVE`), yêu cầu tạm dừng/cắt lỗ khẩn cấp (`LIVE -> PAUSE_REQUESTED_PENDING_CHANNEL_STOP`), xác nhận đã dừng kênh thật (`-> PAUSED` với ảnh chứng cứ `CLEAN` trên `C16` `INT16`), hủy chiến dịch (`CANCEL_CAMPAIGN` chuyển `DRAFT | READY_FOR_REVIEW | LAUNCH_BLOCKED | LAUNCH_APPROVED_PENDING_CHANNEL_LIVE | PAUSED -> CANCELLED`), hoàn tất chiến dịch (`COMPLETE_CAMPAIGN`) hoặc nạp chiến dịch đang chạy sống `CUTOVER_DRY_RUN -> CUTOVER_COMMIT` (`OC09`, cho `launch_gate_decision_id = null` khi `CUTOVER_DRY_RUN` hoặc `CANCEL_CAMPAIGN` không ghi gate). **Tách rạch ròi `3` nhánh trên Check 3 & Check 6 (`DEC-20261123-WAVE4-GRILL-ME` `GM4-02`):** (i) Paid Media khách hàng (`CLIENT_MEDIA_PASS_THROUGH`) $\rightarrow$ gọi `C17-P04 EVALUATE_GATE` (`media_execution_allowed = true`) + kiểm `ad_account_access_verified = true` (`ad_account_verified_ref` / `client_ad_account_verified_ref NN` nếu `CLIENT_DIRECT_PAY`); (ii) Dịch vụ phi Paid Media khách hàng (`AGENCY_SERVICE_ECONOMICS` / `media_funding_mode = 'NOT_APPLICABLE'`) $\rightarrow$ kiểm `M17.Budgets.status = 'ACTIVE'` qua `C17-P01`, miễn gọi `C17-P04` & đánh dấu `channel_account_access_verified_ok = true` (`NOT_APPLICABLE`); (iii) Tự marketing (`AGENCY_OWN_ACQUISITION`) $\rightarrow$ kiểm `M17.Budgets.status = 'ACTIVE'` (`AGENCY_ACQUISITION_COST`) + tài khoản Ads nội bộ Agency (`ad_account_verified_ref NN`). Cấm mọi đường kéo thả Kanban / Bulk `M24` (`WF-U04`, `INV-25`) và khóa mở mới dưới `MAINTENANCE_COMPLIANCE_LOCK` (`ADR-007`).

**Input Payload Schema (`EvaluateAndConfirmCampaignLaunchGateInput`):**
```json
{
  "EvaluateAndConfirmCampaignLaunchGateInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "campaign_id": "uuid",
    "expected_row_version": "integer (bigint)",
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "operation": "EVALUATE_AND_AUTHORIZE_LAUNCH | CONFIRM_CHANNEL_LIVE | REQUEST_PAUSE_OR_EMERGENCY_STOP | CONFIRM_CHANNEL_PAUSED | COMPLETE_CAMPAIGN | CANCEL_CAMPAIGN | CUTOVER_DRY_RUN | CUTOVER_COMMIT",
    "pause_or_stop_reason_code": "MEDIA_FUNDING_SUSPENDED | CONTRACT_TERMINATED | CLIENT_REQUESTED | CREATIVE_OR_LANDING_INCIDENT | DATA_PRIVACY_INCIDENT | CAMPAIGN_CANCELLED_BEFORE_END?",
    "c16_ops_task_id": "uuid?",
    "channel_evidence_asset_version_id": "uuid?",
    "cutover_baseline?": {
      "target_cutover_status": "LAUNCH_APPROVED_PENDING_CHANNEL_LIVE | LIVE",
      "opening_cumulative_spend_amount": "decimal_string",
      "cutover_as_of_date": "date",
      "suppress_automation_on_cutover": "boolean"
    },
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`EvaluateAndConfirmCampaignLaunchGateOutput`):**
```json
{
  "EvaluateAndConfirmCampaignLaunchGateOutput": {
    "launch_gate_decision_id": "uuid?",
    "campaign_id": "uuid",
    "previous_status": "string",
    "new_status": "LAUNCH_BLOCKED | LAUNCH_APPROVED_PENDING_CHANNEL_LIVE | LIVE | PAUSE_REQUESTED_PENDING_CHANNEL_STOP | PAUSED | COMPLETED | CANCELLED",
    "gate_verdict": "PASSED_AUTHORIZED | BLOCKED | CHANNEL_LIVE_CONFIRMED | PAUSE_DISPATCHED | CHANNEL_STOP_CONFIRMED | CAMPAIGN_CANCELLED | CUTOVER_DRY_RUN_VALIDATED | LEGACY_CUTOVER_BASELINE",
    "six_checks_result": {
      "commercial_start_auth_ok": "boolean",
      "all_five_aspects_hash_matched_ok": "boolean",
      "media_funding_or_budget_gate_ok": "boolean",
      "creative_and_plan_assets_clean_ok": "boolean",
      "tracking_utm_and_https_url_ok": "boolean",
      "channel_account_access_verified_ok": "boolean"
    },
    "blocking_reason_codes": ["string"],
    "spawned_c16_task_id": "uuid?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

**Ví dụ Input/Output (`Example`):**
```json
{
  "ExampleEvaluateAndConfirmCampaignLaunchGate": {
    "input": {
      "idempotency_key": "m15-launch-cmp-2026-0088-v1",
      "request_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "tenant_id": "11111111-1111-4111-8111-111111111111",
      "workspace_id": "22222222-2222-4222-8222-222222222222",
      "legal_entity_id": "33333333-3333-4333-8333-333333333333",
      "campaign_id": "c1500001-0000-4000-8000-000000000001",
      "expected_row_version": 4,
      "actor_principal_id": "a0000002-0000-4000-8000-000000000002",
      "expected_permission_version": 15,
      "operation": "EVALUATE_AND_AUTHORIZE_LAUNCH",
      "correlation_id": "d1500002-0000-4000-8000-000000000002"
    },
    "output": {
      "launch_gate_decision_id": "lg150001-0000-4000-8000-000000000001",
      "campaign_id": "c1500001-0000-4000-8000-000000000001",
      "previous_status": "READY_FOR_REVIEW",
      "new_status": "LAUNCH_APPROVED_PENDING_CHANNEL_LIVE",
      "gate_verdict": "PASSED_AUTHORIZED",
      "six_checks_result": {
        "commercial_start_auth_ok": true,
        "all_five_aspects_hash_matched_ok": true,
        "media_funding_or_budget_gate_ok": true,
        "creative_and_plan_assets_clean_ok": true,
        "tracking_utm_and_https_url_ok": true,
        "channel_account_access_verified_ok": true
      },
      "blocking_reason_codes": [],
      "spawned_c16_task_id": "f1600001-0000-4000-8000-000000000001",
      "row_version": 5,
      "idempotent_replay": false
    }
  }
}
```

---

### 2.6. `C15-P06` — `RecordDailyCampaignSpendAndOutcomeSignal` (`Command — Natural-Key Spend Dedup, STALE Guard CMO-U25, Experiments & Sanitized Learning`)

- **Mục đích:** (1) Ghi nhận/đối soát `Campaign_Spend_Daily` theo khóa tự nhiên `(tenant_id, workspace_id, campaign_id, ad_channel, spend_date, currency_code)` chống đếm trùng giữa `MANUAL_DAILY_P0`, `API_SYNC_P1` (`SL07`) và `VERIFIED_INVOICE_FINAL`, đồng bộ sang `C17-P04 (RECORD_MEDIA_SPEND_SYNC)` hoặc `C17-P03` và đẩy vector `Outcome KPI` (`actual_primary_kpi_value` kèm `Campaigns.metric_polarity` nối `C17-P05`, hiển thị rõ `STALE / PARTIAL` không tính ngày thiếu spend như `0` theo `U20`, công nhận `partner_sharing_mode = 'NONE'` là `NOT_APPLICABLE_PARTNER_NONE` theo `INV-17`), đồng thời **chặn mọi lệnh auto-pause/auto-scale khi `spend_freshness_status = 'STALE'` (`CMO-U25`)**; (2) quản lý `Experiments` (`SL07`, cấm gắn `'WINNER'` khi chưa đủ cỡ mẫu/ngày chạy tối thiểu `M15-AC04`); và (3) lưu/xuất bản `Learning_Items` (`Nhóm A Content-Immutable` `INV-27`, khóa cờ `ENABLE_M15_LEARNING_LIBRARY_P1 = OFF` ở `SL04` chờ mở cùng `M06` tại `SL06/07`, hỗ trợ cả bài học CAPA phi chiến dịch từ `M12` [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md) lẫn bài học phi chiến dịch đúc rút từ `Report_Snapshots` (`UC16`) của `M18` [C18](M18-METRIC-FACTS-EXPORT.md) với `campaign_id = null`, `source_snapshot_id NN` — `GM4-02`, `GM4-06`, `DEC-20261205-WAVE5-GRILL-ME`) qua đủ `4` trạng thái `Maker != Checker` (`PRIVATE_CLIENT_WORKSPACE -> PENDING_DLP_AND_QA_REVIEW -> AGENCY_SANITIZED_APPROVED | REJECTED_UNSANITIZED`, `INV-22`) và cổng kép DLP nội bộ `C20-P02` (`feature_code = 'LEARNING_SANITIZATION_DLP'`, `vendor_code = 'INTERNAL_AGENCY_KNOWLEDGE_BASE'`, `allow_placeholder_pseudonymization = false`: chỉ map `decision == 'ALLOW' -> dlp_scan_verdict = 'CLEAN_ALLOWED'`, mọi `BLOCK` / `ALLOW_WITH_REDACTION` đều ép `'BLOCKED_PII_OR_CLIENT_SECRET'`) + phê duyệt `M23-F04` (`action_type = 'LEARNING_SANITIZATION_PUBLISH_APPROVAL'` cho nguồn `M15` / `M18` hoặc `'CAPA_LESSON_PUBLISH_APPROVAL'` cho nguồn `M12`, `INT22`, `CX-U17`, `[OPEN-GAP: GAP-M12-03]`).

**Input Payload Schema (`RecordDailyCampaignSpendAndOutcomeSignalInput`):**
```json
{
  "RecordDailyCampaignSpendAndOutcomeSignalInput": {
    "idempotency_key": "string(1..128)",
    "request_hash": "char(64)",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "legal_entity_id": "uuid",
    "actor_principal_id": "uuid",
    "expected_permission_version": "integer",
    "expected_row_version": "integer (bigint)?",
    "operation": "UPSERT_DAILY_SPEND_AND_OUTCOME | REGISTER_OR_CONCLUDE_EXPERIMENT | CAPTURE_OR_PUBLISH_LEARNING_ITEM",
    "campaign_id": "uuid | null (NN cho UPSERT_DAILY_SPEND_AND_OUTCOME / REGISTER_OR_CONCLUDE_EXPERIMENT hoặc nguồn M15; cho phép null khi CAPTURE_OR_PUBLISH_LEARNING_ITEM từ non-campaign CAPA của M12 hoặc từ non-campaign Report_Snapshots của M18 UC16)",
    "spend_entry?": {
      "ad_channel": "META_ADS | GOOGLE_ADS | TIKTOK_ADS | ZALO_ADS | KOL_PR | OTHER_PAID",
      "spend_date": "date",
      "currency_code": "char(3)",
      "gross_spend_amount": "decimal_string",
      "impressions_count": "integer",
      "clicks_count": "integer",
      "attributed_conversions_count": "integer",
      "actual_primary_kpi_value": "decimal_string?",
      "spend_source_mode": "MANUAL_DAILY_P0 | API_SYNC_P1 | VERIFIED_INVOICE_FINAL",
      "partner_sharing_mode": "NONE | SUMMARY_FILE | API_READ",
      "observed_coverage_ratio": "decimal_string",
      "trigger_automated_scale_or_pause": "boolean"
    },
    "experiment_payload?": {
      "experiment_id": "uuid?",
      "hypothesis_text": "string",
      "primary_kpi_code": "string",
      "min_required_sample_size": "integer",
      "min_run_days": "integer",
      "observed_sample_size": "integer",
      "elapsed_days": "integer",
      "srm_check_status": "OK | SRM_WARNING",
      "proposed_conclusion_label": "PRE_REGISTERED_DRAFT | RUNNING | WINNER | LOSER | INCONCLUSIVE | STOPPED_EARLY",
      "variants": [
        {
          "variant_key": "CONTROL_A | VARIANT_B | VARIANT_C",
          "allocation_pct": "decimal_string",
          "creative_asset_version_id": "uuid?",
          "sample_size_observed": "integer?",
          "primary_metric_observed": "decimal_string?"
        }
      ]
    },
    "learning_payload?": {
      "learning_item_id": "uuid?",
      "source_module": "M15 | M12 | M18?",
      "source_capa_id": "uuid?",
      "source_snapshot_id": "uuid?",
      "industry_tag_code": "string",
      "channel_tag_code": "META_ADS | GOOGLE_ADS | TIKTOK_ADS | ZALO_ADS | EMAIL_OWNED | KOL_PR | SEO_ORGANIC | OFFLINE_ACTIVATION | MULTI_CHANNEL_GENERAL",
      "title_sanitized": "string",
      "lesson_body_markdown": "string",
      "target_visibility_tier": "PRIVATE_CLIENT_WORKSPACE | PENDING_DLP_AND_QA_REVIEW | AGENCY_SANITIZED_APPROVED | REJECTED_UNSANITIZED",
      "m23_sanitization_approval_decision_id": "uuid?"
    },
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`RecordDailyCampaignSpendAndOutcomeSignalOutput`):**
```json
{
  "RecordDailyCampaignSpendAndOutcomeSignalOutput": {
    "campaign_id": "uuid?",
    "campaign_spend_daily_id": "uuid?",
    "net_spend_delta_synced_to_m17": "decimal_string?",
    "spend_freshness_status": "FRESH | STALE | SYNC_GAP_DEGRADED?",
    "c17_media_funding_status": "FUNDED_ACTIVE | WARNING_LOW_HEADROOM | SUSPENDED | NOT_APPLICABLE?",
    "experiment_id": "uuid?",
    "experiment_conclusion_label": "PRE_REGISTERED_DRAFT | RUNNING | WINNER | LOSER | INCONCLUSIVE | STOPPED_EARLY?",
    "learning_item_id": "uuid?",
    "learning_visibility_tier": "PRIVATE_CLIENT_WORKSPACE | PENDING_DLP_AND_QA_REVIEW | AGENCY_SANITIZED_APPROVED | REJECTED_UNSANITIZED?",
    "dlp_scan_verdict": "CLEAN_ALLOWED | BLOCKED_PII_OR_CLIENT_SECRET?",
    "row_version": "integer (bigint)",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.7. `C15-P07` — `ListOpenCampaignItemsForPrincipal` & `TransferCampaignOwnership` (`Query + Command — M14-F06 2-Phase Handover`)

- **Mục đích:** Phục vụ bàn giao nhân sự `2` pha của `M14-F06` (`PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER`, `UC12`), liệt kê và chuyển quyền sở hữu các `Strategy_Briefs`, `IMC_Plans`, `Campaigns`, `Experiments` đang mở với `source_subtype = 'CAMPAIGN_AND_BRIEF_OWNER'` ánh xạ tất định vào `c14_bucket_category = 'TASK'` (`C14 §2.6`); tuyệt đối không tự động phê duyệt các `Campaign_Aspect_Approvals` hoặc `Launch_Gate_Decisions` đang chờ (`CX-U21`).

**Input Payload Schema (`TransferCampaignOwnershipInput`):**
```json
{
  "TransferCampaignOwnershipInput": {
    "mode": "LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP",
    "idempotency_key": "string(1..128)?",
    "request_hash": "char(64)?",
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "offboarding_case_id": "uuid",
    "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE",
    "from_branch_id": "uuid?",
    "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER",
    "source_subtype": "CAMPAIGN_AND_BRIEF_OWNER",
    "from_principal_id": "uuid",
    "to_principal_id": "uuid?",
    "expected_row_version_map?": [
      {
        "resource_type": "STRATEGY_BRIEF | IMC_PLAN | CAMPAIGN | EXPERIMENT",
        "resource_id": "uuid",
        "expected_row_version": "integer (bigint)"
      }
    ],
    "expected_permission_version": "integer",
    "correlation_id": "uuid"
  }
}
```

**Output Payload Schema (`TransferCampaignOwnershipOutput`):**
```json
{
  "TransferCampaignOwnershipOutput": {
    "c14_bucket_category": "TASK",
    "source_subtype": "CAMPAIGN_AND_BRIEF_OWNER",
    "open_items_count": "integer",
    "transferred_count": "integer",
    "open_items": [
      {
        "resource_type": "STRATEGY_BRIEF | IMC_PLAN | CAMPAIGN | EXPERIMENT",
        "resource_id": "uuid",
        "resource_code": "string",
        "status": "string",
        "current_owner_id": "uuid"
      }
    ],
    "idempotent_replay": "boolean"
  }
}
```

---

## 3. Sự kiện Miền Phát hành & Tiêu thụ (Published & Subscribed Domain Events — `M23-F12` `Lane 2`)

### 3.1. Chuẩn Phong bì Sự kiện Nội bộ (`Event Envelope — ADR-005`)

Mọi sự kiện phát hành từ `M15` ghi vào `M23.Internal_Outbox_Events` (`lane = 'LANE_2_STANDARD_INTERACTIVE'`) trong cùng giao dịch PostgreSQL với bản ghi gốc:

```json
{
  "event_id": "uuid",
  "event_type": "M15.CampaignLifecycleTransitioned",
  "schema_version": "1.0.0",
  "tenant_id": "uuid",
  "workspace_id": "uuid",
  "legal_entity_id": "uuid",
  "occurred_at": "2026-11-22T10:15:00Z",
  "correlation_id": "uuid",
  "causation_id": "uuid",
  "producer_module": "M15",
  "aggregate_type": "CAMPAIGN",
  "aggregate_id": "uuid",
  "aggregate_version": 5,
  "payload": {
    "campaign_id": "uuid",
    "campaign_purpose_scope": "CLIENT_SERVICE_CAMPAIGN",
    "previous_status": "LAUNCH_APPROVED_PENDING_CHANNEL_LIVE",
    "new_status": "LIVE"
  }
}
```

### 3.2. Danh mục 8 Sự kiện Phát hành (`Published Events`)

| Event Name | Khi phát sinh (`Trigger`) | Payload Trọng yếu (`Key Fields`) | Consumers Bắt buộc |
| :--- | :--- | :--- | :--- |
| `M15.StrategyBriefApproved` | `Strategy_Brief_Revisions` được duyệt (`DISCOVERY_PRE_SALES` hoặc `EXECUTION_POST_SOW`) | `brief_id`, `brief_revision_id`, `revision_no`, `brief_stage`, `source_mode`, `brief_version_sha256`, `campaign_purpose_scope`, `business_model`, `buyer_account_id`, `buyer_contact_id`, `deal_id`, `contract_id`, `baseline_status`, `brief_snapshot_summary` (`jsonb` object) | **`M06` (`C06` — 2-Way Synced Wave 5)**, `M07` (`C07` khóa `brief_ref`), `M08` (`C08`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M15.ImcPlanApprovedOrSuperseded` | Đóng băng snapshot `IMC_Plans` (`APPROVED_FROZEN`) hoặc thay thế bởi phiên bản mới | `imc_plan_id`, `brief_id`, `plan_version_no`, `status`, `plan_snapshot_asset_version_id`, `plan_snapshot_sha256`, `currency_code`, `total_planned_media_amount`, `total_planned_production_amount` | `M08`, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M15.CampaignAspectApprovalUpdated` | Một trong `5` khía cạnh trên `Campaign_Aspect_Approvals` được duyệt (gồm cả `AUTO_MATCHED_FROM_M08_M17`), từ chối hoặc bị vô hiệu hóa hạt mịn (`INVALIDATED_BY_CHANGE`) | `campaign_id`, `campaign_aspect_approval_id`, `aspect_code`, `previous_status`, `new_status`, `current_aspect_sha256`, `approved_aspect_sha256`, `approval_lane`, `self_approved_in_pilot_mode` | `M24` (`M24-F05`, `M24-F06`) |
| `M15.CampaignLaunchGateEvaluated` | Ghi bản ghi `Launch_Gate_Decisions` (`PASSED_AUTHORIZED`, `BLOCKED`, `CAMPAIGN_CANCELLED`, `LEGACY_CUTOVER_BASELINE`) | `launch_gate_decision_id`, `campaign_id`, `campaign_purpose_scope`, `economic_scope`, `gate_verdict`, `blocking_reason_codes[]`, `spawned_c16_task_id`, `source_mode` | `M08`, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M15.CampaignLifecycleTransitioned` | `Campaigns.status` chuyển sang `LAUNCH_APPROVED_PENDING_CHANNEL_LIVE`, `LIVE`, `PAUSE_REQUESTED_PENDING_CHANNEL_STOP`, `PAUSED`, `COMPLETED`, `CANCELLED` | `campaign_id`, `campaign_code`, `campaign_purpose_scope`, `economic_scope`, `contract_id`, `order_id`, `budget_id`, `media_funding_auth_id`, `previous_status`, `new_status`, `channel_evidence_asset_version_id`, `source_mode` | `M02` (đối chiếu `source_campaign_ref` cho `AGENCY_OWN_ACQUISITION`), **`M04` (`C04` — 2-Way Synced Wave 5)**, `M08`, `M11` (`C11`), `M12` (`C12` — 2-Way Synced Wave 4), **`M16` (`C16` — 2-Way Synced Step 20b — `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)**, `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M15.CampaignDailySpendRecorded` | Ghi nhận/cập nhật `Campaign_Spend_Daily` (`MANUAL_DAILY_P0`, `API_SYNC_P1`, `VERIFIED_INVOICE_FINAL`) | `campaign_spend_daily_id`, `campaign_id`, `campaign_purpose_scope`, `budget_id`, `media_funding_auth_id`, `ad_channel`, `spend_date`, `currency_code`, `gross_spend_amount`, `net_spend_delta_amount`, `actual_primary_kpi_value`, `metric_polarity`, `spend_source_mode`, `spend_freshness_status` | `M17` (`C17`), **`M18` (`C18` — 2-Way Synced Wave 5 — `CAC/ROAS/CPL`)**, `M24` (`M24-F06`) |
| `M15.ExperimentConcludedOrStopped` | Kết luận hoặc dừng sớm `Experiments` (`SL07` khi `ENABLE_M15_EXPERIMENTS_P1 = ON`) | `experiment_id`, `campaign_id`, `primary_kpi_code`, `observed_sample_size`, `min_required_sample_size`, `elapsed_days`, `min_run_days`, `srm_check_status`, `conclusion_label` | **`M18` (`C18` — 2-Way Synced Wave 5)**, `M24` (`M24-F05`, `M24-F06`) |
| `M15.LearningItemSanitizedAndPublished` | `Learning_Items` vượt qua DLP `C20-P02` + duyệt `M23-F04` nâng lên `AGENCY_SANITIZED_APPROVED` (`SL06/07` khi `ENABLE_M15_LEARNING_LIBRARY_P1 = ON`) | `learning_item_id`, `source_module` (`M15 \| M12 \| M18`), `source_capa_id` (`uuid?`), `source_snapshot_id` (`uuid?`), `source_campaign_id` (`uuid?`), `visibility_tier`, `industry_tag_code`, `channel_tag_code`, `dlp_scan_verdict`, `m23_approval_decision_id`, `content_sha256` | **`M06` (`C06` — 2-Way Synced Wave 5 — nạp chỉ mục RAG qua `C20-P02` ở `SL07B` khi `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` & `ENABLE_M06_RAG_KNOWLEDGE_P1 = ON` theo `GM5-08`)**, `M12` (`C12` — 2-Way Synced Wave 4 — đối chiếu tri thức `CAPA` & vòng cải tiến `M12-F08` khi mở kho `SL06/07`), **`M18` (`C18` — 2-Way Synced Wave 5 — xác nhận xuất bản bài học chiến lược từ `Report_Snapshots` `UC16`)**, `M24` (`M24-F01`, `M24-F05`, `M24-F06`) |

### 3.3. Sự kiện Tiêu thụ (`Subscribed Events`)

| Sự kiện Nguồn (`Producer.Event`) | Hành vi Xử lý Idempotent tại `M15` |
| :--- | :--- |
| `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` | Cập nhật tham chiếu `buyer_contact_id` trên `Strategy_Briefs` / `Campaigns` đang mở (giữ nguyên bất biến các revision đã đóng băng); đánh giá lại thẩm quyền người duyệt khách hàng (`authorized_client_approvers[]`) trên `Campaign_Aspect_Approvals` (`PENDING_CLIENT`). |
| `M02.LeadCreated`, `M02.LeadStatusOrHandoverChanged`, `M02.LeadConvertedToDeal`, `M02.DealWonHandedOff` | Cập nhật số lượng Lead/MQL/Deal quy chiếu theo `source_campaign_ref` cho chiến dịch `AGENCY_OWN_ACQUISITION`; mở gợi ý nâng `Strategy_Briefs` từ `DISCOVERY_PRE_SALES` sang `EXECUTION_POST_SOW` khi nhận `M02.DealWonHandedOff` (`FAST_TRACK_APPROVED` hoặc `QUOTE_ACCEPTED`). |
| `M07.QuoteAccepted`, `M07.QuoteSuperseded`, `M07.QuoteExpiredOrRejected`, `M07.QuoteLostOrVoided` | Liên kết `quote_id` đã chốt sang `Strategy_Briefs`; nếu Quote bị thay thế/hủy trước hợp đồng và có đổi điều khoản thương mại/offer thì đánh dấu `COMMERCIAL_TERMS` / `OFFER_CLAIM` cần rà soát lại. |
| `M08.ContractActivated`, `M08.OrderScheduleCommitted`, `M08.DeliveryHandoffUpdated`, `M08.StartAuthorizationUpdated`, `M08.ContractCancelledOrTerminated` | Đồng bộ SOW/`Customer_Promises` để mở khóa `EXECUTION_POST_SOW`; nhận `M08.StartAuthorizationUpdated` kiểm tra cờ `CREATIVE_ONLY_NO_MEDIA` (`CEO-U05`); khi nhận `M08.ContractCancelledOrTerminated`, tự động chuyển mọi `Campaigns` đang `LIVE` sang `PAUSE_REQUESTED_PENDING_CHANNEL_STOP` và mở Task dừng kênh khẩn cấp trên `C16` (fallback `now() + 30m UTC` nếu `GAP-16`). |
| `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned` | Thực thi chống rollback quyền (`ADR-003`), khóa thao tác của nhân sự đang offboard, chuyển mục mở thuộc bucket `CAMPAIGN_AND_BRIEF_OWNER -> TASK` sang Custodian/Successor mà không tự động approve cổng Launch (`CX-U21`). |
| `M16.ProjectInitialized`, `M16.TaskCompleted` *(2-Way Synced Step 20b — `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`)*, `M16.DeliverableAccepted` | Gắn `m16_project_id` vào `Strategy_Briefs`/`Campaigns`; cập nhật kết quả Task xác minh baseline `UNKNOWN` và **đối khớp `M16.TaskCompleted` theo `task_id == Campaigns.active_c16_ops_task_id` chấp nhận cả `source_module IN ('M15', 'M17')`** (giúp `AdOps` hoàn tất chung Task Kill-Switch do `M17` khởi tạo không phải tải ảnh dừng Ads lần 2, kiểm chứng đính kèm `Asset_Versions = CLEAN` trước khi cho phép `CONFIRM_CHANNEL_LIVE / CONFIRM_CHANNEL_PAUSED`, giữ nguyên `does_not_imply_acceptance = true` `INV-05`); đồng bộ nghiệm thu deliverable sang khía cạnh `CREATIVE` nếu khớp `approved_aspect_sha256`. |
| `M17.BudgetRevisionApproved`, `M17.BudgetAdjustedOrReallocated`, `M17.ActualCostRecordedOrReversed`, `M17.BudgetPacingOrOverrunAlertRaised`, `M17.MediaFundingStatusChanged`, `M17.CampaignProjectHealthUpdated`, `M17.BudgetClosedOrFrozen` | Khi `M17.MediaFundingStatusChanged` báo `SUSPENDED` hoặc `M17.BudgetClosedOrFrozen` đóng băng ngân sách, `M15` tự động chuyển chiến dịch `LIVE` sang `PAUSE_REQUESTED_PENDING_CHANNEL_STOP` (**liên kết `Campaigns.active_c16_ops_task_id = active_kill_switch_task_id` của `M17` tránh đẻ trùng Task; nếu `M17.BudgetClosedOrFrozen` chưa có task dừng kênh thì `M15` tự động sinh Task khẩn qua `C16.CreateTaskByBusinessKey` với `source_module = 'M15'` và gán vào `active_c16_ops_task_id`**) và khóa `Launch_Gate_Decisions`; khi vượt trần `Optimization_Envelope` (`M15-AC03`) thì vô hiệu hóa hạt mịn `BUDGET_SPEND`. |
| `M19.InboundEventPersisted`, `M19.SyncCoverageGapReported` | Nhận dữ liệu `CAMPAIGN_METRIC` ở `SL07` (`ENABLE_M15_ADS_API_SYNC_P1 = ON`); khi nhận `M19.SyncCoverageGapReported`, chuyển ngay `spend_freshness_status = 'SYNC_GAP_DEGRADED'` và kích hoạt khóa `CMO-U25` cấm auto-pause/auto-scale trên dữ liệu thiếu hụt (`U20`). |
| `M20.LegalHoldChanged`, `M20.SubjectErasureExecuted`, `M20.DataIncidentEscalated` | Đồng bộ `active_legal_hold_ids uuid[]` (không áp lên `Brief_Templates`); chạy scrub PII đa chủ thể `INV-27` (`Lane 3 SELECT ... FOR UPDATE` dưới `privacy_erasure_system_role`) trên cả **`3` bảng `Nhóm A Content-Immutable` (`Strategy_Brief_Revisions`, `IMC_Plans`, `Learning_Items`)** — giữ nguyên `content_sha256` gốc, tính `redacted_content_sha256` và thu hồi các bản nháp `Learning_Items` chưa duyệt xuất bản sang `REJECTED_UNSANITIZED` / `ARCHIVED`; tạm dừng khẩn cấp chiến dịch bị ảnh hưởng bởi `Data_Incident` mức `S1/S2`. |
| `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated` | Đồng bộ kết quả phê duyệt nội bộ (`CAMPAIGN_ASPECT_CREATIVE_APPROVAL \| CAMPAIGN_ASPECT_OFFER_CLAIM_APPROVAL \| CAMPAIGN_ASPECT_AUDIENCE_PURPOSE_APPROVAL \| CAMPAIGN_ASPECT_BUDGET_SPEND_APPROVAL \| CAMPAIGN_ASPECT_COMMERCIAL_TERMS_APPROVAL \| LEARNING_SANITIZATION_PUBLISH_APPROVAL`) sang `Campaign_Aspect_Approvals` / `Learning_Items`; nếu `M23.AssetScanStatusUpdated` trả `INFECTED` cho creative/snapshot đã gắn thì lập tức vô hiệu hóa khía cạnh liên quan và chặn Launch Gate (`INV-11`); đóng/mở an toàn các cờ `P1` gồm `ENABLE_M15_LEARNING_LIBRARY_P1` (`RV20`). |
| `M11.TicketCreatedOrTriaged`, `M11.MajorIncidentOrEscalationUpdated` | Đồng bộ cảnh báo sự cố landing page / tracking UTM / lỗi hiển thị quảng cáo gắn `m15_campaign_id` (`C11`) lên `Campaign Execution Console`; khi phát sinh `Major_Incidents` mức `P0/P1` trên chiến dịch đang `LIVE`, bật cảnh báo khẩn đề xuất `REQUEST_PAUSE` (`C15-P05`) kèm `incident_group_key` (`RV19`). |
| `M12.CapaActionUpdatedOrLessonPublished` | Tại `SL04` (`ENABLE_M15_LEARNING_LIBRARY_P1 = OFF`), bài học CAPA dừng sạch tại `M12.Corrective_Actions_CAPA = EFFECTIVENESS_VERIFIED`; từ `SL06/07` (khi bật cờ cùng `M06`), tiếp nhận bài học đúc rút từ CAPA của `M12` (`C12` — `CR-20261122-M12-VOC-RECOVERY-ALIGNMENT`) sang `M15.Learning_Items` qua `C15-P06` (`source_module = 'M12'`, `source_capa_id`, `campaign_id = null` được phép ở cả Input & Output đối với non-campaign CAPA) **chỉ sau khi vượt cổng kép `C20-P02 DLP Clean (dlp_scan_verdict = 'CLEAN_ALLOWED') + M23-F04 Approval (CAPA_LESSON_PUBLISH_APPROVAL)`** (`[OPEN-GAP: GAP-M12-03]`, `CX-U17`, `INT22`). |
| `M04.JourneyInstanceEnrolled`, `M04.AudienceSegmentRefreshed` | Đồng bộ read-only lưu lượng enroll hành trình tự động gắn `campaign_id` và trạng thái làm mới phân khúc đối tượng tái sử dụng (`Audience_Segments` tại `SL07` khi bật `ENABLE_M04_AUDIENCE_SEGMENTS_P1 = ON`) từ `M04` (`C04`) phục vụ đối chiếu phạm vi `AUDIENCE_PURPOSE` & theo dõi thực thi chiến dịch (`CR-20261123-M04-JOURNEY-ALIGNMENT`). |
| `M18.KpiDefinitionOrTargetActivated`, `M18.ReportSnapshotPublishedOrRestated`, `M18.ClosedLoopConversionExportStatusChanged` | Đồng bộ read-only phiên bản công thức KPI/chỉ tiêu `primary_kpi_code` (`metric_polarity`), bản chụp kỳ báo cáo chiến dịch đóng băng/đính chính (`Report_Snapshots` `UC16`) và trạng thái đối soát chuyển đổi khép kín `Offline Conversions` đẩy ra nền tảng quảng cáo (`SL07`) từ `M18` ([C18](M18-METRIC-FACTS-EXPORT.md), `CR-20261204-M18-BI-REPORTING-ALIGNMENT`). |
| `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked` | Đồng bộ chế độ chia sẻ đối tác (`partner_sharing_mode`), độ phủ (`COMPLETE \| PARTIAL \| UNKNOWN \| NOT_APPLICABLE_PARTNER_NONE`) và trạng thái thu hồi chia sẻ từ `M21` ([C21](M21-PARTNER-RESULTS-EVENTS.md), `CR-20261206-STEP21-M21-M22-ALIGNMENT`) để cập nhật ngữ cảnh chiến dịch / `C15-P06` và chuyển `NOT_APPLICABLE_PARTNER_NONE` sang `C17-P05` khi `partner_sharing_mode = 'NONE'` (`INV-17`, cấm coi là `0` hay cảnh báo thiếu giả). |

---

## 4. Ma trận Kiểm thử Hợp đồng (`Contract Test Matrix` — `C15-T01..C15-T14`)

> **Trạng thái kiểm chứng hiện tại (`Documentation-Only`):** Toàn bộ ca kiểm thử hợp đồng dưới đây đều ở trạng thái **`Not Run`**.

| Mã Test | Cổng / Sự kiện | Kịch bản Kiểm thử & Kỳ vọng Hợp đồng (`Expected Semantics`) | Kết quả Kỳ vọng (`HTTP / Event`) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `C15-T01` | `C15-P01` (`BOPLA & C07 Brief Verification`) | (a) `M07` gọi kiểm tra `brief_ref` khớp `brief_version_sha256` nhận `sha256_verified = true` + `brief_snapshot_summary`; (b) `PORTAL_CLIENT` / `INTERNAL_MASKED_FINANCE` gọi `C15-P01` nhận `total_planned_production_amount = null`, riêng `PORTAL_CLIENT` chỉ thấy số tiền chi tiêu của `CLIENT_MEDIA_PASS_THROUGH` (trả `null`/ẩn hoàn toàn chi phí nội bộ `AGENCY_SERVICE_ECONOMICS`, chiến dịch `AGENCY_OWN_ACQUISITION` và ghi chú nội bộ theo `BOPLA CEO-U17`, `O06 = AGGREGATE_ONLY`), truy cập chéo khách trả `404 RESOURCE_NOT_FOUND_OR_DENIED`. | `200 OK` / `404` | `Not Run` |
| `C15-T02` | `C15-P02` (`2-Stage Brief, Fake-0 Guard & C16 Fallback`) | Tạo Brief cho khách `B2C` (`buyer_account_id = null, buyer_contact_id NN`, `U05`) tách rõ `source_mode` khỏi `commercial_source_mode`: truyền baseline `0` không bằng chứng bị chặn `422 FAKE_ZERO_BASELINE_FORBIDDEN`; truyền `baseline_status = 'UNKNOWN'` tạo revision và đẻ Task `C16` (`assignee_user_id XOR queue_id`, không gắn `CONTRACT` trần, tự fallback tầng 2 `now() + 24h UTC` khi `C23-P04` trả `422 CALENDAR_NOT_CONFIGURED` `GAP-16`). | `422` / `200 OK` + Task `C16` | `Not Run` |
| `C15-T03` | `C15-P02` (`Epistemic Commitment Gate`) | Đánh dấu mục tiêu `200 Leads` là `CONTRACTUAL_COMMITMENT` nhưng không có `sow_promise_ref` hợp lệ từ `C08-P01` (`CMO-U14`, `CMO-U15`) $\rightarrow$ từ chối cứng. | `422 UNBACKED_CONTRACTUAL_COMMITMENT` | `Not Run` |
| `C15-T04` | `C15-P03` (`Untrusted Live URL Snapshot Guard`) | Đóng băng `IMC_Plans` (`FREEZE_IMC_SNAPSHOT` trả `campaign_id = null` hợp lệ) chỉ truyền link Google Sheet/Canva sống trên `working_doc_url_untrusted` hoặc truyền `Asset_Versions.scan_status != 'CLEAN'` (`CMO-U11`, `INV-11`) $\rightarrow$ bị từ chối. | `422 UNTRUSTED_LIVE_DOC_SNAPSHOT_REQUIRED` / `422 ASSET_VERSION_NOT_CLEAN` | `Not Run` |
| `C15-T05` | `C15-P03` (`Economic Scope Isolation`) | Tạo chiến dịch `AGENCY_OWN_ACQUISITION` nhưng trỏ vào `budget_id` thuộc `CLIENT_MEDIA_PASS_THROUGH` (hoặc trộn chi phí nội bộ vào `300M` media khách `CMO-U18`) $\rightarrow$ từ chối cứng. | `422 CAMPAIGN_ECONOMIC_SCOPE_MISMATCH` | `Not Run` |
| `C15-T06` | `C15-P03` & `C15-P04` (`5-Aspect Granular Invalidation & Fast-Path`) | (a) Chiến dịch khớp `100%` `M08.Orders` & `M17.Budgets ACTIVE` (`media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`) tự kế thừa `APPROVED (AUTO_MATCHED_FROM_M08_M17)` cho `BUDGET_SPEND & COMMERCIAL_TERMS`; (b) Khi `5` khía cạnh đã `APPROVED`, cập nhật Creative `v1 -> v2` chỉ vô hiệu hóa `CREATIVE` (giữ `BUDGET_SPEND = APPROVED`), còn tăng ngân sách vượt envelope vô hiệu hóa `BUDGET_SPEND` (`M15-AC01`, `M15-AC03`). | `200 OK` + `M15.CampaignAspectApprovalUpdated` | `Not Run` |
| `C15-T07` | `C15-P04` (`Maker != Checker & Client Sign-off`) | (a) Ở `TEAM` mode, người tạo tự duyệt khía cạnh nội bộ bị chặn `403 SOD_MAKER_CHECKER_VIOLATION` (`SOLO_PILOT` gắn `self_approved_in_pilot_mode = true`); (b) `PORTAL_CLIENT` không thuộc `authorized_client_approvers[]` (đã nạp qua `C15-P03`) bị chặn `403 UNAUTHORIZED_CLIENT_APPROVER` (làn UI `PORTAL_CLIENT_DIRECT` khóa tới `SL08`, ở `SL04` dùng `OFFLINE_CLIENT_EVIDENCE` `CLEAN`). | `403` / `200 OK` | `Not Run` |
| `C15-T08` | `C15-P05` (`6-Check Launch Gate: 3 Branches & Tracking QA`) | Kiểm đủ `3` nhánh Check 3 & Check 6: (a) Paid Media khách hàng bị chặn `422` khi `CREATIVE_ONLY_NO_MEDIA`, `C17-P04` trả `false`, thiếu `ad_account_verified_ref` hoặc thiếu UTM/HTTPS (`M15-AC02..03`); (b) Dịch vụ phi Paid Media (`AGENCY_SERVICE_ECONOMICS / NOT_APPLICABLE`, `NON_PAID_BRANDING_SCOPE`) kiểm `C17-P01 ACTIVE`, miễn `C17-P04`/Check 6/UTM hợp lệ; (c) `AGENCY_OWN_ACQUISITION` kiểm `Budgets ACTIVE` + tài khoản Ads nội bộ. | `422` / `200 OK` | `Not Run` |
| `C15-T09` | `C15-P05` (`Honest Channel Live/Stop, C16 Sync & Cancel`) | `EVALUATE_AND_AUTHORIZE_LAUNCH` cấp grant đọc `CAMPAIGN` sạch BOPLA cho `AdOps`, đưa sang `LAUNCH_APPROVED_PENDING_CHANNEL_LIVE`; `CONFIRM_CHANNEL_LIVE / PAUSED` thiếu ảnh `M23 CLEAN` bị chặn `422`; đối khớp `M16.TaskCompleted` theo `active_c16_ops_task_id` cho cả `source_module IN ('M15', 'M17')` (tự sinh Task `+30m UTC` khi `BudgetClosedOrFrozen` chưa có task); `CANCEL_CAMPAIGN` chuyển sang `CANCELLED` hợp lệ. | `422` / `200 OK` + `M15.CampaignLifecycleTransitioned` | `Not Run` |
| `C15-T10` | `C15-P06` (`Spend Dedup, VND Quantum, U20 & STALE Guard`) | (a) Nhập `VND` lẻ thập phân bị chặn `422 INVALID_CURRENCY_QUANTUM_OR_AMOUNT`; (b) Nạp `API_SYNC_P1` trùng ngày `MANUAL_DAILY_P0` chỉ đồng bộ `net_spend_delta_amount` kèm `actual_primary_kpi_value` + `metric_polarity` sang `C17`; (c) Thiếu spend 1 ngày hiển thị rõ `STALE / PARTIAL` không coi như `0` (`U20`), truyền `trigger_automated_scale_or_pause = true` khi `STALE` bị chặn `422 AUTOMATED_OPTIMIZATION_BLOCKED_ON_STALE_DATA` (`CMO-U25`); `partner_sharing_mode = 'NONE'` hợp lệ (`INV-17`). | `422` / `200 OK` + `M15.CampaignDailySpendRecorded` | `Not Run` |
| `C15-T11` | `C15-P06` (`Experiment Guard, SL04 Learning Flag & Non-Campaign CAPA / M18 Snapshot`) | (a) Ở `SL04` gọi `Experiments` hoặc `Learning_Items` (`ENABLE_M15_LEARNING_LIBRARY_P1 = OFF`) trả `422 CAPABILITY_DISABLED`; (b) Ở `SL07` gắn `'WINNER'` non mẫu bị chặn `422` (`M15-AC04`); (c) Ở `SL06/07`, xuất bản `Learning_Items` từ non-campaign CAPA `M12` (`campaign_id = null` ở cả Input & Output) và từ `Report_Snapshots` phi chiến dịch `M18` (`UC16`, `campaign_id = null`, `source_snapshot_id NN`, dùng `LEARNING_SANITIZATION_PUBLISH_APPROVAL`; đọc lại qua `C15-P01` trả `source_module = 'M18'` & `source_snapshot_id`) qua đủ `4` trạng thái `Maker != Checker` (`PENDING_DLP_AND_QA_REVIEW | REJECTED_UNSANITIZED`) và cổng DLP `C20-P02` (`422 LEARNING_DLP_SANITIZATION_FAILED` nếu còn PII/tên khách). | `422` / `200 OK` | `Not Run` |
| `C15-T12` | `C15-P05` (`Cutover & DR Fence`) & `M20` (`INV-27` 3 Bảng) | (a) `CUTOVER_DRY_RUN` trả `launch_gate_decision_id = null, gate_verdict = 'CUTOVER_DRY_RUN_VALIDATED'`, sau đó `CUTOVER_COMMIT` (`target_cutover_status`) ghi `LEGACY_CUTOVER_BASELINE` (`OC09`); bật `MAINTENANCE_COMPLIANCE_LOCK` chặn Launch mới (`503`) tới khi `M20.VerifyPostRestoreComplianceGate` xong (`ADR-007`); (b) Nhận `2` lệnh `M20.SubjectErasureExecuted` liên tiếp trên `Strategy_Brief_Revisions`, `IMC_Plans` & `Learning_Items` ngoài `Legal_Hold` chạy `Lane 3 SELECT ... FOR UPDATE` scrub đủ cả `2` chủ thể theo `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc và thu hồi nháp `Learning_Items` chưa duyệt sang `REJECTED_UNSANITIZED` / `ARCHIVED` (`INV-27`). | `200 OK` / `503` | `Not Run` |
| `C15-T13` | `C15-P02..P07` (`Idempotent Replay — 200 OK`) | Gửi lại bất kỳ lệnh ghi nào với cùng `(tenant_id, workspace_id, idempotency_key)` và cùng `request_hash` $\rightarrow$ trả nguyên kết quả cũ với `idempotent_replay = true`, không sinh trùng dòng `Launch_Gate_Decisions` hay sự kiện Outbox (`INV-28`). | `200 OK` | `Not Run` |
| `C15-T14` | `C15-P02..P07` (`Hash Mismatch & Stale Version — 409 Conflict`) | Gửi lại cùng `idempotency_key` nhưng khác `request_hash`, hoặc gọi `C15-P02..P07` với `expected_aspect_sha256` / `expected_row_version` đã cũ (`U19` TOCTOU) $\rightarrow$ từ chối tức thì không ghi đè (`INV-09`, `INV-28`). | `409 IDEMPOTENCY_PAYLOAD_MISMATCH` / `409 ASPECT_HASH_CHANGED_SINCE_REVIEW` | `Not Run` |
