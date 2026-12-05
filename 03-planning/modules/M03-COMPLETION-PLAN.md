# M03 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Kế hoạch điều phối thực thi đặc tả cho `M03` theo [MODULE-COMPLETION-PLAN.md](../templates/MODULE-COMPLETION-PLAN.md) và [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md). Đây là **kế hoạch điều phối**, không thay thế [Master v1.9](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và không mở Pha 3 cho tới khi `M01` khép dứt điểm theo kỷ luật *"1 module / 1 phiên sạch"*.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M03` — `Omnichannel Inbox & Bảo vệ Nội dung` *(Conversations, Conversation_Episodes, Messages, Message_Revisions, Conversation_Participants, Conversation_Subject_Links, SLA_Episodes, Assignment/Masking/Backfill)*
- **Kế hoạch Wave chủ quản:** [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md) *(Module số `2` trong chuỗi `M01 → M03 → M02 → M13`)*
- **Gói ngữ cảnh Protocol v2:** `C:\Users\SONY\.gemini\antigravity\brain\4fd239fc-4313-4a02-901a-b5cfbbba19e8\scratch\context-M03.md` *(đã tái sinh và kiểm `--verify-packet` `context_valid: true` tại Bước A ngày `2026-11-18`; `token_telemetry: UNKNOWN`)*
- **Trạng thái hoàn thành đặc tả:** `Reviewed` *(Đã chốt `WAVE2-M03-CLARIFY-A1..A3`, `Q01..Q03` qua [CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md](../../02-specs/changes/archive/CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md), và xử lý dứt điểm toàn bộ `F04..F09`, `Q04..Q06`, gỡ `WEB_CHAT` P0, mở `LINKED_SUBJECT_OWNER`, `episode_no`, `CUTOVER_INFLIGHT`, Safe Default `GM-09A`, `UF-M03-01..04`, `5` chuẩn BA v2 & gỡ miễn trừ checker tại Bước A theo `DEC-20261118-WAVE1-2-GRILL-ME`; Chủ dự án phê duyệt nâng `Reviewed` toàn Wave 2 ngày `2026-11-18`; `application_tests: Not Run`)*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). Tuyệt đối không mở rộng phạm vi sang soạn `M11/M12` (Wave 4) hay triển khai kênh live (`GAP-08`, `GAP-M19-03/04`).

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`38` owned IDs — `requirements.json`):** `BR02`, `FR07`, `FR08`, `FR30`, `FR31`, `FR32`, `FR33`, `FR34`, `FR35`, `FR36`, `FR37`, `FR38`, `FR39`, `FR40`, `M03-F01`, `M03-F02`, `M03-F03`, `M03-F04`, `M03-F05`, `M03-F06`, `M03-F07`, `M03-F08`, `M03-AC01`, `M03-AC02`, `M03-AC03`, `OM-G01`, `OM-G02`, `OM-G03`, `OM-G04`, `OM-G05`, `OM-G06`, `OM-G07`, `OM-G08`, `OM-G09`, `OM-G10`, `UC17`, `UC19`, `UC20`.
- **Nhóm `missing_owner` liên quan cần quét truy vết (`13` IDs — `GAP-03`):** `CX-U08`, `CX-U09`, `CX-U10`, `CX-U23`, `OC01`, `OC12`, `OC18`, `RV01`, `U01`, `U23`, `WF-U02`, `WF-U04`, `WF02` *(cùng rà điểm chạm `4.22 UC22` từ inbox đến dự án `M16`/`M08`)*.
- **Mục & Dải dòng Master v1.9:**
  - `2.7 Kiến trúc Omnichannel hợp nhất năm kênh`: `L276–L325`
  - `3.3 Omnichannel Inbox & FR07–08`: `L549–L599`
  - `3.12 Hợp đồng kỹ thuật bổ sung M03 Unified Inbox` (`FR30–40`, `Identity` & `Conversation UX`): `L1270–L1445`
  - `4.17 UC17`, `4.19 UC19`, `4.20 UC20`, `4.22 UC22`: `L2291–L2357`
  - `5.16–5.18` (`Channel_Identities`, `Messages`, `Conversations`, `Conversation_Participants`, `Conversation_Subject_Links`, `Response_Targets`): `L2816–L2825`, `L2870–L2900`
  - `6.5 Quyền & bảo vệ dữ liệu trong inbox hợp nhất` & `9.11/9.15 OM-G01..10`: `L3182–L3195`, `L3834–L3843`
