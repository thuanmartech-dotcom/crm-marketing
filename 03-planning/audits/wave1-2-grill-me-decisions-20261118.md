# Biên bản Quyết định Phiên `/grill-me` — Chốt Ưu tiên Wave 1 & Wave 2 (`GM-01` → `GM-10`)

- **Mã tham chiếu quyết định (`decision_ref`):** `DEC-20261118-WAVE1-2-GRILL-ME`
- **Ngày phê duyệt:** `2026-11-18`
- **Người phê duyệt:** `Chủ dự án (Project Owner)`
- **Tài liệu căn cứ đầu vào:** Phần 6 (`GM-01` → `GM-10`) của [wave1-2-ba-pm-audit-20261118.md](wave1-2-ba-pm-audit-20261118.md)
- **Baseline nghiệp vụ đối chiếu:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) — Phiên bản `1.9` (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`, `master_unchanged = true`)
- **Ranh giới ghi nhận của phiên này (`Theo lệnh Chủ dự án & GM-10`):**
  - **Read-Only `100%` trên `00-master/`, `01-architecture/` và `02-specs/`:** Toàn bộ `55/55` tệp giữ nguyên `SHA-256` (`zero_drift = true`, `diffs = []`).
  - **Chưa sửa các sổ điều phối phụ trợ trong phiên này:** Giữ nguyên trạng thái trên đĩa của [active-task.json](../agent/active-task.json), [GAPS.md](../GAPS.md), [RAID.md](../RAID.md), [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) và [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md); toàn bộ nội dung chốt dưới đây được bàn giao nguyên vẹn cho skill [crm-ba-spec](../../.agents/skills/crm-ba-spec/SKILL.md) thực thi theo **Lộ trình 2 Phiên (`Bước A` → `Bước B`)** tại Phần 3.
  - **Ngữ cảnh Protocol v2 & Kiểm thử ứng dụng:** Đã sinh mới và `--verify-packet` đạt `3/3` gói ngữ cảnh đại diện (`M02`, `M03`, `M13` — `context_valid = true`, `issues = []`), `token_telemetry = UNKNOWN`; trạng thái kiểm thử phần mềm ứng dụng giữ nguyên **`Not Run`** (`application_write_scope: null`).

---

## Phần 1. Bảng Tổng hợp Phán quyết Chính thức (`GM-01` → `GM-10`)

| Mã Quyết định | Tầng Ưu tiên | Hạng mục Quyết định Trọng tâm | Phán quyết Đã Chốt của Chủ Dự án | Tệp / Sổ Đích Chịu Tác động | Mốc Thực thi Bàn giao |
|---|:---:|---|---|---|---|
| **`GM-01`** | **Tầng 1** | Khép giao diện `M03 <-> M02` hậu `CR-20261118` (`AUD-W2-01`, `AUD-W2-02`) & đồng bộ `ISS-01` | **Chốt Phương án A:** Thêm `episode_no` vào `C03/C02` (+ đồng bộ `m03_sla_episode_id`), trả kèm `conversation_version + assignment_version` ở `C03-P05`, mở `send_authority_mode = LINKED_SUBJECT_OWNER` trên `C03-P03`, đồng bộ `5` tệp điều phối `ISS-01` & vá `verify_module_spec.py#L482`. | [M03](../../02-specs/modules/M03-OMNICHANNEL-INBOX.md), [C03](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md), [M02](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md), [C02](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md), [C23](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [CR-20261117-M02](../../02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md), `5` tệp điều phối & checker | **Bước A** *(Phiên 1 sau `/grill-me`)* |
| **`GM-02`** | **Tầng 1** | Số phận kênh `WEB_CHAT` (`AUD-W1-01` / `F05`) & chuẩn hóa kỹ thuật `M03/C03` (`AUD-W2-06`, `AUD-W2-08`) | **Chốt Phương án A:** Gỡ `WEB_CHAT` khỏi tập kênh active P0 của `M03/C03` (giữ đúng `5` kênh Master `2.7`, hoãn Livechat Widget sang `SL07`, không mở CR sửa 4 contract Wave 1) + phê duyệt trọn gói chuẩn hóa kỹ thuật `M03/C03` (`F06..F09`, `Q04..Q06`, `waiting_party`). | [M03](../../02-specs/modules/M03-OMNICHANNEL-INBOX.md), [C03](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md) | **Bước A** *(Phiên 1 sau `/grill-me`)* |
| **`GM-03`** | **Tầng 1** | Ba quyết định mở đường soạn thông suốt `M13` & `C13` (`AUD-W2-03`, `AUD-W1-02`, `BLK-M13-02/03`) | **Chốt trọn gói 3 mục:** (1) Tách `C13`, sửa `M13_PROJECT` ở `C03` & thêm `APPOINTMENT` ở `C24`; (2) Lịch `Confirmed` tự thỏa `Deals.next_action_at`, `Completed/NoShow` tự sinh `M02.Activities`, giữ reminder fire-at-due tại `M13`; (3) Kiểm inline hold PG, chặn cứng `409` vượt sức chứa phòng/thiết bị nhưng cho Manager override có lý do khi trùng lịch nhân sự + giữ GPS `M13-F07` ở `P2 OFF` trong `SL03`. | `M13-APPOINTMENTS-RESOURCES.md`, `M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13`), [C03](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md), [M02](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md), + `1` CR additive trên `C14/C20/C23/C24` | Nhãn `C03`/`M02` ở **Bước A**; soạn `M13/C13` + CR Wave 1 ở **Bước B** |
| **`GM-04`** | **Tầng 2** | Chống ma sát UX (`RSK-02`) & che PII trên Wave 2 (`M01`, `M02`, `M03`) | **Chốt trọn gói:** Che SĐT/Email trước `Claim` ở `Lead_Queues`, ẩn tiền Deal chéo nhóm, `Discovery` cho phép giá trị `0`, hạ worker SLA `M02` về `1` giao dịch DB nguyên tử; UI `M01` mặc định tường minh `VN (+84)` & khóa version Merge Preview; `M03` tự điền ngầm `<= 1` `response_target` & chặn trộn `"Provisional #..."`. | [M01](../../02-specs/modules/M01-CDP-IDENTITY-MERGE.md), [C01](../../02-specs/contracts/M01-IDENTITY-PROFILE-EVENTS.md), [M02](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md), [C02](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md), [M03](../../02-specs/modules/M03-OMNICHANNEL-INBOX.md) | **Bước A** *(Phiên 1 sau `/grill-me`)* |
| **`GM-05`** | **Tầng 2** | Quy tắc `In-flight Cutover` (`RSK-04`) & chuẩn khóa dòng đóng `GAP-M16-07` (`INV-27`) | **Chốt trọn gói:** (1) Bổ sung `CUTOVER_INFLIGHT` cho `M01/M02/M03` (tách SĐT trùng `CONFLICT`, MST B2B cũ `UNVERIFIED` tới `M08`, cấm mặc định `Consent = GRANTED`, tắt notify hàng loạt, tin sau `T_cutover` khớp Deal mở vào `REOPEN_REVIEW_PENDING`, ân hạn `72h` `next_action_at` & tách khỏi mẫu số `O01`); (2) Đóng `GAP-M16-07` & `M03 F04` bằng `SELECT ... FOR UPDATE` trên `Lane 3` + sổ quét xóa bù khi gỡ `Legal_Hold` + sửa câu chữ `M23 S-T08` / `ADR-004/005`. | Cutover + `M03 F04` trên `M01/M02/M03` & [GAPS.md](../GAPS.md); câu chữ [M23](../../02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md) | Phần Draft `M01..03` ở **Bước A**; CR `M23` + `ADR-004/005` ở **Bước B** *(+ `M16` ở Bước `20b`)* |
| **`GM-06`** | **Tầng 2** | Gỡ ma sát tạo việc nhanh trên `M16 / C16 / SL01` (`AUD-W1-05..07`) & lộ trình mở CR | **Chốt trọn gói & Gom về Bước `20b`:** Chấp thuận `[BASELINE-CHALLENGE]` `Simple Mode` (chỉ bắt buộc `title + assignee` khi `review_required = false`, bỏ ép `completion_criteria` & `due_at`) + mở `REASSIGN_REVIEWER` + cổng `AM/PM` xác nhận `DEFECT vs CHANGE` + `SL01` `8` bảng; gom toàn bộ vào **01 CR duy nhất tại Bước `20b` Đầu Wave 6**. | Ghi trước vào `MDQ-08` ở **Bước A**; sửa [M16](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md), [C16](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md), [SL01](../../02-specs/slices/SL01-INTERNAL-WORK.md) ở **Bước `20b`** | **Bước `20b` Đầu Wave 6** *(không phá khóa ở Wave 2)* |
| **`GM-07`** | **Tầng 2** | Kiến trúc `PostgreSQL-First` cắt gọn cho `SL00–SL03` (`Phần 5`) & đóng `Q08` | **Chốt phê duyệt:** Vận hành `SL00–SL03` trên **`1` cụm PostgreSQL duy nhất** (`~58` bảng active; kiêm RLS 6-GUC, `3` pool `SKIP LOCKED`, `pg_trgm + unaccent`, đọc thẳng version quyền từ PG; hoãn Redis/ES rời, VoIP, Auto-Router, RFM, PMS Sync, xoay khóa HMAC & tự động hóa 6-WAL DR sang `SL06–07 / Hardening`) và **chính thức đóng `Q08`**. | [RAID.md](../RAID.md) (`ASM-SZ-05`, `RSK-06`), [m03-research-20261118.md](../research/m03-research-20261118.md), và kim chỉ nam cho `ADR-010` / `SL00–SL03` | Ghi sổ `RAID` ở **Bước A**; thể chế hóa DDL ở **Đầu Wave 6 (`ADR-010`)** |
| **`GM-08`** | **Tầng 3** | Đóng `GAP-15`, chốt mô hình pháp nhân `O08` (`GAP-M14-03`) & dọn đường găng `SL00` | **Chốt đầy đủ 3 ý:** (a) Đóng `GAP-15` (`SOLO_PILOT -> TEAM` cần `>= 3` người duyệt độc lập, trần Break-glass TTL `<= 240` phút); (b) Chốt `O08`: `2` chi nhánh hiện tại thuộc **`1` PHÁP NHÂN DUY NHẤT** (`multi_branch_mode = true`, `multi_legal_entity_mode = false`); (c) Dời `5` GAP gắn nhầm khỏi cột chặn code `SL00`. | [GAPS.md](../GAPS.md) (`## 0`, `GAP-15`, `GAP-M14-03`, `GAP-06`), [RAID.md](../RAID.md) | **Bước A** *(cập nhật `GAPS.md` & `RAID.md`)* |
| **`GM-09A`** | **Tầng 3** | Tham số SLA đầu phễu & cửa sổ nối tiếp hội thoại sau `CLOSED` (`GAP-M03-02/03`, `GAP-M02-01`) | **Chốt Safe Default Pilot cho `SL02/SL03`:** `FRT` Inbox giờ hành chính `= 15 phút`; chạm Lead ngoài Inbox `= 60 phút` (tối đa `2` vòng thu hồi rồi về Manager Queue); `reopen_window_hours = 24h` (Chat/Zalo) & `72h` (Email); dừng đồng hồ SLA khi đạt biên nhận `ACCEPTED / SENT`. | [M03](../../02-specs/modules/M03-OMNICHANNEL-INBOX.md), [M02](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md), [GAPS.md](../GAPS.md) (`GAP-M03-02/03`, `GAP-M02-01`) | **Bước A** *(ghi nhận `[PROPOSED]` Safe Default)* |
| **`GM-09B`** | **Tầng 3** | Cổng `FAST_TRACK_APPROVED` đóng `Deal Won` trước Wave 3 `M07 Quote` (`GAP-M02-05`) | **Chốt phân tầng 2 cấp:** Cho phép `Sales Manager` duyệt `FAST_TRACK_APPROVED` (bắt buộc đính kèm báo giá PDF sạch trên `M23.Assets`) cho Deal thường; Deal vượt trần giá trị lớn (theo `M23-F04` ở `TEAM` mode) cần `CEO / Owner` duyệt cấp 2 — tự khóa cổng này ngay khi `M07 Quote` hoàn tất. | [M02](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md), [C02](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md), [GAPS.md](../GAPS.md) (`GAP-M02-05`) | **Bước A** *(cập nhật `M02/C02` & `GAP-M02-05`)* |
| **`GM-10`** | **Tầng 3** | Phê duyệt `MDQ-06..11`, ranh giới ghi tệp phiên này & lộ trình thực thi kế tiếp | **Chốt phê duyệt:** Duyệt danh mục `MDQ-06..11`; phiên hôm nay **chỉ ghi Biên bản Quyết định** (+ `PROGRESS`/`README`); sau đó thực thi đúng **2 phiên sạch nối tiếp (`Bước A` → `Bước B`)** để khép trọn vẹn Wave 2 lên `Reviewed`. | [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md), [RAID.md](../RAID.md), [GAPS.md](../GAPS.md) ở **Bước A**; trình ký `Reviewed` toàn Wave 2 cuối **Bước B** | **Bước A** → **Bước B** |

