# Change Proposal Template (`OpenSpec` Style for CRM)

Lưu tại `02-specs/changes/CR-YYYYMMDD-<TEN-NGAN>.md` khi đề xuất sửa đổi đặc tả đã `Reviewed` / `Ready`, hoặc đề xuất thay baseline theo [baseline-challenge.md](baseline-challenge.md).

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-YYYYMMDD-<TEN-NGAN>`
- **Trạng thái:** `Proposed` | `Approved` | `Applied` | `Rejected`
- **Loại thay đổi baseline (nếu có):** `BASELINE-CHALLENGE`; dẫn Evidence/Finding trong hồ sơ research, quy định hiện hành và delta cần quyết định. Trạng thái vẫn Proposed tới khi có phê duyệt đúng phạm vi.
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `S` | `M` | `L` | `XL` *(nếu `L`/`XL`, bắt buộc nêu phương án cắt gọn `MVP Thin-Slice` để Chủ dự án cân nhắc chi phí)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `NONE (Chi tiết SRS/Kỹ thuật)` | `[PENDING-MASTER-MERGE]` *(đăng ký vào `03-planning/MASTER-DELTA-QUEUE.md` sau khi CR được duyệt nếu là bổ sung/thay đổi cấp BRD)*
- **Phân loại nguồn:** `[MASTER-CLARIFICATION]` (làm rõ câu chữ Master có sẵn) | `[PROPOSED-EXTENSION]` (đề xuất mới ngoài Master — giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref`, không đổi thành `[MASTER]`) | `[STAKEHOLDER-GAP-CLOSURE]` (đóng `[OPEN-GAP]` từ `Luồng C`) | `[BACKWARD-CONTRACT-DRIFT]` (mở rộng additive lên contract Wave trước)
- **Dấu vết phê duyệt:** `Approved_By: <vai trò/người chốt>` • `Approved_Scope: <phạm vi được duyệt>` • `Decision_Ref: <CR-ID / biên bản>` • `Approved_At: <YYYY-MM-DD>`
- **Tài liệu bị ảnh hưởng:**
  - Module: `02-specs/modules/...`
  - Contract: `02-specs/contracts/...`
  - Slice / Planning: `02-specs/slices/...`, `03-planning/GAPS.md`

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

- **Vấn đề phát hiện:** (Mô tả ngắn lỗ hổng, mâu thuẫn hoặc yêu cầu mới).
- **Thay đổi đề xuất:** (Liệt kê theo cú pháp EARS `[PROPOSED]`).
- **Tác động User Flow (`UF-Mxx-*` theo [user-flow.md](user-flow.md)):** (Đối chiếu 4 điểm: vai trò/quyền Non-Disclosure, nhánh EARS, máy trạng thái `3.0B`, bàn giao Contract — nêu bước `Sxx` giữ nguyên, bước `Sxx` cập nhật và đính kèm khối Mermaid cho nhánh thay đổi nếu chạm hành trình người dùng).
- **Không thuộc phạm vi (Non-goals):** (Nêu rõ những gì giữ nguyên; chỉ sửa Master nếu loại BASELINE-CHALLENGE đã được phê duyệt đúng delta).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** `Có` / `Không` (Nếu Có, liệt kê các module Consumer cần cập nhật).
- **Ảnh hưởng `INVARIANTS.md`:** Đối chiếu xem có chạm `INV-*` nào không.
- **Tác động Test Matrix & GAPS:** Liệt kê Test ID hoặc `GAP-*` cần thêm/sửa.
- **Tác động baseline (nếu có):** Anchor/hash hiện hành; version/hash sau thay đổi; Master/ADR/invariant, toàn bộ consumer và dẫn xuất cần cập nhật; kế hoạch chuyển tiếp và tái sinh trace/registry. Không tự đổi nhãn PROPOSED thành MASTER.

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [ ] Đã chốt các câu hỏi Blocking hoặc ghi nhận phê duyệt đúng phạm vi từ người dùng/Stakeholder.
- [ ] Đã cập nhật file `02-specs/modules/` / `contracts/` / `slices/` liên quan (gắn `Decision_Ref` vào `Manifest`; nếu là `Backward Contract Drift` chưa đồng bộ `modules/*.md` ngay thì ghi `[PENDING-BACKSYNC]` vào `PROGRESS.md` và giữ CR mở tới khi backsync xong).
- [ ] Đã cập nhật `03-planning/GAPS.md` (đủ 7 trường; chỉ đóng GAP sau khi mọi tài liệu chịu ảnh hưởng đã cập nhật) và `03-planning/agent/PROGRESS.md`.
- [ ] Đã chạy đủ cổng kiểm chứng toàn kho theo `SKILL.md` Mục 4 (`--build-registry` + 4 lệnh toàn kho) và không phát sinh lỗi mới (test ứng dụng giữ `Not Run`).
- [ ] Đã chuyển file này sang `02-specs/changes/archive/` sau khi áp dụng xong.
