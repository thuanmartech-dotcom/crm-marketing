# CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT — Đồng bộ Additive `M13 / C13` lên Wave 1 & Chuẩn hóa Khóa dòng `Lane 3` Đóng `GAP-M16-07`

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT`
- **Trạng thái:** `Applied` *(Đã áp dụng đồng bộ `100%` và chuyển lưu trữ tại `02-specs/changes/archive/` ngày `2026-11-18`; `[PENDING-BACKSYNC] = 0`)*
- **Loại thay đổi baseline (nếu có):** `N/A (Không sửa Master v1.9; mở rộng additive hợp đồng Wave 1 & chuẩn hóa kỹ thuật INV-27)`
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`, `master_unchanged = true`)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `M` *(Mở rộng enum/consumer additive trên `C14/C20/C23/C24` & chuẩn hóa khóa dòng SQL `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `Lane 3` có sẵn của PostgreSQL theo kiến trúc `GM-07`)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `[PENDING-MASTER-MERGE]` *(Phần quy tắc cấp BRD của `M13/C13` đã đăng ký tại `MDQ-12` trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md); phần khóa dòng `Lane 3` là chi tiết kỹ thuật SRS/ADR)*
- **Phân loại nguồn:** `[BACKWARD-CONTRACT-DRIFT]` + `[STAKEHOLDER-GAP-CLOSURE]` + `[PROPOSED-EXTENSION]` *(giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án (Project Owner)` • `Approved_Scope: Bước B cuối Wave 2 — Đồng bộ M13/C13 lên C14/M14, C20/M20, C23/M23, C24/M24 + Chuẩn hóa câu chữ khóa dòng SELECT ... FOR UPDATE trên Lane 3 tại M23, ADR-004, ADR-005 để đóng GAP-M16-07 & ISS-03` • `Decision_Ref: DEC-20261118-WAVE1-2-GRILL-ME (GM-03, GM-05)` • `Approved_At: 2026-11-18`
- **Tài liệu bị ảnh hưởng:**
  - Architecture ADRs: [ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md](../../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md](../../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md)
  - Contracts: [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) (`C14`), [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`C20`), [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`C23`), [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`C24`)
  - Modules (Đã backsync đồng bộ `100%` — `[PENDING-BACKSYNC] = 0`): [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md), [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md)
  - Planning Registers: [GAPS.md](../../../03-planning/GAPS.md) (`GAP-M16-07`), [RAID.md](../../../03-planning/RAID.md) (`ISS-03`), [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) (`MDQ-12`), [PROGRESS.md](../../../03-planning/agent/PROGRESS.md)

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

- **Vấn đề phát hiện:**
  1. Khi hoàn thiện [M13-APPOINTMENTS-RESOURCES.md](../../modules/M13-APPOINTMENTS-RESOURCES.md) và tách hợp đồng công khai [M13-APPOINTMENT-BOOKING-EVENTS.md](../../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md) (`C13`) theo `GM-03`, bốn hợp đồng/module nền tảng Wave 1 (`C14/M14`, `C20/M20`, `C23/M23`, `C24/M24`) cần bổ sung additive các mã tài nguyên `APPOINTMENT` / `RESOURCE_BOOKING` / `APPOINTMENT_OUTCOME` / `FIELD_CHECKIN_EVIDENCE`, ánh xạ bàn giao offboarding `C13-P06`, danh sách `5` sự kiện `M13.*` cho `M24-F06`, và đặc biệt là `APPOINTMENT` + quy tắc Bulk Guard `M13` trên `C24#L54` (`AUD-W1-02`).
  2. Tại `GM-05`, Chủ dự án đã phê duyệt cơ chế khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `Lane 3` kết hợp hàng đợi quét xóa bù `pending_erasure_ledger_ids[]` khi gỡ `Legal_Hold` để đóng dứt điểm `GAP-M16-07` & `ISS-03`. Câu chữ tại `M23` (`### 6.1` & `#L600` `S-T08`), `ADR-004#L41` và `ADR-005#L48` cần đồng bộ sang danh mục các bảng `Nhóm A Content-Immutable` tuân thủ `INV-27`.
- **Thay đổi đã áp dụng (EARS `[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`):**
  1. `[PROPOSED]` (`GM-03`) **When** `M13` kiểm quyền, giữ pháp lý, đính kèm bằng chứng hoặc bàn giao nhân sự nghỉ việc, các cổng `C14/M14`, `C20/M20` và `C23/M23` chấp nhận additive `APPOINTMENT`, `RESOURCE_BOOKING`, `APPOINTMENT_OUTCOME`, `FIELD_CHECKIN_EVIDENCE` và ánh xạ `C13.ListOpenAppointmentsForPrincipal` / `C13.TransferAppointmentOwnership` vào bucket `APPOINTMENT`.
  2. `[PROPOSED]` (`GM-03`, `INV-25`) **When** thực thi `C24.ExecuteDryRunAndCommitBulkCommand` với `domain_module = 'M13'`, `C24/M24` chấp nhận `resource_type = 'APPOINTMENT'` chỉ cho các lệnh an toàn (`ASSIGN_OWNER`, `ADD_TAG`, `REMOVE_TAG`, `CLOSE_NON_FINANCIAL` hủy lịch kèm `reason_code`), chặn cứng Bulk override sức chứa vật lý hoặc Bulk tạo kết quả `COMPLETED/NO_SHOW` giả, và tiêu thụ đủ `5` sự kiện `M13.*` tại `M24-F06`.
  3. `[PROPOSED]` (`GM-05`, `INV-27`) **When** `privacy_erasure_system_role` thực thi xóa PII đa chủ thể trên `Lane 3` cho danh mục bảng `Nhóm A Content-Immutable` (`M16.Task_Submissions`, `M03.Messages`, `M03.Message_Revisions`, `M02.Activities`, `M13.Appointment_Outcomes`, `M13.Field_Checkin_Evidences`...), worker lấy khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn để cập nhật tuần tự `redacted_deletion_ledger_ids[]` + `redacted_content_sha256` (giữ nguyên `content_sha256` gốc), và ghi vào sổ chờ `pending_erasure_ledger_ids[]` nếu đang vướng `active_legal_hold_ids` để tự động quét xóa bù ngay khi `M20.LegalHoldChanged` đưa số hold về `0`.
- **Tác động User Flow (`UF-Mxx-*`):**
  - Không làm thay đổi các bước tương tác người dùng đã duyệt trên `M14`, `M20`, `M23`, `M24`; phản ánh trực tiếp tại `UF-M13-04` trong [M13-APPOINTMENTS-RESOURCES.md](../../modules/M13-APPOINTMENTS-RESOURCES.md).
- **Không thuộc phạm vi (Non-goals):**
  - Không sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` (`master_unchanged = true`); không chạm `M16/C16/SL01` (gom vào `01` CR tại Bước `20b` Đầu Wave 6 theo `GM-06`); không chạm `C19/M19` (`GM-03`).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** `Không` (`100%` mở rộng additive enum/consumer & chuẩn hóa khóa dòng SQL).
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố trực tiếp `INV-25` và `INV-27`; bảo toàn tuyệt đối quyền bất biến trên các bảng `Nhóm C` (`Audit_Logs`, `Approval_Decisions`, `Backup_Drill_Logs`).
- **Tác động Test Matrix & GAPS:** Đã cập nhật `M23#L600` (`S-T08`), chính thức **đóng `GAP-M16-07`** trong [GAPS.md](../../../03-planning/GAPS.md) và **đóng `ISS-03`** trong [RAID.md](../../../03-planning/RAID.md).

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã chốt phê duyệt chính thức từ Chủ dự án tại `DEC-20261118-WAVE1-2-GRILL-ME` (`GM-03`, `GM-05`).
- [x] Đã cập nhật đồng bộ cả Contract lẫn Module (`C14/M14`, `C20/M20`, `C23/M23`, `C24/M24`) và `ADR-004`, `ADR-005` (`[PENDING-BACKSYNC] = 0`).
- [x] Đã đóng `GAP-M16-07` trong `03-planning/GAPS.md`, đóng `ISS-03` trong `03-planning/RAID.md`, ghi `MDQ-12` trong `03-planning/MASTER-DELTA-QUEUE.md` và cập nhật `03-planning/agent/PROGRESS.md`.
- [x] Đã chạy cổng kiểm chứng toàn kho (`--build-registry` + 4 lệnh toàn kho + unit tests) đạt `all_passed = true` (`application_tests = Not Run`).
- [x] Đã chuyển file này sang `02-specs/changes/archive/CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md` sau khi áp dụng xong.