---

## Phần 2. Đặc tả Chi tiết Các Quyết định Đã Chốt (`Bàn giao Không Hỏi Lại cho crm-ba-spec`)

> [!IMPORTANT]
> Mọi quy định dưới đây mang mã phê duyệt **`decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`**. Khi `crm-ba-spec` áp dụng vào đặc tả ở Bước A, Bước B và Bước `20b`, bắt buộc giữ nhãn **`[PROPOSED]` kèm `decision_ref`** (tuyệt đối không tự đổi nhãn thành `[MASTER]` trước khi chạy chế độ `master-sync` nâng `Master v2.0`).

### 2.1. Cụm Tầng 1 — Khép Giao diện Liên Module Wave 2 & Mở Đường Phiên Sạch `M13`

1. **`[GM-01]` Khép giao diện `M03 <-> M02` hậu `CR-20261118` & Đồng bộ `ISS-01`:**
   - **Định danh đợt hội thoại trên phễu Lead (`AUD-W2-01`):**
     - Bổ sung `episode_no` (`integer >= 1`) vào sự kiện `M03.ConversationTriaged`, cổng `C03-P01 TriageConversationSubject`, và cổng `C02-P01 IntakeLeadFromChannel` (mở tiền điều kiện chấp nhận cả trạng thái `REOPEN_REVIEW_PENDING`).
     - Khóa chống trùng nguồn kênh của `M02.Leads` bao hàm `episode_no` (hoặc chuẩn hóa `source_id` gắn đợt cho nguồn `M03_INBOX`) sao cho: replay webhook trong cùng `episode_no` vẫn idempotent `100%`, nhưng khách cũ nhắn lại sau `CLOSED` mở `episode_no = 2+` (được Triage phân loại nhu cầu mua mới) tạo được `Lead` mới hợp lệ có lineage (`CMO-U01`), không đụng khóa `UNIQUE` của đợt cũ.
     - Ở nhánh tự nối tiếp `AUTO_CONTINUED_SINGLE_SUBJECT`, đồng bộ cập nhật `m03_sla_episode_id` mới sang bản ghi `M02` liên kết để không trôi đồng hồ phối hợp.
   - **Quyền gửi tin liên miền từ màn hình Lead/Deal (`AUD-W2-02`):**
     - Mở rộng `C03-P05 QueryAuthorizedConversationContext` trả kèm `conversation_version`, `assignment_version` và `current_episode_no`.
     - Bổ sung giá trị **`LINKED_SUBJECT_OWNER`** vào enum `send_authority_mode` trên `C03-P03 SendScopedMessageFromDomain` (và `domain_send_guard`): cho phép `Principal` đang là `owner_id` hợp lệ của `Lead` hoặc `Deal` đang `OPEN` gắn với hội thoại gửi phản hồi hợp lệ (vẫn kiểm chặt CAS `(expected_conversation_version, expected_assignment_version, expected_episode_no)` chống đua lệnh) mà không buộc Lễ tân/CS phải nhả `Conversations.assignee_id`.
   - **Đồng bộ kho `ISS-01` & Vá điểm mù Checker (`F-SYS-01`):**
     - Bổ sung consumer `M02` còn sót tại `M23.AssetScanStatusUpdated` (`C23#L344`) + hoàn thiện dòng `Change Proposals` & số đếm tóm tắt (`AUD-W1-04`), sau đó chuyển [CR-20261117-M02-PIPELINE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md) sang `Applied & Archived` tại `02-specs/changes/archive/`.
     - Đồng bộ cả `5` tệp điều phối ([active-task.json](../agent/active-task.json), [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md), [M02-COMPLETION-PLAN.md](../modules/M02-COMPLETION-PLAN.md)) ghi nhận đúng `M02 = Draft_Complete` và `C02 = Draft_Surface_Frozen`.
     - Nâng cấp `check_cross_doc_consistency` trong `05-tools/verify_module_spec.py` & `05-tools/context_integrity.py` để quét cả `wave2_specs..wave5_specs` và kiểm chiều ngược từ tệp thực tế trong `02-specs/modules/*.md` & `02-specs/contracts/*.md` về Manifest/README.

