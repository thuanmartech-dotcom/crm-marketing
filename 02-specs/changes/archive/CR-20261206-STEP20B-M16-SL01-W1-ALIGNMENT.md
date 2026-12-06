# Change Proposal: `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`

> **Quy trình OpenSpec (`propose → apply → archive`):** Thực thi `01` CR Bước `20b` duy nhất theo [WAVE-6-PLAN.md](../../../03-planning/waves/WAVE-6-PLAN.md) (`Chặng 20b-2`). Toàn bộ delta đã được áp dụng đầy đủ, vượt qua `Fresh-Context Re-Audit` độc lập (`Model: "inherit"`, Vòng 2 **`GO`: `0 CRITICAL | 0 HIGH | 0 MEDIUM | 0 LOW`**) và `100%` bộ kiểm chứng toàn kho `05-tools/`; tệp đã được lưu trữ chính thức tại `02-specs/changes/archive/CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT.md` với `[PENDING-BACKSYNC] = 0`.

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`
- **Trạng thái:** `Applied & Archived` *(`[PENDING-BACKSYNC] = 0`; Chủ dự án đã phê duyệt trọn gói nội dung nghiệp vụ tại `DEC-20261118-WAVE1-2-GRILL-ME` [`GM-05`, `GM-06`], `DEC-20261122-WAVE3-GRILL-ME` [`GM3-06`], `DEC-20261123-WAVE4-GRILL-ME` [`GM4-05`], `DEC-20261205-WAVE5-GRILL-ME` [`GM5-04`, `GM5-07`], `DEC-20261205-STEP20B1-GRILL-ME`, và ra lệnh thực thi tường minh Chặng `20b-2` ngày `2026-12-06`)*
- **Loại thay đổi baseline:** `BASELINE-CHALLENGE` *(đối với mở chế độ `Simple Mode / Quick Task` trên `M16/C16/SL01` theo `GM-06` — đã đăng ký từ trước tại `MDQ-08` trong `MASTER-DELTA-QUEUE.md`)* + `ADDITIVE-BACKSYNC & BA-V2-CONFORMANCE`
- **Baseline Master tham chiếu:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v1.9`, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` — **giữ nguyên `0` bytes sửa đổi** cho tới lệnh `master-sync` tại Chặng `20b-3`)
- **Implementation_Complexity:** `L` *(Tài liệu hóa & đồng bộ chéo trên `13` tệp spec/contract/slice đã `Reviewed` / `Reviewed (Conditional)` + gỡ miễn trừ trong `05-tools/verify_module_spec.py` & đồng bộ `05-tools/test_verify_module_spec.py`; không phát sinh mã nguồn ứng dụng — `Documentation-Only`)*
- **Master_Merge_Flag:** `NONE` *(Phần `[BASELINE-CHALLENGE]` của `GM-06` và phần xóa đa chủ thể `GM-05` đã được đăng ký sẵn tại `MDQ-08` và `MDQ-07` trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) ở trạng thái `Queued_For_Master_v2`; CR này chỉ cập nhật ghi chú `đã áp dụng & archive CR Bước 20b` trên `MDQ-08` mà không tạo bản ghi trùng lặp)*
- **Phân loại nguồn:** `[PROPOSED-EXTENSION]` + `[BACKWARD-CONTRACT-DRIFT]` + `[BASELINE-CHALLENGE (GM-06)]`
- **Dấu vết phê duyệt:**
  - `Approved_By`: `Chủ dự án`
  - `Approved_Scope`: `Wave 6 Step 20b-2: M16/C16/SL01 Simple Mode & GM-06 Upgrade + GAP-M16-07 Wording Sync + Close C16 §3.2/§3.3/C06-P04 Pending Step 20b Back-Sync + Wave 1/1.5 (M14, M16, M19, M20, M23, M24) Two-Tier User Flows (UF-Mxx-*) & 5 BA v2 Standards Conformance`
  - `Decision_Ref`: `DEC-20261118-WAVE1-2-GRILL-ME (GM-05, GM-06); DEC-20261122-WAVE3-GRILL-ME (GM3-06); DEC-20261123-WAVE4-GRILL-ME (GM4-05); DEC-20261205-WAVE5-GRILL-ME (GM5-04, GM5-07); DEC-20261205-STEP20B1-GRILL-ME; OWNER-EXEC-STEP20B2-20261206`
  - `Approved_At`: `2026-12-06` *(kế thừa phê duyệt nội dung ngày `2026-11-18`, `2026-11-22`, `2026-11-23`, `2026-12-05`)*
- **Tài liệu bị ảnh hưởng (`13` tệp spec/contract/slice + `2` tệp `05-tools/` + sổ điều hướng):**
  - **Module (`6` tệp Wave 1/1.5 nâng chuẩn đầy đủ + `2` tệp Wave 4–5 gỡ nhãn chờ):**
    - [M16-WORK-PROJECTS-TASK-CORE.md](../../modules/M16-WORK-PROJECTS-TASK-CORE.md) *(nâng cấp `GM-06` + `GAP-M16-07` + đồng bộ Wave 3 `B2C`/`M17` + bù `UF-M16-01..04` & 5 chuẩn BA v2 + `31` Subscribed Events)*
    - [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) *(bù `UF-M14-01..03` & 5 chuẩn BA v2 + dọn thẻ `[OPEN-GAP:]` cũ của `GAP-15`/`GAP-M14-03` đã đóng tại `GM-08`)*
    - [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) *(bù `UF-M19-01..03` & 5 chuẩn BA v2)*
    - [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) *(bù `UF-M20-01..03` & 5 chuẩn BA v2)*
    - [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) *(bù `UF-M23-01..03` & 5 chuẩn BA v2 + đồng bộ `ADR-010 PG-First` & `GM-08`)*
    - [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) *(bù `UF-M24-01..03` & 5 chuẩn BA v2 + đồng bộ `ADR-010 Single-Cluster PG-First` & dọn thẻ `[OPEN-GAP:]` cũ của `GAP-02`/`GAP-18`)*
    - [M06-AI-COPILOT-GOVERNED.md](../../modules/M06-AI-COPILOT-GOVERNED.md) & [M12-VOC-CSAT-CX-RECOVERY.md](../../modules/M12-VOC-CSAT-CX-RECOVERY.md) *(gỡ nhãn `Pending Step 20b Back-Sync` sau khi `C16` đã đồng bộ xong)*
  - **Contract (`4` tệp):**
    - [M16-TASK-CORE-COMMANDS.md](../../contracts/M16-TASK-CORE-COMMANDS.md) (`C16` — `Simple Mode`, `REASSIGN_REVIEWER`, cổng `AM/PM` xác nhận `DEFECT vs CHANGE` + `TriageRevisionBatch`, `GAP-M16-07` `Lane 3 SELECT ... FOR UPDATE` + `pending_erasure_ledger_ids[]`, kiểm khớp `C06-P04`, đóng toàn bộ `§3.2` [`M06`, `M15`, `M12`, `M24-F06`] & đồng bộ đủ `31/31` Subscribed Events tại `§3.3`)
    - [M06-AI-COPILOT-PROVENANCE-EVENTS.md](../../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md) (`C06`), [M12-VOC-RECOVERY-CAPA-EVENTS.md](../../contracts/M12-VOC-RECOVERY-CAPA-EVENTS.md) (`C12`), [M15-CAMPAIGN-LAUNCH-EVENTS.md](../../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md) (`C15`) *(gỡ toàn bộ `6` nhãn `Pending Step 20b Back-Sync` và ghi nhận đồng bộ hai chiều với `C16`)*
  - **Slice / Planning / Tooling:**
    - [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md) *(áp `Simple Mode / Quick Task`, `REASSIGN_REVIEWER`, `8` bảng `M16` gồm `Task_Comments` text-only & hoãn `Task_Board_Stages` sang `SL06`, sửa `Task_Reviews` về `Nhóm C`, đồng bộ tên cột `lifecycle` & `current_assignee_id`, đồng bộ `GAP-M16-07` `Lane 3 SELECT ... FOR UPDATE`, cập nhật `GAP-02` đã đóng tại `ADR-010`, bảo toàn nguyên vẹn phân loại `W-T01..40` + thêm `SL01-T12/T13` ở trạng thái `Not Run`)*
    - [05-tools/verify_module_spec.py](../../../05-tools/verify_module_spec.py) & [05-tools/test_verify_module_spec.py](../../../05-tools/test_verify_module_spec.py) *(gỡ `6` tệp Wave 1/1.5 khỏi `PRE_USER_FLOW_MODULES` và `PRE_BA_V2_MODULES` — chỉ còn `M21`, `M22` chờ Bước 21; gỡ nhánh bỏ qua tạm `Pending Step 20b Back-Sync`; bổ sung unit test hồi quy nâng lên `42/42` tests)*
    - Sổ điều hướng/quản trị: [CONTRACTS-REGISTRY.md](../../CONTRACTS-REGISTRY.md), [02-specs/README.md](../../README.md), [WAVE-6-PLAN.md](../../../03-planning/waves/WAVE-6-PLAN.md), [GAPS.md](../../../03-planning/GAPS.md), [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md), [DECOMPOSITION-PLAN.md](../../../03-planning/DECOMPOSITION-PLAN.md), [03-planning/README.md](../../../03-planning/README.md), [active-task.json](../../../03-planning/agent/active-task.json), [PROGRESS.md](../../../03-planning/agent/PROGRESS.md).

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

### 2.1. Vấn đề phát hiện (Từ `GM-05`, `GM-06`, `GM3-06`, `GM4-05`, `GM5-04/07` & Bước `Analyzed`)
1. **Ma sát nhập liệu & thiếu cơ chế gỡ kẹt trên `M16 / C16 / SL01` (`GM-06`):**
   - Trước CR, `M16 §4.4A`, `C16 §2.1` và `SL01 §4.1` yêu cầu `due_at` và `completion_criteria` khi giao việc nội bộ thông thường, gây ma sát lớn ở luồng tạo việc nhanh (`Quick Task` trên `UX-IA-DESIGN-SYSTEM.md`).
   - Chưa có lệnh `REASSIGN_REVIEWER` cho `Team Lead / Queue Manager` khi task đang kẹt ở `IN_REVIEW` do Reviewer vắng mặt đột xuất.
   - `M16-F04` & `C16 §2.5` chưa khóa tường minh cổng `AM / PM` nội bộ xác nhận phân loại `DEFECT` vs `CHANGE` trước khi trừ hạn mức `used_revisions` của SOW khi `PORTAL_CLIENT` gửi phản hồi từ chối.
   - `SL01 §4.2` trước CR ghi `7` bảng `M16` (thiếu `Task_Comments` text-only, nhãn nhầm `Task_Reviews` là `Nhóm A` thay vì `Nhóm C`), dùng tên cột cũ `lifecycle_status` & `assignee_user_id` trên `Tasks` (thay vì `lifecycle` & `current_assignee_id`), còn `M16 §4.2/§6.1` lại đặt `Task_Board_Stages` vào `SL01` thay vì hoãn sang `SL06`; `SL01 §10.1` vẫn nhắc `GAP-02` như GAP mở dù `ADR-010` đã đóng.
2. **Câu chữ `GAP-M16-07` (`GM-05` / `INV-27`) & Đồng bộ ngược Wave 3–5 bị hoãn tới Bước `20b`:**
   - `M16`, `C16` và `SL01` chưa có câu chữ chuẩn `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `Lane 3` và sổ chờ `pending_erasure_ledger_ids uuid[]` (dù `GAP-M16-07` đã đóng ở Wave 2 và đồng bộ sang `M01/M02/M03/M13/M20/M23`).
   - `M16` chưa phản ánh phần additive Wave 3 đã áp trên `C16` (`client_contact_id` B2C `U05` trên `Projects`, consumer `M17`/`MEDIA_FUNDING_AUTHORIZATION`, đủ `31` `Subscribed Events`, `DR Startup Fence` 5 bước khớp `ADR-007`/`C23`).
   - Có đúng **`6` điểm gắn nhãn `Pending Step 20b Back-Sync`** còn treo trên `C06`, `C12`/`M12`, `C15` (cùng yêu cầu kiểm khớp `C06-P04` `caller_computed_payload_sha256` & `current_target_resource_* = null` cho `C16` tạo Task mới từ `M06`) và nhánh ngoại lệ tạm tại `verify_module_spec.py#L705-L706`.
