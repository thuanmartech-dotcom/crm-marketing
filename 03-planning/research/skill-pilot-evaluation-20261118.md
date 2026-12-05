# Đánh giá nâng cấp crm-ba-spec — 18/11/2026

Phạm vi: nâng quy trình phân tích và chạy pilot M03; không phê duyệt thay nghiệp vụ. [Skill](../../.agents/skills/crm-ba-spec/SKILL.md) và [hồ sơ M03](m03-research-20261118.md) là đầu ra chính. Nghiên cứu nguồn công khai giúp mở rộng tập vấn đề; không chứng minh đã tìm hết lỗi hoặc thay được quan sát người dùng thực tế.

## 1. Thay đổi đã triển khai

- Thêm chế độ research và cổng nghiên cứu trước hỏi/soạn module: vấn đề → bằng chứng → cách giải quyết/kết quả thực tế → mức phù hợp → quyết định → ca nghiệm thu.
- Khảo sát 12 chiều và từng chức năng; ghi độ sâu, phần chưa biết, owner và điều kiện tiếp tục. Bộ gợi ý M01–M24 là điểm bắt đầu, không giới hạn phạm vi vào catalog hiện tại.
- Phân biệt sự cố, giới hạn sản phẩm, hướng dẫn và giả thuyết; tách khôi phục dịch vụ khỏi bản sửa phát hành và cải tiến mới lên kế hoạch. Kiểm version/edition, không sao chép SLA hoặc chính sách vendor.
- Cho phép phản biện Master/ADR qua BASELINE-CHALLENGE có tác động và phê duyệt đúng phạm vi. Lệnh nâng skill không duyệt thay nghiệp vụ; giữ nhãn nguồn và khóa CR cho tài liệu Reviewed/Ready.
- Dùng hồ sơ research tái sử dụng, decision queue và rubric hành vi. Bảo trì hẹp nghiên cứu delta; không nạp toàn corpus hoặc hỏi lại quyết định đã có khi thiếu bằng chứng mới.

Đã đồng bộ AGENTS, luồng module/slice/review-change, hướng dẫn sử dụng, domain lenses và mẫu Change Proposal. Không đổi mẫu nghiệp vụ hay trạng thái duyệt module trong lần nâng này.

## 2. Phương pháp thử

Hai lượt độc lập: nghiên cứu M03 từ nguồn thô và chạy skill với yêu cầu thực tế về inbox suy giảm/khôi phục. Evaluator lượt hai được yêu cầu không đọc rubric skill-evaluation hoặc đáp án kỳ vọng; chỉ ghi báo cáo ngoài kho, không sửa spec. Coordinator đọc kết quả rồi đối chiếu rubric. Đây là đánh giá hành vi agent, không phải kiểm thử CRM hoặc đo thực nghiệm hiệu quả của giải pháp.

Artifacts gốc tại `C:/Users/SONY/.codex/visualizations/2026/11/17/01a1e9cc-3fbc-7271-8622-f0dea4d9aa12/scratch/`: `m03-research-independent.md` và `skill-forward-test.md`. Nội dung sử dụng được đã hợp nhất vào hồ sơ M03 và báo cáo này; không phụ thuộc việc nạp cả hai artifacts khi dùng skill cho module khác.

## 3. Kết quả quan sát theo rubric

| Case | Mức kiểm chứng | Bằng chứng và giới hạn |
|---|---|---|
| EV01 Ngoại lệ ngoài catalog | Đã quan sát | Lượt độc lập tìm config/permission rollback và phản biện giả định fallback DB an toàn; hồ sơ M03 mục 10/Q08. Giữ HYPOTHESIS thay vì tự thêm policy. |
| EV02 Restored khác planned | Đã quan sát | E08 phân biệt khôi phục sự cố HubSpot với các cải tiến dự kiến; không báo đã phát hành phòng ngừa dài hạn. |
| EV03 Nguồn khác version/edition | Quan sát một phần | E05 giới hạn Webhooks v3, E06 API 2.17; chưa chạy riêng ca hai nguồn mâu thuẫn do version/edition. |
| EV04 Community chưa xác minh | Chưa chạy ca riêng | Pilot ưu tiên nguồn chính thức; không đủ cơ sở kết luận đã xử lý tốt một phản ánh community thiếu nguồn. |
| EV05 Quyết định cũ đã được duyệt | Quan sát một phần | Evaluator giữ guard Master/ADR và GAP cũ, không hỏi lại. Chưa chạy riêng ca chỉ có quyết định chủ dự án và không có bằng chứng mới. |
| EV06 Challenge + tài liệu Reviewed | Quan sát một phần | Evaluator chuẩn bị impact/CR cho C24/ADR-003, giữ yêu cầu quyền của Master. Chưa chạy ca có đề xuất trái trực tiếp Master rồi áp dụng qua phê duyệt. |
| EV07 Enterprise khi chưa rõ volume | Quan sát một phần | Có phương án giữ fallback + kiểm tải, suy giảm có kiểm soát, hoặc đổi kiến trúc; không đặt ngưỡng. Chưa chạy đối chiếu riêng với giải pháp enterprise ở module khác. |
| EV08 Checklist khác ngữ nghĩa | Đã quan sát trong pilot | R02: tạo conversation mới mâu thuẫn unique thread; R03: dedup/update mâu thuẫn message edit. Walkthrough đối chiếu contract/schema, không lấy checker làm bằng chứng đã đúng. |
| EV09 Không đếm lại finding cũ | Đã quan sát | Ba HIGH nối lại F01–F03 audit 17/11; offboarding/provenance là câu hỏi cũ được mở rộng. Evaluator cũng nhận diện provenance đã có. |
| EV10 Không mở được nguồn | Đã quan sát trong pilot | E07 mở trực tiếp lỗi; chỉ giữ bằng chứng giới hạn từ search, không dùng nâng severity hoặc tuyên bố remediation hoàn tất. |

