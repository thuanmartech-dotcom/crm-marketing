# Đặc tả Module `M07` — Danh mục dịch vụ, Báo giá, SOW & Phê duyệt Chào bán

---

## 1. Manifest & Phạm vi

- **Module ID:** `M07`
- **Tên đầy đủ:** Danh mục dịch vụ, báo giá, SOW và phê duyệt chào bán (`Catalog, Quoting, SOW & Sales Offer Approval`)
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt đồng loạt Wave 3 tại Phiên 2 theo `DEC-20261122-WAVE3-GRILL-ME` & `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122` sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`; tham số chính sách `Luồng C v2` giữ `Fail-Closed` trong `M23.Policy_Versions = DRAFT`; `Documentation-Only` — `application_tests: Not Run`)*
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v2)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `M07-Stage1-2-20261118 (BLK-M07-01..05); CR-20261118-M07-COMMERCIAL-ALIGNMENT; CR-20261122-WAVE3-BACKSYNC-CLOSING; ADR-002..009; INV-01..28; DEC-20261118-WAVE1-2-GRILL-ME; DEC-20261122-WAVE3-GRILL-ME; OWNER-SIGNOFF-WAVE3-REVIEWED-20261122; CR-20261122-M15-CAMPAIGN-ALIGNMENT; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Approved_At:** `2026-11-22`
- **Wave / Slice:** `Wave 3` | `SL04` (`P0`, phụ thuộc `SL03`) & nối `SL05` (`M08–M10, M17`)
- **Implementation_Complexity:** `L` *(Schema-Complete `9` bảng theo `ADR-004`; phương án cắt gọn **`MVP Thin-Slice SL04 (PG-First)` = `M`** [`9 -> 7–8` bảng active theo `GM3-07`]: chạy trên `1` cụm PostgreSQL + Internal Outbox `M23-F12` từ `SL01`; gom `5` chiều rủi ro thành `1` phiếu `M23-F04`/revision & auto-fill SOW `1` chạm ở `SL04`; nạp `Safe Default Pilot` [`GM3-08`] `1` cấp `SALES_MANAGER` cho báo giá chuẩn Catalog `0%` chiết khấu; khóa `1` ngoại tệ đồng nhất / `Quote_Revision`; giữ `O02/DEP-02/O04` tại `M23.Policy_Versions = DRAFT Fail-Closed`; chưa kéo `M15` vào Wave 3 và chưa bật UI ký Portal / e-Sign CA ngoài hay AI Writer `M06`)*
- **Master Baseline SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`
- **Hồ sơ nghiên cứu & Kế hoạch liên quan:** [m07-research-20261118.md](../../03-planning/research/m07-research-20261118.md) | [M07-COMPLETION-PLAN.md](../../03-planning/modules/M07-COMPLETION-PLAN.md)
- **Public Contract sở hữu:** [`C07` — M07-QUOTE-COMMITMENT.md](../contracts/M07-QUOTE-COMMITMENT.md) (`C07 v1.0.0 — Reviewed (Conditional)`)
- **Phạm vi kiểm soát tổ chức (`ADR-004` / `M14`):** `5` cột scope cơ sở (`tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`) + `6` biến phiên GUC `SET LOCAL` qua `C14 §2.1 BindDbTransactionContext`
- **Ranh giới tài liệu:** `Documentation-Only` (`application_tests: Not Run`)

### 1.1. Quyền sở hữu & Trách nhiệm Cốt lõi (`SSoT` — `INV-03`)

`M07` là **Single Source of Truth (`SSoT`)** cho toàn bộ giai đoạn **tiền hợp đồng & định chuẩn thương mại**, gồm `7` chức năng (`M07-F01`..`M07-F07`):
1. **`Service_Catalog_Items` & `Service_Catalog_Versions` (`M07-F01`):** Chuẩn hóa gói dịch vụ theo phiên bản hiệu lực, đơn vị tính, loại dòng phí (`SERVICE | PRODUCTION | MEDIA_PASS_THROUGH`), mã thuế và mẫu SOW/exclusions chuẩn cho Sales và Delivery; khóa cứng **`Nhóm B-Agency-Catalog`** (`app.current_workspace_type IN ('AGENCY', 'SYSTEM')`, chặn `CLIENT` đọc `default_unit_cost` — `GM3-02`, `AUD-W3-H05`), cho phép tải mẫu PDF SOW qua `SEC03` nhưng **không đặt `Legal_Hold` độc lập** (`GM3-06`).
2. **`Quotes`, `Quote_Revisions`, `Quote_Lines`, `SOW_Drafts` (`M07-F02`, `M07-F03`, `M07-F07`):** Tạo và quản lý vòng đời phiên bản báo giá & dự thảo SOW hỗ trợ cả **`B2B` (`account_id NN`)** lẫn **`B2C` (`account_id IS NULL, buyer_contact_id NN` — `U05`, `GM3-02`)**, tách bạch **`4` rổ tiền độc lập (`GLOSSARY.md`)**, khóa `tax_basis` (`NET_EXCL_TAX | GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX`) & `4` giá trị `media_funding_mode` (`NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED`), tách `Estimate` nháp khỏi `Binding Offer`, áp dụng `numeric` chuẩn xác (`DB04`) và **không suy diễn `margin = 100%` khi thiếu giá vốn (`M07-AC01`)**.
3. **`Quote_Approval_Dimensions` (`M07-F04`, `M07-F07`):** Điều phối duyệt ngoại lệ qua `M23-F04` trên **`5` chiều rủi ro nội bộ** (`DIM_PRICE_DISCOUNT`, `DIM_MARGIN_COST`, `DIM_PAYMENT_TERMS`, `DIM_SCOPE_EXCLUSIONS`, `DIM_KPI_LIABILITY` — ở `SL04` gom thành **`1` phiếu `M23-F04`/revision** gắn tag chiều kích hoạt theo `GM3-07`, đồng thời hỗ trợ **`Safe Default Pilot` `1` cấp `SALES_MANAGER`** cho báo giá chuẩn Catalog `0%` giảm giá theo `GM3-08`); khi tạo `Revision N+1`, bảo toàn snapshot cũ bất biến, hủy `100%` chấp thuận của khách và đánh giá lại rủi ro.
4. **Phát hành & Bằng chứng Chấp thuận (`M07-F05`, `M07-F06`):** Gửi đúng bản Quote đã duyệt ưu tiên qua `M03` (`WF-U02` + `INV-26`) hoặc xếp hàng `C19-P02 EnqueueOutboundIntent` **ngay trong cùng giao dịch DB (`INV-06`)** kèm `dispatch_status` tách bạch khỏi `status = SENT`, sau khi qua cổng `C20 §2.1` & `M23-F07 CLEAN`; thu nhận quyết định của khách qua chứng từ scan PDF/Email `CLEAN` (hoặc `PORTAL_CLIENT` ở `SL06+`) kèm đối soát quyền ký (`B2B`: `C01-P03` [`CLIENT_APPROVER | DECISION_MAKER`]; `B2C`: `signer_contact_id == buyer_contact_id` + `C01-P02` `VERIFIED`) & bẫy quá hạn `valid_until -> Revalidate` (`M07-AC03`) vào bảng bất biến `Quote_Acceptance_Evidences`.

### 1.2. Ranh giới Không sở hữu (`Non-Goals`)

| Module lân cận | Ranh giới tách biệt tuyệt đối với `M07` |
| :--- | :--- |
| **`M02` (Sales / Deal)** | `M02` sở hữu vòng đời Lead/Deal trước `Quote` và cổng `Deal -> Won`. `M07` không tự đổi stage Deal hay ép `WON`; khi bật `FeatureFlag M07_QUOTE_GATE_ENABLED = ON`, Deal `OPEN` (cả `B2B` và `B2C U05`) chỉ `WON` khi có `M07.QuoteAccepted` (còn Deal `WON` với `FAST_TRACK_APPROVED` từ `SL03` được Grandfathering sang `M08` — `BLK-M07-04`). |
| **`M08` (Hợp đồng & Onboarding)** | `M08` ([M08-CONTRACTS-ONBOARDING.md](M08-CONTRACTS-ONBOARDING.md)) sở hữu `Contracts`, `Orders`, `Order_Lines`, hiệu lực pháp lý (`Signed` != `Active`), `Success_Plans`, `Start_Authorizations` và cổng `C08` ([M08-START-AUTHORIZATION.md](../contracts/M08-START-AUTHORIZATION.md)). `M07` bàn giao `Quote_Revision (ACCEPTED)` + `SOW_Draft` qua `C07-P02` (`CAS`) cho `STANDARD_CONTRACT` (`B2B`/`B2C`), từng child `SOW_ORDER_FORM` dưới `MSA` (`1 MSA -> N SOW`, riêng `MSA FRAMEWORK_ONLY` quote-free và `M02 FAST_TRACK_APPROVED` grandfathered bỏ qua `C07-P02`), và tiếp nhận Quote Gia hạn đi thẳng từ `M08-F06` (`Renewal PA-A`: `origin_kind = CONTRACT_RENEWAL, parent_contract_id NN, deal_id = null`, tùy chọn `deal_id` khi Upsell — `GM3-02`) hoặc Phụ lục qua `C07-P03`. |
| **`M09` / `M10` / `M17`** | `M09` ([M09-AR-RECEIPTS-RECONCILIATION.md](M09-AR-RECEIPTS-RECONCILIATION.md)), `M10` ([M10-COMMISSIONS-PAYOUTS.md](M10-COMMISSIONS-PAYOUTS.md)) và `M17` ([M17-BUDGETS-MEDIA-FUNDING.md](M17-BUDGETS-MEDIA-FUNDING.md)) sở hữu công nợ thực thu, bảng hoa hồng và sổ ngân sách/quỹ Media. `M07` chỉ khóa snapshot cơ sở (`4` rổ tiền, `4` giá trị `media_funding_mode`, `tax_basis = 'NET_EXCL_TAX'` mặc định truyền sang `C08 -> M17`), cho `M17` đọc cấu trúc dòng qua `C07-P01` (nhưng `M17` chỉ seed `Media_Funding_Authorizations` từ `M08.OrderScheduleCommitted` — `GM3-03`), và đọc tham khảo cost chuẩn từ `C14 §2.7 GetCapacityCostSnapshots`. |
| **`M15` (Brief & IMC Strategy)** | `M07` giữ `brief_ref` & `brief_snapshot_summary` dạng **Optional Typed Ref (`nullable`)**, khi gắn từ `DISCOVERY_PRE_SALES` Brief thì xác thực mã băm qua `C15-P01` ([M15-CAMPAIGN-LAUNCH-EVENTS.md](../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md) — `BLK-M07-05`, `BLK-M15-02`). |
| **`M16` (Project Delivery)** | `M16` giữ quy trình `Projects`, `Deliverables`, `Tasks` và phân biệt `DEFECT` vs `QUOTA_EXCEEDED` (`CEO-U20`, `INT06`). Khi có `M16.ProjectChangeRequestRaised` phát sinh tiền/phạm vi, `M07` tiếp nhận qua `C07-P03` gắn `project_cr_id` mà **không chạm khóa `SL01` & `M16 Simple Mode` (Bước `20b`)**. |

### 1.3. Phụ thuộc & Hợp đồng Liên module

- **Hợp đồng `M07` cung cấp:** [`C07` — `M07-QUOTE-COMMITMENT.md`](../contracts/M07-QUOTE-COMMITMENT.md) (`C07-P01`..`C07-P06` + `6` Domain Events); đối tác cùng Wave 3 (`Reviewed (Conditional)`): [`C08`](../contracts/M08-START-AUTHORIZATION.md) (kèm `M07` lắng nghe `M08.ContractLinkedToDeal`), [`C09`](../contracts/M09-ALLOCATION-REFUND-EVENTS.md), [`C10`](../contracts/M10-COMMISSION-PAYOUT-ROUTE.md), [`C17`](../contracts/M17-MEDIA-FUNDING-EVENTS.md) (`M17` gọi `C07-P01`); đối tác tiêu thụ Wave 4–5 đồng bộ 2 chiều (`Consumers`): [`C15`](../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md) (`M15` — 2-Way Synced Wave 4), **`M04` (`Draft — Surface Frozen` — [C04](../contracts/M04-JOURNEY-ARBITRATION-EVENTS.md) 2-Way Synced Wave 5 qua `CR-20261123-M04-JOURNEY-ALIGNMENT`: lắng nghe `M07.QuoteSentToCustomer` kích hoạt nhắc báo giá chưa phản hồi sau `2` ngày làm việc `Master L615`, `M07.QuoteAccepted` thoát ngay nhắc báo giá & `M07.QuoteExpiredOrRejected` dừng nhắc báo giá cũ)**, **`M05` (`Draft — Surface Frozen` — [C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md) 2-Way Synced Wave 5 qua `CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT`: đối chiếu `benefit_grant_token` qua cổng duyệt `QUOTE_DISCOUNT_EXCEPTION` và đồng bộ `M07.QuoteAccepted/Superseded/ExpiredOrRejected/LostOrVoided`)**, **`M06` (`Draft_Complete` — [C06](../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md) 2-Way Synced Wave 5 qua `CR-20261204-M06-AI-COPILOT-ALIGNMENT`: chỉ đọc `C07-P01` khóa cứng `MASKED_BY_BOPLA` cấm đọc `cost/margin` & tiêu thụ `M07.QuoteRevisionApproved`, `M07.QuoteSuperseded`)**, và **`M18` (`Draft_Complete` — [C18](../contracts/M18-METRIC-FACTS-EXPORT.md) 2-Way Synced Wave 5 qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`: đọc `C07-P01` & tiêu thụ `M07.QuoteAccepted`, `M07.QuoteExpiredOrRejected` phân tách `4` rổ tiền `INV-20`)**.
- **Hợp đồng Wave 1–2 `M07` tiêu thụ (`Reviewed`):**
  - [`C01`](../contracts/M01-IDENTITY-PROFILE-EVENTS.md): `C01-P03` (`CheckContactAccountRole` với `CLIENT_APPROVER | DECISION_MAKER` cho B2B), `C01-P02` (`LookupAuthorizedProfileBatch` xác minh `buyer_contact_id` cho B2C `U05` & hồ sơ), nhận `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged`.
  - [`C02`](../contracts/M02-DEAL-WON-HANDOFF.md): `C02-P04` (`QueryAuthorizedPipelineContext`), nhận `M02.LeadConvertedToDeal`, `M02.DealStageOrHoldChanged`, `M02.DealLostOrReopened`, `M02.DealWonHandedOff`.
  - [`C03`](../contracts/M03-INBOX-TRIAGE-HANDOFF.md): `C03-P02` (`LinkOrUnlinkBusinessSubject`), `C03-P03` (`SendScopedMessageFromDomain`), `C03-P05` (`QueryAuthorizedConversationContext`), nhận `M03.MessageDeliveryOrReadRecorded`, `M03.MessageReceived`.
  - [`C14`](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md): `C14 §2.1` (`BindDbTransactionContext` gắn đủ `6` GUC `SET LOCAL`), `C14 §2.2` (`EvaluateAccessDecision`), `C14 §2.7` (`GetCapacityCostSnapshots`), `C14 §2.6` Offboarding 2 pha (`C07-P06`), nhận `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned`, `M14.PermissionVersionBumped`.
  - [`C16`](../contracts/M16-TASK-CORE-COMMANDS.md): lắng nghe `M16.ProjectChangeRequestRaised` (`BLK-M07-04`).
  - [`C19`](../contracts/M19-DURABLE-INGEST-OUTBOX.md): fallback `C19-P02` (`EnqueueOutboundIntent` ghi trong cùng giao dịch DB theo `INV-06`) khi gửi Offer ngoài thread `M03` + `M19.OutboundDispatchResulted`.
  - [`C20`](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md): `C20 §2.1` (`EvaluateOutboundCompliance`), `C20 §2.3` (`VerifyPostRestoreComplianceGate`), `C20 §2.4` (`EvaluateAssetDownloadPrivacyGate` — `SEC03`), `M20.SubjectErasureExecuted` (`INV-27`), `M20.LegalHoldChanged`.
  - [`C23`](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md): `C23-P01` (`PublishInternalOutboxEvent` Lane 2), `C23-P02/03` (`EvaluateApprovalMatrix`/`RecordApprovalDecision`), `C23-P05` (`RegisterAssetAndDownloadGateway`), `C23-P06` (`LookupPolicyVersion`), `M23-F11` (`Templates`), `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated`, `M23.FeatureFlagUpdated`.
  - [`C24`](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md): `C24-P02` (Thông báo nội bộ), `M24-F06` (Index & Read Model; **cấm `M24-F03` bulk approve tài chính** theo `INV-25`).

---

## 2. Requirement trace

Bảng truy vết đầy đủ **`14/14` ID sở hữu trực tiếp (`owner == M07`)**, **`22/22` ID `missing_owner` liên quan** (phân rạch `Nhóm 1` Owner / `Nhóm 2` Consumer / `Nhóm 3` Downstream), cùng **`CONTRACT-L0266`**, **`ENTITY-L2767`** và **`INV-22..28`**. Mọi ID đều ánh xạ về ca kiểm thử tại `## 6.2` (`Evidence = Not Run`).

