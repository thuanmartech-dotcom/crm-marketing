# Playbook Chế độ `module`: Bóc tách & Hoàn thiện Module (`M01–M24`)

Chắt lọc quy trình 4 pha từ **BMAD Analyst** (đào sâu nghiệp vụ), **Spec-Kit** (`/clarify` + `/analyze`), **EARS** (`spec-workflow-mcp`) và **Traceability Gate** (`srs-dd`). Áp dụng tạo mới/hoàn thiện `M01–M20` (gồm hoàn thiện `M18-F01–07`); riêng các module đã `Reviewed` (`M14/16/19/20/23/24`) hoặc legacy `M21/22` khi cần sửa phải đi qua `review-change` (`CR-*`).

---

## 0. Bốn Quy ước Nền đã khóa trước khi Bóc tách (`Pre-Flight Conventions`)

1. **Truy vết mở rộng nhóm `221 missing_owner` & `PLATFORM` (`GAP-03`):**
   - Ngoài các ID có `"owner": "Mxx"` trong [requirements.json](../../../../03-planning/trace/requirements.json), Agent bắt buộc quét thêm các ID thuộc nhóm `missing_owner` / `PLATFORM` (`U01–24`, `CEO/CMO/CX/SEC/WF-U*`, `INT*`, `RV*`, `OC*`, `DB*`, `NFR01–12`, `O01–08`, `ENTITY-L*`) có liên quan trực tiếp đến `Mxx` để đưa vào bảng `Requirement trace` & `Test matrix` của `Mxx` (ghi rõ vai trò `Primary Owner` hoặc `Consumer`). Chưa sửa cứng `build_delivery_inventory.py` cho tới cuối Wave 5.
2. **Độ sâu `Per-Function` (`Mxx-Fyy`), User Flow 2 Tầng & Cấu trúc Chuẩn 6 Phần Con bên trong mỗi tệp `MODULE-SPEC.md`:**
   - Giữ đúng 1 tệp chuẩn `02-specs/modules/Mxx-TEN-MODULE.md` (đủ 6 mục cấp `##` của `MODULE-SPEC.md`), nhưng trong **Mục `3. Hành vi`** bắt buộc có:
     - `### 3.0A. Tổng quan Cơ chế Hoạt động & Hành trình Người dùng của Module` gồm 2 khối rõ ràng theo [user-flow.md](user-flow.md):
       - `#### 3.0A.1. Kiến trúc Luồng Xử lý & Cổng Nền tảng` (giải thích cơ chế kỹ thuật + sơ đồ nối các chức năng `Mxx-Fyy` với `M14`, `M19`, `M20`, `M23`, `M24`).
       - `#### 3.0A.2. Hành trình Người dùng Tổng quan (Tầng 1 — UF-Mxx-01) & Bảng Truy vết` (sơ đồ Mermaid `flowchart TD`/`LR` phân vai `8–15` bước chính, tuân thủ Non-Disclosure/Masking + bảng truy vết 5 cột khớp mã Test tại `## 6.2`; sơ đồ khối kỹ thuật ở `3.0A.1` **không thay thế** mục này).
     - `### 3.0B. Mô hình Máy trạng thái Cốt lõi` (`stateDiagram-v2` nếu có ≥ 3 trạng thái, hoặc nêu rõ `N/A` kèm lý do nếu stateless).
     - Tách riêng từng tiểu mục `### 3.x Mxx-Fyy — <Tên chức năng>` cho **100% chức năng** của module (đủ danh mục trong `FUNCTION-CATALOG.md`), mỗi chức năng gồm đủ 6 phần con: (1) `- **Mục tiêu & Phạm vi:**`, (2) `- **Tác nhân & Kích hoạt:**`, (3) `- **Tiền điều kiện & Đầu vào bắt buộc:**`, (4) `- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:**` (kèm ví dụ thực tế dễ hiểu), (5) `- **Đồng thời, Idempotency & Tác động phụ / Outbox:**` (hoặc ghi rõ `N/A` có lý do), và (6) `- **Ngoại lệ & Quy tắc Hành vi (EARS):**` gắn `[MASTER]`/`[PROPOSED]`/`[OPEN-GAP]` kèm mã rule cục bộ (vd: `R-M01-F01-01`) và mã Test liên kết; khi chức năng có `>= 3` nhánh ngoại lệ/chờ duyệt/đua `409`/phục hồi phức tạp, đặt **Sơ đồ User Flow Chi tiết Tầng 2 (`UF-Mxx-02..NN`)** ngay trong phần con (4) hoặc dưới heading cấp 4 `#### Luồng chi tiết UF-Mxx-02 — ...` ở cuối `### 3.x` (**tuyệt đối không dùng heading cấp 3 `###` phụ bên trong `### 3.x`**); kèm tách file `public contracts/` tại `02-specs/contracts/`.
