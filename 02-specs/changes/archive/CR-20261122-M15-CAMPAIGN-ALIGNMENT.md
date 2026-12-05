# Change Proposal: `CR-20261122-M15-CAMPAIGN-ALIGNMENT` (`CR-W4-M15-CONTRACT-GOVERNANCE-SYNC`)

- **Change ID:** `CR-20261122-M15-CAMPAIGN-ALIGNMENT` (Alias: `CR-W4-M15-CONTRACT-GOVERNANCE-SYNC`)
- **Loại CR (`Change Type`):** `ADDITIVE-ALIGNMENT` *(Mở rộng đồng bộ không phá vỡ tương thích ngược lên `9` cặp Contract + Module Wave 1–2 `Reviewed` & Wave 3 `Reviewed (Conditional)` [`18` tệp] cho Module `M15` & Public Contract `C15` theo `BLK-M15-01..05 = Option A`; không chạm `SL01-INTERNAL-WORK.md`, `M16`/`C16` hay `00-master/`)*
- **Status:** `Applied` *(Đã áp dụng `100%` đồng thời lên `18/18` tệp Contract + Module Wave 1–3 với `[PENDING-BACKSYNC] = 0` và lưu trữ tại `02-specs/changes/archive/`)*
- **Created_At:** `2026-11-22`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `DEC-20261122-M15-GRILL-ME (BLK-M15-01..05 Option A — 2026-11-22); ADR-002..006; ADR-009; INV-02; INV-06; INV-07; INV-11; INV-13..18; INV-22..28`
- **Baseline Master SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` *(giữ nguyên bất biến `master_unchanged: true`)*

---

## 1. Lý do & Bối cảnh Thay đổi (`Why`)

Trong Chặng 1 & Cổng hỏi Pha 2 `/grill-me` của Module `M15` (`Brief, Chiến lược, Kế hoạch IMC & Phê duyệt Launch`, `2026-11-22`), Chủ dự án đã phê duyệt dứt điểm `5/5` quyết định kiến trúc `BLK-M15-01..05 = Option A (Recommended)` (`DEC-20261122-M15-GRILL-ME`), cho phép ban hành `M15` ([M15-BRIEF-STRATEGY-IMC-LAUNCH.md](../../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md) — `Draft_Complete`) và Public Contract `C15` ([M15-CAMPAIGN-LAUNCH-EVENTS.md](../../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md) — `Draft (Surface Frozen)`).

Theo kỷ luật khóa sửa đổi tại `AGENTS.md` Mục 3, mọi tài liệu đã `Reviewed` (Wave 1/1.5 & Wave 2) hoặc `Reviewed (Conditional)` (Wave 3) khi bổ sung enum, con trỏ contract hoặc danh sách consumer 2 chiều cho `M15/C15` đều phải đi qua một `OpenSpec CR-*` additive:
1. **Hạ tầng Quyền, Phê duyệt, Download `SEC03`, DLP/Erasure, Outbox & Queue (`C14/M14`, `C23/M23`, `C20/M20`, `C24/M24`, `C19/M19`):**
   - `C14/M14`: Bổ sung `9` `resource_type` mới của `M15` (`BRIEF_TEMPLATE`, `STRATEGY_BRIEF_REVISION`, `CAMPAIGN_ASPECT_APPROVAL`, `LAUNCH_GATE_DECISION`, `CAMPAIGN_SPEND_DAILY`, `AD_GROUP`, `EXPERIMENT`, `EXPERIMENT_VARIANT`, `LEARNING_ITEM` bên cạnh `STRATEGY_BRIEF`, `IMC_PLAN`, `CAMPAIGN` đã có), mở `BRIEF_TEMPLATE` theo `Nhóm B-Agency-Catalog` (không đặt `Legal_Hold` độc lập), kiểm `legal_entity_id` ở Bước 3, đăng ký rollup bàn giao 2 pha `C15.CAMPAIGN_AND_BRIEF_OWNER -> TASK` (`C15-P07`), thêm `M15` vào `PermissionVersionBumped` và `6` phạm vi hold của `M15` vào `M14.Legal_Hold_Scope_Registry`.
   - `C23/M23`: Bổ sung `12` `aggregate_type`, `6` `action_type` phê duyệt hạt mịn (`CAMPAIGN_ASPECT_CREATIVE_APPROVAL`, `CAMPAIGN_ASPECT_OFFER_CLAIM_APPROVAL`, `CAMPAIGN_ASPECT_AUDIENCE_PURPOSE_APPROVAL`, `CAMPAIGN_ASPECT_BUDGET_SPEND_APPROVAL`, `CAMPAIGN_ASPECT_COMMERCIAL_TERMS_APPROVAL`, `LEARNING_SANITIZATION_PUBLISH_APPROVAL`), `7` `owner_resource_type` đối xứng cho `RegisterAssetVersionInput` & `DownloadGatewayStep3Input`, consumer `M15` cho `AssetScanStatusUpdated`, và cập nhật `privacy_erasure_system_role` (`M23 §6.1` & `S-T08`) cho `2` bảng `Nhóm A Content-Immutable` (`M15.Strategy_Brief_Revisions`, `M15.IMC_Plans`) kèm loại trừ tuyệt đối bảng `Nhóm C` (`M15.Launch_Gate_Decisions`).
   - `C20/M20`: Bổ sung `M15` vào `Consumers`, thêm `LEARNING_SANITIZATION_DLP` (`INT22`, `CX-U17`) vào `EvaluateVendorAndAiTransferInput.feature_code`, đồng bộ chính xác `7` `owner_resource_type` trong `EvaluateAssetDownloadPrivacyGateInput` khớp `C23`, bổ sung `M15.Strategy_Brief_Revisions` & `M15.IMC_Plans` vào `SubjectErasureExecuted` (`INV-27` `SELECT ... FOR UPDATE` trên `Lane 3`) và `6` phạm vi hold vào `LegalHoldChanged` / `M20.Legal_Holds`.
   - `C24/M24`: Bổ sung `M15` vào `Consumers`, cấm tường minh toàn bộ tài nguyên `M15` khỏi `Bulk_Command_Batches` (`WF-U04`, `INV-25`), thêm dòng `8` sự kiện `M15.*` sạch BOPLA vào `C24 §3.3` (tăng `80 -> 88` Subscribed Event Streams tại `M24`), và thêm `STRATEGY_BRIEF | IMC_PLAN | CAMPAIGN | LEARNING_ITEM` vào `Command_Palette_Index` / `M24-F06`.
   - `C19/M19`: Bổ sung consumer `M15` cho `InboundEventPersisted` (connector kéo spend Ads ở `SL07 P1` khi bật cờ) và `SyncCoverageGapReported` (ép `spend_freshness_status = 'STALE'` chống auto-pause sai theo `CMO-U25`).
2. **Liên kết Nghiệp vụ Đầu phễu & Thương mại – Ngân sách (`C02/M02`, `C07/M07`, `C08/M08`, `C17/M17`):**
   - `C02/M02`: Nối 2 chiều chiến dịch Own-Marketing của Agency (`AGENCY_OWN_ACQUISITION -> source_campaign_ref`) và cho `M15` lắng nghe `LeadCreated`, `LeadStatusOrHandoverChanged`, `LeadConvertedToDeal`, `DealWonHandedOff` phục vụ đối chiếu `CAC/CPL` (`CMO-U18`).
   - `C07/M07`: Nối chính thức stub `brief_ref` / `brief_snapshot_summary` từ `M07` sang `C15-P01 QueryAuthorizedBriefAndCampaignContext` (`GAP-M07-04`) và thêm `M15` vào consumer của `QuoteAccepted`, `QuoteSuperseded`, `QuoteExpiredOrRejected`, `QuoteLostOrVoided`.
   - `C08/M08`: Bổ sung `M15` vào consumer của `OrderScheduleCommitted` và cho `M08` lắng nghe `M15.StrategyBriefApproved`, `M15.CampaignLaunchGateEvaluated`, `M15.CampaignLifecycleTransitioned` để hiển thị trạng thái thực thi `Customer_Promises` (`sow_promise_ref`).
   - `C17/M17`: Đồng bộ 2 chiều giữa `C15` và `C17` cho `M15.CampaignLaunchGateEvaluated`, `M15.CampaignLifecycleTransitioned`, `M15.CampaignDailySpendRecorded`, `M15.ImcPlanApprovedOrSuperseded` (đối chiếu 5-tuple Media `C17-P04`, Vector sức khỏe 4 chiều `C17-P05` với `M21 = NONE` hợp lệ theo `INV-17`, và khóa `Optimization_Envelope = 0%` khi `O05 = DRAFT`).

---

## 2. Phạm vi Tác động & Ràng buộc Không Đụng chạm (`Impact & Non-Touch`)

| Tệp Bị Tác động (`18` Tệp Wave 1–3) | Tóm tắt Thay đổi Additive | Trạng thái Backsync |
| :--- | :--- | :--- |
| [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) | Thêm `9` `resource_type` mới của `M15` vào `§2.2` & Bước 3 `legal_entity_id` (mở `BRIEF_TEMPLATE` `Nhóm B-Agency-Catalog`), mở cầu nối `PORTAL_CLIENT` (`STRATEGY_BRIEF \| IMC_PLAN \| CAMPAIGN \| CAMPAIGN_ASPECT_APPROVAL` kiểm `published_to_client_workspace_id`), thêm dòng rollup `C15.CAMPAIGN_AND_BRIEF_OWNER -> TASK` vào `§2.6`, thêm `M15` vào `§3.2 PermissionVersionBumped`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) | Cập nhật `Decision_Ref`, `§4.2 Contract_Workspace_Grants.allowed_relations` & `Legal_Hold_Scope_Registry` thêm `6` phạm vi hold của `M15` (`STRATEGY_BRIEF \| STRATEGY_BRIEF_REVISION \| IMC_PLAN \| CAMPAIGN \| CAMPAIGN_ASPECT_APPROVAL \| LEARNING_ITEM`) | `Synced (0 PENDING-BACKSYNC)` |
| [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) | Thêm `12` `aggregate_type` (`§2.1`), `6` `action_type` phê duyệt khía cạnh/bài học (`§2.2` & `§3.2 ApprovalDecisionRecorded`), `7` `owner_resource_type` đối xứng vào `RegisterAssetVersionInput` & `DownloadGatewayStep3Input` (`§2.4`), thêm `M15` vào `§3.2 AssetScanStatusUpdated`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) | Cập nhật `Decision_Ref`, `### 6.1` & `S-T08` (`privacy_erasure_system_role`: thêm `M15.Strategy_Brief_Revisions` & `M15.IMC_Plans` theo `INV-27` `SELECT ... FOR UPDATE` trên `Lane 3`, loại trừ tuyệt đối `M15.Launch_Gate_Decisions` `Nhóm C`) | `Synced (0 PENDING-BACKSYNC)` |
| [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) | Thêm `M15` vào `Consumers`, thêm nhánh DLP nội bộ `LEARNING_SANITIZATION_DLP` (`INTERNAL_AGENCY_KNOWLEDGE_BASE`, miễn DPA ngoài) vào `§2.2`, thêm `7` `owner_resource_type` đối xứng với `C23` vào `§2.4`, thêm `M15.Strategy_Brief_Revisions` & `M15.IMC_Plans` vào `§3.2 SubjectErasureExecuted` và `6` hold scopes vào `LegalHoldChanged`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | Cập nhật `Decision_Ref`, Manifest & `§4.2 Legal_Holds` thêm `6` phạm vi hold & consumer `M15` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) | Thêm `M15` vào `Consumers`, cấm tường minh tài nguyên `M15` khỏi Bulk (`§2.1` `WF-U04`, `INV-25`), thêm dòng `8` sự kiện `M15.*` sạch BOPLA vào `§3.3`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | Cập nhật `Decision_Ref`, Manifest & `§4.4` (`80 -> 88` Subscribed Event Streams), `M24-F06` EARS rule 4 & `Command_Palette_Index` (`STRATEGY_BRIEF \| IMC_PLAN \| CAMPAIGN \| LEARNING_ITEM`) | `Synced (0 PENDING-BACKSYNC)` |
| [M19-DURABLE-INGEST-OUTBOX.md](../../contracts/M19-DURABLE-INGEST-OUTBOX.md) | Thêm `M15` vào `Consumers` và `§3.2` (`InboundEventPersisted` ở `SL07 P1` & `SyncCoverageGapReported` theo `CMO-U25`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) | Cập nhật `Decision_Ref` & ghi chú đồng bộ `M15` nhận `SyncCoverageGapReported` / `InboundEventPersisted` | `Synced (0 PENDING-BACKSYNC)` |
| [M02-DEAL-WON-HANDOFF.md](../../contracts/M02-DEAL-WON-HANDOFF.md) | Thêm `M15` vào `Consumers`, `§3.2` (`LeadCreated`, `LeadStatusOrHandoverChanged`, `LeadConvertedToDeal`, `DealWonHandedOff`) & `§3.3` lắng nghe `M15.CampaignLifecycleTransitioned` (`AGENCY_OWN_ACQUISITION`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M02-LEAD-DEAL-PIPELINE.md](../../modules/M02-LEAD-DEAL-PIPELINE.md) | Cập nhật `Decision_Ref` & `§4.4` nối `source_campaign_ref` với `C15` (`AGENCY_OWN_ACQUISITION` `CMO-U18`) | `Synced (0 PENDING-BACKSYNC)` |
| [M07-QUOTE-COMMITMENT.md](../../contracts/M07-QUOTE-COMMITMENT.md) | Thêm `M15` vào `Consumers`, nối `brief_ref` / `brief_snapshot_summary` sang `C15-P01`, thêm `M15` vào `§3.2` (`QuoteAccepted`, `QuoteSuperseded`, `QuoteExpiredOrRejected`, `QuoteLostOrVoided`) & `§3.3` lắng nghe `M15.StrategyBriefApproved`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M07-CATALOG-QUOTING.md](../../modules/M07-CATALOG-QUOTING.md) | Cập nhật `Decision_Ref`, `§4.3 GAP-M07-04` & `§4.4` ghi nhận schema `brief_ref` đã khóa qua `C15-P01` | `Synced (0 PENDING-BACKSYNC)` |
| [M08-START-AUTHORIZATION.md](../../contracts/M08-START-AUTHORIZATION.md) | Thêm `M15` vào `§3.2 OrderScheduleCommitted` & thêm dòng `M15.*` vào `§3.3` (`StrategyBriefApproved`, `CampaignLaunchGateEvaluated`, `CampaignLifecycleTransitioned`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M08-CONTRACTS-ONBOARDING.md](../../modules/M08-CONTRACTS-ONBOARDING.md) | Cập nhật `Decision_Ref` & `§4.4` đồng bộ 2 chiều với `C15` cho tiến độ Launch thực thi `Customer_Promises` | `Synced (0 PENDING-BACKSYNC)` |
| [M17-MEDIA-FUNDING-EVENTS.md](../../contracts/M17-MEDIA-FUNDING-EVENTS.md) | Thêm dòng Subscribed Events `M15.*` (`CampaignLaunchGateEvaluated`, `CampaignLifecycleTransitioned`, `CampaignDailySpendRecorded`, `ImcPlanApprovedOrSuperseded`) vào `§3.3`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M17-BUDGETS-MEDIA-FUNDING.md](../../modules/M17-BUDGETS-MEDIA-FUNDING.md) | Cập nhật `Decision_Ref` & `§4.4` đồng bộ 2 chiều với `C15` (`C15-P04/P05 <-> C17-P04/P05`, `M21 = NONE` hợp lệ theo `INV-17`) | `Synced (0 PENDING-BACKSYNC)` |