2. **`[GM-02]` Gỡ `WEB_CHAT` khỏi P0 & Chuẩn hóa Kỹ thuật `M03 / C03`:**
   - **Loại bỏ lệch kênh `WEB_CHAT` (`AUD-W1-01` / `F05`):** Gỡ `WEB_CHAT` khỏi tập enum kênh active P0 trên bản nháp `M03` và `C03`, giữ đúng `5` kênh chuẩn của `Master 2.7` (`FACEBOOK_MESSENGER`, `ZALO_OA`, `TELEGRAM`, `EMAIL`, `VOICE_CALL`; kênh `WEB_FORM` 1 chiều đi thẳng đường ingest form). Hoãn Livechat Widget sang `SL07` — **không mở CR sửa 4 hợp đồng Wave 1 (`C19`, `C20`, `C14`, `M24`)**.
   - **Gói chuẩn hóa kỹ thuật trên bản nháp `M03 / C03` (`AUD-W2-06`, `AUD-W2-08`):**
     - `F06`: Đổi kiểu `client_request_id` trên toàn bộ port của `C03` sang `UUID` khớp `Messages.client_request_id` và `C19.EnqueueOutboundIntent`.
     - `F07`: Sửa khóa duy nhất của `Message_Subject_Links` với `link_role = 'RESPONSE_TO'` thành `(tenant_id, message_id, sla_episode_id)` để `1` tin trả lời đóng được đồng thời nhiều clock (`FRT` + `PROMISED_UPDATE`) của cùng subject; bổ sung `expected_conversation_version` vào `C03-P02`.
     - Hậu `CR-20261118`: Cho phép `Message_Revisions.provider_event_id` nhận `NULL` (hoặc khóa nội bộ riêng) cho tin outbound / `INTERNAL_NOTE`; bổ sung `CANCELLED_BEFORE_SEND | UNKNOWN_OUTCOME` vào enum `delivery_status` của `M03.MessageDeliveryOrReadRecorded`.
     - `F08`, `F09` & `waiting_party`: Trả mảng `active_sla_episodes[]` trên `C03-P05`; đồng bộ mã lỗi lệch `permission_version` khớp `C14`; thống nhất ngữ nghĩa `waiting_party` xuyên suốt `M03` & `C03` là ***"Bên phải hành động kế tiếp"*** (`AGENT` = nhân viên phải trả lời khách; `CUSTOMER` = đang chờ khách phản hồi).
     - `Q04`, `Q05`, `Q06`: Nhả slot capacity ngay khi hội thoại sang `RESOLVED` và thu hồi cả assignment dormant khi nhân sự `OFFBOARD` (`Q04`); job định tuyến đến trễ khi hội thoại đã có chủ hoặc đã đóng thì xử lý `No-op` an toàn (`Q05`); lưu tách bạch `source_mode` + `processing_mode` trên từng tin nhắn (`Q06`) và phát tín hiệu làm mới `M24-F06` khi `Resolve / Close / Unlink`.