3. **Tách bạch các Bảng gộp (`Unbundling Grouped Entities — GAP-04`) theo [ADR-004](../../../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md):**
   - Khi Master `5.13/5.18/5.20` khai báo gộp nhiều bảng trên 1 dòng, phải tách thành **1 bảng = 1 dòng** độc lập trong `erDiagram` và Từ điển cột `4.2` của `Mxx`.
   - **Dẫn chiếu trực tiếp [ADR-004](../../../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md) cho phân loại nhóm kế thừa** (không tự viết lại biến thể khác chuẩn): chỉ rõ mỗi bảng thuộc **`Nhóm A`** (`12` cột chuẩn gồm `branch_id`, `legal_entity_id`, `business_line_id` + `workspace_id NN`), **`Nhóm B-Catalog`** (`workspace_id NULL`, cho phép `CLIENT` đọc), **`Nhóm B-Governance-Sensitive`** (`workspace_id NULL`, khóa `app.current_workspace_type IN ('AGENCY', 'SYSTEM')`), hay **`Nhóm C Append-Only`** (gồm `occurred_at`, `received_at`, `correlation_id` — **tuyệt đối cấm `updated_at`, `updated_by`, `row_version`, `archived_at`**, áp dụng `Redact-Before-Insert`); đồng thời dùng `active_legal_hold_ids uuid[] DEFAULT '{}'` khi chịu chi phối `M20-F06`. Gắn nhãn `[MASTER]` cho thực thể/trường gốc, `[PROPOSED]` cho chi tiết hóa và giữ mã `ENTITY-Lxxxx`.
4. **Phân loại 7 Trường GAP & Tách `Safe Default` khỏi `Gate` (`INV-14`):**
   - Mọi tham số vận hành hoặc quy tắc còn mở (`O01–08`, `W-O*`, `P-O*`, `H-O*`, `GAP-*`) phải đăng ký đủ **7 trường phân loại** tại [GAPS.md](../../../../03-planning/GAPS.md) và ánh xạ vào bảng `4.3 Policy/Config Parameters` (`Chặn thiết kế? | Chặn triển khai? | Chặn kích hoạt? | Phạm vi bị chặn | Hành vi khi thiếu cấu hình (Fail-Closed) | Người quyết định | Điều kiện đóng`).
   - `Safe Default (Fail-Closed)` chỉ giúp tiếp tục viết luồng thiết kế mà **không chứng minh chức năng sẵn sàng triển khai**. Tuyệt đối không tự chọn một con số kinh doanh (như tỷ lệ hoa hồng, hạn mức ngân sách) rồi coi là mặc định an toàn; chức năng phụ thuộc phải giữ gate đóng (`Fail-Closed`). Thực thi cuốn chiếu từng module một (`4 pha / module`).

---

## Pha 1 — Grounding, Bước `Analyzed` (`Swarm Neon Collectors`) & Trace Harvest (`05-tools` Extractor + Contract-First)

Mục tiêu: Tổ chức đội Subagent chuyên trách thu thập chính xác `1:1` baseline Master v1.9 và bề mặt liên kết 24 module trước khi nghiên cứu, hỏi hay viết spec. **Tìm dữ kiện trong kho là việc của Agent — không hỏi lại quyết định đã có nếu chưa có bằng chứng hoặc bối cảnh mới cần mở lại.** Đọc trạng thái thực của từng tài liệu; danh sách module trong playbook chỉ là ví dụ lịch sử, không quyết định đường Draft/CR.

