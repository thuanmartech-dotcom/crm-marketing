# Change Proposal: CR-20261118-M03-THREAD-REVISION-SEND-GUARD

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261118-M03-THREAD-REVISION-SEND-GUARD`
- **Trạng thái:** `Applied & Archived` *(Chủ dự án đã chốt lần lượt `Q02`, `Q03`, `Q01` qua cổng hỏi tương tác ngày `2026-11-18`; đã đồng bộ đầy đủ tài liệu mục tiêu với `[PENDING-BACKSYNC] = 0`)*
- **Loại thay đổi baseline (nếu có):** `Không thay đổi Master v1.9` *(Khắc phục mâu thuẫn nội bộ của bản nháp `M03`/`C03` để khớp `Master L1418, L1422, L1440, L1442, L1519, L1545, L2819, L2848, L2850, L3835` và mở rộng additive tương thích ngược sang `C19/M19`, `C20`, `M23`)*
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Phân loại nguồn:** `[MASTER-CLARIFICATION]` + `[PROPOSED-EXTENSION]` + `[BACKWARD-CONTRACT-DRIFT]` *(Giữ nguyên nhãn `[PROPOSED]` kèm `Decision_Ref: CR-20261118-M03-THREAD-REVISION-SEND-GUARD`, tuyệt đối không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án` • `Approved_Scope: M03/C03 Q02 (Thread/Episode), Q03 (Message_Revisions & Context-Only Edit), Q01 (Assignment/Episode Send Guard & Pre-Socket Cancel via C19/M19) + INV-27 sync C20/M23` • `Decision_Ref: WAVE2-M03-RESEARCH-Q02-Q03-Q01; CR-20261118-M03-THREAD-REVISION-SEND-GUARD` • `Approved_At: 2026-11-18`
- **Tài liệu bị ảnh hưởng:**
  - Module (`Draft_Complete`): [M03-OMNICHANNEL-INBOX.md](../../modules/M03-OMNICHANNEL-INBOX.md)
  - Contract (`Draft Surface Frozen`): [M03-INBOX-TRIAGE-HANDOFF.md](../../contracts/M03-INBOX-TRIAGE-HANDOFF.md)
  - Upstream `Reviewed` Contracts & Modules (Additive Non-Breaking): [M19-DURABLE-INGEST-OUTBOX.md](../../contracts/M19-DURABLE-INGEST-OUTBOX.md) (`C19`), [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) (`M19`), [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`C20`), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) (`M23`)
  - Planning & Research: [GAPS.md](../../../03-planning/GAPS.md) *(cập nhật mô tả `Fail-Closed` của `GAP-M03-03`, giữ mở)*, [m03-research-20261118.md](../../../03-planning/research/m03-research-20261118.md), [M03-COMPLETION-PLAN.md](../../../03-planning/modules/M03-COMPLETION-PLAN.md), [02-specs/README.md](../../README.md), [DECOMPOSITION-PLAN.md](../../../03-planning/DECOMPOSITION-PLAN.md), [active-task.json](../../../03-planning/agent/active-task.json), [PROGRESS.md](../../../03-planning/agent/PROGRESS.md)

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

### 2.1. Vấn đề phát hiện (từ [m03-review-20261117.md](../../../03-planning/m03-review-20261117.md) `F01–F03` & [m03-research-20261118.md](../../../03-planning/research/m03-research-20261118.md) `R01–R03`)

