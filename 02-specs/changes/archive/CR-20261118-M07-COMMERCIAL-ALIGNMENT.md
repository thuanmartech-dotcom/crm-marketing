# Change Proposal: `CR-20261118-M07-COMMERCIAL-ALIGNMENT`

- **CR_ID:** `CR-20261118-M07-COMMERCIAL-ALIGNMENT`
- **Status:** `Applied` *(Đã phê duyệt Tầng 1 `BLK-M07-01..05` & đồng bộ đầy đủ 6 cụm Contract/Module `Reviewed`: `C20/M20`, `C23/M23`, `C14/M14`, `C03/M03`, `C02/M02`, `C24/M24`; `[PENDING-BACKSYNC] = 0`)*
- **Classification:** `Additive Compatibility / Cross-Module Alignment (M07 Wave 3 <-> Wave 1–2 Reviewed Specs)`
- **Implementation_Complexity:** `M` *(Mở rộng enum/target additive non-breaking trên `6` cụm Contract/Module đã `Reviewed`: `C20/M20`, `C23/M23`, `C14/M14`, `C03/M03`, `C02/M02`, `C24/M24`; **tuyệt đối giữ khóa `M16/C16/SL01`**)*
- **Master_Merge_Flag:** `[PENDING-MASTER-MERGE]` $\rightarrow$ Đã đăng ký tại [`MDQ-13`](../../../03-planning/MASTER-DELTA-QUEUE.md) (`EXTEND-BRD`).
- **Scope Guardrail:** Giữ nguyên cấu trúc và logic `M16-WORK-PROJECTS-TASK-CORE.md`, `M16-TASK-CORE-COMMANDS.md`, `SL01-WORK-CORE.md` (CR `Simple Mode` của `M16` vẫn bảo lưu cho Bước `20b`).

---

## 1. Lý do & Bối cảnh Phát sinh

Trong quá trình bóc tách đặc tả **`M07` (`M07-CATALOG-QUOTING.md`)** và tách Public Contract **`C07` (`M07-QUOTE-COMMITMENT.md`)** theo các quyết định đã chốt **`BLK-M07-01..05`** ngày `2026-11-18`, phát hiện `6` nhóm mở rộng **additive không phá vỡ tương thích ngược (`non-breaking`)** cần cập nhật vào các Contract và Module Wave 1–2 đang khóa `Reviewed`:

1. **`C20 / M20` (`INV-27` & Legal Hold / Download Gate):** Bổ sung `QUOTE`, `QUOTE_REVISION`, `SOW_DRAFT`, `SERVICE_CATALOG_ITEM` vào `EvaluateAssetDownloadPrivacyGate` & `LegalHoldChanged`; bổ sung **`M07`** và bảng `Nhóm A Content-Immutable` (`M07.Quote_Revisions`, `M07.SOW_Drafts`) vào chuỗi tiêu thụ `M20.SubjectErasureExecuted` (`Lane 3`, `SELECT ... FOR UPDATE`, giữ `content_sha256` gốc & tính `redacted_content_sha256`).
2. **`C23 / M23` (Phê duyệt `5` chiều rủi ro `M07`, Outbox `Lane 2` & `Assets`):** Bổ sung `QUOTE_MARGIN_COST_EXCEPTION`, `QUOTE_PAYMENT_TERMS_EXCEPTION`, `QUOTE_SCOPE_EXCLUSIONS_EXCEPTION`, `QUOTE_KPI_LIABILITY_EXCEPTION`, `QUOTE_EXPIRY_REVALIDATE` vào `EvaluateApprovalMatrixInput.action_type`; bổ sung `QUOTE | QUOTE_REVISION | SOW_DRAFT | SERVICE_CATALOG_ITEM` vào `PublishInternalOutboxEvent` & `RegisterAssetAndDownloadGateway` + ghi chú xử lý `M23.ApprovalDecisionRecorded` / `M23.AssetScanStatusUpdated` cho `M07`.
3. **`C14 / M14` (ACL Catalog/SOW & Offboarding Handover `C07-P06`):** Mở rộng `resource_type` với `QUOTE_REVISION | SOW_DRAFT | SERVICE_CATALOG_ITEM`; bổ sung `QUOTE | QUOTE_REVISION | SOW_DRAFT` vào `Legal_Hold_Scope_Registry` & `Entity_Team_Grants`; ánh xạ `C07.QUOTE_OWNER` vào bucket chuẩn **`DEAL`** (`source_subtype = 'QUOTE_OWNER'`) trên bảng rollup `C14 §2.6` (giữ nguyên `13` khóa bucket).
4. **`C03 / M03` (Gửi Báo giá gắn Thread `WF-U02`):** Bổ sung `M07` làm Caller trên `C03-P02/P03/P05`; bổ sung `QUOTE` vào `subject_type` (`Business_Subjects` có `quote_id uuid NULL`); bổ sung `M07_QUOTING` vào `SendScopedMessageFromDomainInput.caller_module`, `M07` vào `QueryAuthorizedConversationContextInput.requester_domain` và cho phép `Quote` owner dùng `LINKED_SUBJECT_OWNER`.
5. **`C02 / M02` (Cutover `M07_QUOTE_GATE_ENABLED` Grandfathering & `C07` Subscription):** Bổ sung thuê bao `C07` (`M07.QuoteAccepted`, `M07.QuoteSuperseded`, `M07.QuoteExpiredOrRejected`, `M07.QuoteLostOrVoided`) vào `C02 §3.3` và làm rõ quy tắc **Grandfathering** khi bật `M07_QUOTE_GATE_ENABLED = ON`: giữ nguyên Deal đã `WON (FAST_TRACK_APPROVED)` từ `SL03` sang `M08`, khóa Fast-Track trên mọi `Deal OPEN` (trừ khi `ReopenDealWon`).
6. **`C24 / M24` (`Command_Palette_Index` & `M24-F06` Projection + Bulk Guard):** Bổ sung `QUOTE` vào `Command_Palette_Index`, thuê bao `6` sự kiện `M07.*` tại `C24 §3.3` / `M24-F06` (che `cost/margin` theo BOPLA), và nhắc rõ `INV-25` cấm Bulk Approve cho `M07` (`QUOTE` / `QUOTE_REVISION`).