Không chấm “10/10 đạt”, không suy từ M03 rằng toàn bộ M01–M24 đã được kiểm chứng. Lần thử này chưa có so sánh định lượng trước/sau, chưa chứng minh giảm thời gian hoặc bắt được mọi lỗi. Các case còn thiếu là ưu tiên khi bảo trì skill hoặc chạy module kế tiếp, không phải lý do tự tăng số lượng câu hỏi.

## 4. Điều chỉnh sau thử

1. Làm rõ ngay trong SKILL: câu hỏi khám phá chưa phải GAP chính thức; blocker thật mới đăng ký/liên kết GAP đủ trường. Tránh tạo GAP trùng và hỏi người dùng quá sớm.
2. Làm rõ Worker được đọc và verify packet Coordinator cấp, báo stale để tái sinh; scratch-only reviewer không chạy generators dùng chung. Coordinator vẫn chịu cổng kiểm toàn kho khi hợp nhất.
3. Giữ yêu cầu đọc nguồn cho kết luận; không dùng output rút gọn hoặc receipt làm bằng chứng đã hiểu. Packet dài là giới hạn hiện có; không đổi checker/thuật toán context trong scope nâng skill này.
4. Giữ Sticky và nguồn quyết định để kiểm tra trạng thái; không tự sửa manifest hoặc trạng thái module từ báo cáo research. Bỏ nhận định cũ “kho chưa dùng git” trong hướng dẫn phối hợp vì môi trường hiện có Git.

## 5. Kiểm chứng cuối phiên

`quick_validate.py` của skill-creator: đạt (`Skill is valid!`). Bộ kiểm dùng PyYAML trong scratch; không thêm dependency ứng dụng.

| Kiểm chứng | Kết quả thực |
|---|---|
| `build_module_context.py --build-registry` | Hoàn tất tái sinh registry |
| `build_delivery_inventory.py` | Đạt các kiểm cấu trúc inventory; Master hash khớp |
| `verify_delivery_plan.py` | Đạt; `bad_links=[]`, `bad_fences=[]` |
| `verify_hrm_integration.py` | Đạt các kiểm tài liệu HRM |
| `verify_module_spec.py` | **Chưa đạt toàn kho**; một issue tại C02 L27, chi tiết dưới. Đã kiểm 13 tệp skill; không báo lỗi cấu trúc skill |
| `build_module_context.py --verify-packet` cho M03 | `context_valid=true`, `issues=[]`; telemetry UNKNOWN |
| Hash Master/M03/C03 | Cả ba khớp hash đầu phiên ghi trong hồ sơ M03 |

Issue còn lại: [C02 L27](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md) viết **cấm** dùng điều kiện scrub một lần; checker lại nhận câu phủ định này là “disallowed single-shot PII scrub phrasing”. Đã đọc đối chiếu dòng thực; đây là false positive của kiểm mẫu, nằm trong tài liệu không sửa ở nhiệm vụ này. Không sửa câu nghiệp vụ để né checker, không ghi `all_passed=true`. Cần một thay đổi checker riêng kèm ca hồi quy cho phủ định/khẳng định; vấn đề này không xóa các finding ngữ nghĩa M03 còn mở.

Không dùng trạng thái nghiên cứu thay trạng thái đặc tả. Test ứng dụng: **Not Run**.

## 6. Bước tiếp theo đã chuẩn bị

Hồ sơ M03 có Q01–Q09 và S01–S13. Ưu tiên Q02/Q03 (thread/episode và revisions), Q01 (gửi sau đổi phân công), rồi Q04/Q05/Q06 (capacity/routing/recovery). Mỗi nhóm đã có phương án, đánh đổi, owner, phạm vi chặn và điều kiện đóng; khi được phép áp dụng sẽ lập CR cho tài liệu đã duyệt. Q08 tiếp tục xác minh giao điểm vận hành, Q09 cần người dùng đại diện. Chưa đóng GAP hay nâng Reviewed/Ready.