1. **`R02` / `F02` (Xung đột tách `Conversations` sau `CLOSED` với khóa duy nhất `provider_thread_id`):** Bản nháp `M03` yêu cầu tạo bản ghi `Conversations` mới nối `parent_conversation_id` khi khách nhắn sau `CLOSED` (lúc `GAP-M03-03` ở `DRAFT` hoặc ngoài `reopen_window_hours`), nhưng lại khóa `UNIQUE (tenant_id, connection_id, provider_thread_id) WHERE provider_thread_id IS NOT NULL` (`Master L2819`). Khi nhà cung cấp gửi tin mới trên cùng `provider_thread_id`, lệnh `INSERT` hội thoại mới đụng khóa duy nhất.
2. **`R03` / `F03` (Mâu thuẫn giữa khử trùng sự kiện, `Content-Immutable` và `message edit` `OM-G02`):** Bản nháp `M03` coi trùng `(connection_id, provider_thread_id, provider_message_id)` là `No-op`, làm rơi sự kiện sửa tin hợp lệ (như Telegram `edited_message`), trong khi sửa trực tiếp `Messages` lại vi phạm `Content-Immutable` (`INV-27`).
3. **`R01` / `F01` (Thiếu khóa phiên bản phân công/episode tại điểm gửi và trước mở socket):** `M03-F04` và `C03-P03` mới kiểm `expected_permission_version` (`M14`), chưa khóa `expected_assignment_version` và `expected_episode_no`. Nhân viên A sau khi chuyển hội thoại cho B vẫn còn quyền cấp team nên tab cũ của A có thể gửi chồng, hoặc intent của A đã vào hàng đợi `M19` nhưng chưa chạm socket vẫn tiếp tục phát sau khi đã đổi người phụ trách.

### 2.2. Thay đổi đề xuất đã được Chủ dự án phê duyệt (`EARS [PROPOSED]`)

1. **`Q02` — Một `Conversations` bền vững cho mỗi `provider_thread_id` + Bảng `Conversation_Episodes` (`Nhóm A`):**
   - `[PROPOSED]` **When** tin inbound live hợp lệ đến trên cùng `provider_thread_id` bền vững của một `Conversations` đang `CLOSED`, **the M03-F01 ingest handler shall** chuyển `Conversations.status` từ `CLOSED -> OPEN` dưới khóa `CAS`, tăng `current_episode_no + 1` và chèn dòng mới vào `Conversation_Episodes` nối `prior_episode_id` (giữ nguyên toàn bộ lịch sử đóng và breach của các đợt trước); chỉ tạo dòng `Conversations` mới nối `parent_conversation_id` đối với kênh không có `provider_thread_id` bền vững (`provider_thread_id IS NULL`) theo `thread_session_rule_version`.
   - `[PROPOSED]` **If** `GAP-M03-03` đã `ACTIVE`, tin đến trong `reopen_window_hours` và hội thoại chỉ có duy nhất 1 `Business_Subjects` phù hợp để nối tiếp, **then the M03-F01 ingest handler shall** giữ `triage_state = CLASSIFIED` (`reopen_disposition = AUTO_CONTINUED_SINGLE_SUBJECT`) và mở `SLA_Episodes` mới nối `prior_episode_id`; **else** (đa subject, quá cửa sổ hoặc `[OPEN-GAP: GAP-M03-03]` còn `DRAFT`), **the handler shall** đặt `triage_state = REOPEN_REVIEW_PENDING` kèm `TRIAGE_PLACEHOLDER` mới và đồng hồ `INTAKE_TRIAGE` mang `origin_occurred_at` của tin mới mà không tự mở lại `Business_Subjects` cũ.
