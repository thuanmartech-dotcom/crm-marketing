# Change Proposal: `CR-20261205-WAVE5-CLOSING-ALIGNMENT`

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Trạng thái:** `Applied` *(đã được Chủ dự án phê duyệt tường minh tại `GM5-07` của [wave5-grill-me-decisions-20261205.md](../../../03-planning/audits/wave5-grill-me-decisions-20261205.md), đã `Apply` đồng bộ `100%` trên `24/24` tệp đích với `[PENDING-BACKSYNC] = 0` và `Archive` trong Phiên 1 ngày `2026-12-05`)*
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` — **TUYỆT ĐỐI `0` bytes chỉnh sửa lên `00-master/`**)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `M` *(100% additive trên các bề mặt `Reviewed` / `Reviewed (Conditional)` Wave 1–4 + `ADR-006`, không breaking wire schema cũ; phân pha kích hoạt thực tế theo `SL07A / SL07B` đã chốt tại `GM5-08`)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `NONE (Chi tiết SRS/Hợp đồng Kỹ thuật Tầng 2 — phần BRD Tầng 1 đã được tinh gọn tại MDQ-03 & MDQ-21..24 trong 03-planning/MASTER-DELTA-QUEUE.md theo GM5-09)`
- **Phân loại nguồn:** `[BACKWARD-CONTRACT-DRIFT]` & `[PROPOSED-EXTENSION]` *(giữ nguyên toàn bộ nhãn `[PROPOSED]` kèm `decision_ref: DEC-20261205-WAVE5-GRILL-ME`, tuyệt đối không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án (Project Owner)` | `Approved_Scope: 01 CR Gom duy nhất đóng sạch toàn bộ điểm nối additive Wave 1–4 + ADR-006 phục vụ Đóng Wave 5 (GM5-02..08), bảo toàn tuyệt đối 0 bytes chỉnh sửa lên 00-master/ và SL01/M16/C16 tới Bước 20b Đầu Wave 6` | `Decision_Ref: DEC-20261205-WAVE5-GRILL-ME (GM5-07)` | `Approved_At: 2026-12-05` | `Applied_At: 2026-12-05`
- **Tài liệu bị ảnh hưởng (`12` cụm Wave 1–4 + `ADR-006` — `24` tệp đích, `0` chạm `00-master/` & `SL01/M16/C16`):**
  - **Cụm 1 (`C01/M01`):** `02-specs/contracts/M01-IDENTITY-PROFILE-EVENTS.md`, `02-specs/modules/M01-CDP-IDENTITY-MERGE.md`
  - **Cụm 2 (`C02/M02`):** `02-specs/contracts/M02-DEAL-WON-HANDOFF.md`, `02-specs/modules/M02-LEAD-DEAL-PIPELINE.md`
  - **Cụm 3 (`C03/M03`):** `02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md`, `02-specs/modules/M03-OMNICHANNEL-INBOX.md`
  - **Cụm 4 (`C07/M07`):** `02-specs/contracts/M07-QUOTE-COMMITMENT.md`, `02-specs/modules/M07-CATALOG-QUOTING.md`
  - **Cụm 5 (`C10/M10`):** `02-specs/contracts/M10-COMMISSION-PAYOUT-ROUTE.md`, `02-specs/modules/M10-COMMISSIONS-PAYOUTS.md`
  - **Cụm 6 (`C11`):** `02-specs/contracts/M11-TICKET-SLA-EVENTS.md` *(xác nhận `M11-TICKETS-SLA-INCIDENTS.md` đã sạch, không cần sửa)*
  - **Cụm 7 (`C14/M14`):** `02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md`, `02-specs/modules/M14-ORG-ACCESS-DELEGATION.md`
  - **Cụm 8 (`C15/M15`):** `02-specs/contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md`, `02-specs/modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md`
  - **Cụm 9 (`C19/M19`):** `02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md`, `02-specs/modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md`
  - **Cụm 10 (`C20/M20`):** `02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md`, `02-specs/modules/M20-PRIVACY-CONSENT-RETENTION.md`
  - **Cụm 11 (`C23/M23`):** `02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md`, `02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md`
  - **Cụm 12 (`C24/M24`):** `02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md`, `02-specs/modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md`
  - **Kiến trúc (`ADR-006`):** `01-architecture/decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md`
  - **Đồng bộ điều hướng (Coordinator):** `02-specs/CONTRACTS-REGISTRY.md`, `02-specs/README.md`, `03-planning/GAPS.md`, `03-planning/agent/PROGRESS.md`

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

