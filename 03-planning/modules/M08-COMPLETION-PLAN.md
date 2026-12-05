# Phiếu Hoàn thiện Đặc tả Module `M08` — Hợp đồng, Đơn dịch vụ, Onboarding & Gia hạn

> **Mã điều phối:** `M08-COMPLETION-PLAN` | **Wave:** `Wave 3` ([WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md)) | **Lát cắt mục tiêu:** `SL04` *(Commercial Contract, Order & Delivery Handoff)* + `SL05` *(Bắt tay nghĩa vụ thu/tài trợ `M09/M17` qua `C08`)*  
> **Trạng thái Hiện tại:** `Reviewed (Conditional) (Đã hoàn tất Chặng 1, Chặng 2 và Phiên 1–2 Đóng Wave 3 ngày 2026-11-22 theo DEC-20261122-WAVE3-GRILL-ME & OWNER-SIGNOFF-WAVE3-REVIEWED-20261122 — M08-CONTRACTS-ONBOARDING.md = Reviewed (Conditional), C08 M08-START-AUTHORIZATION.md = Reviewed (Conditional), CR-20261119-M08-CONTRACT-START-ALIGNMENT & CR-20261122-WAVE3-BACKSYNC-CLOSING = Applied & Archived với 0 PENDING-BACKSYNC; Luồng C v2 chạy song song với khóa Fail-Closed trên M23.Policy_Versions = DRAFT)` *(Documentation-Only; `application_tests: "Not Run"`)*  
> **Nguồn chuẩn nghiệp vụ:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`Master v1.9`, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)  
> **Protocol v2 Context Packet:** `C:/Users/SONY/.gemini/antigravity/brain/fa8f6e99-3113-4d3c-9c7c-4a826c9d7748/scratch/context-M08.md` *(đã chạy `build_module_context.py --check-tokens` & `--verify-packet -> context_valid: true, issues: []`; `token_telemetry.status: UNKNOWN`)*  
> **Hồ sơ Nghiên cứu Chặng 1:** [m08-research-20261118.md](../research/m08-research-20261118.md)  
> **Lệ thuộc Upstream & Cổng Tài chính/Pháp chế:** [Phiếu hỏi Luồng C](../gates/wave3-finance-legal-questionnaire-20261118.md) (`DEP-02, O04, O02, O06, O07` — đang **`Open / Fail-Closed`**)

---

## 1. Phạm vi & Danh mục Truy vết Yêu cầu (`M08`)

### 1.1 Trong phạm vi (`IN_SCOPE` — Chuẩn bị cho Chặng 2)

1. **`7` Chức năng danh mục (`M08-F01..07`) & `15` ID sở hữu trực tiếp (`owner == M08`):**
   - Chức năng: `M08-F01` *(Hợp đồng, MSA, phụ lục & chữ ký)*, `M08-F02` *(Sinh đơn dịch vụ `Orders`/`Order_Lines`, kỳ dịch vụ & lịch thanh toán dự kiến)*, `M08-F03` *(Bàn giao Sales -> Delivery kèm `handoff_key` idempotent & `Success_Plan`)*, `M08-F04` *(Start Authorization tách cổng sáng tạo/delivery khỏi cổng chi Media)*, `M08-F05` *(Onboarding Checklist, asset access, kickoff & `Customer_Promises` / `Entitlement_Snapshots`)*, `M08-F06` *(Quản trị `notice_deadline` theo lịch/timezone & luồng rà soát gia hạn đi thẳng `M08 -> M07 Quote -> M08` theo `GM3-02`, `deal_id` tùy chọn khi Upsell — cấm timer tự gia hạn)*, `M08-F07` *(Thanh lý/kết thúc sớm giữ `minimum commitment`, settle `Obligation_Adjustments`, bảo toàn khi tranh chấp & offboarding tài sản/quyền khách)*.
   - ID sở hữu trực tiếp: `BR05`, `FR15`, `M08-AC01`, `M08-AC02`, `M08-AC03`, `M08-AC04`, `M08-F01`, `M08-F02`, `M08-F03`, `M08-F04`, `M08-F05`, `M08-F06`, `M08-F07`, `UC06`, `UC10`.
