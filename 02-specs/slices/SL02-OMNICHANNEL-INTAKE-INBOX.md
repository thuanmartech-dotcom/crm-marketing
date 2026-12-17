# SL02 — Tiếp nhận Đa kênh, Định danh Khách hàng & Hộp thư Hợp nhất (`Omnichannel Intake & Unified Inbox`)

> **Tuyên bố Trạng thái (`Documentation-Only`):** Đặc tả lát cắt triển khai chuẩn hóa `Wave 6 Bước 22 — Đợt 22A` (bám sát Baseline `Master v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), kết nối đồng bộ [M01-CDP-IDENTITY-MERGE.md](../modules/M01-CDP-IDENTITY-MERGE.md), [M03-OMNICHANNEL-INBOX.md](../modules/M03-OMNICHANNEL-INBOX.md), [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20-PRIVACY-CONSENT-RETENTION.md](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) và [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md). Kho đang ở giai đoạn tài liệu thuần túy (**`application_write_scope: null`**, **`application_tests: Not Run`**); chưa sinh mã nguồn ứng dụng, chưa chạy SQL migration hay kiểm thử phần mềm thật.

---

## 1. Manifest

| Hạng mục | Giá trị Chuẩn hóa (`Wave 6 Bước 22 — Đợt 22A`) |
|---|---|
| **Slice ID & Tên** | `SL02` — Tiếp nhận Đa kênh, Định danh Khách hàng & Hộp thư Hợp nhất (`Omnichannel Intake & Unified Inbox`) |
| **Baseline** | [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`) |
| **Status** | `Reviewed (Conditional)` |
| **Approved_Scope** | `Wave 6 Step 22 SL02 Omnichannel Intake & Unified Inbox (5 P0 Channels Mock-first before Live PoC GAP-08/GAP-M19-03/04, 24 Business + 21 Platform Deferred Tables; Fail-Closed Policy/PoC Gates)` |
| **Approved_By** | `Chủ dự án (Project Owner)` |
| **Decision_Ref** | `DEC-20261216-WAVE6-STEP22-GRILL-ME (GM6-22-01..05); OWNER-SIGNOFF-WAVE6-STEP22-SLICES-20261216; DEC-20261118-WAVE1-2-GRILL-ME (GM-02/04/05/07/08/09A)` |
| **Approved_At** | `2026-12-16` |
| **Decision_Basis** | `DEC-20261118-WAVE1-2-GRILL-ME (GM-02, GM-04, GM-05, GM-07, GM-08, GM-09A)`; `DEC-20261205-WAVE5-GRILL-ME (GM5-02, GM5-03, GM5-04)`; `DEC-20261205-STEP20B1-GRILL-ME (ADR-010, UX-IA)`; `DEC-20261206-WAVE6-STEP21-GRILL-ME (GM6-21-06, GM6-21-07)` |
| **Phụ thuộc Lát cắt Trước** | `SL00` (`SL00-SHARED-KERNEL-FOUNDATION.md` — Shared Kernel `6-GUC FORCE RLS`, Dual Outbox, `3` pool `SKIP LOCKED`, `hmac_key_version='v1'`, SQL DR runbook) và [SL01-INTERNAL-WORK.md](SL01-INTERNAL-WORK.md) (`M16` Task Core & `M24-F05` Internal Notifications) |
| **Module Chủ quản & Phối hợp** | **Chủ quản (`SSoT`):** [M01-CDP-IDENTITY-MERGE.md](../modules/M01-CDP-IDENTITY-MERGE.md), [M03-OMNICHANNEL-INBOX.md](../modules/M03-OMNICHANNEL-INBOX.md). **Phối hợp Runtime tại `SL02`:** [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) (`M19-F03..F08` Mock trước $\rightarrow$ Live PoC), [M20-PRIVACY-CONSENT-RETENTION.md](../modules/M20-PRIVACY-CONSENT-RETENTION.md) (`M20-F03` Outbound Compliance & `INV-27`), [M14-ORG-ACCESS-DELEGATION.md](../modules/M14-ORG-ACCESS-DELEGATION.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) (`F04/F07/F10/F11/F12`), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) (`F02/F04/F05/F06/F07`), [M16-WORK-PROJECTS-TASK-CORE.md](../modules/M16-WORK-PROJECTS-TASK-CORE.md) (Callback Task khi VoIP tắt) |
| **Public Contracts & ADRs** | [C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md), [C03](../contracts/M03-INBOX-TRIAGE-HANDOFF.md), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md), [C16](../contracts/M16-TASK-CORE-COMMANDS.md); [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md), [ADR-003](../../01-architecture/decisions/ADR-003-PERMISSION-VERSION-CACHE-AND-MODE-GOVERNANCE.md), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-006](../../01-architecture/decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md), [ADR-007](../../01-architecture/decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [ADR-008](../../01-architecture/decisions/ADR-008-OMNICHANNEL-CONTRACTS-RECEIPTS-AND-CROSS-EVENTS.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) |
| **Quy mô Bảng PG-First** | **`24` bảng nghiệp vụ mở mới (`M01` + `M03`):** `M01` `10/12` bảng `P0` không tắt cờ (`9` bảng lõi theo `M01#L508` + `Contact_Import_Batches` chạy chunk `<= 100` trên `Lane 3`; tắt `2` bảng `RFM P1`); `M03` `14/17` bảng `P0` không tắt cờ (`11` nhóm aggregate lõi theo `M03#L609` + `3` bảng gắn chặt `P0` `Conversation_Episodes / Conversation_Participants / Conversation_Lifecycle_Events`; tắt `3` bảng `Call_Sessions / Agent_Channel_Capacity_States / Inbox_Backfill_Reconcile_Jobs`). **Cộng `+21` bảng nền tảng mở DDL tại `SL02` từ hàng đợi `Deferred` của `SL00`** (`13` bảng `M19` còn lại, `5` bảng `M23` [`Assets`, `Asset_Versions`, `Shared_Dictionaries`, `Shared_Templates`, `Export_Requests`], `3` bảng `M24` [`Command_Palette_Index`, `Split_View_Configs`, `Quick_Reply_Presets`], cùng `M24.Notification_Preferences_Digest` cho `M24-F05` từ `SL02+`) trên cùng `1` cụm PostgreSQL `16`. *(Xem đối soát minh bạch `[X1]` & `[X2]` tại Mục `4.2` và `§4.3`)* |
| **Capability Flags** | `[PROPOSED]` `SL02_OMNICHANNEL_INBOX_MOCK = ON` (Mock Adapter trước Live PoC); `ENABLE_M01_RFM_P1 = OFF`; `M03_AUTO_ROUTING_ENABLED = FALSE`; `M03_VOIP_LIVE_CALLBAR_ENABLED = FALSE`; `M03_DRAFT_AUTO_PURGE_ENABLED = FALSE`; `M03_BACKFILL_REAPER_ENABLED = FALSE`; `M03_AUTHORITY_MODE = CRM_NATIVE_SSOT` (`EXTERNAL_VENDOR_SYNC = DISABLED`); `C03-P06` (`UpsertAiApprovedConversationDraft`) khóa cứng tới `SL07A+`; `Bulk CONVERSATION` ẩn ở `SL02` (mở ở `SL03+`); `WEB_CHAT` bị loại khỏi enum `P0` (`SL07`) |
| **Tuyên bố Kiểm chứng** | `Documentation-Only` • `application_write_scope: null` • `application_tests: Not Run` • Toàn bộ ca kiểm thử tại Mục `6` đang ở trạng thái **`Not Run`** |

---

## 2. Phạm vi, Ranh giới SSoT & Feature Flag Closure

### 2.1. Giá trị Kinh doanh, Đúng `5` Kênh Hai Chiều `P0` & Ranh giới `SSoT`

1. **Giá trị cốt lõi của `SL02` (`[MASTER]` `2.7`, `3.1`, `3.12`; `[PROPOSED]` `GM-02/07/09A`):**
   - Chấm dứt tình trạng rơi rớt tin nhắn khách hàng ở Zalo/Facebook/Email cá nhân và hồ sơ trùng lặp không kiểm soát: mọi tin đến qua `M19` đều được ghi bền vững trước `ACK` (`ONFR02`), định danh an toàn qua `M01` (tạo `Provisional Contact` hoặc giữ `ANONYMOUS_EVENT/QUARANTINED` cho read-receipt/spam `RV11`), xếp vào `Unassigned Queue` có che PII cho tới khi nhân sự `Claim CAS`, gắn đối tượng nghiệp vụ `Business_Subjects` trong `<= 2` chạm (`Triage`), và gửi phản hồi ra kênh ngoài qua cổng tuân thủ `M20` + hàng đợi 3 pha CAS `M19` (`INV-26`).
   - Hỗ trợ đồng thời **Customer 360 Federated Timeline** (`M01-F05`) tuân thủ lọc live ACL từng mục (`0` `hidden_count`, `404` Non-Disclosure khác workspace) và **Steward Merge Preview** có duyệt kép `Maker != Checker` (`M23-F04`) + khả năng tách gộp an toàn `UndoMerge` (`OC12`).
2. **Đúng `5` kênh hai chiều `P0` (`[MASTER]` `2.7/3.3`, `[PROPOSED]` `DEC-20261118-WAVE1-2-GRILL-ME [GM-02]`):**
   - Enum kênh hai chiều hợp lệ trên `M03.Inboxes.channel` và `M03.Conversation_Drafts.channel` chỉ gồm đúng **`5` giá trị:** `ZALO | FACEBOOK | TELEGRAM | EMAIL | VOICE_CALL`.
   - `WEB_FORM` là kênh **1 chiều** đi trực tiếp `M19 -> M02` (`C02-P01 IntakeLeadFromChannel` ở `SL03`), tuyệt đối **không** tạo `M03.Conversations`.
   - **`WEB_CHAT` / Website Livechat Widget bị loại khỏi enum `P0`** và hoãn sang `SL07` (trả `422 CAPABILITY_DISABLED` nếu gọi ở `SL02`).
3. **Ranh giới Sở hữu Dữ liệu (`SSoT`) & Chuẩn Tên Cột Phiên bản:**
   - **`M01` (SSoT Định danh & Hồ sơ Khách hàng):** Sở hữu `Contacts` (Provisional/Verified, tách rời `lifecycle_stage` khỏi `identity_status`; khách mới từ `M03` chưa Triage mang `lifecycle_stage = 'SUBSCRIBER'`), `Accounts` (`AGENCY` workspace, không sinh `Account` giả cho `B2C`), `Contact_Points` (cấm unique toàn cục trên `endpoint_lookup_hash` để xử lý hotline dùng chung `U06`), `Contact_Account_Roles` (`7` vai trò B2B có `valid_from/valid_to`), `Channel_Identities` (`UNIQUE (tenant_id, workspace_id, connection_id, provider_subject_id)`), `Identity_Links`, `Duplicate_Candidates`, `Identity_Merge_Journal` (`Nhóm C` phi PII), `Identity_Merge_Undo_Snapshots` (`Nhóm A`) và `Contact_Import_Batches`.
   - **`M03` (SSoT Hội thoại & Đồng hồ SLA Inbox):** Sở hữu `Inboxes`, `Conversations`, `Conversation_Episodes`, `Conversation_Participants`, `Messages` (`Nhóm A Content-Immutable` + `INV-27`), `Message_Revisions` (`Nhóm A Content-Immutable` + `INV-27`), `Message_Attachments`, `Conversation_Assignments`, `Business_Subjects` (`9` typed FK với `num_nonnulls(...) = 1`), `Conversation_Subject_Links`, `Message_Subject_Links`, `SLA_Episodes`, `Conversation_Drafts` (Personal RLS `author_principal_id = app.current_principal_id`) và `Conversation_Lifecycle_Events` (`Nhóm C`).
   - **Tên cột kiểm soát đồng thời & phiên bản chuẩn trên `M03 / C03`:** Dùng chính xác `Conversations.row_version` (chiếu ra hợp đồng `C03` là `conversation_version`), `Conversation_Assignments.assignment_version`, `Conversations.current_episode_no`, `Messages.current_revision_no` và `Message_Revisions.revision_no`. *(Lưu ý kỹ thuật: tuyệt đối không tạo hoặc tham chiếu cột tên `thread_revision` — chuỗi đó chỉ tồn tại trong mã CR lịch sử `CR-20261118-M03-THREAD-REVISION-SEND-GUARD`).*
   - **`M19` (SSoT Kênh ngoài & External Outbox):** Sở hữu `Channel_Connections`, `Inbound_Events` (không partition theo `ADR-010`), `Inbound_Event_Dedup_Keys`, `Outbound_Intents` (3 pha CAS `lease_token` + Reaper `8` nhánh `INV-26`), `Send_Attempts`, `Message_Status_Events` & `Email_Delivery_Events` (Monthly `RANGE` Partition), `Remote_Fetch_Logs` (`SEC04`).
   - **`M20` (SSoT Tuân thủ & Quyền riêng tư):** Sở hữu `Endpoint_Suppressions` (chặn gửi tức thì tại Primary DB, không hồi sinh sau Merge/Undo/DR `CX-U20`/`CR12`), `Consent_Logs`/`Consent_State`, `Legal_Holds`, `Deletion_Ledger`, và điều phối `M20.SubjectErasureExecuted` (`INV-27`).
   - **`M14`, `M23`, `M24`, `M16`:** `M14` cấp `6-GUC FORCE RLS`, `CompileScopeFilter`, `Workspace_Account_Links` & Offboarding `M14-F06`; `M23` cấp `M23-F12 Internal_Outbox_Events` (`Lane 2`), `M23-F04 Approval_Requests` (duyệt kép Merge), `M23.System_Calendars`, `M23.Assets (CLEAN)` + `SEC03 Download Gateway`, `Break_Glass_Grants` (`<= 240p`), `Shared_Dictionaries/Templates`; `M24` cấp `M24-F02` Split-View, `M24-F04` Quick Replies, `M24-F05` Internal Notifications (0 PII thô), `M24-F06` Projections (`INBOX_CONVERSATION_QUEUE`, `CUSTOMER_360_TIMELINE`, `Command_Palette_Index`) và `M24-F07` 3 làn Queue (`Lane 1` Webhook/Inbox ưu tiên, hạ `Lane 3` về `25%` khi `Lane 1 > 500ms`); `M16` nhận Callback Task khi VoIP Callbar tắt.

### 2.2. Ma trận Chức năng & ID Master (`In-Scope / Deferred / Gated`)

| Module | Chức năng & Mã Master | Phân loại tại `SL02` | Phạm vi Thực thi & Quy tắc Khóa Cứng tại `SL02` |
|---|---|---|---|
| **`M01`** | `M01-F01` (`FR01`, `U05`, `WF-U01`, `CX-U12`, `OC22`, `UC15`) | `In-Scope (Core P0)` | Quản lý `Contacts` (Provisional/Verified), chuẩn hóa E.164 (UI mặc định `default_country_code = 'VN'` `+84`; API nền thiếu mã vùng trả `422 INVALID_PHONE_MISSING_COUNTRY_CODE`), giữ dấu `.`/`+` email (`Master 3.1.1`), tìm kiếm tiếng Việt có/không dấu (`search_name_unaccented`, `pg_trgm + unaccent`), không tạo `Account` giả cho `B2C`, Import CSV `DRY_RUN -> COMMIT` chunk `<= 100` trên `Lane 3` (`Contact_Import_Batches` CAS 3 pha `INV-26`) |
| **`M01`** | `M01-F02` (`FR02`, `M01-AC01`, `U06`, `UC18`, `OC02`, `RV11`, `INT24`) | `In-Scope (Core P0)` | `Contact_Points` & `Channel_Identities` (`SSoT M01`), hotline dùng chung tạo 2 Contact + `Duplicate_Candidates` (cấm auto-merge), `UNIQUE (tenant_id, workspace_id, connection_id, provider_subject_id)`, read-receipt/status/spam giữ `contact_id = NULL` (`ANONYMOUS_EVENT/QUARANTINED`), chặn auto-link email forward/spoof |
| **`M01`** | `M01-F03` (`M01-AC02`, `CX-U02`, `INT02`, `INT21`, `CMO-U04`, `RV10`) | `In-Scope (Core P0)` | `Accounts` (`AGENCY` workspace, cho phép `tax_verification_status = 'UNVERIFIED'` ở đầu phễu, chỉ chặn trước `M08` `GM-05`, partial unique MST theo `(tax_country, tax_scheme)`), `Contact_Account_Roles` (`7` vai trò B2B `DECISION_MAKER \| FINANCE \| CLIENT_APPROVER \| END_USER \| INFLUENCER \| TECHNICAL \| BILLING`, giữ lịch sử `valid_from/valid_to` & kiểm `as_of_date`) |
| **`M01`** | `M01-F04` (`M01-AC03`, `OC12`, `CX-U20`, `CR12`) | `In-Scope (Core P0)` | `Duplicate_Candidates`, `Identity_Merge_Journal` (`Nhóm C`, 0 PII) & `Identity_Merge_Undo_Snapshots` (`Nhóm A`, xóa PII `INV-27`), duyệt kép `Maker != Checker` qua `M23-F04` (`CONTACT_MERGE_DUAL_CONTROL`) khi 2 bên có `Deals/Contracts` mở ở `TEAM` mode, khóa kép `(expected_survivor_version, expected_merged_version)` (`409 MERGE_PREVIEW_STALE_VERSION` `GM-04`), cấm `OR` consent, không đổi chủ chứng từ đã ký, `UndoMerge` giữ tin mới ở `survivor` gắn `REASSIGN_REVIEW_REQUIRED` |
| **`M01`** | `M01-F05` (`U17`, `OC03`, `OC20`, `CX-U17`) | `In-Scope (Core P0)` | `Customer 360 Federated Timeline` qua `C01-P05` & `M24-F06` (`CUSTOMER_360_TIMELINE`), lọc live ACL `M14` từng dòng & `SEC03` từng tệp, không trả `hidden_count`, `404 RESOURCE_NOT_FOUND_OR_DENIED` khác workspace |
| **`M01`** | `M01-F06` (`FR03`, `M01-AC04`) & Xoay khóa HMAC / 6-WAL DR | `Deferred / Gated (OFF -> SL07 / Hardening)` | Khóa `ENABLE_M01_RFM_P1 = OFF` (`404/422 CAPABILITY_DISABLED`), giữ `segment_code = 'UNKNOWN'` (`RFM_POLICY_NOT_ACTIVE`) khi thiếu policy (`[OPEN-GAP: GAP-M01-01]`); giữ cố định `hmac_key_version = 'v1'` & SQL DR runbook (hoãn xoay khóa đa phiên bản sang `Hardening`) |
| **`M03`** | `M03-F01..F07` (lõi `P0`: `BR02`, `FR07/08`, `FR30..40`, `M03-AC01..03`, `OM-G01..10`, `UC17/19/20/22`, `CX-U08/09/10/23`, `OC01/12/18`, `RV01`, `U01`, `U23`, `WF-U02/04`, `WF02`) | `In-Scope (Core P0)` | Đúng `5` kênh hai chiều `P0`; `Unassigned Queue + Claim CAS` che PII trước `Claim`; `Triage <= 2` chạm (`C03-P01`, `9` typed FK `Business_Subjects`); `Dual-Mode Composer` (`PUBLIC_REPLY / INTERNAL_NOTE`, chặn trộn `"Provisional #..."` `OM-G06`, `LINKED_SUBJECT_OWNER` phối hợp Sales/CS không kẹt `409`); bảo toàn `Conversation_Drafts` cá nhân; đồng hồ `SLA_Episodes` `Safe Default Pilot` (`FRT = 15p`, `24h/72h`, dừng tại `ACCEPTED / SENT`); `Message_Revisions` giữ lịch sử chỉnh sửa & xóa PII đa chủ thể `INV-27`; tải tệp đính kèm qua `SEC03 / SEC04` |
| **`M03`** | `M03-F03` (Auto-Router), `M03-F06` (VoIP Callbar live & Draft auto-purge), `M03-F08` (Backfill Reaper), Vendor Inbox Sync, `C03-P06` AI Draft, `WEB_CHAT` | `Deferred / Gated (OFF -> SL06–SL07A)` | Tắt cờ `M03_AUTO_ROUTING_ENABLED = FALSE`, `M03_VOIP_LIVE_CALLBAR_ENABLED = FALSE`, `M03_DRAFT_AUTO_PURGE_ENABLED = FALSE`, `M03_BACKFILL_REAPER_ENABLED = FALSE`, `M03_AUTHORITY_MODE = CRM_NATIVE_SSOT` (`428 VENDOR_SYNC_DISABLED`); khóa `C03-P06` tới `SL07A+`; cắt `C03-P03 (caller_module = 'M04_JOURNEY')` (`422`); loại `WEB_CHAT` sang `SL07` |
| **`M19`** | `M19-F03..F08` (`M19-AC02/03`, `UC21`, `SEC01/02/04`, `ONFR01..06`) | `In-Scope (Mock trước -> Live PoC)` | Mở lớp thực thi webhook ingest (durable trước ACK), `Outbound_Intents` 3 pha CAS `lease_token` + Reaper `8` nhánh (`INV-26`), `C19-P07` hủy pre-socket (`Q01`), `SEC04` Remote Fetch (`<= 25 MB`, `3000ms/15000ms`, chặn SSRF/IP nội bộ), Replay & DLQ. **Mock Adapter đầy đủ ở `SL02`; kênh live chặn `Fail-Closed` cho tới khi qua PoC** |
| **`M20` / `M23` / `M24`** | `M20-F03` (`SEC05`), `M23-F07/F11` (Templates/Dictionaries/Assets), `M24-F02/F04/F06` (Split-View, Quick Replies, Inbox Queue & 360 Projections) | `In-Scope (Runtime Support)` | Bật kiểm tuân thủ gửi ngoài `C20.EvaluateOutboundCompliance` (5 bước, đọc Primary DB); mở `M23.Shared_Dictionaries`, `Shared_Templates`, `Assets (CLEAN)` + `SEC03`; mở `M24.Split_View_Configs`, `Quick_Reply_Presets`, `INBOX_CONVERSATION_QUEUE` & `CUSTOMER_360_TIMELINE`; ẩn `Bulk CONVERSATION` ở `SL02` (mở ở `SL03+`) |

### 2.3. Feature Flag Closure, Mock Adapter vs Live PoC Gate & `Safe Default Pilot` (`GM-09A`)

1. **Chiến lược Mock Adapter trước $\rightarrow$ Live PoC Gate (Không để phụ thuộc đối tác ngoài chặn phát triển cốt lõi):**
   - Toàn bộ luồng `SL02` được triển khai và kiểm chứng đầy đủ bằng **Mock Channel Adapters** (`ZALO_MOCK`, `FACEBOOK_MOCK`, `TELEGRAM_MOCK`, `EMAIL_MOCK`, `VOICE_CALL_LOG_MOCK`) tuân thủ y hệt hợp đồng `C19` (chữ ký webhook giả lập, mã lỗi `429/5xx`, timeout sinh `UNKNOWN_OUTCOME`, biên nhận `ACCEPTED/SENT/DELIVERED/READ`, tải tệp `SEC04`).
   - **Cổng bật từng kênh Live (`Fail-Closed`):** Không kênh ngoài thật nào được chuyển `Channel_Connections = ACTIVE` cho tới khi hoàn tất PoC xác minh năng lực (`[OPEN-GAP: GAP-08]`, `CAPABILITY_VERIFIED`), đặc biệt:
     - **Zalo OA:** khóa `UNVERIFIED_UNTIL_POC` (cấm tự giả định thuật toán `HMAC-SHA256`, `[OPEN-GAP: GAP-M19-03]`).
     - **Meta / Facebook Messenger:** khóa gửi ngoài cửa sổ chuẩn cho tới khi kiểm chứng manifest Message Tags & hành vi `HTTP 429` (`[OPEN-GAP: GAP-M19-04]`).
     - **Chuyển dữ liệu xuyên biên giới (Vendor ngoài VN):** thiếu hồ sơ `TIA 60 ngày` và `Vendor_Data_Flows = APPROVED` theo Luật `91/2025/QH15 & NĐ 356/2025/NĐ-CP` phải chặn `422 VENDOR_TRANSFER_POLICY_BLOCKED` (`[OPEN-GAP: GAP-M20-07]`).
2. **Tham số `Safe Default Pilot` nạp sẵn qua `M23.Policy_Versions` (`[PROPOSED]`, `DEC-20261118-WAVE1-2-GRILL-ME [GM-09A]`):**
   - **`FRT` Inbox trong giờ hành chính:** **`15 phút`** (tính qua `C23.ComputeBusinessCalendarShift` theo `M23.System_Calendars`, `[OPEN-GAP: GAP-M03-02]`). Nếu `System_Calendars` chưa `ACTIVE` (`[OPEN-GAP: GAP-16]`, `[OPEN-GAP: W-O03]`), giữ `SLA_Episodes.sla_policy_status = 'PENDING_POLICY'`, `due_at = NULL`, tuyệt đối cấm phát `M03.ResponseTargetBreached`.
   - **Cửa sổ mở lại sau `CLOSED` (`reopen_window_hours`):** **`24 giờ`** đối với Chat/Messaging (`ZALO | FACEBOOK | TELEGRAM`) và **`72 giờ`** đối với `EMAIL` (`[OPEN-GAP: GAP-M03-03]`). Tin khách quay lại trong cửa sổ với `1` subject duy nhất nối tiếp `AUTO_CONTINUED_SINGLE_SUBJECT`; ngoài cửa sổ hoặc có `>= 2` subjects mở `Conversation_Episodes` mới ở `triage_state = 'REOPEN_REVIEW_PENDING'`.
   - **Mốc dừng đồng hồ `FRT / NRT`:** Dừng ngay tại biên nhận **`ACCEPTED / SENT`** (`[PROPOSED]` `GM-09A`), đồng thời tách riêng `provider_delay_ms` và `agent_net_response_ms` (`CX-U08`) để không phạt nhầm nhân sự khi nhà mạng trễ webhook.
   - **Phân phối hội thoại `SL02`:** Chạy `100%` theo **`Unassigned Queue + Claim CAS` thủ công** (và `Team Lead` `Assign` tay), che cứng SĐT (`090***1234`) & Email (`a***@domain.com`) trước khi `Claim`.
3. **Bảng Khóa Kín Feature Flags (`Feature Flag Closure` — `RV20`):**

| Tên Cờ / Cấu hình (`M23-F09`) | Trạng thái tại `SL02` | Hành vi Bắt buộc khi Gọi Trái Cờ (`Negative Gate`) | Lát cắt Mở dự kiến |
|---|---|---|---|
| `ENABLE_M01_RFM_P1` | **`OFF`** | API trả `404/422 CAPABILITY_DISABLED`; UI ẩn `100%` Panel RFM; `Contact_Rfm_Snapshots` & `Rfm_Policy_Runs` không chạy, trả `segment_code = 'UNKNOWN'` (`RFM_POLICY_NOT_ACTIVE`, `[OPEN-GAP: GAP-M01-01]`) | `SL07` |
| `M03_AUTO_ROUTING_ENABLED` | **`FALSE`** | Tắt `Agent_Channel_Capacity_States`; mọi hội thoại hợp lệ vào `Unassigned Queue` để `Claim CAS` hoặc `Team Lead Assign` (`[OPEN-GAP: GAP-M03-01]`) | `SL06–SL07` |
| `M03_VOIP_LIVE_CALLBAR_ENABLED` | **`FALSE`** | Khóa nút gọi VoIP live & `Call_Sessions` (`422 CAPABILITY_DISABLED`); chỉ cho phép nhập log cuộc gọi thủ công hoặc mở Callback Task qua `C16` (`[OPEN-GAP: GAP-M03-05]`, `[OPEN-GAP: GAP-M19-10]`) | `SL06–SL07` |
| `M03_DRAFT_AUTO_PURGE_ENABLED` | **`FALSE`** | Không chạy job tự xóa `Conversation_Drafts` theo TTL; giữ nháp theo Personal RLS & chỉ xóa khi gửi xong hoặc theo `M20.SubjectErasureExecuted` (`[OPEN-GAP: GAP-M03-05]`) | `SL06–SL07` |
| `M03_BACKFILL_REAPER_ENABLED` | **`FALSE`** | Tắt job `Inbox_Backfill_Reconcile_Jobs` tự động (`M03-F08`); cutover/backfill ban đầu chạy kiểm soát qua `Lane 3` | `SL06–SL07 / Hardening` |
| `M03_AUTHORITY_MODE` | **`CRM_NATIVE_SSOT`** (`EXTERNAL_VENDOR_SYNC = DISABLED`) | Mọi webhook ghi đè phân công/trạng thái từ vendor inbox ngoài (Chatwoot/Pancake) bị từ chối cứng **`428 VENDOR_SYNC_DISABLED`** (`[OPEN-GAP: GAP-M03-04]`) | `SL06–SL07` |
| `C03-P06` (`UpsertAiApprovedConversationDraft`) | **`LOCKED (SL07A+)`** | Khóa hoàn toàn ở `SL02`; chỉ mở cho `M06 SERVICE_PRINCIPAL` từ `SL07A+` (`403` cho mọi caller khác; ẩn `100%` Tab AI Co-Pilot `GM5-04`) | `SL07A` |
| `C03-P03 (caller_module = 'M04_JOURNEY')` | **`BLOCKED`** | Cắt tuyến vĩnh viễn theo `GM5-02` (trả `422`); `M04` ở `SL06+` đi duy nhất `DISPATCH_C19_OUTBOUND` | Không mở lại |
| `M24-F03` (`Bulk CONVERSATION`) | **`OFF` tại `SL02`** | Ẩn `100%` thanh Bulk trên `/app/inbox` ở `SL02` (`UX-IA-DESIGN-SYSTEM.md`); chỉ mở `ASSIGN_OWNER \| ADD_TAG \| REMOVE_TAG \| CLOSE_NON_FINANCIAL` từ `SL03+` (cấm Bulk gửi tin) | `SL03+` |
| `WEB_CHAT` (Website Livechat Widget) | **`EXCLUDED_FROM_P0`** | Bị loại khỏi enum `5` kênh `P0` (`GM-02`); trả `422 CAPABILITY_DISABLED` | `SL07` |
| `M19` Non-Messaging & TikTok Flags (`FLAG_CHANNEL_TIKTOK`, `FLAG_M21_PANCAKE_SYNC`, `FLAG_M16_PMS_SYNC`, `FLAG_M06_AI`) | **`OFF`** | Trả `422 CAPABILITY_DISABLED`; giữ `hmac_key_version = 'v1'` thống nhất (xoay khóa HMAC đa phiên bản & tự động hóa 6-WAL PITR sang `Hardening`) | `SL06–SL08 / Hardening` |

---

## 3. Luồng Nghiệp vụ End-to-End, Hành trình Người dùng & Tích hợp Liên Module

### 3.1. Sơ đồ User Flow End-to-End Phân vai (`UF-SL02-01`)

Sơ đồ dưới đây mô tả khép kín hành trình đa vai trò tại `SL02` từ lúc khách hàng gửi tin trên `5` kênh `P0` (hoặc Import CSV `CUTOVER_INFLIGHT`) qua `M19 -> M01 -> M03 -> M20` tới bàn giao sang `M02` (`SL03`) và quy trình xử lý hồ sơ trùng của `Data Steward` (`UF-SL02-01`):

```mermaid
flowchart TD
  subgraph SG_EXT_M19["Khach hang & Lop Tiep nhan M19 (Mock truoc -> Live PoC)"]
    S00(["Bat dau: Khach gui tin 5 kenh P0 hoac Admin nap CSV Import"])
    S01["S01: M19 Webhook Bootstrap SECURITY DEFINER + Dedup + Luu Inbound_Events truoc ACK (Lane 1)"]
    G01{"G01: Tin hop le hay Read/Status/Spam (RV11)?"}
    S02["S02: Giu contact_id = NULL (ANONYMOUS_EVENT/QUARANTINED), khong tao Contact hay SLA"]
  end

  subgraph SG_SYS_M01_M20["He thong M01 Identity, M20 Compliance & M24 Projections"]
    S03["S03: C01-P01 ResolveOrCreateProvisionalContact (E.164 VN +84, hotline dung chung tao 2 Contact + Duplicate_Candidates)"]
    S04["S04: M03 mo/noi Conversation_Episodes + dat vao Unassigned Queue (Che SDT 090***1234 & Email a***@domain)"]
    G02{"G02: Quyen M14 & Scope Workspace hop le? (PORTAL_CLIENT -> 404)"}
    B01[["B01: Chan 404 RESOURCE_NOT_FOUND_OR_DENIED (0 tiet lo, 0 hidden_count, an EMAIL_BCC)"]]
  end

  subgraph SG_CS_INBOX["Vai tro: CS Truc Inbox & Sales/AM (AGENCY /app/inbox)"]
    S05["S05: CS bam Claim 1 cham (CAS row_version) tren Z1 Unassigned Queue"]
    G03{"G03: Claim CAS thanh cong (200 OK) hay trung (409)?"}
    S06["S06: 409 CLAIM_ALREADY_TAKEN -> Tai lai the hang doi, giu 100% nhap khac dang go; CS chon the ke tiep"]
    S07["S07: Mo full PII theo quyen, xem Z2/Z4, Triage <= 2 cham (C03-P01) gan 1 trong 9 FK Business_Subjects"]
    S08["S08: CS hoac Sales/AM (LINKED_SUBJECT_OWNER) soan tin Z3 (PUBLIC_REPLY hoac INTERNAL_NOTE, luu Conversation_Drafts ca nhan)"]
    G04{"G04: C03-P03 kiem CAS (conversation/assignment_version, episode_no), chan Provisional # & C20 Compliance (Primary DB)?"}
    S09["S09: 409/422 (DNC / Provisional # / Stale / TIA) -> GIU 100% Conversation_Drafts ca nhan; Agent sua hoac Privacy Owner/Lead go ket"]
    W01{{"W01: Khuc 1 Dong bo -> Luu Messages + C19.EnqueueOutboundIntent QUEUED (C19-P07 huy pre-socket Q01 neu doi Assignee)"}}
    W02{{"W02: Khuc 2 Bat dong bo -> M19 3-pha CAS lease_token (INV-26) gui kenh ngoai & nhan M19.OutboundDispatchResulted"}}
    G05{"G05: Ket qua gui ACCEPTED/SENT hay UNKNOWN_OUTCOME?"}
    S10["S10: Dung dong ho SLA_Episodes FRT 15p (Safe Default) tai ACCEPTED/SENT; cap nhat DELIVERED/READ"]
    B02[["B02: UNKNOWN_OUTCOME -> Cam retry mu (INV-26); Integration Operator doi soat thu cong sau +15p (GAP-M19-06)"]]
  end

  subgraph SG_STEWARD_CHECKER["Vai tro: Data Steward & Checker doc lap (AGENCY /app/customers)"]
    S11["S11: Steward mo Z4 Merge Preview doi chieu 2 cot (expected_survivor_version, expected_merged_version)"]
    G06{"G06: Phien ban khop & co Deals/Contracts mo o TEAM mode?"}
    S12["S12: 409 MERGE_PREVIEW_STALE_VERSION -> GIU 100% field_resolution_map_json Draft; Steward nap diff moi xac nhan lai"]
    W03{{"W03: Cho duyet kep M23-F04 (Maker != Checker) -> Checker doc lap/CEO phe duyet hoac tu choi"}}
    S13["S13: Thuc thi C01-P06 Merge (Ghi Identity_Merge_Journal Nhom C phi PII + Undo Snapshot Nhom A; Undo OC12 day REASSIGN_REVIEW_REQUIRED)"]
    S99(["Ket thuc SL02: Hoi thoai & Ho so 360 sach ACL, san sang ban giao sang SL03"])
  end

  S00 --> S01 --> G01
  G01 -- "Read/Status/Spam" --> S02
  G01 -- "Tin nhan khach hop le" --> S03 --> S04 --> G02
  G02 -- "Ngoai scope / PORTAL_CLIENT" --> B01
  G02 -- "Dung quyen AGENCY" --> S05 --> G03
  G03 -- "409 Conflict" --> S06 --> S05
  G03 -- "200 OK" --> S07 --> S08 --> G04
  G04 -- "409/422 Fail-Closed" --> S09 --> S08
  G04 -- "Hop le (200 Enqueued)" --> W01 --> W02 --> G05
  G05 -- "ACCEPTED/SENT" --> S10 --> S99
  G05 -- "Timeout/Crash sau pha 2" --> B02
  S07 -. "Ban giao: M03.ConversationTriaged (episode_no) -> SL03 M02" .-> S99
  S03 -. "Hotline dung chung / Trung PII -> Duplicate_Candidates" .-> S11
  S11 --> G06
  G06 -- "409 Stale Version" --> S12 --> S11
  G06 -- "TEAM + Open Deals/Contracts" --> W03 --> S13 --> S99
  G06 -- "Khong vuong duyet kep" --> S13
```

> *Trạng thái hiển thị sơ đồ (`user-flow.md`): Chưa kiểm tra bản render.*

### 3.2. Bảng Khớp nối `Handoff Out <-> Trigger In` & Truy vết User Flow (`5` Cột)

#### A. Bảng Khớp nối Liên Module (`Handoff Out <-> Trigger In`)

| Điểm Bàn giao Ra (`Handoff Out`) | Tín hiệu / Contract Truyền tải | Điểm Tiếp nhận (`Trigger In`) & Người Xử lý | Bảo toàn `Draft` & Người Gỡ kẹt nếu Tắc |
|---|---|---|---|
| `M19` Webhook / Mock Adapter (`UF-M19-01`) | `M19.InboundEventPersisted` (`Lane 1` $\rightarrow$ `Lane 2`) | `M01` `C01-P01` định danh $\rightarrow$ `M03` tạo/nối `Conversation_Episodes` vào `Z1 Unassigned Queue` (`CS`) | Nếu lỗi chữ ký/malformed đẩy `M19.Quarantined_Events` che PII; `Integration Operator` kiểm tra (xem raw đòi `Break-Glass <= 240p`) |
| `M01` phát hiện trùng SĐT/Email/Hotline (`UF-M01-02`) | Ghi `Duplicate_Candidates` + `M24-F05` Notification (0 PII thô) | `Z1/Z4` Hàng đợi `Data Steward` tại `/app/customers` | Không auto-merge; `Data Steward` giữ `100%` `field_resolution_map_json` khi đụng `409 MERGE_PREVIEW_STALE_VERSION`; ca có Deal/HĐ mở chờ `Checker / CEO` (`M23-F04`) |
| `M03` CS bấm `Triage <= 2 chạm` (`UF-M03-02`) | `C03-P01` phát `M03.ConversationTriaged` (kèm `episode_no`) | **`SL03` `M02`** nhận qua `C02-P01` đưa vào `Lead_Queues` (`Sales`), đồng thời gắn `Business_Subjects` trên `Z4` | Trước khi `SL03` bật, `M03` vẫn gắn `TRIAGE_PLACEHOLDER / CONVERSATION` & mở Task `C16` nếu cần; `Team Lead` xử lý ca `REOPEN_REVIEW_PENDING` |
| `M03` CS hoặc Sales/AM bấm Gửi (`UF-M03-03`) | `C03-P03` kiểm `C20` $\rightarrow$ `C19.EnqueueOutboundIntent` (`QUEUED`) | `M19` Worker (`Lane 1`) chạy 3 pha CAS `lease_token` $\rightarrow$ phát `M19.OutboundDispatchResulted` quay về `M03` dừng `SLA_Episodes` | Gặp `409/422` giữ `100%` `Conversation_Drafts`; đổi assignee hủy pre-socket `C19-P07` (`Q01`); `UNKNOWN_OUTCOME` chặn retry mù chờ `Integration Operator` đối soát; bị chặn `DNC` chờ `Privacy Owner` gỡ có chứng từ (`[OPEN-GAP: GAP-M20-05]`) |
| `M14` Khóa nhân sự nghỉ việc (`UF-M14-03`) | `M14.UserOffboardingLocked` | `M03` `C03-P04` (`include_resolved_dormant = true`) quét cả `OPEN` & dormant `RESOLVED` trả về `Team Lead / Custodian` + `C19-P07` hủy intent chờ | Giữ nguyên lịch sử tin & nháp cá nhân trong phạm vi lưu trữ; `Team Lead / Ops Admin` bàn giao lại cho người kế nhiệm |

#### B. Bảng Truy vết User Flow (`5` Cột Khớp Mã Test tại Mục `6`)

| Flow / Bước | Vai trò & Bề mặt | Chức năng / Rule / Contract | Nhãn nguồn & `decision_ref` | Ca nghiệm thu (`## 6`) |
|---|---|---|---|---|
| `UF-SL02-01 / S01–S02` | Hệ thống `M19` (`/ops/integrations`, `Lane 1`) | `M19-F04`, `ONFR02`, `RV11`, `C19.IngestWebhookEvent`, `M19.InboundEventPersisted` | `[MASTER]` (`2.7`, `3.12`) + `[PROPOSED]` (`GM-02`, `ADR-005`) | `SL02-T01`, `M19-AC02`, `RV11`, `M01-T05` |
| `UF-SL02-01 / S03` | Hệ thống `M01` (`C01-P01`, `M01-F01/02/03`) | `FR01/02`, `M01-AC01/02`, `U06`, `RV10`, `C01-P01..P04`, `UC15` | `[MASTER]` (`3.1`) + `[PROPOSED]` (`GM-05`, `GM-09A`) | `SL02-T02`, `SL02-T11`, `M01-AC01..02`, `C01-T01..C01-T04`, `U06` |
| `UF-SL02-01 / S04–S06, B01` | `CS` (`/app/inbox` `Z1`), `PORTAL_CLIENT` (chặn `404`) | `M03-F01/03`, `OM-G04/05`, `UC22`, `C14.CompileScopeFilter`, `M24-F06` | `[MASTER]` (`3.12`, `6.1`) + `[PROPOSED]` (`GM-09A`, `UX-IA`) | `SL02-T03`, `SL02-T10`, `M03-T04`, `OM-G04..05`, `C03-T05` |
| `UF-SL02-01 / S07` | `CS` (`/app/inbox` `Z4`), `Team Lead` | `M03-F02/04`, `F07`, `Q02`, `C03-P01`, `C03-P02`, `M03.ConversationTriaged` | `[MASTER]` (`3.12`) + `[PROPOSED]` (`GM-02`, `GM-09A`) | `SL02-T04`, `SL02-T09`, `C03-T01A`, `C03-T01B`, `C03-T02`, `M03-AC01..02` |
| `UF-SL02-01 / S08–S10, W01–W02, B02` | `CS`, `Sales/AM` (`LINKED_SUBJECT_OWNER`), `Integration Operator` | `M03-F05/06/07`, `OM-G06`, `Q01`, `C03-P03`, `C20.EvaluateOutboundCompliance`, `C19-P02/P07`, `INV-26` | `[MASTER]` (`3.12`, `6.3`) + `[PROPOSED]` (`GM-09A`, `ADR-005`) + `[OPEN-GAP: GAP-08, GAP-M19-03, GAP-M19-04, GAP-M20-07]` | `SL02-T05`, `SL02-T06`, `SL02-T08`, `C03-T03A`, `C03-T03B`, `M03-AC03`, `SL02-UAT01`, `SL02-UAT03` |
| `UF-SL02-01 / S11–S13, W03` | `Data Steward`, `Checker / CEO` (`/app/customers` `Z3/Z4`) | `M01-F04/05`, `M01-AC03`, `OC12`, `U17`, `CX-U20`, `CR12`, `C01-P05/P06`, `M23-F04` | `[MASTER]` (`3.1`) + `[PROPOSED]` (`GM-04`, `GM-08`, `UX-IA`) + `[OPEN-GAP: GAP-M01-03, GAP-M01-04]` | `SL02-T07`, `SL02-T10`, `M01-AC03`, `C01-T05..C01-T08`, `OC12`, `U17`, `SL02-UAT02` |
| Chạy nền (`INV-27`, Offboarding, Feature Flags) | `Privacy Owner`, `privacy_erasure_system_role` (`Lane 3`), `Team Lead` | `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `C03-P04`, `M23-F09`, `RV20` | `[PROPOSED]` (`GM-05`, `GM-07`, `GM5-04`, `ADR-004/010`) + `[OPEN-GAP: GAP-M01-01, GAP-M03-01, GAP-M03-04, GAP-M03-05]` | `SL02-T07`, `SL02-T12`, `C03-T04A`, `C03-T04B`, `C03-T09`, `SL02-UAT03` |

### 3.3. Sơ đồ Sequence Chuỗi Transaction, `6-GUC`, `INV-26`, `M23-F12` & `INV-27`

```mermaid
sequenceDiagram
  actor Agent as CS / Sales (LINKED_SUBJECT_OWNER)
  participant API as M03 / M01 API (app_runtime_role)
  participant DB as PostgreSQL 16 (6-GUC FORCE RLS)
  participant M20 as M20 Compliance & Erasure (Lane 3)
  participant Outbox as M23-F12 Internal Outbox (Lane 2)
  participant M19 as M19 External Outbox Worker (Lane 1)
  participant Ext as Channel Adapter (Mock / Live PoC)

  Note over Ext,DB: Pha A - Tiep nhan Webhook ben vung (Lane 1)
  Ext->>M19: Webhook Inbound (5 kenh P0)
  M19->>DB: ResolveConnectionScopeByWebhookEndpoint (SECURITY DEFINER)
  M19->>DB: BEGIN + set_config(6 GUCs) + INSERT Dedup_Keys & Inbound_Events + M23-F12 Outbox
  DB-->>M19: COMMIT truoc ACK (ONFR02)
  M19-->>Ext: 200 OK ACK
  Outbox->>DB: C01-P01 ResolveOrCreateProvisionalContact + M03 Unassigned Queue (Che PII)

  Note over Agent,Ext: Pha B - Gui phan hoi C03-P03 & Outbox 3-pha CAS (INV-26)
  Agent->>API: SendScopedMessageFromDomain(conversation_version, assignment_version, episode_no, Idempotency-Key)
  API->>DB: BEGIN + BindDbTransactionContext(6 GUCs) + M14.EvaluateAccessDecision
  API->>M20: C20.EvaluateOutboundCompliance (Doc Primary DB: Suppression / Consent / TIA)
  alt Bi chan DNC / Provisional # / Stale Version
    DB-->>API: ROLLBACK (Khong ghi Messages)
    API-->>Agent: 409/422 (Giu 100% Conversation_Drafts ca nhan)
  else Hop le
    API->>DB: CAS Conversations.row_version + INSERT Messages & Message_Revisions + C19.EnqueueOutboundIntent(QUEUED) + M23-F12
    DB-->>API: COMMIT Atomic
    API-->>Agent: 200 Enqueued (QUEUED)
    M19->>DB: Pha 1 Claim lease_token -> Pha 2 Pre-Socket Micro-Commit CAS (SET http_attempted_at=now(), lease_token)
    opt Doi Assignee/Episode truoc socket (Q01)
      API->>M19: C19.CancelStaleDomainOutboundIntents -> CANCELLED_BEFORE_SEND
    end
    M19->>Ext: HTTP Dispatch (Mock hoac Live CAPABILITY_VERIFIED)
    M19->>DB: Pha 3 Result Commit CAS (INSERT Send_Attempts + M19.OutboundDispatchResulted)
    Outbox->>DB: Cap nhat Messages.delivery_status = ACCEPTED/SENT -> Dung dong ho SLA_Episodes (FRT 15p)
  end

  Note over M20,DB: Pha C - Xoa PII da chu the (INV-27, privacy_erasure_system_role)
  M20->>DB: BEGIN (privacy_erasure_pool, Lane 3, 6 GUCs) + SELECT ... FOR UPDATE (M03.Messages / Message_Revisions / M01.Identity_Merge_Undo_Snapshots)
  alt Dang vuong active_legal_hold_ids
    M20->>DB: Ghi deletion_ledger_id vao pending_erasure_ledger_ids[] (Quet xoa bu khi go hold)
  else Ngoai Hold & chua co trong redacted_deletion_ledger_ids[]
    M20->>DB: Scrub PII + Noi redacted_deletion_ledger_ids[] + privacy_redaction_count+1 + Cap nhat redacted_content_sha256 (Giu content_sha256 goc)
  end
  DB-->>M20: COMMIT ngan
```

---

## 4. Hợp đồng Công khai, Dữ liệu Tối thiểu PG-First & Trật tự Migration

### 4.1. Public Ports & Domain Events Active tại `SL02`

| Contract | Public Ports Active tại `SL02` *(và phần Khóa)* | Domain Events Published (`M23-F12 Lane 2`) | Ghi chú Bảo vệ & Ràng buộc |
|---|---|---|---|
| **[C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md)** (`M01`) | **Active (`6/6`):** `C01-P01 ResolveOrCreateProvisionalContact`, `C01-P02 LookupAuthorizedProfileBatch` *(cờ `include_anti_fraud_signals` chỉ cấp `M05 SERVICE_PRINCIPAL`/`DATA_STEWARD`, `403` với `PORTAL_CLIENT` `GM5-03`)*, `C01-P03 CheckContactAccountRole`, `C01-P04 BindOrVerifyIdentityEvidence`, `C01-P05 QueryFederatedTimeline360`, `C01-P06 RequestIdentityMerge` | `M01.ContactCreated`, `M01.IdentityLinked`, `M01.ContactProfileUpdated`, `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` (`6/6`) | Chặn `422 PARTNER_BUYER_SCOPE_FORBIDDEN` (`INV-18`); kiểm `permission_version` (`client > db -> 401`); lọc live ACL không trả `hidden_count` |
| **[C03](../contracts/M03-INBOX-TRIAGE-HANDOFF.md)** (`M03`) | **Active (`5/6`):** `C03-P01 TriageConversationSubject`, `C03-P02 LinkOrUnlinkBusinessSubject`, `C03-P03 SendScopedMessageFromDomain` *(`ASSIGNEE_MATCH \| LINKED_SUBJECT_OWNER \| SUPERVISOR_OVERRIDE`; cắt `M04_JOURNEY` trả `422`)*, `C03-P04 ListOpenConversationsForPrincipal / TransferConversationOwnership` *(`include_resolved_dormant = true`)*, `C03-P05 QueryAuthorizedConversationContext`. **Khóa tới `SL07A+` (`1/6`):** `C03-P06 UpsertAiApprovedConversationDraft` | `M03.MessageReceived`, `M03.ConversationTriaged`, `M03.ConversationAssigned`, `M03.MessageDeliveryOrReadRecorded`, `M03.ResponseTargetCompleted`, `M03.ResponseTargetBreached` (`6/6`) | Dùng chính xác `conversation_version` (`Conversations.row_version`), `assignment_version`, `current_episode_no`; cấm `INTERNAL_NOTE` làm `RESPONSE_TO` (`F07`) |
| **[C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md)** (`M19`) | **Active Runtime tại `SL02` (`7/7`):** `IngestWebhookEvent`, `EnqueueOutboundIntent` (`C19-P02`), `DispatchOutboundIntent`, `ExecuteSafeRemoteFetch` (`SEC04`), `ReplayConnectionEvents`, `ListOpenIntentsForPrincipal` (`M14-F06`), `CancelStaleDomainOutboundIntents` (`C19-P07` hủy pre-socket `Q01`) | `M19.InboundEventPersisted`, `M19.OutboundDispatchResulted`, `M19.MessageReceiptUpdated`, `M19.ConnectionHealthChanged`, `M19.SyncCoverageGapReported` (`5/5`) | Mock Adapter trước; Live cần `CAPABILITY_VERIFIED` (`[OPEN-GAP: GAP-08]`, `[OPEN-GAP: GAP-M19-03]`, `[OPEN-GAP: GAP-M19-04]`) |
| **[C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md)** (`M20`) | **Active:** `EvaluateOutboundCompliance` (`5` bước Primary DB), `EvaluateAssetDownloadPrivacyGate` (`SEC03`), `VerifyPostRestoreComplianceGate` (`DR Fence`). **Gated:** `EvaluateVendorAndAiTransfer` (chặn `TIA` khi gửi vendor ngoài VN `[OPEN-GAP: GAP-M20-07]`), `DetokenizePlaceholderVault` (`OFF` tới `SL07A`) | `M20.EndpointSuppressed`, `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `M20.DataIncidentEscalated` (`4/4`) | Suppression không bao giờ hồi sinh sau Merge/Undo/DR (`CX-U20`, `CR12`); worker `Lane 3` khóa `SELECT ... FOR UPDATE` (`INV-27`) |
| **[C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md)** / **[C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)** / **[C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)** / **[C16](../contracts/M16-TASK-CORE-COMMANDS.md)** | `C14` (`6-GUC`, `EvaluateAccessDecision`, `CompileScopeFilter`, `Offboarding`); `C23` (`PublishInternalOutboxEvent`, `EvaluateApprovalMatrix`, `ComputeBusinessCalendarShift`, `RegisterAssetAndDownloadGateway`, `LookupPolicyVersion`); `C24` (`QueryOrInvalidatePermissionCache`, `EnqueueQueueLaneTask`, `EnqueueInternalNotificationDispatch`); `C16` (`CreateTaskByBusinessKey` cho Callback Task khi VoIP tắt) | Sự kiện nền tảng `M14.*`, `M23.*`, `M24.QueueBackpressureStateChanged` | `Lane 1` ưu tiên tuyệt đối (`> 500ms` hạ `Lane 3` về `25%`); `SEC03` quét `CLEAN` mọi tệp đính kèm |

### 4.2. Ma trận Bảng `ADR-004` & Đối soát Số học Minh bạch (`[X1]` & `[X2]`)

#### A. Danh mục Đầy đủ `12` Bảng `M01` (`10` Bảng `P0` Không Tắt Cờ — Tắt `2` Bảng `RFM P1`)

| # | Tên bảng (`M01`) | Nhóm `ADR-004` | Trạng thái tại `SL02` | Cột & Ràng buộc Trọng tâm tại `SL02` |
|---:|---|---|---|---|
| 1 | `Contacts` | `Nhóm A` | **Active `SL02`** | `search_name_unaccented` (`pg_trgm + unaccent`), `phone/email_ciphertext & lookup_hash`, `hmac_key_version = 'v1'`, `lifecycle_stage (SUBSCRIBER\|LEAD\|CUSTOMER\|INACTIVE)`, `identity_status`, `merged_into_id`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, `privacy_erased_at` |
| 2 | `Accounts` | `Nhóm A` | **Active `SL02`** | Cư trú `AGENCY` workspace; `tax_verification_status (UNVERIFIED\|VERIFIED\|EXEMPT)`, partial unique MST theo `(tax_country, tax_scheme)`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` |
| 3 | `Contact_Points` | `Nhóm A` | **Active `SL02`** | `endpoint_encrypted`, `endpoint_masked`, `endpoint_lookup_hash`, `is_shared_hotline`, `origin_contact_id`; **cấm unique toàn cục trên `endpoint_lookup_hash`** |
| 4 | `Contact_Account_Roles` | `Nhóm A` | **Active `SL02`** | `role_code` (`7` vai trò B2B), `valid_from/valid_to`, `is_primary`, `origin_contact_id`, kiểm `as_of_date` |
| 5 | `Channel_Identities` | `Nhóm A` | **Active `SL02`** | `connection_id` (Physical FK $\rightarrow$ `M19.Channel_Connections`), `contact_id NULL` cho `ANONYMOUS_EVENT/QUARANTINED`, `UNIQUE (tenant_id, workspace_id, connection_id, provider_subject_id)` |
| 6 | `Identity_Links` | `Nhóm A` | **Active `SL02`** | `link_basis`, `verification_status`, `origin_contact_id`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` |
| 7 | `Duplicate_Candidates` | `Nhóm A` | **Active `SL02`** | `field_resolution_map_json`, `expected_survivor_version`, `expected_merged_version`, `dual_control_approval_request_id` (`M23-F04`) |
| 8 | `Identity_Merge_Journal` | `Nhóm C` | **Active `SL02`** | Append-Only, `Redact-Before-Insert`, `0` PII; chỉ lưu ID refs, `operation_type (MERGE\|UNDO_MERGE)`, `immutable_signed_docs_locked` |
| 9 | `Identity_Merge_Undo_Snapshots` | `Nhóm A` | **Active `SL02`** | Tách PII hoàn tác khỏi bảng `Nhóm C`; `snapshot_payload_encrypted`, `retention_expires_at` (`[OPEN-GAP: GAP-M01-04]`), `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, xóa `INV-27` khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` |
| 10 | `Contact_Import_Batches` | `Nhóm A` | **Active `SL02` (Lõi CSV `Lane 3`)** | `DRY_RUN \| COMMIT`, `intake_mode (LIVE \| CUTOVER_INFLIGHT \| BACKFILL_HISTORY)`, `default_country_code`, `suppress_automation_on_cutover`, `6` cột `lease_token` CAS `3` pha & Reaper `8` nhánh (`INV-26`), chunk `<= 100` (`[OPEN-GAP: GAP-M01-02]`) |
| 11 | `Contact_Rfm_Snapshots` | `Nhóm A` | **Tắt cờ `P1 OFF` (`SL07`)** | Khóa sau `ENABLE_M01_RFM_P1 = OFF` (`[OPEN-GAP: GAP-M01-01]`) |
| 12 | `Rfm_Policy_Runs` | `Nhóm C` | **Tắt cờ `P1 OFF` (`SL07`)** | Khóa sau `ENABLE_M01_RFM_P1 = OFF` (`[OPEN-GAP: GAP-M01-01]`) |

#### B. Danh mục Đầy đủ `17` Bảng `M03` (`14` Bảng `P0` Không Tắt Cờ — Tắt Đích danh `3` Bảng `SL06–07`)

| # | Tên bảng (`M03`) | Nhóm `ADR-004` | Trạng thái tại `SL02` | Cột & Ràng buộc Trọng tâm tại `SL02` |
|---:|---|---|---|---|
| 1 | `Inboxes` | `Nhóm A` | **Active `SL02`** | `channel` (`5` kênh `P0`), `source_authority = 'CRM_NATIVE'`, `cutover_at` (`T_cutover`), `sla_policy_ref`, `completion_policy` |
| 2 | `Conversations` | `Nhóm A` | **Active `SL02`** | `current_episode_no`, `status (OPEN\|RESOLVED\|CLOSED)`, `waiting_party`, `triage_state`, `post_merge_review_status`, `source_mode`, `row_version` *(chiếu ra `C03` là `conversation_version`)*, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` |
| 3 | `Conversation_Episodes` | `Nhóm A` | **Active `SL02` (Gắn chặt `P0`)** | `episode_no`, `prior_episode_id`, `reopen_disposition`, `UNIQUE (tenant_id, workspace_id, conversation_id) WHERE episode_status IN ('OPEN', 'RESOLVED')` |
| 4 | `Conversation_Participants` | `Nhóm A` | **Active `SL02` (Gắn chặt `P0`)** | `role (CUSTOMER\|EMAIL_TO\|EMAIL_CC\|EMAIL_BCC\|INTERNAL_AGENT)`, `is_bcc_restricted` (`OM-G05`), `endpoint_lookup_hash`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` |
| 5 | `Messages` | `Nhóm A` *(Content-Immutable + `INV-27`)* | **Active `SL02`** | `episode_no`, `client_request_id` (NN cho `OUTBOUND`), `visibility (PUBLIC_REPLY\|EXTERNAL_CUSTOMER\|INTERNAL_NOTE)`, `source_mode`, `processing_mode (REALTIME_SLA\|CONTEXT_ONLY_NO_SLA)`, `current_revision_no`, `content_sha256`, `redacted_content_sha256`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, `redacted_deletion_ledger_ids[]`, `privacy_redaction_count` (`SELECT ... FOR UPDATE` trên `Lane 3`, cấm dùng điều kiện `privacy_redacted_at IS NULL`) |
| 6 | `Message_Revisions` | `Nhóm A` *(Content-Immutable + `INV-27`)* | **Active `SL02`** | `revision_no`, `revision_kind (ORIGINAL\|PROVIDER_EDIT)`, `CHECK (provider_event_id IS NOT NULL OR internal_revision_key IS NOT NULL)`, `content_sha256`, `redacted_content_sha256`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, `redacted_deletion_ledger_ids[]`, `privacy_redaction_count` |
| 7 | `Message_Attachments` | `Nhóm A` | **Active `SL02`** | `m23_asset_id`, `m23_asset_version_id`, `sha256`, `scan_status (PENDING\|CLEAN\|QUARANTINED\|INFECTED)`, `sec04_fetch_status`, `active_legal_hold_ids[]` (tải qua `SEC03/SEC04`, cấm raw CDN URL) |
| 8 | `Conversation_Assignments` | `Nhóm A` | **Active `SL02`** | `assignment_version`, `released_at`, `UNIQUE (tenant_id, conversation_id) WHERE released_at IS NULL` |
| 9 | `Business_Subjects` | `Nhóm A` | **Active `SL02`** | `subject_type` (`11` enum) & `9` typed FK với `CHECK (num_nonnulls(...) = 1)` |
| 10 | `Conversation_Subject_Links` | `Nhóm A` | **Active `SL02`** | `link_status`, `effective_from/to`, `UNIQUE ... WHERE is_primary = true AND effective_to IS NULL` |
| 11 | `Message_Subject_Links` | `Nhóm A` | **Active `SL02`** | `link_role (REQUEST_SOURCE\|RESPONSE_TO\|CONTEXT)`, `sla_episode_id`, `UNIQUE (tenant_id, workspace_id, message_id, sla_episode_id) WHERE link_role = 'RESPONSE_TO'` (`F07`, cấm `INTERNAL_NOTE` làm `RESPONSE_TO`) |
| 12 | `SLA_Episodes` | `Nhóm A` | **Active `SL02`** | `episode_no`, `clock_type`, `sla_policy_status (ACTIVE\|PENDING_POLICY)`, `origin_occurred_at` (bất biến), `provider_received_at`, `provider_delay_ms`, `agent_net_response_ms` (`CX-U08`), `due_at`, `stopped_at`, `breach_at` |
| 13 | `Conversation_Drafts` | `Nhóm A` | **Active `SL02`** | Personal RLS `author_principal_id = app.current_principal_id`, `channel` (`5` kênh `P0`), `draft_body_ciphertext`, `bcc_blocked DEFAULT true`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` |
| 14 | `Conversation_Lifecycle_Events` | `Nhóm C` | **Active `SL02` (Gắn chặt `P0`)** | Append-Only, `Redact-Before-Insert`, `0` PII; `actor_principal_id`, `event_action`, `reason_code`, `break_glass_grant_id` |
| 15 | `Call_Sessions` | `Nhóm A` | **Tắt cờ `FALSE` (`SL06–07`)** | Khóa sau `M03_VOIP_LIVE_CALLBAR_ENABLED = FALSE` (`[OPEN-GAP: GAP-M03-05]`) |
| 16 | `Agent_Channel_Capacity_States` | `Nhóm A` | **Tắt cờ `FALSE` (`SL06–07`)** | Khóa sau `M03_AUTO_ROUTING_ENABLED = FALSE` (`[OPEN-GAP: GAP-M03-01]`) |
| 17 | `Inbox_Backfill_Reconcile_Jobs` | `Nhóm A` | **Tắt cờ `FALSE` (`SL06–07`)** | Khóa sau `M03_BACKFILL_REAPER_ENABLED = FALSE` (`M03-F08`) |

#### C. Đối soát Số học Minh bạch (`[X1]` & `[X2]`) với Spec Đã Khóa & `RAID.md` (`ASM-SZ-05..10`)

- **Xử lý minh bạch `[X1 — M01]` (`10` bảng không tắt cờ vs `9` bảng lõi tại `M01#L508`):** `M01` có tổng `12` bảng, tắt tường minh `2` bảng `RFM P1` (`Contact_Rfm_Snapshots`, `Rfm_Policy_Runs`), để lại **`10` bảng `P0`** (`9` bảng thực thể hồ sơ/định danh/gộp lõi + `1` bảng điều phối nạp lô `Contact_Import_Batches` chạy chunk `<= 100` trên `Lane 3` phục vụ `UC15` & `CUTOVER_INFLIGHT`). Con số `9` tại `M01#L508` đếm cụm `9` bảng nghiệp vụ thường trực; tại `SL02`, cả **`10` bảng `P0`** được cấp DDL và bật vận hành (vẫn giữ `0` sửa trên file `M01` đã khóa `Reviewed`).
- **Xử lý minh bạch `[X2 — M03]` (`14` bảng không tắt cờ vs `11` bảng lõi tại `M03#L609`):** `M03` có tổng `17` bảng, tắt đích danh `3` bảng (`Call_Sessions`, `Agent_Channel_Capacity_States`, `Inbox_Backfill_Reconcile_Jobs`), để lại **`14` bảng `P0`** (`11` nhóm aggregate lõi như `M03#L609` cộng `3` bảng phụ gắn chặt không thể tách rời khỏi `P0 SL02`: `Conversation_Episodes` cho `Q02/GM-09A`, `Conversation_Participants` cho `OM-G05` Email CC/BCC, và `Conversation_Lifecycle_Events` `Nhóm C` cho audit bất biến). Tại `SL02`, cả **`14` bảng `P0`** được cấp DDL và bật vận hành.
- **Tác động lên ngân sách tải `RAID.md` (`ASM-SZ-05..10`) & Phân định DDL `SL00 -> SL02`:** Các con số tóm tắt trước đó (`M01: 9` + `M03: 11` = `20` bảng trong nhóm ước tính `~58 -> ~65 -> ~71` bảng active `SL00–SL03`) tăng thêm đúng **`+4` bảng chi tiết hóa** (`+1` `M01.Contact_Import_Batches`, `+3` `M03` bảng phụ `P0`) thành **`24` bảng nghiệp vụ mở mới (`M01: 10 + M03: 14`)**. Đồng thời, để khớp `1:1` với ranh giới `SL00 Core Kernel` tinh gọn và giữ bất biến `SL01` thuần text-only đã khóa `Reviewed`, **`SL02` trực tiếp mở DDL cho `+21` bảng nền tảng từ hàng đợi `Deferred` của `SL00`** (`13` bảng `M19` còn lại bổ sung vào `3` bảng khung ở `SL00`, `5` bảng `M23` [`Assets`, `Asset_Versions`, `Shared_Dictionaries`, `Shared_Templates`, `Export_Requests`], `3` bảng `M24` [`Command_Palette_Index`, `Split_View_Configs`, `Quick_Reply_Presets`], cùng trạng thái mở `M24.Notification_Preferences_Digest` cho `M24-F05` từ `SL02+`). Toàn bộ vẫn nằm gọn trên **`1` cụm Managed PostgreSQL `16`** (`~40–45` tài khoản, đỉnh `50 req/s`, `0` Redis/ES/Kafka rời theo `ADR-010`).

### 4.3. Trật tự Migration (`Expand -> Migrate -> Contract`), Physical Composite FKs, UI Lõi & Observability

1. **Trật tự Migration (`Expand -> Migrate -> Contract`):**
   - **Bước 1 — Dựng DDL Mở rộng Nền tảng cho `SL02` (`+21` bảng từ hàng đợi `Deferred` của `SL00`, cộng `Notification_Preferences_Digest`):**
     - Xác nhận sẵn từ `SL00`: extensions `pgcrypto`, `pg_trgm`, `unaccent` (`ADR-010`), `M14` (`6-GUC FORCE RLS`), `M20` (`12` bảng), `3` bảng khung `M19` (`Channel_Connections`, `Outbound_Intents`, `Send_Attempts`), `15` bảng `M23` lõi & `4` bảng `M24` lõi.
     - Tạo **`13` bảng `M19`** còn lại: `Connector_Mappings`, `OAuth_Authorization_Attempts`, `Connection_Capabilities`, `Inbound_Events` *(khẳng định **KHÔNG partition** theo `ADR-010` — giải phóng dung lượng bằng `raw_payload_encrypted = NULL` theo `raw_payload_purge_at`)*, `Quarantined_Events`, `Sync_Checkpoints`, `Sync_Runs`, `Adapter_Dead_Letter_Queue`, `Replay_Jobs`, `Inbound_Event_Dedup_Keys`, **`Message_Status_Events`** *(khởi tạo Declarative Monthly `RANGE` Partitioning + đưa cột phân vùng vào `PRIMARY KEY` & `UNIQUE` khử trùng theo `ADR-010`)*, **`Email_Delivery_Events`** *(khởi tạo Declarative Monthly `RANGE` Partitioning + đưa cột phân vùng vào `PRIMARY KEY` & `UNIQUE`)* và `Remote_Fetch_Logs`.
     - Tạo **`5` bảng `M23`**: `Assets`, `Asset_Versions` *(đủ đích Physical FK cho `M03.Message_Attachments` tại Bước 4 dưới đây và cho `M02.Deals.fast_track_quote_asset_id` tại `SL03`)*, `Shared_Dictionaries`, `Shared_Templates`, `Export_Requests`.
     - Tạo **`3` bảng `M24`**: `Command_Palette_Index` *(kèm chỉ mục `GIN gin_trgm_ops` hỗ trợ tiếng Việt có/không dấu)*, `Split_View_Configs`, `Quick_Reply_Presets` — cùng `M24.Notification_Preferences_Digest` cho `M24-F05` mở từ `SL02+` (giữ `0` chạm trên `SL01` thuần text-only đã khóa `Reviewed`).
   - **Bước 2 (`M01` `10` bảng `P0`):** `Accounts` $\rightarrow$ `Contacts` (kèm hàm `IMMUTABLE` `unaccent(lower(...))` & chỉ mục `GIN (search_name_unaccented gin_trgm_ops)`) $\rightarrow$ `Contact_Points`, `Contact_Account_Roles`, `Channel_Identities`, `Identity_Links`, `Duplicate_Candidates`, `Identity_Merge_Journal` (`Nhóm C`, tước `UPDATE/DELETE`), `Identity_Merge_Undo_Snapshots`, `Contact_Import_Batches`.
   - **Bước 3 (`M03` `14` bảng `P0`):** `Inboxes` $\rightarrow$ `Conversations` $\rightarrow$ `Conversation_Episodes`, `Conversation_Participants`, `Conversation_Assignments` $\rightarrow$ `Messages`, `Message_Revisions`, `Message_Attachments` $\rightarrow$ `Business_Subjects` (`9` typed FK, trong đó các FK tới `M02/M07/M11/M12/M13/M16` ngoài `SL01/SL02` giữ nullable tới khi lát cắt đích lên sóng), `Conversation_Subject_Links`, `Message_Subject_Links`, `SLA_Episodes`, `Conversation_Drafts` (Personal RLS), `Conversation_Lifecycle_Events` (`Nhóm C`).
   - **Bước 4 (Gắn `Physical Composite FKs` chiều đến/đi tại `SL02`):**
     - **`M14 -> M01` (`RV10`):** Gắn Composite FK `M14.Workspace_Account_Links(tenant_id, target_workspace_id, client_account_id) -> M01.Accounts(tenant_id, workspace_id, id)` (khóa cứng chống đổi nhầm Account chủ khi đang mở `Contract_Workspace_Grants`).
     - **`M01 -> M19`:** Gắn Composite FK `M01.Channel_Identities(tenant_id, workspace_id, connection_id) -> M19.Channel_Connections(tenant_id, workspace_id, id)`.
     - **`M20 -> M01 / M03 / M19`:** Nâng cấp các cột UUID logical reference từ `SL00` (`contact_id`, `contact_point_id`, `source_channel_identity_id`, `origin_contact_id`, `connection_id`, `message_id`) trên `M20` sang Composite Physical FKs chuẩn `(tenant_id, workspace_id, ...)` hoặc ràng buộc toàn vẹn tương ứng.
     - **`M03 -> M01 / M19 / M23`:** Gắn Composite FKs `M03.Inboxes/Conversations -> M19.Channel_Connections`, `M03.Conversations -> M01.Contacts / Channel_Identities`, `M03.Message_Attachments -> M23.Assets / Asset_Versions`.
2. **Hai Màn hình Lõi từ [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md):**
   - **Màn hình #1 — `Omnichannel Inbox` (`/app/inbox`, `Archetype L1 3-Pane Split-View: INBOX_360`):**
     - `Z0 Topbar Agency`: Chọn Chi nhánh (`HCM/HN`), `Ctrl+K`, `+ Tạo nhanh (Alt+N)`, Chuông `M24-F05`, chế độ vận hành.
     - `Z1 Hàng đợi Inbox` (`InboxQueueList`, Keyset Cursor `50` từ `M24-F06 INBOX_CONVERSATION_QUEUE`): lọc đúng `5` kênh `P0`, `Chờ Triage`, `Chưa nhận Claim`, `Đợi Agent`, `Cảnh báo SLA`. Trước `Claim` che cứng `090***1234` / `a***@domain.com`; **ẩn hoàn toàn Bulk toolbar ở `SL02`**; ẩn sạch hội thoại ngoài Page/nhánh (`0 hidden_count`).
     - `Z2 Luồng Hội thoại & RevisionDrawer`: vạch phân cách `Episode #1 / #2`, badge `Đã sửa` mở lịch sử `Message_Revisions`, ẩn `EMAIL_BCC` (`OM-G05`), tải tệp qua `SEC03`, ẩn VoIP Callbar ở `SL02`.
     - `Z3 DualModeComposer & MacroPicker` (`M24-F04 /macro`, `Ctrl+Enter`): tách nền trắng *Trả lời khách* vs nền vàng *Ghi chú nội bộ*; `Conversation_Drafts` cô lập theo `author_principal_id`; gặp `409/422` (kể cả `422 TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED` hay `DNC`) **giữ `100%` nháp đang gõ**.
     - `Z4–Z5 Ngữ cảnh 360 & Tác vụ nhanh`: `9` loại `Business_Subjects` kiểm ACL độc lập từng thẻ (CS không thấy số tiền Deal `commercial_amounts_masked = true`), nút `Triage <= 2 chạm`, `Ghi cuộc gọi 2 chạm (Alt+C)`, đồng hồ `FRT 15p` dừng tại `ACCEPTED/SENT`; **ẩn `100%` Tab AI Co-Pilot ở `SL02`**.
   - **Màn hình #4 — `Customer 360, B2B Accounts & Steward Merge Preview` (`/app/customers`, `Archetype L3`):**
     - `Z1`: Thanh tìm kiếm tiếng Việt có/không dấu (`pg_trgm + unaccent`), tạo nhanh `Contact <= 2` trường (mặc định `VN +84`), tạo `Account B2B <= 2` trường, hàng đợi `Duplicate_Candidates` & `REASSIGN_REVIEW_REQUIRED (OC12)`.
     - `Z2`: Thẻ Định danh (`PROVISIONAL/VERIFIED` tách `lifecycle_stage`), điểm liên hệ che mặc định nếu ngoài quyền, trạng thái `M20` Suppression/DNC, `Contact_Account_Roles` có thời hạn; **ẩn `100%` Panel RFM ở `SL02`**.
     - `Z3`: `FederatedTimeline360` (`C01-P05`, Keyset Cursor), lọc live ACL `M14` từng mục (khách đại diện 2 công ty A & B: AM công ty A tuyệt đối không thấy sự kiện công ty B và **không hiện `total_hidden_count`**).
     - `Z4`: `StewardMergeDiffMatrix` 2 cột khóa kép `(expected_survivor_version, expected_merged_version)` — khi gặp `409 MERGE_PREVIEW_STALE_VERSION` **giữ `100%` `field_resolution_map_json`** và nạp diff mới; Sales thường chỉ thấy nút *Đề xuất trùng*.
3. **Bảo toàn Bất biến `INV-26`, `INV-27` & Chỉ số Quan trắc (`Observability`):**
   - **`INV-26` (Lease/Fencing `3` Pha + Reaper `8` Nhánh):** Áp dụng đồng nhất trên `M19.Outbound_Intents` (kèm `C19-P07` hủy pre-socket `Q01` thành `CANCELLED_BEFORE_SEND` khi đổi assignee/episode) và `M01.Contact_Import_Batches` trên `Lane 3`.
   - **`INV-27` (Xóa PII Đa chủ thể Có Kiểm soát):** Worker `privacy_erasure_system_role` (`NOBYPASSRLS`, `privacy_erasure_pool`, `Lane 3`) khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `M03.Messages`, `M03.Message_Revisions`, `M01.Identity_Merge_Undo_Snapshots` với điều kiện `cardinality(active_legal_hold_ids) = 0 AND NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])`, nối `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, tính lại `redacted_content_sha256` và **giữ nguyên `content_sha256` gốc**; nếu đang có hold thì ghi vào `pending_erasure_ledger_ids[]` để tự động quét xóa bù khi `M20.LegalHoldChanged` đưa hold về `0`. Tuyệt đối không cấp quyền ghi cho `privacy_erasure_system_role` trên `Nhóm C` (`Identity_Merge_Journal`, `Conversation_Lifecycle_Events`).
   - **Chỉ số Quan trắc Tối thiểu:** `lane1_oldest_pending_age_ms` (ngưỡng backpressure `500ms` hạ `Lane 3` về `25%`), `inbox_frt_net_ms` vs `provider_delay_ms`, `outbound_unknown_outcome_total` (cảnh báo `+15p`), `claim_cas_conflict_total`, `merge_stale_conflict_total`, `steward_queue_age_hours` (cảnh báo đề xuất `24h`), `sec04_fetch_blocked_total`.

---

## 5. Chuyển đổi Vận hành (Cutover), Kịch bản Day-in-the-Life UAT & Quay lui Nghiệp vụ (Business Rollback)

### 5.1. Quy tắc `CUTOVER_INFLIGHT` Chi tiết (`GM-05` — Trích từ `M01 §6.1`, `M03 §6.1`, `M19 §6.1`, `M20 §6.1`)

1. **Thứ tự Nạp Cưỡng chế (`Freeze -> Delta Reconcile -> Cutover`):**
   - **Bước 1 (`Freeze` — `M20` trước `M01/M03/M19`):** Nạp `100%` `M20.Endpoint_Suppressions` (chuẩn hóa Unicode `NFKC` + E.164 / lowercase email, gắn `hmac_key_version = 'v1'`) và `M20.Legal_Holds` **TRƯỚC** khi nạp `M01.Contacts` hay mở kết nối `M19`. Khóa `M20.Consent_State = 'UNKNOWN'` cho mọi danh bạ cũ thiếu chứng từ đồng ý (tuyệt đối cấm tự điền `GRANTED` `U18`). Chốt mốc `Inboxes.cutover_at` (`T_cutover`) và `M19.Sync_Checkpoints`.
   - **Bước 2 (`M01` Import `DRY_RUN -> COMMIT` trên `Lane 3`, chunk `<= 100`):**
     - Mọi bản ghi trùng SĐT/Email với danh bạ đã có được đưa vào trạng thái `identity_status = 'CONFLICT'` kèm dòng `Duplicate_Candidates` cho `Data Steward` rà soát — **tuyệt đối cấm tự ghi đè hoặc auto-merge**.
     - `Accounts` B2B đang chăm sóc nhưng thiếu mã số thuế được phép nạp với `tax_verification_status = 'UNVERIFIED'` (chỉ chặn cứng trước khi xuất hợp đồng `M08` ở `SL04`).
     - Mọi batch cutover bắt buộc đặt `intake_mode = 'CUTOVER_INFLIGHT'` và `suppress_automation_on_cutover = true`, tách khỏi mẫu số hiệu suất bán mới `O01`.
     - Chặn cứng `422 PARTNER_BUYER_SCOPE_FORBIDDEN` (`INV-18`) nếu file import lẫn dữ liệu người mua sàn đối tác (`M21`).
   - **Bước 3 (`M03` & `M19` Cắt theo `T_cutover`):**
     - Tin nhắn có mốc thời gian **`< T_cutover`** nạp ở chế độ `source_mode = 'BACKFILL'`, `processing_mode = 'CONTEXT_ONLY_NO_SLA'` (không mở `SLA_Episodes`, không đẻ Lead, tắt `100%` notification và Journey).
     - Tin nhắn **`>= T_cutover`** trùng Contact đang có Lead/Deal `CUTOVER_INFLIGHT` mở gắn `source_mode = 'CUTOVER_INFLIGHT'`, `processing_mode = 'REALTIME_SLA'`, `triage_state = 'REOPEN_REVIEW_PENDING'` để CS nối đúng hồ sơ cũ không tạo trùng.
     - Khử vòng lặp tin nhắn gửi từ ứng dụng gốc trước khi ngắt tool cũ (`native_app_echo` $\rightarrow$ `CONTEXT_ONLY_NO_SLA`, `waiting_party = 'CUSTOMER'`).
     - Hội thoại lịch sử gắn nhân sự đã nghỉ việc được nạp thẳng về `Unassigned Queue` để `Team Lead` phân công mới; không đẩy lệnh gửi dở dang chưa rõ trạng thái từ hệ thống cũ vào `M19.Outbound_Intents`.
     - Công bố trung thực `M19.SyncCoverageGapReported` nếu có khoảng trống đồng bộ và ngắt quyền gửi của công cụ cũ ngay sau khi trỏ webhook.

### 5.2. Kịch bản `Day-in-the-Life Business UAT` Đa vai trò (`3` Kịch bản)

1. **`SL02-UAT01` — Một ngày trực Omnichannel Inbox & Phối hợp CS–Sales (`AGENCY` `/app/inbox`):**
   - *Bối cảnh:* `2` nhân viên `CS` trực chung `Unassigned Queue`, `1` `Sales/AM`, `1` `Team Lead`; chạy Mock Adapter đủ `5` kênh `P0` (và lặp lại trên `1` kênh Live sau PoC).
   - *Diễn biến:* Khách mới nhắn Zalo/Email $\rightarrow$ cả `2` CS thấy thẻ trên `Z1` với SĐT/Email đã che (`090***1234`) $\rightarrow$ cả hai cùng bấm `Claim` (người 1 nhận `200 OK` mở PII, người 2 nhận `409 CLAIM_ALREADY_TAKEN` không mất nháp khác) $\rightarrow$ CS `Triage <= 2 chạm` (`C03-P01`) gắn `Business_Subjects` $\rightarrow$ CS gõ nháp thử biến `"Provisional #..."` bị chặn `422` nhưng giữ `100%` nháp $\rightarrow$ CS sửa tên & gửi trả lời `C03-P03` nhận `QUEUED -> ACCEPTED/SENT` làm dừng đồng hồ `FRT 15p` $\rightarrow$ `Sales/AM` ghi `INTERNAL_NOTE` và gửi phản hồi khách bằng quyền `LINKED_SUBJECT_OWNER` mà CS không phải nhả ca $\rightarrow$ `Team Lead` kiểm tra offboarding `C03-P04` nhận lại cả hội thoại `OPEN` lẫn dormant `RESOLVED`.
2. **`SL02-UAT02` — Một ngày Data Steward, Customer 360 & Gộp/Tách Hồ sơ (`AGENCY` `/app/customers`):**
   - *Bối cảnh:* `Data Steward`, `Checker độc lập (Sales Manager/CEO)`, `AM Công ty A`, `AM Công ty B`, `Sales thường`.
   - *Diễn biến:* Chạy Import CSV `DRY_RUN -> COMMIT` (`CUTOVER_INFLIGHT`) phát sinh cặp trùng hotline dùng chung (`2` Contact + `Duplicate_Candidates`) $\rightarrow$ `AM Công ty A` mở `Customer 360` của người đại diện chung 2 công ty A & B chỉ thấy sự kiện của A và `0 hidden_count`; thử đoán ID hồ sơ workspace khác nhận `404` $\rightarrow$ `Steward` mở `Z4 Merge Preview` chọn trường, đồng thời `Sales` cập nhật hồ sơ tạo `409 MERGE_PREVIEW_STALE_VERSION` (UI giữ nguyên `100%` `field_resolution_map_json`) $\rightarrow$ `Steward` nạp diff mới xác nhận $\rightarrow$ ca có `Deals/Contracts` mở ở `TEAM` mode đẩy sang `M23-F04`, `Checker độc lập` duyệt $\rightarrow$ kiểm `Identity_Merge_Journal` (`0` PII) và thử `UndoMerge (OC12)` xác nhận tin nhắn mới ở `survivor` được gắn cờ `REASSIGN_REVIEW_REQUIRED`.
3. **`SL02-UAT03` — Một ngày Xử lý Sự cố Kênh Ngoài & Tuân thủ Pháp lý (`INV-26 / INV-27`):**
   - *Bối cảnh:* `Integration Operator`, `Privacy Owner`, `CS`, `Team Lead`.
   - *Diễn biến:* Giả lập mất kết nối sau Pha 2 Micro-Commit trên `M19.Outbound_Intents` $\rightarrow$ Reaper chuyển `UNKNOWN_OUTCOME` cấm retry mù, nhắc `Integration Operator` sau `+15p` đối soát thủ công có `evidence_ref` $\rightarrow$ Đổi assignee trước khi gửi kiểm chứng `C19-P07` hủy pre-socket `Q01` (`CANCELLED_BEFORE_SEND`) $\rightarrow$ `Privacy Owner` ghi `M20.EndpointSuppressed` (xác nhận gửi tin bị chặn ngay tại Primary DB và không hồi sinh sau Merge/Undo) $\rightarrow$ Phát `M20.SubjectErasureExecuted` lên `M03.Messages`, `Message_Revisions` và `M01.Identity_Merge_Undo_Snapshots` cả lúc đang `Legal_Hold` (ghi vào `pending_erasure_ledger_ids[]`) lẫn sau khi gỡ hold (worker `Lane 3` khóa `SELECT ... FOR UPDATE` scrub sạch từng `deletion_ledger_id` và giữ nguyên `content_sha256` gốc).

### 5.3. Quy trình Quay lui Nghiệp vụ Phi Hủy Dữ liệu (`Business Rollback`)

- **Nguyên tắc bất di bất dịch:** Tuyệt đối **không `DROP` bảng**, không xóa cứng `Contacts`, `Messages`, `Message_Revisions`, `Identity_Merge_Journal`, `Conversation_Lifecycle_Events`, `Audit_Logs` hay `Deletion_Ledger`.
- **Các bước quay lui vận hành an toàn khi sự cố live `SL02`:**
  1. **Ngắt luồng gửi/nhận kênh live tức thì:** Tắt cờ kênh qua `M23-F09` (`Feature_Flag_Configs`) và chuyển `Channel_Connections` sang `PAUSED/DEGRADED`; hủy các intent chưa chạm socket qua `C19-P07` (`CANCELLED_BEFORE_SEND`) và tuyệt đối không hủy ngang hay retry mù các dòng đã ở `UNKNOWN_OUTCOME`.
  2. **Định tuyến tạm về công cụ cũ có kiểm soát:** Chuyển trỏ webhook kênh ngoài về công cụ cũ (nếu còn song song) và giữ CRM ở chế độ **Read-Only tra cứu** cho bộ phận CS/Steward.
  3. **Bàn giao sổ việc mở không rơi rớt khách:** Xuất danh sách hội thoại `OPEN / Unassigned / UNKNOWN_OUTCOME` qua luồng `M23-F07 -> SEC03` có audit cho `Head of CS` & `Integration Operator` xử lý tiếp bằng quy trình dự phòng.
  4. **Nếu bắt buộc khôi phục DB (`DR Restore`):** Chạy trọn vẹn `5` bước `Post-Restore DR Startup Fence` (`ADR-007`) qua SQL runbook `SL00` — xác minh `100%` `Deletion_Ledger`, `Endpoint_Suppressions`, `Consent_Logs`, `Legal_Holds`, `Security_Revocation_Ledger` **TRƯỚC** khi mở replay hay mở khóa traffic (`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`).

---

## 6. Test Applicability Matrix & Kịch bản Kiểm chứng (`Not Run`)

> **Trạng thái kiểm chứng hiện hành (`INV-16`, `AGENTS.md`):** Kho chưa có mã nguồn ứng dụng (`Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`). Toàn bộ bảng kiểm thử dưới đây mang trạng thái **`Not Run`**; tuyệt đối không suy diễn đã chạy hay đánh dấu đạt kiểm thử phần mềm.

### 6.1. Ma trận Áp dụng Bộ Test Nguồn (`M01`, `C01`, `M03`, `C03`, `M19/M20/M23/M24`)

| Nguồn Spec / Contract | Nhóm Mã Test Nguồn *(Đúng Namespace)* | Phạm vi Kiểm chứng tại `SL02` | Status |
|---|---|---|---|
| **[M01 §6.2](../modules/M01-CDP-IDENTITY-MERGE.md)** (`39` ca) | `M01-AC01..03`, `M01-T01..M01-T22`, `U06`, `U17`, `OC02`, `OC03`, `OC12`, `CX-U02`, `CX-U20`, `RV10`, `RV11`, `CR12` | Core `P0` bắt buộc tại `SL02`: chuẩn hóa E.164 `VN +84`, hotline dùng chung, B2B `Contact_Account_Roles`, `Customer 360` lọc live ACL (`0 hidden_count`), `Merge Preview` khóa kép + `Maker != Checker` + `UndoMerge OC12`, `CSV DRY_RUN -> COMMIT`, `CUTOVER_INFLIGHT` & xóa PII `INV-27` | `Not Run` |
| **[M01 §6.2](../modules/M01-CDP-IDENTITY-MERGE.md)** (`P1 / Gated`) | `M01-AC04`, `M01-T23..M01-T25` | Negative Gate tại `SL02` (`ENABLE_M01_RFM_P1 = OFF` trả `404/422 CAPABILITY_DISABLED` & `segment_code = 'UNKNOWN'`); kiểm full RFM hoãn sang `SL07` | `Not Run` |
| **[C01 §6](../contracts/M01-IDENTITY-PROFILE-EVENTS.md)** (`8` ca) | `C01-T01..C01-T08` *(namespace `C01-T*`)* | Hợp đồng công khai `C01-P01..P06`: provisional resolve, batch lookup & khóa `include_anti_fraud_signals`, kiểm `as_of_date`, bind evidence, timeline 360 (`401` DR rollback), dual-control merge & `409 MERGE_PREVIEW_STALE_VERSION` | `Not Run` |
| **[M03 §6.2](../modules/M03-OMNICHANNEL-INBOX.md)** (`48` ca nội bộ trong tổng `60` dòng `M03 §6.2`; `12` ca `C03-T*` tách riêng xuống dòng dưới để không cộng trùng) | `M03-AC01..03`, `OM-G01..10`, `M03-T01..M03-T05`, `M03-T06A`, `M03-T06B`, `M03-T07`, `M03-T08`, `M03-T09A`, `M03-T09B`, `M03-T10A`, `M03-T10B`, `M03-T11..M03-T12`, `M03-T13A`, `M03-T13B`, `M03-T14..M03-T24`, `M03-T25A`, `M03-T25B`, `M03-T26..M03-T30` | Core `P0` `5` kênh hai chiều, `Unassigned Queue + Claim CAS`, `Triage`, `Episode` `24h/72h`, `FRT 15p` dừng tại `ACCEPTED/SENT`, `Message_Revisions`, `EMAIL_BCC` (`OM-G05`), chặn `"Provisional #..."` (`OM-G06`), `F07`, `INV-27` xóa PII; phần Auto-Router (`M03-T15`), VoIP (`M03-T22`), Vendor Sync (`M03-T27`), Backfill Reaper (`M03-T28`) chạy **Negative Gate `OFF/428`** tại `SL02` | `Not Run` |
| **[C03 §4](../contracts/M03-INBOX-TRIAGE-HANDOFF.md)** (`12` ca) | `C03-T01A`, `C03-T01B`, `C03-T02`, `C03-T03A`, `C03-T03B`, `C03-T04A`, `C03-T04B`, `C03-T05..C03-T09` *(namespace `C03-T*`)* | Hợp đồng công khai `C03-P01..P05` (`conversation_version`, `assignment_version`, `episode_no`, `LINKED_SUBJECT_OWNER`, `include_resolved_dormant = true`), cắt `M04_JOURNEY` (`422`), và Negative Gate khóa `C03-P06` (`C03-T09`) tới `SL07A+` | `Not Run` |
| **[M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) / [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md) / [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md)** | `M19-AC02/03`, `OC01/05/06/07/08/09/11/13/14/15/16/21/22/23`, `SEC-U04/05`, `ONFR01..06`, `U18`, `PF-T02`, `PF-T04` | Kiểm chứng Mock Adapter đầy đủ trước PoC: durable ACK (`ONFR02`), 3 pha CAS `lease_token` + Reaper `8` nhánh (`INV-26`), `SEC04` SSRF/25MB, `M20-F03` suppression/soft-bounce, `M24` Split-View & Quick Replies | `Not Run` |

### 6.2. Kịch bản Kiểm chứng Tích hợp Đặc thù Lát cắt `SL02` (`SL02-T01..T12` & `SL02-UAT01..03`)

*(Tuân thủ `INV-28`: tách riêng tường minh nhánh thành công `200 OK` và nhánh tranh chấp/xung đột `409 Conflict` trên mọi ca đua đồng thời và kiểm soát phiên bản.)*

| Mã Test | Kịch bản & Thiết lập Kiểm chứng | Kết quả Bắt buộc (`Expected`) | Status |
|---|---|---|---|
| `SL02-T01` | Webhook đến trên Mock Adapter cho đủ `5` kênh `P0` (`ZALO \| FACEBOOK \| TELEGRAM \| EMAIL \| VOICE_CALL`), kèm thử gửi kênh `WEB_CHAT` và sự kiện read-receipt/spam (`RV11`) | `5` kênh `P0` qua `SECURITY DEFINER` bootstrap + `6-GUC`, lưu `Inbound_Events` + `Dedup_Keys` trước `200 OK ACK` (`ONFR02`); replay cùng `provider_event_id` không đẻ tin trùng; read-receipt/spam giữ `contact_id = NULL` (`ANONYMOUS_EVENT/QUARANTINED`); `WEB_CHAT` bị từ chối `422 CAPABILITY_DISABLED` | `Not Run` |
| `SL02-T02` | Tạo `Contact` trên UI mặc định `VN (+84)`, gọi API nền thiếu mã vùng; nhập 2 khách dùng chung số hotline (`U06`); tạo `Account` B2B `UNVERIFIED` và kiểm `Contact_Account_Roles` đổi công ty theo `as_of_date` | UI chuẩn hóa E.164 `+84`; API thiếu mã vùng trả `422 INVALID_PHONE_MISSING_COUNTRY_CODE`; hotline chung tạo `2` Contact riêng + `Duplicate_Candidates` (không auto-merge); `B2C` không tạo `Account` giả; `C01-P03` trả đúng quyền lịch sử theo `as_of_date`; chặn `422 PARTNER_BUYER_SCOPE_FORBIDDEN` với dữ liệu sàn `M21` | `Not Run` |
| `SL02-T03` | Hai `CS` cùng mở `Z1 Unassigned Queue` (kiểm che SĐT `090***1234` & Email `a***@domain`) và bấm `Claim` đồng thời cùng `conversation_version` (`INV-28`) | Đúng `1` CS thắng nhận **`200 OK`** (mở full PII theo quyền, tạo duy nhất `1` `Conversation_Assignments` active, `assignment_version + 1`); CS còn lại nhận **`409 CLAIM_ALREADY_TAKEN`** (không lộ PII, không xóa nháp đang mở ở tab khác) | `Not Run` |
| `SL02-T04` | `CS` thực hiện `C03-P01 TriageConversationSubject` gắn `Business_Subjects` (`9` typed FK) và thử gắn lại với `expected_conversation_version` cũ (`INV-28`); thử đánh dấu `INTERNAL_NOTE` làm `RESPONSE_TO` (`F07`) | Lệnh đúng phiên bản trả **`200 OK`** và phát `M03.ConversationTriaged` kèm `episode_no`; lệnh lệch phiên bản trả **`409 CONVERSATION_VERSION_CONFLICT`**; đánh dấu `INTERNAL_NOTE` làm `RESPONSE_TO` bị chặn `422` và không dừng đồng hồ SLA | `Not Run` |
| `SL02-T05` | `CS` và `Sales/AM` (`LINKED_SUBJECT_OWNER`) gửi phản hồi qua `C03-P03` trong các nhánh: (a) hợp lệ; (b) đổi assignee trước gửi (`INV-28`); (c) chứa biến `"Provisional #..."` (`OM-G06`); (d) đích nằm trong `M20.Endpoint_Suppressions`; (e) đổi assignee khi intent đã `QUEUED` nhưng chưa chạm socket (`Q01`) | (a) trả **`200 OK`** (`QUEUED` $\rightarrow$ `ACCEPTED/SENT`); (b) trả **`409 STALE_ASSIGNMENT_OR_VERSION`** và **giữ `100%` `Conversation_Drafts`**; (c) trả `422 TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED` giữ Draft; (d) chặn ngay từ Primary DB; (e) `C19-P07` hủy pre-socket thành `CANCELLED_BEFORE_SEND` không gửi ra kênh ngoài | `Not Run` |
| `SL02-T06` | Kiểm `INV-26` `3` pha CAS `lease_token` & Reaper `8` nhánh trên `M19.Outbound_Intents` (crash trước pha 2 vs crash sau pha 2 `http_attempted_at IS NOT NULL`) + kiểm `SEC04` Remote Fetch tải file `> 25 MB` hoặc trỏ IP nội bộ `169.254.169.254` | Crash trước pha 2 thu hồi theo nhánh `5–8` (`EXPIRED_CANCELLED / RETRY_WAITING / QUEUED`, trần `pre_socket_reclaim_count > 3 -> FAILED_TERMINAL`); crash sau pha 2 chuyển **`UNKNOWN_OUTCOME`** (`allow_auto_retry = false`, cấm retry mù, nhắc đối soát `+15p`); `SEC04` chặn `> 25 MB`, `follow_redirects = false` & IP nội bộ/metadata | `Not Run` |
| `SL02-T07` | (a) `Data Steward` thực hiện `Merge Preview` khi hồ sơ bị sửa đồng thời (`INV-28`), duyệt kép `Maker != Checker` (`M23-F04`) ở `TEAM` mode & `UndoMerge` (`OC12`); (b) `Privacy Owner` phát `M20.SubjectErasureExecuted` lên `M03.Messages`, `M03.Message_Revisions`, `M01.Identity_Merge_Undo_Snapshots` trong lúc đang `Legal_Hold` rồi gỡ hold (`INV-27`) | (a) Khớp version trả **`200 OK`** (yêu cầu `Checker != Maker` khi 2 bên có Deal/HĐ mở; `Identity_Merge_Journal` `0` PII; `UndoMerge` giữ tin mới gắn `REASSIGN_REVIEW_REQUIRED`), lệch version trả **`409 MERGE_PREVIEW_STALE_VERSION`** giữ `100%` `field_resolution_map_json`; (b) Khi đang hold ghi `pending_erasure_ledger_ids[]`, khi gỡ hold worker `Lane 3` khóa `SELECT ... FOR UPDATE` scrub đa lần theo từng `deletion_ledger_id` (cấm dùng `privacy_redacted_at IS NULL`), cập nhật `redacted_content_sha256` và **giữ nguyên `content_sha256` gốc** | `Not Run` |
| `SL02-T08` | Thử bật `Channel_Connections = ACTIVE` cho Zalo OA / Meta Message Tags / Vendor ngoài VN khi chưa có chứng nhận PoC `CAPABILITY_VERIFIED` hoặc thiếu `TIA 60 ngày` (`GAP-08`, `GAP-M19-03/04`, `GAP-M20-07`) | Hệ thống `Fail-Closed`: chặn bật kênh live Zalo/Meta (`UNVERIFIED_UNTIL_POC`) và chặn chuyển dữ liệu vendor ngoài VN với mã `422 VENDOR_TRANSFER_POLICY_BLOCKED`; chỉ mở kênh Mock cho tới khi nghiệm thu PoC | `Not Run` |
| `SL02-T09` | Kiểm `Safe Default Pilot` (`GM-09A`): đo `FRT = 15 phút` trong giờ hành chính (`System_Calendars = ACTIVE` vs `DRAFT`), kiểm dừng đồng hồ tại `ACCEPTED / SENT` (tách `provider_delay_ms` vs `agent_net_response_ms`), và kiểm mở lại sau `CLOSED` trong/ngoài `24h` (Zalo/FB/TG) & `72h` (Email) | Khi `System_Calendars = ACTIVE`: tính hạn `15p` chính xác và dừng tại `ACCEPTED/SENT`; khi `DRAFT`: giữ `PENDING_POLICY`, `due_at = NULL`, không bắn breach giả; tin trong `24h/72h` với `1` subject tự nối `AUTO_CONTINUED_SINGLE_SUBJECT`, ngoài cửa sổ hoặc đa subject mở `Episode` mới ở `REOPEN_REVIEW_PENDING` | `Not Run` |
| `SL02-T10` | Kiểm `BOPLA` & Non-Disclosure trên `/app/inbox` và `/app/customers`: (a) `PORTAL_CLIENT` gọi API `M01/M03`; (b) `AM Công ty A` xem `Customer 360` của Contact đại diện cả A & B (`U17`); (c) kiểm `EMAIL_BCC` (`OM-G05`); (d) kiểm `Conversation_Drafts` cá nhân dưới tài khoản `Team Lead`; (e) `client_permission_version > db_version` (DR rollback) | (a) trả `404 RESOURCE_NOT_FOUND_OR_DENIED`; (b) lọc sạch sự kiện Công ty B & `0 total_hidden_count`; (c) ẩn `EMAIL_BCC` ngoài hộp thư; (d) `Team Lead` không đọc được nháp cá nhân của CS (`Personal RLS`); (e) cắt phiên ngay với `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` | `Not Run` |
| `SL02-T11` | Chạy `CUTOVER_INFLIGHT`: nạp `M20.Endpoint_Suppressions` trước $\rightarrow$ CSV `DRY_RUN -> COMMIT` (`<= 100` dòng/chunk `Lane 3`, chứa SĐT trùng & Account thiếu MST) $\rightarrow$ nạp tin `< T_cutover` & `>= T_cutover` + `native_app_echo` | `Endpoint_Suppressions` có hiệu lực trước tin đầu tiên; SĐT trùng vào `CONFLICT + Duplicate_Candidates`; `Account` thiếu MST ở `UNVERIFIED`; `Consent` giữ `UNKNOWN`; tin `< T_cutover` vào `BACKFILL / CONTEXT_ONLY_NO_SLA` (`0` SLA, `0` Lead, `0` notify); `native_app_echo` không mở SLA | `Not Run` |
| `SL02-T12` | Negative Gate cho toàn bộ Feature Flags `OFF` tại `SL02`: gọi `M01-F06` RFM, `M03` Auto-Router, VoIP Callbar live, webhook từ Vendor Inbox ngoài, `C03-P06` AI Draft, `C03-P03 (caller_module = 'M04_JOURNEY')` và Bulk `CONVERSATION` | RFM / Auto-Router / VoIP / Bulk trả `404/422 CAPABILITY_DISABLED`; Vendor Inbox Sync trả `428 VENDOR_SYNC_DISABLED`; `C03-P06` trả `403` (ẩn tab AI); `C03-P03` từ `M04_JOURNEY` bị từ chối `422` | `Not Run` |
| `SL02-UAT01` | Diễn tập `Day-in-the-Life` #1: CS nhận `Unassigned Queue` $\rightarrow$ `Claim CAS` $\rightarrow$ `Triage` $\rightarrow$ Trả lời dừng `FRT 15p` $\rightarrow$ `Sales/AM` phối hợp `LINKED_SUBJECT_OWNER` $\rightarrow$ Offboarding `C03-P04` | Hoàn tất đầu-cuối trên `/app/inbox` (`L1 3-Pane`), bảo toàn `Draft` khi `409/422`, đủ audit trên `Conversation_Lifecycle_Events` | `Not Run` |
| `SL02-UAT02` | Diễn tập `Day-in-the-Life` #2: Import CSV `CUTOVER_INFLIGHT` $\rightarrow$ Kiểm `Customer 360` đa công ty $\rightarrow$ `Steward Merge Preview` (`409` giữ Draft) $\rightarrow$ Duyệt kép `M23-F04` $\rightarrow$ `UndoMerge OC12` | Không rò rỉ chéo công ty (`0 hidden_count`), gộp/tách bảo toàn chứng từ & sổ `Nhóm C` `0` PII | `Not Run` |
| `SL02-UAT03` | Diễn tập `Day-in-the-Life` #3: `UNKNOWN_OUTCOME` đối soát thủ công + hủy pre-socket `Q01` + `EndpointSuppressed` bất tử + xóa PII `INV-27` (cả đang `Legal_Hold` & sau gỡ hold) | Không gửi đúp, không hồi sinh suppression, giữ nguyên `content_sha256` gốc và quét bù sạch `pending_erasure_ledger_ids[]` | `Not Run` |

---

## 7. Danh sách Gate Sẵn sàng (`Ready / Exit Criteria`) & Blocking Gaps

### 7.1. Cổng Sẵn sàng (`Ready / Stage-Gate SL02` — Tách Cổng Code Mock vs Cổng Live PoC)

1. **Cổng Mở Code `SL02` với Mock Adapter (`Stage-Gate SL02-Dev`):**
   - Đã vượt `Stage-Gate SL00` (Shared Kernel + `ADR-010` `5` CI Gates trên `PostgreSQL 16` `Testcontainers`) và `Stage-Gate SL01` ([SL01-INTERNAL-WORK.md](SL01-INTERNAL-WORK.md)).
   - Phê duyệt chuyển giai đoạn khỏi `Documentation-Only` (`[OPEN-GAP: GAP-01]`), chốt Physical DDL + OpenAPI cho `10` bảng `M01` + `14` bảng `M03` + `Physical Composite FKs` (`[OPEN-GAP: GAP-04]`) và thiết lập test harness thật (`[OPEN-GAP: GAP-10]`).
2. **Cổng Mở Kênh Ngoài Live (`Stage-Gate SL02-Live`):**
   - Hoàn tất biên bản PoC xác minh tài khoản/năng lực cho từng kênh dự kiến mở live (`[OPEN-GAP: GAP-08]`, `[OPEN-GAP: GAP-M19-03]` Zalo OA, `[OPEN-GAP: GAP-M19-04]` Meta Message Tags & `429`).
   - Hoàn tất hồ sơ tuân thủ chuyển dữ liệu xuyên biên giới `TIA 60 ngày` & `Vendor_Data_Flows = APPROVED` theo Luật `91/2025/QH15 & NĐ 356/2025/NĐ-CP` cho mọi vendor ngoài VN (`[OPEN-GAP: GAP-M20-07]`).
   - Phê duyệt `M23.System_Calendars = ACTIVE` (`[OPEN-GAP: GAP-16]`, `[OPEN-GAP: W-O03]`) để đồng hồ `Safe Default FRT = 15 phút` chạy giờ hành chính thực tế; chốt chính sách bảo mật dữ liệu/intake (`[OPEN-GAP: GAP-06]`, `[OPEN-GAP: GAP-M14-02]`) và danh mục nhân sự `CS / Data Steward / Team Lead / Checker` thật.

### 7.2. Bảng `[OPEN-GAP]` Liên quan `SL02` (Khớp Chính xác [GAPS.md](../../03-planning/GAPS.md))

> **Lưu ý Chuẩn hóa Mã GAP:**
> - Điểm mở `O03` (`Master A.6`) không có dòng độc lập trong `GAPS.md` mà được theo dõi gộp trong `[OPEN-GAP: GAP-06]` (luồng intake doanh nghiệp) và `[OPEN-GAP: GAP-M12-01]` (thứ tự kênh khảo sát ở `SL07A`).
> - Các GAP nền tảng sau **đã ĐÓNG chính thức** và **không còn là blocker mở** của `SL02`: `GAP-02` & `GAP-18` (đóng tại [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md)), `GAP-15` & `GAP-M14-03` (`O08a`: `2` chi nhánh / `1` pháp nhân, đóng tại `GM-08`), và `GAP-M16-07` (khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` + `pending_erasure_ledger_ids[]` `INV-27`, đóng tại `GM-05` & Bước `20b`).