---

## 2. Danh sách Hạng mục Thay đổi (Đã Backsync Khép Kín — `[PENDING-BACKSYNC] = 0`)

| Hạng mục | Tệp đích (`Contracts & Modules`) | Thay đổi cụ thể (`Additive Only`) | Trạng thái Áp dụng |
| :--- | :--- | :--- | :--- |
| `CR-M07-01` | [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) & [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | Thêm `QUOTE \| QUOTE_REVISION \| SOW_DRAFT \| SERVICE_CATALOG_ITEM` vào `EvaluateAssetDownloadPrivacyGate` & `Legal_Holds`; thêm `M07` (`M07.Quote_Revisions`, `M07.SOW_Drafts`) vào `SubjectErasureExecuted` (`INV-27`). | `Applied (Contract + Module Synced)` |
| `CR-M07-02` | [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) & [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) | Thêm `5` `action_type` đa chiều cho `M07`, `aggregate_type`/`owner_resource_type` (`QUOTE`, `QUOTE_REVISION`, `SOW_DRAFT`, `SERVICE_CATALOG_ITEM`), consumer behavior `ApprovalDecisionRecorded` / `AssetScanStatusUpdated`, và bổ sung `M07.Quote_Revisions` / `M07.SOW_Drafts` vào danh mục `privacy_erasure_system_role` (`§6.1` & `S-T08`). | `Applied (Contract + Module Synced)` |
| `CR-M07-03` | [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) & [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) | Thêm `QUOTE_REVISION \| SOW_DRAFT \| SERVICE_CATALOG_ITEM` vào `EvaluateAccessDecision`; thêm `QUOTE*` vào `Legal_Hold_Scope_Registry` & `Entity_Team_Grants`; ánh xạ `C07.QUOTE_OWNER -> DEAL` ở `§2.6`. | `Applied (Contract + Module Synced)` |
| `CR-M07-04` | [M03-INBOX-TRIAGE-HANDOFF.md](../../contracts/M03-INBOX-TRIAGE-HANDOFF.md) & [M03-OMNICHANNEL-INBOX.md](../../modules/M03-OMNICHANNEL-INBOX.md) | Thêm `M07` vào Callers `C03-P02/P03/P05`, `M07_QUOTING` vào `caller_module`, `M07` vào `requester_domain`, `QUOTE` vào `subject_type` & cột `quote_id uuid NULL` trên `Business_Subjects`. | `Applied (Contract + Module Synced)` |
| `CR-M07-05` | [M02-DEAL-WON-HANDOFF.md](../../contracts/M02-DEAL-WON-HANDOFF.md) & [M02-LEAD-DEAL-PIPELINE.md](../../modules/M02-LEAD-DEAL-PIPELINE.md) | Bổ sung hàng thuê bao `C07` (`M07.Quote*`) tại `C02 §3.3` & đồng bộ quy tắc `M07_QUOTE_GATE_ENABLED = ON` Grandfathering Deal `WON (FAST_TRACK_APPROVED)` sang `M08` (`BLK-M07-04`). | `Applied (Contract + Module Synced)` |
| `CR-M07-06` | [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) & [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | Bổ sung `QUOTE` vào `Command_Palette_Index`, thuê bao `M07.*` tại `C24 §3.3` & `M24-F06` (`che cost/margin`), tái khẳng định `INV-25` cấm Bulk Approve `M07`. | `Applied (Contract + Module Synced)` |