3. **`[GM-03]` Ba Quyết định Tầng 1 Mở Khóa Phiên Sạch `M13` (`Lịch hẹn & Đặt tài nguyên`):**
   - **Hợp đồng công khai `C13` & Khớp nhãn liên module:**
     - Bắt buộc tách hợp đồng công khai `02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13`) thay cho dấu `—` trong [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md) để khép kín `6` giao điểm (`M16-F07` đọc khoảng bận `CRM_APPOINTMENT | RESOURCE_MAINTENANCE` không trộn phép `M22` chống trừ kép; `W-F03` thao tác từ `My Work`; `M02` đồng bộ `next_action_at` & `Activities`; `M03` link subject; `M14-F06` offboarding; `M24` read-model/bulk guard).
     - Sửa lỗi ghi nhầm `M13_PROJECT` trên `C03` (`#L56, L557, L592`) thành `M16_PROJECT_DELIVERY | M13_APPOINTMENT` và thêm `appointment_id` vào `M03.Business_Subjects`; mở rộng additive `APPOINTMENT` trên `C24#L54` (+ `RESOURCE_BOOKING`/`APPOINTMENT` trên `C14`, `C20`, `C23` trong CR gom của Bước B).
   - **Chống nhập liệu kép cho Sales & Cơ chế hủy nhắc lịch `100%` (`M13-AC03`):**
     - Một lịch hẹn ở trạng thái `Confirmed` gắn với `Deal OPEN` **tự động thỏa mãn nghĩa vụ `Deals.next_action_at`** trên `M02` (cấm ép Sales tạo thêm `Task` giả trên `M16`); khi ghi nhận kết quả `Completed / NoShow` trên `M13` tự động phát sự kiện sinh `M02.Activities (MEETING)`.
     - Hàng đợi nhắc lịch giữ tại bảng `M13.Appointment_Reminders` theo mô hình **fire-at-due** (chỉ đẩy sang `C19` / `C24` đúng thời điểm đến hạn nhắc), giúp lệnh đổi/hủy lịch (`M13-F05`) hủy tức thì `100%` lời nhắc cũ ngay trong DB của `M13` mà không cần sửa khóa `caller_module = M03` trên `C19.CancelStaleDomainOutboundIntents`.
   - **Kiểm giữ chỗ nguyên tử, Sức chứa vật lý vs Nhân sự & Khóa GPS:**
     - Lúc `Confirm` lịch hẹn (`M13-F04`), kiểm inline `hold_expires_at > now()` bằng khóa nguyên tử PostgreSQL ngay trong câu lệnh xác nhận (`RV04` — không phụ thuộc cron sweep đã chạy hay chưa).
     - **Chặn cứng `409` tuyệt đối** khi vượt sức chứa vật lý của phòng họp / thiết bị / studio; đối với trùng lịch cá nhân của nhân sự tham gia, cảnh báo xung đột nhưng cho phép `Manager / Điều phối` **override kèm lý do bắt buộc & ghi audit** (`CEO-U21`, `Master L1021`).
     - Giữ cứng tính năng Check-in tọa độ GPS thực địa (`M13-F07`) ở trạng thái **`P2 OFF`** trong toàn bộ lát cắt `SL03` (mặc định ghi nhận kết quả cuộc hẹn bằng ghi chú/biên bản chuẩn, thiếu GPS không bao giờ tự suy là `No-show`).