2. **`41` ID `missing_owner` liên quan trong `context-M08.md` + Ca giao thoa bổ sung đã kiểm chứng trong Master:**
   - **Phân tầng rõ tại [m08-research-20261118.md](../research/m08-research-20261118.md):** `6` ID `Primary Owner` (`CEO-U04`, `INT09`, `CX-U18`, `INT30`, `CX-U19`, `U08` — kèm `RV03`, `RV06`, `CEO-U05`, `CEO-U25`, `INT16`, `O06`), `12` ID `Đồng sở hữu / Contract Participant` (`CR06`, `RV10`, `RV15`, `WF03`, `WF-U03`, `WF04`, `WF-U04`, `CEO-U17`, `CMO-U05`, `INT19`, `O02`, `U23`), và `23` ID `Consumer / Reference` về các module đã `Reviewed` hoặc Wave 3b (`WF01`, `WF06..14` thuộc `M16`; `CX-U10/11`, `CEO-U20`, `INT06`, `U13`, `CMO-U14` thuộc `M16`/`M11`; `CEO-U02` thuộc `M07`; `CEO-U12` thuộc `M09`/`M10`; `CEO-U15` thuộc `M14`; `CR11` thuộc `M19`; `CX-U09` thuộc `M03`; `WF-U01/02/05` thuộc `M02`/`M03`).
3. **Thực thể & Chính sách Dữ liệu Trọng tâm (`Master 5.6, 5.13, 5.16–5.18, ADR-004`):**
   - Cụm bảng sở hữu dự kiến tại `M08`: `Contracts` *(tách `document_type`, `service_model`, `parent_contract_id`, `buyer_account_id`, `legal_entity_id`, `notice_*`, `renewal_mode`, `source_mode`)*, `SOW_Versions` & `Signed_Contract_Snapshots` & `Contract_Acceptance_Evidences` *(áp chuẩn bất biến + `INV-27`)*, `Orders` & `Order_Lines` *(giữ nguyên `4` rổ kinh tế `GLOSSARY.md`)*, `Service_Periods`, `Payment_Schedule_Milestones` *(lịch thương mại trước khi sinh `Payment_Obligations` bên `M09`)*, `Delivery_Handoffs`, `Start_Authorizations` *(tách `delivery_auth_status` vs `media_auth_status` + ngoại lệ `U08`)*, `Success_Plans`, `Entitlement_Snapshots`, `Customer_Promises`, `Termination_Settlements`, `Client_Offboarding_Checklists`, cùng cầu nối cross-workspace `Workspace_Account_Links` / `Contract_Workspace_Grants` *(phối hợp chặt `M14` & `M20` `O06`)*.
4. **Đầu ra Mục tiêu của Chặng 2 (Sau khi chốt Pha 2 `/grill-me`):**
   - Đặc tả Module `02-specs/modules/M08-CONTRACTS-ONBOARDING.md` (`Status: Draft_Complete`).
   - Public Contract `02-specs/contracts/M08-START-AUTHORIZATION.md` (`C08` — `Status: Draft (Surface Frozen)`).
   - Change Proposals (`02-specs/changes/CR-*`) cho Backward Drift lên Wave 1–2 `Reviewed` (`C16`, `C23`, `C24`, `C14`, `C20`, `C02`, `C03` nếu cần) + đồng bộ nhẹ `C07 Draft (Surface Frozen)` *(CHƯA thực thi trong Chặng 1)*.

### 1.2 Ngoài phạm vi & Ranh giới Cấm (`OUT_OF_SCOPE` trong Chặng 1 & Wave 3 `M08`)

