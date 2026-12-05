# User flow hai tầng khi thực hiện module và slice

## 1. Phạm vi, vị trí và điều kiện tái sử dụng

Mỗi lần nghiên cứu, bóc tách, hoàn thiện hoặc review/change một module, bắt buộc có sơ đồ hành trình người dùng trả lời rõ: **Ai bắt đầu ở đâu, muốn đạt điều gì, thao tác gì, thấy phản hồi nào, bàn giao cho ai và đi tiếp đâu?**

### Vị trí lưu trữ theo chế độ
- **Chế độ `module` (soạn/hoàn thiện `Draft`):**
  - **Tầng 1 — Tổng quan đầu-cuối (`UF-Mxx-01`):** Đặt tại `#### 3.0A.2` bên dưới `### 3.0A` (tách bạch với `#### 3.0A.1` sơ đồ kiến trúc chức năng/cổng nền tảng) kèm **Bảng truy vết User Flow 5 cột**. Giữ nguyên 6 mục cấp `##` của [MODULE-SPEC.md](../../../../02-specs/templates/MODULE-SPEC.md).
  - **Tầng 2 — Chi tiết nhánh phức tạp (`UF-Mxx-02..NN`):** Đặt bên trong mục con thứ 4 (`- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**`) hoặc dưới heading cấp 4 (`#### Luồng chi tiết UF-Mxx-02 — ...`) ở **cuối** `### 3.x Mxx-Fyy` sau đủ 6 phần con. **Tuyệt đối không dùng heading cấp 3 (`###`) phụ bên trong `### 3.x`** để tránh cắt cụt khối hàm trong `verify_module_spec.py`.
- **Chế độ `research` / `review-change` (khi chưa sửa spec hoặc tài liệu đích đã `Reviewed`/`Ready`):** Đặt sơ đồ hiện hành (baseline) và phương án đề xuất/delta trong hồ sơ `03-planning/research/mxx-research-*.md` hoặc `02-specs/changes/CR-*.md`. Mọi chỉnh sửa sơ đồ trong spec đã `Reviewed`/`Ready` bắt buộc đi qua CR; nâng skill không tự cho phép sửa hàng loạt các module đã duyệt.
- **Chế độ `slice` (`SL00–SL11`):** Đối soát và vẽ khớp nối cặp **Điểm bàn giao ra (`Handoff Out`) của vai trò ở Module trước ↔ Điểm bắt đầu/nhận việc (`Trigger / Queue / Thông báo`) của vai trò kế tiếp ở Module sau** để không rơi vào khoảng trống vô chủ giữa hai module.
- **Module nền tảng không có người dùng trực tiếp:** Vẽ luồng vận hành của vai trò thực sự có trong nguồn (Admin/Security/Ops); nếu hoàn toàn không có tác nhân người dùng, ghi rõ `N/A — không có tác nhân người dùng trực tiếp` kèm lý do và vẽ luồng tác nhân hệ thống cùng điểm tác động tới hành trình ở module tiêu thụ, không bịa màn hình.

### Ngưỡng tách Hai tầng sơ đồ
1. **Tầng 1 — Sơ đồ tổng quan dễ hiểu (`UF-Mxx-01`):** Giữ gọn khoảng `8–15` nút chính (Điểm vào → Thao tác chính theo vai trò → Cổng kiểm tra lớn → Điểm bàn giao → Kết quả đầu-cuối). Không nhồi mọi ngoại lệ chi tiết làm rối hình.
2. **Tầng 2 — Sơ đồ chi tiết nhánh phức tạp (`UF-Mxx-02..NN`):** Bắt buộc tách thành sơ đồ riêng khi một bước hoặc cụm chức năng có **`>= 3` nhánh ngoại lệ/chờ duyệt/đua đồng thời (`409`)/phục hồi bất đồng bộ**; trên Tầng 1 chỉ đặt 1 nút gom có chú thích `(Xem chi tiết UF-Mxx-02 tại §3.x)`.

### Quy tắc tái sử dụng chống "duyệt suông"
- **Sơ đồ khối kỹ thuật chỉ nối `Mxx-Fyy` và cổng hệ thống (chưa phân vai người dùng, chưa có phản hồi nhìn thấy và kết quả đi tiếp) KHÔNG được tính là User Flow hợp lệ để tái sử dụng.**
- Chỉ được tái sử dụng sơ đồ User Flow hiện hữu sau khi ghi rõ kết quả đối chiếu **4 điểm**:
  1. Vai trò & phạm vi quyền `M14` (`AGENCY` vs `PORTAL_CLIENT`, Non-Disclosure/Masking).
  2. Điều kiện rẽ nhánh trong các quy tắc EARS / tham số mở vừa thêm hoặc sửa.
  3. Máy trạng thái tại `3.0B` (không mở đường chuyển trạng thái bị cấm).
  4. Điểm bàn giao và tín hiệu bất đồng bộ trên Public Contract (`Cxx`).
- Bảo trì hẹp chỉ cập nhật tổng quan (nếu chạm đường chính) và nhánh bị ảnh hưởng kèm điểm nối vào/ra; nêu rõ mã bước `Sxx` nào giữ nguyên, bước nào cập nhật.