---

### 2.2. Cụm Tầng 2 — Chống Ma sát Vận hành (`RSK-02`), Chuyển đổi Dữ liệu Sống (`RSK-04`), Đóng `GAP-M16-07` & Cắt gọn Hạ tầng (`RSK-03`)

4. **`[GM-04]` Quy tắc Chống Ma sát UX (`Progressive Disclosure`) & Bảo vệ PII trên Wave 2:**
   - **Trên `M02 / C02`:**
     - **Che SĐT/Email (`090***1234`) trong `Lead_Queues`** trước khi Sales bấm `Claim` CAS thành công (chặn hành vi chọn lọc Lead ngon hoặc gọi lén qua Zalo cá nhân né đồng hồ SLA).
     - **Ẩn trường giá trị tiền của `Deal`** giữa các Sales không thuộc cùng nhóm được cấp quyền (`Entity_Team_Grants`) trong bảng `4.5`.
     - Khóa tạo `Lead` nhanh `<= 3` trường, log cuộc gọi `2` chạm; khi `ConvertLeadToDeal` ở Stage `Discovery`, **cho phép `service_amount = 0` / `media_amount = 0`** (ngân sách chưa rõ), chỉ bắt buộc `> 0` khi kéo sang Stage `Proposal` trở đi.
     - Bổ sung `next_action_state: SCHEDULED | UNSCHEDULED_NEEDS_FOLLOWUP` trên `Deals` để xóa bẫy báo quá hạn giả sau khi hoàn tất Task cũ; lọc bỏ sự kiện `M03.MessageReceived (message_event_kind = EDITED)` không sinh bản ghi `M02.Activities` trùng; đơn giản hóa worker thu hồi SLA nội bộ (`Lead_SLA_Trackers`) về **`1` giao dịch PostgreSQL nguyên tử (`INV-06`)** (bỏ tách 3 pha `http_attempted_at` không cần thiết).
   - **Trên `M01 / C01`:**
     - Cho phép cấu hình chọn sẵn mặc định tường minh `Quốc gia = VN (+84)` trên Form Tạo nhanh và Wizard Import CSV để nhân viên gõ `09xx` mượt `1` chạm (trong khi cổng API nền thiếu mã vùng vẫn từ chối `422` an toàn).
     - Bổ sung `proposed_survivor_id`, `field_resolution_map_json` và cặp `expected_version` trên `Duplicate_Candidates` phục vụ duyệt kép `Maker != Checker` (`M01-F04` — tự hủy phiếu `409` nếu hồ sơ bị sửa lệch version trong lúc chờ Checker).
     - Chỉnh ví dụ `C01 §2.1` gán đúng `lifecycle_stage = "SUBSCRIBER"` cho khách mới nhắn tin chưa qua bước Triage (khớp [GLOSSARY.md](../../01-architecture/GLOSSARY.md)).
   - **Trên `M03 / C03`:**
     - Trên khung soạn thảo Composer, **tự điền ngầm `response_targets[]`** khi hội thoại chỉ có `<= 1` subject/nghĩa vụ đang mở (chỉ hiện chip bắt chọn khi có `>= 2` nghĩa vụ mở cạnh tranh).
     - Cho phép `Deal Owner` ghi `INTERNAL_NOTE` trao đổi nội bộ với CS mà không bị chặn `409`; chặn trộn tên giả `"Provisional #..."` vào biến mẫu tin nhắn gửi ra ngoài cho khách (`OM-G06`).

