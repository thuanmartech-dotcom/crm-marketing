# Playbook Chế độ `raid-and-aging`: Quản trị Rủi ro Đối tác, Quy mô Tải & Tuổi nợ Đường găng

Dùng khi cần rà soát các yếu tố có thể làm dự án CRM trễ hạn hoặc tắc nghẽn khi triển khai thực tế dù câu chữ đặc tả đã viết đầy đủ.

---

## 1. Phân định Rạch ròi 3 Sổ Quản trị Dự án

1. **[RAID.md](../../../../03-planning/RAID.md) (`Risks, Assumptions/Sizing, Issues, External Dependencies`):**
   - Dành cho rủi ro bên ngoài đặc tả: chính sách API Zalo/Meta/Pancake thay đổi, tiến độ ký DPA pháp lý, rủi ro nhân sự bỏ phần mềm quay về Excel, lệch đồng bộ điều phối giữa các Wave, và **Giả định Quy mô Tải (`Sizing Assumptions`)**.
2. **[GAPS.md](../../../../03-planning/GAPS.md) (`Open Spec & Policy Parameters`):**
   - Mục `## 0` ở đầu tệp theo dõi **Tuổi nợ Quyết định & Đường găng theo Slice (`Decision Aging & Critical Path`)**.
   - Bảng `Gap log hành động` giữ đủ 7 trường phân loại cho từng tham số mở (`GAP-*`, `O01..08`, `W-O*`, `P-O*`, `H-O*`).
3. **`Blocking Register` trong `03-planning/modules/Mxx-COMPLETION-PLAN.md`:**
   - Theo dõi các điểm chặn tức thời của riêng 1 module đang bóc tách dở.

---

## 2. Quy trình Quét & Xếp hạng Ưu tiên Quyết định (`Decision Aging Triage`)

Khi được gọi ở chế độ `raid-and-aging`:

1. **Quét Toàn bộ Điểm Chặn Hiện hữu:**
   - Đọc [RAID.md](../../../../03-planning/RAID.md), [GAPS.md](../../../../03-planning/GAPS.md), [active-task.json](../../../../03-planning/agent/active-task.json) và các tệp `03-planning/waves/WAVE-*-PLAN.md` / `03-planning/modules/*-COMPLETION-PLAN.md` đang mở.
2. **Phân nhóm theo 3 Mức Độ Khẩn cấp Đường găng:**
   - **Mức P0 — Nghẽn Tức thời (`Immediate Spec / Next-Module Blocker`):** Các mục có `Chặn thiết kế = Có` hoặc phụ thuộc chưa chốt làm kẹt ngay module tiếp theo trong Wave hiện tại $\rightarrow$ **Đẩy lên đầu phiên `/grill-me` với Chủ dự án**.
   - **Mức P1 — Nghẽn Mở khóa Code Lát cắt Gần nhất (`Near-Term Stage-Gate Blocker`):** Các mục có `Chặn triển khai = Có` trên `SL00`, `SL01`, `SL02`, `SL03` (ví dụ `GAP-02` chọn stack, `GAP-M16-07` xóa đồng thời, PoC kênh ngoài) $\rightarrow$ **Gán rõ người chịu trách nhiệm (Tech Lead / Finance / Privacy) và mốc Wave phải đóng**.
   - **Mức P2 — Tham số Cấu hình Vận hành khi Go-Live (`Operational Tuning Gate`):** Các mục chỉ có `Chặn kích hoạt = Có` và đã có cơ chế `Fail-Closed` / `Safe Default` an toàn $\rightarrow$ **Gom xuất Phiếu hỏi Phòng ban (`Luồng C` của `crm-ba-spec`), không làm phiền Chủ dự án trong lúc đang thiết kế luồng**.
3. **Kiểm toán Ngân sách Quy mô Tải (`Sizing Sanity Check`):**
   - Đối chiếu các cơ chế kỹ thuật đề xuất với bảng `Sizing Assumptions` trong `RAID.md`: nếu một giải pháp đòi hỏi hạ tầng vận hành vượt quá quy mô `~45` user nội bộ / `2` chi nhánh mà chưa có bằng chứng tải thực tế, ghi nhận cảnh báo vào `RAID.md` để Chủ dự án quyết định giữ đơn giản cho MVP hay đầu tư sớm.
4. **Cập nhật & Kiểm chứng:**
   - Cập nhật bảng đường găng tại Mục `## 0` của `GAPS.md` và `RAID.md`, sau đó chạy bộ kiểm chứng toàn kho theo Mục 4 của [SKILL.md](../SKILL.md).