- **Khóa phạm vi Đã `Reviewed (Conditional)` — Không sửa thẳng không qua `CR-*`:** Đã hoàn tất trọn vẹn Chặng 1, Chặng 2 và Phiên 1–2 Đóng Wave 3 ([M08-CONTRACTS-ONBOARDING.md](../../02-specs/modules/M08-CONTRACTS-ONBOARDING.md) = `Reviewed (Conditional)`, [C08](../../02-specs/contracts/M08-START-AUTHORIZATION.md) = `Reviewed (Conditional)`, `wave3_specs.M08 = "Reviewed (Conditional)"` trong [active-task.json](../agent/active-task.json)); mọi sửa đổi về sau bắt buộc đi qua `OpenSpec CR-*` (`Luồng B`).
- **Cấm tự bịa chính sách `Luồng C`:** Mọi tham số tài chính/thuế/tín dụng/mẫu pháp lý/DPA chưa chốt tại [wave3-finance-legal-questionnaire-20261118.md](../gates/wave3-finance-legal-questionnaire-20261118.md) (`DEP-02, O04, O02, O06, O07`) bắt buộc giữ `Fail-Closed` qua `M23.Policy_Versions = DRAFT` và `O06 = AGGREGATE_ONLY`.
- **Cấm kéo Wave 4–6 (`M15, M11, M12, M04, M05, M06, M18, M21, M22`):** Các tiêu thụ tại `M15` (Brief/Campaign Launch), `M11` (Ticket Entitlement), `M12` (NPS/Milestone Survey) chỉ định nghĩa ở bề mặt `C08` với nhãn **`Pending Consumer Verification at Wave 4`**.
- **Cấm sửa thẳng tài liệu đã `Reviewed` Wave 1–2 (`M14/C14, M16/C16, M19/C19, M20/C20, M23/C23, M24/C24, M01/C01, M02/C02, M03/C03, M13/C13`):** Mọi thay đổi phát hiện ở Chặng 1 chỉ ghi nhận vào sổ drift để mở `CR-*` tại Chặng 2; **giữ nguyên khóa `M16/C16/SL01` Simple Mode tới Bước `20b`**.
- **Cấm viết code ứng dụng:** Giữ nguyên `Documentation-Only`, `application_write_scope: null`, `application_tests: "Not Run"`.

---

## 2. Ngữ cảnh Kiến trúc, Contracts Upstream & Drift Phát hiện

### 2.1 Kiến trúc Nền & Contracts Đầu vào (`11/11` đã đọc toàn văn)