5. **`[GM-05]` Quy tắc `CUTOVER_INFLIGHT` từ Excel/Zalo/Pancake (`RSK-04`) & Chuẩn Khóa Dòng Đóng `GAP-M16-07` (`INV-27`):**
   - **Chế độ chuyển đổi dữ liệu đang chạy sống (`CUTOVER_INFLIGHT` cho `SL02 / SL03`):**
     - `M01`: Khi nạp danh bạ Excel/công cụ cũ có SĐT trùng nhau, tách vào trạng thái `CONFLICT` + đẩy `Duplicate_Candidates` cho Data Steward xử lý (không ghi đè mù); cho phép nạp `Accounts` B2B cũ chưa kịp thu thập MST ở trạng thái `tax_verification_status = UNVERIFIED` ở đầu phễu (chỉ chặn cứng trước khi phát hành Hợp đồng `M08`); **tuyệt đối cấm mặc định `Consent = GRANTED`** cho dữ liệu import; bật cờ `suppress_automation_on_cutover = true` tắt bắn Journey/Notify hàng loạt.
     - `M03`: Xác lập mốc `T_cutover` theo từng kết nối kênh — tin trước `T_cutover` nạp ở chế độ `BACKFILL` (chỉ dựng lịch sử & cửa sổ tương tác `48h/7d`, không đẻ SLA/Lead mới); tin khách nhắn sau `T_cutover` nếu khớp `Contact` đang có `Lead/Deal` cutover mở thì đưa vào `REOPEN_REVIEW_PENDING` để gắn nối tiếp thay vì đẻ Lead trùng; khử `native_app_echo` trong giai đoạn chạy song song.
     - `M02`: Bổ sung `intake_mode = CUTOVER_INFLIGHT` (bên cạnh `LIVE` và `BACKFILL_HISTORY`) cho phép nạp các Deal đang đàm phán dở trên Excel vào thẳng đúng Stage hiện tại (`Proposal`, `Negotiation`, `OnHold`) kèm **ân hạn `72 giờ`** để Sales bổ sung `next_action_at`, đồng thời **tách riêng khỏi mẫu số tỷ lệ chuyển đổi khách mới tháng Go-Live (`O01`)**.
   - **Đóng dứt điểm `GAP-M16-07` & `M03 F04` bằng chuẩn khóa dòng thống nhất:**
     - Mọi worker thực thi xóa PII đa chủ thể (`privacy_erasure_system_role` chạy trên `Lane 3`) khi cập nhật các bảng thuộc danh mục `Nhóm A Content-Immutable` (`M16.Task_Submissions`, `M03.Messages`, `M03.Message_Revisions`, `M02.Activities`...) bắt buộc lấy khóa dòng **`SELECT ... FOR UPDATE` trong giao dịch ngắn**, nối tiếp `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc và tính lại `redacted_content_sha256` tuần tự không bao giờ ghi đè mất dấu nhau.
     - Khi bản ghi đang vướng `cardinality(active_legal_hold_ids) > 0`, ghi vào sổ chờ quét xóa bù để tự động thực thi ngay khi nhận sự kiện `M20.LegalHoldChanged` làm số lượng hold về `0`.
     - Sửa câu chữ tại `M23#L600` (`S-T08`) và [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md) / [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md) thành quy tắc tham chiếu danh mục bảng `Nhóm A Content-Immutable` tuân thủ `INV-27`.

6. **`[GM-06]` Gỡ Ma sát Tạo Việc Nhanh trên `M16 / C16 / SL01` & Khóa Thời điểm Gom CR tại Bước `20b` Đầu Wave 6:**
   - **Nội dung nghiệp vụ đã duyệt (`[BASELINE-CHALLENGE]`):**
     - Mở chế độ **`Simple Mode / Quick Task`** cho `work_type IN ('PERSONAL', 'INTERNAL')` có `review_required = false`: chỉ bắt buộc nhập `title` (+ `assignee`), trường `due_at` là tùy chọn, và **bỏ bắt buộc nhập `completion_criteria`** (chỉ ép `422 CRITERIA_REQUIRED` khi `review_required = true` hoặc `work_type = 'PROJECT'`).
     - Bổ sung lệnh `REASSIGN_REVIEWER` cho `Team Lead / Queue Manager` để gỡ kẹt khi task nằm ở `IN_REVIEW` mà Reviewer vắng mặt đột xuất.
     - Thêm cổng `AM/PM` nội bộ xác nhận phân loại `DEFECT vs CHANGE` trước khi trừ hạn mức sửa đổi SOW của khách (`PORTAL_CLIENT` không tự quyết định trực tiếp việc trừ quota).
     - Bổ sung bảng `4.5` khóa quyền `FINANCIAL_COST_READ` đối với `Time_Entries.applied_rate_snapshot` (chống suy diễn lương `M22`), quy tắc `Clean Cutoff` (`SL01`) + `suppress_downstream_billing_trigger` (`SL04`), đồng bộ tên cột `lifecycle` & `current_assignee_id` trên `SL01`, bổ sung `UF-M16-01..04`, và chốt phạm vi `SL01` gồm đúng **`8` bảng** (thêm `Task_Comments` text-only, hoãn `Task_Board_Stages` sang `SL06`).
   - **Kỷ luật quản trị thay đổi:** Giữ nguyên khóa `Reviewed` của `M16`, `C16`, `SL01` trong suốt Wave 2–5; chỉ ghi trước vào `MDQ-08` ở Bước A và **gom toàn bộ sửa đổi trên vào đúng `01` Change Proposal duy nhất tại Bước `20b` Đầu Wave 6** (cùng đợt lập `UX-IA-DESIGN-SYSTEM.md` & `ADR-010`).

7. **`[GM-07]` Phê duyệt Kiến trúc `Single-Cluster PostgreSQL-First` cho `SL00–SL03` & Chính thức Đóng `Q08`:**
   - **Đóng giả thuyết `Q08`:** Xác nhận bằng chứng định lượng rằng bảng `Principal_Permission_Versions` (`< 200` dòng cho `~45` nhân sự nội bộ + Portal pilot) nằm gọn trong `1` trang `8 KB` Shared Buffers của PostgreSQL, tốn `~1%` vCPU ở đỉnh `50 req/s` — **bãi bỏ hoàn toàn việc dựng Redis cache phân tán ở MVP**.
   - **Khóa biên giới hạ tầng MVP (`SL00–SL03`, `~58` bảng active / `162` bảng spec):**
     - Duy nhất **`1` cụm Managed PostgreSQL** gánh toàn bộ: `FORCE RLS` 6-GUC, Outbox nội bộ + `3` worker pool `SKIP LOCKED`, `Internal_Notifications`, tìm kiếm `pg_trgm + unaccent`, và kiểm tra version quyền trực tiếp.
     - Giữ `Schema-Complete` trong tài liệu đặc tả (`INV-15`), nhưng tắt qua Feature Flag và đẩy toàn bộ thành phần hạng nặng sang **`SL06–SL07` hoặc pha `Hardening`**: cụm Redis / Kafka / Elasticsearch rời, VoIP Callbar (`Call_Sessions`), Auto-Router đa chiều (`Claim CAS` thủ công đủ 100% cho `5–15` người trực), phân nhóm RFM, đồng bộ PMS 2 chiều, `Cold_Archive_Partitions`, xoay khóa `HMAC` đa phiên bản (`MVP` chạy `hmac_key_version = 'v1'`), AI `Placeholder_Vault`, và tự động hóa 6 kho PITR WAL (`MVP` dùng SQL runbook kiểm soát).

