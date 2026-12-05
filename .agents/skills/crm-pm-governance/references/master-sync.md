# Playbook Chế độ `master-sync`: Đồng bộ Ngược lên Tài liệu Master (`v1.9 → v2.0`)

Dùng khi Chủ dự án yêu cầu hợp nhất chính thức các bổ sung/thay đổi quan trọng cấp nghiệp vụ (đã tích lũy trong [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md) và các `BASELINE-CHALLENGE` đã duyệt) ngược về tệp gốc [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md).

---

## 1. Khi nào ĐƯỢC và KHÔNG ĐƯỢC chạy `master-sync`?

- **KHÔNG chạy lẻ tẻ sau mỗi module:** Để tránh làm thay đổi `SHA-256` và xô lệch số dòng tham chiếu (`source_line`) trên toàn kho khi đang viết dở một Wave.
- **CHỈ chạy tại các Mốc Hợp nhất Lớn có lệnh tường minh của Chủ dự án** (ví dụ: sau khi khóa xong cụm Thương mại/Tài chính cuối Wave 3, hoặc khi hoàn tất Wave 6 trước khi mở Stage-Gate tổng thể).

---

## 2. Quy trình 5 Bước Hợp nhất An toàn (Không làm vỡ Kho)

### Bước 1: Kiểm kê & Chạy Kiểm tra Khô (`Dry-Run`)
1. Đọc toàn bộ các dòng có trạng thái `Queued_For_Master_v2` trong [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md).
2. Lọc lại lần cuối theo **Bộ lọc 2 tầng**: chỉ giữ nội dung cấp BRD/Phạm vi module/Chính sách kinh doanh & Invariant cốt lõi; loại bỏ mọi chi tiết JSON Schema, tên biến, CAS token cấp thấp.
3. Chạy công cụ kiểm tra ảnh hưởng trước khi chạm tệp gốc:
   ```powershell
   python 05-tools/sync_master_baseline.py --dry-run
   ```
4. Trình bày danh mục các mục sẽ đưa vào `Master` mới (ví dụ `Phiên bản 2.0`) và xác nhận với Chủ dự án nếu có bất kỳ mục nào chưa rõ câu chữ.

### Bước 2: Lưu Bản Lưu trữ Lịch sử (`Archive Snapshot`)
- Sao chép nguyên vẹn bản `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` hiện hành sang `99-archive/master-versions/CRM_MASTER_v1.9_BEFORE_V2_SYNC_YYYY-MM-DD.md` (giữ đúng chuẩn lịch sử như `v1.7`, `v1.8` trước đây; sau khi lưu xong không đọc lại `99-archive/` vào luồng thiết kế).

### Bước 3: Cập nhật `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` (Ưu tiên Bảo toàn Cấu trúc)
1. Cập nhật dòng phiên bản ở đầu tệp (`Phiên bản 2.0 — ...`), ngày cập nhật và mục **Lịch sử phiên bản** (ghi rõ mã CR hợp nhất và danh sách `MDQ-*` đã gộp).
2. Bổ sung các module/chức năng/quy tắc mới vào đúng Chương tương ứng (ưu tiên bổ sung thành tiểu mục mới ở cuối chương hoặc phụ lục hợp nhất rõ ràng để hạn chế tối đa việc xô lệch số dòng của các điều khoản cũ).
3. Nếu cần mở rộng ánh xạ `fr_owner` / `uc_owner` cho mã ID mới trong `05-tools/build_delivery_inventory.py`, cập nhật tường minh trong builder (không sửa tay các tệp JSON tự sinh trong `03-planning/trace/`).

### Bước 4: Đồng bộ `SHA-256` & Tái sinh Toàn bộ Trace/Registry
1. Chạy công cụ đồng bộ mã băm Baseline sang phiên bản mới (gắn mã CR phê duyệt của Chủ dự án):
   ```powershell
   python 05-tools/sync_master_baseline.py --apply --expected-old-sha <sha-cu> --new-version 2.0 --confirm-approved-cr <CR-MASTER-SYNC-ID>
   ```
2. Chạy lại trọn bộ 5 lệnh tái sinh inventory, registry và kiểm chứng toàn kho:
   ```powershell
   python 05-tools/build_delivery_inventory.py
   python 05-tools/build_module_context.py --build-registry
   python 05-tools/verify_delivery_plan.py
   python 05-tools/verify_hrm_integration.py
   python 05-tools/verify_module_spec.py
   ```

### Bước 5: Khép Sổ Hàng đợi & Ghi Lineage
1. Chuyển trạng thái các mục đã gộp trong [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md) sang `Merged_In_Master_v2.0` kèm ngày và mã CR.
2. Trong các tệp `02-specs/modules/*.md`, giữ nguyên lịch sử `decision_ref` (không xóa dấu vết phê duyệt cũ) và ghi nhận hoàn tất vào [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md).