| Nguồn | Trạng thái | Điểm Neo Bắt buộc cho `M08` |
|---|---|---|
| `ADR-001..009` | `Accepted` | `PG-First SL04` (`1` cụm PG), `6`-GUC `SET LOCAL` + `FORCE RLS`, chống rollback `permission_version > db -> 401`, `Nhóm A/B/C` + `INV-27` (`SELECT ... FOR UPDATE Lane 3`), Dual Outbox (`M19` ngoài + `M23-F12 Lane 2` nội bộ), `SEC03/04`, tách `M16.Acceptances` khỏi `M23.Approval_Requests`. |
| `C07` ([M07-QUOTE-COMMITMENT.md](../../02-specs/contracts/M07-QUOTE-COMMITMENT.md)) | `Draft (Surface Frozen)` | `C07-P02 ReserveAcceptedQuoteForContract` khóa CAS `Quote_Revision (ACCEPTED)` + kiểm `valid_until`; `C07-P03 CreateRenewalOrChangeQuoteFromAgreement` nhận renewal/CR từ `parent_contract_id`. **Ghi nhận Sync Chặng 2:** làm rõ nhánh `MSA` không bắt Quote giả, `1` Quote có thể gắn child `SOW_ORDER_FORM`/`ADDENDUM` dưới `MSA`, và nhánh `FAST_TRACK_APPROVED` bỏ qua `C07-P02`. |
| `C01` ([M01-IDENTITY-PROFILE-EVENTS.md](../../02-specs/contracts/M01-IDENTITY-PROFILE-EVENTS.md)) | `Reviewed` | `C01-P03 CheckContactAccountRole` xác minh thẩm quyền ký qua `required_roles = ["CLIENT_APPROVER", "DECISION_MAKER"]` (vì `C01` không có enum `SIGNER`); **cổng cứng `Accounts.tax_verification_status IN ('VERIFIED', 'EXEMPT')` tại `M08` (`C01 L687` & `GM-05`: `UNVERIFIED` bị chặn trước `ACTIVE`/AR)**; xử lý bất biến snapshot ký khi `M01.ContactMerged`. |
| `C02` ([M02-DEAL-WON-HANDOFF.md](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md)) | `Reviewed` | Nhận `M02.DealWonHandedOff` (`QUOTE_ACCEPTED` hoặc grandfathered `FAST_TRACK_APPROVED` `GM-09B`); tôn trọng khóa `Reopen Won` khi `downstream_contract_exists = true`. |
| `C13` ([M13-APPOINTMENT-BOOKING-EVENTS.md](../../02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md)) | `Reviewed` | `C13-P02` đã hỗ trợ `subject_type = 'CONTRACT'` & `KICKOFF / ONBOARDING_REVIEW / CLIENT_ACCEPTANCE_MEETING`; `M08-F05` tiêu thụ `M13.AppointmentOutcomeRecorded`. |
| `C14` ([M14-PRINCIPAL-ACCESS-DECISION.md](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md)) | `Reviewed` | `BindDbTransactionContext`, `PORTAL_CLIENT` Write Port, `EvaluateAccessDecision` hỗ trợ `CONTRACT \| ORDER \| DPA_CONTRACT \| CONTRACT_WORKSPACE_GRANT` kiểm `legal_entity_id`; `Contract_Workspace_Grants` RLS 2 chiều; `M14.WorkspaceActivated` trigger kiểm DPA `O06`. |
| `C16` ([M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md)) | `Reviewed` | `C16-P03 InitializeProjectFromHandoff` nhận `handoff_key`, `contract_id`, `sow_version_id`, `order_id`, `start_authorization_mode`, `authorized_client_approvers[]`, `deliverable_seeds[]`. **Cần `CR-*` additive Chặng 2** cho đồng bộ mở khóa sau handoff (`PENDING_START -> CREATIVE_ONLY/FULL`) & chấm dứt hợp đồng (`ContractTerminated -> Terminate Project`). |
| `C19` ([M19-DURABLE-INGEST-OUTBOX.md](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md)) | `Reviewed` | Kênh outbound ngoài (`lease_token` CAS + Reaper 8 nhánh `INV-26`) nếu bật thông báo/e-sign ngoài (`P1`). |
| `C20` ([M20-SUPPRESSION-PRIVACY-GATE.md](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md)) | `Reviewed` | `EvaluateVendorAndAiTransfer` (`dpa_contract_ref`), `EvaluateAssetDownloadPrivacyGate` (`CONTRACT_OR_FINANCE_DOC`), `M20.LegalHoldChanged` hỗ trợ `CONTRACT` & `M20.SubjectErasureExecuted` (`INV-27`). |
| `C23` ([M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)) | `Reviewed` | `EvaluateApprovalMatrix` (`M08`, `CONTRACT_NONSTANDARD_TERM`), `RegisterAssetVersion` (`CONTRACT_OR_FINANCE_DOC`), `ComputeBusinessCalendarShift` (`notice_deadline_at`), `LookupPolicyVersion` (`Fail-Closed DRAFT`), `PublishInternalOutboxEvent` (`Lane 2`). |
| `C24` ([M24-PRODUCTIVITY-CACHE-QUEUE.md](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)) | `Reviewed` | `Command_Palette_Index` (`CONTRACT`), chặn Bulk `CONTRACT_SIGNING`/`FINANCIAL_APPROVAL`, notify `M24-F05` (`requires_acl_recheck_on_open = true`) & queue `LANE_1..3`. |
| `C03` ([M03-INBOX-TRIAGE-HANDOFF.md](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md)) | `Reviewed` | Chỉ dùng qua `CR-*` nếu `M08` gửi thông báo gia hạn/nhắc hồ sơ qua luồng Inbox; hoặc dẫn qua `M02`/`C19` tùy chốt Chặng 2. |

### 2.2 Đối chiếu Hiện trạng `Luồng C` (`DEP-02, O04, O02, O06, O07`)

