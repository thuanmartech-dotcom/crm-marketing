# Ma trận khai thác module

Dùng cùng [research-workflow.md](research-workflow.md) và [domain-lenses.md](domain-lenses.md). Đây là bộ định hướng khảo sát, không phải quy tắc nghiệp vụ mặc định. Đọc phần chung và hàng module liên quan; mở thêm lens theo trigger.

## 1. Các chiều bắt buộc phân loại

| Chiều | Câu hỏi khai thác |
|---|---|
| D01 Mục tiêu/người dùng | Ai làm việc gì, kết quả nào có giá trị, bằng chứng nào cho thấy nhu cầu thật? |
| D02 Phạm vi/ownership | Thiếu năng lực ngoài catalog? Trùng nguồn ghi? Handoff có owner và consumer rõ? |
| D03 Vòng đời | Tạo/sửa/hủy/đóng/mở lại/sửa sai; trạng thái kết thúc và lịch sử? |
| D04 Dữ liệu/chất lượng | Identity khác business intent? Trùng, thiếu, xung đột nguồn, lineage, import? |
| D05 Con người/bàn giao | Nghỉ ca/nghỉ việc/quá tải; nhận việc khác phân việc; ai xử lý trường hợp bỏ sót? |
| D06 Quyền/riêng tư | Quyền hiện hành trên mọi bề mặt; thu hồi giữa thao tác; consent/hold/redaction? |
| D07 Đồng thời/tự động hóa | Lặp, trễ, mất thứ tự, race, loop, side effect không rõ kết quả? |
| D08 Tích hợp/liên module | Contract, partial failure, schema drift, mất kết nối, capability khác nhau? |
| D09 UX/adoption | Nhập lặp, thao tác nhầm, mất draft, accessibility, trở về Excel; sửa sai có làm được? |
| D10 Báo cáo/động cơ | Grain, mốc thời gian, thiếu dữ liệu, lịch sử thay đổi; KPI có bị thao túng? |
| D11 Vận hành/phục hồi | Cảnh báo, owner, đối soát, replay, degraded mode, backlog, rollback? |
| D12 Di trú/tiến hóa | Cutover, phiên bản policy, scale/skew, đổi kênh/gói, tương thích dữ liệu cũ? |

Ghi disposition cho từng chiều: `COVERED` (có nguồn + walkthrough, không có nghĩa hết lỗi), `PARTIAL`, `OPEN`, `NOT_APPLICABLE` có lý do. Ghi độ sâu `SCAN / DEEP`, chức năng liên quan, finding/scenario và phần còn thiếu. Tách coverage theo từng Mxx-Fyy để không dùng 12 hàng chung che lấp chức năng chưa đọc.

## 2. Hạt giống nghiên cứu theo module (không giới hạn danh mục)

| Module | Vấn đề cần chủ động tìm ngoài happy path |
|---|---|
| M01 | Shared/recycled phone/email; false merge, survivorship, undo sau downstream changes; quyền và consent sau merge |
| M02 | Duplicate event khác duplicate intent; tranh lead, recycle, qualification bias; reopen deal, stage gaming, attribution |
| M03 | Assignment trong lúc soạn/gửi; thread vs episode; edit/delete, echo/replay, multi-subject SLA, unread và backlog |
| M04 | Re-entry, workflow loop, policy version giữa journey; import kích automation, stop/cancel sau enqueue |
| M05 | Reward/referral fraud, refund sau redeem, expiry, correction ledger và tranh nhận thưởng |
| M06 | Hallucination, prompt injection, stale nguồn/quyền, human approval, provenance, cost/failure fallback |
| M07 | Quote revision, giá/thuế/discount snapshot, approvals, expiry và accepted quote bị sửa |
| M08 | Signed contract amendment, hiệu lực/hủy/renewal, partial delivery, handoff lặp hoặc thiếu |
| M09 | Partial payment/refund, allocation race, duplicate receipt, tiền tệ/làm tròn, đối soát và kỳ đóng |
| M10 | Policy snapshot, clawback, split entitlement, payout unknown, payroll route chi trùng |
| M11 | Reopen/follow-up, SLA pause/breach, entitlement, ticket merge/split, closure không đồng nghĩa khách chấp nhận |
| M12 | Survey bias, duplicate response, recovery owner, escalation, consent và khách phản hồi nhiều lần |
| M13 | Double booking, timezone/calendar version, capacity, no-show/cancel, booking retry và thay lịch |
| M14 | Offboarding đang xử lý việc, revoke/cache, cross-scope grants, delegation expiry, role khác chức danh |
| M15 | Brief/SOW revision, budget/approval, asset rights, launch rollback, learning và attribution sai |
| M16 | Assign/accept, review stale submission, dependency/rework, recurrence duplicate, scope creep và privacy |
| M17 | Commitment vs actual, overspend race, media pass-through, budget revision và locked period |
| M18 | Late/corrected facts, double counting, denominator, forecast gaming, snapshot sau công bố và quyền báo cáo |
| M19 | Webhook signature/dedup scope, retry unknown, cursor expiry, rate limit, poison event và schema changes |
| M20 | Consent purpose/version, erasure trên bản sao, legal hold release, multi-subject scrub, restore dữ liệu đã xóa |
| M21 | NONE/summary/file/API coverage, reconciliation, không suy partner GMV thành agency revenue, quyền chia sẻ |
| M22 | Employee khác principal, attendance correction, payroll lock/adjustment, cutover Excel, quyền dữ liệu nhạy cảm |
| M23 | Approval stale revision, maker-checker, config rollout/rollback, break-glass expiry, audit và restore gates |
| M24 | Bulk partial success, stale read model, permission cache, noisy notifications, queue starvation và export |

## 3. Giao điểm cần chọn theo rủi ro

Với chức năng quan trọng, xét `actor × lifecycle × data/source × failure/recovery`. Chọn tổ hợp có hậu quả đáng kể thay vì sinh toàn bộ tích Descartes. Bao gồm ít nhất những giao điểm có thể làm mất dữ liệu, vượt quyền, tác động ngoài lặp hoặc sai cam kết khách trong phạm vi module. Ví dụ: chuyển người xử lý × pending send; sửa tin × replay × privacy; kỳ đóng × refund; revoke × export đang chạy.

Với mỗi tổ hợp: xác định bên chịu trách nhiệm, thời điểm quyết định, lịch sử cần giữ và cách sửa sai. Không đặt ngưỡng tải/SLA mới khi chưa có quyết định. Thiếu dữ liệu volume hoặc thực hành vận hành là điểm cần khảo sát, không tự coi giả định enterprise là hiện trạng.
