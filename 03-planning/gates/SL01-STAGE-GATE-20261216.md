# Biên bản Thẩm định `Stage-Gate` — Lát cắt `SL01` (`Internal Work Pilot`)

> **Chế độ Thực thi:** [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md) — `stage-gate` (theo [stage-gate.md](../../.agents/skills/crm-pm-governance/references/stage-gate.md)).  
> **Trạng thái Phê duyệt (`HOLD_IN_DOCS_ONLY` — `2026-12-16`):** Ngày `2026-12-16`, Chủ dự án (`Project Owner`) đã xác nhận **`HOLD_IN_DOCS_ONLY`** đối với `SL01` (`DEC-20261216-STAGE-GATE-SL01-HOLD`, đồng hành cùng `DEC-20261216-STAGE-GATE-SL00` mở riêng `SL00 Core Kernel`) và xác nhận khóa cứng bản `SL01` text-only (`GAP-14`). `SL01` / `M16` tiếp tục khóa tuyệt đối ở `Documentation-Only` (chưa nằm trong `application_write_scope`) cho tới khi hoàn tất **`Exit Gate Done SL00`**.  
> **Căn cứ Đối chiếu Khóa:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) **`v2.0`** (`4.994` dòng, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), mốc Git **`v2.0-step22-slices-signed-off`** (commit `e787fbe`), [SL01-INTERNAL-WORK.md](../../02-specs/slices/SL01-INTERNAL-WORK.md) (`Reviewed`), [SL00-SHARED-KERNEL-FOUNDATION.md](../../02-specs/slices/SL00-SHARED-KERNEL-FOUNDATION.md) (`Reviewed`, `§7.2`), [M16-WORK-PROJECTS-TASK-CORE.md](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md) (`Reviewed`), [C16](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) (`§5.3`), [SL01-ROLLOUT-UAT.md](../rollout/SL01-ROLLOUT-UAT.md), [SL00-STAGE-GATE-20261216.md](SL00-STAGE-GATE-20261216.md), [GAPS.md](../GAPS.md) và [RAID.md](../RAID.md).

---

## 1. Thông tin Lát cắt & Phạm vi Xin Mở khóa (`SL01 Internal Work Pilot — Text-Only Subset`)