### 2.1. Vấn đề phát hiện (Từ Tổng Kiểm toán Đóng Wave 5 `[wave5-ba-pm-audit-20261205.md]`)
Cuộc kiểm toán độc lập toàn Wave 5 phát hiện **`11` lỗ hổng chủ trì ở Rổ 2** (`AUD-W5-C04`, `C06`, `C09`, `C11`, `H01..H05`, `H07`, `M07`, `L02`) cùng các móc additive liên đới (`AUD-W5-C02`, `C03`) trên các tài liệu đã khóa `Reviewed` / `Reviewed (Conditional)` của Wave 1–4 và `ADR-006`, cộng thêm các lỗi backsync song sinh được đội Neon Collectors phát hiện trong bước `Analyzed` (`M20#L287` trùng lỗi `M23#L573`, `M14#L255/279/461` thiếu 4 loại `M05`, `M07#L478-479` thiếu cột `benefit_grant_token` & `#L574` dư `M18 (Wave 5)`, `M10#L486` thiếu cột cap ngoài, `M19#L124/333/351/479/531/537` thiếu `M18_CLOSED_LOOP_ADS_EXPORT` & `M05/M18` trên `C19-P07`, `M23#L16/74/492-493` dư `GAP-15`). Toàn bộ đã được Chủ dự án phê duyệt gom vào duy nhất `01` CR này (`GM5-07`, `DEC-20261205-WAVE5-GRILL-ME`).

### 2.2. Danh mục Delta Chi tiết Theo 6 Nhóm (`[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME`)

1. **Nhóm 1 — `C01/M01` (`AUD-W5-C06`, `GM5-03`):**
   - `C01-P02 LookupAuthorizedProfileBatch`: Bổ sung `M05` vào danh sách caller (`#L171`); bổ sung cờ tùy chọn `include_anti_fraud_signals: boolean` (mặc định `false`; **chỉ cấp cho `M05 SERVICE_PRINCIPAL` hoặc `DATA_STEWARD`, trả `403` cho `PORTAL_CLIENT`**); khi `true`, mở rộng Output `contacts[]` thêm `primary_account_id`, `has_shared_hotline`, `email_domain_normalized` và `accounts[]` thêm `tax_code_hash_sha256` (trích từ cột sẵn có của `M01` `Accounts.tax_id_lookup_hash`, `Contact_Points.is_shared_hotline`, `Contact_Account_Roles.is_primary`). Đồng bộ `M01 §4.4` & `§4.5`.

2. **Nhóm 2 — `C02/M02` & `C03/M03` (`AUD-W5-C09`, `AUD-W5-C02`, `AUD-W5-L02`, `GM5-04`):**
   - **`C02` / `M02`:** Bổ sung additive cổng thứ 7 **`C02-P07 CreateAiApprovedActivity`** (Allowed Caller: **`M06 SERVICE_PRINCIPAL` only**). Bắt buộc gọi đồng bộ `C06-P04 VerifyAiDraftApprovalToken` (`caller_module = 'M02'`, kèm `caller_computed_payload_sha256`, `current_target_resource_type`, `current_target_resource_id`, `current_target_resource_version`) trước khi ghi vào `M02.Activities (activity_type = 'AI_DRAFT', ai_draft_payload, ai_verified_by = reviewer_user_id, summary_redacted_text, idempotency_key)` trong 1 giao dịch nguyên tử; **cấm tuyệt đối** tự động thay đổi `Leads.status` hay `Deals.stage_code` (`INV-05`, `M06-AC01`). Đồng bộ `C02` Manifest (`6 -> 7` cổng), `#L928`, bảng CT (`C02-T15`), `M02` Manifest & `§4.4`.
   - **`C03` / `M03`:**
     - Bổ sung additive cổng thứ 6 **`C03-P06 UpsertAiApprovedConversationDraft`** (Allowed Caller: **`M06 SERVICE_PRINCIPAL` only**). Bắt buộc gọi đồng bộ `C06-P04` (`caller_module = 'M03'`, kèm `caller_computed_payload_sha256`, `current_target_resource_type = 'CONVERSATION'`, `current_target_resource_id = conversation_id`, `current_target_resource_version = expected_conversation_row_version`) rồi ghi cá nhân vào `M03.Conversation_Drafts` (`author_principal_id = reviewer_principal_id`, `bcc_blocked = true`, qua hàm `SECURITY DEFINER` kiểm soát quyền khớp RLS cá nhân); **cấm tuyệt đối** gọi `C03-P03 SendScopedMessageFromDomain` hoặc `M19` (`M06-AC01`). Đồng bộ `C03` Manifest (`5 -> 6` cổng), bảng Ports, `#L846`, CT (`C03-T09`), `M03` Manifest & `§4.4`.
     - Bổ sung **`M12`** vào `C03-P05#L434` `requester_domain` khớp `#L42` (`AUD-W5-L02`).
     - Ghi chú tường minh tại `C03-P03#L40, L219` & `M03#L529` rằng tuyến gửi `M04_JOURNEY` qua `C03-P03` bị **cắt/tắt ở `SL06–SL07` theo `GM5-02`** (`100%` gửi ngoài của `M04` đi qua `C19-P02`; bảo toàn nguyên vẹn đối xứng sự kiện `M03.MessageDeliveryOrReadRecorded <-> C04` và `M04.JourneyStepExecutedOrHeld <-> C03`).

