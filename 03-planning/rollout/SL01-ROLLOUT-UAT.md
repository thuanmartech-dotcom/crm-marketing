# SL01 — Kế hoạch Chuyển đổi Vận hành, Nghiệm thu Đời thường (`Day-in-the-Life Business UAT`) & Quay lui (`Rollout & Business Rollback`)

> **Chế độ Thực thi:** [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md) — `cutover-and-uat` (theo [cutover-and-uat.md](../../.agents/skills/crm-pm-governance/references/cutover-and-uat.md)).  
> **Ranh giới Tuyệt đối (`Documentation-Only`):** `application_write_scope: null` | `application_tests: Not Run`. Toàn bộ kịch bản UAT và ma trận `W-T01..40` + `SL01-T01..13` dưới đây hiện ở trạng thái **`Not Run`** (`Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`) cho tới khi hoàn tất **`Exit Gate Done SL00`**, Chủ dự án ký mở khóa [SL01-STAGE-GATE-20261216.md](../gates/SL01-STAGE-GATE-20261216.md) và triển khai mã nguồn thực tế.  
> **Baseline & Truy vết Khóa:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) **`v2.0`** (`SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), mốc Git **`v2.0-step22-slices-signed-off`** (commit `e787fbe`), [SL01-INTERNAL-WORK.md](../../02-specs/slices/SL01-INTERNAL-WORK.md) (`Reviewed`), [M16-WORK-PROJECTS-TASK-CORE.md](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md) (`Reviewed`), [C16](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) (`§5.3`), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [GAPS.md](../GAPS.md) và [RAID.md](../RAID.md).

---

## 0. Tóm tắt Phạm vi Vận hành `SL01 Internal Work Pilot`

- **Phạm vi triển khai:** Chạy trên nền tảng `SL00 Core Kernel` đã hoàn tất `Done SL00`; mở duy nhất cờ **`SL01_INTERNAL_WORK = ON`** cùng đúng **`8` bảng `M16`** (`Work_Queues` [`queue_manager_user_id NOT NULL`], `Tasks`, `Task_Assignments`, `Task_Participants`, `Task_Submissions`, `Task_Reviews` [`Nhóm C`], `Task_Comments` [text-only sanitized XSS], `Task_Events` [`Nhóm C`]), kết nối `M14` (`C14` `6-GUC` + `Entity-Mapped CompileScopeFilter`), `M20` (`C20` `INV-27`), `M23-F12` (`Internal_Outbox_Events` `Lane 2`) và `M24-F05/F06` (`Internal_Notifications` in-app sink + `Permission_Cache_Versions`), trên giao diện **`/app/today`** (`My Work`) và **`/app/work`** (`List` view + thanh **`Simple Mode / Quick Task`** + `Review Queue`).
- **Phạm vi khóa `OFF` / hoãn sang lát cắt sau (`RV20`):** **`Task_Board_Stages` & Kanban drag/drop (hoãn sang `SL06`, `TASK_BOARD_STAGES_DRAG_DROP = OFF`)**, `Projects / Deliverables / Acceptances / Client Portal` (`SL04`), `Task_Links` sang CRM (`SL04`), `@mention` auto-share (`SL06`), **upload file (`Task_Assets` / `Assets` / `Asset_Versions` — bản `SL01` thuần text-only, mọi nỗ lực upload trả `422 CAPABILITY_DISABLED`)**, `Task_Dependencies` / `Recurrence_Rules` (`SL06`), đồng bộ `PMS` hai chiều (`FLAG_M16_PMS_SYNC = OFF`, `W-O05`), kênh gửi ngoài `M19` (`SL02+`) và toàn bộ cờ `M16 P1/P2`.

---

## 1. Kịch bản Nghiệm thu Đời thường Liên Vai trò (`Day-in-the-Life Business UAT`)

Bốn kịch bản nghiệp vụ đời thường dưới đây đi xuyên các vai trò thực tế của Agency (`Nhân viên / Assignee`, `Người giao việc / Creator`, `Thành viên Hàng đợi / Queue Member`, `Người duyệt / Reviewer`, `Team Lead / Queue Manager`, `Watcher / Collaborator`, `Branch Manager / CEO`, `Privacy Owner`) nhằm kiểm chứng giá trị thực chiến chống "quay lại Excel & Zalo cá nhân" (`RSK-02`) mà **không cần tạo `Contact`, `Account`, `Contract` hay `Project` giả** (`W-T01`). Toàn bộ giữ trạng thái **`Not Run`**.

### 1.1. Bốn Kịch bản Nghiệm thu Liên Vai trò (`SL01-DITL-01..04`)

#### Kịch bản `SL01-DITL-01` — Buổi sáng Tạo Việc Nhanh `Simple Mode / Quick Task` & Giao Việc Chính thức Có Duyệt trên `My Work`
- **Khớp mã kiểm thử:** `SL01-UAT01`, `SL01-T04`, `SL01-T09`, `SL01-T12`, `W-T01`, `W-T04`, `W-T18`.
- **Vai trò tham gia:** `Nhân viên (Creator / Assignee)`, `Team Lead (Creator / Reviewer)`.
- **Diễn biến đời thường:**
  1. **08:35 — Tạo nhanh việc cá nhân (`PERSONAL` + `Simple Mode` — `GM-06`):** Nhân viên Minh mở `/app/today` $\rightarrow$ tab `Việc của tôi (My Work)` (`4` tab cố định: *Được giao / Tôi giao / Chờ tôi duyệt / Theo dõi*), gõ thẳng vào thanh `Quick Task` (`Alt+N` hoặc khung tạo nhanh `<= 3` thao tác): nhập mỗi tiêu đề `"Soạn khung slide họp tuần chi nhánh HCM"` và nhấn `Enter` (`due_at = null`, `completion_criteria = null`, `review_required = false`). Hệ thống tự gắn `work_type = 'PERSONAL'`, `visibility = 'PRIVATE'`, `requester_id = current_assignee_id = Minh`, trạng thái `AUTO_ACCEPTED`, **không ép chọn Khách hàng hay Dự án giả** (`W-T01`). Minh gõ câu tiếng Việt đầy đủ dấu `Telex/VNI` không bị kích hoạt nhầm phím tắt.
  2. **08:45 — Tạo việc nội bộ nhanh không cần duyệt (`INTERNAL` + `Simple Mode`):** Khi chính sách `W-O02` bật `Simple Mode`, `Team Lead` Lan tạo nhanh đầu việc `"Cập nhật bảng giá mẫu nội bộ Q1"` chỉ nhập `title + assignee = Minh` (`review_required = false`, bỏ trống `due_at` và `completion_criteria`). Minh bấm `Accept` $\rightarrow$ làm xong bấm `SubmitTaskResult` chuyển thẳng `DONE` (nhưng hệ thống vẫn ghi đầy đủ `Task_Events` và phát `M16.TaskCompleted` mang cờ `does_not_imply_acceptance = true` `INV-05`, `W-T18`).
  3. **09:00 — Giao việc `TEAM` chính thức có duyệt (`review_required = true`) & Bền vững Giao dịch (`SL01-T04`, `SL01-T09`):** Lan tạo việc `"Hoàn thiện tài liệu quy trình onboarding khách hàng mới"` bật `review_required = true`, cố tình bỏ trống `completion_criteria` hoặc `reviewer_id` rồi bấm `PublishTask` $\rightarrow$ hệ thống chặn **`422 CRITERIA_REQUIRED`** (hoặc thiếu reviewer) và **giữ nguyên `100%` nội dung đang gõ**. Sau khi Lan điền đủ `due_at`, `completion_criteria`, `reviewer_id = Lan` và bấm `PublishTask`, giả lập lỗi DB trước commit (`SL01-T04`) xác nhận không tạo task mồ côi hay thông báo giả và retry cùng `Idempotency-Key` cho kết quả nhất quán; khi commit thành công bản ghi ghi nguyên tử cùng `M23-F12.Internal_Outbox_Events` (`Lane 2`) và bắn thông báo in-app qua `M24-F05` tới Minh; gửi lặp cùng `Idempotency-Key` không tạo task trùng (`W-T04`), gửi cùng key khác nội dung trả `409`, và replay cùng key sau khi người gọi bị thu hồi quyền trả **`403`** không rò rỉ dữ liệu cũ (`SL01-T09`).
- **Trạng thái hiện tại:** `Not Run`.

#### Kịch bản `SL01-DITL-02` — Tranh Chấp Nhận Việc từ `Work_Queues` (`Claim CAS`), Từ Chối Offer & Thảo luận `Task_Comments` Text-Only
- **Khớp mã kiểm thử:** `SL01-T03`, `SL01-T05`, `SL01-T11`, `SL01-T13`, `W-T03`, `W-T06`, `W-T08`, `W-T09`, `W-T34`, `W-T37`.
- **Vai trò tham gia:** `Team Lead / Queue Manager`, `Thành viên Hàng đợi A (Minh)`, `Thành viên Hàng đợi B (Hoa)`, `Watcher (Hùng)`.
- **Diễn biến đời thường:**
  1. **09:30 — Bảo vệ hàng đợi có chủ quản (`ADR-009`):** `Ops` thử tạo một `Work_Queues` bỏ trống `queue_manager_user_id` $\rightarrow$ bị chặn ngay **`422`** (`SL01-T11`). Sau khi gán `queue_manager_user_id = Lan`, Lan đẩy `1` đầu việc mới vào `Work_Queues` của nhóm Thiết kế (`UNASSIGNED`).
  2. **09:40 — Hai nhân sự đua bấm `ClaimFromQueue` (`SL01-T03`, `W-T03`):** Minh và Hoa cùng thấy việc trong danh sách `Team Work` và bấm `Claim` tại cùng một giây:
     - Đúng `1` người thắng (`Minh`, `200 OK`, chỉ có `1` `Task_Assignments = ACTIVE` và `1` outbox event `M23-F12`).
     - Người thua (`Hoa`) nhận **`409 TASK_VERSION_CONFLICT`** kèm thông báo rõ đồng nghiệp vừa nhận việc (không nhân đôi dữ liệu hay báo thành công giả).
  3. **09:55 — `DeclineTaskOffer` trả về hàng đợi (`W-T06`):** Lan thử giao trực tiếp (`OFFERED`) một việc khác cho Hoa, nhưng Hoa đang quá tải nên bấm `Decline` (bắt buộc nhập lý do; bỏ trống bị chặn `422`) $\rightarrow$ việc quay sạch về `Work_Queues` của Lan (`queue_manager_user_id = Lan`), không bị "treo mồ côi".
  4. **10:15 — Thảo luận văn bản thuần `Task_Comments` (`SL01-T13`, `W-T08/09/37`):** Minh chuyển việc sang `IN_PROGRESS` (`StartTask`) và trao đổi qua khung `Task_Comments`:
     - Cố tình chèn chuỗi XSS `<img src=x onerror=alert(1)>` $\rightarrow$ hệ thống sanitize sạch `100%` trước khi lưu/hiển thị (`W-T37`).
     - Cố tình gõ `@ten_nguoi_ngoai_nhom` $\rightarrow$ hiển thị text thường, **không tự động cấp quyền xem (`no @mention auto-share`, `W-T08`)**.
     - Cố tình gọi API đính kèm file vào comment/task ở `SL01` $\rightarrow$ bị chặn tường minh **`422 CAPABILITY_DISABLED`** (`GAP-14`).
     - Hùng (`Watcher` trong `Task_Participants`) xem được tiến độ trên tab *Theo dõi* nhưng mọi nút sửa/mutation đều bị khóa `403` (`W-T09`).
     - Giả lập `M23-F12` Worker crash sau khi đẩy thông báo sang `M24-F05` rồi retry khi hết lease $\rightarrow$ không tạo thông báo trùng lặp (`SL01-T05`, `W-T34`).
- **Trạng thái hiện tại:** `Not Run`.

#### Kịch bản `SL01-DITL-03` — Chuỗi Nộp Bài Bất Biến, Rút Bài (`WithdrawSubmission`), Đổi Người Duyệt Khẩn (`REASSIGN_REVIEWER`) & Duyệt Khớp Phiên Bản (`INV-11`)
- **Khớp mã kiểm thử:** `SL01-UAT02`, `SL01-T06`, `SL01-T07`, `SL01-T11`, `SL01-T12`, `W-T07`, `W-T15`, `W-T16`, `W-T17`, `W-T18`.
- **Vai trò tham gia:** `Assignee (Minh)`, `Reviewer Gốc (Lan)`, `Team Lead / Queue Manager (Tuấn)`, `Reviewer Mới (Hương)`.
- **Diễn biến đời thường:**
  1. **13:30 — Lưu nháp & Nộp `v1` (`SaveResultDraft` -> `SubmitTaskResult`):** Minh nhập kết quả vào `SaveResultDraft` nhiều lần rồi bấm `SubmitTaskResult` $\rightarrow$ tạo bản nộp bất biến `v1` (`submission_no = 1`, `content_sha256` cố định), task chuyển sang `IN_REVIEW` và khóa sửa trực tiếp trên `v1` (`PUT /result-draft` trả `409`).
  2. **13:45 — Assignee rút bài kịp thời (`WithdrawSubmission` — `INV-28` tách `200 OK` vs `409`):** Trước khi Lan kịp chấm, Minh phát hiện thiếu `1` mục nên bấm `WithdrawSubmission` (`200 OK`): task quay về `IN_PROGRESS`, bản `v1` giữ nguyên trong lịch sử với trạng thái `WITHDRAWN` (không xóa đè). Minh sửa bản nháp mới và nộp lại thành **`v2`** (`submission_no = 2`, hash mới).
  3. **14:15 — Reviewer vắng mặt đột xuất & Đổi người duyệt (`REASSIGN_REVIEWER` — `GM-06`):** Lan bị ốm đột xuất, `Team Lead` Tuấn mở danh sách `InReview` bấm **`REASSIGN_REVIEWER`**:
     - Tuấn thử chọn chính `Minh` (`proposed_reviewer_id == current_assignee_id`) $\rightarrow$ bị chặn **`403`** (`Maker != Checker` ở chế độ `TEAM`, `W-T16`).
     - Tuấn thử để trống lý do đổi người duyệt $\rightarrow$ bị chặn **`422`**.
     - Tuấn chọn `Hương` (có quyền duyệt hợp lệ) kèm lý do `"Lan nghỉ đột xuất, chuyển Hương duyệt kịp tiến độ"` $\rightarrow$ **`200 OK`**: `Tasks.reviewer_id` đổi sang `Hương`, **bản nộp `v2` giữ nguyên trạng thái `SUBMITTED`** không bắt Minh phải nộp lại, và hệ thống ghi `Task_Events` + gửi thông báo tới Hương (`M16.TaskDeadlineOrAssignmentChanged`).
  4. **14:40 — Chống duyệt nhầm phiên bản cũ & Thu hồi quyền giữa phiên (`SL01-T06/07`, `W-T07/15/17`):**
     - Lan (vừa bị thay quyền/thu hồi grant làm `M14` bump `permission_version`) vẫn còn mở tab cũ cố bấm `Approve` $\rightarrow$ `GUARDED_EXECUTION` chặn tức thì **`403/409`**, snapshot `v2` bất biến (`SL01-T06`).
     - Hương mở màn hình Review (so sánh `v1 WITHDRAWN` vs `v2 SUBMITTED`), thử gửi request duyệt nhầm `v1` hoặc đua đúng lúc Minh gọi `Withdraw` $\rightarrow$ trả **`409 TASK_VERSION_CONFLICT`** và **giữ nguyên `100%` nhận xét Hương đang gõ** (`SL01-T07`).
     - Hương bấm `Reject` có lý do $\rightarrow$ task quay lại `IN_PROGRESS` (Minh nộp `v3`), rồi Hương bấm `Approve` đúng `submission_id` & `expected_version` của `v3` $\rightarrow$ **`200 OK` -> `DONE`** (gắn `does_not_imply_acceptance = true`, không sinh biên bản nghiệm thu khách hay chứng từ tiền `W-T18`).
- **Trạng thái hiện tại:** `Not Run`.

#### Kịch bản `SL01-DITL-04` — Bảo mật Việc Cá nhân `PERSONAL` (`W-O04`), Negative Capability Gate (`RV20`) & Xóa PII Đa Chủ thể (`INV-27`)
- **Khớp mã kiểm thử:** `SL01-T01`, `SL01-T02`, `SL01-T08`, `SL01-T10`, `SL01-T13`, `W-T02`, `W-T10`, `W-T14`, `W-T36`, `W-T38`, `W-T40`.
- **Vai trò tham gia:** `Nhân viên (Minh)`, `Branch Manager / CEO`, `TECH_ADMIN`, `Privacy Owner`.
- **Diễn biến đời thường:**
  1. **15:30 — Chống Manager xem lén việc `PERSONAL` (`W-O04`, `SL01-T08`, `W-T36`):** Minh có `3` việc `PERSONAL` (`visibility = 'PRIVATE'`) và `4` việc `INTERNAL` (`TEAM`). `Branch Manager` và `CEO` mở `Team Work`, bộ đếm số lượng công việc (`Count`) và thanh lọc của Minh:
     - `M14.CompileScopeFilter` (`Entity-Mapped`) chạy **trước** bước đếm và phân trang: Manager chỉ thấy đúng `4` việc `INTERNAL`, **tuyệt đối không lộ tiêu đề lẫn tổng số đếm `3` việc `PERSONAL`** (`0` `hidden_count`).
     - Manager hoặc `TECH_ADMIN` thử dán thẳng URL `/app/work/{personal_task_id}` hoặc gọi `GET /v1/tasks/{personal_task_id}` $\rightarrow$ nhận **`404 RESOURCE_NOT_FOUND_OR_DENIED`** (Non-Disclosure).
  2. **16:00 — Negative Capability-Off Gate (`W-T02/10/14/38/40`, `RV20`):** Kiểm thử viên gọi trực tiếp API:
     - `PATCH /v1/tasks/{id}` đổi thẳng `lifecycle = 'DONE'` bỏ qua command chuẩn $\rightarrow$ chặn **`403/405/422`** (`W-T10`, `GAP-13`).
     - Gắn `Task_Links` trỏ sang `Deal/Contact/Project`, chuyển cột `Task_Board_Stages` drag/drop, tải file hoặc tạo tác vụ offline vượt ranh giới $\rightarrow$ từ chối tường minh **`403/422 CAPABILITY_DISABLED`** (`W-T02/14/40`).
     - Giả lập thiếu `6` GUC hoặc reuse connection pool sau rollback $\rightarrow$ `Fail-Closed` `0` rò rỉ (`SL01-T01/02`).
  3. **16:30 — Xóa PII Đa Chủ thể trên `Task_Submissions` (`SL01-T13`, `W-T38`, `GAP-M16-07` đã đóng):** `Privacy Owner` kiểm chứng trên `1` bản nộp `Task_Submissions` chứa dữ liệu của `2` chủ thể (cả khi có `Legal_Hold` cấp `TASK` lẫn sau khi gỡ Hold): worker `privacy_erasure_system_role` trên `Lane 3` lấy khóa dòng **`SELECT ... FOR UPDATE`**, giữ `pending_erasure_ledger_ids[]` khi còn Hold và tự quét bù khi gỡ Hold, nối đủ `2` UUID vào `redacted_deletion_ledger_ids[]`, **bảo toàn `content_sha256` gốc** và cập nhật `redacted_content_sha256`. Đồng thời diễn tập DR Restore xác nhận `M20`/`M23-F12` chặn xả thông báo stale (`SL01-T10`).
- **Trạng thái hiện tại:** `Not Run`.

### 1.2. Bảng Truy vết Khép kín `W-T01..40` + `SL01-T01..13` + `SL01-UAT01..02` (`100% Not Run`)

| Nhóm Kiểm thử (`SL01 §9`) | Mã Test Khớp nối | Kịch bản Nghiệm thu Liên kết (`§1.1`) | Phạm vi Thực thi tại `SL01` | Trạng thái Hiện tại |
|---|---|---|---|---|
| **Core Bắt buộc (`11` mã)** | `W-T01/03/04/06/07/09/15/16/17/34/36` | `SL01-DITL-01..04` | Chạy đầy đủ trên `SL01` (`W-T06` bổ sung timeout tự động khi `W-O01` timer bật) | `Not Run` |
| **Negative Gate Có Giới hạn (`8` mã)** | `W-T02/08/10/14/18/37/38/40` | `SL01-DITL-01, 02, 03, 04` | Chứng minh API từ chối CRM link / `@mention` / `PATCH status` / `Task_Board_Stages` / file upload / offline trái ranh giới & `TaskCompleted` không phát acceptance/paid | `Not Run` |
| **Mở rộng Work P0 (`15` mã)** | `W-T05/11/12/13/19/20/21/22/23/24/25/27/29/35/39` | Hoãn sang `SL04–SL06` *(giữ revoke path ở `SL01`)* | Giữ cờ `OFF` ở `SL01`, kiểm đầy đủ tại `SL04` (`Projects/Deliverables`) & `SL06` (`Board/Graph/Recurrence`) | `Not Run` |
| **P1 / Conditional (`6` mã)** | `W-T26/28/30/31/32/33` | Hoãn sang `SL07+` | `Recurrence AFTER_COMPLETION`, Capacity `M14-F07 -> M16-F07`, `PMS Sync` (`W-O05`) khóa `OFF` | `Not Run` |
| **Dẫn xuất Kỹ thuật & UAT `SL01` (`15` mã)** | `SL01-T01..13`, `SL01-UAT01..02` | `SL01-DITL-01..04` | `100%` bắt buộc chạy thực trên `Testcontainers PG 16` + Staging trước khi ký `Done SL01` | `Not Run` |

---

## 2. Chiến lược Cắt chuyển Dữ liệu Dở dang từ Bảng Theo dõi Cũ (`In-flight Cutover & Cleansing`)

Tổng hợp từ [M16 §6.1](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md#L1260-L1268) (`Master 5.20 L2960`, `GM-05`, `GM-06`) và [SL01 §6](../../02-specs/slices/SL01-INTERNAL-WORK.md#L182), chốt rõ **4 câu hỏi cắt chuyển bắt buộc** cho `SL01`:

| Câu hỏi Cutover (`cutover-and-uat.md`) | Chiến lược Bắt buộc Áp dụng cho `SL01 Internal Work Pilot` | Chủ Trách nhiệm |
|---|---|---|
| **1. Nguồn dữ liệu cũ (`Legacy Sources`)** | Các bảng theo dõi việc tuần bằng **Excel / Google Sheet** của đội nội bộ và luồng giao việc rải rác trong **nhóm chat Zalo / Email nội bộ**. *(Lưu ý: `SL01` khóa cứng `FLAG_M16_PMS_SYNC = OFF` theo `W-O05` nên không kết nối hay nhập dữ liệu từ PMS ngoài).* | `Ops Lead` + `Team Lead` |
| **2. Quy tắc làm sạch trước khi nạp (`Pre-Import Cleansing`)** | (a) Đối soát `100%` thành viên nhóm Pilot đã kích hoạt tài khoản `ACTIVE` + `MFA` trong `M14` từ `SL00` (không tạo tài khoản chung kiểu `design@company`); (b) Khởi tạo sẵn danh mục **`Work_Queues`** thật của nhóm Pilot với bắt buộc **`queue_manager_user_id NOT NULL`** (`ADR-009`, `W-O01`); (c) Chỉ định danh sách `Reviewer` chính và `Backup Reviewer` (`W-O02`, `GAP-05`); (d) Đầu việc cũ đang đứng tên nhân sự đã nghỉ việc được `Team Lead` xử lý đóng/chuyển chủ ngay trên bảng Excel cũ, **tuyệt đối không tạo user giả hay kéo việc mồ côi vào `SL01`**. | `Ops Lead` + `Org Admin` + `Team Lead` |
| **3. Điểm cắt dữ liệu dở dang (`Clean Cutoff Rule` — `M16 §6.1#L1265`)** | Áp dụng chiến lược **`Clean Cutoff` tuyệt đối** tại mốc `T_cutover` (ví dụ `08:00 Thứ Hai tuần mở Pilot`): **(a) KHÔNG import hàng loạt việc cũ rải rác từ Zalo/Excel lịch sử** vào `M16` (tránh rác dữ liệu, tránh xả bão `Internal_Notifications` lịch sử và tránh làm méo mẫu số `Due-cohort completion rate`); **(b) Toàn bộ việc dở dang trước `T_cutover`** tiếp tục được nhóm Pilot chốt hoàn tất trực tiếp trên bảng Excel/Zalo cũ trong tuần chuyển giao; **(c) Từ `T_cutover` trở đi, `100%` đầu việc nội bộ mới** (`PERSONAL` & `INTERNAL`) của nhóm Pilot bắt buộc tạo trực tiếp trên `M16` mà **TUYỆT ĐỐI KHÔNG tạo `Contact`, `Account`, `Contract` hay `Project` giả** (`W-T01`). *(Trường hợp hãn hữu có `<= 20` đầu việc sống dài hạn bắt buộc chuyển sang `SL01`, `Team Lead` rà soát từng dòng đảm bảo đủ chủ sở hữu/hạn/hàng đợi, nhập chọn lọc ở trạng thái `OPEN`, giữ nguyên `original_created_at` trong ghi chú và tắt thông báo nền khi nạp).* | `Ops Lead` + `Team Lead` |
| **4. Miễn trừ hợp lệ có kiểm soát (`Controlled Pilot Flexibility`)** | (a) Kích hoạt **`Simple Mode / Quick Task`** (`GM-06`) cho `PERSONAL` và `INTERNAL` (`review_required = false` khi `W-O02` cho phép): chỉ bắt buộc `title` (`1..255`) + đích giao hợp lệ (`due_at` và `completion_criteria` tùy chọn) để loại bỏ rào cản nhập liệu gây tâm lý "quay về Excel/Zalo" (`RSK-02`); (b) Ngay khi công việc chuyển sang chế độ giao việc chính thức có duyệt (`review_required = true`), hệ thống tự động bắt bổ sung đủ `due_at`, `completion_criteria` (`422 CRITERIA_REQUIRED`) và `reviewer_id`; (c) Các đầu việc cần trao đổi tệp đính kèm trong giai đoạn Pilot `SL01` text-only sử dụng liên kết kho lưu trữ nội bộ đã được duyệt ở trường văn bản mô tả/bình luận (không mở upload thô lách `Download Gateway SEC03`, `GAP-14`). | `Product Owner` + `Team Lead` |

---

## 3. Lộ trình Pilot Cohort (`SOLO_PILOT` -> `1` Team Nội bộ `TEAM`) & Chạy Song song (`Parallel Run`)

Để kiểm chứng thực tế cả `2` chế độ vận hành của `M14/M23` (`SOLO_PILOT` và `TEAM` `Maker != Checker`) mà không gây xáo trộn toàn bộ `~40–45` nhân sự cùng lúc (`ASM-SZ-01`), việc triển khai `SL01` đi qua **2 Cohort tuần tự**:

### 3.1. Cohort 1 — `SOLO_PILOT` (`3–5` Ngày Làm việc)
- **Nhóm tham gia:** `1` người dùng chủ chốt (`Owner/CEO` hoặc `Ops Lead`, `M14.Tenants.operating_mode = 'SOLO_PILOT'`).
- **Phạm vi kiểm chứng:** Thao tác thực hằng ngày với việc `PERSONAL`, `Simple Mode Quick Task`, `My Work` (`4` tab *Được giao / Tôi giao / Chờ tôi duyệt / Theo dõi* & `4` nhóm hạn *Overdue / Today / Upcoming / No Due*), bộ gõ `Telex/VNI`, và kiểm tra tính trung thực của `Audit_Logs` (`self_approved_in_pilot_mode = true`).
- **Cổng chuyển sang Cohort 2 (`TEAM`):**
  1. Chủ dự án & `Ops Lead` chốt cấu hình Pilot thật cho `W-O01` (danh sách `Work_Queues` & `queue_manager_user_id` thật; quyết định giữ `offer_timeout_minutes = NULL Fail-Closed` hay nhập số cụ thể), `W-O02` (`review_required_by_type` bật `Simple Mode` cho việc không cần duyệt & khóa `allow_self_review = false` ở `TEAM`), `GAP-05` (danh sách `5–8` nhân sự Cohort 2 + `Reviewer` + `Backup Reviewer`).
  2. Hậu kiểm sạch toàn bộ bản ghi `self_approved_in_pilot_mode = true` và xác nhận có đủ **`>= 3` người phê duyệt độc lập** (`GM-08`) trước khi kích hoạt **`M14.SetTenantOperatingMode('TEAM')`**.

### 3.2. Cohort 2 — `1` Team Nội bộ (`5–8` Nhân sự tại Chi nhánh `1`, Chế độ `TEAM` `Maker != Checker` + `Parallel Run` `10` Ngày Làm việc)
- **Nhóm tham gia:** `1` đội nội bộ thực tế (`5–8` nhân sự tại Chi nhánh HCM gồm: `1` `Team Lead / Queue Manager`, `1` `Backup Reviewer`, `4–6` nhân sự thực thi `Assignee/Creator` + `1` `Branch Manager` kiểm thử `W-O04`).
- **Quy tắc Chạy Song song Đối soát (`Parallel Run` — `10` ngày làm việc liên tiếp):**
  - Trong **5 ngày đầu**, bảng Excel/Sheet theo dõi việc tuần cũ vẫn mở để **chốt hoàn tất các việc tồn trước `T_cutover`** và ghi đối chiếu tổng số việc phát sinh mới của đội cuối mỗi ngày; từ **ngày thứ 6 đến ngày thứ 10**, toàn bộ giao việc mới chạy `100%` trên `SL01` và cuối tuần `2` thực hiện biên bản đối soát tổng kết.
  - **Bốn Tiêu chí Đối soát Khớp (`Parallel Run Exit Criteria`) trước khi khóa `Read-Only` bảng Excel tuần cũ của nhóm Pilot:**

| # | Tiêu chí Đối soát `Parallel Run` | Ngưỡng Yêu cầu Khớp | Người Kiểm tra & Ký nhận | Trạng thái Hiện tại |
|---:|---|---|---|---|
| 1 | **Độ phủ đầu việc mới (`Zero Shadow Zalo/Excel`)** | `100%` đầu việc nội bộ mới của đội từ `T_cutover` được tạo và cập nhật trên `M16` (không rơi rớt việc giao miệng/Zalo không có bản ghi `Tasks`). | `Team Lead` + `Ops Lead` | `Not Run` |
| 2 | **Kỷ luật Nộp & Duyệt `Maker != Checker` (`INV-11`, `INV-22`)** | `100%` đầu việc `review_required = true` có `Task_Submissions` bất biến + `Task_Reviews` bởi `reviewer_id != current_assignee_id`; `0` ca duyệt nhầm phiên bản cũ hoặc tự duyệt. | `Team Lead` + `QA` | `Not Run` |
| 3 | **An toàn `PERSONAL` Privacy & Negative Gate (`W-O04`, `RV20`)** | `0` sự cố rò rỉ tiêu đề hoặc số đếm task `PERSONAL` sang màn hình Manager/CEO; `0` lọt nút/API tính năng tắt (`Kanban`, `Upload`, `CRM Links`). | `Security Admin` + `Branch Manager` | `Not Run` |
| 4 | **Độ ổn định Kỹ thuật & Trải nghiệm (`Master 7.7`, `NFR09`)** | `0` lỗi `5xx` chưa xử lý, `internal_outbox_lag_ms` ổn định không kẹt `DLQ`, thao tác tạo `Quick Task` hoàn tất trong `<= 3` bước, đo thực tế `p95` `My Work` ghi rõ cỡ dataset thử nghiệm (không dùng fixture 10 task để suy tải `100.000` task). | `Tech Lead / SRE` + `Ops Lead` | `Not Run` |

---

## 4. Kịch bản Quay lui Nghiệp vụ (`Business Rollback`) & Đầu mục SOP 1 Trang theo Vai trò

### 4.1. Kịch bản Quay lui Nghiệp vụ khi Sự cố Nghiêm trọng (`Business Rollback & Data Reconciliation`)

Nếu bật `SL01` chạy thật `2–3` ngày cho nhóm Pilot rồi gặp lỗi nghiêm trọng (ví dụ: lỗi mất quyền truy cập hàng loạt, lỗi kẹt trạng thái `IN_REVIEW`, hoặc nghi ngờ lệch lọc quyền `My Work`), **tắt `SL01_INTERNAL_WORK = OFF` trên `M23-F09` chỉ khóa giao diện/API mới chứ không hoàn tác dữ liệu đã ghi vào PostgreSQL (`INV-15`, `M16 §6.1#L1261`)**. Bắt buộc thực thi quy trình **4 bước quay lui không mất việc**:

1. **Bước 1 — Đóng Cờ `SL01` Ngay lập tức (`0–5` phút):**
   - `Ops Admin` chuyển `Feature_Flag_Configs (SL01_INTERNAL_WORK) = OFF` trên `/ops/platform` (chặn ghi mới ở cả UI lẫn API `403/422 CAPABILITY_DISABLED`) và thông báo nhóm Pilot tạm dừng thao tác trên `M16`. **Tuyệt đối không `DROP` hoặc xóa các bảng `M16` hay dữ liệu task vừa tạo.**
2. **Bước 2 — Xuất Danh sách Đầu việc Phát sinh để Chuyển Tiếp về Quy trình Dự phòng (`Ai thực hiện?`):**
   - **`Ops Lead`** phối hợp **`Team Lead`** trích xuất danh sách Read-Only các đầu việc **`work_type = 'INTERNAL'`** phát sinh/cập nhật trong `2–3` ngày chạy thử (`OPEN`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`) gồm: mã task, tiêu đề, người giao, người nhận, người duyệt, hạn `effective_due_at`, nội dung `Task_Submissions` mới nhất và bình luận `Task_Comments` quan trọng (ghi nhận đầy đủ vào `M23.Audit_Logs`).
   - **Rào chắn bảo mật bắt buộc (`W-O04`):** Truy vấn xuất đối soát **bắt buộc loại trừ `100%` các bản ghi `work_type = 'PERSONAL'` (`visibility = 'PRIVATE'`)**; nhân sự tự kiểm tra ghi chú cá nhân của riêng mình nếu cần, tuyệt đối không xuất task riêng tư cho quản lý/ops.
   - `Team Lead` dán danh sách đầu việc `INTERNAL` đang mở sang bảng theo dõi dự phòng (Google Sheet/Excel chuẩn đã đánh dấu rõ *"Bản dự phòng sự cố SL01 — Ngày DD/MM"*) để đội tiếp tục làm việc không gián đoạn.
3. **Bước 3 — Đóng băng & Xả An toàn Outbox (`M23-F12` & `M24-F05`):**
   - **`SRE Lead`** tạm dừng consumer xử lý sự kiện `M16.*` trên `M23-F12` (`Lane 2`), kiểm kê toàn bộ bản ghi `M23.Internal_Outbox_Events` (`aggregate_type = 'TASK'`) và `M24.Internal_Notifications` còn `PENDING/QUEUED` có mốc trước thời điểm đóng cờ `T_rollback`, và chuyển sang **`CANCELLED_BY_DR_GATE` / `EXPIRED_DR_SKIPPED`**.
   - Việc xả sạch có kiểm soát này bảo đảm khi sửa xong lỗi và bật lại `SL01_INTERNAL_WORK = ON`, **nhân viên không bị dội bão hàng chục thông báo cũ đã lỗi thời** và không kích hoạt lại thông báo cho đầu việc đã chốt tay trên bảng dự phòng.
4. **Bước 4 — Đối soát Ngược (`Reconcile`) Trước Khi Bật Lại:**
   - Sau khi đội kỹ thuật vá lỗi gốc và chạy lại bộ test hồi quy `Testcontainers`, `Team Lead` + `Ops Lead` đối soát các đầu việc đã hoàn tất tay trên bảng dự phòng trong thời gian tạm dừng để cập nhật trạng thái đồng bộ trên `M16` (có ghi chú lý do rõ ràng), rồi mới bật lại `SL01_INTERNAL_WORK = ON`.

### 4.2. Đầu mục Tài liệu Hướng dẫn Thao tác Ngắn (`SOP 1 Trang theo Vai trò` — Chuẩn bị Trước Ngày Bật `SL01`)

| Mã SOP | Vai trò Sử dụng | Đầu mục Nội dung Bắt buộc trên Đúng `1` Trang A4 | Chủ Biên soạn |
|---|---|---|---|
| `SOP-SL01-01` | `Nhân viên Thực thi (Assignee)` | (1) Cách đọc `My Work` (`4` tab & `4` nhóm hạn *Overdue / Today / Upcoming / No Due*); (2) Tạo việc cá nhân `PERSONAL` (`PRIVATE`) và `Quick Task` (`Simple Mode`, `<= 3` bước); (3) Nhận việc (`Accept` / `ClaimFromQueue` / `Decline` có lý do), trao đổi `Task_Comments` (text-only), `SaveResultDraft` $\rightarrow$ `SubmitTaskResult` và rút bài kịp thời bằng `WithdrawSubmission`; (4) Cách xử lý thông báo `409 Conflict` mà không mất bản nháp đang gõ. | `Ops Lead` + `Product Owner` |
| `SOP-SL01-02` | `Người giao việc (Creator / Requester)` | (1) Phân biệt khi nào dùng `Simple Mode` (`review_required = false`) vs Giao việc Chính thức có duyệt (`review_required = true` bắt buộc `due_at`, `completion_criteria`, `reviewer_id`); (2) Chọn giao thẳng 1 người (`assignee_user_id`) hay đẩy vào `Work_Queues` (không gán cả hai); (3) Theo dõi tiến độ qua tab *Tôi giao* mà không cần nhắn giục rải rác qua Zalo. | `Ops Lead` + `Team Lead` |
| `SOP-SL01-03` | `Người duyệt (Reviewer / Backup Reviewer)` | (1) Mở hàng đợi *Chờ tôi duyệt*, so sánh bản nộp `v1` vs `v2` (`content_sha256` bất biến); (2) Quy tắc `Approve` đúng `submission_id` (`INV-11`) & `Reject` bắt buộc nêu rõ lý do sửa; (3) Kỷ luật `Maker != Checker` (`INV-22`, không tự duyệt ở chế độ `TEAM`) và tách biệt `Task Done != Nghiệm thu khách / Thanh toán` (`INV-05`). | `Team Lead` + `Delivery Lead` |
| `SOP-SL01-04` | `Quản lý Nhóm / Hàng đợi (Team Lead / Queue Manager)` | (1) Trách nhiệm chủ quản `Work_Queues` (`queue_manager_user_id NOT NULL`): xử lý việc bị `Decline` quay về hàng đợi & theo dõi `queue_age` / `review_age`; (2) Cách dùng nút **`REASSIGN_REVIEWER`** có lý do bắt buộc khi Reviewer vắng mặt đột xuất (cấm chọn trùng Assignee); (3) Ranh giới bảo vệ việc `PERSONAL` (`W-O04`, không tìm cách xem việc riêng tư nhân viên); (4) Checklist phối hợp `Ops Lead` khi xảy ra `Business Rollback`. | `Ops Lead` + `Team Lead` |