- **ADR & Contract đầu vào bắt buộc:** `ADR-001..008`, `C19` ([M19-DURABLE-INGEST-OUTBOX.md](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md)), `C14` ([M14-PRINCIPAL-ACCESS-DECISION.md](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md)), `C20` ([M20-SUPPRESSION-PRIVACY-GATE.md](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md)), `C23` ([M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)), `C24` ([M24-PRODUCTIVITY-CACHE-QUEUE.md](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)), `C16` ([M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md)), và **`C01` (`M01-IDENTITY-PROFILE-EVENTS.md` — chờ `M01` khóa trước khi mở `M03`)**.
- **Ngưỡng áp dụng `INV-26..28` cho `M03`:**
  - **`INV-26`:** **Áp dụng** cho mọi worker `M03` có nhả DB lock giữa pha đọc/chuẩn bị và ghi kết quả (như worker backfill lịch sử `M03-F08` hoặc đồng bộ/truy vấn adapter); đồng thời mọi lệnh gửi tin & tải file đính kèm ngoài bắt buộc ủy thác sang `M19` (`C19` `EnqueueOutboundIntent`, `SEC04`, `lease_token` & bảng Reaper 8 nhánh).
  - **`INV-27`:** **Áp dụng trọng yếu** cho **`Messages`**, **`Message_Bodies/Notes`** *(kể cả ghi chú nội bộ và transcript/recording ref)* (`Nhóm C` hoặc bảng bất biến có ngoại lệ scrub PII): cấm tuyệt đối `privacy_redacted_at IS NULL`; bắt buộc `redacted_deletion_ledger_ids uuid[]`, `privacy_redaction_count`, `active_legal_hold_ids uuid[]`, giữ nguyên `content_sha256` gốc & tính riêng `redacted_content_sha256`, xử lý đầy đủ `M20.SubjectErasureExecuted` (`erased_subject_refs[]`, `endpoint_hmac_hashes_by_version[]`) cho đa chủ thể trong cùng một hội thoại/tin nhắn.
  - **`INV-28`:** **Áp dụng bắt buộc**: tách riêng `200 OK` vs `409 Conflict` trong ma trận `## 6.2` (`claim` đồng thời `OM-G03`, `resolve` đồng thời `OM-G09`, gửi trùng `idempotency_key`, phiên bản hội thoại cũ) và đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md`.

---

## 3. Đầu ra Cần Hoàn thành *(Phiên `M03` — Đã hoàn tất)*

- [x] **Đặc tả Module:** `02-specs/modules/M03-OMNICHANNEL-INBOX.md` (`38/38` owned + `13` `missing_owner` + `UC22`, `8` chức năng `M03-F01..F08` khớp `Master 3.3 L559-566`, `OM-G01..10`, `17` bảng tách theo `ADR-004` `Nhóm A/C` gồm `Conversation_Episodes` & `Message_Revisions`, `INV-26` + 8 nhánh Reaper `ADR-005` + hủy trước socket `C19.CancelStaleDomainOutboundIntents`, `INV-27` đa lần trên `Messages` & `Message_Revisions`, `INV-28` tách `200 OK` vs `409 Conflict`, `10` cột test matrix `Not Run`).
- [x] **Public Contract:** `02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md` (`C03` `Reviewed` — `5` Synchronous Ports gồm `TriageConversationSubject`, `LinkOrUnlinkBusinessSubject`, `SendScopedMessageFromDomain` khóa `(conversation, assignment, episode)`, `ListOpenConversationsForPrincipal / TransferConversationOwnership`, `QueryAuthorizedConversationContext` & `6` Lane 2 Events).
- [x] **Change Proposals Trực tiếp Liên quan:** [CR-20261117-M03-INBOX-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M03-INBOX-ALIGNMENT.md) và [CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md](../../02-specs/changes/archive/CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md) (`Applied & Archived`, đồng bộ `C14/M14`, `C19/M19`, `C20/M20`, `C23/M23`, `C24/M24`, `0` `[PENDING-BACKSYNC]`).
- [x] **Đồng bộ Kho & Đăng ký:** [GAPS.md](../GAPS.md) (`GAP-M03-01..05` đủ 7 trường), [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding`) | Sinh mới gói `context-M03.md` sau `M01`/`C01`, đọc Master (`2.7`, `3.3`, `3.12`, `4.17–4.22`, `5.16–5.18`, `6.5`, `9.x`), `C01`, `C14/16/19/20/23/24`, `ADR-001..009` | `Completed` | Đã xác nhận `C01` (`Draft Surface Frozen`) & quyết định `A1..A4` |
| 2 | Pha 2 (`Clarify`) | Rà checklist + `Cụm 1/2/3/5` (`domain-lenses.md`); lọc & chốt quyết định Tầng 1 (`BLK-M03-02`, `BLK-M03-03A/B`) | `Completed` | Chủ dự án đã duyệt `WAVE2-M03-CLARIFY-A1..A3` (`2026-11-17`) |
| 3 | Pha 3 (`Author`) | Verify packet; soạn `M03-OMNICHANNEL-INBOX.md`, `M03-INBOX-TRIAGE-HANDOFF.md` (`C03`), CR liên quan & `GAP-M03-01..05` | `Completed` | Tuân thủ `ADR-001..009` & `INV-26..28` |
| 4 | Pha 4 (`Analyze & Verify`) | Fresh-Context Re-Audit độc lập (`scratch/reaudit-M03.md`), vá 100% findings, archive CR & chạy `--build-registry` + `4` lệnh `05-tools/` | `Completed` | Đạt chuẩn `Master v1.9` + `0` `[PENDING-BACKSYNC]` |
| 5 | Kết phiên (`Handoff`) | Cập nhật bảng điều phối & sổ bàn giao; mở đường sang `M02` | `Completed` | Sẵn sàng mở phiên sạch `M02` |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