| Mã GAP Mở | Mức độ Chặn tại `SL02` | Hành vi `Fail-Closed` / `Safe Default` Đã Khóa | Chủ Sở hữu Chốt |
|---|---|---|---|
| `[OPEN-GAP: GAP-01]`, `[OPEN-GAP: GAP-04]`, `[OPEN-GAP: GAP-10]` | **Chặn Triển khai Code & Migration** | Giữ `Documentation-Only` (`application_write_scope: null`, `Not Run`) cho tới khi ký `Stage-Gate` & chốt Physical DDL/OpenAPI | Chủ dự án + Tech/DB Lead |
| `[OPEN-GAP: GAP-08]`, `[OPEN-GAP: GAP-M19-03]`, `[OPEN-GAP: GAP-M19-04]` | **Chặn Mở Kênh Live** *(không chặn `SL02` Mock)* | `Fail-Closed` (`UNVERIFIED_UNTIL_POC`): chạy Mock Adapter ở `SL02`; cấm giả định chữ ký Zalo hay Meta Tags trước khi đạt PoC `CAPABILITY_VERIFIED` | Integration Owner + Security + Tech Lead |
| `[OPEN-GAP: GAP-M20-07]` | **Chặn Gửi Vendor Ngoài VN (`SL02 Live`)** | `Fail-Closed`: thiếu `TIA 60 ngày` & `Vendor_Data_Flows = APPROVED` trả `422 VENDOR_TRANSFER_POLICY_BLOCKED` | Privacy Owner + Pháp chế + Tech Lead |
| `[OPEN-GAP: GAP-06]`, `[OPEN-GAP: GAP-M14-02]`, `[OPEN-GAP: GAP-M20-02]` | **Chặn Dữ liệu PII Thật / Auto-Purge** | `Fail-Closed`: `CLIENT = AGGREGATE_ONLY`, `O03` định tuyến về `Owner/CEO`, `Retention_Policies = DRAFT` (khóa auto-purge) | Owner/CEO + Privacy Owner |
| `[OPEN-GAP: GAP-16]`, `[OPEN-GAP: W-O03]`, `[OPEN-GAP: GAP-M03-02]`, `[OPEN-GAP: GAP-M03-03]` | **Chặn Kích hoạt SLA Giờ Hành chính Live** | `Safe Default Pilot` (`GM-09A`): `FRT = 15p`, `24h/72h`, dừng tại `ACCEPTED/SENT`; thiếu `System_Calendars = ACTIVE` giữ `PENDING_POLICY`, `due_at = NULL`, không báo quá hạn giả | Ops Lead + Head of CS + Sales Director |
| `[OPEN-GAP: GAP-M01-02]`, `[OPEN-GAP: GAP-M01-03]`, `[OPEN-GAP: GAP-M01-04]` | **Chặn Auto-Purge Undo Snapshot / Tinh chỉnh Steward** | `Safe Default`: chunk CSV `<= 100`, nhắc Steward `24h`, khóa `Maker != Checker` khi 2 bên có Deal/HĐ mở; giữ `Retention_Policies = DRAFT` cho `Identity_Merge_Undo_Snapshots` | Data Steward Lead + Privacy Owner + Ops Lead |
| `[OPEN-GAP: GAP-M19-01]`, `[OPEN-GAP: GAP-M19-02]`, `[OPEN-GAP: GAP-M19-05]`, `[OPEN-GAP: GAP-M19-06]`, `[OPEN-GAP: GAP-M19-07]`, `[OPEN-GAP: GAP-M19-08]`, `[OPEN-GAP: GAP-M19-09]`, `[OPEN-GAP: GAP-M19-11]`, `[OPEN-GAP: GAP-M20-04]`, `[OPEN-GAP: GAP-M20-05]`, `[OPEN-GAP: GAP-M20-10]`, `[OPEN-GAP: GAP-12]` | **Chặn Tinh chỉnh Live & Auto-Purge Raw Payload** | Áp dụng toàn bộ `Safe Default` (`TTL 120p`, backoff `[1,5,15,60]p`, `SEC04 25MB`, OAuth `10p`, Soft-Bounce `3 lần/24h`, cảnh báo `UNKNOWN_OUTCOME +15p`, gỡ chặn chỉ qua `Privacy Owner`); khóa purge `raw_payload` khi `M20-F06 = DRAFT`; không cam kết `RPO/RTO` chưa duyệt | Integration Owner + Privacy Owner + Security + Ops Lead |
| `[OPEN-GAP: GAP-M01-01]`, `[OPEN-GAP: GAP-M03-01]`, `[OPEN-GAP: GAP-M03-04]`, `[OPEN-GAP: GAP-M03-05]`, `[OPEN-GAP: GAP-M19-10]` | **Không chặn `SL02 P0`** *(Hoãn sang `SL06–SL07`)* | Khóa cứng Feature Flag `OFF / FALSE / CRM_NATIVE_SSOT` (`404/422/428`) theo Mục `2.3` | Product Owner + Head of CS + Tech Lead |

