# M07 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Kế hoạch điều phối thực thi đặc tả cho `M07` theo [MODULE-COMPLETION-PLAN.md](../templates/MODULE-COMPLETION-PLAN.md) và [WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md). Đây là **kế hoạch điều phối thực thi đặc tả**, không thay thế [Master v1.9](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và không sao chép lặp lại nội dung chi tiết của [GAPS.md](../GAPS.md) (`M07` & `C07` đã được Chủ dự án ký nâng **`Reviewed (Conditional)`** ngày `2026-11-22` theo `DEC-20261122-WAVE3-GRILL-ME` & `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122`).

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M07` — `Danh mục dịch vụ, Báo giá, SOW & Phê duyệt Chào bán` *(Catalog phiên bản theo hiệu lực, Quote/Quote_Lines 3 nhóm phí `SERVICE / PRODUCTION / MEDIA_PASS_THROUGH`, Quote_Revisions, SOW dự thảo/loại trừ, Tính giá/Cost/Margin, Trình duyệt ngoại lệ & Ghi nhận chấp thuận/từ chối của khách hàng)*
- **Kế hoạch Wave chủ quản:** [WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md) *(Module số `1` mở đầu chuỗi `M07 → M08 → M09 → M10 → M17`)*
- **Gói ngữ cảnh Protocol v2:** `C:/Users/SONY/.gemini/antigravity/brain/fa8f6e99-3113-4d3c-9c7c-4a826c9d7748/scratch/context-M07.md` *(đã sinh & kiểm `--verify-packet` tại Phiên 2 đóng Wave 3: `context_valid: true, issues: []`, `token_telemetry: UNKNOWN`; hồ sơ nghiên cứu [m07-research-20261118.md](../research/m07-research-20261118.md))*
- **Trạng thái hoàn thành đặc tả:** `Reviewed (Conditional)` *(Đã hoàn tất Chặng 1 & Chặng 2 ngày `2026-11-18`, hoàn tất Phiên 1 & Phiên 2 đóng Wave 3 ngày `2026-11-22` theo `DEC-20261122-WAVE3-GRILL-ME` & `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122`: nâng [M07-CATALOG-QUOTING.md](../../02-specs/modules/M07-CATALOG-QUOTING.md) và Public Contract [C07 — M07-QUOTE-COMMITMENT.md](../../02-specs/contracts/M07-QUOTE-COMMITMENT.md) lên **`Reviewed (Conditional)`** sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`, archive [CR-20261118-M07-COMMERCIAL-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261118-M07-COMMERCIAL-ALIGNMENT.md) & [CR-20261122-WAVE3-BACKSYNC-CLOSING.md](../../02-specs/changes/archive/CR-20261122-WAVE3-BACKSYNC-CLOSING.md) với `[PENDING-BACKSYNC] = 0`; [Phiếu hỏi Luồng C v2](../gates/wave3-finance-legal-questionnaire-20261118.md) giữ `Fail-Closed` tại `GAP-M07-01..03` / `M23.Policy_Versions = DRAFT` kèm `Safe Default Pilot` `GM3-08`; giữ nguyên giai đoạn `Documentation-Only`)*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). Tuyệt đối không tự bịa danh mục dịch vụ, bảng giá, công thức giá vốn, thuế suất hay ngưỡng giảm giá thay Phòng Tài chính/Kế toán & Chủ dự án (`O02`, `DEP-02`), không kéo `M08` (Hợp đồng/Onboarding) hay `M15` (Brief Wave 4) vào `M07`, và không viết DDL/mã nguồn ứng dụng.

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`14` owned IDs — `requirements.json`):** `BR03`, `FR14`, `M07-AC01`, `M07-AC02`, `M07-AC03`, `M07-AC04`, `M07-F01`, `M07-F02`, `M07-F03`, `M07-F04`, `M07-F05`, `M07-F06`, `M07-F07`, `UC05`.
- **Nhóm `missing_owner` liên quan cần quy vùng truy vết (`22` IDs — `context-M07.md` / `GAP-03`):** `CEO-U02`, `CEO-U04`, `CEO-U20`, `CMO-U11`, `CR06`, `CR14`, `CX-U10`, `CX-U11`, `CX-U16`, `CX-U21`, `DB04`, `INT06`, `INT08`, `INT09`, `INT27`, `INT28`, `RV07`, `RV18`, `U13`, `U19`, `WF-U02`, `WF03` *(cộng rà điểm chạm `CEO-U01`, `CEO-U03`, `CONTRACT-L0266`, `ENTITY-L2767/2768/2770/2783`)*
- **Mục & Dải dòng Master v1.9:**
  - `3.6 Báo giá đơn hàng hợp đồng công nợ và hoa hồng`: `L748–L749`
  - `3.6.1 FR14 Danh mục dịch vụ và báo giá` & `ĐẶC TẢ MODULE M07`: `L750–L789`
  - `3.13.3–3.13.5` (Chuỗi `Deal -> Quote -> Contract`, state machine `Quote revision`): `L1500–L1501`, `L1539`
  - `4.5 UC05 Báo giá và phê duyệt ngoại lệ`: `L2135–L2147`
  - `5.13 Quotes, Quote_Lines, SOW & Approvals`: `ENTITY-L2767`, `ENTITY-L2768`, `ENTITY-L2770`, `ENTITY-L2783`
  - `9.12` (`CEO-U01..04`, `CEO-U20`), `B.2 Mẫu SOW và nghiệm thu`: `L3688–L3691`, `L3707`, `L4306–L4309`
  - `A.6 O02`: `L4210`