2. **`Q03` — Định danh `Messages` ổn định + Bảng `Message_Revisions` bất biến (`Nhóm A` + `INV-27`) & Edit Context-Only:**
   - `[PROPOSED]` **When** nhận sự kiện `M19.InboundEventPersisted` có `event_key` mới nhưng trùng `(tenant_id, connection_id, provider_thread_id, provider_message_id)` dưới dạng bản sửa nội dung của provider (`OM-G02`), **the M03-F01 ingest handler shall** giữ nguyên định danh `Messages` (và `content_sha256` bản đầu tiên nhận được), ghi thêm bản ghi bất biến vào `Message_Revisions` (`ORIGINAL | PROVIDER_EDIT`), chỉ nâng `current_revision_id` khi thứ tự revision của provider mới hơn bản hiện hành (bảo đảm `edit` đến trước `original` không bị lùi nội dung), bật `is_edited = true` & `has_unreviewed_edit = true`, và phát `M03.MessageReceived` với `message_event_kind = EDITED` + `revision_no` mà **tuyệt đối không tự tạo Lead mới, không lùi `origin_occurred_at` của SLA đang chạy, và không tự mở SLA mới hay tự reopen `RESOLVED`/`CLOSED`**.
   - `[PROPOSED]` **When** xử lý `M20.LegalHoldChanged` và `M20.SubjectErasureExecuted`, **the M03-F07 privacy handler shall** đồng bộ `active_legal_hold_ids[]` và thực thi scrub đa lần lũy tiến qua `privacy_erasure_system_role` (`redacted_deletion_ledger_ids[]`, `redacted_content_sha256`, giữ nguyên bất biến `content_sha256` gốc) bao phủ toàn bộ dòng `Message_Revisions` cùng `Messages`.
3. **`Q01` — Khóa nguyên tử `(expected_conversation_version, expected_assignment_version, expected_episode_no)` + Hủy trước socket qua `C19.CancelStaleDomainOutboundIntents`:**
   - `[PROPOSED]` **When** Agent hoặc domain gọi gửi phản hồi (`M03-F04` / `C03-P03`), **the M03-F04 outbound orchestrator shall** kiểm tra nguyên tử dưới khóa hội thoại bộ ba `(expected_conversation_version, expected_assignment_version, expected_episode_no)`, quyền/hiệu lực từng mục trong `response_targets[]`, và chế độ `send_authority_mode` (`ASSIGNEE_MATCH` đòi `actor_principal_id == assignee_id`; `SUPERVISOR_OVERRIDE` đòi quyền cấp trên + `override_reason` khác rỗng sau khi khớp version hiện hành); nếu lệch bất kỳ điều kiện nào phải trả `409 STALE_ASSIGNMENT_OR_EPISODE_VERSION` và giữ nguyên `Conversation_Drafts`.
   - `[PROPOSED]` **When** hội thoại đổi `assignee_id`, đóng/mở sang `episode_no` mới hoặc gỡ liên kết subject, **the M03 service shall** gọi đồng giao dịch `C19.CancelStaleDomainOutboundIntents` để chuyển mọi `Outbound_Intents` phản hồi của `conversation_id` chưa chạm socket (`http_attempted_at IS NULL`, kể cả đang `DISPATCHING` trước bước micro-commit `http_attempted_at` CAS) sang `BLOCKED_BY_POLICY` (`CANCELLED_STALE_ASSIGNMENT_OR_EPISODE`), báo `M19.OutboundDispatchResulted` về `M03` đánh dấu `CANCELLED_BEFORE_SEND` cho người phụ trách mới xem xét; với intent đã chạm socket (`http_attempted_at IS NOT NULL`), giữ nguyên cơ chế `ACCEPTED`/`UNKNOWN_OUTCOME` (`OM-G08`) và chỉ hoàn thành `SLA_Episodes` nếu `sla_episode_id` mục tiêu thuộc đúng `Messages.episode_no` vẫn đang `RUNNING`.

### 2.3. Không thuộc phạm vi (Non-goals)

