# Change Proposal: CR-20261117-M03-INBOX-ALIGNMENT

- **Mã CR:** `CR-20261117-M03-INBOX-ALIGNMENT`
- **Ngày đề xuất:** `2026-11-17`
- **Ngày phê duyệt & lưu trữ:** `2026-11-17` *(Áp dụng Additive Alignment theo Quyết định Tầng 1 `WAVE2-M03-CLARIFY-A1..A3` và vượt kiểm toán Luồng A `reaudit-M03.md`)*
- **Loại thay đổi:** `Additive Non-Breaking Cross-Module Alignment` *(Không đổi breaking schema Wave 1/1.5, không đóng/can thiệp `GAP-M16-07`)*
- **Trạng thái hiện tại:** `Applied & Archived`
- **Căn cứ quyết định:** Quyết định Tầng 1 `WAVE2-M03-CLARIFY-A1..A3` đã được Chủ dự án xác nhận ngày `2026-11-17` trong quá trình hoàn thiện [M03-OMNICHANNEL-INBOX.md](../../modules/M03-OMNICHANNEL-INBOX.md) & [M03-INBOX-TRIAGE-HANDOFF.md](../../contracts/M03-INBOX-TRIAGE-HANDOFF.md).

---

## 1. Tóm tắt Mục tiêu & Phạm vi Chạm tới Tài liệu `Reviewed`

Do các đặc tả & hợp đồng Wave 1/1.5 (`M14/C14`, `M20/C20`, `M23/C23`, `M24/C24`) đã ở trạng thái `Reviewed`, mọi mở rộng additive phát sinh từ `M03` / `C03` đã đi qua quy trình OpenSpec CR (`Propose -> Apply -> Re-Audit -> Archive`) theo `AGENTS.md` Mục 3.

| Tài liệu `Reviewed` bị chạm | Loại thay đổi | Chi tiết Additive Delta |
| :--- | :--- | :--- |
| [C14 — M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) | `Additive Enum & Consumer` | Bổ sung `INBOX \| BUSINESS_SUBJECT \| SLA_EPISODE \| CALL_SESSION` vào `resource_type` trong `§2`; bổ sung **`M03`** vào danh sách consumers của `M14.PermissionVersionBumped`; cập nhật `Decision_Ref` & `Approved_At`. |
| [M14 — M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) | `Additive Enum` | Bổ sung `CONVERSATION \| MESSAGE` vào `target_scope_type` của `Legal_Hold_Scope_Registry`; cập nhật Manifest `Decision_Ref`, `Approved_At` & liên kết Change Proposal. |
| [C20 — M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) | `Additive Consumer & Scope` | Làm rõ hành vi scrub `INV-27` của `M03` trên `M20.SubjectErasureExecuted`; bổ sung `CONVERSATION \| MESSAGE` và consumer `M03` vào `M20.LegalHoldChanged`. |
| [M20 — M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | `Additive Scope` | Bổ sung `CONVERSATION \| MESSAGE` và **`M03`** (cùng **`M01`**) trên bảng `Legal_Holds` & `§1 Ranh giới SSoT`; cập nhật Manifest `Decision_Ref`, `Approved_At` & liên kết Change Proposal. |
| [C24 — M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) | `Additive Subscribed Events` | Bổ sung dòng tiêu thụ 6 sự kiện `C03` (`M03.MessageReceived`, `M03.ConversationTriaged`, `M03.ConversationAssigned`, `M03.MessageDeliveryOrReadRecorded`, `M03.ResponseTargetCompleted`, `M03.ResponseTargetBreached`) cho `M24-F05`/`M24-F06`; chuẩn hóa tiền tố `M16.DeliverableRevisionBatchOpened`. |
| [M24 — M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | `Additive Projection Types` | Đồng bộ tiêu thụ 6 sự kiện `M03.*` tại `M24-F06` (tổng `31 Subscribed Event Streams`), thêm `CONVERSATION` vào `Command_Palette_Index` và `INBOX_CONVERSATION_QUEUE` vào `Read_Model_Projections`, kèm liên kết Change Proposal. |
| [C23 — M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) | `Additive Example Comment` | Bổ sung `CONVERSATION \| MESSAGE \| CALL_SESSION` vào chuỗi ví dụ `owner_resource_type` của `RegisterAssetVersionInput` cho khớp `DownloadGatewayStep3Input`. |

> **Xác nhận ranh giới `M01/C01` & `GAP-M16-07`:**
> - `M01/C01` đang ở `Draft_Complete`/`Draft (Surface Frozen)` và đã cung cấp đầy đủ `ResolveOrCreateProvisionalContact`, `LookupAuthorizedProfileBatch`, `BindOrVerifyIdentityEvidence`, `M01.ContactCreated`, `M01.IdentityLinked`, `M01.ContactProfileUpdated`, `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged`. `M03` chuẩn hóa `REASSIGN_REVIEW_REQUIRED` / `RECONCILED` theo `C01` và chỉ gắn tín hiệu `M01.Duplicate_Candidates` tới `CHANNEL_IDENTITY`/`MESSAGE`, không phải sửa `M01`/`C01`.
> - `M16/C16`, `M19/C19`, `M23/C23` đã đáp ứng đầy đủ bề mặt; `GAP-M16-07` (`W-T38`) được kế thừa nguyên trạng `Open Fail-Closed`.

---

## 2. Kiểm tra An toàn Hồi quy (`W1` / `INV-26..28`)

1. Không chỉnh sửa quy định khóa xóa đa lần (`INV-27`) theo hướng hạn chế 1 lần scrub.
2. Không thu hẹp 8 nhánh Reaper `ADR-005` (`INV-26`), `SEC03`/`SEC04`, hay cấu trúc `Nhóm C` `Redact-Before-Insert`.
3. Mọi thay đổi trên `C14`, `M14`, `C20`, `M20`, `C23`, `C24`, `M24` đều thuần additive (`Backward Compatible`), không tồn tại `[PENDING-BACKSYNC]`.

---

## 3. Nhật ký Thực thi & Lưu trữ (`Archive Checklist`)

- [x] Áp dụng delta cho `C14` (`M14-PRINCIPAL-ACCESS-DECISION.md`)
- [x] Áp dụng delta cho `M14` (`M14-ORG-ACCESS-DELEGATION.md`)
- [x] Áp dụng delta cho `C20` (`M20-SUPPRESSION-PRIVACY-GATE.md`)
- [x] Áp dụng delta cho `M20` (`M20-PRIVACY-CONSENT-RETENTION.md`)
- [x] Áp dụng delta cho `C24` (`M24-PRODUCTIVITY-CACHE-QUEUE.md`)
- [x] Áp dụng delta cho `M24` (`M24-PERFORMANCE-AND-PRODUCTIVITY.md`)
- [x] Áp dụng ví dụ `owner_resource_type` cho `C23` (`M23-PLATFORM-GOVERNANCE-OUTBOX.md`)
- [x] Xác minh `0` `[PENDING-BACKSYNC]`, vượt Re-Audit `M03` & kiểm chứng toàn kho (`05-tools/`), hoàn tất lưu trữ vào `02-specs/changes/archive/`