1. **Pha 0 & Pha 0A — Cổng Ngữ cảnh Protocol v2 + Bước `Analyzed` Thu thập Dữ liệu bằng Swarm Collectors (theo [AGENTS.md](../../../../AGENTS.md) Mục 4 & [analyzed-collector-protocol.md](analyzed-collector-protocol.md)):**
   - **Bước tiền trạm `0` token LLM:** Coordinator chạy lệnh trích xuất 4 lớp & lọc động 2 chiều (thay `<ArtifactDir>` bằng đường dẫn thực **ngoài kho** để không làm hỏng `verify_delivery_plan.py`):
     ```powershell
     python 05-tools/build_module_context.py --module <Mxx> --out "<ArtifactDir>/scratch/context-<Mxx>.md" --check-tokens
     ```
     *(Lưu ý: Script Python trích xuất không gọi LLM, nhưng việc đọc gói kết quả và nguồn dài vẫn tốn token; telemetry mặc định `UNKNOWN` trừ khi truyền `--transcript` của đúng phiên hiện tại.)*
   - **Phóng đội Swarm Collectors chuyên trách bước `Analyzed` (`gemini-4-neon-high`):** Thay vì Coordinator tự nạp toàn bộ tài liệu thô vào ngữ cảnh chính, Coordinator dùng `swarm` (`action: "add"`, `model: "gemini-4-neon-high"`, `workspace: "inherit"` — dự phòng `gemini-4-hydrogen-high` nếu hết quota Neon, hoặc `invoke_subagent`/`run_workflow` `Model: "flash"` nếu phiên không bật Swarm) chia `2–3` Collectors song song **đọc đúng nơi nguồn chuẩn**:
     - `collector-governance`: Đọc [active-task.json](../../../../03-planning/agent/active-task.json), mục `## 0. Sticky Wave Context` đầu [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md), mục `## 0` (Đường găng) đầu [GAPS.md](../../../../03-planning/GAPS.md), [INVARIANTS.md](../../../../01-architecture/INVARIANTS.md), [INDEX.md](../../../../01-architecture/INDEX.md), [GLOSSARY.md](../../../../01-architecture/GLOSSARY.md), kế hoạch Wave hiện tại (`03-planning/waves/WAVE-x-PLAN.md`) và phiếu kế hoạch module hiện tại (`03-planning/modules/Mxx-COMPLETION-PLAN.md`).
     - `collector-master-trace`: Đọc gói `<ArtifactDir>/scratch/context-<Mxx>.md`, dùng `read_file` (`StartLine`/`EndLine`) mở đúng các mục Master v1.9 trong [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md), đối chiếu `FUNCTION-CATALOG.md` và gom đủ `owned IDs` + `missing_owner/PLATFORM` + `ENTITY-Lxxxx`.
     - `collector-contracts-research`: Tra [CONTRACTS-REGISTRY.md](../../../../02-specs/CONTRACTS-REGISTRY.md) và **chỉ mở đọc toàn văn các `02-specs/contracts/*.md` và `ADR-*.md` nằm trong danh sách bắt buộc đọc của Lớp 2 (`2-Way Graph Filtered` — có điểm chạm thuận/ngược 2 chiều với `<Mxx>`)** *(các Contract/ADR ngoài Lớp 2 chỉ lấy tóm tắt tại Registry)* + hồ sơ `03-planning/research/mxx-research-*.md` nếu đã có.
2. **Ba Chốt Chống Bịa, Bàn giao `scratch/analyzed-*.md` & Tra cứu Giữa Phiên (`Read-on-Demand`):**
   - Mỗi Collector chạy chế độ **`EXTRACT-ONLY`** (chép nguyên văn `1:1` mọi ID, tên bảng/nhóm `ADR-004`, cột, Port/Event/JSON schema/enum/mã HTTP, `Status` thực và nhãn `[MASTER]/[PROPOSED]+decision_ref/[OPEN-GAP]` kèm tọa độ `[File#Lx-Ly]`; mục không có ghi rõ `NOT_FOUND_IN_SOURCE`; cấm đọc `99-archive/` hoặc nạp toàn văn `requirements.json` `2,77 MB`), ghi chi tiết vào `<ArtifactDir>/scratch/analyzed-<Mxx>-*.md` và nhắn tóm tắt `< 1.500` ký tự về `@coordinator`.
   - Giữ các Collector ở trạng thái `waiting` (`0` token khi ngủ) để khi giữa phiên cần đối chiếu thêm dải dòng của `02-specs/modules/*.md` cũ hoặc `04-research/` (`Read-on-Demand`), Coordinator đánh thức Collector đi tra cứu thay vì tự đọc tràn.
3. **Coordinator Đối chứng Điểm Nóng, Xác minh Gói & Triển khai Tiếp Liền Mạch:**
   - Coordinator đọc bộ `<ArtifactDir>/scratch/analyzed-<Mxx>-*.md`, thực hiện `Targeted Spot-Check` (`read_file` theo khoảng dòng) trên các điểm nóng/mâu thuẫn mà Collector chỉ ra, và trước khi sang Pha 3 (soạn spec) chạy `python 05-tools/build_module_context.py --verify-packet "<ArtifactDir>/scratch/context-<Mxx>.md"`. Nếu nguồn hoặc gói thay đổi, phải tạo lại gói và đọc phần delta (`.receipt.json` chỉ chứng minh phiên bản nguồn/gói, không chứng minh Agent đã đọc hay hiểu). Sau bước `Analyzed`, chuyển thẳng sang Pha 1B / Pha 2 / Pha 3 theo tiến độ thực tế.