| Hạng mục | Chi tiết Phạm vi Đề nghị (Tuần tự Sau `Done SL00`) |
|---|---|
| **Mã & Tên Lát cắt** | **`SL01`** — Giao việc nội bộ, nhận việc và duyệt kết quả (`Internal Work Pilot`) |
| **Phụ thuộc Tiên quyết Bắt buộc** | **`SL00 Core Kernel`** phải hoàn tất **`Exit Gate Done SL00`** ([SL00 §7.2](../../02-specs/slices/SL00-SHARED-KERNEL-FOUNDATION.md#L402-L405): `SL00-T01..12` `5/5` cổng CI `Testcontainers`, `SL00-UAT01..03`, `Backup_Drill_Logs` ký nhận) |
| **Module & Contract `In-Scope`** | Module chủ quản: [M16](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md) (`Reviewed`) & [C16](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md) (`Reviewed`), tiêu thụ nền tảng `SL00`: [C14](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C20](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C23](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`M23-F12` `Lane 2`), [C24](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`M24-F05/F06`) |
| **Đúng `8` Bảng Vật lý `M16` Được phép Tạo** | (1) `Work_Queues` (`Nhóm A`, **`queue_manager_user_id NOT NULL`**); (2) `Tasks` (`Nhóm A`, có `lifecycle`, `visibility`, `current_assignee_id`, `reviewer_id`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`); (3) `Task_Assignments` (`Nhóm A`, tối đa `1` active assignment/task); (4) `Task_Participants` (`Nhóm A`); (5) `Task_Submissions` (`Nhóm A Content-Immutable`, `INV-27` `Lane 3 SELECT ... FOR UPDATE` giữ `content_sha256` gốc + `redacted_content_sha256`); (6) `Task_Reviews` (**`Nhóm C` Append-Only**); (7) `Task_Comments` (`Nhóm A`, **text-only sanitized XSS**, không `@mention` auto-share, không upload file); (8) `Task_Events` (**`Nhóm C` Append-Only**) |
| **API Commands & Giao diện `In-Scope`** | `12` command + `2` GET query `C16` (`12` nhóm dòng tại [SL01 §5.2](../../02-specs/slices/SL01-INTERNAL-WORK.md#L127-L140)): `CreateTaskByBusinessKey`, `PublishTask` (`Simple Mode / Quick Task` vs Chính thức), `ClaimFromQueue`, `AcceptTaskOffer`, `DeclineTaskOffer`, `StartTask`, `AddTaskComment` (text-only), `SaveResultDraft`, `SubmitTaskResult`, `WithdrawSubmission`, `REASSIGN_REVIEWER`, `ReviewTaskSubmission`, cùng `GET /v1/work/my` & `GET /v1/work/team/{id}` (Keyset cursor). Giao diện trên `/app/today` (`My Work`) & `/app/work` (`List` view + `Quick Task` + `Review Queue` diff v1/v2) dưới cờ **`SL01_INTERNAL_WORK = ON`** |
| **Phạm vi Giữ `Feature Flag OFF / Deferred` (`OUT_OF_SCOPE`)** | (1) **Hoãn tường minh `Task_Board_Stages` & Kanban drag/drop sang `SL06`** (`TASK_BOARD_STAGES_DRAG_DROP = OFF`); (2) Khóa `Projects / Deliverables / Acceptances / Client Portal` (`SL04`), `Task_Links` CRM (`SL04`), `@mention` auto-share (`SL06`), **upload tệp (`Task_Assets` / `Assets` / `Asset_Versions` — trả `422 CAPABILITY_DISABLED`)**, `Task_Dependencies` & `Recurrence_Rules` (`SL06`), `M19` External Adapter (`SL02+`), `PMS Sync` (`FLAG_M16_PMS_SYNC = OFF`, `W-O05`), `M18` chỉ read-only projection và toàn bộ cờ `M16 P1/P2` |

---

## 2. Kết quả Kiểm tra `4` Chốt Thẩm định (`4-Pillar Slice Readiness`)

### 2.1. Bảng Tổng hợp Kết quả `4` Chốt (`SL01 Internal Work Pilot`)

| Chốt Thẩm định | Trạng thái Đánh giá | Tóm tắt Căn cứ Kiểm chứng |
|---|---|---|
| **Chốt 1 — Khóa Đặc tả & Hợp đồng Liên Module** | **`Đạt điều kiện`** | `SL01-INTERNAL-WORK.md`, `M16`, `C16` cùng `M14/C14`, `M20/C20`, `M23/C23`, `M24/C24` đều đạt **`Reviewed`** (`CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT` đã áp dụng & archive với `[PENDING-BACKSYNC] = 0`, Re-Audit Vòng `2` `GO: 0C/0H/0M/0L`); `0` miễn trừ toàn kho; vượt `5/5` lệnh kiểm chứng tài liệu `05-tools/` + `46/46` unit tests checker tài liệu `05-tools/` (`application_tests = Not Run`). |
| **Chốt 2 — Sạch Điểm Chặn Thiết kế & Triển khai (`Zero Blocking GAPs`)** | **`Chưa đạt — Đang chặn bởi phụ thuộc tuần tự `Done SL00` (`GAP-01`), kèm `Sub-Gate PR #1 SL01` cho Physical DDL `8` bảng `M16` (`GAP-04`) & OpenAPI `C16` (`GAP-13`)`** | **`0` Design Blocker.** Kết quả soát `100%` `W-O01..07` và `GAP-M16-01..07` (xem `§2.2`): **`0` mã nào trong `W-O01..07` & `GAP-M16-01..07` chặn triển khai code `SL01` text-only** (`GAP-M16-07` đã đóng dứt điểm; `W-O05` PMS & `GAP-M16-06` Project CR nằm ngoài `SL01`; toàn bộ các mục còn lại đều `Chặn triển khai = Không` và có cơ chế `Fail-Closed` / `Safe Default`; `GAP-06` & `GAP-16` viện dẫn tại `SL01 §10.1` đã được đối chiếu tách bạch). Tuy nhiên, trên đường găng `SL01` ([GAPS.md §0](../GAPS.md#L12) & [SL01 §10.1](../../02-specs/slices/SL01-INTERNAL-WORK.md#L229-L233)), **`SL01` đang bị chặn tiên quyết bởi `Exit Gate Done SL00` (`GAP-01`)**, và ngay khi mở khóa `SL01` bắt buộc đi qua **`Sub-Gate PR #1 của SL01`** duyệt Physical DDL `8` bảng `M16` (`GAP-04`) + OpenAPI/Zod schema `C16` (`GAP-13`) trước khi chạy migration và merge code nghiệp vụ `M16`. |
| **Chốt 3 — Sẵn sàng Dữ liệu Đầu kỳ, UAT & Quay lui Vận hành** | **`Đạt điều kiện`** | Đã ban hành đầy đủ [SL01-ROLLOUT-UAT.md](../rollout/SL01-ROLLOUT-UAT.md) gồm đủ `4` hạng mục theo `cutover-and-uat.md`: `4` kịch bản *Day-in-the-Life Business UAT* (`SL01-DITL-01..04` phủ kín `W-T01..40` + `SL01-T01..13` + `SL01-UAT01..02`), chiến lược `Clean Cutoff` không tạo `Contact/Project` giả, lộ trình Pilot Cohort (`SOLO_PILOT` $\rightarrow$ `1` team `5–8` nhân sự `TEAM` + `10` ngày `Parallel Run`), và kế hoạch Business Rollback + `4` đầu mục SOP `1` trang. Mọi kiểm thử ứng dụng giữ trạng thái **`Not Run`**. |
| **Chốt 4 — Khóa Ngân sách Tải & Rủi ro Đối tác Ngoài** | **`Đạt điều kiện`** | `SL01` có **`0` phụ thuộc đối tác ngoài live** (`DEP-01` & `DEP-02` không chặn `SL01`). `RSK-02` (*quay lại Excel/Zalo*) đã được giảm thiểu trong đặc tả bằng `Simple Mode / Quick Task` (`GM-06`); `RSK-04` (*dữ liệu cũ bẩn*) được chặn bằng `Clean Cutoff`; quy mô tải `SOLO_PILOT` $\rightarrow$ `1` team `5–8` nhân sự (`ASM-SZ-01/05`) hoàn toàn gọn nhẹ trên `1` cụm PostgreSQL `16`. |

### 2.2. Bảng Soát Từng Mã `W-O01..07`, `GAP-M16-01..07` & Các GAP Đường găng `SL01` (Chốt 2)

| Nhóm / Mã GAP (`GAPS.md`) | Chặn Thiết kế? | Chặn Triển khai? | Chặn Kích hoạt? | Tác động Thực tế lên Triển khai Code `SL01` (Text-Only) | Cơ chế `Fail-Closed` / Điều kiện Đóng |
|---|---|---|---|---|---|
| **`W-O01`** *(queue manager, offer timeout, escalation)* | `Không` | **`Không`** | `Có` | **Không chặn code `SL01`** (chỉ chặn kích hoạt Pilot live) | `Fail-Closed`: khóa tạo `Work_Queues` thiếu `queue_manager_user_id NOT NULL`; giữ `offer_timeout_minutes = NULL` (không tự hết hạn offer khi chưa có policy `ACTIVE`). |
| **`W-O02`** *(`review_required_by_type`, `allow_self_review`, backup reviewer)* | `Không` | **`Không`** | `Có` | **Không chặn code `SL01`** (chỉ chặn kích hoạt Pilot live) | `Fail-Closed`: chặn phát hành `REVIEW_REQUIRED` thiếu reviewer; chỉ mở `Simple Mode` khi policy bật; ở `TEAM` khóa cứng `allow_self_review = false`. |
| **`W-O03`** *(`System_Calendars`, `Quiet Hours`, reminder ngoài giờ)* | `Không` | **`Không`** | `Có` | **Không chặn code `SL01`** (chỉ chặn kích hoạt SLA ca/nhắc ngoài giờ) | `Fail-Closed`: lưu UTC, hiển thị `Asia/Ho_Chi_Minh`; khóa tính SLA theo ngày công & reminder ngoài giờ khi `System_Calendars != ACTIVE`. |
| **`W-O04`** *(`PERSONAL` visibility, retention, publish Portal)* | `Không` | **`Không`** | `Có` | **Không chặn code `SL01`** (đã khóa hành vi private mặc định) | `Fail-Closed`: giữ `PERSONAL` `PRIVATE` mặc định (`INV-02`), `Entity-Mapped CompileScopeFilter` chặn Manager xem lén cả tiêu đề lẫn tổng đếm; Portal tắt ở `SL01`. |
| **`W-O05`** *(CRM vs PMS — `GAP-09`)* | `Không` | **`Có`** *(PMS sync)* | `Có` | **Ngoài phạm vi `SL01`** (`PMS` hoãn `SL07+`) | `Fail-Closed`: khóa `CRM` là nguồn ghi duy nhất (`authoritative_source`), `FLAG_M16_PMS_SYNC = OFF`. |
| **`W-O06`** *(capacity / estimate / timesheet)* | `Không` | **`Không`** | `Có` | **Ngoài phạm vi `SL01`** (`P1` hoãn `SL07+`) | `Fail-Closed`: `M16_RESOURCE_CAPACITY_P1 / TIMESHEET_P1 = OFF`; mặc định `WIP_BY_TYPE_ONLY`, thiếu estimate hiện `UNKNOWN`. |
| **`W-O07`** *(ngân sách / lịch release P0 — `GAP-12`)* | `Không` | **`Không`** | `Có` | **Không chặn code `SL01`** (chỉ chặn cam kết deadline 90 ngày) | `Fail-Closed`: không cam kết mốc 90 ngày; triển khai cuốn chiếu từng lát cắt theo phê duyệt ngân sách của Chủ dự án. |
| **`GAP-M16-01`** *(revision quota SOW `O02`)* | `Không` | **`Không`** | `Có` | **Ngoài phạm vi `SL01`** (`Deliverables` mở ở `SL04`) | `Fail-Closed`: `max_revisions = 0` khi SOW chưa khai báo; bảng `Deliverables` tắt ở `SL01`. |
| **`GAP-M16-02`** *(recurrence catch-up `W-F09`)* | `Không` | **`Không`** | `Có` | **Ngoài phạm vi `SL01`** (`Recurrence_Rules` mở ở `SL06`) | `Safe Default`: `LATEST_ONLY_DEFAULT`, chặn `BOUNDED_ALL`; tắt hoàn toàn ở `SL01`. |
| **`GAP-M16-03`** *(trần cây 3 cấp & participant)* | `Không` | **`Không`** | `Có` | **Không chặn code `SL01`** (đã có chuẩn P0 `Master 3.14.4`) | `Safe Default [MASTER]`: khóa cứng trần `3 / 50 / 50 / 100` (`BR-W06`). |
| **`GAP-M16-04`** *(silent auto-accept SOW)* | `Không` | **`Không`** | `Có` | **Ngoài phạm vi `SL01`** (`Acceptances` mở ở `SL04`) | `Fail-Closed`: `auto_accept_on_silence = false`; bảng `Acceptances` tắt ở `SL01`. |
| **`GAP-M16-05`** *(idempotency retention TTL)* | `Không` | **`Không`** | `Có` *(job dọn)* | **Không chặn code `SL01`** (chỉ chặn bật job dọn tự động) | `Safe Default [PROPOSED] >= 72 giờ`; không bật job xóa khóa idempotency khi chưa duyệt `M23.Policy_Versions = ACTIVE`. |
| **`GAP-M16-06`** *(ngưỡng duyệt `Project_Change_Requests`)* | `Không` | **`Có`** *(auto-approve CR)* | `Có` | **Ngoài phạm vi `SL01`** (`Projects / CR` mở ở `SL04`) | `Fail-Closed`: `Project_Change_Requests` tắt ở `SL01`; khi mở ở `SL04` bắt buộc qua `M23-F04`. |
| **`GAP-M16-07`** *(`INV-27` xóa PII đồng thời `Task_Submissions`)* | `Không` | **`Không`** | `Không` | **Đã đóng dứt điểm** (`2026-11-18` & đồng bộ `2026-12-06`) | Đã khóa `Lane 3 SELECT ... FOR UPDATE` + `pending_erasure_ledger_ids[]` trên `M16/C16/SL01` (`CR-20261206-STEP20B`). |
| **`GAP-01` & Phụ thuộc `Done SL00`** | `Không` | **`Có`** | `Có` | **CHẶN TRỰC TIẾP `SL01`** | `SL01` không thể code/test độc lập trước khi `SL00 Core Kernel` đạt **`Exit Gate Done SL00`** (`SL00 §7.2`). |
| **`GAP-04`** *(Physical DDL `8` bảng `M16`)* | `Không` | **`Có`** | `Có` | **Sub-Gate PR #1 của `SL01`** (Ngay sau `Done SL00` + mở scope `SL01`) | Duyệt PR `000[7-9]_sl01_m16_*.sql` (`Work_Queues.queue_manager_user_id NOT NULL`, composite FK, partial unique `Task_Assignments`, index `My Work`, `FORCE RLS`, `0` lỗi SQL Policy Linter) trước khi chạy migration & merge code `M16`. |
| **`GAP-13`** *(OpenAPI / Zod Schema `C16` mở rộng)* | `Không` | **`Có`** | `Có` | **Sub-Gate PR #1 của `SL01`** (Ngay sau `Done SL00` + mở scope `SL01`) | Duyệt PR `packages/contracts/src/c16/**` chốt đủ `12` command + `2` GET query `C16` (`PublishTask`, `StartTask`, `SaveResultDraft`, `WithdrawSubmission`, `REASSIGN_REVIEWER`, `AddTaskComment`...) trước khi merge API/UI `SL01` (cấm `PATCH status`). |
| **`GAP-06`** *(visibility / retention / `CLIENT` PII — viện dẫn tại `SL01 §10.1#L232`)* | `Không` | **`Có`** *(PII/Client `SL04/08`)* | `Có` | **Ngoài phạm vi `SL01`** (`SL01` chỉ nội bộ `AGENCY` text-only) | `Fail-Closed`: khóa `CLIENT` ở `AGGREGATE_ONLY`, giữ `PERSONAL` `PRIVATE` mặc định (`W-O04`) và giữ `Retention_Policies = DRAFT`. |
| **`GAP-16`** *(lịch `System_Calendars` & `Quiet Hours` — gắn `W-O03`)* | `Không` | **`Có`** *(lịch/danh mục)* | `Có` | **Kế thừa `DRAFT Fail-Closed` từ `SL00`** | `Fail-Closed`: lưu UTC, hiển thị `Asia/Ho_Chi_Minh`; không tự tính SLA ca hay bắn nhắc ngoài giờ cho tới khi `System_Calendars = ACTIVE`. |
| **`GAP-14`** *(asset / upload `W-F06`)* | `Không` | **`Có`** *(asset/upload)* | `Có` | **Không chặn `SL01` text-only** (chặn tuyên bố `W-F06` đầy đủ) | `Fail-Closed`: khóa `100%` upload/file attachment ở `SL01` (`422 CAPABILITY_DISABLED`); chỉ mở sau khi `Assets/Asset_Versions` + `SEC03` sẵn sàng ở `SL02/SL04`. |
| **`GAP-10`** *(repo / test suite / run logs)* | `Không` | **`Có`** *(Merge/Release)* | `Có` | **Exit Gate `Done SL01`** (Hậu triển khai) | Đóng bằng bằng chứng chạy thật `W-T01..40` áp dụng + `SL01-T01..13` + `SL01-UAT01..02` trên `Testcontainers PG 16`. |
| **`GAP-05` & `GAP-07`** *(chỉ định team/reviewer & timer policy)* | `Không` | `Không` | `Có` | **Activation Blocker (Trước Pilot Cohort 2)** | Dùng fixture trong CI; trước khi bật Pilot nhân sự thật phải chốt danh sách Team/Reviewer/Queue Manager (`GAP-05`) và tắt timer tự động khi thiếu policy (`GAP-07`). |

---

## 3. Phân tích Rủi ro Mở khóa Sớm (`Rework Risk`)

- **Đánh giá Tổng thể `Rework Risk` của `SL01`:** **`Rất thấp về mặt Schema (Zero Schema Drift) — Trung bình về mặt Tích hợp nếu mở song song trước `Done SL00`** (do đó PM khuyến nghị khóa tuần tự sau `Done SL00`).
- **Kiểm chứng Phòng vệ Chống Rework xuyên `SL01 -> SL04 -> SL06 -> SL07`:**
  1. **Toàn bộ `32` bảng `M16` và `11/11` Slice đã khóa (`e787fbe`):** Các phần mở rộng sau `SL01` (`SL01: 8` bảng + `SL04: +12` bảng Project/Deliverable/Acceptance + `SL06: +8` bảng gồm `Task_Board_Stages`, `Task_Dependencies`, `Recurrence_Rules` + `SL07A: +3` bảng `P1` + `P2 OFF: +1` bảng `Goal_OKR_Links` [`M16_GOALS_OKR_P2`] `= 32` bảng `M16`) đã chốt đầy đủ cấu trúc liên kết và hợp đồng `C16`.
  2. **Tương thích Tiến (`Expand -> Migrate -> Contract`) trên `8` Bảng `SL01`:**
     - `Tasks` khai báo sẵn cột `active_legal_hold_ids uuid[] DEFAULT '{}'`, `pending_erasure_ledger_ids uuid[] DEFAULT '{}'`, `row_version`, `lifecycle`, `visibility`, `current_assignee_id`, `current_queue_id`, `reviewer_id`, cùng các cột nullable (`project_id`, `milestone_id`, `deliverable_id`, `revision_batch_id`, `parent_task_id` — hoặc thêm không khóa bảng bằng `ADD COLUMN NULL` tại `SL04/SL06`) nên tuyệt đối không phải viết lại bảng khi mở `SL04` và `SL06`.
     - `Task_Reviews` và `Task_Events` được dựng chuẩn `Nhóm C Append-Only` (`REVOKE UPDATE, DELETE`) ngay từ ngày đầu, bảo toàn `100%` dữ liệu kiểm toán khi nâng cấp.
     - `Task_Comments` bản `SL01` text-only đã giữ cấu trúc chuẩn `Nhóm A` + `body_sanitized text NOT NULL`; việc mở `@mention` và đính kèm tệp (`Task_Assets`) ở `SL04/SL06` chỉ là mở rộng additive (`Expand`) không đổi PK/FK.
     - Hoãn `Task_Board_Stages` sang `SL06` giúp `SL01` loại bỏ hoàn toàn rủi ro rework drag/drop `stage_schema_version` trong giai đoạn Pilot.
  3. **Nguy cơ Thực tế Duy nhất nếu Mở `SL01` Quá Sớm:** Nếu cho viết code `SL01` song song trong khi `SL00` chưa đóng khung `ScopedDbTransactionRunner`, `CompileScopeFilter`, `M23-F12` Internal Outbox và `M24-F05` Notification Dispatcher, đội ngũ `1–3` kỹ sư sẽ phải sửa đi sửa lại lớp tích hợp của `M16` theo thay đổi nội bộ của `SL00`. Khóa tuần tự sau `Done SL00` triệt tiêu `100%` rủi ro lãng phí này.

---

## 4. Kết luận Khuyến nghị của PM & Hộp Chữ ký Phê duyệt Chủ dự án

### 4.1. Khuyến nghị Chính thức của PM / PMO

> **KHUYẾN NGHỊ PM:** **`HOLD_IN_DOCS_ONLY`** *(Tạm giữ Tuần tự — **Sequential Rolling-Wave Hold** cho tới khi hoàn tất **`Exit Gate Done SL00`**, sau đó mở khóa `SL01` gắn **`Sub-Gate PR #1 SL01`** cho `GAP-04/GAP-13` để tránh deadlock ghi repo)*
>
> **Danh sách Đúng `3` Hành động Ngắn nhất để Chuyển `SL01` sang `GO_FOR_SCOPED_IMPLEMENTATION` (Không Deadlock):**
> 1. **Hoàn tất `Exit Gate Done SL00` (`GAP-01` nền tảng):** Chạy đạt `100%` `5/5` cổng CI `Testcontainers PG 16` (`SL00-T01..12`), biên bản `SL00-UAT01..03` và `M23.Backup_Drill_Logs` của [SL00-STAGE-GATE-20261216.md](SL00-STAGE-GATE-20261216.md).
> 2. **Mở rộng `application_write_scope` sang `SL01` kèm `Sub-Gate PR #1 của SL01` (`GAP-04` + `GAP-13`):** Ngay sau `Done SL00` và chữ ký `DEC-YYYYMMDD-STAGE-GATE-SL01`, PR đầu tiên của nhánh `SL01` chỉ soạn và trình DB/Tech Lead duyệt đủ Physical DDL `8` bảng `M16` (`000[7-9]_sl01_m16_*.sql`, `0` lỗi SQL Policy Linter) cùng hợp đồng Zod/OpenAPI cho đủ **`12` command + `2` GET query `C16`** (`packages/contracts/src/c16/**`, xác nhận giữ `GAP-14` upload file = `OFF / 422 CAPABILITY_DISABLED`) **trước khi** chạy migration và merge mã nguồn `apps/api/src/modules/m16/**` & `apps/web/**`.
> 3. **Chốt Song song Cấu hình Pilot Nhân sự (`W-O01`, `W-O02`, `GAP-05` — Chặn Kích hoạt Cohort 2, nên chốt trong lúc đang code `SL00`):** Chỉ định danh sách `Work_Queues` + `queue_manager_user_id` thật (`W-O01`), xác nhận ma trận `review_required_by_type` bật `Simple Mode` & cấm `allow_self_review` ở `TEAM` (`W-O02`), và danh sách `5–8` nhân sự đội Pilot (`GAP-05`) để bật ngay Cohort 1 -> Cohort 2 sau khi xong code `SL01`.

### 4.2. Hộp Chữ ký Phê duyệt của Chủ dự án (`Project Owner Sign-Off`)

| Hạng mục Phê duyệt | Lựa chọn / Xác nhận của Chủ dự án |
|---|---|
| **Quyết định Stage-Gate `SL01`** | `[x]` **PHÊ DUYỆT `HOLD_IN_DOCS_ONLY` (Tuần tự sau `Done SL00`)** *(Khuyến nghị PM — mở phiên ký mở `SL01` gắn `Sub-Gate PR #1 GAP-04/13` ngay sau khi đạt `Done SL00`)*<br>`[ ]` **PHÊ DUYỆT `PRE-AUTHORIZED CONDITIONAL GO` (Mở khóa Tuần tự Có Điều kiện):** Cho phép tự động mở rộng `application_write_scope` sang `SL01` ngay sau khi CI & biên bản chứng minh đạt **`Exit Gate Done SL00`**, với điều kiện bắt buộc `Sub-Gate PR #1 của SL01` (`000[7-9]_sl01_m16_*.sql` + `packages/contracts/src/c16/**`) phải được DB/Tech Lead ký duyệt trước khi chạy migration và merge code `apps/api/src/modules/m16/**` / `apps/web/**`<br>`[ ]` **GIỮ `HOLD` TUYỆT ĐỐI** *(Yêu cầu chốt xong toàn bộ `W-O01/02/03` trước khi mở code `SL01`)* |
| **Xác nhận Phạm vi Text-Only (`GAP-14`)** | `[x]` Đồng ý khóa cứng `SL01` ở bản **text-only** (`8` bảng `M16`, hoãn `Task_Board_Stages` sang `SL06`, trả `422 CAPABILITY_DISABLED` cho upload tệp) |
| **Mã Quyết định (`decision_ref`)** | `DEC-20261216-STAGE-GATE-SL01-HOLD` *(đồng hành cùng `DEC-20261216-STAGE-GATE-SL00`)* |
| **Người Phê duyệt & Ngày ký** | Chủ dự án (`Project Owner`): **Chủ dự án (Project Owner)** • Ngày: `2026-12-16` |
| **Ghi chú / Điều kiện Bổ sung** | Giữ nguyên `SL01` / `M16` ở chế độ `HOLD_IN_DOCS_ONLY` (tuần tự sau `Exit Gate Done SL00`); chưa mở bất kỳ mã nguồn hay DDL nào cho `M16` / `SL01` trong Chặng 1 triển khai `SL00`. |

### 4.3. Hướng dẫn Mở rộng `application_write_scope` Cho `SL01` (**CHỈ THỰC HIỆN SAU `Done SL00` + CHỦ DỰ ÁN KÝ**)

> **Cảnh báo:** Trong phiên hiện tại, KHÔNG thực hiện bất kỳ bước nào dưới đây. Chỉ sau khi `SL00` đã đạt **`Exit Gate Done SL00`** và Chủ dự án ký kích hoạt `DEC-YYYYMMDD-STAGE-GATE-SL01`, thực hiện đúng `4` bước sau:

1. **Cập nhật [03-planning/agent/active-task.json](../agent/active-task.json) (`application_write_scope`, `stage_gate_decision_ref`, `migration_scope`):**
   - Nối thêm đúng phạm vi `SL01` vào mảng `application_write_scope` đã mở từ `SL00` *(vẫn khóa cứng mọi module `M01–M13, M15, M17–M18, M21–M22` và giữ `Sub-Gate PR #1` duyệt `c16/**` + `000[7-9]_sl01_m16_*.sql` trước khi merge `m16/**` và `web`)*:
     ```json
     "crm-monorepo/packages/contracts/src/c16/**",
     "crm-monorepo/packages/db-migrations/migrations/000[7-9]_sl01_m16_*.sql",
     "crm-monorepo/apps/api/src/modules/m16/**",
     "crm-monorepo/apps/api/test/sl01/**",
     "crm-monorepo/apps/web/src/modules/work/**",
     "crm-monorepo/apps/web/src/shells/app/**",
     "crm-monorepo/apps/web/tests/sl01/**"
     ```
     *(Lưu ý: ở phạm vi `SL01`, `crm-monorepo/apps/web/src/shells/app/**` **chỉ được mount `/app/today` [nhánh `My Work`] và `/app/work` [`List` + `Quick Task` + `Review Queue`]**, giữ toàn bộ các mục menu `SL02–SL11` ẩn khỏi DOM theo `RV20`.)*
   - Cập nhật `"stage_gate_decision_ref"` ghi nhận cả `DEC-YYYYMMDD-STAGE-GATE-SL00` và `DEC-YYYYMMDD-STAGE-GATE-SL01`.
   - Cập nhật `"migration_scope"` thành `"Scoped SL00 Core Kernel (60 DDL tables 0001..0006) + SL01 M16 Text-Only (8 DDL tables 0007..0009; Sub-Gate PR #1 required per GAP-04/13)"`.
2. **Cập nhật Ngoại lệ Cuốn chiếu trên [AGENTS.md](../../AGENTS.md) (`§1.1`):** Nâng phạm vi ngoại lệ cuốn chiếu từ `Rolling-Wave Coding (SL00 Only)` sang **`Rolling-Wave Coding (SL00 + SL01 Only)`** (vẫn khóa cấm tạo code `SL02–SL11` và cấm sửa `00-master/` / `02-specs/` ngoài `CR-*`).
3. **Chạy `Sub-Gate PR #1` (`GAP-04` + `GAP-13`) & Cập nhật [03-planning/GAPS.md](../GAPS.md):** Ghi nhận `GAP-01` mở rộng sang `SL00 + SL01`; chỉ sau khi DB/Tech Lead ký duyệt PR `000[7-9]_sl01_m16_*.sql` + `packages/contracts/src/c16/**` mới đánh dấu đóng phần `SL01` của `GAP-04` & `GAP-13` (gắn mã PR), giữ `GAP-14` mở cho upload tệp `SL02/SL04` và giữ `GAP-10` chờ log chạy thật `W-T01..40` áp dụng + `SL01-T01..13` + `SL01-UAT01..02`.
4. **Bật cờ kiểm chứng trên Staging:** Chỉ bật duy nhất **`SL01_INTERNAL_WORK = ON`** (giữ `TASK_BOARD_STAGES_DRAG_DROP = OFF`, `PROJECT/DELIVERABLE/ACCEPTANCE = OFF`, `CRM Links = OFF`, `M19 = OFF`) và chứng minh bằng negative-test thực tế trước khi đưa Cohort 1 (`SOLO_PILOT`) vào sử dụng.