- **ADR & Contract đầu vào bắt buộc (`Reviewed`):** `ADR-001..009`; Contracts: `C02` ([M02-DEAL-WON-HANDOFF.md](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md) — gồm Deal Won snapshot & quy tắc rút cổng bắc cầu `FAST_TRACK_APPROVED` khi `M07 Quote` sẵn sàng theo `GM-09B`), `C01` ([M01-IDENTITY-PROFILE-EVENTS.md](../../02-specs/contracts/M01-IDENTITY-PROFILE-EVENTS.md)), `C03` ([M03-INBOX-TRIAGE-HANDOFF.md](../../02-specs/contracts/M03-INBOX-TRIAGE-HANDOFF.md) — gửi offer có kiểm quyền liên kết `LINKED_SUBJECT_OWNER`), `C14` ([M14-PRINCIPAL-ACCESS-DECISION.md](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md)), `C16` ([M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md) — `ProjectChangeRequestRaised`), `C19` ([M19-DURABLE-INGEST-OUTBOX.md](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md)), `C20` ([M20-SUPPRESSION-PRIVACY-GATE.md](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md)), `C23` ([M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) — `M23-F04 Approval_Matrix_Rules/Requests/Decisions`, `M23-F09` Assets, `M23-F11` Shared Dictionaries, `M23-F12` Lane 2), `C24` ([M24-PRODUCTIVITY-CACHE-QUEUE.md](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)).
- **Ngưỡng áp dụng `INV-26..28` cho `M07`:**
  - **`INV-26`:** Toàn bộ gửi bản chào giá/PDF tới khách qua kênh ngoài (`M07-F05`) bắt buộc ủy thác qua `M03` (`C03-P03`) / `M19` (`C19`, `lease_token` CAS & 8-branch Reaper) kèm kiểm `M20` consent/suppression tại dispatch; thông báo duyệt nội bộ & sự kiện domain sử dụng `M23-F12` (`Lane 2`) hoặc 1 giao dịch PostgreSQL nguyên tử (nếu thuần nội bộ DB).
  - **`INV-27`:** Các bảng lưu trữ bản chụp bất biến của báo giá/SOW đã phát hành (`Quote_Revisions`, `SOW_Drafts` hoặc ghi chú đính kèm) nếu lưu PII người liên hệ/người ký (họ tên, SĐT, email) bắt buộc thiết kế theo chuẩn `Nhóm A Content-Immutable` có khóa dòng **`SELECT ... FOR UPDATE` trên `Lane 3`** + `redacted_deletion_ledger_ids uuid[]` + `pending_erasure_ledger_ids uuid[]` + `active_legal_hold_ids uuid[]` + giữ nguyên `content_sha256` gốc & tính riêng `redacted_content_sha256` theo `GM-05` (**cấm** dùng `privacy_redacted_at IS NULL`).
  - **`INV-28`:** Tách riêng ca `200 OK` vs `409 Conflict` trong ma trận `## 6.2` (`approve`, `create-revision`, `record-acceptance` trùng/lệch version hoặc quá `expires_at` theo `M07-AC03/04`) và đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md`.

---

## 3. Đầu ra Cần Hoàn thành

- [x] **Hồ sơ Nghiên cứu Tiền bóc tách (`Pha 1`):** [m07-research-20261118.md](../research/m07-research-20261118.md) khảo sát `12` chiều CPQ/Quote/SOW Agency, định danh lỗ hổng ngoài catalog, tách 4 rổ tiền, 3 nhóm phí & differential 5 chiều.
- [x] **Đặc tả Module:** [M07-CATALOG-QUOTING.md](../../02-specs/modules/M07-CATALOG-QUOTING.md) (`Status: Draft_Complete` — đủ `6` mục chuẩn, `Implementation_Complexity: L` PG-First `SL04`, `9` cột trace cho `14` owned + `22` `missing_owner` + `CONTRACT-L0266`/`ENTITY-L2767`, User Flow 2 tầng `UF-M07-01..04` & bảng truy vết `5` cột khớp mã Test `## 6.2`, `7` chức năng `M07-F01..07` đủ `6` phần con EARS, bảng `ADR-004` `1 bảng = 1 dòng` gồm `INV-27` trên `Quote_Revisions`/`SOW_Drafts` & `Nhóm C Append-Only`, bảng BOPLA Server DTO `4.5`, `Progressive Disclosure` & `Templates` tại `5`, `CUTOVER_INFLIGHT` từ Excel tại `6.1`, `27` dòng test matrix `10` cột tách `200 OK` vs `409` giữ `Not Run`).
- [x] **Public Contract (`C07`):** [M07-QUOTE-COMMITMENT.md](../../02-specs/contracts/M07-QUOTE-COMMITMENT.md) (`Status: Draft (Surface Frozen)`, tách riêng khỏi `C08` theo `BLK-M07-01`, đủ `12` phần + `6` cổng `C07-P01..P06` JSON Schema & Examples + Event Envelope JSON + `6` Published Events + `8` Subscribed Groups + `C07-T01..T10` `Not Run`).
- [x] **Change Proposals Liên quan (`Luồng B`):** [CR-20261118-M07-COMMERCIAL-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261118-M07-COMMERCIAL-ALIGNMENT.md) (`Applied & Archived`, `[PENDING-BACKSYNC] = 0`) mở rộng additive trên `C20/M20`, `C23/M23` (gồm `S-T08`), `C14/M14`, `C03/M03`, `C02/M02`, `C24/M24`; giữ khóa nguyên vẹn `M16/C16/SL01`.
- [x] **Đồng bộ Kho & Đăng ký:** [GAPS.md](../GAPS.md) (`GAP-M07-01..04` đủ 10 cột chuẩn kho/7 trường mở), [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) (`MDQ-13`), [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding & Research`) | Tái sinh & `--verify-packet` `context-M07.md`; đọc đầy đủ Master (`3.6.1`, `4.5`, `5.13`, `B.2`), `C01/C02/C03/C13/C14/C16/C19/C20/C23/C24`, `ADR-001..009`, và lập hồ sơ nghiên cứu `M07` | `Done` | Đã đọc trọn `10/10` Contract, `9/9` ADR & Master; xuất [m07-research-20261118.md](../research/m07-research-20261118.md) ngày `2026-11-18` |
| 2 | Pha 2 (`Clarify` + Đầu vào `Luồng C`) | Tổng hợp kết quả từ [Phiếu hỏi Luồng C Wave 3](../gates/wave3-finance-legal-questionnaire-20261118.md) (`O02`, `DEP-02`); hỏi Chủ dự án chốt các quyết định Tầng 1 `BLK-M07-01..05` qua công cụ hỏi tương tác / văn bản | `Resolved_Architecture (Pending Luồng C)` | Chủ dự án đã chốt Phương án **A `(Recommended)`** cho `5/5` quyết định `BLK-M07-01..05` qua `/grill-me` `2026-11-18`; tham số `O02/DEP-02` giữ `DRAFT Fail-Closed` sẵn sàng sang Chặng 2 |
| 3 | Pha 3 (`Author`) | Kiểm lại packet (`--verify-packet`); soạn `M07-CATALOG-QUOTING.md`, Public Contract `C07`, `CR-20261118-M07-COMMERCIAL-ALIGNMENT` & cập nhật `GAPS.md` + `MDQ-13` | `Done` | Hoàn tất ngày `2026-11-18`; giữ `M07 = Draft_Complete`, `C07 = Draft (Surface Frozen)`, giữ `O02/DEP-02` `Fail-Closed` |
| 4 | Pha 4 (`Analyze & Verify`) | Chạy Fresh-Context Re-Audit bằng `research` subagent (`Luồng A`); vá sạch `100%` findings (`0 CRIT / 3 HIGH / 2 MED`); đóng/archive `CR-*` (`[PENDING-BACKSYNC] = 0`); chạy `--build-registry` + `4` lệnh `05-tools/` | `Done` | Báo cáo Re-Audit lưu tại `scratch/reaudit-M07.md`; toàn bộ `6/6` nhóm findings đã khắc phục sạch trước verification cuối |
| 5 | Kết phiên (`Handoff`) | Cập nhật bảng `02-specs/README.md`, `DECOMPOSITION-PLAN.md`, `active-task.json`, `PROGRESS.md`, `WAVE-3-PLAN.md`, phiếu kế hoạch này & chuẩn bị mở `M08` | `Done` | Giữ `Documentation-Only`, `application_tests: Not Run` |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

- **Nguyên tắc xử lý:** Khi mở phiên `M07`, Agent liên tục xử lý các phần việc chuẩn hóa (Grounding, Research, kiểm kê schema/IDs, soạn phần độc lập với thông số chưa chốt dưới dạng `Fail-Closed`), **tuyệt đối không tự chốt nghiệp vụ `O02` / `DEP-02` hay tự giả định ranh giới Contract/Approval Matrix**.

| ID Chặn | Vấn đề / Quyết định Còn thiếu | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Điều kiện Tiếp tục | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M07-01` | **Cấu trúc Public Contract đầu ra của `M07`:** Tách riêng `M07-QUOTE-COMMITMENT.md` (`C07`) ở phiên `M07` rồi mới tách `M08-START-AUTHORIZATION.md` (`C08`) ở phiên `M08`, hay giữ tên file gộp `M07-M08-COMMERCIAL-COMMITMENT.md` (ghi tạm trong `DECOMPOSITION-PLAN.md`) và khóa phần `M07` trước? | `Decision` | Chủ dự án | Xác nhận quy ước tên & ranh giới Contract ở Pha 2 `M07` trước khi vào Pha 3 | `Resolved (Option A — Tách C07 riêng tại Chặng 2 M07, giữ C08 cho M08)` |
| `BLK-M07-02` | **Đầu vào Danh mục dịch vụ, Thuế, Cost Estimate & Ngưỡng duyệt ngoại lệ (`O02`, `DEP-02`, `GAP-M16-06`):** Chốt tách 3 loại dòng `SERVICE / PRODUCTION / MEDIA_PASS_THROUGH`, nguyên tắc tính `margin` khi thiếu cost (`Unknown`), thuế suất kế toán xác nhận, và ma trận ngưỡng giảm giá/lệch margin/lịch thu (`M23-F04`). | `Dependency` | Phòng Tài chính/Kế toán + Chủ dự án *(qua [Phiếu hỏi Luồng C](../gates/wave3-finance-legal-questionnaire-20261118.md))* | Nhận trả lời `Luồng C` cho `O02` & `DEP-02` (nếu cấu hình số liệu cụ thể chưa chốt kịp thì khóa cơ chế `M23.Policy_Versions = DRAFT Fail-Closed` cho phần số liệu định lượng, không chặn viết spec) | `Resolved_FailClosed (Option A: 4 rổ tiền + numeric, 1 currency/rev ở SL04, Cost C14-P07/thủ công Unknown, M23.Policy DRAFT Fail-Closed; số liệu Luồng C Open)` |
| `BLK-M07-03` | **Phạm vi vô hiệu hóa duyệt khi sửa Revision (`CEO-U02`, `INT08`) & Cơ chế Khách chấp thuận (`M07-F06`, `CEO-U03`):** Chọn (a) vô hiệu hóa toàn bộ chữ ký nội bộ khi tạo revision mới vs (b) chỉ xét lại đúng chiều duyệt bị tác động (`Price/Discount`, `Cost/Margin`, `Payment Terms`, `Scope/Exclusions`), và định nghĩa bằng chứng chấp thuận hợp lệ của người đại diện khách hàng (`PORTAL_CLIENT` vs file PDF/Email xác thực). | `Decision` | Chủ dự án + Pháp chế | Chốt state transition & rule vô hiệu hóa duyệt ở Pha 2 `M07` | `Resolved (Option A — Differential 5 chiều nội bộ + Hủy 100% chấp thuận khách; SL04 dùng PORTAL_CLIENT hoặc PDF/Email M23.Assets CLEAN + C01-P03 + Revalidate)` |
| `BLK-M07-04` | **Bắc cầu với `M02 FAST_TRACK_APPROVED` (`GM-09B`) & Nhánh Renewal (`M08-F06`):** Quy định luồng liên kết khi `Deal` nhận Quote từ `M07` (ẩn/tắt cổng `FAST_TRACK_APPROVED` tạm thời của `SL03`), và xử lý lập Quote gia hạn/phụ lục xuất phát từ `M08` hoặc Deal mới từ `M02`. | `Decision` | Chủ dự án + Sales Lead | Chốt ranh giới luồng `M02 <-> M07 <-> M08` và xác định có cần `CR-*` additive trên `M02/C02` không | `Resolved (Option A — Flag M07_QUOTE_GATE_ENABLED: Grandfather WON cũ, chặn Fast-Track Deal OPEN; gửi qua M03 + C19 fallback via CR-* Chặng 2 lên C02/C03/C20/C23; Gia hạn/CR qua C07)` |
| `BLK-M07-05` | **Điểm nối `Brief` từ `M15` (`Wave 4`):** `M07-F02` lấy `Brief` và `M07-F01` liên kết gói dịch vụ sang `M15` (`M15-F03`), nhưng `M15` thuộc `Wave 4`. | `Dependency` | `WAVE-3-PLAN.md` (`Scope Guardrail`) | Giữ cổng/trường `brief_ref` & Typed Snapshot trên `M07` ở chế độ `Pending Consumer Verification at Wave 4`; **không** kéo `M15` sang Wave 3 | `Resolved (Option A — brief_ref Optional Typed Stub Wave 4 + áp dụng INV-27 Lane 3 trên Quote_Revisions/SOW_Drafts)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

Module `M07` chỉ được đánh dấu hoàn thành đặc tả (`Draft_Complete`, sau đó nâng `Reviewed` theo ngưỡng Wave 3) khi đạt đủ:
1. Bao phủ `100%` (`14/14`) IDs `owner == M07` và `22` IDs `missing_owner` liên quan (`GAP-03`); truy vết khép kín `Nguồn → M07-F01..07 / User Flow 2 tầng (UF-M07-*) / Contract → Test (## 6.2)` giữ nguyên `Not Run`, kèm hiển thị khối Mermaid User Flow trong phản hồi bàn giao.
2. Toàn bộ quyết định Tầng 1 (`BLK-M07-01..05`) đã chốt rõ hoặc khoanh ranh giới `Pending Consumer Verification at Wave 4`; mọi tham số mở Tầng 2 (`O02`, `DEP-02`, `GAP-M07-*`) đã đăng ký đủ `7` trường vào [GAPS.md](../GAPS.md) ở chế độ `Fail-Closed`.
3. Mọi điều chỉnh phát sinh trên tài liệu Wave 1/1.5 hoặc Wave 2 đã `Reviewed` (nếu có) đã hoàn tất `CR-*` và archive (`[PENDING-BACKSYNC] = 0`).
4. Vượt qua đủ bộ kiểm chứng toàn kho (`--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py`) với `application_tests: "Not Run"`, giữ nguyên giai đoạn **`Documentation-Only`**.