4. Đọc khuôn mẫu chuẩn & Kế hoạch 2 Cấp (từ Wave 2–6):
   - [MODULE-SPEC.md](../../../../02-specs/templates/MODULE-SPEC.md)
   - [CONTRACT.md](../../../../02-specs/templates/CONTRACT.md) (nếu module phát sinh public command/event liên module).
   - Nếu là **Wave 2–6**: kiểm tra/lập Kế hoạch tổng Wave `03-planning/waves/WAVE-x-PLAN.md` (theo [WAVE-PLAN.md](../../../../03-planning/templates/WAVE-PLAN.md)) nếu chưa có, và khởi tạo/đọc phiếu Kế hoạch hoàn thành module `03-planning/modules/Mxx-COMPLETION-PLAN.md` (theo [MODULE-COMPLETION-PLAN.md](../../../../03-planning/templates/MODULE-COMPLETION-PLAN.md) — chỉ lưu con trỏ nguồn & bảng điều phối, không chép lặp nội dung đặc tả).

---

## Pha 1B — Nghiên cứu và phản biện baseline

Thực hiện [research-workflow.md](research-workflow.md) với [module-coverage.md](module-coverage.md): lập bản đồ vấn đề ngoài catalog, tìm bằng chứng và cách giải quyết, đối chiếu Master/ADR/contract và tạo hồ sơ theo [research-dossier-template.md](research-dossier-template.md). Kết quả gồm coverage theo chiều/chức năng, findings phân biệt mới/cũ/giả thuyết, phương án và decision queue. Không tự chốt policy để lấp khoảng trống; dùng [baseline-challenge.md](baseline-challenge.md) nếu đề xuất trái quy định hiện hành. Có thể tái sử dụng hồ sơ còn phù hợp và nghiên cứu delta khi bảo trì hẹp.

## Pha 2 — Cổng Hỏi Ngược Hai Tầng (BMAD + `/speckit.clarify`)

Tuyệt đối **không nhảy thẳng vào viết file `Mxx-*.md`** khi vừa đọc xong Master. Phải rà soát các điểm mù bằng checklist chung tại [ears-and-checklists.md](ears-and-checklists.md) **KẾT HỢP** **1 Cụm Chính tương ứng + các Cụm Liên miền được kích hoạt** trong [domain-lenses.md](domain-lenses.md) (không nạp phần không liên quan) và phân loại thành 2 tầng:

### Tầng 1 — Blocking Clarify (Hỏi chặn trước khi chốt thiết kế)
Áp dụng cho các vấn đề làm sai lệch cấu trúc domain hoặc xung đột giữa các module:
- Ranh giới sở hữu entity/state giữa `Mxx` và module hàng xóm (ví dụ: `M01` vs `M02`, `M08` vs `M09`, `M16` vs `M14`, `M23` vs `M14/M20`).
- State machine cốt lõi (trạng thái hợp lệ, chuyển trạng thái bị cấm, ai có quyền chuyển).
- Nguồn chân lý (Single Source of Truth) khi có nhiều kênh/nguồn ghi đè nhau.
- Hợp đồng công khai (`public command/event`) ảnh hưởng sang module khác.
- Điểm rẽ nhánh hành trình người dùng chưa chốt: ai thấy phản hồi gì (tuân thủ Non-Disclosure/Masking), dữ liệu nháp (`Draft`) được giữ thế nào và ai gỡ kẹt khi gặp `409` / từ chối duyệt / `UNKNOWN_OUTCOME` (dùng sơ đồ User Flow nháp theo [user-flow.md](user-flow.md) để chỉ đúng nút cần Chủ dự án quyết định).

