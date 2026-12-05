# Mẫu hồ sơ nghiên cứu module

Lưu tại `03-planning/research/mxx-research-YYYYMMDD.md`. Chỉ giữ các trường có ý nghĩa; giá trị chưa biết ghi rõ Unknown. Mã E/F/Q/S dưới đây là ID cục bộ của hồ sơ, không thay FR/BR/UC/Test ID trong spec.

## 1. Manifest và kết luận phạm vi

- Module, ngày, yêu cầu được phép, phạm vi khảo sát/đào sâu và phần chưa làm.
- Baseline hash; phiên bản/hash tài liệu đích; packet path và kết quả verify; telemetry; W1 áp dụng/không áp dụng có lý do.
- Trạng thái: research_scope_complete / design_decisions_resolved / spec_validated / application_tests (Not Run).
- Kết luận: giữ/bổ sung/phản biện gì; không tự nâng trạng thái tài liệu nghiệp vụ.

## 2. Coverage

| Chiều D01–D12 | Chức năng | SCAN/DEEP | COVERED/PARTIAL/OPEN/N/A + lý do | Nguồn/finding/scenario | Còn thiếu/owner/điều kiện tiếp tục |
|---|---|---|---|---|---|

| Chức năng trong catalog | Luồng thường/ngoại lệ/phục hồi đã xét | Finding/scenario | Giới hạn |
|---|---|---|---|

## 2B. User flow hiện hành và nhánh đề xuất

Vẽ sơ đồ Mermaid `flowchart TD`/`LR` theo [user-flow.md](user-flow.md) (bọc nhãn `"..."`, không dùng `<br/>`) tách rõ hành trình baseline hiện hành và nhánh rủi ro/phương án đề xuất (`UF-Mxx-*`), nêu rõ Non-Disclosure, bảo toàn `Draft` và người gỡ kẹt. Điểm chờ chốt chưa thành GAP chính thức ghi `[DECISION-NEEDED: Qxx]` (không dùng `[OPEN-GAP]` trống). Không biến sơ đồ đề xuất thành hành vi đã duyệt.

## 3. Evidence register

| ID | URL/title, sản phẩm/edition/version | Ngày sự kiện/cập nhật/truy cập | Loại bằng chứng | Fact được nguồn hỗ trợ | Giải pháp và trạng thái/kết quả | Giới hạn |
|---|---|---|---|---|---|---|

Ghi search log gọn: chủ đề, nguồn đã mở, phần không tìm được bằng chứng. Trích dẫn ngắn, ưu tiên diễn giải; không sao chép toàn trang. Không biến kế hoạch tương lai thành fix đã triển khai.

## 4. Findings và lựa chọn

Mỗi finding ghi:

- ID; chức năng/chiều; mức tác động và lý do (tách khỏi độ tin cậy).
- `NEW / EXISTING / HYPOTHESIS`; dẫn finding cũ nếu trùng.
- Tình huống kích hoạt → hậu quả → nguyên nhân đã biết/chưa biết.
- Evidence IDs + nguồn nội bộ file:line/section; tách fact khỏi suy luận.
- Applicability: DIRECT/ADAPTED/NOT_APPLICABLE/NEEDS_VALIDATION + bối cảnh.
- Disposition: KEEP/EXTEND/CHALLENGE/DEFER/NOT_APPLICABLE.
- Phương án thực tế, đánh đổi, khuyến nghị có căn cứ; thay đổi Master hay chỉ chi tiết hóa?
- Quyết định/GAP/CR liên quan; tình trạng phê duyệt; owner; phạm vi chặn.
- Scenario IDs; nơi dự kiến cập nhật rule/contract/test khi được duyệt.

## 5. Decision queue

| ID | ANSWERED/DECISION_NEEDED/RESEARCH_NEEDED/DEFERRED/N/A | Tình huống/câu cần chốt | Phương án và đánh đổi | Khuyến nghị/căn cứ | Owner, phạm vi chặn, điều kiện đóng | Finding/decision_ref |
|---|---|---|---|---|---|---|

Liên kết GAP có sẵn; chỉ tạo GAP mới khi đã xác định là thiếu nghiệp vụ chính thức cần tracking. Câu hỏi trong nghiên cứu không tự tạo policy hoặc thay trạng thái GAP.

## 6. Kịch bản dự kiến (ứng dụng Not Run)

| ID | Finding/decision | Tiền điều kiện | Hành động/thứ tự sự kiện | Kết quả quan sát được hoặc lựa chọn còn chờ | Target rule/contract/test | Actual |
|---|---|---|---|---|---|---|

Đừng ghi hành vi đang đề xuất như expected oracle đã được phê duyệt. Tách rõ ca đúng, ca bị từ chối và phục hồi. Ghi kết quả walkthrough tài liệu riêng với kết quả chạy phần mềm.

## 7. Review, giới hạn và bước tiếp

- Ai/cơ chế rà độc lập, nguồn được đưa, findings tiếp thu/bác bỏ và lý do.
- Các chiều/nguồn/kịch bản chưa khảo sát; rủi ro còn lại, người xử lý và điều kiện mở lại.
- Kết quả từng checker tài liệu; không lấy checker đạt để đóng finding ngữ nghĩa.
- Bước tiếp theo cụ thể và phạm vi cần quyết định; điều kiện nghiên cứu lại.