- **Phạm vi hợp pháp không bị chặn:** Kênh pilot & PoC (`GAP-08`, `GAP-M19-03/04`) **không chặn** soạn đặc tả `M03` hoặc test mock `Not Run`. Phụ thuộc sang `M11` (Wave 4) dùng Typed Handoff Port trên `C03` (`Pending Consumer Verification at Wave 4`), **không** kéo `M11` về Wave 2.

| ID Chặn | Vấn đề / Quyết định Còn thiếu | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Điều kiện Tiếp tục | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M03-01` | **Phụ thuộc đầu vào `M01` & `C01`:** Đã tiêu thụ trọn vẹn `C01` (`ResolveOrCreateProvisionalContact`, `LookupAuthorizedProfileBatch`, `BindOrVerifyIdentityEvidence`, `ContactUnmerged` -> `REASSIGN_REVIEW_REQUIRED`). | `Dependency` | Phiên `M01` + Chủ dự án | Đã hoàn tất không phát sinh nợ ngược lên `C01`. | `Closed (Consumed Cleanly)` |
| `BLK-M03-02` | **Quyết định Chatwoot vs CRM Native Router (`A1`):** Đã chốt `CRM Native Unified Inbox` là SSoT mặc định 100% (`CRM_NATIVE_SSOT`); vendor sync ngoài tắt mặc định (`GAP-M03-04`). | `Decision` | Chủ dự án (`2026-11-17`) | Đã cập nhật vào `M03` & `C03` (`OM-G10`). | `Closed (Approved A1 — CRM_NATIVE_SSOT)` |
| `BLK-M03-03` | **Ranh giới Masking/ACL `A2` & Bề mặt `C03` (`A3`):** Đã chốt `Strict Scoped Access + Queue Masking` (`A2`), `M03` giữ SSoT `Business_Subjects` + lõi `SLA_Episodes`, và khóa `C03` `5` Sync Ports + `6` Lane 2 Events (`A3`). | `Decision` | Chủ dự án (`2026-11-17`) | Đã khóa bề mặt `C03` v1.0 & đồng bộ CR. | `Closed (Approved A2 & A3)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

Module `M03` chỉ hoàn thành khi đạt đủ:
1. Bao phủ `100%` (`38/38`) owned IDs (gồm đủ `OM-G01..10`) và nhóm `missing_owner` liên quan (`GAP-03`); truy vết đầy đủ sang `M03-F01..F08` / `C03` / `## 6.2` (`Not Run`).
2. Không còn mục `Open` nào trong `Blocking Register`; mọi phụ thuộc sang `M11` giữ qua cổng typed trên `C03` (`Pending Wave 4 verification`), không tạo nợ `M11` sang Wave 2; mọi CR ngược vào `C01`/`C19`/`M20` (nếu phát sinh) đã đóng sạch (`[PENDING-BACKSYNC] = 0`).
3. Vượt qua `--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py` với `application_tests: "Not Run"`.