> **Cách hỏi chuẩn, Ước lượng Độ phức tạp & Tính di động Tool:** Dùng công cụ hỏi tương tác hiện có hoặc hỏi trực tiếp nếu không có tool. Hỏi từng quyết định theo thứ tự phụ thuộc, có thể gom nhóm nhỏ câu độc lập. Khi đủ căn cứ, đặt phương án `(Recommended)` lên đầu kèm đánh đổi, lý do **và nhãn Độ phức tạp triển khai tương đối (`Complexity: S/M/L/XL` — nếu phương án thuộc mức `L`/`XL`, nêu rõ phương án tinh gọn `MVP Thin-Slice` để Chủ dự án cân nhắc chi phí)**; khi khám phá quy trình thực tế, hỏi trung lập. Với quyết định chặn, đợi câu trả lời trước khi làm phần phụ thuộc và tiếp tục phần độc lập; không tự chốt nghiệp vụ. Ghi owner/điều kiện tiếp tục vào `Blocking Register` của kế hoạch module. Quyết định kiến trúc xuyên module được ghi ADR; phương án trái baseline đi theo [baseline-challenge.md](baseline-challenge.md); bổ sung cấp BRD đã duyệt ghi thêm vào [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md). Không hỏi lại quyết định đã có trừ khi nêu rõ bằng chứng hoặc bối cảnh mới.

### Tầng 2 — Non-Blocking Gaps (Ghi nhận `[OPEN-GAP]`, không làm tắc luồng)
Áp dụng cho tham số vận hành hoặc chi tiết chưa thể chốt ngay ở bước thiết kế:
- Ngưỡng SLA/timeout cụ thể, hạn mức ngân sách, tỷ lệ hoa hồng cụ thể, tên nhân sự thực tế, vendor credential cụ thể.
- Ghi nhãn `[OPEN-GAP: GAP-Mxx-NN]` trực tiếp tại mục liên quan trong spec **và** đăng ký đầy đủ 7 trường phân loại vào [GAPS.md](../../../../03-planning/GAPS.md) + Mục `4.3` (phân tách `Chặn thiết kế?` vs `Chặn triển khai?` vs `Chặn kích hoạt?`).

---

## Pha 3 — Soạn thảo Đặc tả (`MODULE-SPEC.md` + EARS + Hybrid Contract)

Tạo tệp tại `02-specs/modules/Mxx-TEN-MODULE.md` (tên ASCII viết hoa, không dấu, dùng `-`), giữ đủ 6 mục lớn và chuẩn đầu ra của [MODULE-SPEC.md](../../../../02-specs/templates/MODULE-SPEC.md):

1. **`## 1. Manifest`**
   - Ghi rõ Baseline (`v1.9` và đúng chuỗi `SHA-256` từ `active-task.json`), các section/line nguồn Master.
   - `Status`: khởi tạo là `Draft`. Khi được duyệt lên `Reviewed` hoặc `Ready (Scope: <phạm vi>)`, bắt buộc ghi kèm `Approved_Scope`, `Approved_By`, `Decision_Ref`, `Approved_At` (`Ready` chỉ dùng theo phạm vi cụ thể đã sạch GAP chặn phạm vi đó và **không** rời `Documentation-Only`).
   - `Implementation_Complexity`: ghi rõ `S | M | L | XL` (kèm ghi chú cảnh báo `Over-engineering` & phương án cắt gọn `P0 Thin-Slice` nếu ở mức `L`/`XL`).
   - Domain owner (vai trò), owned entities, commands/events/projections, consumers, core/pack boundary, `Read first` (gồm cả `GLOSSARY.md`) / `Read on demand`.
2. **`## 2. Requirement trace`**
   - Liệt kê **tất cả** ID từ `requirements.json` có `owner == Mxx` (và nhóm mở rộng `GAP-03`) **bên trong hàng của bảng Markdown** (không giấu trong comment hay đoạn văn rời).
   - Bảng chuẩn **9 cột**: `| ID nguồn | Source anchor/line | Ý nghĩa | Owner/consumer | Hành vi / Contract | Priority | Applicability | Test | Evidence |`
   - Cột `Hành vi / Contract` trỏ rõ `### 3.x` / `Mxx-Fyy` / `Cxx` (hoặc `N/A (<lý do>)`); cột `Test` liệt kê rõ mã Test tồn tại trong `## 6.2` (hoặc `N/A (<lý do>)` / `[OPEN-GAP: ...]`); cột `Evidence` bắt buộc ghi `Not Run`.