3. **Sáu module Wave 1/1.5 (`M14, M16, M19, M20, M23, M24`) còn nằm trong tập miễn trừ `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES`:**
   - Cả 6 tệp đều thiếu `Implementation_Complexity`, thiếu User Flow 2 tầng (`UF-Mxx-01` + Tầng 2 `UF-Mxx-02..NN` + bảng truy vết 5 cột khớp `## 6.2`), có thẻ `<br/>` trong khối Mermaid `### 3.0A` cũ, thiếu bảng `### 4.5` phân quyền & che trường nhạy cảm (`BOPLA`), thiếu 2 tiểu mục `Progressive Disclosure` & `Templates & Merge Variables` ở `## 5`, và thiếu `In-flight Business Cutover` ở `## 6.1`.

### 2.2. Thay đổi đã áp dụng (Chuẩn EARS & Quy chuẩn Đồng bộ)
1. **`Simple Mode / Quick Task` trên `M16 / C16 / SL01` (`[PROPOSED]` — `BASELINE-CHALLENGE`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME [GM-06]`):**
   - **When** người dùng tạo hoặc publish công việc thuộc `work_type IN ('PERSONAL', 'INTERNAL')` với `review_required = false` và chính sách `W-O02` cho phép `Simple Mode`, **the system shall** chỉ bắt buộc `title` (trim `1..255` ký tự) và đích giao hợp lệ (`assignee_user_id` hoặc `queue_id`, riêng `PERSONAL` tự gán chính người tạo), cho phép `due_at = NULL` và bỏ yêu cầu bắt buộc `completion_criteria` (chỉ trả `422 CRITERIA_REQUIRED` khi `review_required = true` hoặc `work_type = 'PROJECT'` hoặc chế độ giao việc chính thức có duyệt); khi hoàn thành nhanh (`OPEN/IN_PROGRESS -> DONE`) vẫn bắt buộc `assignment_status IN ('ACCEPTED', 'AUTO_ACCEPTED')` và giữ nguyên bất biến `INV-05` (`does_not_imply_acceptance = true`).
2. **Lệnh `REASSIGN_REVIEWER` trên `M16 / C16 / SL01` (`[PROPOSED]` — `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME [GM-06]`):**
   - **When** một công việc đang ở trạng thái `IN_REVIEW` (hoặc `OPEN`/`IN_PROGRESS` với `review_required = true`) và Reviewer hiện hành vắng mặt/bị khóa phiên, **if** `Team Lead` hoặc `Queue Manager` có quyền hợp lệ từ `M14.EvaluateAccessDecision (GUARDED_EXECUTION)` gọi `REASSIGN_REVIEWER` (`POST /v1/tasks/{id}/reassign-reviewer`) kèm `expected_version`, `proposed_reviewer_id` đang `ACTIVE`, `proposed_reviewer_id != current_assignee_id` (trừ khi có `override_approval_request_id` `APPROVED` trên `M23-F04`) và `reason` (`1..1000` ký tự), **the system shall** cập nhật nguyên tử `Tasks.reviewer_id`, bảo toàn nguyên vẹn `Task_Submissions` hiện hành ở trạng thái `SUBMITTED`, ghi `Task_Events` & `M23-F12.Internal_Outbox_Events` (`M16.TaskDeadlineOrAssignmentChanged` kèm `previous_reviewer_id`/`new_reviewer_id`), và trả `409 TASK_VERSION_CONFLICT` nếu `row_version` cũ hoặc `403 AUTH_RBAC_FORBIDDEN` nếu thiếu quyền/tự duyệt.
3. **Cổng `AM/PM` xác nhận `DEFECT` vs `CHANGE` trên `M16 / C16` (`[PROPOSED]` — `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME [GM-06]`):**
   - **When** `PORTAL_CLIENT` gọi `RecordClientAcceptance (decision = 'REJECTED')`, **the system shall** ghi nhận phản hồi vào `Revision_Batches (triage_status = 'PENDING_AM_PM_TRIAGE', classification = NULL)` & `Revision_Items (item_type = NULL)` với **`quota_consumed_delta = 0`** (tuyệt đối không cho `PORTAL_CLIENT` tự trừ trực tiếp `Deliverables.used_revisions`), chuyển `Deliverables.status = 'REWORK'` và giữ nguyên `Tasks` cũ ở `DONE`; **when** `AM / Delivery Lead / PM` (`USER`) thực thi `TriageRevisionBatch` xác nhận từng `Revision_Items.item_type` (`DEFECT` vs `CHANGE`), nhánh `DEFECT` mở ngay task sửa mới không trừ quota và không bị CR thương mại deadlock, nhánh `CHANGE` mới trừ `used_revisions + 1` (nếu còn quota) hoặc mở `Project_Change_Requests` (nếu vượt quota/đổi phạm vi), đồng thời tái phát `M16.DeliverableRevisionBatchOpened (triage_status = 'TRIAGED')` để `M18` & `M14-F08` chỉ tính điểm lỗi chất lượng sau khi đã qua cổng phân loại.
4. **Đóng sạch `GAP-M16-07` (`GM-05` / `INV-27`), Wave 3 Back-Sync lên `M16` & `Pending Step 20b Back-Sync` trên `C16 / C06 / C12 / C15`:**
   - Bổ sung `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `Lane 3` + cột/sổ chờ `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'` (tự động quét xóa bù khi `M20.LegalHoldChanged` đưa `cardinality(active_legal_hold_ids)` về `0`) vào `M16` (`§1, §3.14, §4.2, §6.2`), `C16` (`§1, §3.3, §4`) và `SL01` (`§2.1, §4.2`), **giữ nguyên văn 100%** mệnh đề `cardinality(active_legal_hold_ids) = 0 AND NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` của `test_context_integrity.py`.
   - Đồng bộ `M16` theo `C16` Wave 3 (`Projects.client_contact_id` cho B2C `U05`, `M17`/`MEDIA_FUNDING_AUTHORIZATION`, đủ `31` `Subscribed Events` và `DR Startup Fence` 5 bước).
   - Bổ sung đủ Consumers trên `C16 §3.2` (`M06` cho `M16.TaskCreated` & `M16.TaskCompleted`; `M15` cho `M16.TaskCompleted`; `M12` cho `M16.DeliverableReworkRequested` & `M16.ClientWaitIntervalRecorded`; `M24-F06` cho `M16.ClientWaitIntervalRecorded`), đồng bộ đủ **`31/31` Subscribed Events** tại `C16 §3.3` (`M07.QuoteAccepted`, `M08`, `5 M13`, `M14`, `M15.CampaignLifecycleTransitioned`, `8 M17`, `4 M19`, `M20`, `3 M23`), bổ sung quy tắc gọi `C06-P04 VerifyAiDraftApprovalToken` (`caller_computed_payload_sha256` & `current_target_resource_* = null`) vào `C16 §2.1` & `M16 W-F14`, và gỡ sạch toàn bộ nhãn `Pending Step 20b Back-Sync` trên `C06/M06`, `C12/M12`, `C15` cũng như nhánh ngoại lệ tạm tại `verify_module_spec.py#L705-L706`.
5. **Chốt `SL01` đúng `8` bảng `M16` & Bù User Flow 2 Tầng (`UF-Mxx-*`) + `5` Chuẩn BA v2 cho `6` Module Wave 1/1.5:**
   - `SL01` gồm đúng **`8` bảng `M16`**: `Tasks`, `Task_Assignments`, `Task_Participants`, `Task_Submissions`, `Task_Reviews` (`Nhóm C`), `Work_Queues`, `Task_Comments` *(text-only sanitized XSS, không `@mention` auto-share, không upload file)*, `Task_Events` (`Nhóm C`); hoãn tường minh `Task_Board_Stages` sang `SL06` trên cả `M16` và `SL01`; chuẩn hóa tên cột `Tasks.lifecycle` & `Tasks.current_assignee_id`; bảo toàn nguyên vẹn phân loại 4 nhóm của `W-T01..40` + thêm `SL01-T12/T13` ở trạng thái `Not Run`.
   - Trên cả **`6` module (`M14, M16, M19, M20, M23, M24`)**: thêm `Implementation_Complexity` tại `## 1`; làm sạch `<br/>` khỏi Mermaid `#### 3.0A.1` và bổ sung `#### 3.0A.2` (`UF-Mxx-01` + bảng truy vết 5 cột khớp `100%` mã test thật tại `## 6.2`) + Tầng 2 (`UF-M14-02..03`, `UF-M16-02..04`, `UF-M19-02..03`, `UF-M20-02..03`, `UF-M23-02..03`, `UF-M24-02..03`) dưới `####` (cấm `###` lồng trong `### 3.x`); thêm `### 4.5` phân quyền & che trường nhạy cảm (khóa `FINANCIAL_COST_READ` trên `M16.Time_Entries.applied_rate_snapshot` & `M14.Capacity_Cost_Snapshots.standard_cost_rate`, khóa `TECH_ADMIN SEC06` trên `M16/M20`, `SRE / Platform Ops Lead` trên `M23`); thêm `Progressive Disclosure` và `Templates & Merge Variables` ở `## 5`; thêm `In-flight Business Cutover` ở `## 6.1` (kèm `Clean Cutoff SL01` + `suppress_downstream_billing_trigger SL04` trên `M16`); đồng bộ `ADR-010 PG-First` trên `M23`/`M24` (bảo toàn token tương thích ngược `C24`); gỡ cả `6` tệp khỏi `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES` trong `05-tools/verify_module_spec.py`.

### 2.3. Tác động User Flow (`UF-Mxx-*` — Đối chiếu 4 Điểm theo `user-flow.md`)
- Cả `6` module Wave 1/1.5 trước CR này chỉ có `1` sơ đồ khối kỹ thuật ở `### 3.0A` (chưa có User Flow phân vai `UF-Mxx-*`), nên CR này **khởi tạo chuẩn mới hai tầng** (`UF-M14-01..03`, `UF-M16-01..04`, `UF-M19-01..03`, `UF-M20-01..03`, `UF-M23-01..03`, `UF-M24-01..03`), đảm bảo đối chiếu chặt cả 4 điểm:
  1. Vai trò & phạm vi quyền `M14` (`AGENCY` vs `PORTAL_CLIENT` vs `/ops/*`, Non-Disclosure `404` & Masking/BOPLA).
  2. Điều kiện rẽ nhánh EARS mới (`Simple Mode`, `REASSIGN_REVIEWER`, cổng `AM/PM` `DEFECT vs CHANGE`, `INV-26/27`).
  3. Khớp 100% máy trạng thái `### 3.0B` từng module (không mở đường chuyển trạng thái cấm).
  4. Khớp 100% cổng/sự kiện Public Contract (`C14, C16, C19, C20, C23, C24`) và mã Test thật trong `## 6.2`.

### 2.4. Không thuộc phạm vi (`Non-goals`)
- **KHÔNG** sửa bất kỳ byte nào của `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` (giữ `SHA-256` `v1.9` bất biến cho Chặng `20b-3` `master-sync`).
- **KHÔNG** nâng chuẩn `M21`, `M22`, `SL08`, `SL09-11` (thuộc Bước `21` & Bước `22` của `WAVE-6-PLAN.md`).
- **KHÔNG** sửa tệp `01-architecture/UX-IA-DESIGN-SYSTEM.md` & `ADR-010` đã chốt sạch ở Chặng `20b-1`.
- **KHÔNG** sinh mã nguồn ứng dụng, DDL `.sql` thực thi hay thay đổi trạng thái `Not Run` của ca kiểm thử ứng dụng (`Documentation-Only`).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** **Không phá vỡ consumer hiện hữu (`Backward-Compatible Relaxation & Additive Extension`):**
  - `CreateTaskByBusinessKeyInput`: nới điều kiện bắt buộc `due_at` & `completion_criteria` chỉ cho `work_type IN ('PERSONAL', 'INTERNAL')` với `review_required = false` — mọi caller hiện hữu (`M02..M22`) đang truyền đủ trường tiếp tục hoạt động `100%` không đổi.
  - `TaskLifecycleCommandNote`: bổ sung additive `REASSIGN_REVIEWER` & `proposed_reviewer_id?`, `M16.TaskDeadlineOrAssignmentChanged` thêm trường optional `previous_reviewer_id?`, `new_reviewer_id?`; `RecordClientAcceptanceInput/Output` thêm tùy chọn trạng thái `triage_status = 'PENDING_AM_PM_TRIAGE'` khi `PORTAL_CLIENT` từ chối (cùng command nội bộ `TriageRevisionBatch`), bảo toàn tương thích `schema_version = "1.0"`.
  - `C16 §3.2` & `§3.3`: bổ sung thuần additive các consumer/subscription (`31` Subscribed Events) đã thống nhất từ Wave 2–5 (`C06, C12, C15, C07, C08, C13, C17, C19, C23, C24`).
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố trực tiếp `INV-02` (bảng `4.5` BOPLA & `FINANCIAL_COST_READ`), `INV-05` (`Simple Mode DONE` không tự nghiệm thu/thu tiền), `INV-09/10/11` (`REASSIGN_REVIEWER` giữ bất biến `Task_Submissions` + CAS), `INV-26` (UF `M19/M23/M24`), `INV-27` (`GAP-M16-07` `Lane 3 SELECT ... FOR UPDATE` + `pending_erasure_ledger_ids[]`), `INV-28` (tách ca `200 OK` vs `409` và đồng bộ manifest).
- **Tác động Test Matrix & `GAPS.md`:**
  - Bảo toàn nguyên vẹn toàn bộ mã test hiện hữu trên `6` module và phân loại `4` nhóm `W-T01..40` trên `SL01` (`Not Run`); bổ sung mô tả/ca dẫn xuất `SL01-T12/T13` cho `Simple Mode`, `REASSIGN_REVIEWER`, cổng `AM/PM` `DEFECT vs CHANGE` và `Task_Comments` text-only ở `SL01` (`Not Run`).
  - Không tự mở hoặc tự đóng chính sách nghiệp vụ đang chờ `Luồng C v5`; chỉ cập nhật ghi chú hoàn tất đồng bộ câu chữ trên `GAPS.md` (`## 0 SL01` & `GAP-M16-07`) và dọn thẻ `[OPEN-GAP:]` cũ trên `M14` (`GAP-15`, `GAP-M14-03`), `M24` (`GAP-02`, `GAP-18`), `SL01` (`GAP-02`) cho các GAP đã chính thức đóng trước đó.
- **Tác động baseline:** `Master v1.9` giữ nguyên `0` bytes sửa đổi (`SHA-256` bất biến); `MDQ-08` trong `MASTER-DELTA-QUEUE.md` tiếp tục giữ `Queued_For_Master_v2` chờ Chặng `20b-3` `master-sync`.

---

## 4. Kế hoạch áp dụng (Apply Checklist)

- [x] Đã hoàn tất bước `Analyzed` (`3` Swarm Neon Collectors `gemini-4-neon-high`, `context_valid: true` cho `6/6` gói ngữ cảnh, `0` đọc `99-archive/`) và đối chứng điểm nóng.
- [x] Đã có phê duyệt tường minh của Chủ dự án (`GM-05`, `GM-06`, `GM3-06`, `GM4-05`, `GM5-04/07` & lệnh thực thi Chặng `20b-2` ngày `2026-12-06`).
- [x] Cập nhật đầy đủ delta vào `M16`, `C16`, `SL01`, `M14`, `M19`, `M20`, `M23`, `M24` và gỡ sạch nhãn `Pending Step 20b Back-Sync` trên `C06/M06`, `C12/M12`, `C15` (`[PENDING-BACKSYNC] = 0`).
- [x] Gỡ `6` tệp Wave 1/1.5 khỏi `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES`, gỡ nhánh miễn trừ tạm `#L705-L706` trong `05-tools/verify_module_spec.py` và bổ sung test hồi quy tại `05-tools/test_verify_module_spec.py` (`42/42` tests).
- [x] Chạy `Fresh-Context Re-Audit` độc lập (`Model: "inherit"`) đạt Vòng 2 **`GO: 0 CRITICAL | 0 HIGH | 0 MEDIUM | 0 LOW`**, cập nhật trạng thái `Applied & Archived`, lưu trữ CR vào `02-specs/changes/archive/CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT.md`, đồng bộ sổ quản trị (`02-specs/README.md`, `WAVE-6-PLAN.md`, `GAPS.md`, `MASTER-DELTA-QUEUE.md`, `DECOMPOSITION-PLAN.md`, `03-planning/README.md`, `active-task.json`, `PROGRESS.md`), tái sinh `CONTRACTS-REGISTRY.md`, và vượt `100%` bộ `5` lệnh kiểm chứng toàn kho + `42/42` unit tests (`05-tools/`).

---

## 5. Kết quả Kiểm toán Độc lập & Xác minh Đóng CR (`2026-12-06`)

- **Fresh-Context Re-Audit độc lập (`Model: "inherit"`, `00d6ee5f-e843-4b87-8c82-f8a663f24497`):**
  - **Vòng 1:** Phát hiện `0 CRITICAL | 6 HIGH | 7 MEDIUM | 6 LOW` (`19` điểm: `H-01..06`, `M-01..07`, `L-01..06` — đồng bộ `M16 <-> C16` `31` Subscribed Events, `Revision_Batches.classification` & `Revision_Items.item_type` nullable trước `TRIAGED` + tái phát sự kiện `TRIAGED`, mã lỗi `TASK_VERSION_CONFLICT`, kiểm `C06-P04` tại `M16 W-F14`, đồng bộ `ADR-010 PG-First` trên `M23/M24`, làm sạch nhánh Mermaid & bảng `§4.5` trên `M14/M19/M20/M23`).
  - **Vòng 2 (sau khi vá sạch `19/19`):** **`GO | 0 CRITICAL | 0 HIGH | 0 MEDIUM | 0 LOW`** (`0` hồi quy).
- **Bảo toàn ranh giới & Kiểm chứng:** `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` (`v1.9`, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`) giữ nguyên `0` bytes chỉnh sửa; `UX-IA-DESIGN-SYSTEM.md`, `ADR-010`, `M21`, `M22`, `SL08`, `SL09-11` không bị sửa đổi; `application_tests: Not Run` (`Documentation-Only`).