3. **Nhóm 3 — `C07/M07` & `C10/M10` (`AUD-W5-C03`, `AUD-W5-C04`, `AUD-W5-L02`, `GM5-03`):**
   - **`C07` / `M07`:** Cập nhật `M07-F02` (Quote bán mới `NEW_BUSINESS`), `M07 §4.2` (`Quotes` & `Quote_Revisions` bổ sung cột `benefit_grant_token varchar(96) NULL`), `M07 §4.4`, `C07-P03` & `C07#L775`: khi Quote gắn `benefit_grant_token`, `M07` bắt buộc gọi đồng bộ **`C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')`** truyền `quote_id` để chống dùng trùng token giữa `2` Báo giá (dùng chung cả `Referral P1` & `Loyalty P2`), và mọi ưu đãi vẫn bắt buộc đi qua `M23-F04 (QUOTE_DISCOUNT_EXCEPTION)`. Dọn tồn dư wording `M18 (Wave 5)` tại `C07#L54` & `M07#L574`.
   - **`C10` / `M10`:** Bổ sung additive **`operation = 'RESERVE_EXTERNAL_REFERRAL_CAP'`** trên `C10-P02`: cho phép `shares = []` và `share_sum_verified = null`, nhận bắt buộc `referral_attribution_ref_id (NN)` + `external_referral_pool_reserved_ratio` (cho `PERCENT_ELIGIBLE_SERVICE_NET`) hoặc **`external_referral_fixed_cap_amount` + `currency_code`** (cho `FIXED_MILESTONE`), thực thi kiểm trần `U23-R` hai chiều bất kể `M05` hay `M10` khóa trước. Backsync `M10-F02`, `M10 §4.2#L486` (`Commission_Pools` thêm `external_referral_pool_reserved_ratio numeric(10,6) NULL`, `external_referral_fixed_cap_amount numeric(18,2) NULL`, `external_referral_cap_currency_code char(3) NULL`) và `§4.4#L516`.

4. **Nhóm 4 — `C11`, `C14/M14`, `C15/M15` (`AUD-W5-H02`, `AUD-W5-H03`, `AUD-W5-L02`):**
   - **`C11`:** Dọn cụm thừa `& consumer Wave 5` tại `C11#L25` (`M11` đã sạch, giữ nguyên `0` sửa thừa).
   - **`C14` / `M14`:** Bổ sung đủ **`4` resource types của `M05`** (`REFERRAL_CODE`, `REFERRAL`, `LOYALTY_ACCOUNT`, `ADVOCATE_REVIEW_ATTESTATION` — lưu ý `SL07A` chạy `AGENCY`-Only, mở `PORTAL_CLIENT` từ `SL08` theo `GM5-08`) vào `C14#L147-L148` Bước 3 và backsync đầy đủ vào `M14 §3.3#L255` *(kèm bổ sung luôn `REPORT_SNAPSHOT` đang thiếu)*, `§3.4#L279`, `§4.2#L461` (`Contract_Workspace_Grants.allowed_relations`); đồng thời bổ sung `META_CAPI | GOOGLE_ADS` vào `C14#L72` `provider` khớp `C19#L42`.
   - **`C15` / `M15`:** Mở rộng `C15-P01#L134` `learning_item.source_module` thành `"M15 | M12 | M18"` và bổ sung `source_snapshot_id: "uuid?"` (khớp `C15-P06#L603, L605`); cập nhật prose `C15#L551` nêu rõ nguồn `M18` (`Report_Snapshots`, `LEARNING_SANITIZATION_PUBLISH_APPROVAL`); backsync `M15#L362` (thêm `source_snapshot_id?`) & `M15#L440` (thêm `M18 Service Principal`).