3. **`## 3. Hành vi`**
   - Đủ `3.0A` (`3.0A.1` kiến trúc luồng + `3.0A.2` User Flow tổng quan Tầng 1 `UF-Mxx-01` & bảng truy vết 5 cột), `3.0B`, và toàn bộ tiểu mục `### 3.x Mxx-Fyy` đủ 6 phần con (kèm sơ đồ Tầng 2 `UF-Mxx-02..NN` dưới phần con thứ 4 hoặc heading `####` khi có `>= 3` nhánh ngoại lệ/chờ duyệt/phục hồi; nhãn Mermaid bọc `"..."`, không dùng thẻ HTML `<br/>`, mã Test khớp `## 6.2` theo [user-flow.md](user-flow.md)).
   - Viết mọi rule hành vi, guard và xử lý lỗi bằng cú pháp **EARS** (xem [ears-and-checklists.md](ears-and-checklists.md)) kèm nhãn `[MASTER]`, `[PROPOSED]`, hoặc `[OPEN-GAP: GAP-...]` (đề xuất đã duyệt giữ `[PROPOSED]` kèm `decision_ref`, không đổi thành `[MASTER]`; không ghi `[OPEN-GAP]` trống), gắn mã rule cục bộ + mã Test liên kết.
   - Bao phủ đủ: State machine (`stateDiagram-v2` nếu ≥ 3 trạng thái), Main flow, Exceptions (nêu rõ Non-Disclosure/Masking, giữ `Draft` và người gỡ kẹt), Concurrency (`expected_version`/CAS), Idempotency/Retry, Side effects/Dual Outbox (`M19` ngoài vs `M23-F12` nội bộ theo `ADR-005`), Audit & Metric.
   - Khi trả kết quả cho người dùng (Single Agent hoặc Coordinator), **hiển thị trực tiếp khối Mermaid của `UF-Mxx-01` (+ Tầng 2 trọng tâm)** kèm link dòng tới file nguồn chỉnh sửa được.
4. **`## 4. Data/API`**
   - Logical ERD scoped (Mermaid `erDiagram`), bảng thuộc tính logic `4.2` (**1 bảng = 1 dòng**) tuân thủ chặt 4 nhóm kế thừa của [ADR-004](../../../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md) (`Nhóm A`, `Nhóm B-Catalog`, `Nhóm B-Governance-Sensitive`, `Nhóm C Append-Only` cấm `updated_at/updated_by/row_version/archived_at`), bảng `4.3` có đủ 7 trường phân loại GAP, bảng `4.4` Command/Query/Error envelope, và bảng **`4.5 Ma trận Phân quyền Nghiệp vụ & Che Trường Nhạy cảm (Role × Action × Scope × Field Masking)`** khóa rõ từng vai trò thấy phạm vi nào (`Own/Team/Branch/Workspace/Client`) và trường nào bị che.
   - **Quy tắc Hybrid Contract & Backward Drift qua CR:**
     - Lệnh/API nội bộ trong module: mô tả trực tiếp bảng Command/Query/Error envelope ngay tại `4.4`.
     - **Public cross-module command hoặc domain event** (có module khác tiêu thụ): tách file riêng vào `02-specs/contracts/<PRODUCER>-<TEN-CONTRACT>.md` theo mẫu [CONTRACT.md](../../../../02-specs/templates/CONTRACT.md) (đủ bảng 12 phần, schema JSON thực chất không rỗng và ví dụ JSON payload) và đặt link tham chiếu từ mục `Data/API` của cả Producer lẫn Consumer.
     - **Nếu cần bổ sung ngược vào Contract Wave trước đã `Reviewed`/`Ready` (`Backward Drift`):** **Bắt buộc mở `CR-*` tại `02-specs/changes/`** (nếu người dùng đã phê duyệt đúng phạm vi thì ghi nhận luôn phê duyệt vào CR), chỉ sửa **additive** trên `contracts/*.md` + chạy `--build-registry` + ghi `[PENDING-BACKSYNC]` vào [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md) để gom đồng bộ vào `modules/*.md` cuối Wave trước khi đóng CR.
5. **`## 5. UI/operations`**
   - Screens, actions, 4 trạng thái UI (`empty` / `loading` / `error` / `permission denied`), **Kiểm toán Ma sát Nhập liệu & Chống quay về Excel (`Progressive Disclosure` — số trường tối thiểu bước tạo nhanh vs khi chuyển Stage, hoặc `N/A — lý do`)**, **Danh mục Biểu mẫu, Chứng từ & Mẫu Tin nhắn Xuất bản (`Templates & Merge Variables` + xử lý khi biến `NULL`, hoặc `N/A — lý do`)**, freshness, logs/alerts/runbook/retention/error ownership.
6. **`## 6. Migration và gate`**
   - `6.1`: Tách rõ **Nâng cấp kỹ thuật/backfill/feature flag/DR** và **Quy tắc Chuyển đổi Dữ liệu Đang Chạy Sống (`In-flight Business Cutover & Legacy Cleansing` — nạp hồ sơ/Deal/Hợp đồng đang mở, số dư đầu kỳ, tắt trigger tự động hóa khi import lịch sử, hoặc `N/A — lý do` với module thuần hạ tầng)** + bảng `6.2 Test Applicability Matrix` **10 cột chuẩn** (mỗi dòng có đủ Tiền điều kiện + Hành động + Kết quả quan sát được, `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`, `Status/Evidence = Not Run`, `N/A` phải kèm lý do rõ ràng).