Toàn bộ `5` đầu mục tại [wave3-finance-legal-questionnaire-20261118.md](../gates/wave3-finance-legal-questionnaire-20261118.md) hiện vẫn **`Open / Fail-Closed`**:
- **`DEP-02` & `O02`:** Chưa có biểu thuế/làm tròn hóa đơn và điều khoản mẫu hợp đồng/bảo lưu `minimum commitment` -> giữ `M23.Policy_Versions = DRAFT`, mọi ngoại lệ thương mại/chấm dứt đều qua duyệt tay `M23-F04`.
- **`O04`:** Chưa có ngưỡng hạn mức ứng trước `AGENCY_POSTPAID_EXPOSED` & bảng danh mục ngân hàng -> khóa **`Fail-Closed` không cho phép chi Media ứng trước tự động**; không cho Sales tự bấm "đã cọc" bằng ảnh chụp.
- **`O06`:** Chưa có kết luận Pháp chế về xử lý PII khách cuối -> giữ mặc định **`AGGREGATE_ONLY`** cho mọi `CLIENT` workspace; mở `SCOPED_PII_WITH_DPA` đòi hỏi DPA `SIGNED` + `M20.Processing_Records = ACTIVE` + `CR-*` lên `M14/M20` ở Chặng 2.
- **`O07`:** Chưa chốt bộ KPI sức khỏe hợp đồng/khách hàng -> `Success_Plans` & Renewal Review hiển thị dữ kiện thô / `UNKNOWN`, không tự chặn hoặc tự đánh nhãn rủi ro giả.

---

## 3. Sổ Kiểm soát Điểm Chặn Tầng 1 (`BLK-M08-01..05` — Trình hỏi Pha 2 `/grill-me`)

| Mã Điểm Chặn (`Qxx`) | Quyết định Kiến trúc / Nghiệp vụ Cần Chốt | Phương án Đề xuất `(Recommended)` & Độ phức tạp (`S/M/L/XL`) | Chủ thể Chốt | Trạng thái |
|---|---|---|---|---|
| **`BLK-M08-01` (`Q01`)** | Ranh giới SSoT `M08` (`Orders`, `Order_Lines`, `Payment_Schedule_Milestones`) vs `M09` (`Payment_Obligations`, `Obligation_Adjustments`), phạm vi Public Contract `C08` (`M08-START-AUTHORIZATION.md`), và đồng bộ `C07` | **Option A `(Recommended)`:** `M08` giữ SSoT hợp đồng/SOW/`Orders`/`Order_Lines` (`4` rổ)/`Service_Periods`/`Payment_Schedule_Milestones`; `M09` giữ SSoT tuyệt đối cho `Payment_Obligations` & `Obligation_Adjustments`; khóa Public Contract `C08` riêng và ghi phương án đồng bộ nhẹ `C07 Draft` ở Chặng 2 (`[Complexity: M — PG-First Thin-Slice]`) | Chủ dự án | **`Approved — Option A`** *(2026-11-18)* |
| **`BLK-M08-02` (`Q02`)** | Tách `document_type × service_model`, cơ chế `1 MSA -> N SOW/Orders/Projects` (`CEO-U04`), cổng `Tax Verification` (`C01`), `FAST_TRACK_APPROVED` (`GM-09B`), khóa bất biến sau `SIGNED` (`ADDENDUM`) | **Option A `(Recommended)`:** Tách `document_type (MSA \| STANDARD_CONTRACT \| SOW_ORDER_FORM \| ADDENDUM)` khỏi `service_model (RETAINER \| ONE_OFF \| HYBRID \| FRAMEWORK_ONLY)` & `contract_status`; `MSA` quote-free sinh `0..N` child `SOW_ORDER_FORM` gắn `handoff_key` riêng; sửa hợp đồng ký phải qua `ADDENDUM`; chặn trước `ACTIVE` nếu `tax_verification_status = UNVERIFIED`; `SIGNED` dùng `M23.Assets CLEAN` + `C01-P03 SIGNER` ở `SL04` (`[Complexity: M — PG-First]`) | Chủ dự án | **`Approved — Option A`** *(2026-11-18)* |
| **`BLK-M08-03` (`Q03`)** | Tách đôi cổng `Delivery Start Authorization` vs `Media Spend Authorization` (`M08-AC02`, `CEO-U05`, `U08`), bước `Accept/Reject Handoff` 2 pha & **`CR-*` additive trên `C16/M16`** | **Option A `(Recommended)`:** Tách `delivery_auth_status` vs `media_auth_status` trên `Start_Authorizations`; Delivery xác nhận Handoff / gắn `Client_Input_Blocker`; `Start_Authorization_Exception (U08)` qua `M23-F04` chỉ mở `CREATIVE_ONLY_NO_MEDIA`, cấm mở chi Media; mở `CR-*` additive lên `C16/M16` ở Chặng 2 để đồng bộ `PENDING_START -> ACTIVE` & `Terminated` (`[Complexity: L -> MVP Thin-Slice M]`) | Chủ dự án | **`Approved — Option A`** *(2026-11-18)* |
| **`BLK-M08-04` (`Q04`)** | `M08-F06/F07`: Tính `notice_deadline_at` động theo `System_Calendars`, cấm auto-renew bằng timer (`RV03`/`INT30`/`UC10`), thanh lý giữ `minimum commitment` & khóa tranh chấp (`M08-AC04`/`CEO-U25`/`RV06`/`CX-U19`) | **Option A `(Recommended)`:** Tính `notice_deadline_at` qua `C23.ComputeBusinessCalendarShift`; cấm timer auto-renew, ép Renewal đi qua `M07 C07-P03` *(đã chuẩn hóa thành Renewal `PA-A` đi thẳng `M08-F06 -> C07-P03`, `deal_id = null` và tùy chọn Upsell Deal trên `M02` theo `GM3-02`)*; tách `VOID_BEFORE_EFFECTIVE` vs `TERMINATE_EARLY`; Settlement qua `M23-F04` giữ `minimum commitment` + đề xuất `Obligation_Adjustments` tới `M09`; khi `dispute_active` hoặc `Legal_Hold` cấm xóa chứng từ/tự khóa tài sản khách (`[Complexity: L -> MVP Thin-Slice M]`) | Chủ dự án | **`Approved — Option A`** *(2026-11-18; tinh chỉnh `GM3-02` 2026-11-22)* |
| **`BLK-M08-05` (`Q05`)** | Cổng `O06` DPA (`AGGREGATE_ONLY` Fail-Closed), `RV10` chặn đổi buyer sau Grant, `INV-27` trên bảng SOW/Snapshot bất biến, `CUTOVER_INFLIGHT` & khóa Wave 4 (`M15/M11/M12`) | **Option A `(Recommended)`:** Giữ `O06 = AGGREGATE_ONLY Fail-Closed` cho mọi portal mới (chỉ bật `SCOPED_PII_WITH_DPA` khi có DPA + `M20.Processing_Records = ACTIVE` + `CR-*`); áp guard 2 chiều `RV10`; gắn `INV-27` (`SELECT ... FOR UPDATE Lane 3`, `redacted_deletion_ledger_ids[]`, tách `content_sha256` gốc vs `redacted_content_sha256`) cho snapshot bất biến; hỗ trợ `source_mode = CUTOVER_INFLIGHT`; khóa `M15/M11/M12 = Pending Consumer Verification at Wave 4` (`[Complexity: M — PG-First]`) | Chủ dự án | **`Approved — Option A`** *(2026-11-18)* |