| ID nguồn | Source anchor/line | Ý nghĩa | Owner/consumer | Hành vi / Contract | Priority | Applicability | Test | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BR03` | `Master L115` | Chống bán sai phạm vi: khóa phiên bản, quota sửa, đầu ra, nghiệm thu và exclusions trong Báo giá/SOW | `Primary Owner (M07)` | `M07-F02`, `M07-F07`, `SOW_Drafts` bất biến theo revision (`BLK-M07-03`) | `P0` | `Applicable` | `M07-T04`, `M07-T15A` | `Not Run` |
| `FR14` | `Master L22, 379, 750-788, 2139, 3630, 3649, 4287, 4552, 4594, 4596` | Toàn bộ yêu cầu chức năng Danh mục dịch vụ, Báo giá, Cost/Margin, Approval, Offer và Revision | `Primary Owner (M07)` | `M07-F01`..`M07-F07`, `C07` | `P0` | `Applicable` | `M07-T01..M07-T07`, `M07-T08A`, `M07-T08B`, `M07-T09..M07-T11`, `M07-T12A`, `M07-T12B`, `M07-T13..M07-T14`, `M07-T15A`, `M07-T15B`, `M07-T16..M07-T24` | `Not Run` |
| `UC05` | `Master L22, 379, 788, 2135-2147, 2360, 3550, 4101, 4287, 4552` | Use-case lập báo giá, dự thảo SOW, định tuyến phê duyệt ngoại lệ và gửi/chốt khách hàng | `Primary Owner (M07)` | `UF-M07-01..04`, `M07-F02..F07` | `P0` | `Applicable` | `M07-T03..M07-T07`, `M07-T08A`, `M07-T08B`, `M07-T09..M07-T11`, `M07-T12A`, `M07-T12B`, `M07-T13..M07-T14`, `M07-T15A`, `M07-T15B`, `M07-T16..M07-T18` | `Not Run` |
| `M07-F01` | `Master L772` | Quản lý Danh mục dịch vụ (`Catalog`, `Nhóm B-Agency-Catalog`) theo phiên bản hiệu lực, nhóm dòng và thuế | `Primary Owner (M07)` | `M07-F01` (`Service_Catalog_Versions`) | `P0` | `Applicable` | `M07-T01`, `M07-T02` | `Not Run` |
| `M07-F02` | `Master L773` | Lập Báo giá & Dự thảo SOW (`B2B`/`B2C U05`, `Renewal PA-A`), tách 3 `line_category`, 4 rổ tiền, 4 `media_funding_mode`, 1 ngoại tệ/revision ở SL04 | `Primary Owner (M07)` | `M07-F02`, `C07-P03` | `P0` | `Applicable` | `M07-T03`, `M07-T04`, `M07-T05` | `Not Run` |
| `M07-F03` | `Master L774` | Tính giá, chiết khấu, giá vốn (`C14 §2.7`/manual) & `tax_basis`; thiếu cost = `Unknown`, mẫu số 0 = `N/A` | `Primary Owner (M07)` | `M07-F03`, `C07-P01` (`BOPLA`) | `P0` | `Applicable` | `M07-T06`, `M07-T07`, `M07-T19` | `Not Run` |
| `M07-F04` | `Master L775` | Trình duyệt qua `M23-F04` (gom `1` phiếu ở `SL04` `GM3-07`, `Safe Default Pilot` `GM3-08`; policy `DRAFT` Fail-Closed hoặc cost `Unknown` chặn auto-approve) | `Primary Owner (M07)` | `M07-F04` (`Quote_Approval_Dimensions`) | `P0` | `Applicable` | `M07-T08A`, `M07-T08B`, `M07-T09` | `Not Run` |
| `M07-F05` | `Master L776` | Gửi Quote đã duyệt qua `M03` (`WF-U02`) hoặc `C19-P02` trong DB tx (`INV-06`) kèm `dispatch_status`; kiểm expiry & `C20 §2.1` | `Primary Owner (M07)` | `M07-F05` (`C03-P03` / `C19-P02`) | `P0` | `Applicable` | `M07-T10`, `M07-T11` | `Not Run` |
| `M07-F06` | `Master L777` | Ghi nhận chấp thuận/từ chối của khách (scan `CLEAN` / `PORTAL_CLIENT` + `C01-P03` `B2B` / `C01-P02` `B2C` + `valid_until`); `CAS` cho `M08` | `Primary Owner (M07)` | `M07-F06`, `C07-P04`, `C07-P02` | `P0` | `Applicable` | `M07-T12A`, `M07-T12B`, `M07-T13`, `M07-T14` | `Not Run` |
| `M07-F07` | `Master L778` | Tạo `Revision N+1` giữ snapshot cũ bất biến, hủy 100% chấp thuận khách và xét lại các chiều rủi ro tác động | `Primary Owner (M07)` | `M07-F07`, `C07-P05` | `P0` | `Applicable` | `M07-T15A`, `M07-T15B`, `M07-T16` | `Not Run` |
| `M07-AC01` | `Master L786` | Thiếu cost tuyệt đối không mặc định 0 hay suy diễn margin 100%; ghi `Unknown` và chặn auto-approve | `Primary Owner (M07)` | `M07-F03`, `M07-F04` | `P0` | `Applicable` | `M07-T06`, `M07-T09` | `Not Run` |
| `M07-AC02` | `Master L786` | Đổi lịch thu (`payment_terms`) hoặc số vòng sửa xét lại approval đúng chiều bị ảnh hưởng, bản cũ bất biến | `Primary Owner (M07)` | `M07-F07`, `C07-P05` | `P0` | `Applicable` | `M07-T15A`, `M07-T16` | `Not Run` |
| `M07-AC03` | `Master L786` | Quá hạn `valid_until` không được accept hay chuyển Contract ở `M08`; bắt buộc `Revalidate` | `Primary Owner (M07)` | `M07-F06`, `C07-P04`, `C07-P02`, `C07-P05` | `P0` | `Applicable` | `M07-T13`, `M07-T14` | `Not Run` |
| `M07-AC04` | `Master L786` | Gửi/chốt trùng idempotency hoặc 2 Contract tranh chỗ cùng `1` Quote chỉ tạo 1 quyết định hợp lệ (`CAS`) | `Primary Owner (M07)` | `M07-F05`, `M07-F06`, `C07-P02` | `P0` | `Applicable` | `M07-T12A`, `M07-T12B` | `Not Run` |
| `CEO-U02` | `Master L788, 3689` | `[Nhóm 1 Owner]` Quote đã `Approved`, sửa SOW hoặc lịch trả -> làm mất hiệu lực approval chiều liên quan, bản cũ không bị viết đè | `Owner (M07)` | `M07-F07`, `C07-P05` | `P0` | `Applicable` | `M07-T15A`, `M07-T16` | `Not Run` |
| `CMO-U11` | `Master L1128, 3717, 3731` | `[Nhóm 1 Owner]` Offer/creative v1 đã duyệt, sửa v2 không tái dùng approval v1; đúng thẩm quyền duyệt | `Owner (M07)` | `M07-F07`, `M07-F04` | `P1` | `Applicable` | `M07-T15A`, `M07-T08A` | `Not Run` |
| `CR06` | `Master L3670, 4594, 4604` | `[Nhóm 1 Owner]` Chuỗi phụ thuộc SOW/approval/handoff bảo toàn cam kết & margin (`Sales + AM + CMO`) | `Owner (M07) / Consumer (M08/M15)` | `M07-F02`, `M07-F04`, `C07-P01`, `C07-P02` | `P0` | `Applicable` | `M07-T04`, `M07-T12A` | `Not Run` |
| `CR14` | `Master L4602, 4604` | `[Nhóm 1 Owner]` Sai gợi ý AI không tự biến thành cam kết chi tiền/giá nếu thiếu approval token | `Owner (M07)` | `M07-F02`, `M07-F04` (human-in-the-loop) | `P0` | `Applicable` | `M07-T09`, `M07-T20` | `Not Run` |
| `DB04` | `Master L4684` | `[Nhóm 1 Owner]` Số tiền hữu hạn (`numeric`), allowlist/quantum ngoại tệ đồng nhất trước khi cast | `Owner (M07)` | `M07-F02`, `M07-F03` (`1` ngoại tệ/Revision) | `P0` | `Applicable` | `M07-T05` | `Not Run` |
| `INT08` | `Master L788, 3630, 4580` | `[Nhóm 1 Owner]` Quote không giảm giá nhưng đổi `credit_term`/`payment_terms`: xét duyệt đúng chiều rủi ro, bản cũ giữ nguyên | `Owner (M07)` | `M07-F07` (`DIM_PAYMENT_TERMS`) | `P0` | `Applicable` | `M07-T15A`, `M07-T16` | `Not Run` |
| `INT27` | `Master L3538, 3649, 4580` | `[Nhóm 1 Owner]` Ngăn AI/auto-fill điền field giá/điều khoản chưa được người xác minh vào Quote chính thức | `Owner (M07)` | `M07-F02`, `M07-F04` (`Quick Estimate` != `Submit`) | `P0` | `Applicable` | `M07-T20` | `Not Run` |
| `WF03` | `Master L788, 828, 948, 1168, 1554, 4678` | `[Nhóm 1 Owner]` Guard chuyển trạng thái Quote Revision theo `3.13.5`, cấm đổi trạng thái tự do (`PATCH status`) | `Owner (M07)` | `§3.0B`, `M07-F04..F07` | `P0` | `Applicable` | `M07-T08B`, `M07-T15B` | `Not Run` |
| `WF-U02` | `Master L574, 3811, 4677` | `[Nhóm 2 Consumer]` Gửi báo giá trong thread `M03` gắn đúng `quote_revision_id` để tách response target vs khiếu nại | `Consumer (M07 -> M03)` | `M07-F05` (`C03-P03`), `M07.QuoteSentToCustomer` | `P0` | `Applicable` | `M07-T10` | `Not Run` |
| `INT28` | `Master L3538, 3650, 4296, 4580` | `[Nhóm 2 Consumer]` File đính kèm của khách (bằng chứng scan/brief) không bao giờ tự mở quyền hay kích đổi số tài khoản/approval | `Consumer (M07 -> M20/M23)` | `M07-F06` (`M23-F07 CLEAN`, `C20 §2.4`) | `P0` | `Applicable` | `M07-T14`, `M07-T20` | `Not Run` |
| `CX-U11` | `Master L3762` | `[Nhóm 2 Consumer]` Yêu cầu ngoài SOW đi qua CR ghi chi phí/lịch/phê duyệt riêng, không sửa âm thầm hợp đồng gốc | `Consumer (M16 -> M07)` | `C07-P03` (`project_cr_id`) | `P0` | `Applicable` | `M07-T17` | `Not Run` |
| `U13` | `Master L3556, 3619, 4287, 4289` | `[Nhóm 2 Consumer]` `UC08` Khách thêm đầu việc tạo Quote/CR riêng, không sửa đè SOW cũ | `Consumer (M16 -> M07)` | `C07-P03` (`M16.ProjectChangeRequestRaised`) | `P0` | `Applicable` | `M07-T17` | `Not Run` |
| `CX-U21` | `Master L3772` | `[Nhóm 2 Consumer]` Bàn giao nhân sự nghỉ việc bao gồm Quote mở và pending approval | `Consumer (M14 -> M07)` | `C07-P06` (`M14-F06` 2 pha) | `P1` | `Applicable` | `M07-T22` | `Not Run` |
| `RV18` | `Master L1204, 3800` | `[Nhóm 2 Consumer]` Chi phí production đổi sau Quote -> bảo toàn snapshot `Quote_Lines` version gốc để `M10/M17` đối chiếu | `Consumer (M07 -> M10/M17)` | `M07-F03`, `Quote_Revisions` immutable | `P1` | `Applicable` | `M07-T06`, `M07-T15A` | `Not Run` |
| `CEO-U04` | `Master L3691` | `[Nhóm 3 Downstream]` Hợp đồng khung 2 SOW và replay handoff | `Downstream Owner (M08/M16)` | `M07` chỉ bàn giao 1 Quote/SOW qua `C07-P02`; logic Multi-SOW thuộc `M08`/`M16` | `P0` | `N/A — Downstream Owner (M08/M16)` | `M07-T12A` (upstream SOW lock) | `Not Run` |
| `INT09` | `Master L3631, 4580` | `[Nhóm 3 Downstream]` Replay handoff 1 SOW trong MSA | `Downstream Owner (M08/M16)` | Đã khóa ở `M16` (`C16`) & tiếp nối tại `M08` | `P0` | `N/A — Downstream Owner (M08/M16)` | `M07-T12B` | `Not Run` |
| `CEO-U20` | `Master L3707` | `[Nhóm 3 Downstream]` Hết quota sửa nhưng deliverable lỗi so với SOW | `Downstream Owner (M16)` | `M07` khóa `revision_quota` & `acceptance_criteria` trong `SOW_Drafts`; vận hành Defect/CR thuộc `M16` | `P0` | `N/A — Downstream Owner (M16)` | `M07-T04` (snapshot quota SOW) | `Not Run` |
| `CX-U10` | `Master L3761` | `[Nhóm 3 Downstream]` Phân loại `DEFECT` vs `CHANGE` khi hết quota sửa | `Downstream Owner (M16)` | `M07` tiếp nhận CR hợp lệ từ `M16` qua `C07-P03` | `P0` | `N/A — Downstream Owner (M16)` | `M07-T17` | `Not Run` |
| `INT06` | `Master L3628, 4580` | `[Nhóm 3 Downstream]` Nhận defect thay vì ép mua vòng sửa | `Downstream Owner (M16)` | `M07` không tạo Quote cho `DEFECT`, chỉ nhận `PROJECT_CHANGE_REQUEST` | `P0` | `N/A — Downstream Owner (M16)` | `M07-T17` | `Not Run` |
| `CX-U16` | `Master L3767` | `[Nhóm 3 Downstream]` Hoàn tiền vượt hạn mức AM | `Downstream Owner (M09)` | Ngoài phạm vi tiền hợp đồng của `M07` (thuộc `M09`) | `P1` | `N/A — Downstream Owner (M09)` | `N/A (M09)` | `Not Run` |
| `RV07` | `Master L868, 3789` | `[Nhóm 3 Downstream]` Phí ngân hàng và thanh toán thiếu tại `M09` | `Downstream Owner (M09/M10)` | Ngoài phạm vi `M07` | `P1` | `N/A — Downstream Owner (M09)` | `N/A (M09)` | `Not Run` |
| `U19` | `Master L1128..4679` | `[Nhóm 3 Downstream]` Đổi creative sau approval tại `M15/M16` | `Downstream Owner (M15/M16)` | `M07` chỉ quản revision Offer/SOW (`CMO-U11`), creative launch thuộc `M15` | `P1` | `N/A — Downstream Owner (M15/M16)` | `M07-T15A` (quote version gate) | `Not Run` |
| `CONTRACT-L0266` | `Master L266` | `POST /v1/quotes/{id}/approve`: kiểm quyền, giá, margin, `row_version`; `200` khóa snapshot, `403` tự duyệt ngoài hạn mức | `Primary Owner (M07 + M23)` | `M07-F04`, `INV-22` (`Maker != Checker` TEAM) | `P0` | `Applicable` | `M07-T08A`, `M07-T08B` | `Not Run` |
| `ENTITY-L2767` | `Master L2767` | Thực thể gốc `Quotes`, `Quote_Lines`, vòng đời Revision `3.13.5` | `Primary Owner (M07)` | `§4.2` (`Quotes`, `Quote_Revisions`, `Quote_Lines`) | `P0` | `Applicable` | `M07-T03`, `M07-T04`, `M07-T15A` | `Not Run` |
| `INV-22..28` | `INVARIANTS.md` | Bộ bất biến Wave 1: `Maker != Checker`, `One SSoT`, `BOPLA`, `M24-F03` cấm bulk tài chính, `INV-26` Send Fence, `INV-27` Erase Hash, `INV-28` Dual Test | `Cross-Cutting (M07 tuân thủ)` | Toàn bộ `M07-F01..07`, `§4.2`, `§4.5`, `§6.2` | `P0` | `Applicable` | `M07-T08B`, `M07-T10`, `M07-T19`, `M07-T21` | `Not Run` |

---

## 3. Hành vi (`Behaviors`)

### 3.0A. Bức tranh Tổng thể & User Flow Hai Tầng

#### 3.0A.1. Kiến trúc Giao tiếp & Tương tác Liên Module

`M07` đứng tại nút thắt **Thương mại & Định chuẩn Phạm vi** giữa **Sales (`M02`)** và **Ký kết/Thực thi (`M08`, `M09`, `M10`, `M16`, `M17`)**: mọi nhu cầu chuyển hóa từ `Deal` (`M02` — cả `B2B` lẫn `B2C U05`), Gia hạn hợp đồng (`M08-F06 Renewal PA-A`), hoặc Phát sinh dự án (`M16`) đi vào `M07` để cấu trúc `Catalog + 4 Rổ tiền + 4 Media Funding Mode + SOW`, qua cổng duyệt rủi ro `M23-F04` (`1` phiếu gộp ở `SL04` + `Safe Default Pilot` cho báo giá chuẩn Catalog), phát hành qua kênh hợp chuẩn (`M03`/`C19` trong cùng DB Tx `INV-06` + `C20 §2.1`), khóa bằng chứng chấp thuận khách (`C01-P03`/`C01-P02` + `M23-F07 CLEAN`) trước khi nhả sang `M08` giữ chỗ bằng `C07-P02`.

```mermaid
flowchart LR
    U1["M02 Deal B2B/B2C (C02)"] -->|"C02-P04 & M07_QUOTE_GATE"| F02["M07-F02 Quote & SOW Draft"]
    U2["M08 Renewal PA-A / M16 CR"] -->|"C07-P03 & M16.ProjectChangeRequestRaised"| F02
    CAT["M07-F01 Agency-Only Catalog"] -->|"1-Click Auto-fill SOW & Snapshot"| F02
    F02 --> F03["M07-F03 Pricing, tax_basis & 4 Economic Buckets"]
    C14C["C14 Sec 2.7 Cost Snapshot"] -->|"Role Cost or Unknown"| F03
    F03 --> F04["M07-F04 Risk Eval & M23-F04 (Safe Default Pilot)"]
    F04 -->|"Approved Snapshot"| F05["M07-F05 Offer Send (M03 / C19 DB-Tx + C20)"]
    F05 -->|"SENT + dispatch_status"| F06["M07-F06 Client Decision (Scan CLEAN / Portal)"]
    C01["C01-P03 (B2B) / C01-P02 (B2C)"] --> F06
    F06 -->|"M07.QuoteAccepted / C07-P02 CAS"| M08["M08 Contracts & Start Auth (C08)"]
    F06 -->|"Client Request Change"| F07["M07-F07 Supersede & Rev N+1"]
    F07 --> F04
```

#### 3.0A.2. User Flow Tổng quan End-to-End (`UF-M07-01`) & Bảng Truy vết Hai Tầng

Luồng `UF-M07-01` dưới đây mô tả hành trình end-to-end từ khâu Sales lập nháp (`B2B` hoặc `B2C U05`, hỗ trợ Auto-fill SOW `1` chạm từ Catalog) đến khi duyệt qua `Safe Default Pilot` / đa cấp, gửi an toàn (`INV-06` + `INV-26`), ghi nhận Khách chấp thuận và mở cổng bàn giao sang `M08`; các nhánh chi tiết phức tạp được tách xuống Tầng 2 (`UF-M07-02`, `UF-M07-03`, `UF-M07-04`).

```mermaid
flowchart TD
    subgraph SG_SALES["AGENCY_SALES / Account Manager"]
        N1["1. Khoi tao Quote (B2B/B2C Deal, Renewal PA-A, CR)"] --> N2["2. Quick Estimate hoac 1-Click Auto-fill tu Catalog"]
        N2 --> N3["3. Hoan thien 4 Ro tien, 4 Media Mode, SOW & Signer M01"]
        N3 --> N4{"Dat du 5 dieu kien Safe Default Pilot?"}
    end
    subgraph SG_APPR["APPROVERS (Sales Manager vs Finance/CEO)"]
        N4A["4A. Fast-Path 1 cap Sales Manager (Maker != Checker)"] --> N6{"Duoc phe duyet?"}
        N5["4B. Duyet da cap Finance + CEO qua M23-F04"] --> N6
        N6 -->|"Tra lai sua"| N2
    end
    subgraph SG_SYS["SYSTEM M07 & OUTBOX"]
        N4 -->|"Co (0% discount, Catalog ACTIVE, Cost VERIFIED)"| N4A
        N4 -->|"Khong (Ngoai le / Cost Unknown / Postpaid Media)"| N5
        N6 -->|"Approved"| N7["5. Khoa Snapshot APPROVED & Sinh PDF SOW"]
        N7 --> N8["6. Kiem C20 & Ghi M03/C19-P02 trong cung DB Tx (INV-06)"]
        N8 --> N9["7. Trang thai SENT + Theo doi dispatch_status"]
    end
    subgraph SG_CLIENT["CLIENT ACCEPTANCE (Scan CLEAN SL04 / Portal SL06+)"]
        N9 -->|"Nop Scan/Email CLEAN hoac Portal"| N10{"Con han valid_until & Quyen C01 (B2B P03 / B2C P02)?"}
        N10 -->|"Khong hop le / Qua han"| N11["8A. Chan 422 REVALIDATE -> Chay Revalidate / Rev N+1"]
        N10 -->|"Hop le"| N12["8B. Ghi Quote_Acceptance_Evidences (ACCEPTED)"]
        N12 --> N13["9. Phat M07.QuoteAccepted -> San sang C07-P02 M08"]
    end
```

| Flow / Bước | Vai trò & Bề mặt | Dữ liệu / Ràng buộc hiển thị & Ẩn | Nhánh ngoại lệ / Phục hồi | Ca nghiệm thu (`## 6.2`) |
| :--- | :--- | :--- | :--- | :--- |
| `UF-M07-01` (Bước 0–3: Catalog & Soạn Quote/SOW `B2B/B2C`) | `FINANCE_ACCOUNTING` (Catalog), `AGENCY_SALES`, `DELIVERY_PM` trên Catalog, Quote & SOW Editor | Catalog thuộc **`Nhóm B-Agency-Catalog`** (`AGENCY \| SYSTEM` only, chặn `CLIENT`); `Progressive Disclosure`: Estimate `<= 5` field, Binding Quote hỗ trợ **Auto-fill SOW `1` chạm** từ Catalog, cả `B2B` (`account_id NN`) lẫn `B2C U05` (`account_id NULL, buyer_contact_id NN`), `4` `media_funding_mode`, `tax_basis`, `Renewal PA-A` (`deal_id = null`) & `C07-P06` Offboarding 2 pha. | Thiếu `line_category` hoặc sai CHECK `B2B/B2C` (`400`); AI gợi ý `AI_UNVERIFIED` bị chặn (`INT27`); xung đột `row_version` trả `409 REVISION_STALE` bảo toàn Draft local (`UF-M07-03`). | `M07-T01`, `M07-T02`, `M07-T03`, `M07-T04`, `M07-T05`, `M07-T17`, `M07-T19`, `M07-T20`, `M07-T22`, `M07-T23` |
| `UF-M07-01` (Bước 4–5: Duyệt `M23-F04` & `Safe Default Pilot`) | `SALES_MANAGER`, `FINANCE_ACCOUNTING`, `CEO_OWNER` trên Approval Inbox (`M23-F04`) | Ở `SL04` gom thành **`1` phiếu `M23-F04`/revision** gắn tag chiều kích hoạt (`GM3-07`). Báo giá chuẩn Catalog thỏa đủ `5` điều kiện đi **Fast-Path `1` cấp `SALES_MANAGER`** (`Safe Default Pilot` `GM3-08`, `Maker != Checker` tại `TEAM`); mọi ngoại lệ hoặc `cost = Unknown` bắt buộc trình đa cấp `Finance + CEO` (`Fail-Closed`). | Trả sửa quay về `DRAFT` với lý do bắt buộc; tuyệt đối không dùng `M24-F03` bulk approve (`INV-25`); quá hạn/lệch version trả `409`. | `M07-T06`, `M07-T08A`, `M07-T08B`, `M07-T09`, `M07-T18` |
| `UF-M07-01` (Bước 6–9: Gửi `INV-06`, Quyết định Khách & Bàn giao `M08`) | `AGENCY_SALES` + Khách hàng (nộp Scan/Email `CLEAN` ở `SL04`; `PORTAL_CLIENT` ở `SL06+`) | Che 100% `cost`, `margin`, ghi chú duyệt nội bộ (`BOPLA`). Xếp hàng `C19-P02` trong cùng DB Tx (`INV-06`) kèm `dispatch_status`; kiểm `C20 §2.1`/`§2.4`, `M23-F07 CLEAN`, quyền ký `C01-P03` (`B2B`: `CLIENT_APPROVER \| DECISION_MAKER`) hoặc `C01-P02` (`B2C`), `valid_until` (`M07-AC03`), và `INV-27` erasure trên `Lane 3`. | Quá hạn `valid_until` -> `422 REVALIDATE_REQUIRED`; khách đổi phạm vi/lịch thu -> `M07-F07` sinh `Rev N+1`, hủy 100% chấp thuận cũ (`UF-M07-03`, `UF-M07-04`). | `M07-T10`, `M07-T12A`, `M07-T13`, `M07-T14`, `M07-T15A`, `M07-T21` |
| `UF-M07-02` (Tầng 2 — `3.3`) | `AGENCY_SALES` vs `FINANCE_ACCOUNTING` trên Server DTO & Pricing Engine | Che `cost_unit_snapshot`, `agency_gross_margin_amount`, `agency_margin_pct` qua BOPLA Server DTO; tách rạch `SERVICE / PRODUCTION / MEDIA_PASS_THROUGH`; `tax_basis = NET_EXCL_TAX`; mẫu số `= 0` -> `N/A`. | Thiếu cost (`Unknown`) hoặc vi phạm `Safe Default Pilot` -> chặn Fast-Path/`Auto-Approve`, nâng duyệt đa cấp `Finance + CEO` (`GAP-M07-01`). | `M07-T05`, `M07-T06`, `M07-T07`, `M07-T09`, `M07-T19` |
| `UF-M07-03` (Tầng 2 — `3.7`) | `AGENCY_SALES`, Approvers đa phòng ban trên Revision & Approval Graph | So sánh rủi ro 5 chiều (`DIM_*`, gom `1` phiếu `M23-F04` ở `SL04`, mở diff carry-forward ở `SL06+`); giữ `Rev N` bất biến (`Content-Immutable`), tách `Rev N+1`. | Xung đột `row_version` trả `409 REVISION_STALE` nhưng bảo toàn diff/bản nháp trên UI; tạo `Rev N+1` hủy 100% chấp thuận khách bản cũ. | `M07-T08B`, `M07-T15A`, `M07-T15B`, `M07-T16` |
| `UF-M07-04` (Tầng 2 — `3.6`) | `AGENCY_SALES`, `PORTAL_CLIENT` (`SL06+`), `M03`/`C19`, `M08` Reserve (`C07-P02`) | Chống `NULL` trong Template PDF (`M23-F11`); ghi `C19-P02` trong DB Tx (`INV-06`) + khóa dispatch `lease_token` (`INV-26`); kiểm `C01-P03` (`B2B`) / `C01-P02` (`B2C`) + `M07-AC03`. | Quá hạn `valid_until` / tệp chưa `CLEAN` / sai quyền `C01` -> chặn và ép `Revalidate`; hai `M08` tranh chỗ `1` Quote -> `409 QUOTE_ALREADY_RESERVED`. | `M07-T10`, `M07-T11`, `M07-T12A`, `M07-T12B`, `M07-T13`, `M07-T14`, `M07-T24` |