---

## Pha 4 — Analyze & Verify Gate (Spec-Kit `/analyze` + `srs-dd` Checker)

Trước khi báo hoàn thành cho người dùng, tự kiểm tra chéo và chạy tool:

1. **Checklist tự kiểm (`/analyze`) & Fresh-Context Review:**
   - Đã rà cả thiếu sót ngoài catalog và giao điểm rủi ro theo hồ sơ research chưa? Findings được chấp nhận đã nối tới quyết định/rule/contract/scenario, phần hoãn có owner/điều kiện tiếp tục? Không dùng độ phủ ID để kết luận đã khai thác hết nghiệp vụ.
   - Mọi ID thuộc `Mxx` trong `requirements.json` đều đã xuất hiện trong bảng `## 2. Requirement trace`, trỏ sang `### 3.x` / `Contract` và nối tới mã Test tồn tại ở `## 6.2` chưa?
   - Đã walkthrough **User Flow hai tầng** (`UF-Mxx-01` + `UF-Mxx-02..NN`) theo [user-flow.md](user-flow.md) chưa: phân vai & Non-Disclosure rõ ràng, không dùng sơ đồ khối kỹ thuật thay User Flow, đối chiếu 4 điểm nếu tái sử dụng, mọi nhánh lỗi/`409`/`UNKNOWN_OUTCOME` đều nêu rõ giữ `Draft` & người gỡ kẹt, không có thẻ `<br/>` hay `###` phụ trong `### 3.x`, và 100% mã Test trong bảng truy vết User Flow tồn tại ở `## 6.2`?
   - Có mâu thuẫn nào với `INVARIANTS.md` hoặc ADR hiện hành không (ví dụ: ghi đè projection thành nguồn ghi, gộp tenant/workspace, vượt quyền `M14`/`M20`, bỏ qua Dual Outbox theo `ADR-005` giữa `M19` tích hợp ngoài và `M23-F12` sự kiện nội bộ, hoặc gắn `updated_at/row_version` lên bảng `Nhóm C` trái `ADR-004`)?
   - Có bẫy phân tán/đa tác nhân nào chưa khóa chưa: (a) worker nhả DB lock thiếu `lease_token` fencing CAS ở micro-commit/Pha 3; (b) bảng quyết định Reaper/State Machine lệch giữa ADR vs Module vs Contract; (c) cơ chế xóa PII/redact dùng cờ 1 lần làm sót chủ thể thứ hai; (d) mô tả gộp ca test làm đảo nghĩa hành vi hợp lệ?
   - Có từ ngữ mơ hồ kiểu *"hệ thống xử lý phù hợp"*, *"tùy chỉnh linh hoạt"* mà chưa chuyển thành điều kiện EARS hoặc `[OPEN-GAP]` không? Mọi `[OPEN-GAP]` đã đăng ký đủ 7 trường vào `GAPS.md` chưa?
   - Có chữ `Pass` / `Passed` / `Verified` nào lọt vào cột `Evidence`/`Status` không? (Phải là `Not Run`).
   - *(Trước khi phóng Subagent `research` `Fresh-Context Review` — theo [AGENTS.md](../../../../AGENTS.md) Mục 4):* Telemetry mặc định là `UNKNOWN` nếu không truyền `--transcript <duong-dan>` của đúng phiên hiện tại (tuyệt đối không tự chọn transcript gần nhất; `UNKNOWN` không đồng nghĩa `GREEN` và không dựa vào số liệu phiên khác để dừng/compact/mở chat):
     - Nếu telemetry gắn đúng phiên hiện tại báo `GREEN (<170k)` (hoặc khi `UNKNOWN` trong phiên mới còn gọn và cần rà độc lập): Phóng `Fresh-Context Research Subagent` với **`Model: "inherit"`** *(lưu ý: bước Re-Audit ngữ nghĩa Pha 4 bắt buộc giữ `Model: "inherit"` theo model phiên hiện tại, tách biệt với các Collector `gemini-4-neon-high` ở bước `Analyzed` đầu phiên; và nhớ `swarm{action:"kill"}` dọn sạch các Collector `Analyzed` trước khi đóng phiên)*. Subagent **chỉ đọc đúng gói `context-<Mxx>.md` + hồ sơ Research/Completion Plan của `<Mxx>` + Spec/Contract/CR vừa soạn + các Contract & ADR có điểm chạm 2 chiều ở Lớp 2 + `INVARIANTS.md` & `GLOSSARY.md`** (mở `Read-on-Demand` khi phát hiện nghi vấn mới), **ghi toàn bộ báo cáo vào `<ArtifactDir>/scratch/reaudit-<Mxx>.md`** và chỉ gửi tóm tắt `< 1.500` ký tự về Coordinator.
     - Nếu telemetry của đúng phiên hiện tại báo `YELLOW (170k–210k)`: Không mở nhánh dài, tự đối chiếu phần còn lại hoặc bàn giao ngữ cảnh; ngưỡng checker không chứng minh thời hạn Prompt Cache.
     - Nếu telemetry của đúng phiên hiện tại báo `RED (>210k)`: Dừng mở rộng, lưu file + ghi `Handoff` vào `PROGRESS.md` để sang phiên sạch chạy Re-Audit.