- Không sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`.
- Không tự đóng `GAP-M03-01..05` hay `GAP-M16-07` (`W-T38`).
- Chưa xử lý các mục rà soát còn lại ngoài 3 quyết định này (`F04` concurrent scrub, `F05` `WEB_CHAT` upstream enum, `F06` UUID idempotency, `F07` multi-clock `Message_Subject_Links` UK, `F08`/`F09`, `Q04..Q06`); giữ nguyên trạng thái `M03` là `Draft_Complete` và `C03` là `Draft (Surface Frozen)`.

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** `Không` đối với các hợp đồng `Reviewed` Wave 1/1.5 (`C19`, `C20`, `C24`):
  - Trên `C19` & `M19`: chỉ bổ sung trường tùy chọn `domain_send_guard` (`nullable`), mã lý do `CANCELLED_STALE_ASSIGNMENT_OR_EPISODE`, và cổng mới `CancelStaleDomainOutboundIntents` (`§2.7`); giữ nguyên 100% 6 cổng hiện hữu, `lease_token` micro-commit/Pha 3 CAS và bảng Reaper 8 nhánh (`INV-26`). Đồng bộ ngay cả `C19` lẫn `M19` nên **`[PENDING-BACKSYNC] = 0`**.
  - Trên `C20` & `M23`: chỉ bổ sung liệt kê bảng con `M03.Message_Revisions` bên cạnh `M03.Messages` trong phạm vi `privacy_erasure_system_role` (`INV-27`).
  - Trên `C03` *(đang ở `Draft Surface Frozen` Wave 2)*: bổ sung khóa phiên bản bắt buộc `(expected_conversation_version, expected_assignment_version, expected_episode_no, send_authority_mode, override_reason)` trên `C03-P03 SendScopedMessageFromDomain` và trường additive `episode_no`, `message_event_kind`, `revision_no`, `current_revision_no`, `is_edited`, `has_unreviewed_edit` trên `C03-P05` & `M03.MessageReceived` (tương thích ngược với `C02` và `C24`).
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố trực tiếp `INV-06`, `INV-08`, `INV-09`, `INV-26` (tuyến tính hóa hủy trước socket với micro-commit `http_attempted_at` CAS), `INV-27` (mở rộng scrub đa lần lũy tiến sang `Message_Revisions`), và `INV-28` (tách riêng test `200 OK` vs `409 STALE_ASSIGNMENT_OR_EPISODE_VERSION`).
- **Tác động Test Matrix & GAPS:**
  - Cập nhật `M03-T03`, `M03-T05`, `M03-T12`, `M03-T23`, `OM-G02`, `C03-T03A`/`C03-T03B`, `C03-T07` và bổ sung `M03-T25A`, `M03-T25B`, `M03-T26`, `M03-T27` (ánh xạ `S01..S06`, toàn bộ `Not Run`).
  - Cập nhật cột `Fail-Closed` của `GAP-M03-03` trong `03-planning/GAPS.md` và `M03 §4.3` cho khớp quyết định `Q02` (vẫn giữ `GAP-M03-03` mở).

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã chốt các câu hỏi Blocking (`Q02`, `Q03`, `Q01`) từ Chủ dự án ngày `2026-11-18`.
- [x] Cập nhật `M03-OMNICHANNEL-INBOX.md`, `M03-INBOX-TRIAGE-HANDOFF.md` (`C03`), `M19-DURABLE-INGEST-OUTBOX.md` (`C19`), `M19-INTEGRATION-ADAPTERS-OUTBOX.md` (`M19`), `M20-SUPPRESSION-PRIVACY-GATE.md` (`C20`), `M23-SYSTEM-ADMIN-SECURITY-OPS.md` (`M23`) kèm `Decision_Ref` (`[PENDING-BACKSYNC] = 0`).
- [x] Cập nhật `03-planning/GAPS.md`, `03-planning/research/m03-research-20261118.md`, `03-planning/modules/M03-COMPLETION-PLAN.md`, `02-specs/README.md`, `03-planning/DECOMPOSITION-PLAN.md`, `03-planning/agent/active-task.json`, và `03-planning/agent/PROGRESS.md`.
- [x] Chạy tái sinh registry (`--build-registry`), tái kiểm packet M03 và chạy bộ kiểm chứng toàn kho theo `SKILL.md` Mục 4 (test ứng dụng giữ `Not Run`).
- [x] Chuyển file CR sang `02-specs/changes/archive/CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md` sau khi áp dụng xong.