- **Ranh giới Bảo vệ Không Chạm (`Non-Touch Verified`):**
  - **Không chỉnh sửa** `02-specs/slices/SL01-INTERNAL-WORK.md`, `02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md` và `02-specs/contracts/M16-TASK-CORE-COMMANDS.md` *(bảo lưu nguyên trạng khóa `Simple Mode` tới Bước `20b` Đầu Wave 6 theo `GM-06` & `GM3-06`)*.
  - **Không chỉnh sửa** `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` *(đăng ký bổ sung cấp BRD qua `MDQ-18` tại `03-planning/MASTER-DELTA-QUEUE.md`)*.
  - **Không chạm** `M11`, `M12` hay các module thuộc Wave 5–6.

---

## 3. Tiêu chí Kiểm chứng & Đóng CR (`Verification & Closure`)

- [x] `18/18` tệp Contract & Module thuộc Wave 1–2 `Reviewed` và Wave 3 `Reviewed (Conditional)` đã được đồng bộ 2 chiều hoàn chỉnh, đạt **`[PENDING-BACKSYNC] = 0`**.
- [x] Đối xứng tuyệt đối tập token `owner_resource_type` giữa `C20 §2.4` và `C23 §2.4` (Rule `4b`), đối xứng danh sách consumer sự kiện Wave 3 (Rule `4d`), và khớp danh sách bảng `Nhóm A Content-Immutable` giữa `M15 §4.2`, `M23 §6.1`/`S-T08` & `C20 §3.2` (Rule `5` `INV-27`).
- [x] Toàn bộ `5` lệnh kiểm chứng toàn kho (`build_module_context.py --build-registry`, `build_delivery_inventory.py`, `verify_delivery_plan.py`, `verify_hrm_integration.py`, `verify_module_spec.py`) vượt qua với `master_unchanged: true`, `application_tests: "Not Run"`.
