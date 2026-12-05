# Change Proposal: `CR-20261204-M06-AI-COPILOT-ALIGNMENT`

- **Change_ID:** `CR-20261204-M06-AI-COPILOT-ALIGNMENT`
- **Status:** `Applied` *(Đã áp dụng đồng bộ additive 2 chiều toàn bộ `26` tệp = `13` cặp Contract + Module thuộc Wave 1–5 với `[PENDING-BACKSYNC] = 0`; bảo toàn tuyệt đối `0` bytes sửa đổi trên `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`, `SL01-INTERNAL-WORK.md`, `M16-WORK-PROJECTS-TASK-CORE.md`, `M16-TASK-CORE-COMMANDS.md`)*
- **Created_At:** `2026-12-04`
- **Applied_At:** `2026-12-04`
- **Approved_By:** `Chủ dự án (Project Owner)` • **Approved_Scope:** `M06 Stage 2 Spec/Contract Publication & Wave 1–5 2-Way Additive Alignment` • **Decision_Ref:** `DEC-20261204-M06-GRILL-ME` *(`M06` Research Gate + `5/5 BLK-M06-01..05 = Option A`)* • **Approved_At:** `2026-12-04`
- **Implementation_Complexity:** `L` *(`SL00–SL06 P0 = 0` bảng active, `ENABLE_M06_AI_COPILOT_P1 = OFF` thỏa `M06-AC03`/`RV20`; `SL07 P1 PG-First = 9/10` bảng active trên cùng cụm Managed PostgreSQL `pg_trgm + pgvector` theo `ASM-SZ-05`/`ASM-SZ-09`, `0` Vector DB rời, `0` mutating tools; `Post-SL07 P2 = 1/10` bảng `AI_Model_Backtest_Runs` khóa cờ `ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2 = OFF` ở `SL06–SL07`)*
- **Master_Merge_Flag:** `[PENDING-MASTER-MERGE]` *(đăng ký tại `MDQ-23` trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) để hợp nhất một lần ở Đầu Wave 6 qua `master-sync`, giữ bất biến `SHA-256` `Master v1.9`)*
- **Phân loại nguồn:** `[PROPOSED-EXTENSION]` + `[BACKWARD-CONTRACT-DRIFT]` *(100% mở rộng additive lên `13` cặp Contract + Module Wave 1–5, giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref` và giữ nguyên `Status` từng tài liệu đích)*
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Software Test Status:** `Not Run` *(Documentation-Only)*

---

## 1. Bối cảnh, Lý do Thay đổi & Phạm vi EARS (`[PROPOSED]`)

Sau khi hoàn tất hồ sơ nghiên cứu [m06-research-20261123.md](../../../03-planning/research/m06-research-20261123.md) ([WAVE-5-PLAN.md](../../../03-planning/waves/WAVE-5-PLAN.md), [M06-COMPLETION-PLAN.md](../../../03-planning/modules/M06-COMPLETION-PLAN.md)) và nhận phê duyệt trọn vẹn `5/5` quyết định `BLK-M06-01..05 = Option A` theo `DEC-20261204-M06-GRILL-ME`, dự án ban hành đặc tả độc lập module `M06` ([M06-AI-COPILOT-GOVERNED.md](../../modules/M06-AI-COPILOT-GOVERNED.md), `Status: Draft_Complete`, `M06-F01..08`, `UF-M06-01..03`, `10` bảng `ADR-004`, `M06-T01..20`) cùng hợp đồng công khai [M06-AI-COPILOT-PROVENANCE-EVENTS.md](../../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md) (`C06 v1.0`, `Status: Draft (Surface Frozen)`, `8` Ports `C06-P01..P08`, `6` Published Events, `31` Subscribed Events). Change Proposal này áp dụng đồng bộ **100% additive `2` chiều** lên toàn bộ **`26` tệp = `13` cặp Contract + Module** thuộc Wave 1–5 (đáp ứng trọn vẹn **Rule `4b` `SEC03`**, **Rule `4c` `M24` Projections**, **Rule `4d` Cross-Contract Symmetry**, **Rule `5` `INV-27`** và **`[PENDING-BACKSYNC] = 0`**) trong khi bảo toàn `0` bytes sửa đổi lên `Master v1.9` và `SL01 / M16 / C16`.

- **Tóm tắt hành vi EARS `[PROPOSED]` (`decision_ref: DEC-20261204-M06-GRILL-ME`, `CR-20261204-M06-AI-COPILOT-ALIGNMENT`):**
  1. **Khi** `M06` gọi LLM/STT bên ngoài trên `M24-F07 Lane 3` (`AI_Inference_Jobs`), **hệ thống phải** thực thi kiểm quyền 2 lớp `acting_user ∩ M06_AI_SERVICE_PRINCIPAL` (chặn cứng `PORTAL_CLIENT -> 404` & `M22` HRM), đi qua cổng bắt buộc `C20-P02` (server-side DLP + `Vendor_Data_Flows = APPROVED` Luật `91/2025/QH15` + `NĐ 356/2025/NĐ-CP`, `training_opt_out != ZDR`), giải mã `Placeholder_Vault` qua `C20-P02B DetokenizePlaceholderVault` (`vault.actor_id == caller_id` + live `M14`), và áp dụng fencing `INV-26` (6 cột `lease_token` CAS 3 pha + 8-branch Reaper).
  2. **Khi** Reviewer duyệt và áp dụng bản nháp (`C06-P03`), **hệ thống phải** cấm tuyệt đối bulk approve (`C24-P01`, `INV-25`), khóa xác nhận từng trường thương mại/phủ định `INT27`, ký `ai_draft_approval_token` khóa 7 yếu tố TOCTOU (`M06-AC02`, khớp `C16#L54-L60`), chỉ đổ nháp tin nhắn sang `M03.Conversation_Drafts` (cấm gọi `C03-P03`), và tước ảnh/URL Markdown chống Zero-Click (`CVE-2025-32711`, `U22`, `INT28`).
  3. **Khi** `M20.SubjectErasureExecuted` phát sinh, **hệ thống phải** thực thi `INV-27` (`Lane 3 SELECT ... FOR UPDATE` bởi `privacy_erasure_system_role`) trên **`M06.AI_Drafts`** và **`M06.AI_Call_Transcripts`**, xóa tức thì `M06.AI_Knowledge_Chunks` & AI cache (`Master L3180, L3194`), và giữ bất biến `2` bảng `Nhóm C` (`M06.AI_Usage_And_Quota_Ledger`, `M06.AI_Evaluations_And_Guard_Events`).

---

## 2. Danh mục `26` Tệp = `13` Cặp Contract & Module Wave 1–5 Đồng bộ Additive (`[PENDING-BACKSYNC] = 0`)

### 2.1. Nhóm `8` Tệp = `4` Cặp Nền tảng Wave 1 (`C20/M20, C14/M14, C23/M23, C24/M24`)

| STT | Module | Tệp Contract & Module | Nội dung Đồng bộ Additive với `M06` / `C06` (`Rule 4b/4c/4d/5`) | Trạng thái |
|---:|---|---|---|---|
| 1–2 | `M20` | [C20](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [M20](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | Bổ sung `AI_RAG_QUERY` vào `C20-P02`, bổ sung JSON Schema chính thức `C20-P02B DetokenizePlaceholderVault`, thêm `AI_DRAFT \| AI_CALL_TRANSCRIPT` vào `C20-P04 owner_resource_type` (**Rule `4b`**), thêm `M06.AI_Drafts` & `M06.AI_Call_Transcripts` vào danh mục `Nhóm A Content-Immutable` của `M20.SubjectErasureExecuted` (**Rule `5` `INV-27`**) kèm loại trừ 2 bảng `Nhóm C`, thêm `M06` & `7` scopes vào `M20.LegalHoldChanged`, thêm `M06` vào `M20.DataIncidentEscalated` và đăng ký `C20 §3.3` tiêu thụ `M06.PromptInjectionOrToolDenialDetected`. | `Synced Additive` |
| 3–4 | `M14` | [C14](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [M14](../../modules/M14-ORG-ACCESS-DELEGATION.md) | Bổ sung đủ `10` `resource_type` `AI_*` của `M06` vào `C14 §2.2` & kiểm `target_legal_entity_id`; đăng ký `M06` trên `M14.Service_Principals` với thuộc tính `AI_AGENT` (`M06_AI_SERVICE_PRINCIPAL`, giao quyền 2 lớp, khóa cứng `PORTAL_CLIENT -> 404`); bổ sung `7` scopes vào `Legal_Hold_Scope_Registry`; thêm dòng `C06-P08` vào Offboarding Rollup Table; thêm `M06` (`C06`) vào Consumers của `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned`, `M14.WorkspaceActivated`. | `Synced Additive` |
| 5–6 | `M23` | [C23](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [M23](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) | Bổ sung `M06` vào Consumers header & `M23.FeatureFlagUpdated`; thêm `10` `aggregate_type` `AI_*` trên `C23-P01`; thêm `AI_MODEL_POLICY_ACTIVATION` (giữ nguyên `AI_DRAFT_TASK_CONFIRMATION`) trên `C23-P02`; đồng bộ `100%` **Rule `4b`** `AI_DRAFT \| AI_CALL_TRANSCRIPT` trên `RegisterAssetVersionInput` & `DownloadGatewayStep3Input`; thêm `M06` (`C06`) vào Consumers của `M23.ApprovalDecisionRecorded` & `M23.AssetScanStatusUpdated`; đăng ký `C23 §3.3` tiêu thụ `4` sự kiện `M06.*` (`M23-F06/F08`); cập nhật **Rule `5` `INV-27`** cho `M06.AI_Drafts`, `M06.AI_Call_Transcripts` & loại trừ `2` bảng `Nhóm C` tại cả `M23 §6.1` lẫn `S-T08`. | `Synced Additive` |
| 7–8 | `M24` | [C24](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md), [M24](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | Bổ sung `4` `task_type` `AI_CALL_TRANSCRIBE \| AI_SUMMARY_OR_DRAFT \| AI_RAG_REINDEX \| AI_LEAD_SCORE_EVAL` trên `C24-P04` (`Lane 3`); khóa tường minh cấm `M06` Bulk Auto-Approve/Send trên `C24-P01` & `M24-F03` (`INV-25`); thêm `M06` (`C06`) vào Consumers của `M24.QueueBackpressureStateChanged`; đăng ký `M24-F01/05/06` (`119 -> 125` sự kiện) tiêu thụ đủ `6` sự kiện `M06.*` (chỉ chiếu lên projection hợp lệ **Rule `4c`**, chặn `PORTAL_CLIENT`). | `Synced Additive` |

### 2.2. Nhóm `18` Tệp = `9` Cặp Nghiệp vụ Wave 2–5 (`C15/M15, C03/M03, C02/M02, C01/M01, C05/M05, C04/M04, C07/M07, C11/M11, C12/M12`)

| STT | Module | Tệp Contract & Module | Nội dung Đồng bộ Additive với `M06` / `C06` (`Rule 4d` Đối xứng) | Trạng thái |
|---:|---|---|---|---|
| 9–10 | `M15` | [C15](../../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md), [M15](../../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md) | Mở rộng additive `C15-P01` thêm tham số tùy chọn `learning_item_id?` & đầu ra `learning_item?` (chỉ trả khi `AGENCY_SANITIZED_APPROVED` & `ENABLE_M15_LEARNING_LIBRARY_P1 = ON`); nâng `M06` trên `M15.LearningItemSanitizedAndPublished` sang `2-Way Synced Wave 5` & thêm `M06` (`C06`) vào `M15.StrategyBriefApproved`. | `Synced Additive` |
| 11–12 | `M03` | [C03](../../contracts/M03-INBOX-TRIAGE-HANDOFF.md), [M03](../../modules/M03-OMNICHANNEL-INBOX.md) | Thêm `M06` vào `C03-P05.requester_domain`, mở rộng đầu ra read-only `call_sessions[]` (`recording_asset_id`, `call_recording_asset_version_id` qua `SEC03 CLEAN`); thêm `M06` (`C06`) vào `M03.MessageReceived`; đăng ký `C03 §3.3` tiêu thụ `M06.AiDraftLifecycleUpdated` (chỉ đổ vào `M03.Conversation_Drafts` có Preview, **giữ cấm `M06` gọi `C03-P03`**). | `Synced Additive` |
| 13–14 | `M02` | [C02](../../contracts/M02-DEAL-WON-HANDOFF.md), [M02](../../modules/M02-LEAD-DEAL-PIPELINE.md) | Nâng `M06` sang `2-Way Synced Wave 5`; bổ sung trường đặc trưng Lead Scoring (`demand_summary`, `requested_service_tags`, `source_channel`, `source_campaign_ref`, `response_time_sec`) trên `C02-P04`; thêm `M06` (`C06`) vào `M02.LeadCreated`, `M02.LeadStatusOrHandoverChanged`, `M02.DealStageOrHoldChanged`, `M02.ActivityRecorded`; đăng ký `C02 §3.3` tiêu thụ `M06.AiDraftLifecycleUpdated` & `M06.AiLeadScoreComputedOrOverridden` (read-only score, cấm sửa `Leads.status`). | `Synced Additive` |
| 15–16 | `M01` | [C01](../../contracts/M01-IDENTITY-PROFILE-EVENTS.md), [M01](../../modules/M01-CDP-IDENTITY-MERGE.md) | Bổ sung `M06` vào `LookupAuthorizedProfileBatch` và `QueryFederatedTimeline360` (`AI_DRAFT`, `source_module = M06`); thêm `M06` (`C06`) vào `M01.ContactMerged` & `M01.ContactUnmerged`; đăng ký `C01 §3.4` tiêu thụ `M06.AiDraftLifecycleUpdated`. | `Synced Additive` |
| 17–18 | `M05` | [C05](../../contracts/M05-REFERRAL-LOYALTY-EVENTS.md), [M05](../../modules/M05-REFERRAL-LOYALTY.md) | Nâng `M06 (Wave 5 Pending)` sang **`M06 (C06 — 2-Way Synced Wave 5)`** tại `C05`/`M05` & `M05.AdvocateAttestationUpdatedOrRevoked` (`C05-P01/P07` đã sẵn sàng cho `M06` tùy chọn `P2`). | `Synced Additive` |
| 19–20 | `M04` | [C04](../../contracts/M04-JOURNEY-ARBITRATION-EVENTS.md), [M04](../../modules/M04-JOURNEY-AUTOMATION.md) | Nâng `M06 (Wave 5 Pending)` sang **`M06 (C06 — 2-Way Synced Wave 5)`** trên `M04.JourneyVersionLifecycleChanged` & `M04.AudienceSegmentRefreshed`; đăng ký `C04 §3.3` tiêu thụ read-only `M06.AiLeadScoreComputedOrOverridden`. | `Synced Additive` |
| 21–22 | `M07` | [C07](../../contracts/M07-QUOTE-COMMITMENT.md), [M07](../../modules/M07-CATALOG-QUOTING.md) | Bổ sung `M06` (`C06 — 2-Way Synced Wave 5`) tiêu thụ read-only `C07-P01` tuân thủ cứng `MASKED_BY_BOPLA` (cấm đọc `cost/margin`); thêm `M06` (`C06`) vào `M07.QuoteRevisionApproved` & `M07.QuoteSuperseded`. | `Synced Additive` |
| 23–24 | `M11` | [C11](../../contracts/M11-TICKET-SLA-EVENTS.md), [M11](../../modules/M11-TICKETS-SLA-INCIDENTS.md) | Nâng `M06` sang `2-Way Synced Wave 5`, bổ sung ngữ cảnh ticket sạch `Zero-Disclosure/BOPLA` trên `C11-P01` (cấm hứa hoàn tiền chưa duyệt) & thêm `M06` (`C06`) vào `M11.TicketCreatedOrTriaged` & `M11.TicketResolvedOrReopened`. | `Synced Additive` |
| 25–26 | `M12` | [C12](../../contracts/M12-VOC-RECOVERY-CAPA-EVENTS.md), [M12](../../modules/M12-VOC-CSAT-CX-RECOVERY.md) | Nâng `M06` sang `2-Way Synced Wave 5` trên `M12.CapaActionUpdatedOrLessonPublished` & thêm `M06` (`C06`) vào `M12.FeedbackRecorded`. | `Synced Additive` |

---

## 3. 4-Point User Flow Reuse Audit (`UF-M06-01..03`) & Phân tích Tác động (`Impact & Breaking Check`)

1. **Quyền & Non-Disclosure (`M14` / `M20`):** Mọi hành trình `UF-M06-01..03` áp giao quyền 2 lớp `acting_user ∩ M06_AI_SERVICE_PRINCIPAL`, chặn cứng `PORTAL_CLIENT -> 404`, cấm đọc `M22` HRM và cấm AI Owner mặc nhiên đọc `AI_Call_Transcripts`/`AI_Drafts`.
2. **Nhánh EARS & Bảo toàn `Draft`:** Không mở đường đi tắt bỏ qua `C20-P02`, `per-field INT27`, `ai_draft_approval_token` (7 yếu tố TOCTOU) hay cấm Bulk `C24-P01`; mọi lỗi `409` / `422` / `503` bảo toàn `100%` nội dung nháp cho Reviewer sửa lại và luôn giữ mở đường thủ công (`M06-AC03`).
3. **Máy trạng thái `3.0B` & `INV-26`:** Giữ nguyên cấu trúc 8 nhánh Reaper trên `AI_Inference_Jobs`, tách lỗi retryable vs non-retryable, và không mở nhánh chuyển trái phép (`DRAFT_READY -> APPLIED` hay `UNKNOWN_OUTCOME -> QUEUED`).
4. **Điểm bàn giao Contract (`C06` & Non-Touch `C16`):** Tạo Task từ bản nháp AI dùng sẵn `C16.CreateTaskByBusinessKey (source_module = 'M06', ai_draft_approval_token)`; sự kiện `M16.TaskCreated/TaskCompleted` trên `C06 §3.3` gắn hậu tố chuẩn `*(C16 §3.2 Pending Step 20b Back-Sync)*` giữ `0` chạm `SL01/M16/C16`.

- **Breaking Contract Change?** **`Không`** — Toàn bộ `26` tệp chỉ bổ sung additive (`SemVer 1.x`), không xóa/thu hẹp trường hay thay đổi nghĩa hành vi hiện hữu.
- **Đối chiếu [INVARIANTS.md](../../../01-architecture/INVARIANTS.md):** Tuân thủ `INV-01..28`, trọng tâm `INV-02/03/05/06/08/09/14/22/23/25/26/27/28`.

---

## 4. Non-Touch Verification Lock

Xác nhận bất biến tuyệt đối (`0` bytes diff) trong suốt phạm vi `CR-20261204-M06-AI-COPILOT-ALIGNMENT`:
- [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`Master v1.9`): **`0` bytes diff** — `SHA-256 = b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`.
- [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md): **`0` bytes diff**.
- [M16-WORK-PROJECTS-TASK-CORE.md](../../modules/M16-WORK-PROJECTS-TASK-CORE.md) & [M16-TASK-CORE-COMMANDS.md](../../contracts/M16-TASK-CORE-COMMANDS.md): **`0` bytes diff** *(khóa `Simple Mode` đến Bước `20b` Đầu Wave 6)*.

---

## 5. Kế hoạch Áp dụng (`Apply` Checklist)

- [x] Đã chốt trọn bộ `5/5` câu hỏi Blocking (`BLK-M06-01..05 = Option A`) từ Chủ dự án theo `DEC-20261204-M06-GRILL-ME`.
- [x] Đã soạn `02-specs/modules/M06-AI-COPILOT-GOVERNED.md` (`Draft_Complete`), `02-specs/contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md` (`Draft (Surface Frozen)`), đăng ký `GAP-M06-01..03`, `GLOSSARY.md`, `MDQ-23`, `RAID.md`.
- [x] Áp dụng đồng bộ additive `26` tệp (`13` cặp Contract + Module Wave 1–5) kèm `Decision_Ref: CR-20261204-M06-AI-COPILOT-ALIGNMENT` (`[PENDING-BACKSYNC] = 0`).
- [x] Vượt Fresh-Context Re-Audit độc lập (`Model: "inherit"`, phiên `07d7ce68-9490-4fb1-8589-321935b74017` — phát hiện `0 CRITICAL | 7 HIGH | 3 MEDIUM | 2 LOW`, đã vá triệt để `12/12` = `0` tồn đọng), tái sinh registry (`--build-registry`) & vượt đủ `4` lệnh kiểm chứng toàn kho `05-tools/` (`all_passed: true`, `application_tests: Not Run`).
- [x] Cập nhật trạng thái sang `Applied` và lưu trữ tại `02-specs/changes/archive/CR-20261204-M06-AI-COPILOT-ALIGNMENT.md`.