### 7.3. Tiêu chí `Done Milestone SL02` (Khi Chuyển sang Giai đoạn Code Sau này)

- Toàn bộ ca kiểm thử `SL02` (các ca `M01/C01/M03/C03/M19/M20/M24` áp dụng + `SL02-T01..T12` + `SL02-UAT01..03`) có bằng chứng chạy thật trên `PostgreSQL 16` (`Testcontainers`, `NOBYPASSRLS`) và vượt đủ `5` CI Gates của `ADR-010` (hiện toàn bộ là **`Not Run`**).
- `3` kịch bản `Day-in-the-Life Business UAT` (`SL02-UAT01..03`) được `Head of CS`, `Data Steward Lead` và `Privacy Owner` ký nghiệm thu trên màn hình `#1` (`/app/inbox`) và `#4` (`/app/customers`) kèm bằng chứng Negative Gate của toàn bộ cờ `OFF` (`RFM`, `Auto-Router`, `VoIP`, `Vendor Sync`, `C03-P06`, `WEB_CHAT`, `Bulk CONVERSATION`).
- Diễn tập thành công `CUTOVER_INFLIGHT` (nạp `Endpoint_Suppressions` trước, `T_cutover`, CSV `DRY_RUN -> COMMIT`) và diễn tập `Business Rollback` + `DR Startup Fence` `5` bước có `Alert Owner` trực vận hành. **Không đồng nhất `Done SL02 (Mock)` với `Live Omnichannel` khi chưa đạt biên bản PoC cho từng kênh ngoài.**