---

### 3.0B. Máy Trạng thái Hợp nhất (`Quote_Revisions` & `Service_Catalog_Versions`)

Tuân thủ **`WF03` (`Master 3.13.5`)**: không cho phép cập nhật tự do cột `status` (`PATCH /quotes/{id} {status}`); mọi chuyển trạng thái bắt buộc đi qua Command chuyên biệt có kiểm tra guard & `expected_row_version`.

```mermaid
stateDiagram-v2
    [*] --> Draft: "Create Quote (B2B/B2C/Renewal PA-A/CR) / New Revision N+1"
    Draft --> PendingApproval: "SubmitForApproval (Safe Default Pilot 1-Step or Multi-Step)"
    Draft --> Approved: "AutoApprove (Only if Luong C Policy ACTIVE & Cost VERIFIED)"
    Draft --> Cancelled: "CancelDraft / DealLost"
    PendingApproval --> Draft: "ReturnForEdit / RejectInternal"
    PendingApproval --> Approved: "AllRequiredApprovalsGranted"
    PendingApproval --> Cancelled: "CancelPending / DealLost"
    Approved --> Sent: "SendOffer (M03/C19 in DB-Tx INV-06 + C20/Asset CLEAN)"
    Approved --> Superseded: "CreateNewRevision (N+1)"
    Approved --> Cancelled: "VoidUnacceptedOnDealLost"
    Sent --> Accepted: "RecordCustomerDecision (Within valid_until & C01 B2B/B2C)"
    Sent --> Rejected: "RecordCustomerDecision (Rejected)"
    Sent --> Expired: "ValidUntilElapsed (Timer / Check)"
    Sent --> Superseded: "CreateNewRevision (N+1) - Invalidates Client Acceptance"
    Sent --> Cancelled: "VoidUnacceptedOnDealLost"
    Rejected --> Superseded: "CreateNewRevision (N+1)"
    Expired --> PendingApproval: "RevalidateQuote (Risk Changed / Policy DRAFT)"
    Expired --> Approved: "RevalidateUnchanged (Only if Policy ACTIVE)"
    Expired --> Superseded: "CreateNewRevision (N+1)"
    Accepted --> Superseded: "CreateNewRevision (N+1) - Requires reserved_contract_id NULL"
    Accepted --> Accepted: "C07-P02 CAS Lock (sets reserved_contract_id NN)"
```

| Chuyển trạng thái | Command kích hoạt | Điều kiện chặn (`Guard`) | Tác động phụ bắt buộc |
| :--- | :--- | :--- | :--- |
| `Draft -> PendingApproval` | `SubmitQuoteRevisionForApproval` | `currency_code` đồng nhất (`1` loại ở `SL04`); đúng CHECK `B2B` (`account_id NN`) hoặc `B2C` (`account_id NULL, buyer_contact_id NN`); `>= 1` line hợp lệ; `SOW_Draft` đủ 5 phần bắt buộc (`BR03`); `signer_contact_id` hợp lệ (`M01`); biến mẫu PDF không `NULL`/tên không phải `"Provisional #..."`. | Khóa chỉnh sửa trực tiếp `Quote_Revisions`, `Quote_Lines`, `SOW_Drafts`; tạo `Quote_Approval_Dimensions` & gửi `M23-F04` (`1` phiếu gộp ở `SL04`; Fast-Path `SALES_MANAGER` nếu đạt `Safe Default Pilot` `GM3-08`). |
| `Draft -> Approved` *(Auto)* | `SubmitQuoteRevisionForApproval` | **Chỉ mở** khi `M23.Policy_Versions` cho `O02/DEP-02` = `ACTIVE` (có cho phép `0`-touch auto-approve), `cost_basis_status == VERIFIED`, `discount == 0` & biên lợi nhuận `>= min_margin_pct`, và tất cả `5` chiều không có ngoại lệ. Khi Policy = `DRAFT` -> **chặn về `PendingApproval`** (`Fail-Closed`, đi qua `1` cấp `SALES_MANAGER` nếu thỏa `Safe Default Pilot` `GM3-08` hoặc đa cấp `Finance + CEO` nếu có ngoại lệ). | Sinh PDF snapshot, gắn `content_sha256`, phát `M07.QuoteRevisionApproved`. |
| `Approved -> Sent` | `SendApprovedQuoteOffer` | `valid_until > now()`, Deal không ở trạng thái `ON_HOLD`, `M23-F07` PDF = `CLEAN`, `C20 §2.1 EvaluateOutboundCompliance` cho phép gửi tới contact/kênh, không có `ACTIVE Legal Hold` chặn xuất bản. | Ghi `C03-P03` (`WF-U02`) hoặc `C19-P02 EnqueueOutboundIntent` **trong cùng DB transaction (`INV-06`)** kèm `dispatch_status = 'QUEUED_OUTBOX'`; phát `M07.QuoteSentToCustomer`. |
| `Sent -> Accepted` | `RecordCustomerQuoteDecision` (`C07-P04`) | `client_executed_at <= valid_until` (`M07-AC03`); `B2B` kiểm `C01-P03` (`CLIENT_APPROVER \| DECISION_MAKER`), `B2C` kiểm `signer_contact_id == buyer_contact_id` + `C01-P02` (`VERIFIED`); nếu gửi scan/email thì `evidence_asset_version_id` phải `CLEAN`. | Ghi `Quote_Acceptance_Evidences` (`Nhóm C Append-Only`); phát `M07.QuoteAccepted`. |
| `Accepted -> Accepted` *(Lock `reserved_contract_id`)* | `ReserveAcceptedQuoteForContract` (`C07-P02`) | Giữ nguyên `status = 'ACCEPTED'`, kiểm `now() <= valid_until` (`M07-AC03`), `reserved_contract_id IS NULL` (Atomic `CAS`), `active_legal_hold_ids` không chặn chuyển hóa. | Gán `reserved_contract_id` (`NN`), chốt bất biến không cho tạo `Rev N+1` ghi đè hợp đồng đang chạy (muốn thêm việc phải đi `C07-P03` CR/Addendum). |
| `* -> Cancelled` | `CancelOrVoidOnDealLost` | Áp dụng cho `Draft / PendingApproval / Approved / Sent` khi Sales hủy hoặc nhận `M02.DealLostOrReopened (LOST)` (`reserved_contract_id IS NULL`). | Đóng toàn bộ `Approval_Requests` mở; phát `M07.QuoteLostOrVoided` đồng bộ `M02`, `M08` & `M24-F06`. |
| `* -> Superseded` | `RevalidateOrSupersedeExpiredQuote` (`C07-P05`) | Chỉ áp dụng cho `Approved / Sent / Rejected / Expired / Accepted` khi `reserved_contract_id IS NULL` và không bị khóa bởi `M20 Legal Hold`. | Giữ nguyên snapshot `N`, **hủy 100% chấp thuận khách của bản `N`**, mở `Rev N+1 (Draft)` với kết quả đánh giá 5 chiều; phát `M07.QuoteSuperseded`. |
| `Expired -> PendingApproval / Approved` | `RevalidateOrSupersedeExpiredQuote` (`C07-P05`) | Chỉ chuyển `Approved` khi không đổi giá/cost/scope, `cost_basis_status = VERIFIED` và `O02/DEP-02 = ACTIVE`; mọi ca khác hoặc Policy = `DRAFT` chuyển `PendingApproval` (`QUOTE_EXPIRY_REVALIDATE`). | Cập nhật `valid_until` mới qua `M23-F04` (`QUOTE_EXPIRY_REVALIDATE`) & tái sinh PDF nếu cần. |

---

### 3.1. `M07-F01` — Quản lý Danh mục Dịch vụ (`Service_Catalog_Items` & `Service_Catalog_Versions`)