---

## 2. Sáu nội dung bắt buộc phải thể hiện

1. **Ai làm gì & Bối cảnh hiển thị (Non-Disclosure / Masking):** Phân biệt từng vai trò người dùng (nhân viên thực thi, trưởng nhóm/người duyệt, steward, khách `PORTAL_CLIENT`) và Hệ thống bằng `subgraph` hoặc tiền tố tác nhân. Phản hồi hiển thị phải tuân thủ **Non-Disclosure & Che PII** theo quyền hiện hành (ví dụ: ở `Unassigned Queue` che SĐT/Email trước khi `Claim`; khi thiếu quyền scope trả `404/Permission Denied` không tiết lộ sự tồn tại hồ sơ của workspace khác).
2. **Luồng đầu-cuối:** Điểm bắt đầu & tiền điều kiện → Thao tác cụ thể bằng động từ rõ nghĩa → Phản hồi tức thời của hệ thống → Kết quả quan sát được & hành động đi tiếp. Chỉ ghi tên màn hình/nút có căn cứ; gợi ý giao diện mới phải gắn `[PROPOSED]`.
3. **Các nhánh ngoại lệ & Khúc quay về của Phục hồi:** Bao phủ luồng thành công, thiếu/sai dữ liệu (`422`), thiếu quyền hoặc bị thu hồi quyền giữa thao tác (`401/403/404`), xung đột đồng thời (`409`), chờ duyệt/từ chối (`M23-F04`), lỗi/timeout bất định (`UNKNOWN_OUTCOME` theo `INV-26`). Với mọi nhánh lỗi/xung đột/từ chối, bắt buộc chỉ rõ **2 thông tin phục hồi**:
   - **(a) Bảo toàn công sức nhập liệu (`Draft`):** Nội dung người dùng đang soạn/nhập dở được giữ nguyên để sửa tiếp hay bị hủy?
   - **(b) Chủ thể gỡ kẹt tiếp theo:** Chính người dùng đó tự thử lại, trưởng nhóm duyệt đè (`Override`), hay chuyển Ops/Steward đối soát? *(Tuyệt đối không tự bịa quyền retry, hủy, hoàn tác hoặc SLA ngoài nguồn/đề xuất rõ nhãn).*
4. **Điểm bàn giao & Bất đồng bộ hai khúc:** Không dùng `"Đã tiếp nhận / Đã xếp hàng"` như `"Đã hoàn tất"`. Phải tách rõ:
   - *Khúc 1 (Đồng bộ):* Hệ thống ghi nhận và hiển thị trạng thái chờ (`Đang gửi` / `Chờ duyệt` / `Chờ khách xác nhận`).
   - *Khúc 2 (Bất đồng bộ quay về):* Khi hoàn tất, bị từ chối hoặc quá hạn, ai nhận tín hiệu gì (`M24-F05` thông báo, đổi trạng thái trên màn hình, mở task xử lý ngoại lệ `M16`) và đi qua Contract (`Cxx`) nào khi sang vai trò/module khác.
5. **Quy tắc ghi nhãn điểm chưa chốt khớp Checker:**
   - Trong tài liệu thuộc `02-specs/`, nhánh chưa chốt bắt buộc ghi đầy đủ `[OPEN-GAP: GAP-Mxx-NN]` (đã đăng ký đủ 7 trường tại [GAPS.md](../../../../03-planning/GAPS.md)). **Tuyệt đối không viết `[OPEN-GAP]` trống không kèm ID và không nhét mã câu hỏi `Qxx` vào trong `[OPEN-GAP: ...]`** (sẽ làm lỗi `verify_module_spec.py`).
   - Trong hồ sơ `03-planning/research/` khi điểm mở mới ở hàng đợi quyết định chưa đăng ký GAP chính thức, ghi `[DECISION-NEEDED: Qxx]`.
6. **Truy vết khép kín khớp Ma trận Kiểm thử `## 6.2`:** Đặt mã ổn định cho luồng (`UF-Mxx-01`, `UF-Mxx-02`...) và bước (`S01`, `S02`...), lập bảng 5 cột chuẩn:

| Flow / Bước | Vai trò & Bề mặt | Mxx-Fyy / UC / Rule / Contract | Nhãn nguồn & decision_ref | Ca nghiệm thu |
|---|---|---|---|---|
| `UF-Mxx-01 / S01` | `<Vai trò (AGENCY / PORTAL_CLIENT / Hệ thống)>` | `<Mxx-F01, UCxx, R-Mxx-F01-01, Cxx>` | `[MASTER]` / `[PROPOSED (A1)]` / `[OPEN-GAP: GAP-...]` | `<Mxx-T01>` *(bắt buộc tồn tại ở `## 6.2`, giữ `Not Run`)* |

   - Bảng truy vết phải bao phủ **100% chức năng trong phạm vi** (chức năng chạy nền ghi rõ `Chạy nền — tác động tại Sxx`).
   - **Cấm ô trạng thái giả:** Không bao giờ đặt một ô bảng đơn lẻ chỉ ghi chữ `Pass`, `Passed` hoặc `Verified` (nếu mô tả giá trị cột nghiệp vụ, viết đầy đủ dạng `` `identity_status = VERIFIED` ``).