5. **Nhóm 5 — `C19/M19` & `C20/M20` (`AUD-W5-C11`, `AUD-W5-C02`, `AUD-W5-H04`, `AUD-W5-H05`, `AUD-W5-H07`, `AUD-W5-L02`):**
   - **`C19` / `M19`:**
     - Bổ sung `META_CAPI | GOOGLE_ADS` vào `C19#L42` (`provider`).
     - Mở rộng `domain_send_guard` tại `C19#L151` & `#L212` bao phủ đầy đủ nhánh `M03`, `M04` (`{journey_instance_id, step_execution_id}`), `M05` (`{referral_id, attestation_id?}`), `M12` (`{survey_invitation_id}`), `M18` (`{platform_export_intent_id?, report_schedule_id?}`).
     - Bổ sung `/ m22_payout` vào `C19#L179` (`source_domain_ref`).
     - Bổ sung ánh xạ **`feature_code = 'M18_CLOSED_LOOP_ADS_EXPORT'`** cho `source_domain_ref = 'm18_closed_loop_conversion'` tại `C19#L240` và backsync cả `5` vị trí trên `M19` (`#L124, L333, L351, L479, L531`).
     - Vá toàn diện `C19-P07` (`#L20, L377, L384-L393, L401-L405, L445`) và `M19#L479, L537`: thêm `M18` vào `caller_module` (`"M03 | M12 | M04 | M05 | M18"`), thêm `platform_export_intent_id?` & `report_schedule_id?`, bổ sung `invalidation_reason` của `M18` (`PRIVACY_ERASURE_OR_SUPPRESSED | DATA_INCIDENT_FREEZE | SCHEDULE_PAUSED_OR_DELETED`), và bổ sung đầy đủ prose hủy pre-socket cho **cả `M05` lẫn `M18`**.
   - **`C20` / `M20`:**
     - Tại `C20-P01#L118`, khẳng định tường minh `M18_CLOSED_LOOP_ADS_EXPORT` bắt buộc truyền `message_category = 'MARKETING_PROMO'` nên **không bao giờ** được miễn Bước 3 `Consent_State`.
     - Mở rộng additive **`C20-P02`** (`#L122-L173`) & `M20` (`#L309, L317, L321, L390, L440`) bổ sung mảng tùy chọn **`source_segments[]`** (`[{source_resource_type, source_resource_id, payload_text_or_ref, payload_provenance}]`, tương thích ngược 100% với cặp đơn `(source_resource_type, source_resource_id, payload_text_or_ref)`) để `M06` gọi `1` lượt gắn chính xác nguồn từng token trong `Placeholder_Vault`; giữ cứng `C20-P02B` `caller_id == vault.actor_id` (Reviewer khác `acting_user` giữ `[PII_REDACTED]` trong bản nháp và mở nguồn trực tiếp bằng quyền `C14` của chính mình).
     - Bổ sung `M18` vào danh sách consumer của **`M20.EndpointSuppressed`** tại `C20#L332` (đối xứng 100% với `C18 §3.3`).
     - Đồng bộ `3` bên scrub `INV-27` trên `M18.Report_Snapshots` tại `C20#L333` & **vá lỗi song sinh tại `M20#L287`**: chỉ scrub đúng `3` thành phần **`gap_explanation_notes`**, **`restatement_reason`** và nhãn thuyết minh trong **`summary_payload_json`** (gỡ bỏ hoàn toàn cột ảo `filter_snapshot_json`).