---

### 2.3. Cụm Tầng 3 — Tham số Chính sách Đường găng & Điều phối Sổ Quản trị Dự án

8. **`[GM-08]` Đóng `GAP-15`, Khóa Mô hình Pháp nhân `O08` (`GAP-M14-03`) & Làm Sạch Đường găng `SL00`:**
   - **Đóng `Design Blocker` `GAP-15`:** Chốt ngưỡng tối thiểu nâng chế độ vận hành từ `SOLO_PILOT -> TEAM` (`M23-F05`) là **`>= 3` người phê duyệt độc lập**, và trần thời gian sống tối đa của quyền khẩn cấp Break-glass (`M23-F03`) là **`<= 240 phút` (`4 giờ`)**.
   - **Chốt tham số doanh nghiệp `O08` (`GAP-M14-03`):** Xác nhận `2` chi nhánh hiện tại của công ty thuộc **`1` PHÁP NHÂN DUY NHẤT** (`multi_branch_mode = true`, `multi_legal_entity_mode = false` — vận hành với `1` `default_legal_entity_id` thống nhất nhưng vẫn giữ nguyên cột `legal_entity_id` trong Base Schema `Nhóm A` theo `ADR-004` để không phải sửa DDL nếu sau này mở công ty con).
   - **Tinh lọc Đường găng `SL00` tại Mục `## 0` của [GAPS.md](../GAPS.md):** Dời `5` GAP gắn nhầm khỏi cột `Implementation Blocker` của `SL00` (`GAP-M14-02` sang `SL04/SL08`; `GAP-M20-01`, `GAP-M20-02` sang `Activation Blocker SL06/Hardening`; `GAP-M20-03` sang `Hardening`; `GAP-M20-07` sang `SL02 Live / SL07 AI`). Sau khi đóng `GAP-15` và `GAP-M14-03`, đường găng trước code `SL00` chỉ còn đúng `ADR-010` (`GAP-02` + `GAP-18`) và lệnh mở cổng `Stage-Gate` của Chủ dự án (`GAP-01`).

9. **`[GM-09A & GM-09B]` Chốt Bộ Tham số Safe Default Đầu Phễu & Cổng `FAST_TRACK_APPROVED` cho `SL02 / SL03`:**
   - **`GM-09A` — SLA Phản hồi & Cửa sổ Nối tiếp Hội thoại (`GAP-M03-02/03`, `GAP-M02-01`):**
     - Ngưỡng phản hồi đầu tiên trong giờ hành chính (`System_Calendars`): **`FRT` Inbox `= 15 phút`**; **chạm `Lead` ngoài Inbox `= 60 phút`** với tối đa **`max_auto_reclaim_cycles = 2` vòng thu hồi tự động** trước khi đẩy vào `Manager Escalation Queue`.
     - Cửa sổ mở lại nối tiếp sau khi hội thoại `CLOSED`: **`reopen_window_hours = 24 giờ`** cho kênh Chat/Zalo/Messaging và **`72 giờ`** cho kênh Email.
     - Mốc biên nhận dừng đồng hồ `FRT / NRT`: dừng ngay khi kênh trả về **`ACCEPTED / SENT`** (không phạt SLA nhân viên khi thiết bị khách hàng tắt mạng chưa trả `DELIVERED`). *(Lưu làm cấu hình `Safe Default [PROPOSED]` nạp sẵn qua `M23.Policy_Versions`, cho phép Ops tinh chỉnh động không cần sửa code).*
   - **`GM-09B` — Cổng Đóng `Deal Won` Tạm thời Trước Wave 3 `M07 Quote` (`GAP-M02-05`):**
     - Kích hoạt cơ chế chuyển tiếp có kiểm soát `commercial_gate_mode = FAST_TRACK_APPROVED`: mọi `Deal Won` bắt buộc đính kèm **file báo giá PDF đã quét sạch (`M23.Assets.scan_status = 'CLEAN'`)** và được **`Sales Manager` phê duyệt**; đối với các Deal vượt ngưỡng giá trị lớn theo quy tắc ma trận `M23-F04` (khi vận hành ở chế độ `TEAM`), bắt buộc có phê duyệt cấp 2 của **`CEO / Owner`**.
     - Cổng `FAST_TRACK_APPROVED` mang tính bắc cầu cho `SL03` và **tự động khóa/thu hồi** ngay khi module `M07 Quote` lên sóng.