---

## 4. Lộ trình Thực thi `Chặng 1 -> Chặng 2` (`Module M08`)

1. **Chặng 1 (`Pha 0 -> Pha 1B -> Pha 2` — Đã hoàn tất 18/11/2026):**
   - Đã hoàn tất nạp ngữ cảnh Protocol v2 & kiểm chứng `--verify-packet` (`context_valid: true`).
   - Đã lập hồ sơ nghiên cứu [m08-research-20261118.md](../research/m08-research-20261118.md) đủ `12` chiều, `7` chức năng, `41` `missing_owner`, User Flow 2 tầng nháp (`UF-M08-01` & `UF-M08-02`) và đối chiếu `Luồng C`.
   - Chủ dự án đã phê duyệt `5/5` phán quyết `Q01..Q05 = Option A (Recommended)` (`BLK-M08-01..05`).
2. **Chặng 2 (`Pha 3 Author -> Pha 4 Fresh-Context Re-Audit & Verify` — Đã hoàn tất 19/11/2026):**
   - Đã tái kiểm `--verify-packet` trên gói ngữ cảnh Protocol v2 (`context_valid: true`, `token_telemetry: UNKNOWN`).
   - Đã soạn [M08-CONTRACTS-ONBOARDING.md](../../02-specs/modules/M08-CONTRACTS-ONBOARDING.md) (`Status: Draft_Complete`) & [M08-START-AUTHORIZATION.md](../../02-specs/contracts/M08-START-AUTHORIZATION.md) (`C08 — Draft (Surface Frozen)`).
   - Đã đồng bộ nhẹ `C07/M07 Draft` và áp dụng khép kín [CR-20261119-M08-CONTRACT-START-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261119-M08-CONTRACT-START-ALIGNMENT.md) (`Applied & Archived`, `[PENDING-BACKSYNC] = 0`) cho `6` cụm Wave 1–2 `Reviewed` (`C16/M16`, `C23/M23`, `C20/M20`, `C14/M14`, `C24/M24`, `C02/M02`), tuyệt đối giữ khóa `SL01 Simple Mode` của `M16`.
   - Đã đăng ký `GAP-M08-01..04` vào [GAPS.md](../GAPS.md) (`Fail-Closed` chờ `Luồng C`) & `MDQ-14` vào [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md).
   - Đã chạy `Fresh-Context Re-Audit` qua subagent `research` độc lập (`reaudit-M08.md`: `2 CRITICAL | 5 HIGH | 2 MEDIUM | 2 LOW`), vá triệt để `11/11` phát hiện và xác minh xanh `100%` `5` lệnh kiểm chứng toàn kho `05-tools/` (`Documentation-Only`, `application_tests: Not Run`).

