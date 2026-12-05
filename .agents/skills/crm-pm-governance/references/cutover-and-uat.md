# Playbook Chế độ `cutover-and-uat`: Chuyển đổi Vận hành, UAT Liên Phòng ban & Quay lui Nghiệp vụ

Dùng khi hoàn thiện điều kiện vận hành thực tế cho các lát cắt triển khai (`SL00–SL11`) trước khi đưa hệ thống vào chạy thử với nhân sự thật (tránh lỗi chỉ test kỹ thuật API mà quên vận hành con người và dữ liệu đang sống).

---

## 1. Bốn Hạng mục Vận hành Bắt buộc cho Mỗi Lát cắt (`SL00–SL11`)

Khi được yêu cầu lập kế hoạch UAT/Rollout cho một Slice (lưu tại `03-planning/rollout/SLxx-ROLLOUT-UAT.md` hoặc bổ sung vào mục vận hành của `02-specs/slices/SLxx-*.md` qua Draft/CR):

### 1.1. Kịch bản Nghiệm thu Đời thường Liên Phòng ban (`Day-in-the-Life Business UAT`)
- Khác với bảng `Test Matrix` kỹ thuật ở cấp module, kịch bản này viết bằng **ngôn ngữ nghiệp vụ đời thường** đi xuyên nhiều vai trò từ đầu tới cuối của Slice (luôn giữ trạng thái thực thi `Not Run` khi ở giai đoạn `Documentation-Only`):
  - **Ví dụ `SL02`:** *Khách nhắn Zalo lúc 22:30 ngoài giờ làm việc → Sáng 08:30 nhân viên trực nhận ca Claim hội thoại → Hệ thống che/mở SĐT đúng quyền → Phân loại thành Lead bán hàng bàn giao sang Sales → Quản lý đổi người phụ trách ngay lúc nhân viên cũ đang gõ dở tin trả lời → Bản nháp không bị mất và khách không nhận tin trùng.*
  - **Ví dụ `SL04–SL05`:** *Sales lập Báo giá sửa 2 phiên bản → Ký Hợp đồng → Thu tạm ứng 50% (tách riêng tiền Media thu hộ) → Mở Dự án giao việc → Khách yêu cầu sửa vượt số vòng trong SOW → Kế toán đối soát công nợ trước khóa kỳ.*

### 1.2. Chiến lược Chuyển đổi Dữ liệu Đang Chạy Sống (`In-flight Cutover & Cleansing`)
- Tổng hợp từ mục `## 6.1` của các module tham gia Slice để chốt rõ 4 câu hỏi cắt chuyển:
  1. **Nguồn dữ liệu cũ:** Lấy từ file Excel nào, Google Sheet nào hay hệ thống cũ nào (Pancake/Zalo/phần mềm kế toán)?
  2. **Quy tắc làm sạch trước khi nạp (`Pre-Import Cleansing`):** Chuẩn hóa SĐT `E.164`, xử lý trùng lặp qua hàng đợi `Steward` (`M01`), xử lý hồ sơ nhân viên đã nghỉ việc nhưng còn đứng tên khách/task cũ (`M14-F06`).
  3. **Điểm cắt dữ liệu dở dang (`Cutover Cutoff Rule`):** Chỉ nạp các Hợp đồng/Deal/Task **đang còn mở (`Active / In-flight`)** kèm số dư đầu kỳ (`Opening Balance`), hay nạp cả lịch sử đã đóng (nạp lịch sử phải tắt cờ kích hoạt tự động hóa `M04` và thông báo `M24` để không spam khách/nhân viên)?
  4. **Miễn trừ hợp lệ có kiểm soát:** Bản ghi lịch sử thiếu trường bắt buộc mới thì gắn cờ `legacy_imported = true` ra sao để không kẹt import nhưng vẫn bắt bổ sung đủ khi chuyển bước tiếp theo?

### 1.3. Nhóm Thí điểm & Chạy Song song Đối soát (`Pilot Cohort & Parallel Run`)
- **Pilot Cohort:** Chỉ định rõ nhóm dùng thử đầu tiên (ví dụ: `SOLO_PILOT` 1 người $\rightarrow$ 1 nhóm Sales 5 người ở Chi nhánh 1 trước khi mở toàn công ty).
- **Parallel Run:** Quy định số ngày/kỳ phải chạy song song với bảng theo dõi cũ và tiêu chí khớp số liệu (đặc biệt bắt buộc đối soát **2 kỳ lương** với `SL11` theo [ROADMAP.md](../../../../03-planning/ROADMAP.md#L64) và đối soát sổ thu/phân bổ với `SL05` trước khi ngừng hẳn file Excel).

### 1.4. Kịch bản Quay lui Nghiệp vụ khi Sự cố (`Business Rollback & Data Reconciliation`)
- Tắt Feature Flag (`M23-F09`) chỉ khóa giao diện/luồng mới chứ **không tự hoàn tác dữ liệu đã ghi vào DB** (`INV-15`). Do đó phải chỉ rõ:
  - Nếu bật `SLxx` chạy thật 2–3 ngày rồi gặp lỗi nghiêm trọng phải tắt cờ quay về quy trình cũ: **Ai xuất danh sách giao dịch phát sinh trong 2–3 ngày đó ra đối soát? Các lệnh đang nằm dở trong Outbox (`M19` / `M23-F12`) được đóng băng/xả an toàn như thế nào để không gửi bù bất ngờ khi bật lại?**
  - Đầu mục tài liệu hướng dẫn thao tác ngắn (`SOP 1 trang theo vai trò`) cần chuẩn bị trước ngày bật cờ.
