# Phản biện baseline và thay đổi có kiểm soát

Master là baseline nghiệp vụ hiện hành, không phải bằng chứng rằng mọi lựa chọn đều tối ưu hoặc đầy đủ. Agent có trách nhiệm tìm phản ví dụ trong phạm vi công việc. Một nguồn vendor không có thẩm quyền ghi đè quyết định dự án.

## Phân luồng phát hiện

| Loại | Cách xử lý |
|---|---|
| Spec lệch quy định rõ trong Master | Dẫn nguồn và sửa trong phạm vi đã được phép; tài liệu Reviewed/Ready cần CR |
| Master chưa nói tới *(chi tiết SRS/kỹ thuật)* | Ghi đề xuất chi tiết hóa; không bịa source ID, KPI, chính sách; giữ `[PROPOSED]` tại `02-specs/`, không đẩy lên Master |
| Master chưa nói tới *(bổ sung trọng yếu cấp BRD / thêm module / chính sách cốt lõi)* | Giữ `[PROPOSED]` kèm `decision_ref` tại `02-specs/`; sau khi Chủ dự án duyệt, đăng ký `EXTEND-BRD` vào [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md) chờ hợp nhất mốc lớn qua `crm-pm-governance` (`master-sync`), không sửa lẻ Master ngay trong phiên |
| Quy định đã có nhưng có phản chứng | Ghi CHALLENGE cùng nguồn, tình huống, hậu quả, phương án; giữ quy định hiện hành tới khi có quyết định thay baseline |
| Chưa đủ bằng chứng | Ghi giả thuyết/research-needed và việc cần kiểm chứng, không báo lỗi chắc chắn |
| Khác biệt do edition/version/ngành/quy mô | Ghi applicability; không tự coi là mâu thuẫn của dự án |

## Đề xuất baseline

Khi phát hiện có thể thay đổi nghĩa của Master/ADR/invariant hoặc ranh giới domain, tạo đề xuất cụ thể theo [change-proposal-template.md](change-proposal-template.md), chọn loại `BASELINE-CHALLENGE`. Trong nhiệm vụ chỉ research, có thể chuẩn bị nội dung tại hồ sơ trước, liên kết CR khi bắt đầu quy trình áp dụng.

Đề xuất phải nêu:

1. Quy định hiện hành, anchor/hash và lý do nghi ngờ.
2. Bằng chứng ngoài + phản ví dụ nội bộ; phần nào là suy luận.
3. Các phương án, gồm giữ hiện trạng nếu khả thi; lợi ích/chi phí/rủi ro.
4. Delta đề xuất, danh sách Master/ADR/invariant/module/contract/consumer/slice/test bị ảnh hưởng, khả năng breaking và cách chuyển tiếp.
5. Người quyết định, phạm vi được duyệt, decision_ref; không coi lệnh nâng skill/nghiên cứu là duyệt thay nghiệp vụ.
6. Kế hoạch cập nhật baseline version/hash và tái sinh trace/registry; dùng công cụ baseline hiện có sau khi kiểm tra, không sửa hash chỉ để checker đạt.

## Áp dụng và đóng

- Chỉ áp dụng khi phê duyệt đúng delta/phạm vi. Nếu đã có phê duyệt đó trong phiên, ghi lại và làm tiếp, không hỏi lại.
- CR giữ `Proposed` khi còn quyết định chặn; mọi spec Reviewed/Ready vẫn đi qua review-change, kể cả additive.
- Khi baseline chưa đổi, không viết rule trái Master như đã có hiệu lực; ghi proposal pending và phạm vi phụ thuộc bị chặn. Phần độc lập tiếp tục làm.
- Sau phê duyệt: cập nhật nhất quán các tài liệu đặc tả/hợp đồng liên quan tại `02-specs/` / `01-architecture/`, giữ lịch sử ID, đăng ký mục chờ hợp nhất vào [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md) (tránh sửa trực tiếp `00-master/` lẻ tẻ làm trượt `SHA-256`; việc cập nhật `00-master/` thực hiện tập trung theo mốc qua chế độ `master-sync` của [crm-pm-governance](../../crm-pm-governance/SKILL.md)), chạy registry + đủ checker toàn kho và rà ngữ nghĩa. Không đóng khi còn pending backsync.
- Các rule từng được ghi PROPOSED vẫn giữ nhãn và decision_ref; không relabel hàng loạt thành MASTER. Ghi baseline mới và lineage khi `master-sync` được kích hoạt.
- Chỉ nâng trạng thái spec khi đúng phạm vi đã đạt cổng; nghiên cứu/CR được duyệt không thay thế nghiệm thu phần mềm.
