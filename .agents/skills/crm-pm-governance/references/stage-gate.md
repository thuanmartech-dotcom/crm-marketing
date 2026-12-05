# Playbook Chế độ `stage-gate`: Thẩm định Mở khóa `Documentation-Only → Coding` theo Lát cắt

Dùng khi Chủ dự án muốn kiểm tra xem **một lát cắt triển khai cụ thể (`SL00`, `SL01`, `SL02`...)** đã đủ điều kiện an toàn để cho phép đội Kỹ thuật / AI Coding Agent bắt đầu dựng mã nguồn cuốn chiếu (*Rolling-Wave*) hay chưa, trong khi các Wave nghiệp vụ phía sau vẫn tiếp tục phân tích đặc tả.

> **Ranh giới tuyệt đối:** Chạy chế độ này **KHÔNG tự động mở khóa viết code**. Kết quả đầu ra chỉ là Biên bản Thẩm định Go/No-Go lưu tại `03-planning/gates/SLxx-STAGE-GATE-YYYYMMDD.md` để Chủ dự án ra quyết định.

---

## 1. Bốn Chốt Thẩm định Bắt buộc cho Từng Lát cắt (`4-Pillar Slice Readiness`)

Một lát cắt `SLxx` chỉ đạt khuyến nghị **`GO_FOR_SCOPED_IMPLEMENTATION`** khi thỏa mãn đồng thời cả 4 chốt dưới đây:

| Chốt Thẩm định | Tiêu chí Kiểm tra Cụ thể | Nguồn Đối chiếu |
|---|---|---|
| **Chốt 1 — Khóa Đặc tả & Hợp đồng Liên Module** | 100% tệp `02-specs/slices/SLxx-*.md`, các phần chức năng `Mxx-Fyy` thuộc phạm vi `In-Scope` của `SLxx` và toàn bộ `Public Contracts` liên quan (`C14`, `C20`, `C23`, `C24` + contract nghiệp vụ của slice) đã ở trạng thái `Reviewed` hoặc `Ready (Scope: SLxx)`, không còn `[PENDING-BACKSYNC]` treo trên các tệp đó, và vượt qua đủ 5 lệnh kiểm chứng `05-tools/`. | [02-specs/README.md](../../../../02-specs/README.md), [CONTRACTS-REGISTRY.md](../../../../02-specs/CONTRACTS-REGISTRY.md), [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md) |
| **Chốt 2 — Sạch Điểm Chặn Thiết kế & Triển khai (`Zero Blocking GAPs`)** | Trong [GAPS.md](../../../../03-planning/GAPS.md), không còn bất kỳ `GAP-*` / `O*` / `W-O*` nào thuộc phạm vi `SLxx` có `Chặn thiết kế = Có` hoặc `Chặn triển khai = Có` (ví dụ: đã chốt ADR công nghệ `GAP-02` cho `SL00`; đã chốt CR xử lý xóa đồng thời `GAP-M16-07` trước khi code worker xóa `SL01`). Các GAP chỉ `Chặn kích hoạt = Có` được phép giữ mở nếu đã đặc tả rõ cơ chế `Fail-Closed` / Feature Flag OFF. | Mục `## 0` & bảng chi tiết tại [GAPS.md](../../../../03-planning/GAPS.md) |
| **Chốt 3 — Sẵn sàng Dữ liệu Đầu kỳ, UAT & Quay lui Vận hành** | Đã có kịch bản *Day-in-the-Life Business UAT*, quy tắc cắt chuyển dữ liệu dở dang (*In-flight Cutover*), nhóm Pilot/Parallel Run và phương án *Business Rollback* theo [cutover-and-uat.md](cutover-and-uat.md). | `02-specs/slices/SLxx-*.md` hoặc `03-planning/rollout/SLxx-*.md` |
| **Chốt 4 — Khóa Ngân sách Tải & Rủi ro Đối tác Ngoài** | Các giả định quy mô tải (`Sizing Assumptions`) và phụ thuộc đối tác ngoài của `SLxx` trong [RAID.md](../../../../03-planning/RAID.md) đã có phương án cô lập an toàn (ví dụ: Mock Adapter đầy đủ cho `SL02` khi chưa có tài khoản Zalo/Meta thật). | [RAID.md](../../../../03-planning/RAID.md) |

---

## 2. Cấu trúc Biên bản Thẩm định Go/No-Go (`03-planning/gates/SLxx-STAGE-GATE-YYYYMMDD.md`)

1. **Thông tin Lát cắt & Phạm vi Xin Mở khóa:** Mã `SLxx`, danh sách module/contract/bảng vật lý dự kiến được phép tạo trong lát cắt, và những phần giữ `Feature Flag OFF / Deferred`.
2. **Kết quả Kiểm tra 4 Chốt:** Đánh giá chi tiết từng chốt (`Đạt điều kiện` / `Chưa đạt — Kèm danh sách mã GAP/CR/ISS đang chặn`; lưu ý không dùng từ đơn lẻ `Pass`/`Verified` trong ô bảng để tuân thủ checker tài liệu).
3. **Danh mục Rủi ro Mở khóa Sớm (`Rework Risk`):** Đánh giá xem các Wave chưa viết đặc tả phía sau có nguy cơ làm đổi bảng DB cốt lõi của `SLxx` không và cách phòng vệ.
4. **Kết luận Khuyến nghị của PM (`GO_FOR_SCOPED_IMPLEMENTATION` hoặc `HOLD_IN_DOCS_ONLY`) & Hộp Chữ ký Phê duyệt của Chủ dự án:**
   - Nếu `HOLD_IN_DOCS_ONLY`: Liệt kê đúng danh sách hành động ngắn nhất để gỡ các điểm chặn.
   - Nếu Chủ dự án ký duyệt chuyển pha cho `SLxx`: Hướng dẫn cập nhật `application_write_scope` có giới hạn đúng phạm vi `SLxx` trong [active-task.json](../../../../03-planning/agent/active-task.json) và [AGENTS.md](../../../../AGENTS.md).