2. **Cập nhật điều hướng & nhật ký (`Handoff`):**
   - *(Nếu chạy đơn lẻ / hoặc vai Coordinator):* Tái sinh [CONTRACTS-REGISTRY.md](../../../../02-specs/CONTRACTS-REGISTRY.md) (`--build-registry`), cập nhật dòng `Mxx` trong [02-specs/README.md](../../../../02-specs/README.md) (trạng thái + link tệp), đồng bộ `active-task.json` (`wave*_specs`, `proposed_next_slice`), cập nhật `03-planning/modules/Mxx-COMPLETION-PLAN.md` (nếu Wave 2–6; chỉ xác nhận hoàn thành đặc tả `Documentation-Only` khi đạt đủ điều kiện hoàn thành và không còn mục chặn phạm vi mục tiêu), cập nhật mục **`## 0. Sticky Wave Context` ở đầu** [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md) **và** ghi nhật ký phiên mới ở cuối `PROGRESS.md` (gồm: *Module mục tiêu, đường dẫn gói ngữ cảnh & kết quả `--verify-packet`, trạng thái telemetry, quyết định áp dụng/không áp dụng `W1` (`INV-26..28`) có lý do, đã khóa / Contract mới / `[PENDING-BACKSYNC]` nếu có / Blocking GAP chờ chốt / Lệnh gợi ý phiên sau*), cùng các GAP mới đủ 7 trường vào [GAPS.md](../../../../03-planning/GAPS.md).
   - *(Nếu đang là Worker trong sóng song song):* **Không sửa** `README.md`, `PROGRESS.md`, `GAPS.md`; trả về tóm tắt `< 1.500` ký tự + đường dẫn file kết quả + kết quả kiểm cục bộ `--file` để Coordinator hợp nhất.
   - *(Lưu ý chuyển tiếp `M18` & nâng cấp User Flow / BA v2 các module cũ):* Khi hoàn thiện phần baseline `M18-F01–07` vào [M18-BI-REPORTING-EXPANSION.md](../../../../02-specs/modules/M18-BI-REPORTING-EXPANSION.md), gỡ tên tệp này khỏi `LEGACY_EXEMPT_MODULES` trong `05-tools/verify_module_spec.py`. Tương tự, khi bổ sung xong chuẩn `UF-Mxx-01` hoặc chuẩn BA v2 (`4.5`, `Progressive Disclosure/Templates`, `In-flight Cutover`, `Implementation_Complexity`) cho một module cũ, gỡ tên tệp đó khỏi `PRE_USER_FLOW_MODULES` / `PRE_BA_V2_MODULES` trong `05-tools/verify_module_spec.py` để khóa chống hồi quy; đồng thời ghi nhận mọi bổ sung cấp BRD đã duyệt vào [MASTER-DELTA-QUEUE.md](../../../../03-planning/MASTER-DELTA-QUEUE.md).
3. **Chạy lệnh kiểm chứng theo Quy chuẩn Duy nhất tại `SKILL.md` Mục 4:**
   - *(Worker song song):* Chỉ chạy `python 05-tools/verify_module_spec.py --file 02-specs/modules/Mxx-TEN-MODULE.md` (kèm contract mới tạo nếu có).
   - *(Đơn lẻ hoặc Coordinator kết thúc phiên):* Chạy đủ bộ kiểm chứng toàn kho quy định tại Mục 4 của [SKILL.md](../SKILL.md) (`--build-registry` + 4 lệnh toàn kho gồm `verify_module_spec.py` **không** `--file`).