---

## 5. Ràng buộc Kỷ luật Bất biến (`INVARIANTS` & Guardrails)

- **`INV-26` (Fencing & Dual Outbox):** Giao tiếp nội bộ `M08 -> M16/M09/M17/M24/M14` đi qua `M23-F12 (Lane 2)`; thông báo/e-sign ngoài (nếu mở về sau) đi qua `C19` với `lease_token` CAS & Reaper 8 nhánh, cấm đánh dấu `Sent`/`Signed` giả khi timeout.
- **`INV-27` (Xóa PII đa chủ thể trên bảng bất biến):** Bảng `SOW_Versions`, `Signed_Contract_Snapshots`, `Contract_Acceptance_Evidences`, `Delivery_Handoffs` tham chiếu người ký qua `M01` UUID (`signer_contact_id`); nếu chứa bản sao PII, bắt buộc khóa dòng **`SELECT ... FOR UPDATE` trên `Lane 3`** (`privacy_erasure_system_role`), dùng mảng `redacted_deletion_ledger_ids uuid[]`, `active_legal_hold_ids uuid[]`, `pending_erasure_ledger_ids uuid[]`, giữ nguyên `content_sha256` nguyên bản và tách riêng `redacted_content_sha256`. Cấm tuyệt đối xóa 1 lần hay làm sụp đổ chứng cứ đang vướng `Legal_Hold` / tranh chấp.
- **`INV-28` & BOPLA:** Tách rạch ca test `200 OK` vs `409 Conflict` / `403` / `422`; giữ DTO server-side theo `M14` để `PORTAL_CLIENT` tuyệt đối không thấy giá vốn, margin, hoa hồng hay ghi chú nội bộ (`CEO-U17`).
- **`4` Rổ Tiền (`GLOSSARY.md`) & Số học (`DB04`):** `Order_Lines` giữ tách bạch `Agency Service Economics` vs `Client Media Pass-Through`, dùng `numeric(18,2)/(18,4)` với `1` ngoại tệ/`Order`, không dùng `money` hay `float`.
- **`PG-First` & `Documentation-Only`:** `1` cụm PostgreSQL + `FORCE RLS` (`C14` 6 GUCs), `0` microservice ngoài ở `SL04–SL05`, `application_tests: "Not Run"`.

---

## 6. Cổng Kiểm chứng Cuối Chặng 1 & Chặng 2

Trước khi đóng Chặng 1 hoặc Chặng 2, bắt buộc đạt xanh `100%` các kiểm chứng tài liệu:
```powershell
python 05-tools/build_module_context.py --verify-packet "<ArtifactDir>/scratch/context-M08.md"
python 05-tools/build_module_context.py --build-registry
python 05-tools/build_delivery_inventory.py
python 05-tools/verify_delivery_plan.py
python 05-tools/verify_hrm_integration.py
python 05-tools/verify_module_spec.py
```
Kèm: `bad_links = []`, `bad_fences = []`, `master_unchanged = true`, không lộ file `M08-*.md` sớm trong Chặng 1, và `application_tests = "Not Run"`.
