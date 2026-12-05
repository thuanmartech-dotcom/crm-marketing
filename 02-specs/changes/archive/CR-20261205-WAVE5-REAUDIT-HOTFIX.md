# Change Proposal: `CR-20261205-WAVE5-REAUDIT-HOTFIX`

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261205-WAVE5-REAUDIT-HOTFIX`
- **Trạng thái:** `Applied` *(mở, áp dụng đồng bộ `100%` `[PENDING-BACKSYNC] = 0` và lưu trữ trong Phiên 2 Đóng Wave 5 ngày `2026-12-05` theo ủy quyền vá dứt điểm toàn bộ phát hiện `CRITICAL/HIGH` tới ngưỡng `0 CRITICAL | 0 HIGH` trước khi ký `Reviewed (Conditional)` của `DEC-20261205-WAVE5-GRILL-ME`)*
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` — **TUYỆT ĐỐI `0` bytes chỉnh sửa lên `00-master/`**)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `S` *(`100%` additive enum/wording trên `6` tệp `Reviewed` Wave 1–4 để tháo điểm nghẽn `REAUDIT-W5-P1-H01` và dọn `REAUDIT-P2-M04` / `REAUDIT-W5-P1-L02`, không breaking wire schema cũ)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `NONE (Chi tiết SRS/Hợp đồng Kỹ thuật Tầng 2 — phần BRD Tầng 1 đã khóa tại MDQ-03 & MDQ-21..24 trong 03-planning/MASTER-DELTA-QUEUE.md)`
- **Phân loại nguồn:** `[BACKWARD-CONTRACT-DRIFT]` & `[PROPOSED-EXTENSION]` *(giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref: DEC-20261205-WAVE5-GRILL-ME`, tuyệt đối không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án (Project Owner)` | `Approved_Scope: Vá dứt điểm phát hiện Fresh-Context Re-Audit Phiên 2 Wave 5 (REAUDIT-W5-P1-H01, REAUDIT-P2-M04, REAUDIT-W5-P1-L02) đạt ngưỡng 0 CRITICAL | 0 HIGH trước khi nâng 4/4 cụm Wave 5 lên Reviewed (Conditional); giữ 0 bytes chỉnh sửa lên 00-master/ và SL01/M16/C16 tới Bước 20b` | `Decision_Ref: DEC-20261205-WAVE5-GRILL-ME` | `Approved_At: 2026-12-05` | `Applied_At: 2026-12-05`
- **Tài liệu bị ảnh hưởng (`6` tệp `Reviewed` Wave 1–4; `0` chạm `00-master/` & `SL01/M16/C16`):**
  - `02-specs/modules/M14-ORG-ACCESS-DELEGATION.md` (`#L20, #L464`)
  - `02-specs/contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md` (`#L10, #L739`)
  - `02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md` (`#L5, #L10, #L486`)
  - `02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md` (`#L10, #L54`)
  - `02-specs/modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md` (`#L19, #L211`)
  - `02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md` (`#L19, #L573`)

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

### 2.1. Phát hiện từ Fresh-Context Re-Audit Độc lập Phiên 2 (`Model: "inherit"`)
1. **`REAUDIT-W5-P1-H01` (`HIGH` — `M14#L464`):** Cột `M14.Service_Principals.service_module` trước đó chỉ liệt kê `M06 | M08..M21 | M23 | M24 | SYSTEM_ORCHESTRATOR` (thiếu `M04`, `M05`, `M07` và `M01..M03, M13, M22`), chặn việc khởi tạo định danh `SERVICE_PRINCIPAL` phục vụ chuỗi gọi `C01-P02`, `C05-P02`, `C05-P04` (`M07`), `C10-P02` và worker `M04` đã chốt ở `GM5-02`, `GM5-03` & `GM5-07`.
2. **`REAUDIT-P2-M04` (`MEDIUM` — `C15#L739` & `C19#L5, L486`):** Chú thích tên cờ phân pha `SL07A / SL07B` theo `GM5-08` trên `C15#L739` còn ghi `ENABLE_M06_AI_COPILOT_P1 = ON` thay vì `ENABLE_M06_RAG_KNOWLEDGE_P1 = ON` ở `SL07B`; `C19#L5, L486` còn ghi `OFF ở SL07` thay vì `OFF ở SL03–SL07A, mở ở SL07B` (và `M05` `OFF ở SL07A`).
3. **`REAUDIT-W5-P1-L02` (`LOW` — `C24#L54` & `M24#L211`) & tham chiếu dòng `M23#L573`:** Sau `GM5-03` bổ sung bảng thứ `11` `M05.Referral_Payout_Batch_Items`, `M24#L211` vẫn ghi `10/10` bảng `M05` và `C24#L54` chưa bổ sung `REFERRAL_PAYOUT_BATCH_ITEM` vào danh mục resource cấm Bulk; `M23#L573` vẫn trỏ dòng cũ `C20#L333` thay vì `C20#L341`.

### 2.2. Danh mục Delta Đã Áp dụng (`[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME`)
1. **`M14-ORG-ACCESS-DELEGATION.md#L464`:** Mở rộng additive giá trị `service_module` của `Service_Principals` sang trọn bộ `M01 | M02 | M03 | M04 | M05 | M06 | M07 | M08 | M09 | M10 | M11 | M12 | M13 | M15 | M16 | M17 | M18 | M19 | M20 | M21 | M22 | M23 | M24 | SYSTEM_ORCHESTRATOR` (giữ nguyên thuộc tính `M06` `service_principal_role = 'AI_AGENT'`).
2. **`M15-CAMPAIGN-LAUNCH-EVENTS.md#L739`:** Đồng bộ consumer `M06` của `M15.LearningItemSanitizedAndPublished` theo cờ **`ENABLE_M06_RAG_KNOWLEDGE_P1 = ON` ở `SL07B`** (`GM5-08`).
3. **`M19-DURABLE-INGEST-OUTBOX.md#L5, #L486`:** Đồng bộ mô tả phân pha `SL07A` (`M05` Direct Payout Bank `OFF` ở `SL07A`) và `SL03–SL07A -> SL07B` (`M18` Closed-Loop Conversion `OFF` ở `SL03–SL07A`, mở ở `SL07B` theo `GM5-08`).
4. **`M24-PRODUCTIVITY-CACHE-QUEUE.md#L54` & `M24-PERFORMANCE-AND-PRODUCTIVITY.md#L211`:** Bổ sung `REFERRAL_PAYOUT_BATCH_ITEM` vào danh sách cấm Bulk trên `C24-P01` và cập nhật `10/10 -> 11/11` bảng `M05` trên `M24 §3.3`.
5. **`M23-SYSTEM-ADMIN-SECURITY-OPS.md#L573`:** Hiệu đính tham chiếu dòng `C20#L333 -> C20#L341` cho mục scrub `M18.Report_Snapshots`.

### 2.3. Tác động User Flow (`UF-Mxx-*` theo `user-flow.md`)
- **Đối chiếu 4 điểm (`0/6` tệp đổi User Flow):** Toàn bộ `5` mục sửa là mở rộng enum hệ thống `Service_Principals`, đồng bộ tên cờ phân pha `SL07A/SL07B`, đồng bộ danh sách chặn Bulk `11/11` bảng `M05` và hiệu đính số dòng tham chiếu — không thay đổi vai trò người dùng, phản hồi Non-Disclosure, nhánh EARS, máy trạng thái `3.0B` hay bất kỳ bước `Sxx` nào trên `UF-M15-*` (`M14/M19/M23/M24` thuộc Wave 1/1.5 chờ Bước `20b`).

### 2.4. Không thuộc phạm vi (Non-goals — Khóa Cứng)
- **TUYỆT ĐỐI `0` bytes chỉnh sửa lên `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`** (`SHA-256` giữ bất biến `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`).
- **TUYỆT ĐỐI `0` bytes chỉnh sửa lên `02-specs/slices/SL01-INTERNAL-WORK.md`, `02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md` và `02-specs/contracts/M16-TASK-CORE-COMMANDS.md`** tới Bước `20b` Đầu Wave 6.
- **KHÔNG sửa hồi tố** bất kỳ CR đã archive nào trước đó.

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** **Không** (`100%` additive enum & đồng bộ câu chữ phân pha/bảo mật).
- **Ảnh hưởng `INVARIANTS.md`:** Khép kín `INV-02`/`ADR-002` (đủ định danh `SERVICE_PRINCIPAL` cho `M04/M05/M07`), `INV-25` (đủ `11/11` bảng `M05` trong danh sách chặn Bulk `M24/C24`) và `INV-28` (`[PENDING-BACKSYNC] = 0`).
- **Tác động Test Matrix:** Toàn bộ ca kiểm thử ứng dụng giữ nguyên **`Not Run`** (`Documentation-Only`).

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã có ủy quyền vá dứt điểm `CRITICAL/HIGH` tới ngưỡng `0 CRITICAL | 0 HIGH` theo `DEC-20261205-WAVE5-GRILL-ME` Phiên 2.
- [x] Đã áp dụng đồng bộ trên `6/6` tệp đích (`M14`, `C15`, `C19`, `C24`, `M24`, `M23`) với `[PENDING-BACKSYNC] = 0`, gắn `CR-20261205-WAVE5-REAUDIT-HOTFIX` vào `Decision_Ref`, bảo toàn `0` bytes chỉnh sửa lên `00-master/` & `SL01/M16/C16`.
- [x] Đã tái sinh `02-specs/CONTRACTS-REGISTRY.md`, vượt tái kiểm định Vòng 2 đạt **`0 CRITICAL | 0 HIGH`** và chạy đạt đủ `5` lệnh kiểm chứng toàn kho + `40/40` unit tests (`Documentation-Only`, `application_tests: Not Run`).
- [x] Đã chuyển trạng thái sang `Applied` và lưu trữ tại `02-specs/changes/archive/CR-20261205-WAVE5-REAUDIT-HOTFIX.md`.
