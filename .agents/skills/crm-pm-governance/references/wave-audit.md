# Playbook Chế độ `wave-audit`: Tổng Rà soát Đa Wave theo Phân tầng Rủi ro

Dùng khi Chủ dự án yêu cầu kiểm tra tổng thể chất lượng BA & PM của cả một hoặc nhiều Wave (ví dụ: rà soát toàn bộ **Wave 1 + Wave 2** trước khi mở phiên `/grill-me` chốt quyết định và đi tiếp sang module mới).

---

## 1. Nguyên tắc Cốt lõi: Read-Only Audit & Hồi tố Phân tầng (`Risk-Based Retrofit`)

1. **Không sửa trực tiếp vào `02-specs/` trong lúc Audit:** Chế độ `wave-audit` chỉ đọc, đo đạc, đối chiếu và xuất **1 Báo cáo Kiểm toán Tổng hợp** tại `03-planning/audits/wave<X>-ba-pm-audit-YYYYMMDD.md` để Chủ dự án nhìn toàn cảnh trước khi chạy `/grill-me`.
2. **Chính sách Hồi tố Phân tầng theo Rủi ro Nghiệp vụ (Tránh bới việc hình thức):**
   - **Nhóm A — Module Người dùng Cuối Trực tiếp Hàng ngày (`User-Facing Business Modules` — ví dụ `M16`, `SL01`, `M01`, `M02`, `M03`, `M07–M13`, `M15`, `M21`, `M22`):**
     - Soi đủ **100% chuẩn BA v2 & User Flow 2 tầng**:
       1. Có `UF-Mxx-01` tổng quan phân vai + `UF-Mxx-02..NN` cho nhánh ngoại lệ phức tạp, bảo toàn `Draft` và người gỡ kẹt chưa? (Chạy thử `verify_module_spec.py --file <path> --require-user-flow --require-ba-v2` để lấy danh sách khuyết cấu trúc).
       2. Đã có **Ma trận Phân quyền & Che trường nhạy cảm (`Role × Action × Scope × Field Masking`)** rõ cho từng vai chưa, hay mới ghi `<Role / Grant>` chung chung?
       3. Có **Ma sát UX (`Progressive Disclosure`)** bắt nhập quá nhiều trường ở bước đầu gây nguy cơ nhân viên bỏ ra dùng Excel/Zalo ngoài luồng không?
       4. Đã đặc tả **Biểu mẫu/Mẫu tin nhắn (`Templates & Merge Variables`)** và **Quy tắc Dữ liệu Đang Chạy Sống (`In-flight Business Cutover`)** chưa?
       5. Thuật ngữ và công thức có khớp tuyệt đối với [GLOSSARY.md](../../../../01-architecture/GLOSSARY.md) không?
   - **Nhóm B — Module Hạ tầng & Nền tảng Hệ thống đã ổn định (`Platform/Infra Modules` — ví dụ `M14`, `M19`, `M20`, `M23`, `M24`):**
     - **Tuyệt đối không bắt viết lại hình thức** chỉ để điền chữ `N/A` vào bảng Biểu mẫu hay Cutover!
     - Chỉ soi **4 điểm thực chất**: (a) Có lỗ hổng nào chặn trực tiếp các module Nhóm A không? (b) Có chỗ nào thiết kế quá tay (`Over-engineering`) so với quy mô tại [RAID.md](../../../../03-planning/RAID.md) không? (c) Quyết định kiến trúc/nghiệp vụ nào cần trích xuất đưa vào [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md)? (d) Rủi ro đối tác/hạ tầng nào cần đưa vào `RAID.md` hoặc cập nhật đường găng đầu [GAPS.md](../../../../03-planning/GAPS.md)?

---

## 2. Quy trình Thực thi Song song An toàn Context (`Coordinator + Research Subagents`)

Để quét 6–10 module cùng lúc mà không chạm ngưỡng Đèn Vàng/Đỏ (`170k–210k` tokens):

1. **Bước 1 — Coordinator Grounding & Quét Máy Tự động:**
   - Đọc [active-task.json](../../../../03-planning/agent/active-task.json), phần Sticky đầu [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md), [DECOMPOSITION-PLAN.md](../../../../03-planning/DECOMPOSITION-PLAN.md), [02-specs/README.md](../../../../02-specs/README.md), [GLOSSARY.md](../../../../01-architecture/GLOSSARY.md), [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md), [RAID.md](../../../../03-planning/RAID.md) và mục `## 0` của [GAPS.md](../../../../03-planning/GAPS.md).
   - Đối chiếu ngay xem **các tệp thực tế trên đĩa trong `02-specs/modules/` và `02-specs/contracts/` có khớp 1-1 với trạng thái khai báo trong `active-task.json`, `02-specs/README.md` và `DECOMPOSITION-PLAN.md` không** (`INV-28`).
   - Chạy kiểm tra thử nghiệm có gắn cờ trên từng file Nhóm A (ghi kết quả tạm ra `<ArtifactDir>/scratch/`, không làm hỏng evidence chuẩn cuối phiên).
2. **Bước 2 — Chia Cụm Phóng Subagent `research` (Tối đa 2–3 Module / Subagent):**
   - Mỗi Subagent `research` (chỉ đọc) nhận đúng phạm vi cụm của mình (ví dụ Cụm 1: `M14 + M20`; Cụm 2: `M19 + M23 + M24`; Cụm 3: `M16 + SL01`; Cụm 4: `M01 + M02 + M03` + giao điểm chờ `M13`).
   - Subagent ghi báo cáo chi tiết vào `<ArtifactDir>/scratch/wave-audit-<cum>.md` (**ngoài kho**) và chỉ trả tóm tắt **`< 1.500` ký tự** về Coordinator.
3. **Bước 3 — Coordinator Hợp nhất & Xuất Báo cáo Kiểm toán Chuẩn:**
   - Tạo tệp `03-planning/audits/wave<pham-vi>-ba-pm-audit-YYYYMMDD.md` theo cấu trúc 6 phần:
     1. **Tổng quan Sức khỏe & Lệch Đồng bộ Kho (`Manifest / Registry / File Drift`).**
     2. **Bảng Chấm điểm Phân tầng Từng Module** (`Trạng thái hiện tại | Độ phức tạp S/M/L/XL | Lỗ hổng Thực chất Nhóm A/B | Mức ưu tiên xử lý`).
     3. **Phát hiện Chi tiết Cần Xử lý ở Tài liệu Đã `Reviewed` (Phải đi qua `CR-*` gom gọn)** vs **Ở Tài liệu Đang `Draft` (Cập nhật trực tiếp trước khi ký `Reviewed`)**.
     4. **Danh mục Đề xuất Đưa vào Hàng đợi `MASTER-DELTA-QUEUE.md` & `RAID.md`.**
     5. **Cảnh báo `Over-engineering` & Đề xuất Cắt gọn Phạm vi (`MVP Thin-Slice` vs `Deferred P1/P2`).**
     6. **Danh sách Câu hỏi Quyết định Ưu tiên (`Grill-Me Decision Agenda`)** — sắp xếp theo đúng thứ tự phụ thuộc để Chủ dự án chạy `/grill-me` chốt một mạch ngay sau đó.
4. **Bước 4 — Chạy lại Kiểm chứng Toàn kho:**
   - Bảo đảm tệp báo cáo mới tạo trong `03-planning/audits/` không có link hỏng hay bảng sai chuẩn theo Mục 4 của [SKILL.md](../SKILL.md).