---

## 3. Quy ước cú pháp Mermaid an toàn & Phân vai hiển thị

### Cú pháp chống lỗi Render tiếng Việt
- Dùng `flowchart TD` hoặc `LR` làm nguồn chỉnh sửa được.
- **Bắt buộc bọc ngoặc kép `"..."` cho toàn bộ nhãn node và nhãn cạnh** có dấu tiếng Việt hoặc ký tự đặc biệt `( ) [ ] / : @` (ví dụ: `S01["S01: Nhân viên bấm Gửi (CAS) [PROPOSED]"]`, `S01 -- "409: Đã đổi người nhận ca" --> S02`).
- **Cấm dùng thẻ HTML** (`<br/>`, `<br>`, `<b>`) bên trong khối Mermaid mới; đặt mã ID ASCII không dấu cho mọi `subgraph` và đóng đủ `end` (ví dụ: `subgraph SG_SALES["Vai trò: Sales (AGENCY)"]` ... `end`).
- **Quy ước hình khối chuẩn (không dùng màu làm cách phân biệt duy nhất):**
  - Điểm bắt đầu / kết thúc: `S00(["Bắt đầu: ..."])` / `S99(["Kết thúc: ..."])`
  - Hành động vai trò / Phản hồi hệ thống: `S01["S01: ..."]`
  - Cổng điều kiện / Quyền / Policy: `G01{"Đủ quyền C14 & đúng version?"}`
  - Trạng thái Chờ duyệt / Xử lý nền bất đồng bộ: `W01{{"Chờ duyệt M23-F04 / Đang gửi kênh ngoài"}}`
  - Điểm Bị chặn / Lỗi dừng (`Fail-Closed`): `B01[["Bị chặn: Thiếu policy (Fail-Closed GAP-...)"]]`
  - Điểm bàn giao sang vai trò / module khác: cạnh nét đứt `-. "Bàn giao: C03.ConversationTriaged" .->`

### Phân vai hiển thị giữa Subagent và Coordinator
- **Subagent (`Worker` / `Researcher` / `Re-Auditor`):** Ghi đầy đủ khối Mermaid + bảng truy vết vào file đích hoặc `<ArtifactDir>/scratch/`; tin nhắn trả về Coordinator **vẫn tuân thủ nghiêm trần `< 1.500` ký tự** (chỉ báo danh sách mã `UF-Mxx-*`, điểm nghẽn/nhánh thay đổi và đường dẫn file, không nhét nguyên khối Mermaid làm tràn context Coordinator).
- **Agent trả lời trực tiếp người dùng (Single Agent hoặc Coordinator sau khi hợp nhất):** **Bắt buộc hiển thị trực tiếp khối ```` ```mermaid ```` của Tầng 1 (`UF-Mxx-01`) và các sơ đồ Tầng 2 mới/vừa thay đổi ngay trong câu trả lời**, kèm liên kết click được tới đúng dòng chứa mã nguồn Mermaid chỉnh sửa được trong file `.md` (hoặc khối mã nguồn gốc nếu chưa ghi vào spec). Không dùng ảnh sinh bằng AI thay sơ đồ nghiệp vụ.
- **Trung thực trạng thái hiển thị:** Nếu có công cụ preview/render, kiểm tra chữ đọc được, nhãn không cắt và luồng dễ dò trước khi báo `Đã kiểm tra bản render`; nếu chưa có công cụ render thực tế, bắt buộc ghi rõ `Chưa kiểm tra bản render`.

---

## 4. Cổng rà soát bắt buộc

1. **Trước cổng hỏi (`Pha 2`):** Dùng sơ đồ User Flow nháp để chỉ đúng nút rẽ nhánh cần Chủ dự án chốt (ai thấy gì, giữ `Draft` thế nào, ai gỡ kẹt); không hỏi lại điều đã có nguồn.
2. **Sau khi chốt quyết định & trước khi kết thúc (`Pha 4`):**
   - Walkthrough khép kín luồng thành công và mọi nhánh ngoại lệ/chờ duyệt/phục hồi bị ảnh hưởng: mỗi bước đều có vai trò, điều kiện, phản hồi tuân thủ Non-Disclosure, trạng thái bảo toàn `Draft` và điểm đi tiếp (không có nhánh cụt ngoài điểm kết thúc/chờ/chặn đã giải thích).
   - Kiểm tra đồng bộ 4 chiều: `User Flow (3.0A.2 / 3.x)` ↔ `State Machine (3.0B)` ↔ `Quy tắc EARS & Public Contract` ↔ `Mã Test tại ## 6.2`.
   - Chạy `verify_module_spec.py` (với module nâng cấp từ danh sách cũ có thể kiểm gắt bằng `--require-user-flow`); lưu ý checker cấu trúc không thay thế walkthrough ngữ nghĩa. Thiếu User Flow bắt buộc trong phạm vi thì không tuyên bố hoàn tất yêu cầu User Flow.
