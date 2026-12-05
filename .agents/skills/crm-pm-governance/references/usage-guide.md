# Hướng dẫn Sử dụng Nhanh Skill `crm-pm-governance` & Phân vai với `crm-ba-spec`

Tài liệu này giúp Chủ dự án gọi đúng skill cho từng giai đoạn điều hành dự án CRM mà không bị chồng chéo giữa vai **PM (Quản trị tổng thể)** và vai **BA (Đặc tả chi tiết)**.

---

## 1. Sơ đồ Phối hợp Chuẩn trong Thực tế Dự án

```mermaid
flowchart TD
  A["1. Hoàn thành bóc tách nháp 1 cụm/Wave bằng crm-ba-spec"] --> B["2. Chạy crm-pm-governance (wave-audit) rà soát toàn Wave"]
  B --> C["3. Chủ dự án chạy /grill-me dựa trên Báo cáo Kiểm toán để chốt 1 lượt"]
  C --> D["4. Gọi crm-ba-spec mở CR / cập nhật Draft & ghi nhận vào MASTER-DELTA-QUEUE.md"]
  D --> E{"Đến mốc lớn cuối cụm Wave / trước Stage-Gate?"}
  E -- "Chưa đến mốc" --> A
  E -- "Đến mốc lớn" --> F["5. Gọi crm-pm-governance (master-sync / stage-gate)"]
```

---

## 2. Các Câu lệnh (Prompt) Mẫu Thường Dùng Nhất

### A. Tổng rà soát lại toàn bộ Wave 1 & Wave 2 trước khi chạy `/grill-me` *(Dùng ngay ở bước tiếp theo)*
> `Dùng skill crm-pm-governance chế độ wave-audit kiểm tra và rà soát lại toàn bộ Wave 1 (M14, M16, M19, M20, M23, M24, SL01) và Wave 2 hiện có (M01, M02, M03 + giao điểm chờ M13) theo chính sách phân tầng rủi ro. Xuất báo cáo tổng hợp tại 03-planning/audits/ kèm danh sách câu hỏi ưu tiên để tôi chạy /grill-me, chưa sửa vào 02-specs/ vội.`

### B. Kiểm tra Rủi ro Đối tác Ngoài & Lọc các `GAP-*` Đang Làm Nghẽn Đường găng
> `Dùng skill crm-pm-governance chế độ raid-and-aging rà soát lại RAID.md và GAPS.md, chỉ ra những GAP nào đang chặn trực tiếp SL01, SL02, SL03 cần tôi chốt gấp nhất.`

### C. Hợp nhất các Bổ sung Quan trọng Ngược về Tài liệu Gốc `Master` (`v1.9 → v2.0`)
- **Kiểm tra khô trước (an toàn 100%, không sửa tệp):**
  > `Dùng skill crm-pm-governance chế độ master-sync kiểm tra MASTER-DELTA-QUEUE.md và chạy sync_master_baseline.py --dry-run xem nếu nâng lên Master v2.0 thì chạm những tệp nào.`
- **Khi bạn chính thức ra lệnh hợp nhất lên `Master v2.0`:**
  > `Tôi phê duyệt hợp nhất các mục MDQ-01..05 trong MASTER-DELTA-QUEUE.md lên Master v2.0 (mã quyết định CR-202611XX-MASTER-V2). Hãy dùng crm-pm-governance chế độ master-sync lưu archive v1.9, cập nhật Master v2.0, đồng bộ SHA-256 và chạy đủ 5 lệnh kiểm chứng toàn kho.`

### D. Lập Kịch bản UAT Liên Phòng ban, Chạy Song song & Quay lui cho 1 Slice
> `Dùng skill crm-pm-governance chế độ cutover-and-uat lập kịch bản Day-in-the-Life UAT, kế hoạch chuyển đổi dữ liệu đang sống, chạy song song và quay lui nghiệp vụ cho SL02.`

### E. Thẩm định Mở khóa Từ `Documentation-Only` sang `Coding` cho `SL00` / `SL01`
> `Dùng skill crm-pm-governance chế độ stage-gate thẩm định 4 chốt xem SL01 đã đủ điều kiện mở khóa sang giai đoạn Coding chưa, xuất biên bản Go/No-Go tại 03-planning/gates/.`

---

## 3. Phân biệt Nhanh Khi Bạn Phân Vân Giữa 2 Skill

- Gọi **`crm-ba-spec`** khi câu lệnh nhắm vào **1 Module cụ thể (`Mxx`)**, **1 Contract (`Cxx`)**, **nghiên cứu bài học sâu cho 1 module**, **xuất phiếu hỏi phòng ban (`Luồng C`)**, hoặc **viết/áp dụng 1 `CR-*` sửa đặc tả**.
- Gọi **`crm-pm-governance`** khi câu lệnh nhắm vào **toàn cảnh 1 hoặc nhiều Wave**, **đồng bộ ngược về `00-master/`**, **rủi ro đối tác/quy mô tải (`RAID`)**, **tuổi nợ quyết định đường găng**, **kịch bản UAT/Pilot/Rollback vận hành**, hoặc **cổng chuyển sang giai đoạn lập trình (`Stage-Gate`)**.