- **Mục tiêu & Phạm vi:** Chuẩn hóa danh mục gói dịch vụ, đơn vị tính, loại phí (`SERVICE | PRODUCTION | MEDIA_PASS_THROUGH`), chính sách thuế tham chiếu, nguồn chi phí (`default_unit_cost`) và khuôn mẫu SOW/exclusions theo phiên bản hiệu lực (`effective_from`, `effective_to`) thuộc nhóm bảo mật **`Nhóm B-Agency-Catalog`**, phục vụ lập báo giá thống nhất giữa Sales, Delivery (`M16`), Finance (`M09`) và Budget (`M17`).
- **Tác nhân & Kích hoạt:** `FINANCE_ACCOUNTING`, `DELIVERY_PM` / `OPS_ADMIN` (hoặc `CEO_OWNER`) trong `AGENCY` workspace thao tác trên màn hình Catalog hoặc import chuyển đổi danh mục chuẩn.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - Phiên DB đã gắn đủ `6` GUC `SET LOCAL` qua **`C14 §2.1 BindDbTransactionContext`** (`app.current_workspace_type IN ('AGENCY', 'SYSTEM')`) và caller được **`C14 §2.2 EvaluateAccessDecision`** cấp quyền (`resource_type = 'SERVICE_CATALOG_ITEM'`, `action IN ('CREATE', 'UPDATE', 'ACTIVATE', 'ARCHIVE')`) trên `(tenant_id, legal_entity_id, business_line_id)`.
  - Mỗi Item bắt buộc `catalog_code`, `title`, `default_line_category` (`SERVICE | PRODUCTION | MEDIA_PASS_THROUGH`), `unit_name`, `currency_code` allowlist, và `tax_code_ref` (nếu `O02/DEP-02` chưa duyệt giữ `tax_code_ref = POLICY_DRAFT_UNSET`).
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. Tạo `Service_Catalog_Items` và `Service_Catalog_Versions` thuộc **`Nhóm B-Agency-Catalog`** (`workspace_id uuid NULL` chia sẻ nội bộ toàn Tenant, nhưng **RLS khóa cứng `app.current_workspace_type IN ('AGENCY', 'SYSTEM')`** — chặn tuyệt đối `CLIENT` workspace / `PORTAL_CLIENT` đọc `default_unit_cost` theo `GM3-02`, `AUD-W3-H05`).
  2. Mỗi thay đổi giá niêm yết, định mức giá vốn chuẩn, nhóm phí hoặc mẫu SOW trên Catalog đã từng dùng trong báo giá **không sửa đè version cũ**, mà sinh bản `Service_Catalog_Versions` mới (`version_no + 1`) kèm `effective_from`. Nếu Catalog có đính kèm tệp mẫu PDF SOW chuẩn, tệp được đăng ký qua `C23-P05` và tải qua `Download Gateway SEC03` (`C20 §2.4 EvaluateAssetDownloadPrivacyGate`, `owner_resource_type = 'SERVICE_CATALOG_ITEM'`), nhưng **không đặt `Legal_Hold` độc lập** trên `Service_Catalog_Items` (`GM3-06` — vì `Quote_Revisions`/`Contracts` đã chụp snapshot bất biến).
  3. Quote Draft khi chọn gói dịch vụ sẽ chụp (`snapshot`) các giá trị tại thời điểm chọn vào `Quote_Lines` (`unit_price`, `line_category`, `catalog_version_id`, `tax_code_ref`) và hỗ trợ **Auto-fill SOW `1` chạm** từ `sow_template_json` sang `SOW_Drafts` (`GM3-07`), đảm bảo thay đổi Catalog tương lai không làm nhảy giá các Quote đang đàm phán/đã gửi.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - Optimistic lock bằng `row_version` trên `Service_Catalog_Items` và `Service_Catalog_Versions`; `PUBLISH_CATALOG_VERSION` kiểm tra `idempotency_key` & ràng buộc không chồng lấn `effective_from..to` của hai version `ACTIVE`. Kiểm quyền mọi thao tác qua `C14 §2.2 EvaluateAccessDecision (resource_type = 'SERVICE_CATALOG_ITEM')`.
  - Ghi log thay đổi danh mục vào `M23.Audit_Logs` & cập nhật chỉ mục tìm kiếm `M24-F06` (`aggregate_type = 'SERVICE_CATALOG_ITEM'`, chỉ hiển thị cho `AGENCY`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F01-01` `[MASTER]`: When an authorized user updates the price, unit, tax code, or SOW scope template of an active `Service_Catalog_Item` that has already been referenced by any `Quote_Revision`, the system shall create a new immutable `Service_Catalog_Version` instead of mutating historical pricing snapshots.
  - `R-M07-F01-02` `[PROPOSED] (decision_ref: BLK-M07-02)`: When defining a `Service_Catalog_Version`, the system shall enforce explicit classification into one of `SERVICE`, `PRODUCTION`, or `MEDIA_PASS_THROUGH` and reject ambiguous untyped fee entries with HTTP `400 VALIDATION_ERROR`.
  - `R-M07-F01-03` `[OPEN-GAP: GAP-M07-01]`: While VAT/tax schedule policies (`DEP-02`/`O02`) in `M23.Policy_Versions` remain `DRAFT`, the system shall tag catalog tax references as `POLICY_DRAFT_UNSET` and prohibit silent defaulting to `0%` VAT upon binding submission.
  - `R-M07-F01-04` `[PROPOSED] (decision_ref: DEC-20261122-WAVE3-GRILL-ME)`: When evaluating RLS and `SEC03` access on `Service_Catalog_Items` and `Service_Catalog_Versions`, the system shall enforce `Nhóm B-Agency-Catalog` isolation (`app.current_workspace_type IN ('AGENCY', 'SYSTEM')`) to prevent `PORTAL_CLIENT` from reading `default_unit_cost`, while allowing `AGENCY` users to download SOW templates via `C20 §2.4` without placing standalone `Legal_Hold` on catalog items (`GM3-02`, `GM3-06`).

---

### 3.2. `M07-F02` — Lập Báo giá (`B2B` & `B2C U05`, `Renewal PA-A`), Phân tách 4 Rổ tiền & Dự thảo SOW

- **Mục tiêu & Phạm vi:** Cho phép Sales & Delivery phối hợp tạo Báo giá mới từ `Deal` (`M02` — cả `B2B` lẫn `B2C U05`), từ Hợp đồng cần Gia hạn đi thẳng từ `M08-F06` (`Renewal PA-A` qua `C07-P03`), hoặc từ Change Request dự án (`M16` qua `C07-P03`), đồng thời tách bạch **`4` rổ tiền (`GLOSSARY.md`)**, khóa **`4` giá trị `media_funding_mode`** & `tax_basis`, tách `Estimate` nháp khỏi `Binding Offer`, và gắn kết cấu trúc `SOW_Drafts` (`BR03`).
- **Tác nhân & Kích hoạt:** `AGENCY_SALES`, `DELIVERY_PM` thao tác trên Quote Editor hoặc `M16.ProjectChangeRequestRaised` / `M08-F06` (`C08-P05 START_RENEWAL_COMMERCIAL_FLOW`) kích hoạt `C07-P03`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - **Mô hình giao dịch `B2B` vs `B2C` (`U05`, `GM3-02`):** Ràng buộc cứng `CHECK ((business_model = 'B2B' AND account_id IS NOT NULL) OR (business_model = 'B2C' AND account_id IS NULL AND buyer_contact_id IS NOT NULL))` — giao dịch `B2C` cá nhân không ép tạo `M01.Accounts` giả.
  - Quote bán mới phải trỏ `deal_id` hợp lệ (`C02-P04`) chưa ở trạng thái `LOST` hay `ON_HOLD`; **Quote Gia hạn (`origin_kind = 'CONTRACT_RENEWAL'`, `Renewal PA-A`)** bắt buộc `parent_contract_id NN` và cho phép **`deal_id = null`** (tùy chọn gắn `deal_id` khi Sales mở Upsell/Expansion Deal trên `M02`); Quote CR bắt buộc `project_cr_id NN` (`BLK-M07-04`, `GM3-02`).
  - Khóa **`1` ngoại tệ đồng nhất (`currency_code`) cho mỗi `Quote_Revision`** ở `SL04` (`BLK-M07-02`, `DB04`) và `tax_basis` (`NET_EXCL_TAX | GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX` truyền xuyên suốt `C07 -> C08 -> M17`). Trường `brief_ref` & `brief_snapshot_summary` lưu dưới dạng **Optional Typed Stub (`nullable`)** (`BLK-M07-05`). Khi Báo giá bán mới (`NEW_BUSINESS` / `origin_kind = 'DEAL'`) hoặc `C07-P03` đính kèm mã ưu đãi **`benefit_grant_token` (`varchar(96) NULL`)** từ `M05` ([C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md) — dùng chung cả `Referral P1` & `Loyalty P2`), `M07` **BẮT BUỘC gọi đồng bộ `C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')` truyền `quote_id`** để xác thực và khóa ràng buộc chống dùng trùng token giữa `2` Báo giá, lưu vào `Quotes.benefit_grant_token` & `Quote_Revisions.benefit_grant_token`, và mọi ưu đãi vẫn bắt buộc đi qua chiều duyệt **`DIM_PRICE_DISCOUNT -> M23-F04 (QUOTE_DISCOUNT_EXCEPTION)`** (`[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`, `GM5-03`).
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. Ở bước **Quick Estimate (`Progressive Disclosure` Step 1)**, Sales có thể tạo nháp nhanh (`<= 5` trường: `Deal + Account (B2B) hoặc Buyer Contact (B2C)`, `Currency`, `Dòng dịch vụ dự kiến`, `Số tiền tạm tính`, `Ghi chú nháp`). Bản `Estimate` mang nhãn tường minh `ESTIMATE_ONLY — NOT A BINDING OFFER` (`Master L760`), không xuất PDF hợp lệ và không trình duyệt.
  2. Khi nâng lên **Binding Quote & SOW Draft (`Progressive Disclosure` Step 2)**, hỗ trợ **Auto-fill SOW `1` chạm từ Catalog** (`GM3-07`), mở bảng dòng `Quote_Lines` (`SERVICE`, `PRODUCTION`, `MEDIA_PASS_THROUGH`), `tax_basis` (mặc định `NET_EXCL_TAX`), **`media_funding_mode` `4` giá trị chuẩn** (`NOT_APPLICABLE | CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED`), `valid_until`, `signer_contact_id -> M01`, và form `SOW_Drafts` (`mục tiêu/baseline`, `deliverables`, `lịch bàn giao`, `revision_quota`, `tiêu chuẩn nghiệm thu`, `client_inputs_required`, `exclusions_text`).
  3. Hệ thống tính và lưu tách biệt `4` rổ tiền theo `GLOSSARY.md` (`Rổ 1: Agency Acquisition Cost` chỉ tham chiếu đọc từ `M02/M21`; `Rổ 2: Agency Service Economics` = `SERVICE + PRODUCTION`; `Rổ 3: Client Media Pass-Through` = `MEDIA_PASS_THROUGH`; `Rổ 4: Client Business Outcome M21` lưu `KPI` tham khảo không tính vào tổng doanh thu). Với `CLIENT_DIRECT_PAY`, khóa rõ nghĩa khách tự thanh toán trực tiếp cho nền tảng Ads (hạ lưu `M08` cấm sinh mốc AR `MEDIA_PREFUND` gửi `M09`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - Cập nhật `Quote_Lines` và `SOW_Drafts` trong `Draft` kiểm `expected_row_version` của `Quote_Revisions`; mọi command `CreateQuote` / `C07-P03` bắt buộc `idempotency_key` & `expected_permission_version` qua `C14 §2.2 EvaluateAccessDecision` (`resource_type IN ('QUOTE', 'QUOTE_REVISION', 'SOW_DRAFT')`) sau khi nạp `6` GUC `SET LOCAL` qua `C14 §2.1 BindDbTransactionContext`. Khi nhận `M14.UserOffboardingLocked` / `M14.WorkHandoverAssigned`, `C07-P06` thực thi bàn giao **2 pha** (`offboarding_case_id`, `case_type = 'OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE'`, `handover_phase = 'PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER'`, gộp bucket `DEAL` với `source_subtype = 'QUOTE_OWNER'`), giữ nguyên `original_created_by_id`.
  - Khi nhận `M02.LeadConvertedToDeal`: mở ngữ cảnh tạo Quote bán mới hoặc gắn `deal_id` tùy chọn cho Quote `CONTRACT_RENEWAL` có Upsell; khi nhận `M02.DealLostOrReopened (LOST)`: đóng toàn bộ `Quote_Revision` mở chưa `ACCEPTED` sang `CANCELLED` và phát `M07.QuoteLostOrVoided`.
  - Nếu có gợi ý từ AI (`INT27`, `CR14`), dữ liệu chỉ điền vào vùng nháp có gắn `source_timestamp` + cờ `AI_SUGGESTION_UNVERIFIED` và **tuyệt đối chặn `SubmitForApproval`** cho tới khi người dùng có thẩm quyền xác nhận tường minh (`verified_by_user_id`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F02-01` `[MASTER]`: When creating or updating `Quote_Lines` on a `Quote_Revision`, the system shall categorize each line into `SERVICE`, `PRODUCTION`, or `MEDIA_PASS_THROUGH` and aggregate `Rổ 3 (Client Media Pass-Through)` completely separately from `Rổ 2 (Agency Service Revenue & Margin)`.
  - `R-M07-F02-02` `[PROPOSED] (decision_ref: BLK-M07-02)`: When a user attempts to add a line item whose `currency_code` differs from the parent `Quote_Revision.currency_code` in `SL04`, the system shall reject the mutation with HTTP `400 VALIDATION_ERROR (SINGLE_CURRENCY_PER_REVISION_REQUIRED)`.
  - `R-M07-F02-03` `[MASTER]`: If a user attempts to submit a `Quote_Revision` that lacks mandatory `SOW_Draft` sections (`deliverables_json`, `revision_quota`, `acceptance_criteria_text`, `client_inputs_required`, `exclusions_text`) or contains unverified AI-prefilled values (`INT27`), the system shall block submission with HTTP `422 INCOMPLETE_SOW_OR_UNVERIFIED_AI_FIELD`.
  - `R-M07-F02-04` `[OPEN-GAP: GAP-M07-02]`: When a `Quote_Revision` contains `MEDIA_PASS_THROUGH` lines, the system shall require `media_funding_mode` in `CLIENT_DIRECT_PAY | AGENCY_PREPAID | AGENCY_POSTPAID_EXPOSED`, and when marked `AGENCY_POSTPAID_EXPOSED` (`O04 = DRAFT Fail-Closed`), the system shall flag mandatory `Finance + CEO` review on `DIM_PAYMENT_TERMS`.
  - `R-M07-F02-05` `[PROPOSED] (decision_ref: DEC-20261122-WAVE3-GRILL-ME)`: When creating a Quote for a `B2C` customer (`U05`, `business_model = 'B2C'`) or a contract renewal (`origin_kind = 'CONTRACT_RENEWAL'`), the system shall accept `account_id = NULL` with `buyer_contact_id NOT NULL` for `B2C`, and accept `deal_id = NULL` with `parent_contract_id NOT NULL` for direct renewal (`Renewal PA-A`, `GM3-02`) without requiring a synthetic `M01.Accounts` or `M02` `Lead NEW`.
  - `R-M07-F02-06` `[PROPOSED] (decision_ref: DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT)`: When a `NEW_BUSINESS` Quote (`origin_kind = 'DEAL'`) or a Quote created via `C07-P03` includes a non-null `benefit_grant_token` (`Referral P1` or `Loyalty P2`), the system shall synchronously invoke `C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')` passing `quote_id` to validate and bind the token against duplicate reuse across `2` Quotes, persist `benefit_grant_token` on `Quotes` and `Quote_Revisions`, and always route the discount through `DIM_PRICE_DISCOUNT -> M23-F04 (QUOTE_DISCOUNT_EXCEPTION)` without recording cash payout prior to `M09` settlement (`GM5-03`, `INV-05`).

---

### 3.3. `M07-F03` — Tính Giá, Chiết khấu, `tax_basis`, Giá vốn & Biên Lợi nhuận (`BOPLA` & `Unknown Cost`)

- **Mục tiêu & Phạm vi:** Đảm bảo mọi phép tính số lượng (`qty numeric(18,4)`), đơn giá, chiết khấu, `tax_basis` (`NET_EXCL_TAX | GROSS_INCL_TAX`, mặc định `NET_EXCL_TAX`), thuế và biên lợi nhuận (`margin`) sử dụng kiểu số thập phân chính xác `numeric` (`DB04`), tuyệt đối không đánh lừa ban lãnh đạo bằng `margin = 100%` khi thiếu giá vốn (`M07-AC01`), không chia cho `0`, và che tuyệt đối trường giá vốn/biên lợi nhuận tại **Server DTO** đối với các vai trò không có quyền (`BOPLA`).
- **Tác nhân & Kích hoạt:** Hệ thống tính toán đồng bộ khi thêm/sửa `Quote_Lines`, nạp cost snapshot từ `C14 §2.7 GetCapacityCostSnapshots` hoặc Finance nhập tay cost dự kiến; và khi bất kỳ caller nào (`M02`, `M08`, `M09`, `M10`, `M17`, `PORTAL_CLIENT`...) đọc dữ liệu qua UI/API/`C07-P01`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `qty >= 0` (`numeric(18,4)`), `unit_price >= 0` (`numeric(18,4)`), `discount_amount >= 0` (`numeric(18,2)`) hợp lệ theo `currency_code` quantum (`DB04`).
  - `C14 §2.7 GetCapacityCostSnapshots` cung cấp đơn giá năng lực nhân sự nội bộ theo role/period nếu dùng tính giá vốn `SERVICE` (nếu `rate_unit = 'DAILY'` quy đổi chuẩn theo số giờ công ngày làm việc theo lịch `M23-F10`); hạng mục `PRODUCTION` nhận cost từ bảng giá vendor/ước tính có chứng từ do Finance/Delivery nhập.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. Với mỗi dòng `Quote_Line`: tính `line_net_amount` (`numeric(18,2)`) theo `tax_basis` (mặc định `NET_EXCL_TAX`: `line_net_amount = (qty * unit_price) - discount_amount`, làm tròn theo quy tắc tiền tệ `currency_code`) để truyền nhất quán sang `M08.Order_Lines.line_net_amount` và `M17.Budget_Lines`.
  2. Thu hồi giá vốn: lấy `cost_unit_snapshot` từ `C14 §2.7` hoặc giá vốn đã duyệt của Finance; nếu **bất kỳ dòng `SERVICE` hoặc `PRODUCTION` nào không có giá vốn (`cost IS NULL`)**, đặt dòng đó `cost_status = UNKNOWN` và nâng `Quote_Revisions.cost_basis_status = UNKNOWN` (hoặc `PARTIAL_MANUAL`).
  3. Tổng hợp `Rổ 2 (Agency Service Economics)`:
     - Nếu `cost_basis_status == VERIFIED` và `agency_service_net_total > 0`: `agency_margin_pct = (agency_service_net_total - agency_service_cost_total) / agency_service_net_total`.
     - Nếu `cost_basis_status != VERIFIED`: **`agency_gross_margin_amount = NULL`**, **`agency_margin_pct = NULL`**, UI hiển thị badge cảnh báo `Margin: Unknown (Thiếu giá vốn)` — **nghiêm cấm hiển thị `100%` (`M07-AC01`)**.
     - Nếu `agency_service_net_total == 0` (ví dụ gói `MEDIA_PASS_THROUGH` thu phí `0đ` hoặc tài trợ): **`agency_margin_pct = NULL`**, hiển thị `N/A` (`GLOSSARY.md`), không chia cho `0`.
  4. **Lọc BOPLA Server DTO:** Trước khi serialize JSON trả HTTP/`C07-P01`, tầng Application Service kiểm tra quyền `FINANCIAL_COST_READ`. Với `PORTAL_CLIENT` và `AGENCY_SALES` không có quyền cost, server **gỡ bỏ hoàn toàn khóa JSON** `cost_unit_snapshot`, `agency_service_cost_total`, `agency_gross_margin_amount`, `agency_margin_pct` (`cost_visibility = MASKED_BY_BOPLA`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - Mọi cập nhật giá/cost trong `Draft` thực thi tính lại tổng 4 rổ tiền nguyên tử trong cùng PostgreSQL transaction. Khi `Quote_Revision` rời `Draft`, `unit_price`, `cost_unit_snapshot`, `tax_basis`, `tax_rate_snapshot` bị đóng băng bất biến.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F03-01` `[MASTER]`: If any `SERVICE` or `PRODUCTION` line in a `Quote_Revision` lacks a verified unit cost (`cost_unit_snapshot IS NULL`), then the system shall set `cost_basis_status = 'UNKNOWN'`, set `agency_margin_pct = NULL`, and prohibit displaying `100%` margin (`M07-AC01`).
  - `R-M07-F03-02` `[MASTER]`: When the service net revenue denominator equals zero (`agency_service_net_total == 0`), the system shall return `agency_margin_pct = NULL` (`N/A`) instead of executing division by zero or returning `0%` (`GLOSSARY.md`).
  - `R-M07-F03-03` `[PROPOSED] (decision_ref: BLK-M07-02 / BOPLA)`: When returning Quote data to `PORTAL_CLIENT` or any `USER` without `FINANCIAL_COST_READ` permission, the system shall strip all unit cost and margin fields inside the Server DTO serializer before transmission (`cost_visibility = MASKED_BY_BOPLA`), rather than relying on frontend UI hiding.

#### Luồng chi tiết `UF-M07-02` — Kiểm soát BOPLA Cost/Margin, `Cost Unknown` & `Safe Default Pilot` (`GM3-08`)

```mermaid
flowchart TD
    B1["1. Load Quote_Revision & Quote_Lines (numeric, tax_basis)"] --> B2{"Co dong SERVICE/PRODUCTION thieu cost?"}
    B2 -->|"Co"| B3["2A. Set cost_basis_status = UNKNOWN & margin = NULL"]
    B2 -->|"Du cost"| B4{"Mau so Doanh thu > 0?"}
    B4 -->|"Bang 0"| B5["2B. Set agency_margin_pct = NULL (N/A)"]
    B4 -->|"Lon hon 0"| B6["2C. Tinh margin = (Net - Cost) / Net"]
    B3 --> B7["3A. Chan Auto-Approve -> Duyet da cap Finance + CEO"]
    B5 --> B7
    B6 --> B8{"Dat du 5 dieu kien Safe Default Pilot (GM3-08)?"}
    B8 -->|"Khong (Co chiet khau / Postpaid Media / Ngoai le)"| B7
    B8 -->|"Co (0% discount, Catalog ACTIVE, Cost VERIFIED)"| B9["3B. Fast-Path 1 cap Sales Manager (Maker != Checker)"]
    B7 --> B10["4. Kiem quyen FINANCIAL_COST_READ tai Server DTO"]
    B9 --> B10
    B10 -->|"Co quyen"| B11["5A. Tra DTO day du cost_unit & margin"]
    B10 -->|"Sales khong quyen / PORTAL_CLIENT"| B12["5B. Strip keys cost/margin -> MASKED_BY_BOPLA"]
```

---

### 3.4. `M07-F04` — Trình duyệt Báo giá Đa chiều, Gộp Phiếu `SL04` (`GM3-07`) & `Safe Default Pilot` (`GM3-08`)

- **Mục tiêu & Phạm vi:** Thực thi phê duyệt nội bộ chặt chẽ theo thẩm quyền (`CONTRACT-L0266`), tách quyền người lập (`Sales`) và người duyệt rủi ro (`Manager/Delivery/Finance/CEO`), đánh giá trên **5 chiều rủi ro** thông qua Engine tập trung `M23-F04` (`C23-P02`/`P03`), kết hợp gộp `1` phiếu `M23-F04`/revision ở `SL04` (`GM3-07`) và cấu hình **`Safe Default Pilot`** (`GM3-08`).
- **Tác nhân & Kích hoạt:** `AGENCY_SALES` bấm `Trình duyệt` (`SubmitQuoteRevisionForApproval`); `SALES_MANAGER`, `DELIVERY_PM`, `FINANCE_ACCOUNTING`, `CEO_OWNER` ra quyết định tại `M23` Approval Inbox.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Quote_Revision` đang ở `DRAFT`, thỏa mãn `M07-F02` & `M07-F03`, không có field AI chưa xác minh (`INT27`).
  - Có ít nhất 1 `pdf_asset_version_id` nháp đã kiểm tra biến mẫu không `NULL` hoặc trigger sinh PDF snapshot đồng bộ trước khi khóa duyệt.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. Engine rủi ro của `M07` chấm điểm **5 chiều độc lập** (`Quote_Approval_Dimensions`):
     - `DIM_PRICE_DISCOUNT`: mức giảm giá / tổng chiết khấu, giá dưới chuẩn Catalog & mã ưu đãi `benefit_grant_token` từ `M05` ([C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md) — `BLK-M05-03/04`, cấm vượt rào margin/chiết khấu chuẩn) (`QUOTE_DISCOUNT_EXCEPTION`).
     - `DIM_MARGIN_COST`: biên lợi nhuận thấp hoặc `cost_basis_status = UNKNOWN / PARTIAL_MANUAL` (`QUOTE_MARGIN_COST_EXCEPTION`).
     - `DIM_PAYMENT_TERMS`: điều khoản thanh toán lệch chuẩn (trả chậm, tỷ lệ cọc thấp, `media_funding_mode = AGENCY_POSTPAID_EXPOSED`) (`QUOTE_PAYMENT_TERMS_EXCEPTION`).
     - `DIM_SCOPE_EXCLUSIONS`: sửa/bỏ `exclusions_text`, tăng `revision_quota` hoặc SOW tùy chỉnh ngoài Catalog (`QUOTE_SCOPE_EXCLUSIONS_EXCEPTION`).
     - `DIM_KPI_LIABILITY`: cam kết KPI kết quả (`Rổ 4`), phạt vi phạm SLA hoặc điều khoản bồi thường đặc thù (`QUOTE_KPI_LIABILITY_EXCEPTION`).
  2. **Cơ chế `Safe Default Pilot [PROPOSED]` (`DEC-20261122-WAVE3-GRILL-ME`, `GM3-08`) & `Fail-Closed` (`GAP-M07-01`):** Gọi `C23-P06` (`LookupPolicyVersion`) kiểm tra bộ tham số `O02/DEP-02`:
     - Khi `O02/DEP-02` còn ở `DRAFT`, hệ thống luôn tắt `0`-touch `Auto-Approve`, nhưng áp dụng **`Safe Default Pilot`** nạp sẵn trên `M23.Policy_Versions` (Tài chính/CEO đổi động không sửa code): nếu báo giá **chuẩn Catalog thỏa đồng thời đủ `5` điều kiện** (`discount_pct == 0%`, khớp đúng `100%` đơn giá & điều khoản SOW của `Service_Catalog_Versions = ACTIVE`, `cost_basis_status == 'VERIFIED'` không có dòng `UNKNOWN`, lịch thu chuẩn, và `media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`), hệ thống chỉ yêu cầu **`1` cấp `SALES_MANAGER` duyệt** (`Maker != Checker` tại `TEAM`).
     - Mọi báo giá vi phạm bất kỳ điều kiện nào trong `5` điều kiện trên bị khóa cứng trình duyệt đa cấp `Finance + CEO` (`Fail-Closed`).
     - **Tinh gọn `SL04` (`GM3-07`):** Khi `ENABLE_M07_GRANULAR_5DIM_DIFF_P1 = OFF` ở `SL04`, hệ thống gom toàn bộ các chiều kích hoạt thành **duy nhất `1` phiếu `M23-F04` / `Quote_Revision`** gắn tag các chiều rủi ro kích hoạt (`triggered_dimensions[]`), thay vì đẻ `5` phiếu song song (hoãn tách `5` phiếu độc lập sang `SL06+`).
  3. Trong chế độ `TEAM` (`INV-22`), hệ thống khóa `Maker != Checker`: người tạo/sửa `Quote_Revision` (`403 FORBIDDEN`) không thể tự bấm duyệt cho chính mình.
  4. Mỗi khi nhận `M23.ApprovalDecisionRecorded` (`C23`), `M07` kiểm tra `CAS row_version` và cập nhật trạng thái chiều tương ứng; khi **tất cả các chiều yêu cầu đều chuyển `APPROVED`**, `Quote_Revision` chuyển sang `APPROVED` và phát `M07.QuoteRevisionApproved`. Nếu bị `REJECTED`, `Quote_Revision` quay về `DRAFT` với lý do trả lại rõ ràng. Khi nhận `M23.AssetScanStatusUpdated` cho `pdf_asset_version_id` (`asset_domain = 'CONTRACT_OR_FINANCE_DOC'`, `owner_resource_type = 'QUOTE_REVISION'`), chỉ mở khóa xuất/gửi khi `scan_status == 'CLEAN'`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - Nếu người dùng đồng thời sửa bản nháp trong khi tab khác bấm `Submit` (`expected_row_version` cũ), API trả `409 REVISION_STALE` nhưng UI **bảo toàn toàn bộ dữ liệu đang soạn** trong Draft local để ghép diff lại, không làm mất công sức người dùng (`INV-28`).
  - Không bao giờ cho phép `M24-F03` thực hiện `Bulk Approve` cho các yêu cầu duyệt `M07` (`INV-25`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F04-01` `[MASTER]`: When `EvaluateApprovalMatrix` evaluates a `Quote_Revision` in `TEAM` operating mode and the requester matches the approver (`maker_id == checker_id`), the system shall reject the approval decision with HTTP `403 FORBIDDEN` (`CONTRACT-L0266`, `INV-22`).
  - `R-M07-F04-02` `[OPEN-GAP: GAP-M07-01]`: While quantitative approval thresholds (`O02`/`DEP-02` discount cap, minimum margin, payment terms limits) in `M23.Policy_Versions` remain `DRAFT`, the system shall disable zero-touch auto-approval (`Fail-Closed`) and require explicit human approval before transition to `APPROVED`.
  - `R-M07-F04-03` `[PROPOSED] (decision_ref: BLK-M07-03)`: When any required approval on `Quote_Approval_Dimensions` is `REJECTED` via `M23.ApprovalDecisionRecorded`, the system shall transition the `Quote_Revision` back to `DRAFT`, record rejection reasons, and forbid sending the offer to external channels.
  - `R-M07-F04-04` `[PROPOSED] (decision_ref: DEC-20261122-WAVE3-GRILL-ME)`: Under the `Safe Default Pilot` (`GM3-08`), when a `Quote_Revision` simultaneously satisfies all 5 standard catalog conditions (`discount_pct == 0%`, 100% match with an `ACTIVE` `Service_Catalog_Version` price and SOW terms, `cost_basis_status == 'VERIFIED'`, standard payment schedule, and `media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`), the system shall route a single consolidated `M23-F04` approval request (`GM3-07`) requiring only 1-level `SALES_MANAGER` approval (`Maker != Checker` in `TEAM`), whereas any violation of those 5 conditions shall escalate to multi-level `Finance + CEO` approval.

---

### 3.5. `M07-F05` — Gửi Báo giá Hợp lệ (`M03` / `C19-P02` trong DB Tx `INV-06`, `dispatch_status` & `INV-26`)

- **Mục tiêu & Phạm vi:** Đảm bảo chỉ phát hành đúng phiên bản `Quote_Revision` đang ở trạng thái **`APPROVED`** và chưa hết hạn `valid_until`, qua đúng kênh được `M20` cho phép, ưu tiên gắn vào thread giao dịch `M03` (`WF-U02`, `BLK-M07-04`) hoặc xếp hàng `C19-P02 EnqueueOutboundIntent` **trong cùng giao dịch DB (`INV-06`)**, tách bạch `dispatch_status` khỏi `status = SENT` (`GM3-02`), kèm khóa gửi an toàn (`INV-26`) và chống biến mẫu `NULL`.
- **Tác nhân & Kích hoạt:** `AGENCY_SALES` hoặc `ACCOUNT_MANAGER` bấm `Gửi Báo giá` từ Quote Detail hoặc từ Composer của `M03`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Quote_Revision.status == 'APPROVED'`, `now() < valid_until`, Deal liên kết không ở trạng thái `ON_HOLD` (`M02.DealStageOrHoldChanged`), `pdf_asset_version_id` đăng ký qua `C23-P05` (`asset_domain = 'CONTRACT_OR_FINANCE_DOC'`, `owner_resource_type = 'QUOTE_REVISION'`) đạt `scan_status == 'CLEAN'` (`M23-F07` & `M23.AssetScanStatusUpdated`). Tải PDF từ Portal/Backoffice bắt buộc đi qua **`C20 §2.4 EvaluateAssetDownloadPrivacyGate`** (`SEC03`, `asset_domain = 'CONTRACT_OR_FINANCE_DOC'`, `owner_resource_type = 'QUOTE_REVISION'`).
  - `signer_contact_id` tồn tại tại `M01`; nếu gửi ngoài Portal qua Email/Zalo thì gọi **`C20 §2.1 EvaluateOutboundCompliance`** xác nhận `ALLOW`.
  - Kết xuất PDF & nội dung email/tin nhắn qua `M23-F11` không chứa placeholder `NULL` hay tên tạm `"Provisional #..."`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Kiểm tra an toàn trước phát hành:** Xác nhận `row_version`, kiểm `valid_until`, xác minh `M23-F07 CLEAN`, kiểm tra template merge vars không `NULL`, và kiểm `C20 §2.1 EvaluateOutboundCompliance`.
  2. **Định tuyến kênh & Ghi Outbox nguyên tử trong cùng DB Transaction (`INV-06`, `BLK-M07-04`, `GM3-02`):**
     - **Nhánh ưu tiên (`M03_INBOX`):** Gọi `C03-P03` (`SendScopedMessageFromDomain`, `caller_module = 'M07_QUOTING'`) và liên kết `C03-P02` (`subject_type = 'QUOTE'`, `subject_id = quote_id`), truyền kèm `response_targets[]` để thực thi `WF-U02` và link tải PDF qua `C20 §2.4` + Portal link có scope.
     - **Nhánh Fallback ngoài thread (`M19_FALLBACK`):** Nếu khách chưa có hội thoại `M03` phù hợp, gọi **`C19-P02 EnqueueOutboundIntent` ngay trong cùng PostgreSQL ACID transaction (`INV-06`, khớp `C19 §2.2`)** để xếp hàng bền vững trước khi nhả commit; chỉ bước gọi mạng HTTP/SMTP ra nhà cung cấp ngoài bởi Dispatch Worker `M19` mới chạy bất đồng bộ ngoài DB lock.
     - **Nhánh `PORTAL_LINK` *(mở UI khách ký ở `SL06+`)*:** Tạo liên kết phiên truy cập `PORTAL_CLIENT` chỉ đọc bản `APPROVED`/`SENT` này và ghi audit gửi.
  3. Trong cùng transaction trên, cập nhật `Quote_Revision.status = 'SENT'`, đặt **`Quote_Revision.dispatch_status = 'QUEUED_OUTBOX'`** (hoặc `'DELIVERED'` chỉ khi xuất nội bộ `PORTAL_LINK` không gửi tin ngoài), ghi `Quote_Lifecycle_Events` (`Nhóm C`), và phát `M07.QuoteSentToCustomer` qua `M23-F12`. Khi nhận `M03.MessageDeliveryOrReadRecorded` hoặc `M19.OutboundDispatchResulted`, hệ thống cập nhật `dispatch_status` sang `DISPATCH_ACCEPTED | DELIVERED | FAILED_DELIVERY` để không báo gửi thành công giả trước khi kênh ngoài xác nhận (`AUD-W3-H08`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - Bắt buộc `idempotency_key` ở nút Gửi (chống double-click gửi 2 email cho khách); mọi bước bắn mạng của Worker `M03`/`M19` áp dụng fencing `lease_token` (`INV-26`) và bảng Reaper 8 nhánh (`ADR-005`) — nếu Worker crash sau `http_attempted_at IS NOT NULL`, chuyển `UNKNOWN_OUTCOME` để đối soát thay vì mù quáng gửi lại email trùng.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F05-01` `[MASTER]`: When a user initiates `SendApprovedQuoteOffer` for a `Quote_Revision` whose status is not `APPROVED` or whose `valid_until <= now()`, the system shall reject the send command with HTTP `422 INVALID_STATUS_OR_EXPIRED` and refrain from dispatching via `M03` or `C19`.
  - `R-M07-F05-02` `[PROPOSED] (decision_ref: BLK-M07-04)`: When dispatching a valid Quote offer where an active `M03` conversation exists for the customer contact, the system shall route the offer via `C03-P03 (caller_module = 'M07_QUOTING')` with `QUOTE` subject linkage (`WF-U02`) before falling back to `C19-P02` outside the thread.
  - `R-M07-F05-03` `[MASTER]`: If `C20 §2.1` reports outbound endpoint suppression (`BLOCK`) or the Quote PDF `scan_status` is not `CLEAN` or any template variable resolves to `NULL` / provisional naming, the system shall block the send pre-dispatch with HTTP `422 COMPLIANCE_OR_TEMPLATE_BLOCKED`.
  - `R-M07-F05-04` `[PROPOSED] (decision_ref: DEC-20261122-WAVE3-GRILL-ME)`: When dispatching via `M19_FALLBACK` (or `M03_INBOX`), the system shall execute `C19-P02 EnqueueOutboundIntent` inside the same PostgreSQL ACID transaction as the `Quote_Revision` transition (`INV-06`) with `dispatch_status = 'QUEUED_OUTBOX'`, and advance `dispatch_status` to `DISPATCH_ACCEPTED`, `DELIVERED`, or `FAILED_DELIVERY` only upon receiving downstream delivery confirmation (`GM3-02`, `AUD-W3-H08`).

---

### 3.6. `M07-F06` — Ghi nhận Quyết định Khách hàng (`B2B C01-P03` / `B2C C01-P02`), Bẫy Hiệu lực & Giữ chỗ `M08`

- **Mục tiêu & Phạm vi:** Ghi nhận bằng chứng pháp lý/nghiệp vụ đáng tin cậy khi khách hàng `ACCEPTED` hoặc `REJECTED` báo giá qua chứng từ Email/PDF scan `CLEAN` (ưu tiên ở `SL04`) hoặc `PORTAL_CLIENT` (`SL06+`, `BLK-M07-03`, `GM3-07`), phân nhánh kiểm thẩm quyền ký chuẩn xác cho cả **`B2B`** lẫn **`B2C U05`** (`GM3-02`), chặn bẫy quá hạn hiệu lực (`M07-AC03`), và mở cổng giữ chỗ nguyên tử `CAS` sang Hợp đồng `M08` (`C07-P02`, `M07-AC04`).
- **Tác nhân & Kích hoạt:** `AGENCY_SALES` nộp bằng chứng `SIGNED_PDF_SCAN` / `EMAIL_APPROVAL` trên UI (`C07-P04`), `PORTAL_CLIENT` gọi `C07-P04` (`SECURITY DEFINER`, bật từ `SL06+`), hoặc `M08` gọi `C07-P02`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Quote_Revision.status == 'SENT'`.
  - Với `SIGNED_PDF_SCAN` / `EMAIL_APPROVAL`: bắt buộc đăng ký `evidence_asset_version_id` qua `C23-P05` (`asset_domain = 'CONTRACT_OR_FINANCE_DOC'`, `owner_resource_type = 'QUOTE_REVISION'`) và chỉ mở xử lý khi `M23.AssetScanStatusUpdated` đạt `scan_status == 'CLEAN'` (`INFECTED/FAILED` bị cách ly tự động qua `SEC03`), không có dấu hiệu giả mạo prompt/lệnh ẩn (`INT28`).
  - **Thẩm quyền ký theo `business_model` (`GM3-02`, `AUD-W3-C01`, `AUD-W3-H06`):**
    - Nếu **`business_model == 'B2B'`** (`account_id IS NOT NULL`): xác minh `signer_contact_id` trên `account_id` qua **`C01-P03 CheckContactAccountRole`** với `required_roles = ["CLIENT_APPROVER", "DECISION_MAKER"]` (từ chối nếu contact chỉ mang role `FINANCE` hoặc `BILLING`).
    - Nếu **`business_model == 'B2C'`** (`account_id IS NULL AND buyer_contact_id IS NOT NULL`, `U05`): **bỏ gọi `C01-P03`**, thay bằng kiểm trực tiếp `signer_contact_id == buyer_contact_id` và gọi **`C01-P02 LookupAuthorizedProfileBatch`** xác nhận `identity_status == 'VERIFIED'`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. **Kiểm tra bẫy hiệu lực (`M07-AC03`):** Đối chiếu `client_executed_at <= valid_until` (và `now() <= valid_until` khi mở portal accept). Nếu đã quá hạn `valid_until`, **chuyển hoặc giữ trạng thái `EXPIRED`**, trả **`422 REVALIDATE_REQUIRED`** và không nhận trạng thái `ACCEPTED`.
  2. **Kiểm tra thẩm quyền & tệp sạch:** Chạy kiểm `C01-P03` (`B2B`) hoặc `signer_contact_id == buyer_contact_id` + `C01-P02` (`B2C`); xác nhận `evidence_asset_version_id == 'CLEAN'`. Nếu nội dung file/email đính kèm chứa yêu cầu bất thường đổi scope/tài khoản nhận tiền (`INT28`), hệ thống không tự động sửa Quote mà giữ nguyên bằng chứng dạng attachment chờ Sales/Legal kiểm.
  3. **Ghi bằng chứng bất biến:** Chèn 1 dòng vào **`Quote_Acceptance_Evidences`** (`Nhóm C Append-Only`, `Redact-Before-Insert`, đủ `occurred_at`, `received_at`, `correlation_id`), cập nhật `Quote_Revision.status = 'ACCEPTED'` (hoặc `'REJECTED'`), và phát `M07.QuoteAccepted` (hoặc `M07.QuoteExpiredOrRejected`).
  4. **Bàn giao giữ chỗ `CAS` (`C07-P02`):** Khi `M08` khởi tạo Hợp đồng (`C08-P02`), `M08` gọi `C07-P02` tái kiểm `valid_until` một lần nữa và khóa nguyên tử `reserved_contract_id` bằng `CAS`, truyền thẳng `1:1` `business_model`, `account_id`, `buyer_contact_id`, `tax_basis` và `4` giá trị `media_funding_mode`, đảm bảo không bao giờ có 2 Hợp đồng ăn từ 1 Quote Revision (`M07-AC04`).
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - Dùng `expected_row_version` và `idempotency_key` trên `C07-P04` và `contract_reserve_key` trên `C07-P02`; khi `M08` phát `M08.ContractLinkedToDeal`, `M07` đồng bộ đối chiếu `reserved_contract_id`.
  - Mọi `Quote_Revision` và `SOW_Draft` đã `SENT`/`ACCEPTED` mang **`INV-27`** (lưu đủ `subject_hmac_sha256` & `hmac_key_version`): khi nhận `M20.SubjectErasureExecuted` trên **`Lane 3`**, worker `privacy_erasure_system_role` lấy **`SELECT ... FOR UPDATE`** kiểm tra `cardinality(active_legal_hold_ids) = 0`, truy tìm đa nguồn (`signer_contact_id`/`buyer_contact_id` + `subject_hmac_sha256` + nội dung), giữ nguyên **`content_sha256` gốc**, ẩn danh thông tin cá nhân, tính lại `redacted_content_sha256`, tăng `privacy_redaction_count`, cập nhật `privacy_redacted_at` và nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]` (nếu vướng Hold ghi `pending_erasure_ledger_ids[]` trên cả `Quotes`, `Quote_Revisions`, `SOW_Drafts`).
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F06-01` `[MASTER]`: If `RecordCustomerQuoteDecision` or `ReserveAcceptedQuoteForContract` is invoked when `client_executed_at > valid_until` or `now() > valid_until`, the system shall block the transition with HTTP `422 REVALIDATE_REQUIRED` (`M07-AC03`).
  - `R-M07-F06-02` `[PROPOSED] (decision_ref: BLK-M07-03; DEC-20261122-WAVE3-GRILL-ME)`: When accepting a Quote via `SIGNED_PDF_SCAN` or `EMAIL_APPROVAL`, the system shall reject the acceptance with HTTP `422 EVIDENCE_NOT_CLEAN_OR_UNVERIFIED` or `422 CONTACT_AUTHORITY_INVALID` unless `evidence_asset_version_id` has `scan_status = 'CLEAN'` and signer authority passes (`C01-P03` with `CLIENT_APPROVER | DECISION_MAKER` for `B2B`, or `signer_contact_id == buyer_contact_id` with `C01-P02 identity_status == 'VERIFIED'` for `B2C` `U05`).
  - `R-M07-F06-03` `[MASTER]`: When two concurrent `ReserveAcceptedQuoteForContract` calls with distinct `contract_reserve_key` target the same `Quote_Revision`, the system shall commit only the first via atomic `CAS` (`reserved_contract_id IS NULL`) and fail the second with HTTP `409 QUOTE_ALREADY_RESERVED` (`M07-AC04`).

#### Luồng chi tiết `UF-M07-04` — Gửi Offer (`M03/C19 INV-06 & INV-26`), Bẫy Authority (`B2B C01-P03` / `B2C C01-P02`) & Expiry `Revalidate` (`M07-AC03`)

```mermaid
flowchart TD
    S1["1. Sales chon Gui Offer / Khach xac nhan"] --> S2{"Revision = APPROVED, valid_until > now & Deal != ON_HOLD?"}
    S2 -->|"Khong"| S3["2A. Chan 422 INVALID_STATUS_OR_EXPIRED"]
    S2 -->|"Hop le"| S4{"M23-F11 Var OK & C20 Sec 2.1 Allow & PDF CLEAN?"}
    S4 -->|"Khong"| S5["2B. Chan gui truoc Dispatch (Compliance/Template)"]
    S4 -->|"Dat"| S6{"Co thread M03 phu hop?"}
    S6 -->|"Co"| S7["3A. Ghi C03-P03 trong DB Tx (WF-U02 + dispatch_status=QUEUED_OUTBOX)"]
    S6 -->|"Khong"| S8["3B. Ghi C19-P02 trong cung DB Tx (INV-06 + dispatch_status=QUEUED_OUTBOX)"]
    S7 --> S9["4. Status -> SENT -> Worker M19/M03 gui ngoai lock (INV-26)"]
    S8 --> S9
    S9 --> S10{"Khach Accept: client_executed_at <= valid_until?"}
    S10 -->|"Qua han"| S11["5A. Chan 422 REVALIDATE_REQUIRED -> Sales goi C07-P05"]
    S10 -->|"Con han"| S12{"B2B C01-P03 (CLIENT_APPROVER/DECISION_MAKER) hoac B2C C01-P02 VERIFIED & Scan CLEAN?"}
    S12 -->|"That bai"| S13["5B. Chan 422 Authority/Scan -> Khong ghi Accepted"]
    S12 -->|"Hop le"| S14["5C. Ghi Quote_Acceptance_Evidences -> ACCEPTED -> C07-P02 M08"]
```

---

### 3.7. `M07-F07` — Quản lý Phiên bản Sửa đổi (`Revision N+1`), `100%` Invalidate Chấp thuận Khách & Xét lại `5` Chiều Rủi ro

- **Mục tiêu & Phạm vi:** Khi khách yêu cầu đổi phạm vi, giá, lịch thanh toán, quota sửa hoặc KPI (`BR03`, `CEO-U02`, `INT08`, `CMO-U11`), tạo `Quote_Revision N+1` hoàn toàn mới mà **giữ nguyên 100% snapshot lịch sử của bản `N`**, **hủy 100% chấp thuận khách hàng của bản cũ**, và đánh giá lại đúng các chiều rủi ro bị tác động trong **5 chiều nội bộ** (`BLK-M07-03`, kèm chế độ gộp `1` phiếu ở `SL04` theo `GM3-07`).
- **Tác nhân & Kích hoạt:** `AGENCY_SALES` hoặc `DELIVERY_PM` chọn `Tạo Phiên bản Mới (Revision N+1)` / `Revalidate` trên bản `Approved`, `Sent`, `Expired`, `Rejected`, hoặc `Accepted` (chưa được `M08` reserve).
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Quote_Revision N` phải có `reserved_contract_id IS NULL` (nếu Hợp đồng `M08` đã khóa qua `C07-P02` thì không được sửa Quote cũ mà phải mở Quote Addendum/CR qua `C07-P03`).
  - `active_legal_hold_ids` không chứa lệnh Hold cấm vô hiệu hóa giao dịch hiện hành (hoặc nếu Hold active thì ghi nhận audit mở Revision mới dưới chế độ bảo tồn chứng cứ bản cũ).
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**
  1. Đánh dấu `Quote_Revision N` chuyển sang `SUPERSEDED` (giữ nguyên toàn bộ `Quote_Lines`, `SOW_Drafts`, `pdf_asset_version_id`, `content_sha256` bất biến — không bao giờ ghi đè).
  2. Khởi tạo `Quote_Revision N+1` ở trạng thái `DRAFT`, sao chép `Quote_Lines` & `SOW_Draft` sang bản `N+1` để chỉnh sửa.
  3. **Hủy `100%` chấp thuận của khách (`BLK-M07-03`):** Nếu `Revision N` từng `SENT` hoặc `ACCEPTED`, đánh dấu bằng chứng cũ là bị thay thế bởi `N+1`, vô hiệu hóa link Portal bản `N` và phát `M07.QuoteSuperseded`.
  4. **Đánh giá `5` chiều rủi ro khi `Submit N+1` (`M07-AC02`, `INT08`, `GM3-07`):** Hệ thống xác định chiều rủi ro thay đổi giữa `N+1` và bản `Approved` gần nhất (`N`):
     - Đổi đơn giá/chiết khấu/tổng tiền -> kích hoạt `DIM_PRICE_DISCOUNT`.
     - Đổi giá vốn/làm tụt biên lợi nhuận -> kích hoạt `DIM_MARGIN_COST`.
     - Đổi lịch thu / tín dụng / `media_funding_mode` (`INT08`, `M07-AC02`) -> kích hoạt `DIM_PAYMENT_TERMS`.
     - Đổi `deliverables_json`, `revision_quota`, `exclusions_text`, `client_inputs_required` (`CEO-U02`) -> kích hoạt `DIM_SCOPE_EXCLUSIONS`.
     - Đổi KPI / cam kết SLA / trách nhiệm -> kích hoạt `DIM_KPI_LIABILITY`.
     - **Chế độ phân tầng `SL04` vs `SL06+` (`GM3-07`):** Ở `SL04` (`ENABLE_M07_GRANULAR_5DIM_DIFF_P1 = OFF`), hệ thống hoãn cơ chế 5-bucket SHA-256 diff carry-forward tự động sang `SL06+` và gom các chiều bị tác động của `Rev N+1` thành **`1` phiếu `M23-F04` / revision** gắn tag các chiều kích hoạt (vẫn bắt buộc duyệt lại `DIM_PAYMENT_TERMS` khi đổi lịch thu dù `discount == 0` theo `INT08` & `M07-AC02`); từ `SL06+` khi bật cờ `P1` và `M23.Policy_Versions = ACTIVE`, các chiều không đổi hash được phép kế thừa `carried_from_revision_id`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:**
  - `CreateNewRevision` (`C07-P05`) dùng atomic `CAS` trên `Quote_Revision N (row_version)` để không thể có 2 worker cùng đẻ ra 2 bản `Rev N+1` song song; kiểm `idempotency_key`.
  - Xung đột `row_version` trả `409 REVISION_STALE` và giữ dữ liệu soạn thảo trên UI.
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `R-M07-F07-01` `[MASTER]`: When creating `Quote_Revision N+1` from any non-draft revision (`Approved`, `Sent`, `Expired`, `Rejected`, `Accepted`), the system shall freeze the previous revision snapshot immutably and forbid in-place mutation of historical pricing, SOW terms, or approval records (`CEO-U02`).
  - `R-M07-F07-02` `[PROPOSED] (decision_ref: BLK-M07-03)`: Upon creating `Quote_Revision N+1` from a `SENT` or `ACCEPTED` revision, the system shall invalidate 100% of prior client acceptance decisions and publish `M07.QuoteSuperseded` so Portal and `M08` cannot consume the superseded offer.
  - `R-M07-F07-03` `[MASTER]`: When `Quote_Revision N+1` alters payment schedule or credit terms (`INT08`, `M07-AC02`) without modifying price/discount, the system shall re-require approval on `DIM_PAYMENT_TERMS` even if discount equals zero.
  - `R-M07-F07-04` `[MASTER]`: If `ReserveAcceptedQuoteForContract` (`C07-P02`) has already locked `reserved_contract_id` on `Quote_Revision N`, the system shall reject `CreateNewRevision` with HTTP `409 QUOTE_ALREADY_RESERVED` and instruct creating an Addendum/CR Quote via `C07-P03` (`CX-U11`, `U13`).

#### Luồng chi tiết `UF-M07-03` — Duyệt Đa chiều (`1` Phiếu Gộp `SL04`), Xung đột `409` Bảo toàn Draft & Đánh giá lại `5` Chiều khi Tạo `Revision N+1`

```mermaid
flowchart TD
    R1["1. Actor sua Revision hoac Tao Rev N+1"] --> R2{"Kiem row_version & reserved_contract_id?"}
    R2 -->|"Stale row_version"| R3["2A. Tra 409 REVISION_STALE (Giu nguyen Draft UI, khong mat form)"]
    R2 -->|"Da co Contract M08"| R4["2B. Chan 409 QUOTE_ALREADY_RESERVED -> Huong sang C07-P03 CR"]
    R2 -->|"Hop le"| R5["3. Khoa Rev N = SUPERSEDED (Immutable Snapshot) & Huy 100% Client Acceptance"]
    R5 --> R6["4. Phat M07.QuoteSuperseded & Sinh Rev N+1 (DRAFT)"]
    R6 --> R7["5. Sales sua xong & Submit -> Danh gia 5 chieu rui ro so voi Rev N"]
    R7 --> R8{"Chieu nao doi (Price/Margin/Terms/Scope/KPI)?"}
    R8 -->|"Chieu thay doi (gom 1 phieu M23-F04 tai SL04)"| R9["6A. Set PENDING -> Gui M23-F04 dung nguoi co han muc"]
    R8 -->|"Chieu khong doi (SL06+ P1 & Policy ACTIVE)"| R10["6B. Ke thua carried_from_revision_id co Audit link"]
    R9 --> R11{"Tat ca chieu yeu cau APPROVED?"}
    R10 --> R11
    R11 -->|"Du"| R12["7. Rev N+1 -> APPROVED (San sang gui khach qua M07-F05)"]
```

---

## 4. Data/API

### 4.1. Sơ đồ Quan hệ Thực thể (`erDiagram`)

```mermaid
erDiagram
    Service_Catalog_Items ||--o{ Service_Catalog_Versions : "versions"
    Quotes ||--o{ Quote_Revisions : "revisions"
    Quote_Revisions ||--o{ Quote_Lines : "contains"
    Service_Catalog_Versions ||--o{ Quote_Lines : "snapshots_from"
    Quote_Revisions ||--|| SOW_Drafts : "defines_sow"
    Quote_Revisions ||--o{ Quote_Approval_Dimensions : "routes_5_dims"
    Quote_Revisions ||--o{ Quote_Acceptance_Evidences : "evidences"
    Quotes ||--o{ Quote_Lifecycle_Events : "logs_append_only"
```

### 4.2. Từ điển Thực thể & Bảng Sở hữu (`ADR-004`, `1 bảng = 1 dòng`)

Mọi bảng thuộc `M07` tuân thủ phân loại cột chuẩn tại [`ADR-004`](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md):
- **`Nhóm A` (12 cột lõi):** `id`, `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id` (`5` cột scope cơ sở), `created_at`, `created_by`, `updated_at`, `updated_by`, `row_version`, `archived_at` (`archived_by`, `archive_reason`).
- **`Nhóm B-Agency-Catalog` (`GM3-02`, `AUD-W3-H05`):** bổ sung cột chuẩn danh mục (`catalog_code`, `status`, `effective_from`, `effective_to`), **`workspace_id uuid NULL`** chia sẻ nội bộ toàn Tenant nhưng **RLS khóa cứng `app.current_workspace_type IN ('AGENCY', 'SYSTEM')`** để chặn tuyệt đối `CLIENT` workspace (`PORTAL_CLIENT`) đọc `default_unit_cost`; hỗ trợ tải mẫu SOW đính kèm qua `SEC03` (`owner_resource_type = 'SERVICE_CATALOG_ITEM'`) nhưng **không đặt `Legal_Hold` độc lập** (`GM3-06`).
- **`Nhóm C Append-Only`:** bắt buộc có `occurred_at`, `received_at`, `correlation_id`, `created_at`, `created_by`; **nghiêm cấm** 4 cột biến đổi (`updated` / `row` version / `archived` timestamp), dùng **`Redact-Before-Insert`** cho note/payload.

| Tên bảng | Phân loại ADR-004 | Các cột cốt lõi & Ràng buộc | Khóa & Ghi chú vòng đời / Bảo mật |
| :--- | :--- | :--- | :--- |
| `Service_Catalog_Items` | `Nhóm B-Agency-Catalog` | Nhóm cột gốc `Nhóm B-Agency-Catalog` (`id`, `tenant_id`, `workspace_id uuid NULL`, `branch_id`, `legal_entity_id`, `business_line_id`, `created/updated/row_version/archived_at`); `catalog_code varchar(64) NN`; `title varchar(255) NN`; `default_line_category enum(SERVICE\|PRODUCTION\|MEDIA_PASS_THROUGH) NN`; `default_economic_scope enum(AGENCY_SERVICE_ECONOMICS\|CLIENT_MEDIA_PASS_THROUGH) NN`; `active_version_id uuid NULL`; `status enum(ACTIVE\|INACTIVE) NN`. | `UNIQUE (tenant_id, legal_entity_id, catalog_code)`. Khóa cứng RLS `app.current_workspace_type IN ('AGENCY', 'SYSTEM')` (`GM3-02`); mở `SEC03` tải mẫu SOW đính kèm nhưng **không đặt `Legal_Hold` độc lập** (`GM3-06`). |
| `Service_Catalog_Versions` | `Nhóm B-Agency-Catalog` | Nhóm cột gốc `Nhóm B-Agency-Catalog` (`workspace_id uuid NULL`); `catalog_item_id uuid NN`; `version_no int NN`; `unit_name varchar(64) NN`; `currency_code char(3) NN`; `default_unit_price numeric(18,4) NN`; `default_unit_cost numeric(18,4) NULL`; `tax_code_ref varchar(64) NN`; `default_revision_quota int NULL`; `sow_template_json jsonb NN`; `effective_from timestamptz NN`; `effective_to timestamptz NULL`. | `UNIQUE (catalog_item_id, version_no)`. RLS `AGENCY \| SYSTEM` only chống rò BOPLA `default_unit_cost` sang `CLIENT` (`AUD-W3-H05`); đổi giá/phạm vi luôn sinh version mới bất biến. |
| `Quotes` | `Nhóm A` | 12 cột lõi `Nhóm A`; `quote_code varchar(64) NN`; `origin_kind enum(DEAL\|CONTRACT_RENEWAL\|PROJECT_CHANGE_REQUEST\|CUTOVER_EXCEL_IMPORT) NN`; `source_mode enum(LIVE\|CUTOVER_INFLIGHT) NN`; `suppress_automation_on_cutover boolean NN DEFAULT false`; `business_model enum(B2B\|B2C) NN`; `deal_id uuid NULL`; `parent_contract_id uuid NULL`; `project_cr_id uuid NULL`; `account_id uuid NULL`; `buyer_contact_id uuid NULL`; `owner_id uuid NN`; `original_created_by_id uuid NN`; `current_revision_id uuid NULL`; `accepted_revision_id uuid NULL`; `brief_ref jsonb NULL`; `brief_snapshot_summary jsonb NULL`; `benefit_grant_token varchar(96) NULL`; `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'`; `active_legal_hold_ids uuid[] NN DEFAULT '{}'`. | `UNIQUE (tenant_id, quote_code)`; `CHECK ((business_model = 'B2B' AND account_id IS NOT NULL) OR (business_model = 'B2C' AND account_id IS NULL AND buyer_contact_id IS NOT NULL))` (`U05`, `GM3-02`). `Renewal PA-A` cho phép `origin_kind = 'CONTRACT_RENEWAL'` với `parent_contract_id NN, deal_id = NULL`. `TransferQuoteOwnership` chỉ đổi `owner_id`, giữ `original_created_by_id`. |
| `Quote_Revisions` | `Nhóm A Content-Immutable` (`INV-27`) | 12 cột lõi `Nhóm A`; `quote_id uuid NN`; `revision_number int NN`; `is_binding_offer boolean NN`; `status enum(DRAFT\|PENDING_APPROVAL\|APPROVED\|SENT\|ACCEPTED\|REJECTED\|EXPIRED\|SUPERSEDED\|CANCELLED) NN`; `dispatch_status enum(NOT_SENT\|QUEUED_OUTBOX\|DISPATCH_ACCEPTED\|DELIVERED\|FAILED_DELIVERY) NN DEFAULT 'NOT_SENT'`; `currency_code char(3) NN`; `tax_basis enum(NET_EXCL_TAX\|GROSS_INCL_TAX) NN DEFAULT 'NET_EXCL_TAX'`; `valid_until timestamptz NULL`; `cost_basis_status enum(VERIFIED\|PARTIAL_MANUAL\|UNKNOWN) NN`; `agency_acquisition_cost_ref jsonb NULL`; `benefit_grant_token varchar(96) NULL`; `agency_service_subtotal numeric(18,2) NN`; `agency_service_discount_total numeric(18,2) NN`; `agency_service_tax_total numeric(18,2) NULL`; `agency_service_grand_total numeric(18,2) NN`; `agency_service_cost_total numeric(18,2) NULL`; `agency_gross_margin_amount numeric(18,2) NULL`; `agency_margin_pct numeric(8,4) NULL`; `client_media_pass_through_amount numeric(18,2) NN`; `media_funding_mode enum(NOT_APPLICABLE\|CLIENT_DIRECT_PAY\|AGENCY_PREPAID\|AGENCY_POSTPAID_EXPOSED) NN`; `client_outcome_kpis_json jsonb NN`; `signer_contact_id uuid NULL`; `subject_hmac_sha256 char(64) NULL`; `hmac_key_version varchar(30) NULL`; `pdf_asset_version_id uuid NULL`; `reserved_contract_id uuid NULL`; `content_sha256 char(64) NULL`; `redacted_content_sha256 char(64) NULL`; `redacted_deletion_ledger_ids uuid[] NN DEFAULT '{}'`; `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'`; `privacy_redaction_count int NN DEFAULT 0`; `privacy_redacted_at timestamptz NULL`; `active_legal_hold_ids uuid[] NN DEFAULT '{}'`. | `UNIQUE (quote_id, revision_number)`. Sau khi rời `DRAFT`, toàn bộ cấu trúc tiền & nội dung bất biến. `dispatch_status` tách bạch khỏi `status = SENT` (`INV-06`). Áp dụng **`INV-27`** trên `Lane 3` với `SELECT ... FOR UPDATE`: đối chiếu `subject_hmac_sha256`, giữ nguyên `content_sha256` gốc, tính lại `redacted_content_sha256`. |
| `Quote_Lines` | `Nhóm A Content-Immutable` | 12 cột lõi `Nhóm A`; `quote_revision_id uuid NN`; `line_order int NN`; `catalog_version_id uuid NULL`; `line_category enum(SERVICE\|PRODUCTION\|MEDIA_PASS_THROUGH) NN`; `economic_scope enum(AGENCY_SERVICE_ECONOMICS\|CLIENT_MEDIA_PASS_THROUGH) NN`; `title varchar(255) NN`; `qty numeric(18,4) NN`; `unit_name varchar(64) NN`; `unit_price numeric(18,4) NN`; `discount_amount numeric(18,2) NN DEFAULT 0`; `cost_unit_snapshot numeric(18,4) NULL`; `tax_code_ref varchar(64) NN`; `tax_rate_snapshot numeric(8,6) NULL`; `line_net_amount numeric(18,2) NN`; `line_tax_amount numeric(18,2) NULL`; `line_gross_amount numeric(18,2) NN`; `ai_verification_state enum(HUMAN_VERIFIED\|AI_UNVERIFIED) NN DEFAULT 'HUMAN_VERIFIED'`. | Khóa theo `Quote_Revisions`: `qty numeric(18,4)` đồng nhất toàn kho (`L01`); cấm trộn >1 `currency_code`, cấm trộn cost vào DTO nếu thiếu `FINANCIAL_COST_READ` (`BOPLA`). |
| `SOW_Drafts` | `Nhóm A Content-Immutable` (`INV-27`) | 12 cột lõi `Nhóm A`; `quote_revision_id uuid NN`; `goal_and_baseline_text text NULL`; `deliverables_json jsonb NN`; `schedule_summary_json jsonb NN`; `revision_quota int NULL`; `acceptance_criteria_text text NULL`; `client_inputs_required text NULL`; `exclusions_text text NULL`; `stakeholder_matrix_json jsonb NN`; `payment_terms_summary text NULL`; `signer_contact_id uuid NULL`; `subject_hmac_sha256 char(64) NULL`; `hmac_key_version varchar(30) NULL`; `content_sha256 char(64) NULL`; `redacted_content_sha256 char(64) NULL`; `redacted_deletion_ledger_ids uuid[] NN DEFAULT '{}'`; `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'`; `privacy_redaction_count int NN DEFAULT 0`; `privacy_redacted_at timestamptz NULL`; `active_legal_hold_ids uuid[] NN DEFAULT '{}'`. | `UNIQUE (quote_revision_id)`. Khi `M20.SubjectErasureExecuted` chạy trên `Lane 3` với `SELECT ... FOR UPDATE`, đối chiếu `subject_hmac_sha256` & ẩn danh người liên hệ trong `stakeholder_matrix_json` ngoài Legal Hold, giữ `content_sha256` gốc & cập nhật `redacted_content_sha256`. |
| `Quote_Approval_Dimensions` | `Nhóm A` | 12 cột lõi `Nhóm A`; `quote_revision_id uuid NN`; `dimension_code enum(DIM_PRICE_DISCOUNT\|DIM_MARGIN_COST\|DIM_PAYMENT_TERMS\|DIM_SCOPE_EXCLUSIONS\|DIM_KPI_LIABILITY) NN`; `dimension_status enum(NOT_REQUIRED\|PENDING\|APPROVED\|REJECTED\|INVALIDATED_BY_NEW_REV) NN`; `approval_request_id uuid NULL`; `carried_from_revision_id uuid NULL`; `risk_diff_hash char(64) NN`; `decided_by uuid NULL`; `decided_at timestamptz NULL`; `decision_reason_redacted text NULL`. | `UNIQUE (quote_revision_id, dimension_code)`. Ở `SL04` gom các chiều kích hoạt trỏ chung về `1` `approval_request_id` trên `M23-F04` (`GM3-07`); `Maker != Checker` khi `TEAM` mode (`INV-22`). |
| `Quote_Acceptance_Evidences` | `Nhóm C Append-Only` (`Redact-Before-Insert`) | `id uuid PK`; `tenant_id uuid NN`; `workspace_id uuid NN`; `branch_id uuid NN`; `legal_entity_id uuid NN`; `business_line_id uuid NN`; `quote_id uuid NN`; `quote_revision_id uuid NN`; `decision enum(ACCEPTED\|REJECTED\|BLOCKED_EXPIRED) NN`; `channel enum(PORTAL_CLIENT\|SIGNED_PDF_SCAN\|EMAIL_APPROVAL) NN`; `signer_contact_id uuid NULL`; `c01_authority_check_ref varchar(128) NN`; `evidence_asset_version_id uuid NULL`; `client_executed_at timestamptz NN`; `recorded_at timestamptz NN`; `occurred_at timestamptz NN`; `received_at timestamptz NN`; `correlation_id uuid NN`; `expiry_validation_status enum(WITHIN_VALID_UNTIL\|EXPIRED_BLOCKED) NN`; `decision_note_redacted varchar(500) NULL`; `supersedes_evidence_id uuid NULL`; `idempotency_key varchar(128) NN`; `created_at timestamptz NN`; `created_by uuid NN`. | **Bảng bất biến `Nhóm C`:** đủ `occurred_at`, `received_at`, `correlation_id`; chỉ `INSERT` (`Redact-Before-Insert`), không chứa cột sửa/xóa bản ghi; index duy nhất `(tenant_id, quote_revision_id, idempotency_key)`. |
| `Quote_Lifecycle_Events` | `Nhóm C Append-Only` (`Redact-Before-Insert`) | `id uuid PK`; `tenant_id uuid NN`; `workspace_id uuid NN`; `branch_id uuid NN`; `legal_entity_id uuid NN`; `business_line_id uuid NN`; `quote_id uuid NN`; `quote_revision_id uuid NULL`; `event_type varchar(128) NN`; `actor_principal_id uuid NN`; `payload_redacted_json jsonb NN`; `correlation_id uuid NN`; `occurred_at timestamptz NN`; `received_at timestamptz NN`; `created_at timestamptz NN`; `created_by uuid NN`. | **Bảng bất biến `Nhóm C`:** nhật ký nguồn phát event qua `M23-F12` (`Lane 2`), tuyệt đối không chứa PII raw *(ở `SL04` cho phép tùy chọn ghi gộp vào `M23.Audit_Logs` theo `GM3-07`)*. |

---

### 4.3. Tham số & Chính sách Mở (`Open Parameters` — `7 cột GAP`)

Toàn bộ tham số định lượng thuộc **Luồng C v2 (`O02`, `DEP-02`, `O04`, `O06`)** đều được lưu dưới dạng `M23.Policy_Versions = DRAFT` theo cơ chế **`Fail-Closed`** (không chặn ký `Reviewed Conditional` thiết kế theo `GM3-01`; kèm **`Safe Default Pilot [PROPOSED]`** đã duyệt tại `GM3-08`, `DEC-20261122-WAVE3-GRILL-ME`).

| ID | Vấn đề chưa chốt | Giá trị mặc định Fail-Closed / Safe Default Pilot | Chủ sở hữu quyết định | Phạm vi ảnh hưởng (Module / Slice) | Tác động nếu chưa chốt | Hạn / Mức chặn |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-M07-01` | Tham số chính sách định lượng Luồng C v2 (`O02`, `DEP-02`): bảng mã thuế VAT theo `legal_entity_id`, ngưỡng chiết khấu theo vai trò, `min_margin_pct`, `default_validity_days`, `default_revision_quota`, SLA duyệt và `auto_accept_on_silence` | `M23.Policy_Versions = DRAFT (Fail-Closed)` tắt `Auto-Approve` (`0` chạm), nhưng nạp **`Safe Default Pilot [PROPOSED]` (`DEC-20261122-WAVE3-GRILL-ME`, `GM3-08`)**: báo giá chuẩn Catalog thỏa đồng thời `5` điều kiện (`discount_pct == 0%`, đúng `100%` đơn giá/điều khoản `Service_Catalog_Versions = ACTIVE`, đủ `cost_basis` không `UNKNOWN`, lịch thu chuẩn, `media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`) chỉ cần **`1` cấp `SALES_MANAGER` duyệt** (`Maker != Checker` tại `TEAM`); mọi ngoại lệ khóa cứng trình đa cấp `Finance + CEO`; `tax_code_ref = POLICY_DRAFT_UNSET`; `tax_basis = NET_EXCL_TAX`; `auto_accept_on_silence = false` (`GAP-M16-04`). | `CEO / Kế toán trưởng / Legal` | `M07` (`M07-F01/03/04/05`), `M08`, `M09`, `M23-F04/09` (`SL04–SL05`) | Báo giá chuẩn Catalog đi nhanh qua `1` cấp `Sales Manager`, còn báo giá chiết khấu/ngoại lệ đi duyệt đa cấp và chưa tự tính VAT chuẩn cho hóa đơn. | `Không chặn thiết kế (Fail-Closed; Blocking-GoLive SL04)` |
| `GAP-M07-02` | Chính sách Tài trợ `Media Pass-Through` theo `4` chế độ chuẩn (`NOT_APPLICABLE \| CLIENT_DIRECT_PAY \| AGENCY_PREPAID \| AGENCY_POSTPAID_EXPOSED`) & hạn mức tín dụng ứng trước (`O04`) | `Fail-Closed` (`GM3-02`): `CLIENT_DIRECT_PAY` cấm sinh mốc AR `MEDIA_PREFUND` tại `M08`/`M09`; `AGENCY_PREPAID` bắt buộc thu tạm ứng trước chạy; mọi dòng gắn `AGENCY_POSTPAID_EXPOSED` (`O04 = DRAFT`) bắt buộc kích hoạt `DIM_PAYMENT_TERMS` trình `Finance + CEO` duyệt tường minh. | `Finance / CFO / CEO` | `M07-F02/04`, `M08`, `M09`, `M17` (`SL04–SL05`) | Vẫn tạo được Quote `CLIENT_DIRECT_PAY`/`AGENCY_PREPAID`, nhưng mọi trường hợp Agency ứng tiền Media (`AGENCY_POSTPAID_EXPOSED`) bị chặn nếu thiếu duyệt `Finance + CEO`. | `Không chặn thiết kế (Fail-Closed; Blocking-GoLive SL04–SL05)` |
| `GAP-M07-03` | Checklist bằng chứng chấp thuận ngoại tuyến (`EMAIL_APPROVAL` / `SIGNED_PDF_SCAN`) & chuẩn DPA/Portal client confirmation (`O06`) | `Fail-Closed`: ở `SL04` hoãn UI ký Quote trên `PORTAL_CLIENT` sang `SL06+` (`GM3-07`), yêu cầu `evidence_asset_version_id CLEAN` (`M23-F07`) + kiểm `C01-P03` (`CLIENT_APPROVER \| DECISION_MAKER` cho B2B) hoặc `C01-P02` (`VERIFIED` cho B2C `U05`) + chặn tải tắt ngoài `C20 §2.4 EvaluateAssetDownloadPrivacyGate`. | `Legal / Sales Ops / Tech Lead` | `M07-F05/06`, `M01`, `M20`, `M23` (`SL04`) | Yêu cầu Sales đính kèm file bằng chứng scan/email `CLEAN` và đối soát quyền `M01` cho mọi quyết định chấp thuận ở `SL04`. | `Không chặn thiết kế (Fail-Closed; Blocking-GoLive SL04)` |
| `GAP-M07-04` | Ánh xạ chi tiết `SOW_Drafts` sang `M16.Deliverables` khi mở dự án & chuẩn tiêu thụ `brief_ref` / `brief_snapshot_summary` từ `M15` | Đã khóa schema `brief_ref` (`{brief_id, brief_version_sha256}`) & `brief_snapshot_summary` (`jsonb` object) qua `C15-P01` & `CR-20261122-M15-CAMPAIGN-ALIGNMENT` ở `Wave 4` (`nullable` trên `Quotes`); giữ `deliverables_json` có cấu trúc cho `M08/M16`. | `BA / PM Delivery / Product Owner` | `M07`, `M08`, `M15` (`Wave 4 — Synced`), `M16` (`SL05–SL06`) | Không chặn `SL04` tạo/duyệt/gửi Quote; phần ánh xạ chi tiết `SOW_Drafts -> M16.Deliverables` hoàn tất khi cắt Slice ở `Wave 6`. | `Non-Blocking SL04 (M15 Brief Synced)` |

---

### 4.4. Lệnh Nội bộ & Bề mặt Contract

- **Bề mặt Public Contract:** Chi tiết đầy đủ `6` cổng (`C07-P01`..`C07-P06`, gồm quyền đọc `C07-P01` khóa cứng `MASKED_BY_BOPLA` cho [C06](../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md) và tra cứu phân tách `4` rổ kinh tế cho [C18](../contracts/M18-METRIC-FACTS-EXPORT.md)), `JSON Schema`, ví dụ, danh sách `6` Published Events và `10` nhóm Subscribed Events nằm tại [`M07-QUOTE-COMMITMENT.md` (`C07`)](../contracts/M07-QUOTE-COMMITMENT.md).
- **Lệnh & API Nội bộ của `M07` (không xuất khẩu trực tiếp sang DB module khác):**
  - `POST /v1/catalog/items` & `POST /v1/catalog/items/{id}/versions` (`M07-F01` — quản lý version Catalog `Nhóm B-Agency-Catalog`).
  - `POST /v1/quotes` & `PUT /v1/quotes/{quote_id}/revisions/{rev_id}/draft` (`M07-F02`, `M07-F03` — hỗ trợ `Quick Estimate` và `Binding Draft` + Auto-fill SOW `1` chạm từ Catalog; khi Báo giá bán mới `NEW_BUSINESS` đính kèm `benefit_grant_token`, bắt buộc gọi đồng bộ **`C05-P04 (operation = 'VERIFY_AND_BIND_BENEFIT_TOKEN')`** truyền `quote_id` để chống dùng trùng token giữa `2` Báo giá cho cả `Referral P1` & `Loyalty P2`, vẫn đi qua `DIM_PRICE_DISCOUNT -> M23-F04 QUOTE_DISCOUNT_EXCEPTION` theo `GM5-03`).
  - `POST /v1/quotes/{quote_id}/revisions/{rev_id}/submit-approval` (`M07-F04` — chạy chấm điểm 5 chiều, áp `Safe Default Pilot` `GM3-08` & gom `1` phiếu `M23-F04` ở `SL04` `GM3-07`).
  - `POST /v1/quotes/{quote_id}/revisions/{rev_id}/send` (`M07-F05` — ghi `M03` / `C19-P02` trong cùng DB Tx `INV-06` kèm `dispatch_status`, bắn mạng theo `INV-26`).
  - `POST /v1/quotes/{quote_id}/revisions/{rev_id}/customer-decision` (`C07-P04`), `POST .../revalidate-or-supersede` (`C07-P05`).

---

### 4.5. Ma trận Phân quyền, Phạm vi & Che trường (`BOPLA Server DTO Masking`)

Kiểm soát truy cập thực thi ở **2 lớp**: (1) **`M14` RLS/ACL (`C14 §2.2 EvaluateAccessDecision` + `C14 §2.1 BindDbTransactionContext`)** gắn đủ **`6` GUC `SET LOCAL`** (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) đối chiếu **`5` cột scope cơ sở** (`tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`) + `Entity_Team_Grants`, và (2) **BOPLA Server DTO Field Masking** loại bỏ thuộc tính nhạy cảm ở tầng API trước khi trả HTTP response.

| Vai trò nghiệp vụ (Role) | Phạm vi dữ liệu (Scope) | Hành động được phép (Action) | Trường che & Kiểm soát Server DTO (BOPLA / Masking / Non-Disclosure) |
| :--- | :--- | :--- | :--- |
| `AGENCY_SALES` | Quotes sở hữu (`owner_id`) hoặc được share theo `branch_id` / `Entity_Team_Grants`; đọc `Catalog` (`AGENCY`) | Tạo/Sửa `Draft` (`B2B`/`B2C`), Auto-fill SOW, `Submit`, `Send`, `Revalidate`, `Tạo Rev N+1`, Nộp bằng chứng Scan/Email | **Che tại Server DTO** nếu thiếu `FINANCIAL_COST_READ`: loại bỏ `cost_unit_snapshot`, `agency_service_cost_total`, `agency_gross_margin_amount`, `agency_margin_pct` (`cost_visibility = MASKED_BY_BOPLA`). **Cấm tự duyệt** (`Maker == Checker` `INV-22`). |
| `SALES_MANAGER` | Toàn Quotes trong `workspace_id` / `branch_id` quản lý | Xem full, duyệt `DIM_PRICE_DISCOUNT` & duyệt Fast-Path `1` cấp cho báo giá chuẩn Catalog (`Safe Default Pilot` `GM3-08`), trả sửa | Xem giá bán & chiết khấu; chỉ xem `cost/margin` khi được gán quyền `FINANCIAL_COST_READ`. Bị chặn tự duyệt Quote do chính mình tạo trong `TEAM` mode (`INV-22`). |
| `DELIVERY_PM` | Quotes thuộc `business_line_id` phụ trách hoặc được mời phối hợp SOW | Xem/Góp ý `SOW_Drafts`, duyệt `DIM_SCOPE_EXCLUSIONS`, phát `C07-P03` từ `M16 CR` | **Che tại Server DTO** giá vốn/biên lợi nhuận trừ khi có quyền `FINANCIAL_COST_READ`; không tự sửa giá bán/chiết khấu ngoài phần SOW được phân công. |
| `FINANCE_ACCOUNTING` | Toàn `legal_entity_id` thuộc quyền (`AGENCY`) | Quản lý `Catalog` (`M07-F01`), nhập cost baseline, duyệt `DIM_MARGIN_COST`, `DIM_PAYMENT_TERMS` (`AGENCY_POSTPAID_EXPOSED`) | Xem full 4 rổ tiền, `cost_unit_snapshot`, `default_unit_cost`, `margin`, `tax_code_ref`, `tax_basis`. **Không tự ý sửa giá/nội dung chào bán trong Quote đang `PendingApproval`** mà phải trả về `Draft` (`Master L784`). |
| `CEO_OWNER` | Toàn Tenant / Legal Entity (`AGENCY`) | Xem toàn bộ báo giá & tổng hợp 4 rổ tiền; duyệt mọi ngoại lệ cấp cao / `DIM_KPI_LIABILITY` | Xem đầy đủ `cost/margin` (`FINANCIAL_COST_READ`). Nếu ở chế độ `SOLO_PILOT` được phép self-approve phải gắn cờ audit & cảnh báo (`INV-22`). |
| `PORTAL_CLIENT` | Chỉ `Quote_Revision` đang `SENT` hoặc `ACCEPTED` thuộc `account_id` (`C01-P03`: `CLIENT_APPROVER \| DECISION_MAKER`) hoặc `buyer_contact_id` (`B2C C01-P02 VERIFIED`); **bị RLS chặn cứng `100%` khỏi `Service_Catalog_Items/Versions` (`Nhóm B-Agency-Catalog`)** | Xem PDF Quote/SOW qua `C20 §2.4`, gọi `C07-P04` qua `SECURITY DEFINER` Write Port *(UI ký Portal hoãn sang `SL06+` theo `GM3-07`)* | **Tuyệt đối che 100% ở cả RLS lẫn Server DTO:** cấm truy xuất `default_unit_cost` trên Catalog; loại bỏ hoàn toàn `cost_unit_snapshot`, `agency_service_cost_total`, `agency_gross_margin_amount`, `agency_margin_pct`, `cost_basis_status`, `Quote_Approval_Dimensions`, ghi chú nội bộ và `agency_acquisition_cost_ref`. |
| `TECH_ADMIN` | Hạ tầng Tenant (`SL01`) | Cấu hình connector/feature flag `M23`; không xem báo giá kinh doanh trừ `Break-glass` | Không có quyền đọc `Quote_Revisions` / `cost` / `SOW` thương mại mặc định (`Master L1048`); truy cập khẩn cấp phải qua `M23-F03` `TTL` ngắn + `Maker != Checker`. |

---

## 5. UI/operations

### 5.1. Danh sách Màn hình & 4 Trạng thái UI Chuẩn

| Màn hình | Bề mặt | `Empty / Policy-Draft` | `Loading` | `Error / Conflict` | `Permission Denied / BOPLA` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Danh mục Dịch vụ (`Catalog`)** | Web Backoffice (`AGENCY` only: `Sales/Finance/Delivery`) | Hiện banner hướng dẫn tạo gói dịch vụ + cảnh báo nếu Policy Thuế `O02 = DRAFT`. | Skeleton bảng danh mục (`<= 2s` `NFR`). | Hiện lỗi `400/409` khi đụng khoảng ngày hiệu lực version. | Khóa cứng `Nhóm B-Agency-Catalog` (`PORTAL_CLIENT` không truy cập được); ẩn nút Tạo/Sửa với role chỉ đọc. |
| **Quote & SOW Editor (`2-Step` + `1-Click Auto-fill`)** | Web Backoffice (`Sales/PM`) | Banner `"Chế độ Quick Estimate chưa ràng buộc"` khi chưa nhập SOW; nút `"Auto-fill SOW 1 chạm từ Catalog"`; nhắc bổ sung giá vốn nếu `cost = Unknown`. | Skeleton `4` rổ tiền & bảng dòng. | **`409 REVISION_STALE`** hiện dialog so sánh Diff và **giữ nguyên bản nháp đang gõ trên màn hình** (không xóa form). | Sales không có `FINANCIAL_COST_READ` thấy badge `"Cost/Margin được bảo vệ theo BOPLA"`; cấm render nút Approve cho chính Maker. |
| **Approval Diff Inbox (`SL04` Consolidated)** | Web (`M23-F04` + Drawer `M07`) | Hiện `"Không có Quote chờ duyệt"` hoặc badge `"Safe Default Pilot: 1 cấp Sales Manager"` / `"Ngoại lệ: Duyệt đa cấp Finance + CEO"`. | Loading diff rủi ro (`1` phiếu gộp gắn tag chiều kích hoạt ở `SL04`). | Hiện `403 Maker == Checker` hoặc `409 REVISION_STALE` kèm nút tải lại Revision mới nhất. | Người duyệt chỉ bấm Approve/Reject trong phạm vi thẩm quyền; tuyệt đối không có nút `Bulk Approve` (`INV-25`). |
| **Customer Portal Quote View *(UI Ký hoãn sang `SL06+`)* ** | External Portal (`PORTAL_CLIENT`) | Thông báo `"Chưa có báo giá đang hiệu lực hoặc bản cũ đã được thay thế (Superseded)"` *(ở `SL04` ưu tiên Sales nộp Scan/Email `CLEAN` theo `GM3-07`)*. | Skeleton bản chào giá & PDF viewer (`C20 §2.4`). | Quá hạn `valid_until` khóa nút `Accept` và hiện banner `"Báo giá đã hết hiệu lực — liên hệ Sales Revalidate"`. | **Không bao giờ hiển thị hoặc truyền qua mạng các trường `cost/margin`, `Catalog`, `Approval` nội bộ** (`BOPLA`); sai `C01-P03`/`C01-P02` khóa quyền ký. |

### 5.2. Kiểm toán Progressive Disclosure (`2` Tầng Giao diện & Auto-fill SOW `1` Chạm — Giảm Ma sát `RSK-02`)

- **Nguyên tắc thiết kế `Progressive Disclosure` & `GM3-07`:** Tách dứt khoát giữa bước thăm dò nhanh và bước phát hành ràng buộc pháp lý nhằm tránh ép Sales điền `30+` trường ngay khi khách mới hỏi giá sơ bộ, nhưng vẫn khóa cứng `100%` kỷ luật SOW trước khi trình duyệt/gửi (`BR03`):
  1. **Tầng 1 — Quick Estimate (`<= 5` trường lõi):** `Deal + Account (B2B) hoặc Buyer Contact (B2C U05)`, `Currency (1 loại/Revision)`, `Danh sách dịch vụ dự kiến`, `Tổng ngân sách/Phí ước tính`, `Ghi chú sơ bộ`. Tạo `Quote_Revision` với cờ `is_binding_offer = false`, gắn watermark **`ESTIMATE_ONLY — NOT A BINDING OFFER`** (`Master L760`), **không cho gọi `SubmitForApproval` hay `SendApprovedQuoteOffer`**.
  2. **Tầng 2 — Binding Quote & SOW (`Full Governance` + Auto-fill `1` Chạm):** Khi Sales bấm `"Nâng cấp thành Báo giá chính thức"`, nút **`Auto-fill SOW 1 chạm từ Catalog`** tự động điền `deliverables_json`, `default_revision_quota`, `exclusions_text` từ `Service_Catalog_Versions.sow_template_json` sang `SOW_Drafts` (Sales chỉ chỉnh phần biến thiên), mở 3 tab có cấu trúc: `(a) 4 Rổ tiền, tax_basis & 3 Nhóm dòng + 4 Media Funding Mode`, `(b) Dự thảo SOW 5 phần bắt buộc`, `(c) Signer Contact (M01 B2B/B2C) & Valid Until`.

### 5.3. Biểu mẫu & Biến Trộn (`Templates & Merge Variables` — `M23-F11`)

- Kết xuất `Quote PDF`, `SOW PDF` và mẫu tin gửi Offer (`Email` / `Zalo` trong `M03` / `C19`) sử dụng từ điển biến tập trung **`M23-F11`** với **cổng kiểm tra trước kết xuất (`Pre-Render Variable Gate`)**:
  - **Cấm trộn giá trị `NULL`:** Mọi biến bắt buộc (`{{quote_code}}`, `{{legal_entity_name}}`, `{{currency_code}}`, `{{valid_until_formatted}}`, `{{agency_service_grand_total}}`, `{{sow_exclusions}}`, `{{sow_revision_quota}}`) nếu `NULL` hoặc rỗng đều bị chặn render với mã lỗi `422 TEMPLATE_VARIABLE_MISSING`, không được in chữ `"null"`, `"undefined"`, hoặc số tiền trống.
  - **Chặn tên tạm `"Provisional #..."` (`M01` guard):** Nếu `signer_contact_id`, `buyer_contact_id` (`B2C`) hoặc `Account` (`B2B`) vẫn mang tên placeholder chưa chuẩn hóa (`Provisional #...`) từ kênh Chat/Inbound, hệ thống chặn xuất bản Offer/PDF ràng buộc và nhắc Sales chuẩn hóa Contact trên `M01` trước khi gửi.
  - **Bảo toàn Template Version:** PDF sau khi duyệt/gửi được lưu thành `Asset_Version` bất biến (`M23-F07`) kèm `content_sha256` để khách tải xuống qua `C20 §2.4` luôn khớp 100% bản đã duyệt, không render động lại từ Template bị sửa về sau.

### 5.4. Freshness, Runbook & Cảnh báo Vận hành

- **Freshness (`M24-F06`):** Read Model tìm kiếm Quote (`Command_Palette_Index` / Quote Board) cập nhật bất đồng bộ `< 5s` sau event `M07.*` qua Outbox `Lane 2`, luôn kèm `permission_version` (`INV-25`) và **tuyệt đối không bao giờ dùng Read Model làm nguồn kiểm tra ghi/phê duyệt**.
- **Runbook sự cố gửi Offer (`INV-06` + `INV-26`) & Export PDF:**
  - `Quote_Revisions.dispatch_status` hiển thị tách bạch tiến trình gửi thực tế (`QUEUED_OUTBOX -> DISPATCH_ACCEPTED -> DELIVERED | FAILED_DELIVERY`) khỏi `status = SENT`. Nếu Worker `M03`/`M19` crash khi `http_attempted_at IS NOT NULL`: chuyển `UNKNOWN_OUTCOME`, UI cảnh báo Sales `"Đang kiểm tra kết quả gửi từ nhà cung cấp — không bấm gửi lại trước khi đối soát"` (`INV-26`, 8 nhánh Reaper).
  - Nếu `M23-F07` báo PDF scan `INFECTED` / `FAILED`: cách ly tự động file đính kèm `Quote_Acceptance_Evidences` / `Quote_Revisions`, chặn `Download Gateway SEC03` (`C20 §2.4 EvaluateAssetDownloadPrivacyGate`) và cảnh báo Ops/Security.

---

## 6. Migration và gate

### 6.1. Kế hoạch Migration, Cutover Nghiệp vụ Dở dang & Ma trận Cắt gọn `MVP Thin-Slice SL04 (PG-First)` (`GM3-07`, `GM3-08`)

- **Database & RLS Migration (`SL04`):**
  - Giữ nguyên đặc tả **`Schema-Complete` (`9` bảng tại `§4.2` theo `INV-15`)** nhưng triển khai cắt gọn **`9 -> 7–8` bảng active** trên **`1` cụm Managed PostgreSQL chung (`PG-First`, `GM-07`, `GM3-07`)**; áp dụng RLS theo **`6` biến phiên GUC `SET LOCAL`** của `C14 §2.1 BindDbTransactionContext` đối chiếu **`5` cột scope cơ sở** (`tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`), khóa `Nhóm B-Agency-Catalog` (`app.current_workspace_type IN ('AGENCY', 'SYSTEM')`) cho `Service_Catalog_Items/Versions`, và lọc trường BOPLA ở Server DTO.
  - Bật `FeatureFlag M07_QUOTE_GATE_ENABLED` theo lộ trình `OFF -> SHADOW -> PILOT -> ON` (`M23-F09`):
    - **`OFF / SHADOW` (`SL03` Legacy):** `M02` vẫn cho phép chốt Deal `WON` theo `FAST_TRACK_APPROVED` (`GM-09B`).
    - **`ON` (`SL04` Live — `BLK-M07-04`):** Khóa cứng `FAST_TRACK_APPROVED` trên **toàn bộ `Deal OPEN`** (cả `B2B` lẫn `B2C U05` bắt buộc phải có `M07.QuoteAccepted` mới được `WON` ở `M02`); đồng thời áp dụng **Cơ chế Grandfathering** cho các Deal đã chuyển `WON (FAST_TRACK_APPROVED)` trước thời điểm bật Flag đi thẳng sang `M08` mà không bị lỗi hồi tố (trừ khi thực thi `ReopenDealWon` thì phải đi lại qua `M07`).
- **In-flight Business Cutover (`CUTOVER_INFLIGHT` — Nạp Báo giá & SOW Dở dang từ Excel):**
  - Trước giờ cắt chuyển `M07_QUOTE_GATE_ENABLED = ON`, cho phép Sales Ops/Finance nạp danh sách báo giá & SOW đang thương thảo dở dang từ file Excel chuẩn hóa qua `C07-P03 (origin_kind = 'CUTOVER_EXCEL_IMPORT', source_mode = 'CUTOVER_INFLIGHT')`.
  - Mọi bản ghi `CUTOVER_INFLIGHT` **mặc định đặt `suppress_automation_on_cutover = true`** để tuyệt đối không kích hoạt gửi Email/Zalo hàng loạt tới khách hàng cũ; những dòng thiếu chứng từ giá vốn gắn `cost_basis_status = 'UNKNOWN'` và vẫn phải qua duyệt tay trước khi phát hành chính thức.
  - Gắn nhãn `source_mode = 'CUTOVER_INFLIGHT'` để `M18` (`C18`) tách riêng khỏi KPI tỷ lệ chuyển đổi và chu kỳ bán hàng `LIVE`.
- **Ma trận Cắt gọn `MVP Thin-Slice SL04 (PG-First)` (`9 -> 7–8` Bảng Active — `GM3-07`) & `Safe Default Pilot` (`GM3-08`):**
  - **Giữ Active ở `SL04` (`8` bảng, hoặc `7` bảng khi dùng `M23.Audit_Logs`):** `Service_Catalog_Items` (`AGENCY`-only), `Service_Catalog_Versions` (`AGENCY`-only), `Quotes` (`B2B/B2C U05` + `Renewal PA-A`), `Quote_Revisions` (`4` rổ tiền, `4` `media_funding_mode`, `tax_basis`, `dispatch_status`), `Quote_Lines` (`qty numeric(18,4)`), `SOW_Drafts` (Auto-fill `1` chạm từ Catalog), `Quote_Acceptance_Evidences` (`EMAIL_APPROVAL` / `SIGNED_PDF_SCAN` `CLEAN` + `C01-P03`/`C01-P02`), `Quote_Approval_Dimensions` *(đơn giản hóa gom `1` phiếu `M23-F04`/revision)*; tùy chọn dùng `M23.Audit_Logs` + `M23-F12 Internal_Outbox_Events` thay cho tạo vật lý riêng `Quote_Lifecycle_Events` ở `SL04` (`7` bảng active).
  - **Nạp sẵn `Safe Default Pilot [PROPOSED]` (`DEC-20261122-WAVE3-GRILL-ME`, `GM3-08`):** Báo giá chuẩn Catalog thỏa đồng thời `5` điều kiện (`discount_pct == 0%`, đúng `100%` đơn giá/điều khoản `Service_Catalog_Versions = ACTIVE`, đủ `cost_basis` không `UNKNOWN`, lịch thu chuẩn, `media_funding_mode <> 'AGENCY_POSTPAID_EXPOSED'`) chỉ cần **`1` cấp `SALES_MANAGER` duyệt** (`Maker != Checker` tại `TEAM`), giảm ma sát vận hành `RSK-02` trong khi chờ phản hồi `Luồng C v2`.
  - **Hoãn sang `SL06+ / Wave 4+` (`Feature Flag = OFF`):** (1) Hoãn **5-bucket SHA-256 diff carry-forward** & tách `5` phiếu `M23-F04` song song (`ENABLE_M07_GRANULAR_5DIM_DIFF_P1 = OFF` — ở `SL04` gom `1` phiếu `M23-F04`/revision gắn tag chiều kích hoạt); (2) Hoãn **UI ký Quote trực tiếp trên `PORTAL_CLIENT`** sang `SL06+` (`ENABLE_M07_PORTAL_QUOTE_ACCEPT_UI_P1 = OFF` — ở `SL04` dùng chứng từ `EMAIL_APPROVAL`/`SIGNED_PDF_SCAN` `CLEAN`); (3) Đa ngoại tệ quy đổi tỷ giá trên cùng 1 Quote (`SL05+`), nhà cung cấp e-Sign CA ngoài, `M15` Brief Sync (`Wave 4`), `M06` AI auto-drafting.
  - **DR & Backup Restore (`ADR-007`, `INV-27`):** Sau khi khôi phục backup, chạy `VerifyPostRestoreComplianceGate` (`C20 §2.3`), tái đối chiếu bảng `M20.Deletion_Ledger` để thực thi scrub bù trên `Lane 3` (`SELECT ... FOR UPDATE`) theo `subject_hmac_sha256` & `erased_subject_refs[]` cho mọi `Quotes`, `Quote_Revisions` và `SOW_Drafts` nhằm không làm sống lại PII đã xóa hợp lệ.

---

### 6.2. Ma trận Khả năng Kiểm thử (`Test Applicability Matrix` — `10 cột`, `Not Run`)

> **Kỷ luật trạng thái (`Documentation-Only`):** Toàn bộ `Test ID` dưới đây là thiết kế kiểm chứng mục tiêu cho giai đoạn Code sau này; hiện tại chưa có mã nguồn/môi trường thực thi nên mọi dòng giữ nguyên **`Build = N/A (Docs-Only)`**, **`Actual = Not Run / No Repo`**, **`Status / Evidence = Not Run`**. Tuân thủ **`INV-28`**, mỗi kịch bản tranh chấp đều tách ca hợp lệ (`200 OK`) khỏi ca xung đột (`409 Conflict`).

| Mã test | Nguồn yêu cầu | Mục tiêu & Kịch bản kiểm thử | Severity | Applicability | Fixture / Vai trò / Precondition | Action & Kết quả kỳ vọng (HTTP & State) | Build | Actual | Status / Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `M07-T01` | `M07-F01`, `GM3-02` | Tạo mới & cập nhật `Service_Catalog_Versions` bất biến + kiểm RLS `Nhóm B-Agency-Catalog` chặn `PORTAL_CLIENT` | `P0` | `Applicable` | `FINANCE_ACCOUNTING` (`AGENCY`) vs `PORTAL_CLIENT` (`CLIENT`); Item `v1` có `default_unit_cost` đã chụp vào `Quote_Line` | (1) `FINANCE` tạo `v2` -> `201 Created`, `Quote_Line` cũ giữ giá `v1`; (2) `PORTAL_CLIENT` thử đọc Catalog -> RLS chặn cứng `0` dòng / `403 FORBIDDEN` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T02` | `M07-F01` | Phân loại nhóm phí Catalog & chặn thiếu nhóm | `P0` | `Applicable` | `FINANCE_ACCOUNTING` / `workspace_id`; Đang tạo `Service_Catalog_Version` | Gửi `default_line_category` rỗng hoặc ngoài enum `SERVICE/PRODUCTION/MEDIA_PASS_THROUGH` -> `400 VALIDATION_ERROR` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T03` | `M07-F02`, `UC05`, `ENTITY-L2767`, `GM3-02` | Tạo `Quick Estimate` vs `Binding Quote` cho cả `B2B` (`account_id NN`) và `B2C U05` (`account_id NULL, buyer_contact_id NN`) | `P0` | `Applicable` | `AGENCY_SALES` / `branch_id`; Deal B2B và Deal B2C mở tại `M02` (`C02-P04`) | Tạo nháp Estimate B2C (`201 Created`, `account_id=null, buyer_contact_id NN`) rồi `SubmitForApproval` thiếu SOW -> `422 INCOMPLETE_SOW_OR_UNVERIFIED_AI_FIELD` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T04` | `BR03`, `M07-F02`, `CR06`, `CEO-U20`, `GM3-07` | Auto-fill SOW `1` chạm từ Catalog, hoàn thiện `SOW_Drafts` đủ 5 phần bắt buộc & khóa theo Revision | `P0` | `Applicable` | `AGENCY_SALES` + `DELIVERY_PM`; Quote ở `DRAFT`, chọn gói `Service_Catalog_Version` có `sow_template_json` | Bấm Auto-fill SOW, kiểm đủ `deliverables_json`, `revision_quota`, `acceptance_criteria`, `client_inputs`, `exclusions` và Submit -> `200 OK` khóa SOW | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T05` | `M07-F02`, `DB04`, `BLK-M07-02`, `GM3-02` | Tách `4` rổ tiền `GLOSSARY.md` (`numeric`), `tax_basis = NET_EXCL_TAX`, `4` `media_funding_mode` & chặn trộn `>1` ngoại tệ / Revision (`SL04`) | `P0` | `Applicable` | `AGENCY_SALES` / `workspace_id`; `Quote_Revision` dùng `currency_code = VND` | (A) Thêm `SERVICE` + `MEDIA_PASS_THROUGH` (`CLIENT_DIRECT_PAY` / `AGENCY_PREPAID`) cùng `VND` -> `200 OK` tách Rổ 3 khỏi Rổ 2; (B) Thêm line `USD` -> `400 SINGLE_CURRENCY_PER_REVISION_REQUIRED` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T06` | `M07-F03`, `M07-AC01`, `RV18` | Thiếu giá vốn (`Unknown Cost`) không được hiển thị `margin = 100%` | `P0` | `Applicable` | `FINANCE_ACCOUNTING` / `workspace_id`; 1 dòng `SERVICE` thiếu `C14 §2.7` và cost thủ công | Tính toán giá & margin -> `200 OK`: `cost_basis_status = UNKNOWN`, `agency_gross_margin_amount = NULL`, `agency_margin_pct = NULL` (`Unknown`, không phải `100%`) | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T07` | `M07-F03`, `GLOSSARY.md` | Mẫu số doanh thu dịch vụ bằng `0` (`Media-only` phí `0đ`) | `P0` | `Applicable` | `FINANCE_ACCOUNTING` / `workspace_id`; Quote chỉ có `MEDIA_PASS_THROUGH = 500M`, `net = 0` | Chạy tính toán `M07-F03` -> `200 OK`: không chia 0, trả `agency_margin_pct = NULL` (`N/A`), Rổ 3 hiển thị `500M` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T08A` | `M07-F04`, `CONTRACT-L0266`, `CMO-U11`, `INV-28` | Duyệt hợp lệ (`200 OK`, gom `1` phiếu `M23-F04` ở `SL04`) & Cấm tự duyệt `Maker == Checker` (`INV-22`) | `P0` | `Applicable` | `SALES_MANAGER` / `FINANCE` / `AGENCY_SALES`; `Quote_Revision` `PENDING_APPROVAL` chế độ `TEAM`, `row_version = 3` | (1) `Maker` tự bấm approve -> `403 FORBIDDEN`; (2) `Checker` khác duyệt với `expected_row_version = 3` -> `200 OK` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T08B` | `M07-F04`, `WF03`, `INV-28` | Xung đột `409 REVISION_STALE` bảo toàn bản nháp UI khi trình duyệt đồng thời | `P0` | `Applicable` | `AGENCY_SALES` (2 tab song song); Tab A & B cùng đọc `Draft row_version = 2` | Tab A Submit (`row_version -> 3`, `200 OK`); Tab B bấm Save/Submit với `row_version = 2` -> `409 REVISION_STALE`, UI giữ nguyên input | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T09` | `M07-F03/04`, `GAP-M07-01`, `GM3-08` | `O02/DEP-02 = DRAFT`: kiểm `Safe Default Pilot` (`1` cấp `SALES_MANAGER` khi đủ `5` điều kiện) vs `Fail-Closed` đa cấp (`Finance + CEO`) khi vi phạm | `P0` | `Applicable` | `AGENCY_SALES` / `workspace_id`; Q1 chuẩn Catalog `0%` discount, `cost = VERIFIED`, `AGENCY_PREPAID`; Q2 có chiết khấu hoặc `cost = UNKNOWN` hoặc `AGENCY_POSTPAID_EXPOSED` | Cả Q1 & Q2 đều chặn `Auto-Approve` (`PENDING_APPROVAL`); Q1 sinh `1` phiếu chỉ cần `SALES_MANAGER` (`Maker != Checker`); Q2 khóa cứng trình đa cấp `Finance + CEO` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T10` | `M07-F05`, `WF-U02`, `INV-06`, `INV-26` | Gửi Quote qua `M03` (`C03-P03`) hoặc `C19-P02` **trong cùng DB Tx (`INV-06`)**, cập nhật `dispatch_status` & Reaper Crash Recovery | `P0` | `Applicable` | `AGENCY_SALES` / `workspace_id`; `Quote_Revision = APPROVED`, `PDF = CLEAN` | Gửi Offer -> commit nguyên tử `status = SENT, dispatch_status = QUEUED_OUTBOX` + bản ghi `C19-P02`; giả lập crash sau `http_attempted_at IS NOT NULL` -> Reaper chuyển `UNKNOWN_OUTCOME` không gửi lặp (`INV-26`) | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T11` | `M07-F05` | Chặn gửi khi `C20 §2.1` DNC `BLOCK`, `valid_until` hết hạn, Deal `ON_HOLD`, hoặc Template biến `NULL` / tên `"Provisional #..."` | `P0` | `Applicable` | `AGENCY_SALES` / `workspace_id`; Contact DNC hoặc `exclusions_text = NULL` hoặc Contact `"Provisional #99"` | Gọi `SendApprovedQuoteOffer` -> `422 COMPLIANCE_OR_TEMPLATE_BLOCKED`, không gọi `C03-P03` / `C19-P02` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T12A` | `M07-F06`, `M07-AC04`, `CR06`, `CEO-U04`, `INV-28` | Khách chấp thuận hợp lệ (`200 OK`, cả `B2B` lẫn `B2C U05`) & `M08` giữ chỗ `C07-P02` lần 1 / replay cùng key | `P0` | `Applicable` | `AGENCY_SALES` (nộp Scan `CLEAN`) + `M08`; `Quote_Revision = SENT`, `now() <= valid_until`, `C01-P03`/`C01-P02` đạt | (1) `C07-P04` Accept (`200 OK`); (2) `M08` gọi `C07-P02` key `K1` (`RESERVED_NEW`) rồi replay key `K1` -> `RESERVED_ALREADY_BY_SAME_KEY` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T12B` | `M07-F06`, `M07-AC04`, `INT09`, `INV-28` | Tranh chấp giữ chỗ đồng thời (`409 QUOTE_ALREADY_RESERVED`) | `P0` | `Applicable` | `M08` (2 worker song song); `Quote_Revision = ACCEPTED`, chưa ai reserve | 2 giao dịch `M08` gọi `C07-P02` đồng thời với `K1` != `K2` -> Giao dịch 1 `200 OK`; Giao dịch 2 **`409 QUOTE_ALREADY_RESERVED`** | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T13` | `M07-F06`, `M07-AC03` | Bẫy quá hạn hiệu lực `valid_until` chặn cả Customer Accept lẫn `M08` Reserve (`Revalidate`) | `P0` | `Applicable` | `AGENCY_SALES` / `M08`; `valid_until = 2026-11-18T12:00Z`, hiện tại `12:05Z` | Khách Accept hoặc `M08` gọi `C07-P02` sau `valid_until` -> **`422 REVALIDATE_REQUIRED`**, ghi log `EXPIRED_BLOCKED` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T14` | `M07-F06`, `BLK-M07-03`, `INT28`, `GM3-02` | Nộp scan PDF/Email chưa `CLEAN` hoặc sai thẩm quyền ký (`B2B` chỉ có role `BILLING` thiếu `CLIENT_APPROVER/DECISION_MAKER` trên `C01-P03`; `B2C` lệch `buyer_contact_id` / chưa `VERIFIED` trên `C01-P02`) | `P0` | `Applicable` | `AGENCY_SALES` / `workspace_id`; File `PENDING_SCAN`/`INFECTED` hoặc B2B Contact chỉ có role `BILLING` (`C01-P03`) | Gọi `C07-P04` (`SIGNED_PDF_SCAN`) -> `422 EVIDENCE_NOT_CLEAN_OR_UNVERIFIED` / `422 CONTACT_AUTHORITY_INVALID`, bảng evidence sạch | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T15A` | `M07-F07`, `BR03`, `CEO-U02`, `M07-AC02`, `U19`, `INV-28` | Tạo `Revision N+1` (`200 OK`): giữ nguyên bản `N`, hủy `100%` chấp thuận khách, xét lại chiều đổi (`INT08`) | `P0` | `Applicable` | `AGENCY_SALES` / `FINANCE`; `Rev 1` từng `ACCEPTED` (chưa reserve `M08`) | `C07-P05 (SUPERSEDE)` + sửa lịch thu trong `Rev 2` -> `200 OK`: `Rev 1` bất biến, chấp thuận cũ hủy `100%`, `Rev 2` xét lại **`DIM_PAYMENT_TERMS`** | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T15B` | `M07-F07`, `WF03`, `INV-28` | Cấm tạo `Revision N+1` bằng bản cũ (`409 REVISION_STALE`) hoặc sau khi `M08` đã khóa (`409 QUOTE_ALREADY_RESERVED`) | `P0` | `Applicable` | `AGENCY_SALES`; `Rev 1` đã supersede hoặc đã có `reserved_contract_id` | Gọi `C07-P05` với `row_version` cũ hoặc trên Quote đã reserve -> **`409 REVISION_STALE`** hoặc **`409 QUOTE_ALREADY_RESERVED`** | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T16` | `M07-F07`, `INT08`, `M07-AC02` | Kiểm chính xác map `5` chiều khi đánh giá `Rev N+1` so với `Rev N` (`Price`, `Margin`, `Terms`, `Scope`, `KPI`) | `P0` | `Applicable` | `SYSTEM` / Approvers; `Rev 1` từng duyệt cả `5` chiều | Sửa `exclusions_text` không đổi tiền -> hệ thống đánh dấu đúng `DIM_SCOPE_EXCLUSIONS = PENDING` (`CEO-U02`) | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T17` | `BLK-M07-04`, `GM3-02`, `CX-U11`, `U13`, `CX-U10`, `INT06` | Tạo Quote Gia hạn đi thẳng từ `M08-F06` (`Renewal PA-A`: `parent_contract_id NN, deal_id = null`) & Phụ lục CR (`M16.ProjectChangeRequestRaised`) qua `C07-P03` | `P0` | `Applicable` | `M16` / `M08` / `AGENCY_SALES`; Contract Active hoặc `M16 CR` `SCOPE_CHANGE` | Gọi `C07-P03` (`CONTRACT_RENEWAL, deal_id=null` hoặc `PROJECT_CHANGE_REQUEST`) lặp 2 lần -> tạo đúng `1` Quote `DRAFT` không cần `Lead NEW`, bỏ qua nếu là `DEFECT` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T18` | `BLK-M07-04`, `GM-09B` | `FeatureFlag M07_QUOTE_GATE_ENABLED = ON`: Grandfather Deal `WON (FAST_TRACK)` & khóa Deal `OPEN` | `P0` | `Applicable` | `M02` + `M07` + `M08`; Deal A `WON (FAST_TRACK_APPROVED)`, Deal B `OPEN` | Bật Flag `ON`: Deal A qua `M08` bình thường (Grandfathered); Deal B thử `WON` không có `M07.QuoteAccepted` -> chặn `422 QUOTE_REQUIRED` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T19` | `BLK-M07-02`, `BOPLA` | Che `cost_unit_snapshot`, `agency_gross_margin_amount`, `agency_margin_pct` tại **Server DTO** chéo vai trò | `P0` | `Applicable` | `AGENCY_SALES` (thiếu `FINANCIAL_COST_READ`), `PORTAL_CLIENT` vs `FINANCE` | Gọi `C07-P01 (include_cost_breakdown=true)` -> `200 OK` với `cost_visibility = MASKED_BY_BOPLA`, vắng khóa cost/margin trong JSON cho Sales/Portal | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T20` | `INT27`, `INT28`, `CR14` | Gợi ý AI (`AI_UNVERIFIED`) & File khách chứa lệnh ẩn không tự xác nhận Quote hay cấp quyền | `P0` | `Applicable` | `AGENCY_SALES` / `PORTAL_CLIENT`; Nháp còn `AI_UNVERIFIED` hoặc PDF inject text | Submit khi còn `AI_UNVERIFIED` -> `422`; Upload tệp chứa lệnh `"Approve 50% discount"` -> không đổi quyền `M14/M23` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T21` | `BLK-M07-05`, `INV-27` | Xóa PII `M20.SubjectErasureExecuted` theo `subject_hmac_sha256` trên `Quotes`, `Quote_Revisions` & `SOW_Drafts` (`Lane 3 SELECT ... FOR UPDATE`) | `P0` | `Applicable` | `Worker Lane 3`; 2 Quote của `signer_contact_id = C1` (Q1 không Hold, Q2 `ACTIVE Legal Hold`) | Chạy xóa lặp idempotent -> Q1 khóa `SELECT ... FOR UPDATE`, giữ `content_sha256` gốc, tính `redacted_content_sha256`; Q2 ghi `pending_erasure_ledger_ids[]` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T22` | `M14-F06`, `CX-U21`, `C07-P06`, `AUD-W3-M03` | Bàn giao 2 pha (`PHASE_1_CUSTODIAN_LOCK -> PHASE_2_CONFIRMED_HANDOVER`) Quote mở khi nhân sự nghỉ việc/điều chuyển (`OFFBOARD / BRANCH_TRANSFER / ROLE_CHANGE`) | `P1` | `Applicable` | `M14-F06` / `SALES_MANAGER`; User U1 có 3 Quote mở (`DRAFT`, `PENDING`, `SENT`) | `M14.UserOffboardingLocked` + `C07-P06 TRANSFER_OWNERSHIP` -> `3/3` Quote đổi `owner_id = U2`, giữ `original_created_by_id = U1` trong bucket `DEAL` (`source_subtype = QUOTE_OWNER`) | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T23` | `Cutover`, `SL04` | Nhập báo giá & SOW dở dang từ Excel (`CUTOVER_INFLIGHT`) không bắn thông báo ra khách & tách KPI | `P1` | `Applicable` | `Sales Ops / Finance`; Bộ Excel trước Go-Live có 10 Quote thiếu cost | Nạp qua `C07-P03 (source_mode=CUTOVER_INFLIGHT)` -> `0` outbound email/ZNS được bắn, thiếu cost -> `UNKNOWN`, KPI `M18` tách khỏi `LIVE` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `M07-T24` | `BLK-M07-05`, `M23-F11` | `brief_ref` Optional Typed Ref (`2-Way Synced with C15-P01`) & Chống trộn biến `NULL` / tên `"Provisional #..."` khi xuất PDF/gửi | `P1` | `Applicable` | `AGENCY_SALES` / `M23-F11`; `brief_ref = null`; 1 Quote khác gắn Contact `"Provisional #101"` | (1) Xuất PDF khi `brief_ref = null` -> `200 OK`; (2) Gửi Offer cho `"Provisional #101"` -> chặn `422 COMPLIANCE_OR_TEMPLATE_BLOCKED` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
