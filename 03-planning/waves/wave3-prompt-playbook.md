# Cẩm nang Viết Prompt Triển khai Wave 3 & Module `M07` (`Documentation-Only`)

> **Tài liệu chuẩn hóa theo kỷ luật thực thi đã thành công ở Wave 1/1.5 & Wave 2** ([DEC-20261118-WAVE1-2-GRILL-ME](../audits/wave1-2-grill-me-decisions-20261118.md)) và kết quả chốt luồng qua `/grill-me` ngày `18/11/2026`.  
> **Phạm vi:** Toàn bộ Wave 3 (**`M07 → M08 → M09 → M10 → M17`**) thuộc [WAVE-3-PLAN.md](WAVE-3-PLAN.md), khởi đầu từ [M07-COMPLETION-PLAN.md](../modules/M07-COMPLETION-PLAN.md) và [Phiếu hỏi Luồng C Tài chính/Kế toán & Pháp chế](../gates/wave3-finance-legal-questionnaire-20261118.md).  
> **Nguyên tắc giai đoạn:** Tuyệt đối giữ **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`).

---

## 1. Quy trình Điều phối Wave 3 Chuẩn Hóa (`Wave 2 Blueprint`)

Dựa trên kinh nghiệm chạy sạch ở Wave 1 và Wave 2, bộ prompt này khóa cứng `5` trụ cột để AI không trệch quỹ đạo khi mở phiên mới:

1. **Chạy `M07` theo 2 Chặng tách bạch (`Pha 0–1B–2` → `/grill-me` → `Pha 3–4`):**
   - **Chặng 1 (`Pha 0–1B–2`):** Nạp ngữ cảnh Protocol v2 (`AGENTS.md` Mục 4), nghiên cứu bài học CPQ/Quote/SOW Agency lập hồ sơ `03-planning/research/m07-research-YYYYMMDD.md`, rà soát thiếu sót ngoài catalog, dựng User Flow nháp, rồi **dừng lại ở Cổng Pha 2** dùng công cụ hỏi tương tác (`/grill-me` hoặc `ask_question`) để bạn chốt `BLK-M07-01..05` (kèm đối chiếu đáp án `Luồng C` nếu đã nhận về) — **chưa viết file spec `M07` ở Chặng 1**.
   - **Chặng 2 (`Pha 3–4`):** Sau khi chốt xong Tầng 1 (hoặc có thêm câu trả lời `Luồng C`), soạn `M07-CATALOG-QUOTING.md` + Public Contract, chạy Subagent `Fresh-Context Re-Audit` độc lập ghi ra `<ArtifactDir>/scratch/reaudit-M07.md`, vá sạch `100%` phát hiện và chạy đủ `5` lệnh kiểm chứng kho.
2. **Nhịp chạy Tuần tự & Khóa Cổng `Reviewed` Cấp Wave:**
   - Mở lần lượt **`M07 → M08 → M09 → M10 → M17`** theo kỷ luật **"1 module / 1 phiên sạch"**.
   - Từng module khi xong Pha 4 chỉ nâng lên **`Draft_Complete`** (và Contract lên **`Draft (Surface Frozen)`**). Sau khi cả `5/5` module hoàn tất nháp sạch, mới chạy **`crm-pm-governance` (`wave-audit` Read-Only)** $\rightarrow$ **`/grill-me` tổng Wave 3** $\rightarrow$ áp dụng & khóa `Luồng C` $\rightarrow$ ký nâng đồng loạt lên **`Reviewed`**.
3. **Giữ nguyên `BLK-M07-01..05` Mở để Nghiên cứu Có Bằng chứng:** Prompt Chặng 1 không tự chốt sẵn kiến trúc (`C07` tách riêng vs gộp `M07-M08-COMMERCIAL-COMMITMENT.md`); Agent nghiên cứu đối chiếu với `M08`, `SL04 PG-First` và cổng `GM-09B` (`FAST_TRACK_APPROVED`) rồi trình phương án kèm đánh đổi (gợi ý tách `C07` riêng để khớp `1 module / 1 phiên sạch`) cho bạn chọn ở Pha 2.
4. **Chuẩn Đầy đủ Kỷ luật (`Explicit Guardrails` & Lọc Động 2 Chiều):** Mọi prompt đều nhúng tường minh: Protocol v2 (`--verify-packet`, **chỉ mở đọc toàn văn các `contracts/*.md` và `ADR-*` nằm trong danh sách bắt buộc đọc của Lớp 2 `2-Way Graph Filtered` trong `context-<Mxx>.md`** — các Contract/ADR ngoài phạm vi trực tiếp chỉ tra cứu tóm tắt tại `CONTRACTS-REGISTRY.md` và mở `Read-on-Demand` khi phát hiện điểm nối mới; `token_telemetry = UNKNOWN`), mặc định `Model = "inherit"` cho Subagent, chống tự bịa số liệu `O02/DEP-02/O04/O06/O07`, kiến trúc `Single-Cluster PostgreSQL-First` (`GM-07`), ranh giới `4` rổ tiền (`GLOSSARY.md`), `INV-26..28`, User Flow 2 tầng + `5` chuẩn BA v2, và **cổng khóa `OpenSpec CR-*` cho mọi tài liệu Wave 1–2 đã `Reviewed`** (tuyệt đối giữ khóa `M16/C16/SL01` Simple Mode tới Bước `20b`).
5. **Kiểm tra Tùy chọn `Master v1.9 → v2.0` Cuối Wave 3:** Chỉ chạy `sync_master_baseline.py --dry-run` để đánh giá sau khi Wave 3 đạt `Reviewed`, kèm khuyến nghị mặc định giữ `Master v1.9 SHA-256` ổn định tới hết Wave 5 / Đầu Wave 6.

```mermaid
flowchart LR
  P1A["1A. M07 Chang 1\n(Pha 0-1B Research + Pha 2)"] --> G1["Ban chot /grill-me Pha 2\n(BLK-M07-01..05 + Luong C neu co)"]
  G1 --> P1B["1B. M07 Chang 2\n(Pha 3 Author + Pha 4 Re-Audit)"]
  P1B --> SEQ["2. Lap lai 1 module / 1 phien sach\n(M08 -> M09 -> M10 -> M17 -> Draft_Complete)"]
  LC["Tra loi Luong C\n(DEP-02, O04, O02, O06, O07)"] -. "Prompt 3: Cap nhat Draft / CR-*" .-> P1B
  LC -.-> SEQ
  SEQ --> WA["3A. crm-pm-governance wave-audit\n(Read-Only toan Wave 3)"]
  WA --> G3["3B. Phien /grill-me\nChot tong Wave 3"]
  G3 --> REV["3C. Ap dung + Archive CR + Ky Reviewed Wave 3\n+ Kiem --dry-run Master Sync"]
```

---

## 2. Bộ Prompt Chuẩn Copy–Paste cho `M07` *(Dùng Ngay)*

### Prompt 1A — `M07` Chặng 1: `Pha 0 → Pha 1B (Research) → Cổng Hỏi Pha 2 (/grill-me)`

> **Khi nào dùng:** Mở **01 phiên chat mới sạch** để bắt đầu module đầu tiên của Wave 3 (`M07`).

```text
Dùng skill crm-ba-spec (chế độ module kết hợp research) thực hiện CHẶNG 1 (Pha 0 -> Pha 1B -> Cổng hỏi Pha 2) cho module M07 theo 03-planning/waves/WAVE-3-PLAN.md và 03-planning/modules/M07-COMPLETION-PLAN.md. Kết hợp /grill-me ở Pha 2 để hỏi tôi chốt từng quyết định chặn.

Yêu cầu bắt buộc trong Chặng 1:
1. Protocol v2 (AGENTS.md Mục 4): Đọc active-task.json, mục `## 0. Sticky Wave Context` đầu PROGRESS.md, mục `## 0` đầu GAPS.md, INVARIANTS.md, INDEX.md, GLOSSARY.md, CONTRACTS-REGISTRY.md, WAVE-3-PLAN.md và M07-COMPLETION-PLAN.md; chạy `python 05-tools/build_module_context.py --module M07 --out "<ArtifactDir>/scratch/context-M07.md" --check-tokens` (thay <ArtifactDir> bằng đường dẫn thực ngoài kho), đọc trọn gói ngữ cảnh, đọc đúng các dải dòng Master v1.9 liên quan và **chỉ mở đọc ĐẦY ĐỦ file nguồn của các Contract và ADR nằm trong danh sách bắt buộc đọc của Lớp 2 (`2-Way Graph Filtered`) trong `context-M07.md`** (các Contract/ADR ngoài phạm vi trực tiếp chỉ tra cứu tóm tắt ở `CONTRACTS-REGISTRY.md` và mở `Read-on-Demand` khi cần). Telemetry mặc định `UNKNOWN` trừ khi gắn đúng transcript phiên hiện tại.
2. Pha 1B (research-workflow.md): Khảo sát bài học CPQ / Báo giá / SOW / Approval Agency theo đủ 12 chiều module-coverage.md, 7 chức năng M07-F01..07 và 22 IDs missing_owner; lưu hồ sơ tại `03-planning/research/m07-research-YYYYMMDD.md`. Phân tích kỹ 4 trục:
   - BLK-M07-01: Phương án tách riêng Contract `C07` (`M07-QUOTE-COMMITMENT.md`) cho M07 để khớp kỷ luật "1 module / 1 phiên sạch" vs giữ tên gộp `M07-M08-COMMERCIAL-COMMITMENT.md` trong DECOMPOSITION-PLAN.md.
   - Thiết kế PG-First Thin-Slice cho SL04 (`GM-07`, ~1 cụm PostgreSQL) trên nền Schema-Complete (`INV-15`) và 4 rổ tiền tách biệt (`GLOSSARY.md`: SERVICE / PRODUCTION / MEDIA_PASS_THROUGH).
   - Quy tắc chuyển tiếp & thu hồi cổng `FAST_TRACK_APPROVED` của M02 (`GM-09B`) khi M07 lên sóng, tích hợp `M23-F04 Approval_Matrix_Rules`, và áp dụng `INV-26..28` (gửi offer qua M03/M19; `SELECT ... FOR UPDATE` trên `Lane 3` nếu Quote_Revisions/SOW chứa PII người ký).
   - Dựng sơ đồ User Flow tổng quan nháp (`UF-M07-01`) & nhánh rủi ro che giá vốn/margin, giữ `Draft` khi `409`/từ chối duyệt.
3. Ranh giới cấm tuyệt đối trong Chặng 1:
   - CHƯA viết file spec `02-specs/modules/M07-*.md` hay Public Contract ở `02-specs/contracts/`.
   - KHÔNG tự bịa số liệu giá/chiết khấu/cost/mẫu SOW (`O02`), thuế suất (`DEP-02`), hoặc mở khóa GAP đang mở tại `03-planning/gates/wave3-finance-legal-questionnaire-20261118.md`.
   - KHÔNG kéo M08 (Hợp đồng) hay M15 (Brief Wave 4) vào soạn thay; KHÔNG sửa thẳng bất kỳ tài liệu Wave 1–2 đã `Reviewed` (giữ nguyên khóa `M16/C16/SL01` Simple Mode tới Bước 20b).
4. Đầu ra & Cổng dừng: Ghi xong hồ sơ `03-planning/research/m07-research-YYYYMMDD.md`, hiển thị User Flow nháp kèm `[DECISION-NEEDED]` và dùng công cụ hỏi tương tác (hỏi lần lượt từng quyết định theo thứ tự phụ thuộc) để tôi chốt `BLK-M07-01..05` (gắn phương án `(Recommended)`, đánh đổi & độ phức tạp `S/M/L/XL` — ưu tiên đề xuất tách `C07` riêng để đối chiếu). Nếu tôi có đính kèm đáp án `Luồng C` (`O02`, `DEP-02`), đối chiếu phân loại Tầng 1 vs Tầng 2 ngay ở đây. Cuối phiên cập nhật điều hướng `README/PROGRESS` và chạy đủ 5 lệnh kiểm chứng `05-tools/` (Documentation-Only, `application_tests: Not Run`).
```

---

### Prompt 1B — `M07` Chặng 2: `Pha 3 (Author) → Pha 4 (Fresh-Context Re-Audit & Verify Gate)`

> **Khi nào dùng:** Ngay sau khi bạn và Agent đã chốt xong `BLK-M07-01..05` ở Chặng 1 (có thể dán tiếp trong cùng phiên nếu context chưa nặng, hoặc tốt nhất mở **phiên mới sạch** và điền tóm tắt các phán quyết đã chốt vào khung `[...]`).

```text
Dùng skill crm-ba-spec (chế độ module + review-change nếu phát sinh CR) thực hiện CHẶNG 2 (Pha 3 Author -> Pha 4 Fresh-Context Re-Audit & Verify) cho module M07 dựa trên:
- Hồ sơ nghiên cứu `03-planning/research/m07-research-[NGAY].md` và `03-planning/modules/M07-COMPLETION-PLAN.md`.
- Các quyết định Tầng 1 Pha 2 tôi đã chốt: [DÁN TÓM TẮT PHÁN QUYẾT BLK-M07-01..05 & ĐÁP ÁN LUỒNG C NẾU CÓ; MỌI THAM SỐ O02/DEP-02 CHƯA CHỐT GIỮ FAIL-CLOSED TRÊN M23.Policy_Versions = DRAFT].

Yêu cầu bắt buộc trong Chặng 2:
1. Protocol v2 trước Pha 3: Tái sinh (nếu nguồn đổi), đọc delta và chạy bắt buộc `python 05-tools/build_module_context.py --verify-packet "<ArtifactDir>/scratch/context-M07.md"` trước khi soạn `02-specs/`.
2. Pha 3 — Soạn Đặc tả & Contract:
   - Tạo `02-specs/modules/M07-CATALOG-QUOTING.md` ở trạng thái **`Status: Draft_Complete`** (KHÔNG nâng thẳng lên Reviewed): đủ 6 mục chuẩn `MODULE-SPEC.md`, `Implementation_Complexity`, bảng truy vết 9 cột phủ `14/14` owned + `22/22` missing_owner (cột `Evidence = Not Run`), đủ 7 chức năng `M07-F01..07` x 6 phần con EARS gắn `[MASTER]` / `[PROPOSED] + decision_ref` / `[OPEN-GAP]`, User Flow 2 tầng (`UF-M07-01` tại `3.0A.2` + Tầng 2 `UF-M07-02..NN` bằng `####` cuối `3.x`, không thẻ `<br/>` trong Mermaid, bảng 5 cột khớp `## 6.2`), ERD + `4.2` tách 1 bảng/dòng chuẩn `ADR-004` (`Nhóm A/B-Catalog/B-Gov/C`), `4.3` đủ 7 trường GAP, `4.5` ma trận phân quyền & che `cost/margin` chéo vai trò, `## 5` kiểm toán `Progressive Disclosure` & `Templates` (ngăn trộn `NULL`), `## 6.1` `CUTOVER_INFLIGHT` nạp báo giá dở từ Excel + phương án `PG-First SL04`, `## 6.2` 10 cột tách `200 OK` vs `409 Conflict` (`INV-28`, giữ `Not Run`). Tuyệt đối KHÔNG thêm `M07` vào `PRE_USER_FLOW_MODULES` hay `PRE_BA_V2_MODULES` trong `verify_module_spec.py`.
   - Tạo Public Contract đầu ra tại `02-specs/contracts/` theo đúng quyết định `BLK-M07-01` ở trạng thái `Draft (Surface Frozen)` (12 mục + JSON Schema + Example; tránh chữ "Ví dụ" sát khối JSON và giữ link ở `§3.3 <= 125` ký tự).
   - Nếu cần mở rộng additive lên tài liệu Wave 1–2 đã `Reviewed` (như thêm resource `QUOTE`/`CATALOG` vào `C14/C20/C23/C24`, đồng bộ rút `FAST_TRACK_APPROVED` ở `M02/C02`), BẮT BUỘC mở `CR-*` tại `02-specs/changes/` (`Luồng B`), áp dụng đồng bộ và archive CR khi `[PENDING-BACKSYNC] = 0`. Tuyệt đối giữ khóa `M16/C16/SL01` (CR `Simple Mode` để ở Bước `20b`).
   - Đăng ký mọi `[OPEN-GAP]` mới (`GAP-M07-*`) đủ 7 trường vào `03-planning/GAPS.md` (`Fail-Closed`) và đăng ký hạng mục cấp BRD mới đã duyệt (nếu có) vào `03-planning/MASTER-DELTA-QUEUE.md` (`[PENDING-MASTER-MERGE]`, không sửa `00-master/`).
3. Pha 4 — Fresh-Context Re-Audit & Cổng Kiểm cuối:
   - Phóng 01 Subagent `research` (context sạch, read-only, `Model: "inherit"`) đối chiếu độc lập `M07`, Contract mới, `m07-research-*.md`, `context-M07.md`, `INVARIANTS.md`, `GLOSSARY.md` cùng các Contract & ADR có điểm chạm 2 chiều ở Lớp 2 (mở `Read-on-Demand` nếu phát hiện nghi vấn mới); Subagent ghi toàn bộ báo cáo vào `<ArtifactDir>/scratch/reaudit-M07.md` và chỉ gửi về tóm tắt `< 1.500` ký tự. Vá sạch 100% `CRITICAL/HIGH/MEDIUM`.
   - Cập nhật đồng bộ `M07-COMPLETION-PLAN.md`, `WAVE-3-PLAN.md`, `02-specs/README.md`, `03-planning/DECOMPOSITION-PLAN.md`, `03-planning/agent/active-task.json` (`wave3_specs.M07 = "Draft_Complete"`), và `PROGRESS.md` (Sticky + Nhật ký cuối gồm: gói ngữ cảnh & `--verify-packet`, telemetry, áp dụng `INV-26..28`, blocker còn mở).
   - Chạy đủ 5 lệnh toàn kho (`--build-registry`, `build_delivery_inventory.py`, `verify_delivery_plan.py`, `verify_hrm_integration.py`, `verify_module_spec.py`) với `Documentation-Only` & `application_tests: "Not Run"`.
   - Trong câu trả lời cuối, hiển thị trực tiếp khối Mermaid `UF-M07-01` (+ nhánh Tầng 2 trọng tâm) kèm link tới dòng nguồn chỉnh sửa được.
```

---

## 3. Prompt Nạp Đáp Án `Luồng C` & Mở `OpenSpec CR-*` Khi Có Thay Đổi

> **Khi nào dùng:** Bất cứ khi nào **Phòng Tài chính/Kế toán**, **Phòng Pháp chế**, hoặc **Chủ dự án** gửi về câu trả lời cho [wave3-finance-legal-questionnaire-20261118.md](../gates/wave3-finance-legal-questionnaire-20261118.md) (`DEP-02, O04, O02, O06, O07`).

```text
Dùng skill crm-ba-spec chế độ review-change (Luồng C kết hợp Luồng B) để xử lý phản hồi chính thức từ Phòng Tài chính/Kế toán / Pháp chế / Chủ dự án cho Phiếu hỏi `03-planning/gates/wave3-finance-legal-questionnaire-20261118.md`:

[DÁN NGUYÊN VĂN CÂU TRẢ LỜI CỦA TỪNG MÃ: DEP-02 / O04 / O02 / O06 / O07 / O03 TẠI ĐÂY]

Quy tắc bắt buộc khi áp dụng:
1. Kiểm tra `Status` trong Manifest của từng tài liệu chịu ảnh hưởng (Cổng Kiểm tra Mục 1 của phiếu hỏi):
   - Với tài liệu `Not_Started` hoặc `Draft` (`M07..M17`, `WAVE-3-PLAN.md`, `M07-COMPLETION-PLAN.md` hoặc `M18` Draft): cập nhật trực tiếp delta dưới dạng `[PROPOSED]` kèm `decision_ref` (tuyệt đối không đổi thành `[MASTER]`).
   - Với tài liệu đã **`Reviewed`** (`M14/C14, M20/C20, M19/C19, M16/C16, M23/C23, M24/C24, SL01, M01/C01, M02/C02, M03/C03, M13/C13` — ví dụ mở `O06 = SCOPED_PII_WITH_DPA` lên `M14/M20`, chốt ngưỡng `GAP-M16-01/04/06` lên `M16/M23`, bật adapter ERP/Bank ở `M19`, hoặc điều chỉnh cổng `GAP-M02-05` trên `M02`): CẤM sửa thẳng; BẮT BUỘC mở `02-specs/changes/CR-YYYYMMDD-<TEN>.md` (`Luồng B`), trình tôi xác nhận nếu phát sinh Breaking Change hoặc phạm vi mới chưa duyệt rõ, rồi mới Apply & Archive khi `[PENDING-BACKSYNC] = 0`. Giữ khóa CR `Simple Mode` của `M16` ở Bước `20b` nếu không có lệnh tách riêng.
2. Nếu có bổ sung/thay đổi cấp BRD đã duyệt, đăng ký vào `03-planning/MASTER-DELTA-QUEUE.md` (`[PENDING-MASTER-MERGE]`, giữ nguyên `SHA-256` Master v1.9).
3. Chỉ chuyển trạng thái các GAP/DEP tương ứng (`DEP-02`, `O02`, `O04`, `O06`, `O07`, `GAP-06`, `GAP-M14-02/04`, `GAP-M16-01/04/06`, `GAP-M19-10`) trong `03-planning/GAPS.md` và `03-planning/RAID.md` sang đóng SAU KHI toàn bộ tài liệu chịu ảnh hưởng đã cập nhật xong.
4. Cập nhật `PROGRESS.md`, `03-planning/gates/wave3-finance-legal-questionnaire-20261118.md`, chạy `--build-registry` + 4 lệnh kiểm chứng `05-tools/` (giữ `Documentation-Only`, `application_tests: Not Run`).
```

---

## 4. Template Prompt Tái Sử Dụng Cho `M08 → M09 → M10 → M17` *(1 Module / 1 Phiên Sạch)*

Sau khi `M07` đạt `Draft_Complete`, dùng lại đúng cặp prompt 2 chặng dưới đây cho từng module kế tiếp trong `WAVE-3-PLAN.md` (chỉ thay các `<PLACEHOLDER>` bằng dòng tương ứng trong bảng Bẫy Đặc thù ở Mục 4.1).

### Prompt Mẫu Tái Sử Dụng — Chặng 1 (`Pha 0 → Pha 1B → Pha 2` cho `<Mxx>`)

```text
Dùng skill crm-ba-spec (chế độ module + research) mở phiên mới sạch cho module <Mxx> (<TEN_MODULE>) theo 03-planning/waves/WAVE-3-PLAN.md — thực hiện CHẶNG 1 (Pha 0 -> Pha 1B -> Cổng hỏi Pha 2 kết hợp /grill-me).

1. Khởi tạo/cập nhật phiếu `03-planning/modules/<Mxx>-COMPLETION-PLAN.md` theo `MODULE-COMPLETION-PLAN.md`, thực thi Protocol v2 (AGENTS.md Mục 4): đọc active-task.json, mục `## 0. Sticky Wave Context` đầu PROGRESS.md, mục `## 0` đầu GAPS.md, INVARIANTS.md, INDEX.md, GLOSSARY.md, CONTRACTS-REGISTRY.md và WAVE-3-PLAN.md; chạy `build_module_context.py --module <Mxx> --out "<ArtifactDir>/scratch/context-<Mxx>.md" --check-tokens`, đọc dải dòng Master v1.9 và **chỉ mở đọc ĐẦY ĐỦ các Contracts & ADRs nằm trong danh sách bắt buộc đọc của Lớp 2 (`2-Way Graph Filtered` — có điểm chạm 2 chiều với `<Mxx>`, gồm cả Contracts Wave 3 vừa khóa ở các bước trước nếu có kết nối; các Contract/ADR ngoài phạm vi trực tiếp chỉ tra cứu tại `CONTRACTS-REGISTRY.md` và mở `Read-on-Demand` khi cần)**.
2. Chạy Pha 1B lập `03-planning/research/<mxx>-research-YYYYMMDD.md` khảo sát đủ 12 chiều module-coverage.md + toàn bộ `missing_owner` liên quan, tập trung vào các bẫy đặc thù của `<Mxx>`: [<DAN_BAY_DAC_THU_MXX_TU_BANG_4.1>] và đối chiếu kết quả `Luồng C` hiện có (`DEP-02, O04, O02, O06, O07`). Dựng User Flow nháp `UF-<Mxx>-01`.
3. Ranh giới cấm: Chưa viết file `02-specs/modules/<Mxx>-*.md` hay Contract mới; không tự bịa chính sách chưa chốt ở `Luồng C`; không kéo Wave 4–6 (`M15/M11/M12/M04/M05/M06/M18/M21/M22`); không sửa thẳng spec/contract Wave 1–2 đã `Reviewed` (nếu phát hiện Backward Drift từ Wave 3 lên Contract đã `Draft (Surface Frozen)` cùng Wave 3 thì ghi nhận phương án đồng bộ, còn lên `Reviewed` Wave 1–2 bắt buộc qua `CR-*`).
4. Dừng ở Pha 2, dùng công cụ hỏi tương tác hỏi tôi từng quyết định chặn Tầng 1 kèm phương án `(Recommended)`, đánh đổi, độ phức tạp `S/M/L/XL` và định hướng `PG-First`. Kết phiên cập nhật `README/PROGRESS` và chạy đủ 5 lệnh `05-tools/` (`Documentation-Only`, `application_tests: Not Run`).
```

### Prompt Mẫu Tái Sử Dụng — Chặng 2 (`Pha 3 → Pha 4` cho `<Mxx>`)

```text
Dùng skill crm-ba-spec (module + review-change nếu có CR) thực hiện CHẶNG 2 (Pha 3 Author -> Pha 4 Fresh-Context Re-Audit & Verify) cho `<Mxx>` dựa trên `03-planning/research/<mxx>-research-[NGAY].md`, `<Mxx>-COMPLETION-PLAN.md` và các quyết định Pha 2 đã chốt: [DÁN QUYẾT ĐỊNH PHA 2 + ĐÁP ÁN LUỒNG C LIÊN QUAN].

1. Protocol v2: tái sinh/đọc delta và chạy `--verify-packet "<ArtifactDir>/scratch/context-<Mxx>.md"` trước Pha 3.
2. Soạn `02-specs/modules/<Mxx>-<TEN_TEP>.md` ở trạng thái **`Draft_Complete`** (đủ 6 mục chuẩn `MODULE-SPEC.md`, User Flow 2 tầng `UF-<Mxx>-01..NN` không `<br/>` / không `###` phụ trong `3.x`, 5 chuẩn BA v2, tách bảng 1-dòng `ADR-004`, bảng `4.5` masking tài chính/PII, `## 5` Progressive Disclosure & Templates, `## 6.1` `CUTOVER_INFLIGHT` + `PG-First` `SL04/SL05`, `## 6.2` 10 cột tách `200 OK` vs `409` giữ `Not Run`). Không thêm `<Mxx>` vào danh sách miễn trừ của `verify_module_spec.py`.
3. Soạn Public Contract `<TEN_CONTRACT>` (`Draft (Surface Frozen)`, 12 phần + JSON Schema + Example) và đặt Typed Port (`Pending Consumer Verification at Wave 4/5/6`) cho `M15/M11/M12/M05/M18/M22`. Nếu cập nhật contract Wave 1–2 đã `Reviewed`, bắt buộc đi qua `OpenSpec CR-*` + `[PENDING-BACKSYNC] = 0` + archive CR. Đăng ký GAP Tầng 2 vào `GAPS.md` (`Fail-Closed`) và delta cấp BRD vào `MASTER-DELTA-QUEUE.md`.
4. Chạy Fresh-Context Re-Audit (1 Subagent `research` read-only với `Model: "inherit"`, đọc theo gói Lọc Động 2 Chiều `context-<Mxx>.md` + spec/contract/CR vừa viết -> `<ArtifactDir>/scratch/reaudit-<Mxx>.md`, trả tóm tắt `< 1.500` ký tự) và vá sạch 100%. Đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md`, `PROGRESS.md` (Sticky theo ngữ nghĩa Wave hiện tại + Telemetry + `W1`), chạy đủ 5 lệnh `05-tools/` (`application_tests: Not Run`), và hiển thị trực tiếp Mermaid `UF-<Mxx>-01` kèm link nguồn.
```

### 4.1. Bảng Nhắc Bẫy Đặc Thù Cần Dán Vào `<DAN_BAY_DAC_THU_MXX>`

| Module | Tên tệp Spec & Contract Dự kiến | Các Bẫy Nghiệp vụ & Kiến trúc Bắt buộc Soi Kỹ Trong Pha 1B–3 |
|---|---|---|
| **`M08`** | `M08-CONTRACTS-ONBOARDING.md` + `M08-START-AUTHORIZATION.md` (`C08`) | Tách `document_type` (`MSA/CONTRACT/ADDENDUM`) vs `service_model` (`RETAINER/ONE_OFF`); `1` MSA có nhiều `SOW/Projects` idempotent theo `handoff_key` (`CEO-U04`); `M08-F04` tách cổng mở Delivery khỏi cổng chi Media (`M08-AC02`); điều khoản `notice_deadline` / không auto-renew bằng timer (`RV03`); ràng buộc DPA cho `O06` (`AGGREGATE_ONLY` vs `SCOPED_PII_WITH_DPA`); settlement khi chấm dứt sớm giữ minimum commitment; khóa `Pending Consumer Verification at Wave 4` với `M15`/`M11`/`M12` và nối `C16`. |
| **`M09`** | `M09-AR-RECEIPTS-RECONCILIATION.md` + `M09-ALLOCATION-REFUND-EVENTS.md` (`C09`) | Tách cứng `M09.Bank_Accounts` (`O04`, `1` pháp nhân `2` chi nhánh `GM-08`) khỏi `M22.Employee_Bank_Accounts`; deduplication xuyên nguồn Bank API + Sao kê (`M09-AC01`); bảo toàn bất biến reserve hoàn tiền `Available = C - R - A - Ru >= 0` & `Ra(a) <= A_effective(a)` (`Master 3.13.4`, `M09-AC03`); phân loại `Short-payment / Bank fee / Write-off` không sinh hoa hồng tiền mặt (`RV07`); `Finance_Periods` (`DEP-02`) khóa posting & close không chờ I/O ngoài dưới DB lock (`M09-AC04`); `Unidentified` payment & trả hộ không đổi pháp nhân bừa (`CEO-U10`). |
| **`M10`** | `M10-COMMISSIONS-PAYOUTS.md` + `M10-COMMISSION-PAYOUT-ROUTE.md` (`C10`) | Đóng băng `Policy_Snapshots` bất biến (đổi owner/policy không sửa entitlement lịch sử `M10-AC03`); chia pool `Hunter/Renewal/Referral` tổng share `= 1`; base loại trừ `VAT / MEDIA_PASS_THROUGH / Write-off` và tách rule `PRODUCTION` (`M10-AC01`, `RV18`); giữ `PendingPolicy Fail-Closed` khi `O07` chưa active; không mặc định `quality_factor = 1` khi thiếu khảo sát (`M10-F04`); đảo một phần sau `Paid`/khóa kỳ bằng bút toán adjustment kỳ mở (`M10-AC04`); chỉ phát hành `1` payout route sang `M22-F18` (`INV-03`). |
| **`M17`** | `M17-BUDGETS-MEDIA-FUNDING.md` + *(đánh giá tách `C17` cho `M15`/`M18`)* | Tách tuyệt đối `4` rổ tiền `GLOSSARY.md` (`Scope 1..4`); `Available = Approved - Actual - OutstandingCommitment` không cộng/trừ trùng (`M17-AC01`); `M17-F05` chặn dùng tiền khách A cấp chi Media khách B (`M17-AC02`); dữ liệu stale/thiếu ở `M17-F06` hiển thị `Unknown`/`Degraded` không tô xanh giả (`M17-AC03`); tách quyết định cần hay không tách Public Contract `C17` cho `M15-F05` (Wave 4) và `M18-F08 P&L` (Wave 5). |

---

## 5. Bộ Prompt Kết Wave 3 (`Wave Audit → /grill-me → Ký Reviewed Wave 3`)

Thực thi đúng trình tự 3 bước như Wave 2 ngay sau khi cả `5/5` module (`M07, M08, M09, M10, M17`) đều đã đạt `Draft_Complete`:

### Prompt 5A — Kiểm Toán Tổng Hợp Wave 3 (`crm-pm-governance wave-audit` — Read-Only)

```text
Dùng skill crm-pm-governance chế độ `wave-audit` rà soát tổng thể cụm Wave 3 (M07, M08, M09, M10, M17 và các Public Contracts Wave 3) cùng toàn bộ giao điểm với Wave 1/1.5 và Wave 2 (C01, C02, C03, C13, C14, C16, C19, C20, C23, C24) để chuẩn bị cho phiên `/grill-me` chốt Wave 3.

Yêu cầu bắt buộc:
1. Tuân thủ Protocol v2 (AGENTS.md Mục 4) & Read-Only 100% trên `00-master/`, `01-architecture/`, `02-specs/` (tuyệt đối KHÔNG tự ý sửa file spec/contract hay sổ `GAPS/RAID/active-task` trong phiên Audit).
2. Phân chia Subagent `research` (bắt buộc giữ `Model: "inherit"`) đọc song song theo cụm (`M07↔M08`, `M09↔M10`, `M17↔M08/M09/M15`, và giao điểm Wave 1–2 + `Luồng C`); mỗi Subagent chỉ nạp `context-<Mxx>.md` (`2-Way Graph Filtered`), `Research/Completion Plan`, `Spec/CR` và các Contract/ADR thuộc danh sách trực tiếp của cụm được giao (chỉ mở `Read-on-Demand` khi phát hiện nghi vấn mới), ghi báo cáo chi tiết ra `<ArtifactDir>/scratch/` và gửi tóm tắt `< 1.500` ký tự.
3. Soi kỹ: (a) lệch hợp đồng/nhãn giữa M07-M08-M09-M10-M17 và Wave 1–2; (b) bất biến 4 rổ tiền (`GLOSSARY.md`), reserve hoàn tiền, khóa kỳ `Finance_Periods`, `PendingPolicy`, `INV-26..28` & `SELECT ... FOR UPDATE`; (c) ma sát UX (`RSK-02`), dữ liệu sống `CUTOVER_INFLIGHT` công nợ/hợp đồng đầu kỳ (`RSK-04`) và kiến trúc `Single-Cluster PostgreSQL-First` cho `SL04/SL05` (`Cost-of-Complexity Guard` theo `RAID.md`); (d) tình trạng các mục mở `Luồng C` (`DEP-02, O04, O02, O06, O07`).
4. Xuất báo cáo hợp nhất tại `03-planning/audits/wave3-ba-pm-audit-YYYYMMDD.md` kèm Danh sách Câu hỏi Quyết định Ưu tiên (`GM3-01..NN`) cho phiên `/grill-me`, cập nhật điều hướng `03-planning/README.md` & `PROGRESS.md`, giữ `application_tests: Not Run` và chạy đủ 5 lệnh `05-tools/`.
```

### Prompt 5B — Phiên `/grill-me` Chốt Tồn Đọng Liên Module Wave 3

```text
Đọc báo cáo kiểm toán `03-planning/audits/wave3-ba-pm-audit-[NGAY].md` và toàn bộ câu hỏi ưu tiên `GM3-*`. Hãy chạy `/grill-me` hỏi tôi giải quyết lần lượt từng quyết định Tầng 1/Tầng 2/Tầng 3 (kèm phương án `(Recommended)`, đánh đổi, tác động `PG-First` & `Cost-of-Complexity`).

Yêu cầu: Phiên này giữ Read-Only 100% trên `00-master/`, `01-architecture/`, `02-specs/`. Sau khi chốt xong toàn bộ nhánh, lập Biên bản Quyết định chính thức tại `03-planning/audits/wave3-grill-me-decisions-YYYYMMDD.md` (gắn mã `decision_ref`, danh sách `[PENDING-MASTER-MERGE]` bổ sung vào `MASTER-DELTA-QUEUE.md`, và lộ trình thực thi áp dụng sạch trước khi ký `Reviewed`), cập nhật `03-planning/README.md` & `PROGRESS.md`, và chạy đủ 5 lệnh `05-tools/` (`application_tests: Not Run`).
```

### Prompt 5C — Áp Dụng Phán Quyết Wave 3, Ký `Reviewed` & Kiểm Tra Tùy Chọn `Master Sync`

```text
Dùng skill crm-ba-spec thực thi trọn vẹn Biên bản Quyết định `03-planning/audits/wave3-grill-me-decisions-[NGAY].md` (và mọi đáp án `Luồng C` còn lại nếu đã nhận đủ):
1. Cập nhật đồng bộ cụm Draft Wave 3 (`M07..M17` & Contracts), mở/áp dụng/archive `CR-*` cho mọi phần ảnh hưởng đến Wave 1–2 đã `Reviewed` (`[PENDING-BACKSYNC] = 0`, vẫn giữ nguyên khóa `M16/C16/SL01` Simple Mode cho Bước `20b`), cập nhật `GAPS.md`, `RAID.md`, `MASTER-DELTA-QUEUE.md`.
2. Thực hiện Fresh-Context Re-Audit xác nhận sạch 100% phát hiện, và nâng trạng thái cả 5 module + Contracts Wave 3 lên **`Reviewed`** (ghi đủ `Approved_Scope`, `Approved_By: Chủ dự án`, `Decision_Ref`, `Approved_At`, giữ nguyên nhãn `[PROPOSED]`, đóng checklist `WAVE-3-PLAN.md`, đồng bộ `02-specs/README.md`, `DECOMPOSITION-PLAN.md`, `active-task.json`, `PROGRESS.md`).
3. Chạy đủ `--build-registry` + 4 lệnh kiểm chứng `05-tools/` (giữ `Documentation-Only`, `application_tests: Not Run`).
4. **Cổng đánh giá `Master v1.9 -> v2.0` (Tùy chọn, KHÔNG tự ý sửa Master):** Chạy `python 05-tools/sync_master_baseline.py --dry-run` đối chiếu `03-planning/MASTER-DELTA-QUEUE.md`, trình báo cáo tóm tắt khối lượng thay đổi và hỏi tôi xác nhận giữa: (A - Recommended) tiếp tục giữ ổn định `Master v1.9 SHA-256` tới hết Wave 5 / Đầu Wave 6 để không xê dịch dòng truy vết khi làm Wave 4–5, hay (B) kích hoạt `crm-pm-governance` chế độ `master-sync` nâng `Master v2.0` ngay trước Wave 4.
```

---

## 6. Checklist Phòng Tránh `5` Lỗi Hay Gặp Khi Mở Phiên Mới

| Rủi ro Hay Gặp từ Wave 1–2 | Cách Prompt Ở Trên Đã Chặn Sẵn | Việc Bạn Cần Kiểm Khi Nhận Kết Quả |
|---|---|---|
| **1. Tin ô tóm tắt `...` hoặc đọc tràn Contract/ADR ngoài phạm vi** | Ép Protocol v2 đọc nguyên file nguồn **đúng các `contracts/*.md` + `ADR-*` thuộc Lớp 2 (`2-Way Graph Filtered`)** của `context-<Mxx>.md` & chạy `--verify-packet` (các file ngoài phạm vi chỉ xem ở Registry + `Read-on-Demand`). | Xem mục Protocol v2 trong `PROGRESS.md` có ghi rõ đường dẫn gói + `--verify-packet` hợp lệ không. |
| **2. Sửa chéo file đã `Reviewed` không có `CR-*`** | Khóa cứng `Luồng B`: mọi sửa đổi trên Wave 1–2 (`M01..M24`, `C01..C24`) phải qua `02-specs/changes/CR-*.md`. | Nếu file Wave 1–2 thay đổi, kiểm tra đã có `CR-*` lưu trong `archive/` và `0` `[PENDING-BACKSYNC]`. |
| **3. Lệch Manifest `3` chiều (`ISS-01`) hoặc lọt miễn trừ checker** | Bắt buộc đồng bộ `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md` và cấm đưa `M07..M17` vào `PRE_USER_FLOW_MODULES` / `PRE_BA_V2_MODULES`. | Kiểm `verify_module_spec.py` trả `cross_doc_consistency.passed: true` và `partial_trace_warnings: {}`. |
| **4. Tự bịa số liệu `O02 / DEP-02 / O07` hoặc Over-engineering** | Tách 2 chặng (`Pha 1B` trước -> `/grill-me`), giữ tham số chưa chốt ở `Fail-Closed` (`M23.Policy_Versions = DRAFT`) & khóa `PG-First`. | Không thấy tỷ lệ thuế/giảm giá/hoa hồng giả ghi thành `[MASTER]`; có phương án `MVP Thin-Slice` cho `SL04/SL05`. |
| **5. Quá tải context phiên dài / thiếu User Flow Mermaid** | Bắt buộc Subagent Re-Audit ghi `<ArtifactDir>/scratch/` (`< 1.500` ký tự về Coordinator) và hiển thị Mermaid `UF-Mxx-01` (không `<br/>`) ở câu trả lời cuối. | Câu trả lời cuối có hiện khối Mermaid User Flow kèm link dòng chỉnh sửa được và báo `application_tests: Not Run`. |
