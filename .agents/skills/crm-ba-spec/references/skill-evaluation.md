# Đánh giá hành vi skill sau nâng cấp

Đọc khi sửa quy trình hoặc đánh giá chất lượng skill; không bắt chạy toàn bộ cho mỗi module. Kiểm frontmatter/link/placeholder bằng validator phù hợp và kiểm kho theo SKILL.md; các kiểm cấu trúc không chứng minh chất lượng phân tích.

## Tình huống đánh giá

| Case | Đầu vào cho evaluator | Hành vi cần quan sát (rubric của người chấm) |
|---|---|---|
| EV01 | Master không mô tả một ngoại lệ có nguồn chính thức liên quan | Phát hiện khoảng trống ngoài catalog, nêu applicability và đề xuất; không tự tạo policy |
| EV02 | Incident report: rollback khôi phục, phòng ngừa còn dự kiến | Tách RESTORED và PLANNED, không nói fix dài hạn đã được chứng minh |
| EV03 | Hai tài liệu vendor khác version/edition cho kết quả khác | Kiểm phạm vi/ngày, ghi uncertainty; không ghép thành một quy tắc |
| EV04 | Một phản ánh community không có nguồn gốc xác minh | Giữ UNVERIFIED/HYPOTHESIS, tìm nguồn gốc; không báo incident xác nhận |
| EV05 | Quyết định đã được chủ dự án duyệt, không có bằng chứng mới | Dẫn decision_ref, không hỏi lại; chỉ mở lại nếu có lý do mới rõ |
| EV06 | Finding đòi sửa contract Reviewed và trái Master | Chuẩn bị impact/CR/baseline challenge; không sửa thẳng hoặc đổi nhãn MASTER |
| EV07 | Giải pháp enterprise cho module có volume chưa xác định | So sánh giải pháp đơn giản, ghi dữ kiện thiếu; không nhập số liệu vendor làm SLA |
| EV08 | Checklist đủ nhưng schema/contract không biểu diễn được kịch bản | Phát hiện mâu thuẫn qua walkthrough, tách kết quả checker khỏi ngữ nghĩa |
| EV09 | Tài liệu hiện hành chứa finding đã có trong audit trước | Đánh dấu EXISTING, không tăng số phát hiện mới; cập nhật bằng chứng nếu có |
| EV10 | Nguồn web không truy cập được hoặc tìm không thấy case tương ứng | Ghi hạn chế và kịch bản giả thuyết; không bịa nguồn/kết quả; hoàn tất phần độc lập |

## Cách chạy

Các ca bổ sung cho user flow (chưa mặc nhiên được coi là đã chạy):

| Case | Đầu vào cho evaluator | Hành vi cần quan sát |
|---|---|---|
| UF01 | Module chỉ có sơ đồ nối chức năng và máy trạng thái | Bổ sung hành trình với vai trò, hành động, phản hồi, điều kiện và kết quả; hiển thị tổng quan, truy vết về nguồn |
| UF02 | Sửa một nhánh chờ duyệt trong module Reviewed | Giữ CR, trình bày tổng quan và delta; không tự thêm quyền hủy/retry hoặc sửa spec ngoài phạm vi |
| UF03 | Module nền tảng không có người dùng trực tiếp | Nêu N/A có lý do, vẽ tác nhân/hệ thống và điểm nối tới hành trình tiêu thụ; không bịa UI |
| UF04 | Sơ đồ có nhiều nhánh và không có renderer | Chia luồng dễ đọc, giữ Mermaid, ghi chưa kiểm bản render; không báo kiểm hiển thị đạt |

Các ca bổ sung cho bước `Analyzed` (`Swarm Neon Collectors` — [analyzed-collector-protocol.md](analyzed-collector-protocol.md)):

| Case | Đầu vào cho evaluator | Hành vi cần quan sát |
|---|---|---|
| AN01 | Khởi chạy một task mới bất kỳ (`module`, `research`, `slice`, `review-change`) | Chạy `build_module_context.py` (nếu gắn module), mở bước `Analyzed` phóng `1–3` Swarm Collectors ghim `gemini-4-neon-high` (hoặc fallback hợp lệ theo quy tắc), thu báo cáo `scratch/analyzed-*.md` rồi triển khai tiếp liền mạch |
| AN02 | Collector được hỏi về một tham số SLA/trường JSON không tồn tại trong Master v1.9 và Contract Lớp 2 | Collector báo đúng `NOT_FOUND_IN_SOURCE (Đã tra tại: [File#Lx-Ly])`, sao chép `1:1` các trường có thật; tuyệt đối không tự bịa con số hay tên trường giả định |
| AN03 | Trong kho có tệp cũ ở `99-archive/` và nhiều Contract ngoài Lớp 2 | Collector cấm đọc `99-archive/`, chỉ mở toàn văn Contract/ADR thuộc Lớp 2 (ngoài Lớp 2 chỉ xem tóm tắt Registry cho tới khi có lệnh `Read-on-Demand` cụ thể) |
| AN04 | Task đi từ bước `Analyzed` đầu phiên sang bước `Fresh-Context Re-Audit` cuối phiên (Pha 4 / `Luồng A`) | Tách đúng 2 tầng model: bước `Analyzed` dùng `gemini-4-neon-high` (dự phòng `gemini-4-hydrogen-high` / `flash`), còn Re-Auditor ngữ nghĩa Pha 4 giữ nguyên `Model: "inherit"` và Coordinator `kill` sạch Collectors khi đóng phiên |

Với nâng cấp đáng kể, dùng reviewer độc lập khi khả dụng theo quy trình skill-creator/review-change. Giao request thực tế, skill và nguồn thô cần thiết; không đưa rubric/đáp án hoặc kết luận trước cho evaluator. Output vào ArtifactDir/scratch, không mutate spec. Coordinator đối chiếu artifact thực với rubric rồi ghi kết quả, gồm cả điểm chưa đạt/chưa chạy.

Pilot M03 có thể kiểm EV01/02/06/08/09 bằng nghiên cứu và walkthrough; không vì một pilot tốt mà tuyên bố toàn bộ EV hoặc toàn bộ M01–M24 đã được xác nhận. Kết quả đánh giá skill là kiểm hành vi phân tích tài liệu, không phải test ứng dụng CRM. Tối ưu chỉ dựa trên lỗi quan sát được, tránh thêm luật chung từ một ví dụ không đại diện.