10. **`[GM-10]` Phê duyệt Danh mục `MDQ-06..11` & Khóa Trình tự Thực thi 2 Phiên Nối tiếp:**
    - Phê duyệt toàn bộ `6` mục chờ hợp nhất cấp BRD **`MDQ-06` → `MDQ-11`** (đã lọc chuẩn Tầng 1 tại Mục `4.1` của [wave1-2-ba-pm-audit-20261118.md](wave1-2-ba-pm-audit-20261118.md#L142-L152), bao gồm cả phần mở rộng `[BASELINE-CHALLENGE]` `Simple Mode` trong `MDQ-08` và 3 chế độ `LIVE / CUTOVER_INFLIGHT / BACKFILL_HISTORY` trong `MDQ-11`) để ghi vào [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) ngay ở Bước A.
    - Xác nhận trình tự thực thi tối ưu gồm **2 phiên sạch nối tiếp của `crm-ba-spec`** (chi tiết tại Phần 3 bên dưới).

---

## Phần 3. Lộ trình Bàn giao Thực thi Khép Kín (`Bước A` → `Bước B` → `Bước 20b`)

```mermaid
flowchart LR
  GM["Phiên /grill-me 18/11 (Đã chốt GM-01..10, Zero-Drift 02-specs/)"] --> StepA["Bước A: Phiên 1 crm-ba-spec (Hoàn thiện Draft M01/M02/M03 + Vá Checker + Ghi MDQ/RAID/GAPS)"]
  StepA --> StepB["Bước B: Phiên 2 crm-ba-spec (Soạn M13 + C13 + 01 CR Gom Wave 1 -> Ký Reviewed Toàn Wave 2)"]
  StepB --> Wave35["Wave 3 -> Wave 5 (Bóc tách tuần tự M07..M18)"]
  Wave35 --> Step20b["Bước 20b Đầu Wave 6 (UX-IA + ADR-010 PG-First + 01 CR Gom M16/C16/SL01)"]
```

### 3.1. Checklist Nhiệm vụ Bước A *(Phiên sạch kế tiếp — Giao `crm-ba-spec` hoàn thiện cụm nháp Wave 2 hiện có)*
1. **Cập nhật trực tiếp bản nháp `M01/C01`, `M03/C03`, `M02/C02`** theo đúng `GM-01`, `GM-02`, `GM-03` (phần nhãn `C03` & hook `M02`), `GM-04`, `GM-05` (phần `CUTOVER_INFLIGHT` & `M03 F04`), `GM-09A`, `GM-09B`.
2. **Hoàn tất chuẩn Nhóm A cho `M01`, `M02`, `M03`:** Bổ sung User Flow 2 tầng (`UF-M01-01..03`, `UF-M02-01..04`, `UF-M03-01..04`, xóa sạch thẻ `<br/>` trong Mermaid tại `M02#L107–123`), đủ `5` mục chuẩn BA v2 (`Implementation_Complexity`, bảng `4.5`, `Progressive Disclosure` & `Templates`, `In-flight Cutover`), và **gỡ `M01`, `M02`, `M03` khỏi `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES`** trong `05-tools/verify_module_spec.py`.
3. **Đóng `ISS-01`, vá Checker & đóng `CR-20261117-M02`:** Bổ sung `M02` vào `C23#L344` + hygiene số đếm (`AUD-W1-04`), chuyển `CR-20261117-M02-PIPELINE-ALIGNMENT.md` sang `02-specs/changes/archive/`, đồng bộ cả `5` tệp điều phối (`M02 = Draft_Complete`, `C02 = Draft_Surface_Frozen`), và nâng cấp `verify_module_spec.py#L482` + unit tests quét đủ `wave2_specs` & chiều ngược từ đĩa.
4. **Cập nhật đồng bộ 3 sổ quản trị ở `03-planning/`:** Ghi `MDQ-06..11` vào [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md); thêm `ASM-SZ-05`, `RSK-06`, đóng `ISS-01` & mở `ISS-03` trong [RAID.md](../RAID.md); cập nhật `GAP-15`, `GAP-M14-03` (`O08`), `GAP-M03-02/03`, `GAP-M02-01/05` và dọn mục `## 0` trong [GAPS.md](../GAPS.md) (giữ `GAP-M16-07` chờ Bước B khi cập nhật xong `ADR-004/005` & `M23`).

**Câu lệnh gọi nhanh Bước A (Copy & Paste cho phiên mới):**
> `Dùng skill crm-ba-spec thực thi trọn vẹn Bước A theo Biên bản Quyết định 03-planning/audits/wave1-2-grill-me-decisions-20261118.md (decision_ref: DEC-20261118-WAVE1-2-GRILL-ME): cập nhật dứt điểm cụm bản nháp M01/C01, M03/C03, M02/C02 (gồm cả User Flow 2 tầng, 5 chuẩn BA v2 & gỡ miễn trừ M01/M02/M03 trong verify_module_spec.py), hoàn tất C23#L344 + đóng/archive CR-20261117-M02, đồng bộ 5 tệp điều phối ISS-01, nâng cấp checker quét wave2_specs, và cập nhật MASTER-DELTA-QUEUE.md (MDQ-06..11), RAID.md, GAPS.md.`

### 3.2. Checklist Nhiệm vụ Bước B *(Phiên sạch thứ 2 — Giao `crm-ba-spec` mở mới `M13 + C13` & khép Wave 2)*
1. Soạn mới hoàn chỉnh `02-specs/modules/M13-APPOINTMENTS-RESOURCES.md` + hợp đồng công khai `02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13`) đạt ngay từ đầu `100%` User Flow 2 tầng (`UF-M13-*`) và `5` chuẩn BA v2 theo đúng `GM-03`, `GM-04`, `GM-05`, `GM-07`.
2. Mở và áp dụng **`01` Change Proposal gom gọn cuối Wave 2** cho các mở rộng additive trên Wave 1 (`C24#L54` thêm `APPOINTMENT` + bulk guard `M13`; `C14`, `C20`, `C23` thêm `APPOINTMENT` / `RESOURCE_BOOKING`) **kèm** cập nhật câu chữ `M23#L600` (`S-T08`) và `ADR-004` / `ADR-005` theo chuẩn khóa dòng `SELECT ... FOR UPDATE` trên `Lane 3` để chính thức đóng `GAP-M16-07` & `ISS-03`.
3. Chạy Fresh-Context Re-Audit trên `M13/C13` + kiểm tra toàn kho, trình Chủ dự án ký nâng đồng loạt cả `4` module Wave 2 (`M01/C01`, `M03/C03`, `M02/C02`, `M13/C13`) lên trạng thái **`Reviewed`**.
