# Báo cáo Kiểm toán Tổng hợp BA & PM — Wave 1, Wave 1.5 & Wave 2 (`wave-audit`)

- **Chế độ vận hành:** [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md) $\rightarrow$ `wave-audit` (*Read-Only Audit & Hồi tố Phân tầng theo Rủi ro Nghiệp vụ*)
- **Ngày kiểm toán:** `2026-11-18`
- **Baseline đối chiếu:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) — Phiên bản `1.9` (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`, `master_unchanged = true`)
- **Phạm vi kiểm toán:**
  - **Wave 1 & Wave 1.5 (`Reviewed`):** `M14/C14`, `M20/C20`, `M19/C19`, `M23/C23`, `M24/C24` (**Nhóm B — Hạ tầng/Nền tảng**) và `M16/C16 + SL01` (**Nhóm A — Nghiệp vụ người dùng trực tiếp**).
  - **Wave 2 hiện có trên đĩa (`Draft*` / `Proposed` / Giao điểm chờ):** `M01/C01`, `M03/C03`, `M02/C02` (+ [CR-20261117-M02-PIPELINE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md)) (**Nhóm A**) và kiểm toán sớm giao điểm chờ mở `M13` ([M13-COMPLETION-PLAN.md](../modules/M13-COMPLETION-PLAN.md)).
- **Bằng chứng Kỷ luật Kiểm toán (`Zero-Drift` & Context Protocol v2):**
  - **Read-Only `100%` trên `02-specs/`:** Đã chụp và đối chiếu `SHA-256` toàn bộ `55/55` tệp trong `00-master/`, `01-architecture/` và `02-specs/` trước và sau khi chạy 4 Subagent kiểm toán song song (`zero_drift = true`, `diffs = []`).
  - **Context Protocol v2:** Đã sinh mới và `--verify-packet` đạt `10/10` gói ngữ cảnh (`M14, M16, M19, M20, M23, M24, M01, M02, M03, M13` tại `C:/Users/SONY/.gemini/antigravity/brain/0859dd29-23d1-4dca-9213-c84d3b965acd/scratch/context-*.md` — `context_valid = true`, `issues = []`); `token_telemetry = UNKNOWN`.
  - **Trạng thái kiểm thử phần mềm ứng dụng:** **`Not Run`** (`application_write_scope: null` — giai đoạn `Documentation-Only`).

---

## Tóm tắt Điều hành (`Executive Summary` — Đọc trong 60 giây)

1. **Nền tảng kỹ thuật rất vững nhưng độ phình bảng đã chạm ngưỡng cảnh báo đỏ cho đội gọn (`162` bảng logic):** Tính hết các tệp đang có trên đĩa của Wave 1/1.5 (`120` bảng) và `M01 + M02 + M03` của Wave 2 (`42` bảng), hệ thống đã có **`162` bảng logic** (`~1.90 MB` văn bản đặc tả). Nếu không áp dụng kỷ luật cắt gọt **Single-Cluster PostgreSQL-First (`~58` bảng active cho `SL00–SL03`)** tại Phần 5, đội `1–3 người + AI Coding Agent` sẽ bị sa lầy ở tầng hạ tầng trước khi ra mắt sản phẩm (`RSK-03`, `RSK-06`).
2. **Tổng số phát hiện mở thực chất (sau khi khử trùng lặp `100%` các CR đã đóng):** **`27` phát hiện đã hợp nhất chéo** gồm **`12 HIGH` | `11 MEDIUM` | `4 LOW`**, cộng thêm **kết luận định lượng đóng giả thuyết `Q08`** (bảng version quyền `< 200` dòng nằm trọn trong `1` trang `8 KB` RAM PostgreSQL; đỉnh `50 req/s` chỉ tốn `~1%` vCPU PG).
3. **3 Điểm nghẽn Liên Module Quan trọng Nhất vừa phát hiện cần chốt ngay tại `/grill-me`:**
   - **Đứt gãy thời điểm giữa `M02` (viết `17/11`) và `CR-20261118` của `M03` (viết `18/11`):** `M03.ConversationTriaged` & `C02.IntakeLeadFromChannel` thiếu `episode_no` (gây trùng khóa `source_id` làm nuốt mất Lead mới ở Episode `2+` sau khi hội thoại `CLOSED`); đồng thời khóa gửi mới `Q01` trên `C03.SendScopedMessageFromDomain` chặn `409` khi CS giữ hội thoại còn Sales giữ Lead/Deal (`owner_id != assignee_id`) và `C03-P05` chưa trả về version để `M02` truyền vào (`W2-H01`, `W2-H02`).
   - **Trạng thái "Half-Applied CR" của `M02` (`ISS-01`) & Điểm mù Checker:** Toàn bộ `M02`, `C02`, `GAP-M02-01..05` và `12` tệp đích của [CR-20261117-M02-PIPELINE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md) thực tế **đã được ghi vào thân tệp trên đĩa** (chỉ sót `M02` tại `C23#L344` và vài dòng header), nhưng CR vẫn treo `Proposed` và `5` tệp điều phối vẫn ghi `M02 = Not_Started` mà `verify_module_spec.py#L482` không phát hiện do chỉ quét `wave1_specs`.
   - **Sẵn sàng cho `M13` & Rủi ro Vận hành Thực chiến (`RSK-02`, `RSK-04`):** Phát hiện lỗi ghi nhầm `M13_PROJECT` trên `C03#L56`, thiếu `APPOINTMENT` trong `C24#L54`, bắt buộc tách hợp đồng công khai **`C13`** (thay cho dấu `—` ở `DECOMPOSITION-PLAN.md`), cùng các ma sát UX bắt nhập thừa trường ở bước đầu (`SL01/C16` ép nhập `completion_criteria` + `due_at` cho việc nhanh; `M02` lộ SĐT trước `Claim` & ép giá trị `> 0` từ sớm; thiếu quy tắc nạp dữ liệu dở dang `CUTOVER_INFLIGHT` khi rời Excel/Zalo).

---

## Phần 1. Tổng quan Sức khỏe & Lệch Đồng bộ Kho (`Manifest / Registry / File Drift`)

### 1.1. Bảng Đối soát 5 Chiều Trạng thái Kho (`INV-28`)

| Hạng mục | Trạng thái trên Đĩa (`02-specs/`) | `active-task.json` | `02-specs/README.md` | `DECOMPOSITION-PLAN.md` | `CONTRACTS-REGISTRY.md` | Kết luận Đồng bộ |
|---|---|---|---|---|---|---|
| **`M14/C14`, `M20/C20`, `M19/C19`, `M23/C23`, `M24/C24`** | `Reviewed` *(đã ghi thêm phụ lục `M02` từ CR đang `Proposed`)* | `Reviewed` | `Reviewed` | `Reviewed` | Đã nạp đủ | **Cảnh báo quản trị nhẹ:** Thân tệp `Reviewed` đã mang `Decision_Ref: CR-20261117-M02...` trước khi CR này đóng sang `Applied & Archived`. |
| **`M16/C16` & `SL01`** | `Reviewed` | `Reviewed` | `Reviewed` | `Reviewed` | Đã nạp đủ | **Khớp trạng thái** *(còn lệch nội bộ danh sách `7` vs `9` bảng `SL01` và tên cột `Tasks` — xem `W1-L02`)*. |
| **`M01` & `C01`** | `Draft_Complete` / `Draft (Surface Frozen)` | `Draft_Complete` / `Draft_Surface_Frozen` | `Draft_Complete` / `Draft (Surface Frozen)` | `Draft_Complete` | Đã nạp đủ | **Khớp trạng thái** *(nhưng `C01#L570` đang tham chiếu `CR-20261117-M02` còn ở `Proposed`)*. |
| **`M03` & `C03`** | `Draft_Complete` / `Draft (Surface Frozen)` | `Draft_Complete` / `Draft_Surface_Frozen` | `Draft_Complete` / `Draft (Surface Frozen)` | `Draft_Complete` *(còn `F04..09`, `Q04..06`)* | Đã nạp đủ | **Khớp trạng thái trung thực.** |
| **`M02` & `C02`** | **ĐÃ CÓ TRÊN ĐĨA:** [M02](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md) (`120 KB`, `Draft_Complete`) & [C02](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md) (`64 KB`, `Draft Surface Frozen`) | **`"M02": "Not_Started"`** *(thiếu khóa `"C02"`)* | **`Chờ mở phiên sạch tiếp theo`** *(cột tệp ghi `—`, thiếu `C02`)* | **`Sẵn sàng mở phiên sạch tiếp theo`** *(chưa gắn link)* | **Đã nạp đủ cả `M02` & `C02`!** | **LỆCH KHO NGHIÊM TRỌNG (`ISS-01` — `HIGH`):** Đĩa, `GAPS.md` (`GAP-M02-01..05`) và `CONTRACTS-REGISTRY.md` đã có `M02/C02`, nhưng **5 tệp điều phối** (gồm cả [M02-COMPLETION-PLAN.md](../modules/M02-COMPLETION-PLAN.md) & [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md)) vẫn ghi `Not_Started`. |
| **`M13` (& `C13` dự kiến)** | Chưa tạo tệp (`Not_Started`) | `"M13": "Not_Started"` | `Chờ phân tích & tách file` | `Chờ M02` *(cột Contract ghi **`—`**)* | Chưa có `C13` | **Lệch thiết kế lộ trình (`BLK-M13-02`):** Dấu `—` ở cột Contract của `M13` mâu thuẫn với nhu cầu gọi/lắng nghe thực tế của `6` module (`M16, M02, M03, M14, M24, M08`). |

### 1.2. Điểm mù Kiểm tra Tự động & Danh sách Miễn trừ Cấu trúc (`ISS-02`)
1. **Điểm mù của `verify_module_spec.py` (`F-SYS-01` — `MEDIUM`):** Hàm `check_cross_doc_consistency` tại [verify_module_spec.py](../../05-tools/verify_module_spec.py) (dòng `482–499`) và `context_integrity.py` (dòng `48–52`) hiện chỉ lặp qua `manifest.get('wave1_specs', {})`, bỏ qua hoàn toàn `wave2_specs` và không đối chiếu chiều ngược từ các tệp thực tế trong `02-specs/modules/*.md` & `02-specs/contracts/*.md` về Manifest/README. Cần nâng cấp hàm này ngay trong phiên sửa tài liệu kế tiếp.
2. **Trạng thái miễn trừ BA v2 & User Flow (`ISS-02`):** Cả 9 module trong phạm vi rà soát đều đang nằm trong `PRE_USER_FLOW_MODULES` và `PRE_BA_V2_MODULES` của `verify_module_spec.py` (dòng `37–68`). Quét máy với `--require-user-flow --require-ba-v2` xác nhận:
   - Theo chính sách phân tầng, **5 module Nhóm B (`M14, M19, M20, M23, M24`) được giữ miễn trừ hợp lệ** (không viết lại hình thức).
   - **4 module Nhóm A (`M16, M01, M02, M03`)** đều thiếu `UF-Mxx-01` + bảng truy vết User Flow 5 cột và 5 mục chuẩn BA v2; riêng **`M16` (`#L224–241`, `10` thẻ `<br/>`)** và **`M02` (`#L107–123`, `16` thẻ `<br/>`)** còn dính lỗi thẻ HTML bị cấm trong khối Mermaid đầu tiên.

---

## Phần 2. Bảng Chấm điểm Phân tầng Rủi ro Từng Module (`Risk-Based Scorecard`)

| Module / Slice | Nhóm Rủi ro | Trạng thái Hiện tại | Số Bảng (`Full` $\rightarrow$ `MVP Slice`) | Độ phức tạp (`Full` $\rightarrow$ `MVP`) | Phát hiện Mở (`H / M / L`) | Tóm tắt Lỗ hổng Thực chất Trọng yếu | Phán quyết & Rổ Xử lý Đề xuất |
|---|:---:|---|:---:|:---:|:---:|---|---|
| **`M14` + `C14`** | **Nhóm B** | `Reviewed` | `28` $\rightarrow$ `14` (`SL00`) | **`XL`** $\rightarrow$ `L` | `1H / 1M / 1L` *(dùng chung)* | Thiếu `WEB_CHAT` (nếu giữ kênh này); cần thêm `RESOURCE_BOOKING` & bucket map cho `M13`; lệch đếm `6` vs `7` subscribed streams. | **Giữ `Reviewed`** $\rightarrow$ **Rổ 1/2:** Gom 1 CR additive cùng `M13` cuối Wave 2. |
| **`M20` + `C20`** | **Nhóm B** | `Reviewed` | `12` $\rightarrow$ `4` (`SL02`) | **`L`** $\rightarrow$ `M` | *(dùng chung)* | Thiếu `WEB_CHAT` (nếu giữ); cần thêm `APPOINTMENT` vào `SEC03`/`Legal_Holds` cho `M13`; cần cơ chế quét xóa bù khi gỡ `Legal_Hold` về `0`. | **Giữ `Reviewed`** $\rightarrow$ **Rổ 1/3:** Gom CR additive `M13`; đẩy xoay khóa HMAC & DR 6-WAL sang `Hardening`. |
| **`M19` + `C19`** | **Nhóm B** | `Reviewed` | `16` $\rightarrow$ `0` (`SL00`) / `10` (`SL02`) | **`XL`** $\rightarrow$ `L` (`SL02`) | `1H` *(giao `M13/M03`)* | `CancelStaleDomainOutboundIntents` (`C19#L384`) khóa cứng `caller_module = M03` (chặn `M13-AC03` hủy reminder cũ nếu đẩy sớm). | **Giữ `Reviewed`** $\rightarrow$ **Rổ 1/3:** Mở rộng additive cho `M13/M04` (hoặc giữ lịch nhắc tại `M13`); hoãn Backfill/Watch/Egress Proxy sang `Hardening`. |
| **`M23` + `C23`** | **Nhóm B** | `Reviewed` | `20` $\rightarrow$ `11` (`SL00`) | **`XL`** $\rightarrow$ `M` | `1H / 1M` | **Mâu thuẫn nội bộ `S-T08` (`M23#L600` & `ADR-004/005`)** vẫn ghi chỉ scrub `M16.Task_Submissions` trái với `M23#L573`; sót `M02` ở `C23#L344` (`AssetScanStatusUpdated`). | **Giữ `Reviewed`** $\rightarrow$ **Rổ 1:** Vá câu chữ quy tắc tổng quát `INV-27` trên `S-T08`/`ADR-004/005` & thêm `M02/M13` vào `C23#L344` trong 1 CR gom cuối Wave 2. |
| **`M24` + `C24`** | **Nhóm B** | `Reviewed` | `12` $\rightarrow$ `2` (`SL00–01`) | **`L`** $\rightarrow$ `S–M` | `1H / 1L` | **`C24#L54` thiếu `APPOINTMENT`** trong `items[].resource_type` dù `L50` đã mở `M13`; **đóng `Q08`** (`~1%` CPU PG). | **Giữ `Reviewed`** $\rightarrow$ **Rổ 1/3:** Bổ sung `APPOINTMENT` ở CR `M13`; chốt kiến trúc **PG-First** (hoãn Redis/ES/Cold Archive). |
| **`M16` + `C16` & `SL01`** | **Nhóm A** | `Reviewed` | `32` $\rightarrow$ `8` (`SL01`) | **`XL`** $\rightarrow$ `M` (`SL01`) | `2H / 3M / 1L` | **Ma sát UX `RSK-02`:** `SL01` & `C16` ép nhập `completion_criteria` + `due_at` cho cả việc nhanh Simple Mode; thiếu `REASSIGN_REVIEWER` khi kẹt `IN_REVIEW`; thiếu cổng `AM/PM` duyệt `DEFECT vs CHANGE`; thiếu `UF-M16-*`, bảng `4.5` che đơn giá vốn, Cutover & lệch tên cột `SL01` vs `M16`. | **Giữ `Reviewed` hiện tại** $\rightarrow$ **Rổ 2:** Chốt chính sách ngay tại `/grill-me`, gom toàn bộ sửa đổi vào **1 CR duy nhất tại Bước `20b` Đầu Wave 6** (tránh sửa `270 KB` hai lần). |
| **`M01` + `C01`** | **Nhóm A** | `Draft_Complete` | `12` $\rightarrow$ `9` (`SL02`) | **`L`** $\rightarrow$ `M` | `1H / 3M / 1L` | Thiếu quy tắc `In-flight Cutover` (`RSK-04`: SĐT trùng Excel, MST B2B `UNVERIFIED`, tắt consent/auto) & mặc định mã vùng `VN +84` trên UI (`RSK-02`); thiếu cột khóa Preview chờ duyệt kép `Maker != Checker`; ví dụ `C01 §2.1` gán sớm `LEAD` thay vì `SUBSCRIBER`; thiếu `UF-M01-*` & bảng `4.5`. | **Chưa ký `Reviewed` vội** $\rightarrow$ **Rổ 1:** Cập nhật trực tiếp vào bản `Draft` sau `/grill-me` + đóng `CR-20261117-M02` rồi nâng `Reviewed`. |
| **`M03` + `C03`** | **Nhóm A** | `Draft_Complete` | `17` $\rightarrow$ `11` (`SL02`) | **`XL`** $\rightarrow$ `M–L` | `6H / 3M / 1L` | **Chặn nâng `Reviewed`:** Còn mở `F04..F09`, sai nhãn `M13_PROJECT` (`C03#L56`), thiếu `episode_no` ở `ConversationTriaged`, `Message_Revisions.provider_event_id NN` gãy với outbound, `Q04..Q06`, thiếu Cutover kênh chat sống, auto-bind `response_targets[]`, `UF-M03-*` & bảng `4.5`. | **Chặn nâng `Reviewed`** $\rightarrow$ **Rổ 1:** Sửa dứt điểm trực tiếp trên bản `Draft` `M03/C03` ngay sau `/grill-me`. |
| **`M02` + `C02`** | **Nhóm A** | `Draft_Complete` *(lệch Manifest)* | `13` $\rightarrow$ `11` (`SL03`) | **`XL`** $\rightarrow$ `M–L` | `6H / 3M / 1L` | **Chặn nâng `Reviewed`:** Treo `ISS-01` & `CR-20261117-M02`; **đứt gãy hậu `CR-20261118` của `M03`** (thiếu `episode_no` gây nuốt Lead mới ở Episode `2+`, chặn `409` khi Sales gửi tin trên hội thoại CS giữ); lộ SĐT trong `Lead_Queues` trước `Claim`; ma sát `ConvertLeadToDeal`; thiếu `CUTOVER_INFLIGHT`; thừa worker 3 pha nội bộ. | **Chặn nâng `Reviewed`** $\rightarrow$ **Rổ 1:** Đồng bộ 5 tệp điều phối + cập nhật trực tiếp bản `Draft` `M02/C02` khớp `M03` trước khi mở `M13`. |
| **Giao điểm `M13`** | **Nhóm A** *(Sắp mở)* | `Not_Started` | *(Dự kiến `6–7`)* | **`L`** $\rightarrow$ `M` | `1H` *(kiến trúc)* | Bắt buộc tách **`C13`** (`M13-APPOINTMENT-BOOKING-EVENTS.md`) khép kín 6 giao điểm (`M16-F07` chống trừ kép phép `M22`, `W-F03`, `M02 Deals.next_action_at`, hủy reminder `M13-AC03`, `C14`, `C24`). | **Rổ 1:** Chốt luôn 3 câu hỏi Tầng 1 của `M13` tại `/grill-me` để mở phiên sạch `M13` thông suốt 1 lượt. |

---

## Phần 3. Phát hiện Chi tiết Theo Trạng thái Khóa Tài liệu (`100% Deduplicated`)

> **Kỷ luật khử trùng lặp:** Báo cáo này **đã loại bỏ hoàn toàn** các lỗi đã được đóng trong lịch sử (`W1-01..05`, `CR-20261117-M23-ERASURE-ALIGNMENT`, `BLK-M01-01..05`, `BLK-M03-01..03`, và `M03 F01/Q01, F02/Q02, F03/Q03` tại [CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md](../../02-specs/changes/archive/CR-20261118-M03-THREAD-REVISION-SEND-GUARD.md)). Các phát hiện trùng giao điểm giữa 4 Subagent đã được gộp về 1 mã duy nhất.

### 3.1. Tài liệu Đã Khóa `Reviewed` (`Wave 1 & Wave 1.5` — Bắt buộc đi qua `CR-*` gom gọn)

#### A. Gói CR Liên Module Cuối Wave 2 (Cần áp dụng khi khép `M02/M03/M13` để không chặn Wave 2)

1. **`[AUD-W1-01]` (`HIGH` — Lệch kênh `WEB_CHAT` giữa `M03/C03` và `C19/C20/C14/M24`, kế thừa `F05`):**
   - **Bằng chứng:** [M03-OMNICHANNEL-INBOX.md](../../02-specs/modules/M03-OMNICHANNEL-INBOX.md#L336) và [M03-INBOX-TRIAGE-HANDOFF.md](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md#L220) cho phép `channel = WEB_CHAT`, nhưng [M19-DURABLE-INGEST-OUTBOX.md](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md#L121), [M20-SUPPRESSION-PRIVACY-GATE.md](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md#L47), [M14-PRINCIPAL-ACCESS-DECISION.md](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md#L122) và [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../02-specs/modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md#L228) không có `WEB_CHAT` (chỉ có `WEB_FORM` 1 chiều). Lách sang `WEBHOOK` sẽ làm rớt kiểm tra Consent/Sender ở `C19/C20`.
   - **Xử lý đề xuất:** Chốt tại `GM-02` — khuyến nghị gỡ `WEB_CHAT` khỏi tập kênh active P0 trên bản nháp `M03/C03` (giữ đúng 5 kênh gốc Master `2.7`, **không phải sửa 4 contract Wave 1**), hoặc thêm `WEB_CHAT` ở trạng thái `UNSUPPORTED_P2`.
2. **`[AUD-W1-02]` (`HIGH` — Khuyết `APPOINTMENT` trên `C24#L54` & Chặn hủy Reminder `M13-AC03` trên `C19#L384`):**
   - **Bằng chứng:** [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md#L50) đã mở `domain_module = M13` nhưng dòng `54` (`items[].resource_type`) quên thêm `APPOINTMENT`; cổng `CancelStaleDomainOutboundIntents` ([M19-DURABLE-INGEST-OUTBOX.md](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md#L384)) khóa cứng `caller_module: "M03"`.
   - **Xử lý đề xuất:** Gom vào CR đồng bộ của phiên `M13` (bổ sung `APPOINTMENT` + bulk guard cho `M13` trên `C24`, mở rộng additive cổng hủy trên `C19` hoặc giữ hàng đợi nhắc fire-at-due tại `M13.Appointment_Reminders`, kèm bổ sung `APPOINTMENT`/`RESOURCE_BOOKING` vào `C14`, `C20`, `C23`).
3. **`[AUD-W1-03]` (`HIGH` — Mâu thuẫn nội bộ giữa `M23 §6.1` với Ca Test `S-T08` + `ADR-004/005` & Đóng `GAP-M16-07`):**
   - **Bằng chứng:** [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md#L573) đã mở quyền `privacy_erasure_system_role` cho `M16.Task_Submissions`, `M03.Messages`, `M03.Message_Revisions` và `M02.Activities`, nhưng ngay dòng `600` (`S-T08`) và [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md#L41) / [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md#L48) vẫn ghi cứng *"chỉ áp dụng cho `M16.Task_Submissions`"*.
   - **Xử lý đề xuất:** Sửa câu chữ tại `M23#L600` & `ADR-004/005` thành quy tắc danh mục các bảng `Nhóm A Content-Immutable` tuân thủ `INV-27` (khỏi phải mở CR mỗi Wave sau), đồng thời chốt cơ chế khóa dòng **`SELECT ... FOR UPDATE` trong transaction ngắn trên `Lane 3`** + sổ quét bù sau khi gỡ `Legal_Hold` để đóng luôn `GAP-M16-07` (`GM-05`).
4. **`[AUD-W1-04]` (`MEDIUM` + `LOW` — Hoàn tất đuôi `CR-20261117-M02` trên `C23` & Hygiene số đếm):**
   - **Bằng chứng:** Sự kiện `M23.AssetScanStatusUpdated` ([M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md#L344)) thiếu consumer `M02` dù `L219/L254` đã thêm `LEAD|DEAL|ACTIVITY`; thiếu link dòng `Change Proposals` tại `M14#L22`, `M20#L21`, `M24#L21`; lệch số đếm tóm tắt `6 vs 7` subscribed streams ở `M14#L509`, `2 vs 3` ở `M20#L35`, và `PF-T12` ở `C24#L31`.
   - **Xử lý đề xuất:** Gộp cập nhật một lần trước khi chuyển `CR-20261117-M02-PIPELINE-ALIGNMENT` sang `Applied & Archived`.

#### B. Gói CR Hồi tố Thực chất `M16 / C16 / SL01` (Khuyến nghị gom thành **01 CR duy nhất tại Bước `20b` Đầu Wave 6**)

5. **`[AUD-W1-05]` (`HIGH` — Ma sát tạo việc nhanh `RSK-02` trên `SL01` & `C16`):**
   - **Bằng chứng:** [SL01-INTERNAL-WORK.md](../../02-specs/slices/SL01-INTERNAL-WORK.md#L51) (`#L51, L88, L113`) và [M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md#L70) (`#L70, L87`) ép nhập cả `completion_criteria` (`422 CRITERIA_REQUIRED`) và `due_at` cho mọi việc giao nội bộ, mâu thuẫn với mục tiêu Quick Create `<= 3` thao tác tại [M16-WORK-PROJECTS-TASK-CORE.md](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md#L541) và dễ đẩy nhân viên `~40` người quay về giao việc qua Zalo.
   - **Xử lý đề xuất:** Chốt tại `GM-06` chế độ **`Quick Task / Simple Mode`** (`work_type IN ('PERSONAL','INTERNAL')` & `review_required = false`): chỉ bắt buộc `title` (+ `assignee`), `due_at` tùy chọn, bỏ bắt buộc `completion_criteria` (chỉ bắt buộc khi `review_required = true` hoặc `PROJECT`).
6. **`[AUD-W1-06]` (`HIGH` — Gỡ kẹt `IN_REVIEW`, Cổng Triage `DEFECT vs CHANGE` & User Flow `UF-M16-01..04`):**
   - **Bằng chứng:** `C16#L141, L170` thiếu lệnh `REASSIGN_REVIEWER` cho `Team Lead / Queue Manager` khi Reviewer nghỉ đột xuất làm task treo `IN_REVIEW`; `C16#L371` để `PORTAL_CLIENT` truyền thẳng `rejection_classification` (`DEFECT | CHANGE`) mà thiếu bước `AM/PM` nội bộ xác nhận trước khi trừ quota sửa SOW; `M16#L224–241` dính `10` thẻ `<br/>` và chưa có `UF-M16-01..04`.
7. **`[AUD-W1-07]` (`MEDIUM` + `LOW` — Bảng `4.5` Che đơn giá vốn, Cutover `SL01/SL04` & Lệch tên cột `SL01`):**
   - **Bằng chứng:** Cần bảng `### 4.5` khóa chỉ quyền `FINANCIAL_COST_READ` mới thấy `Time_Entries.applied_rate_snapshot` (tránh lộ lương `M22`); bổ sung quy tắc `Clean Cutoff` (`SL01`) và cờ `suppress_downstream_billing_trigger` cho `Deliverables` đã nghiệm thu trước Go-Live `SL04`; đồng bộ tên cột `lifecycle` & `current_assignee_id` tại `SL01#L94, L104` khớp `M16#L843` và chốt `SL01` giữ `8` bảng (thêm `Task_Comments` text-only, hoãn `Task_Board_Stages` sang `SL06`).

---

### 3.2. Tài liệu Đang ở `Draft*` / `Proposed` (`Wave 2: M01, M03, M02` & Giao điểm `M13` — Sửa trực tiếp trên bản `Draft`)

#### A. Nhóm Lỗi Giao diện Liên Module Wave 2 (`M03 <-> M02 <-> M13` — Ưu tiên xử lý đầu tiên)

1. **`[AUD-W2-01]` (`HIGH` — Đứt gãy hậu `CR-20261118`: Thiếu `episode_no` làm nuốt mất Lead mới ở Episode `2+` & trôi `m03_sla_episode_id`):**
   - **Bằng chứng:** Sau khi `M03` chốt giữ 1 `Conversations` bền vững và tách đợt qua `Conversation_Episodes` (`episode_no`), sự kiện `M03.ConversationTriaged` ([M03-INBOX-TRIAGE-HANDOFF.md](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md#L584)), `C03-P01` (`#L44–84`) và `C02.IntakeLeadFromChannel` ([M02-DEAL-WON-HANDOFF.md](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md#L51)) vẫn thiếu `episode_no` (và chưa mở tiền điều kiện `REOPEN_REVIEW_PENDING`). Khách cũ nhắn lại sau 6 tháng trên cùng thread mở `episode_no = 2` sẽ bị đụng `UNIQUE (tenant_id, workspace_id, source_channel, source_id)` ([M02-LEAD-DEAL-PIPELINE.md](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md#L358)) và trả nhầm về Lead cũ thay vì tạo Lead mới (`CMO-U01`). Đồng thời nhánh `AUTO_CONTINUED_SINGLE_SUBJECT` (`M03#L158`) chưa đồng bộ `m03_sla_episode_id` mới sang `M02`.
2. **`[AUD-W2-02]` (`HIGH` — Đứt gãy hậu `CR-20261118`: Sales bị chặn `409` khi gửi tin từ Lead/Deal qua `C03-P03`):**
   - **Bằng chứng:** `C03.SendScopedMessageFromDomain` (`C03#L204–233`) vừa bắt buộc truyền `expected_conversation_version` & `expected_assignment_version`, nhưng `C03-P05 QueryAuthorizedConversationContext` (`C03#L417–439`) **không trả về 2 trường này**, và khi Lễ tân/CS giữ `Conversations.assignee_id` còn Sales giữ `Leads/Deals.owner_id`, lệnh gửi của Sales bị chặn cứng `409 STALE_ASSIGNMENT_OR_EPISODE_VERSION`.
3. **`[AUD-W2-03]` (`HIGH` — Lỗi nhãn `M13_PROJECT` trên `C03` & Bắt buộc tách hợp đồng công khai `C13` cho `M13`):**
   - **Bằng chứng:** `C03#L56, L557, L592` ghi nhầm `M13_PROJECT` (Dự án thuộc `M16`, `M13` là Lịch hẹn) và `M03.Business_Subjects` (`M03#L344`) thiếu `appointment_id`. Đồng thời dấu `—` tại cột Contract của `M13` ([DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md#L100)) phải được thay bằng **`02-specs/contracts/M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13`)** để phục vụ: (1) `M16-F07` đọc khoảng bận `CRM_APPOINTMENT | RESOURCE_MAINTENANCE` không trộn phép `M22` chống trừ kép; (2) `W-F03` hoàn tất lịch hẹn từ `My Work`; (3) `M02` cập nhật `Deals.next_action_at` & sinh `Activities (MEETING)` tự động không bắt Sales nhập 2 lần; (4) `M14-F06` bàn giao `APPOINTMENT`; (5) `M24` chiếu lịch hẹn.

#### B. Phát hiện Mở trên `M01` & `C01` (`CDP & Định danh`)

4. **`[AUD-W2-04]` (`HIGH` — Thiếu `In-flight Business Cutover` `RSK-04` & Mặc định mã vùng `VN +84` trên UI `RSK-02`):**
   - **Bằng chứng:** `M01#L343` chưa quy định cách nạp danh bạ Excel/Pancake cũ có SĐT trùng (phải tách `CONFLICT` + đẩy `Duplicate_Candidates`), `Accounts` B2B cũ thiếu MST (`tax_verification_status = UNVERIFIED` ở đầu phễu, chỉ chặn lúc ký Hợp đồng `M08`), tắt bắn Journey/Notify (`suppress_automation_on_cutover = true`), cấm mặc định `Consent = GRANTED`, và cho phép chọn mặc định tường minh `VN (+84)` trên Form nhanh / Wizard CSV (để nhập `09xx` mượt mà trong khi API nền thiếu mã vùng vẫn chặn `422`).
5. **`[AUD-W2-05]` (`MEDIUM` + `LOW` — Khoảng trống Dual-Control Preview, Bảng `4.5`, Lệch `SUBSCRIBER vs LEAD` & `UF-M01-*`):**
   - **Bằng chứng:** (a) `Duplicate_Candidates` (`M01#L269`) thiếu cột lưu `proposed_survivor_id`, `field_resolution_map_json` và cặp `expected_version` khi chờ `Checker` duyệt trên `M23-F04` (hồ sơ đổi version trong lúc chờ phải hủy hiệu lực phiếu `409`); (b) Ví dụ `C01 §2.1` (`C01#L145`) gán sớm `lifecycle_stage = "LEAD"` cho chat chưa triage thay vì `"SUBSCRIBER"` (`GLOSSARY.md`), thiếu `Decision_Ref` đầu `C01` và thiếu EARS tiêu thụ `M02.*` trong thân `M01` + khóa rào cấm nạp `Partner Buyer` (`M21`); (c) Bổ sung `UF-M01-01..03`, bảng `### 4.5` (`090***567` giữa các team vs mở tự động cho active owner), mẫu CSV `UC15` và `Implementation_Complexity: L`.

#### C. Phát hiện Mở trên `M03` & `C03` (`Omnichannel Inbox` — Đã loại trừ `Q01..Q03`)

6. **`[AUD-W2-06]` (`HIGH` — Gom dứt điểm `F04`, `F06`, `F07` & 2 lỗi kỹ thuật phụ hậu `CR-20261118`):**
   - **Bằng chứng:**
     - `F04`: `Messages`/`Message_Revisions` (`M03#L263, L340`) cần khóa dòng tuần tự hóa khi scrub PII đa chủ thể, tìm PII nhắc trong nội dung và lưu hàng đợi quét xóa bù khi gỡ `Legal_Hold` cuối cùng về `0`.
     - `F06`: Chuẩn hóa `client_request_id` trên `C03` (`#L63, L236, L287...`) thành `UUID` khớp `Messages.client_request_id` và `C19.EnqueueOutboundIntent`.
     - `F07`: Sửa UK `Message_Subject_Links` (`M03#L346`) cho `link_role = 'RESPONSE_TO'` khóa theo `(tenant_id, message_id, sla_episode_id)` để 1 tin trả lời đóng được đồng thời nhiều clock (`FRT` + `PROMISED_UPDATE`) của cùng 1 subject, và thêm `expected_conversation_version` vào `C03-P02`.
     - Hậu `CR-20261118`: Thêm `CANCELLED_BEFORE_SEND | UNKNOWN_OUTCOME` vào `M03.MessageDeliveryOrReadRecorded` (`C03#L560, L611`); cho phép `Message_Revisions.provider_event_id` nhận `NULL` (hoặc khóa nội bộ) cho tin outbound/`INTERNAL_NOTE` (`M03#L209, L341`).
7. **`[AUD-W2-07]` (`HIGH` — `In-flight Cutover` kênh chat sống `SL02` & Tự gán ngầm `response_targets[]` chống `RSK-02`):**
   - **Bằng chứng:** Cần đặc tả mốc `T_cutover` (tin trước `T_cutover` nạp `BACKFILL` giữ cửa sổ `48h/7d` Zalo không đẻ SLA/Lead; khách nhắn sau `T_cutover` khớp Contact đang có `Lead/Deal` cutover mở thì vào `REOPEN_REVIEW_PENDING` chống đẻ Lead trùng; xử lý `native_app_echo` lúc chạy song song). Trên Composer (`M03#L208`), tự điền ngầm `response_targets[]` khi có `<= 1` subject active (chỉ bắt chọn chip khi `>= 2` nghĩa vụ mở) và cho phép `Deal Owner` ghi `INTERNAL_NOTE` không bị chặn `409`.
8. **`[AUD-W2-08]` (`MEDIUM` + `LOW` — Gom `F08`, `F09`, `waiting_party`, `Q04..Q06`, `UF-M03-*`, Bảng `4.5` & Mẫu `ZNS/Quick Reply`):**
   - **Bằng chứng:** Trả mảng `active_sla_episodes[]` trên `C03-P05` (`F08`); khớp mã lỗi `permission_version` với `C14` (`F09`); chốt `waiting_party` là *"Bên phải hành động kế tiếp"* (`M03#L125` vs `C03#L469`); chốt `Q04` (nhả slot ở `RESOLVED` + thu hồi assignment dormant khi `OFFBOARD`), `Q05` (job route trễ `No-op`), `Q06` (`source_mode` + `processing_mode` từng tin) + sự kiện làm mới `M24-F06` khi `Resolve/Close/Unlink`; bù `UF-M03-01..04`, bảng `### 4.5` (`EMAIL_BCC`), chặn trộn tên giả `"Provisional #..."` vào mẫu tin gửi khách (`OM-G06`), và ghi `Implementation_Complexity: XL`.

#### D. Phát hiện Mở trên `M02` & `C02` (`Quản trị Lead & Phễu Bán hàng`)

9. **`[AUD-W2-09]` (`HIGH` — Lộ PII trong `Lead_Queues` trước `Claim` & Ma sát `ConvertLeadToDeal` `RSK-02`):**
   - **Bằng chứng:** `M02` thiếu bảng `### 4.5`, chưa che SĐT/Email của Lead trong `Lead_Queues` trước khi Sales bấm `Claim` (nguy cơ gọi lén bằng Zalo cá nhân né SLA / kén chọn Lead); bước `ConvertLeadToDeal` (`C02#L275–312`) dồn `15+` trường — cần khóa tạo Lead nhanh `<= 3` trường, log Call `2` chạm, và cho phép `service_amount = 0 / media_amount = 0` ở Stage `Discovery` (chỉ bắt buộc `> 0` từ `Proposal` trở đi).
10. **`[AUD-W2-10]` (`HIGH` — Thiếu chế độ `CUTOVER_INFLIGHT` khi rời file Excel Bán hàng `RSK-04`):**
    - **Bằng chứng:** `M02#L439` mới có `BACKFILL_HISTORY` cho dữ liệu đóng; cần bổ sung `intake_mode = CUTOVER_INFLIGHT` cho phép nạp các Deal đang đàm phán dở trên Excel vào thẳng đúng Stage hiện tại (`Proposal`/`Negotiation`/`OnHold`) kèm ân hạn `72h` lên lịch `next_action_at`, tách riêng khỏi mẫu số tỷ lệ chuyển đổi tháng Go-Live (`O01`, [GLOSSARY.md](../../01-architecture/GLOSSARY.md)).
11. **`[AUD-W2-11]` (`MEDIUM` + `LOW` — Bẫy quá hạn ảo `Deals.next_action_at`, Lọc `EDITED` event, Đơn giản hóa Worker `Lead_SLA_Trackers` & `UF-M02-*`):**
    - **Bằng chứng:** (a) `C02#L816` giữ mốc `due_at` của Task đã xong để lách `Deals.next_action_at NOT NULL` (`M02#L366`) gây báo quá hạn giả trên màn hình `Today` (cần thêm `next_action_state: SCHEDULED | UNSCHEDULED_NEEDS_FOLLOWUP`); (b) `C02#L814` cần lọc bỏ `M03.MessageReceived (EDITED)` không sinh `Activities` mới; (c) Worker thu hồi SLA nội bộ tại `M02#L299–313` không gọi HTTP ngoài nhưng lại tách 3 pha `http_attempted_at` gây nguy cơ kẹt `UNKNOWN_OUTCOME` nội bộ — nên gộp về **1 giao dịch PostgreSQL nguyên tử (`INV-06`)**; (d) Xóa `16` thẻ `<br/>` tại `M02#L107–123`, bổ sung `UF-M02-01..04`, mẫu thông báo và `Implementation_Complexity: XL`.

---

## Phần 4. Danh mục Đề xuất Cập nhật `MASTER-DELTA-QUEUE.md`, `RAID.md` & Đường găng `GAPS.md`

### 4.1. Ứng viên Đưa vào [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) *(Đã lọc chặt Tầng 1 Cấp BRD — Không đẩy chi tiết kỹ thuật Tầng 2)*

| Mã Đề xuất | Loại | Nguồn | Nội dung Cốt lõi Cấp BRD Chờ Hợp nhất lên `Master v2.0` | Mục Master Đích | Trạng thái Duyệt |
|---|---|---|---|---|---|
| **`MDQ-06`** | `EXTEND-BRD` | `M14`, `ADR-002/003` | Chuẩn hóa siêu kiểu `Principals` (`USER / SERVICE_PRINCIPAL / PORTAL_CLIENT`); quản trị 2 chiều `SOLO_PILOT <-> TEAM` (hạ cấp `TEAM -> SOLO_PILOT` bắt buộc `Maker != Checker` gồm `CEO`); bàn giao 2 pha `13` nhóm công việc mở phân biệt `OFFBOARD` vs `BRANCH_TRANSFER / ROLE_CHANGE`; sổ `Security_Revocation_Ledger` đối soát sau DR. | `Chương 3.10`, `Chương 6.1–6.2`, `Chương 7.3` | Đã duyệt Wave 1.5 *(chờ ghi sổ)* |
| **`MDQ-07`** | `EXTEND-BRD` | `M20`, `ADR-006/007` | Tách ranh giới `Master 6.8`: cấm cứng `CCCD/Bank/Payroll` chỉ áp cho công cụ `AI_*`, còn tích hợp nghiệp vụ chính danh (`M09/M22` qua `M19`) đi qua `Processing_Records + Vendor_Data_Flows + DPA`; mô hình Multi-`Legal_Hold` đa thực thể; cổng đối soát `M20` chạy **trước** replay nội bộ khi Restore DR. | `Chương 6.3–6.4`, `Chương 6.8`, `Chương 7.3` | Đã duyệt Wave 1.5 *(chờ ghi sổ)* |
| **`MDQ-08`** | `EXTEND-BRD` *(+ `BASELINE-CHALLENGE` nếu chốt `GM-06`)* | `M16`, `ADR-009` | Thực thi `Projects/Tasks` tại `AGENCY` và chỉ publish `Deliverables` sang `CLIENT` qua `Contract_Workspace_Grants`; tách `Revision_Items` (`DEFECT` chạy ngay không trừ quota vs `CHANGE` trong lô `MIXED`), `WithdrawSubmission`; tách `M14-F07` vs `M16-F07` chống trừ kép phép `M22`; *(kèm nới `completion_criteria`/`due_at` cho `Simple Mode` nếu chốt `GM-06`)*. | `Chương 3.10.1`, `3.13.5`, `3.14.2–3.14.4`, `5.18`, `5.20` | Phần đầu đã duyệt; phần `Simple Mode` chờ `GM-06` |
| **`MDQ-09`** | `EXTEND-BRD` | `M01`, `CR-20261117-M01` | Khóa `M01` là SSoT duy nhất của `Channel_Identities`; `Contacts/Accounts` không nằm trong `13` bucket offboarding/bulk; tách `Identity_Merge_Journal` (`Nhóm C` phi-PII) khỏi `Undo_Snapshots` (`Nhóm A` có TTL), duyệt kép `Maker != Checker` khi 2 bên có `Deals/Contracts` mở, và giữ bản ghi sau `merged_at` ở `survivor` kèm `REASSIGN_REVIEW_REQUIRED` khi `Undo`. | `Chương 3.1.2`, `5.3–5.4`, `5.16`, `6.1/6.4` | Đã duyệt `A1..A4` (`17/11/2026`) |
| **`MDQ-10`** | `EXTEND-BRD` | `M03`, `CR-20261117-M03` | Chốt `CRM Native Unified Inbox` làm SSoT mặc định `100%` (đóng phương án phụ thuộc Chatwoot/Pancake làm lõi ở `9.1`); che SĐT/Email trong `Unassigned Queue` trước khi `Claim CAS`; giao `M03` sở hữu SSoT `Business_Subjects`, links và lõi `SLA_Episodes`. *(Bổ sung cho `MDQ-05` đã ghi `Q01..Q03`).* | `Chương 2.7`, `3.3`, `3.12`, `5.16–5.18`, `6.5`, `9.1` | Đã duyệt `A1..A3` (`17/11/2026`) |
| **`MDQ-11`** | `EXTEND-BRD` | `M02`, `C02` | Tách trục `Leads.handover_status` khỏi `Leads.status`; cho phép `1 Lead` mở nhiều `Deal` theo nhu cầu mới (`conversion_key` + `previous_deal_id`); cổng `FAST_TRACK_APPROVED` (`M23-F04`) trước Wave 3 `M07` & `Reopen Won` có duyệt kép trước khi có Hợp đồng `M08`; phân tách 3 chế độ nhập `LIVE / CUTOVER_INFLIGHT / BACKFILL_HISTORY` bảo vệ mẫu số KPI chuyển đổi. | `Chương 3.2.1`, `3.13.5`, `5.2`, `5.5`, `8.2` | Chờ xác nhận đóng `M02` tại `/grill-me` |

### 4.2. Đề xuất Cập nhật [RAID.md](../RAID.md) & Tinh lọc Đường găng [GAPS.md](../GAPS.md)

1. **Bổ sung / Cập nhật trên `RAID.md`:**
   - **Thêm `ASM-SZ-05` (`Sizing` đội ngũ phát triển `1–3 người + AI Coding Agent`):** Neo quyết định kiến trúc **Single-Cluster Managed PostgreSQL** cho `SL00–SL03` (cấm dựng cụm Redis/Kafka/ES/6 luồng WAL rời khi chưa vượt ngưỡng đo tải thực tế).
   - **Thêm `RSK-06` (`Rủi ro ngộp hạ tầng ở SL00 nếu không tách Shared Kernel khỏi Hardening`):** Giảm thiểu bằng Ma trận Cắt gọn `162 -> 58` bảng tại Phần 5.
   - **Cập nhật `ISS-01` & thêm `ISS-03`:** Gắn việc vá `verify_module_spec.py#L482` vào điều kiện đóng `ISS-01`; lập `ISS-03` theo dõi gói đồng bộ contract Wave 1–2 (`AUD-W1-01..04`, `AUD-W2-01..03`).
2. **Tinh lọc Đường găng `SL00` tại Mục `## 0` của `GAPS.md`:**
   - **Giữ lại đúng `4` GAP chặn `SL00`:** `GAP-15` (chốt ngay tại `GM-08`), `GAP-02` + phần lõi Queue/Search `GAP-18` (chốt tại `ADR-010`), `GAP-M14-03` (`O08` — chốt ngay tại `GM-08`), và `GAP-01` (lệnh mở khóa Stage-Gate của Chủ dự án).
   - **Dời `5` GAP gắn nhầm khỏi cột `Implementation Blocker` của `SL00`:** chuyển `GAP-M14-02` (`CLIENT` PII) sang `SL04/SL08`; chuyển `GAP-M20-01`, `GAP-M20-02` sang `Activation Blocker (SL06/Hardening)`; chuyển `GAP-M20-03` (xoay khóa HMAC) sang `Hardening`; chuyển `GAP-M20-07` (xuyên biên giới) sang `SL02 Live / SL07 AI`.

---

## Phần 5. Kiểm soát Chi phí Độ phức tạp (`Over-engineering Guard`: Cắt `162` Bảng Xuống `~58` Bảng Active cho `SL00–SL03`)

Đối chiếu quy mô vận hành thực tế tại [RAID.md](../RAID.md) (`~40–45` tài khoản nội bộ, `~30` Sales, `2` chi nhánh, `100` nhân sự HR) và nguyên tắc **`Schema-Complete trong Spec, Runtime-Phased ở Wave 6`** ([DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md#L23)), bảng dưới đây chỉ rõ cách giữ nguyên thiết kế DDL chuẩn (`INV-15`) nhưng **cắt giảm ~64% khối lượng code runtime ở giai đoạn MVP (`SL00 → SL03`)**:

| Cụm / Module (`Tổng bảng Spec`) | **Giữ Chạy Mượt ở MVP (`SL00 → SL03` — Kiến trúc `PostgreSQL-First`)** | **Đẩy sang `SL04–SL07` hoặc Pha `Hardening` (`Feature Flag = OFF`)** |
|---|---|---|
| **Hạ tầng `W1-Infra`** (`M14: 28`, `M20: 12`, `M19: 16`, `M23: 20`, `M24: 12` = **`88` bảng**) | **`~27` bảng ở `SL00–SL01` (+ `~13` bảng mở ở `SL02`):**<br>- **1 cụm PostgreSQL duy nhất** đảm nhiệm luôn: `FORCE RLS` 6-GUC, `Internal_Outbox_Events` + 3 pool `SKIP LOCKED`, `Internal_Notifications`, tìm kiếm `pg_trgm + unaccent`, và đọc thẳng `Principal_Permission_Versions` (`< 200` dòng, `~1%` CPU PG — **không dựng Redis/Kafka/ES rời**).<br>- `M20` chạy 1 khóa `hmac_key_version = 'v1'` cố định; `M19` mở ở `SL02` với 1 kênh pilot + Web Form (giữ CAS 3 pha `lease_token` chống gửi lặp). | **`~48` bảng/cơ chế hạng nặng hoãn lại:**<br>- `Portal_Clients` & `Contract_Workspace_Grants` (`SL04`); `Capacity_Cost_Snapshots` (`SL06`); `Scorecard_Reviews` (`SL07`).<br>- Xoay khóa `HMAC` đa phiên bản, AI `Placeholder_Vault` & Server DLP, `Cold_Archive_Partitions`, `Security_Anomaly_Alerts` tự động, Egress Proxy DNS-pinning rời, Backfill 30 ngày / Watch Renewal, và **tự động hóa 6 kho PITR WAL + 5 bước `DR Startup Fence`** *(MVP dùng SQL runbook kiểm soát)*. |
| **Work Core `M16`** (**`32` bảng**) | **`8` bảng ở `SL01`:** `Work_Queues`, `Tasks` (`Quick Task <= 3` trường), `Task_Assignments`, `Task_Participants`, `Task_Submissions`, `Task_Reviews`, `Task_Events` + **`Task_Comments` (text-only)**; dùng `List View` gọn nhẹ. | **`24` bảng mở sau:** `12` bảng Project/Deliverable/Acceptance (`SL04`); `8` bảng Subtasks/DAG/Board/Templates/Recurrence (`SL06`); **`4` bảng P1/P2 hoãn xa** (`Time_Entries`, `Resource_Allocations`, đặc biệt tắt `External_Task_Mappings` sync PMS 2 chiều & `Goal_OKR_Links`). |
| **CDP `M01` + Inbox `M03`** (`12 + 17` = **`29` bảng**) | **`~20` bảng ở `SL02`:** `9` bảng lõi `M01` (Import CSV chạy chunk đơn giản trên `Lane 3`, chưa cần Reaper 8 nhánh) + `11` bảng lõi `M03` (**`Unassigned Queue` + `Claim CAS` thủ công**, khóa gửi `Q01`, episode `Q02`, revision `Q03`, auto-bind 1 subject). | **`9` bảng/cơ chế hoãn:** `Contact_Rfm_Snapshots` & `Rfm_Policy_Runs` (`SL07`); **`Call_Sessions` / VoIP Callbar** (chờ chốt nhà mạng, tạm ghi gọi ở `M02.Activities`); **`Agent_Channel_Capacity_States` & Auto-Router** (với `5–15` người trực chat, `Claim CAS` đủ 100%); `Inbox_Backfill_Reconcile_Jobs` Reaper; Vendor Sync 2 chiều. |
| **Sales `M02` (+ `M13` sắp mở)** (`13` + `~6` = **`~19` bảng**) | **`~15` bảng ở `SL03`:** Tiếp nhận Lead `<= 3` trường, `Lead_Queues` che SĐT trước `Claim`, thẩm định `B2B/B2C`, `1 Lead -> 1 Deal`, Kanban 2 phễu (`Discovery` cho phép giá trị `0`), màn hình `Today`, thu hồi SLA **1 giao dịch DB nguyên tử** (bỏ 3-pha `http_attempted_at` nội bộ), công cụ `CUTOVER_INFLIGHT`, và đặt lịch `M13` `Hold/Confirm` kiểm inline PG. | **Hoãn sang `P1/P2`:** Auto-Router chấm điểm đa chiều (`Skill × Continuity × Capacity`), Scheduler tự động tái chế `Recycled MQL` (`SL06`), UI tách multi-deal nâng cao, AI Lead Scoring `FR12` (`SL07`), và **GPS Check-in thực địa `M13-F07` (`P2`)**. |

---

## Phần 6. Danh sách Câu hỏi Quyết định Ưu tiên (`Grill-Me Decision Agenda`)

Danh sách **10 câu hỏi quyết định (`GM-01` $\rightarrow$ `GM-10`)** dưới đây đã được sắp xếp theo đúng **thứ tự phụ thuộc đường găng** để Chủ dự án chạy `/grill-me` chốt một mạch trước khi giao `crm-ba-spec` thực thi:

### Tầng 1 — Chặn Trực tiếp Liên Module Wave 2 & Mở Khóa Phiên `M13` *(Bắt buộc chốt trước tiên)*

1. **`[GM-01]` Khép giao diện `M03 <-> M02` hậu `CR-20261118` (`AUD-W2-01`, `AUD-W2-02`) & Đồng bộ `ISS-01`:**
   - **Vấn đề:** (a) Cần truyền `episode_no` vào `M03.ConversationTriaged` & `C02.IntakeLeadFromChannel` để khách cũ nhắn lại ở Episode `2+` sau `CLOSED` tạo được Lead mới không đụng khóa `source_id` cũ; (b) Khi Lễ tân/CS giữ `Conversations.assignee_id` còn Sales giữ `Leads/Deals.owner_id`, Sales gửi tin từ màn hình Lead/Deal qua `C03-P03` hiện bị chặn `409`.
   - **Lựa chọn:**
     - **(Recommended) Phương án A:** Bổ sung `episode_no` vào `C03/C02`, trả kèm `conversation_version` + `assignment_version` ở `C03-P05`, và mở thêm chế độ **`send_authority_mode = LINKED_SUBJECT_OWNER`** trên `C03-P03` (cho phép chủ sở hữu Lead/Deal đang active gửi tin hợp lệ có kiểm khóa version mà không tước quyền trực kênh của CS); đồng thời đồng bộ 5 tệp điều phối đưa `M02` về đúng `Draft_Complete`.
     - **Phương án B:** Cấm Sales gửi tin khi chưa chuyển giao hẳn `Conversations.assignee_id` từ CS sang Sales.

2. **`[GM-02]` Chốt số phận kênh `WEB_CHAT` (`AUD-W1-01` / `F05`) & Chuẩn hóa kỹ thuật `C03` (`AUD-W2-06`, `AUD-W2-08`):**
   - **Vấn đề:** `M03/C03` có `WEB_CHAT` nhưng `C19/C20/C14/M24` không có (Master `2.7` chỉ chốt 5 kênh gốc + Web Form 1 chiều).
   - **Lựa chọn:**
     - **(Recommended) Phương án A:** Gỡ `WEB_CHAT` khỏi tập kênh active P0 của `M03/C03` (chỉ giữ 5 kênh chuẩn Master, **không phải mở CR sửa 4 hợp đồng Wave 1**; nếu sau này cần Livechat Widget sẽ mở ở `SL07`); đồng thời phê duyệt gói sửa kỹ thuật trên bản nháp `M03/C03` (`client_request_id` sang `UUID`, sửa UK `Message_Subject_Links` đa clock, mảng `active_sla_episodes[]`, khớp lỗi `C14`, `waiting_party` = *"Bên phải hành động kế tiếp"*, nhả slot ở `RESOLVED` + thu hồi assignment dormant khi `OFFBOARD` `Q04`, job route trễ `No-op` `Q05`, và lưu `source_mode + processing_mode` từng tin `Q06`).
     - **Phương án B:** Giữ `WEB_CHAT` ở `C03` và mở CR thêm `WEB_CHAT` (`UNSUPPORTED_P2`) vào toàn bộ `C19/M19, C20/M20, C14, M24`.

3. **`[GM-03]` Chốt 3 Quyết định Tầng 1 để Mở Phiên Sạch `M13` (`AUD-W2-03`, `AUD-W1-02`, `BLK-M13-02/03`):**
   - **Vấn đề:** Mở đường soạn dứt điểm `M13` (module cuối cùng của Wave 2) không bị dừng giữa chừng.
   - **Đề xuất chốt trọn gói `(Recommended)`:**
     1. **Tách hợp đồng công khai `C13` (`M13-APPOINTMENT-BOOKING-EVENTS.md`)**, sửa nhãn nhầm `M13_PROJECT` ở `C03` thành `M16_PROJECT_DELIVERY | M13_APPOINTMENT`, và mở `APPOINTMENT` trên `C24#L54`.
     2. **Chống nhập liệu kép cho Sales:** Một Lịch hẹn `Confirmed` trên `M13` gắn với `Deal OPEN` **tự động thỏa mãn nghĩa vụ `Deals.next_action_at`** trên `M02` (không bắt tạo thêm Task `M16` giả); khi chốt `Completed/NoShow` tự sinh `M02.Activities`; lịch nhắc giữ tại `M13.Appointment_Reminders` (chỉ bắn ra `C19/C24` khi tới giờ nhắc để hủy tức thì `100%` reminder cũ khi đổi/hủy lịch `M13-AC03`).
     3. **Quy tắc giữ chỗ & GPS:** Kiểm inline `hold_expires_at` bằng khóa nguyên tử PostgreSQL lúc `Confirm` (`RV04`); **chặn cứng `409` tuyệt đối** khi vượt sức chứa phòng/thiết bị vật lý nhưng cho phép Manager **override có lý do** khi trùng lịch cá nhân nhân sự (`CEO-U21`); **giữ cứng GPS Check-in (`M13-F07`) ở `P2 OFF`** trong `SL03`.

### Tầng 2 — Chống Vỡ Trận Vận Hành Thực Tế (`RSK-02` UX, `RSK-04` Cutover) & Cắt Gọn Hạ Tầng (`RSK-03`)

4. **`[GM-04]` Quy tắc Chống Ma sát UX (`RSK-02`) & Che PII trên Wave 2 (`M01, M02, M03`):**
   - **Đề xuất chốt trọn gói `(Recommended)`:**
     1. **`M02`:** **Che SĐT/Email (`090***1234`) trong `Lead_Queues`** trước khi Sales bấm `Claim` thành công; ẩn giá trị tiền của Deal giữa các Sales không cùng nhóm chia sẻ (`Entity_Team_Grants`); cho phép tạo Deal ở Stage `Discovery` với **`service_amount = 0 / media_amount = 0` (chưa rõ ngân sách)**, chỉ bắt buộc `> 0` từ Stage `Proposal` trở đi; hạ worker `Lead_SLA_Trackers` về **1 giao dịch DB nguyên tử**.
     2. **`M01`:** Cho phép chọn mặc định tường minh `Quốc gia = VN (+84)` trên Form Tạo nhanh / Wizard CSV (để nhập `09xx` 1 chạm không lỗi, trong khi API nền thiếu mã vùng vẫn chặn `422`); lưu khóa `proposed_survivor_id + field_resolution_map_json + expected_version` khi chờ duyệt kép `Maker != Checker` (`M01-F04`).
     3. **`M03`:** Tự điền ngầm `response_targets[]` khi hội thoại có `<= 1` subject active; chặn trộn tên giả `"Provisional #..."` vào mẫu tin gửi khách (`OM-G06`).

5. **`[GM-05]` Quy tắc Chuyển đổi Dữ liệu Đang Chạy Sống từ Excel/Zalo/Pancake (`In-flight Cutover` — `RSK-04`) & Đóng `GAP-M16-07` (`INV-27`):**
   - **Đề xuất chốt trọn gói `(Recommended)`:**
     1. **Bổ sung chế độ `CUTOVER_INFLIGHT` cho Go-Live `SL02/SL03`:** (a) Danh bạ cũ trùng SĐT tách `CONFLICT` đẩy Steward, `Accounts` B2B cũ thiếu MST nạp `UNVERIFIED` (chỉ chặn ở Hợp đồng `M08`), **cấm gán mặc định `Consent = GRANTED`**, tắt bắn Journey/Notify hàng loạt; (b) Tin nhắn trước `T_cutover` nạp `BACKFILL`, khách nhắn tiếp sau `T_cutover` khớp Contact đang có Deal cutover mở thì đưa vào `REOPEN_REVIEW_PENDING` chống đẻ Lead trùng; (c) Deal đang đàm phán dở trên Excel nạp thẳng vào đúng Stage hiện tại kèm ân hạn `72h` lên lịch `next_action_at`, **tách riêng khỏi mẫu số tỷ lệ chuyển đổi tháng đầu (`O01`)**.
     2. **Đóng `GAP-M16-07` & `M03 F04` bằng 1 chuẩn dùng chung:** Dùng khóa dòng **`SELECT ... FOR UPDATE` trong transaction ngắn của `privacy_erasure_system_role` trên `Lane 3`** + sổ chờ quét xóa bù tự động khi `M20.LegalHoldChanged` gỡ hold cuối cùng về `0`, đồng thời sửa câu chữ `M23#L600` (`S-T08`) & `ADR-004/005` theo danh mục bảng `Nhóm A Content-Immutable`.

6. **`[GM-06]` Gỡ ma sát tạo việc nhanh trên `M16/SL01` (`AUD-W1-05..07`) & Lộ trình Gom CR Bước `20b`:**
   - **Đề xuất chốt trọn gói `(Recommended)`:**
     1. Chấp thuận `[BASELINE-CHALLENGE]` nới quy tắc tạo việc nhanh **`Simple Mode`** (`PERSONAL` & `INTERNAL` có `review_required = false`): chỉ bắt buộc `title` (+ `assignee`), không ép nhập `completion_criteria` và `due_at`; mở lệnh `REASSIGN_REVIEWER` khi treo `IN_REVIEW`; thêm bước `AM/PM` nội bộ xác nhận `DEFECT vs CHANGE` trước khi trừ quota SOW; chốt `SL01` gồm `8` bảng (thêm `Task_Comments` text-only, hoãn `Task_Board_Stages` sang `SL06`).
     2. **Thời điểm sửa file:** Giữ nguyên khóa `M16/C16/SL01` hiện tại, **gom toàn bộ cập nhật trên vào đúng 01 CR duy nhất tại Bước `20b` Đầu Wave 6** (cùng lúc vẽ Wireframe `My Work` & `ADR-010`) để không phải sửa tệp `270 KB` nhiều lần.

7. **`[GM-07]` Phê duyệt Kiến trúc `PostgreSQL-First` Cắt gọn cho `SL00–SL03` & Đóng `Q08` (`Phần 5`):**
   - **Câu hỏi:** Xác nhận đóng giả thuyết `Q08` và chốt kiến trúc runtime `SL00–SL03` chạy trên **1 cụm PostgreSQL duy nhất** (`~58` bảng active; kiêm Queue 3 pool `SKIP LOCKED`, Search `pg_trgm`, đọc thẳng version quyền từ PG; đẩy Redis/ES rời, VoIP, Auto-Router, RFM, PMS Sync, Cold Archive, xoay khóa HMAC và tự động hóa 6-WAL DR Fence sang `SL06–07 / Hardening`)?

### Tầng 3 — Chốt Tham số Chính sách Đường găng & Cập nhật Sổ Quản trị (`GAPS / RAID / MASTER-DELTA-QUEUE`)

8. **`[GM-08]` Đóng `Design Blocker` `GAP-15`, Chốt `O08` (`GAP-M14-03`) & Dọn Đường găng `SL00`:**
   - **Câu hỏi:** Để gỡ sạch `Design Blocker` duy nhất của `SL00`, Chủ dự án chốt: (a) ngưỡng tối thiểu nâng `SOLO_PILOT -> TEAM` là **`>= 3` người duyệt độc lập**, trần Break-glass TTL tối đa **`240` phút (`4` giờ)**; (b) `2` chi nhánh hiện tại của công ty thuộc **`1` pháp nhân duy nhất hay `2` pháp nhân độc lập** (`O08`); và (c) đồng ý dời `5` GAP gắn nhầm khỏi cột chặn code `SL00` như Mục `4.2`?

9. **`[GM-09]` Định hướng Chính sách Vận hành Đầu phễu cho `SL02 / SL03` (`GAP-M03-02/03`, `GAP-M02-01/05`):**
   - **Câu hỏi:** Cho giai đoạn Go-Live `SL02/SL03` sắp tới, Chủ dự án muốn chốt luôn hay giữ `PENDING_POLICY` cho 3 tham số: (a) Ngưỡng SLA phản hồi đầu tiên giờ hành chính (`FRT` Inbox `5–15 phút`? Chạm Lead ngoài Inbox `30–60 phút`, tối đa `2` vòng thu hồi?); (b) Cửa sổ nối tiếp hội thoại sau `CLOSED` (`reopen_window_hours = 24h` hay `48h`, dừng đồng hồ ở `ACCEPTED` hay `DELIVERED`?); (c) Trong thời gian chờ Wave 3 (`M07 Quote`), cho phép đóng `Deal Won` qua cổng duyệt `Sales Manager` (`FAST_TRACK_APPROVED` kèm bắt buộc đính kèm file báo giá PDF sạch trên `M23.Assets`) cho mọi Deal hay giới hạn trần tiền?

10. **`[GM-10]` Phê duyệt Ghi nhận Sổ `MASTER-DELTA-QUEUE.md` (`MDQ-06..11`) & Thứ tự Thực thi Ngay Sau `/grill-me`:**
    - **Đề xuất trình tự thực thi tối ưu sau khi kết thúc `/grill-me`:**
      1. **Bước A (1 phiên `crm-ba-spec` hoàn thiện cụm nháp Wave 2 hiện có):** Cập nhật trực tiếp các quyết định `GM-01..05, 09` lên bản `Draft` của `M01/C01`, `M03/C03`, `M02/C02` (gồm cả `UF-M01/02/03` & 5 chuẩn BA v2, gỡ miễn trừ `M01/02/03` khỏi `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES`), vá `verify_module_spec.py#L482`, hoàn tất đuôi `C23#L344` + đóng/archive `CR-20261117-M02`, đồng bộ 5 tệp điều phối (`ISS-01`) và cập nhật `MASTER-DELTA-QUEUE.md` / `RAID.md` / `GAPS.md`.
      2. **Bước B (1 phiên sạch `crm-ba-spec` mở mới `M13` + `C13`):** Soạn dứt điểm `M13-APPOINTMENTS-RESOURCES.md` + `C13` theo sẵn `GM-03` kèm 1 CR gom gọn các mở rộng additive trên Wave 1 (`C14, C19, C20, C23, C24` + `M23 S-T08` / `ADR-004/005` đóng `GAP-M16-07`), sau đó trình Chủ dự án ký nâng toàn bộ Wave 2 (`M01, M03, M02, M13`) lên **`Reviewed`**!