6. **Nhóm 6 — `C23/M23`, `C24/M24`, `ADR-006` & Đính chính Audit Trail `CR-M18` (`AUD-W5-H01`, `H05`, `H07`, `M07`, `L02`, `GM5-08`):**
   - **`C23` / `M23`:** Bổ sung `JOURNEY_UNKNOWN_OUTCOME_OVERRIDE` & `REFERRAL_UNKNOWN_OUTCOME_OVERRIDE` vào `C23#L118` (`EvaluateApprovalMatrixInput.action_type`) và `#L346`; đồng bộ đầy đủ toàn bộ `13` Feature Flags Wave 5 tại `M23 §3.9#L341, L345` (thêm `M05` vào `#L341`, đổi `M06_AI_COPILOT` sang `ENABLE_M06_AI_COPILOT_P1`, bổ sung `ENABLE_M04_AUDIENCE_SEGMENTS_P1`, `ENABLE_M04_MULTI_BRANCH_ENGINE_P1`, `ENABLE_M05_EXTERNAL_BANK_PAYOUT_P1`, `ENABLE_M05_LOYALTY_POINTS_P2`, `ENABLE_M05_ADVOCATE_REVIEWS_P2`, `ENABLE_M06_RULE_SCORING_P1`, `ENABLE_M06_RAG_KNOWLEDGE_P1`, `ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2`, `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1`, `ENABLE_M18_ADHOC_QUERY_BUILDER_P1`, `ENABLE_M18_CH_EXPORT_SHADOW_P2`, `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2`); sửa `M23#L573` scrub `M18.Report_Snapshots` khớp đúng `3` thành phần (`gap_explanation_notes`, `restatement_reason`, nhãn trong `summary_payload_json`, gỡ `filter_snapshot_json`); và dọn tồn dư `GAP-15` đã đóng tại `GM-08` ở `M23#L16, L74, L492-L493, L583`.
   - **`C24` / `M24`:** Bổ sung `MIGRATE_JOURNEY_VERSION` vào `C24-P01#L51` (`#L67` & `M24#L205-L211, L368`); bổ sung `M04_SEGMENT_REFRESH`, `M04_QUIET_HOURS_DISPATCH`, `M05_LOYALTY_EXPIRY_SWEEP` vào `C24-P04#L224` (`M24#L297, L406`).
   - **`ADR-006`:** Bổ sung `AI_RAG_QUERY` vào nhóm `AI_%` tại `#L43`, bổ sung `LEARNING_SANITIZATION_DLP`, `M18_CLOSED_LOOP_ADS_EXPORT` (cùng `M21_PARTNER_SYNC`, `REMOTE_VENDOR_API` khớp `C20#L131`) vào `#L44`, mở rộng phạm vi header thêm `M15`, `M18`, và đồng bộ ghi chú `source_segments[]` tại `#L48`.
   - **Đính chính Audit Trail cho `CR-20261204-M18-BI-REPORTING-ALIGNMENT.md#L35-L37` (KHÔNG sửa hồi tố tệp đã archive — `AUD-W5-L02`):**
     - Ghi nhận đính chính chính thức đối với bản ghi đã archive [CR-20261204-M18-BI-REPORTING-ALIGNMENT.md](CR-20261204-M18-BI-REPORTING-ALIGNMENT.md): (a) dòng `#L35` nêu đã bổ sung `M18` trên `C19-P07` nhưng thực tế chỉ cập nhật `C19-P02` và bỏ sót `C19-P07` — đã được vá đầy đủ trong CR này (`AUD-W5-C11`); (b) dòng `#L36` ghi nhầm `M18_CLOSED_LOOP_ADS_EXPORT` vào `C20-P01` (thực tế đã bổ sung đúng tại `C20-P02#L131`), đồng thời `#L36-L37` ghi nhầm `EXPORT_BUNDLE` là `owner_resource_type` (thực tế `EXPORT_BUNDLE` là `asset_domain`, còn `owner_resource_type` là `EXPORT_REQUEST | REPORT_SNAPSHOT` — đã đồng bộ chuẩn trên `M18#L441` và giữ chuẩn `C23-P05`); (c) dòng `#L36` nêu đồng bộ `gap_explanation_notes` đúng tại `C20#L333` nhưng `M20#L287` và `M23#L573` bị lệch sang cột ảo `filter_snapshot_json` — đã vá sạch `3` bên trong CR này (`AUD-W5-H05`).

### 2.3. Tác động User Flow (`UF-Mxx-*` theo `user-flow.md`)
- **Đối chiếu 4 điểm trên toàn bộ `12` module Wave 1–4 (`0/12` module thay đổi cấu trúc User Flow):**
  1. **Vai trò & Non-Disclosure:** Các cổng/cờ mở rộng mới (`C01-P02.include_anti_fraud_signals`, `C02-P07`, `C03-P06`, `C10-P02 RESERVE_EXTERNAL_REFERRAL_CAP`, `C15-P01 M18`, `C19-P07 M18`, `C20-P02 source_segments[]`) đều là cổng S2S nội bộ khóa chặt `SERVICE_PRINCIPAL`, giữ nguyên `100%` rào Non-Disclosure & chặn `PORTAL_CLIENT`.
  2. **Nhánh EARS & Máy trạng thái `3.0B`:** Không mở thêm trạng thái bị cấm hay sửa nhánh thành công/lỗi của người dùng cuối trên Wave 1–4 (`M07-F02` kiểm `benefit_grant_token` vẫn đi đúng nhánh `DIM_PRICE_DISCOUNT` hiện hữu của `UF-M07-02`; `M03.Conversation_Drafts` từ `C03-P06` đổ vào màn hình Draft cá nhân hiện hữu của `UF-M03-01..04`).
  3. **Bàn giao Contract (`Cxx`):** Mọi bước `Sxx` trên `UF-M01`, `UF-M02`, `UF-M03`, `UF-M07`, `UF-M10`, `UF-M11`, `UF-M15` giữ nguyên `100%`; `M14`, `M19`, `M20`, `M23`, `M24` (Wave 1/1.5) không có `UF-Mxx-*` (giữ kế hoạch bù `UF` tại Bước `20b` Đầu Wave 6).

### 2.4. Không thuộc phạm vi (Non-goals — Khóa Cứng)
- **TUYỆT ĐỐI `0` bytes chỉnh sửa lên `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`** (`SHA-256` giữ bất biến `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`).
- **TUYỆT ĐỐI `0` bytes chỉnh sửa lên `02-specs/slices/SL01-INTERNAL-WORK.md`, `02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md`, và `02-specs/contracts/M16-TASK-CORE-COMMANDS.md`** (bảo toàn khóa `Simple Mode` cho `01` CR duy nhất tại Bước `20b` Đầu Wave 6).
- **KHÔNG sửa hồi tố** bất kỳ tệp CR nào đã nằm trong `02-specs/changes/archive/` (đặc biệt `CR-20261204-M18-BI-REPORTING-ALIGNMENT.md`).
- **KHÔNG thay đổi trạng thái `Reviewed` / `Reviewed (Conditional)`** của `12` cụm Wave 1–4 (và không nâng `Reviewed` cho `4` cụm Wave 5 trong CR này).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** **Không** (`100%` thay đổi là additive — thêm cổng mới `C02-P07`, `C03-P06`, thêm giá trị enum/operation/trường tùy chọn tương thích ngược và sửa lỗi thiếu consumer/cột không tồn tại).
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố trực tiếp `INV-03` (loại bỏ ghi trực tiếp không qua Contract trên `M02`/`M03`), `INV-05` (`C02-P07`/`C03-P06` cấm tự đổi trạng thái/gửi tin), `INV-08`/`INV-26` (`C19-P07` bảo phủ `M04`/`M05`/`M18`), `INV-13`/`INV-14`, `INV-22` (Feature Flags & Approval Matrix `M23`), `INV-27` (khớp `3` bên scrub `M18.Report_Snapshots`), và `INV-28` (`[PENDING-BACKSYNC] = 0`).
- **Tác động Test Matrix & GAPS:** Thêm ca kiểm thử hợp đồng `C02-T15` (`C02-P07`), `C03-T09` (`C03-P06`), cập nhật các mô tả test `C01`/`C07`/`C10`/`C14`/`C15`/`C19`/`C20`/`C23`/`C24` (`100%` giữ `Not Run`); không tự đóng các GAP chính sách `Luồng C v5` đang `Fail-Closed` (chỉ dọn tồn dư `GAP-15` đã đóng từ `GM-08` trên `M23`).

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã có phê duyệt tường minh từ Chủ dự án (`DEC-20261205-WAVE5-GRILL-ME`, `GM5-07`).
- [x] Đã áp dụng đồng bộ 2 chiều lên đủ `24` tệp đích (`12` cụm Wave 1–4 + `ADR-006`) với `[PENDING-BACKSYNC] = 0`, gắn `CR-20261205-WAVE5-CLOSING-ALIGNMENT` vào `Decision_Ref` từng tệp và xác minh `0` bytes chỉnh sửa lên `00-master/` & `SL01/M16/C16`.
- [x] Đã cập nhật `02-specs/README.md`, `03-planning/GAPS.md`, `03-planning/agent/PROGRESS.md` và tái sinh `02-specs/CONTRACTS-REGISTRY.md`.
- [x] Đã chạy đạt `verify_module_spec.py --strict-wave5`, `40/40` unit tests và đủ `5` lệnh kiểm chứng toàn kho `05-tools/` (`Documentation-Only`, `application_tests: Not Run`).
- [x] Đã chuyển trạng thái CR này sang `Applied` và lưu trữ vào `02-specs/changes/archive/CR-20261205-WAVE5-CLOSING-ALIGNMENT.md`.
