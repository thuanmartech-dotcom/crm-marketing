---
name: crm-ba-spec
description: >-
  Phân tích BA chuyên sâu cấp Module/Contract/Slice, nghiên cứu bài học CRM và chuẩn hóa đặc tả chi tiết (từ baseline Master v1.9 sang 02-specs/),
  mở đầu mọi task bằng bước Analyzed tổ chức Swarm Collectors chuyên trách (gemini-4-neon-high) thu thập dữ liệu chính xác 1:1.
  Kích hoạt khi người dùng yêu cầu phân tích, brainstorm, tách hoặc bảo trì đặc tả từng module (M01–M24),
  tách/bảo trì kỹ thuật lát cắt triển khai (SL00–SL11), tách public contract (02-specs/contracts/),
  nghiên cứu vấn đề/giải pháp theo module, phản biện baseline, rà soát chéo cụm nhỏ (Analyze),
  xuất phiếu hỏi stakeholder hoặc mở/apply Change Proposal (CR-*).
  Không dùng cho tổng rà soát đa Wave, đồng bộ ngược lên Master v2.0, quản trị RAID/tuổi nợ GAP đường găng hay thẩm định Stage-Gate sang Code (các việc đó dùng skill crm-pm-governance).
---

# CRM BA & Spec-Driven Workflow (`crm-ba-spec`)

Skill điều phối phân tích nghiệp vụ (BA) và tách đặc tả chi tiết từ [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v1.9`) sang `02-specs/` trước khi giao AI Coding Agent.

> **Định tuyến với Skill Quản trị Dự án ([crm-pm-governance](../crm-pm-governance/SKILL.md)):**
> - Dùng **`crm-ba-spec` (Skill này)** khi làm việc sâu trên **từng Module (`M01–M24`), Public Contract (`Cxx`), Slice (`SLxx`), Research bài học sự cố module, Phiếu hỏi phòng ban (`Luồng C`) hoặc viết/áp dụng `Change Proposal (CR-*)`**.
> - Chuyển sang **[crm-pm-governance](../crm-pm-governance/SKILL.md)** khi cần **tổng rà soát sức khỏe toàn bộ 1 hoặc nhiều Wave (`wave-audit`) trước `/grill-me`, hợp nhất ngược từ `MASTER-DELTA-QUEUE.md` lên `00-master/` (`master-sync`), quản trị rủi ro đối tác & quy mô tải (`raid-and-aging`), lập kế hoạch UAT liên phòng ban / chạy song song / quay lui (`cutover-and-uat`), hoặc thẩm định Go/No-Go chuyển sang giai đoạn Code (`stage-gate`)**.

## 1. Ranh giới bất biến (Không bao giờ vi phạm)

1. **Documentation-Only:** Tuyệt đối không tạo code ứng dụng (`src/`, `apps/`, `packages/`), `package.json`, SQL migration hay chạy test phần mềm.
2. **Master v1.9 là baseline nghiệp vụ hiện hành:** Chủ động kiểm định tính đầy đủ và phù hợp, kể cả vấn đề chưa có trong Master. Phát hiện/phản biện được thực hiện trong phạm vi nhiệm vụ; thay đổi baseline cần quyết định phê duyệt đúng phạm vi theo [baseline-challenge.md](references/baseline-challenge.md). **Không sửa trực tiếp `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` trong lúc tách từng module** (để giữ ổn định `SHA-256` & dải dòng); mọi suy diễn mới phải tách bạch rõ bằng 3 nhãn nguồn:
   - `[MASTER]` — Quy định/ID có sẵn trong Master v1.9 (kèm anchor/dòng nguồn).
   - `[PROPOSED]` — Đề xuất thiết kế kỹ thuật/nghiệp vụ mới khi brainstorm. Đề xuất đã được duyệt vẫn giữ `[PROPOSED]` kèm `decision_ref` và trạng thái duyệt; **tuyệt đối không đổi thành `[MASTER]`**. Nếu bổ sung đã duyệt mang tầm vóc **BRD / mở rộng phạm vi hoặc chính sách kinh doanh cốt lõi**, bắt buộc ghi thêm 1 dòng vào [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) (`[PENDING-MASTER-MERGE]`) để chờ hợp nhất lên `Master v2.0` theo mốc qua `crm-pm-governance` (`master-sync`).
   - `[OPEN-GAP: GAP-...]` — Điểm thiếu nghiệp vụ/thiết kế đã xác định cần theo dõi; **tuyệt đối không bịa số liệu KPI, SLA, công thức hay tên cột**, ghi đủ 7 trường phân loại vào [GAPS.md](../../../03-planning/GAPS.md). Câu hỏi khám phá hoặc tra cứu chưa đủ căn cứ là GAP được lưu trong decision queue của hồ sơ research; khi xác định blocker thật, đăng ký hoặc liên kết GAP hiện hữu, không tạo trùng.
3. **Không đọc lẫn `99-archive/`** làm nguồn thiết kế hiện hành.
4. **Trung thực kiểm chứng & ranh giới trạng thái:** Mọi trạng thái test ứng dụng CRM luôn là `Not Run` (các script ở `05-tools/` chỉ kiểm chứng tài liệu/checker, không thay thế test ứng dụng). Trạng thái `Ready (Scope: ...)` chỉ khẳng định đủ đặc tả cho phạm vi bàn giao đó, **không tự cho phép chuyển khỏi giai đoạn `Documentation-Only`**.
5. **Khóa đường sửa tài liệu đã duyệt:** Mọi chỉnh sửa trên tài liệu đã `Reviewed` hoặc `Ready` (kể cả đóng GAP sau câu trả lời Stakeholder lẫn mở rộng additive contract Wave trước) đều phải đi qua Change Proposal tại `02-specs/changes/`.

---

## 2. Chọn chế độ thực thi theo yêu cầu (`M01–M24`, `SL00–SL11`)

Xác định đúng chế độ và **chỉ đọc playbook tương ứng** trong `references/` để tiết kiệm context:

| Chế độ | Khi nào dùng | Playbook bắt buộc đọc |
|---|---|---|
| **`research`** | Nghiên cứu bài học, kiểm định phạm vi/giả định module trước khi soạn hoặc nâng cấp; không tự áp dụng thay đổi nghiệp vụ | [references/research-workflow.md](references/research-workflow.md) |
| **`module`** | Tách mới/hoàn thiện đặc tả module (`M01–M20`, gồm hoàn thiện `M18-F01–07`) kèm public contract; hoặc rà soát cấu trúc module | [references/module-workflow.md](references/module-workflow.md) |
| **`slice`** | Lập mới đặc tả lát cắt triển khai (`SL00`, `SL02–SL07`) hoặc nâng cấp/đối soát slice hiện có (`SL01`, `SL08`, `SL09–11` qua CR) | [references/slice-workflow.md](references/slice-workflow.md) |
| **`review-change`** | Rà chéo chống lệch spec (`Luồng A: Analyze / Fresh-Context`), xuất Phiếu hỏi Stakeholder (`Luồng C`), hoặc sửa/rà khớp bất kỳ spec nào đã `Reviewed`/`Ready` gồm `M14/16/19/20/23/24`, `M21/22`, `C14..C24`, `SL01` (`Luồng B: OpenSpec CR`) | [references/review-change-workflow.md](references/review-change-workflow.md) |

Ngoài ra:
- **User flow hai tầng mỗi lần làm module/slice:** Khi nghiên cứu, bóc tách, hoàn thiện, lập slice hoặc review/change một module, bắt buộc đọc [user-flow.md](references/user-flow.md) và thực hiện đủ:
  1. Lập hoặc rà soát cập nhật **Hai tầng sơ đồ** (`UF-Mxx-01` tổng quan dễ hiểu `8–15` bước tại `#### 3.0A.2` + `UF-Mxx-02..NN` chi tiết tại `### 3.x` khi nhánh có `>= 3` rẽ ngoại lệ/chờ duyệt/đua `409`/phục hồi) kèm **Bảng truy vết 5 cột** nối tới mã Test thật trong `## 6.2`.
  2. Thể hiện rõ **6 yếu tố**: phân vai & Non-Disclosure/Masking, luồng đầu-cuối, nhánh ngoại lệ + bảo toàn `Draft` & người gỡ kẹt, điểm bàn giao & bất đồng bộ 2 khúc, nhãn nguồn chuẩn (`[OPEN-GAP: GAP-...]` trong spec / `[DECISION-NEEDED: Qxx]` trong research), và truy vết chức năng–rule–test. Sơ đồ khối kỹ thuật nối `Mxx-Fyy` hoặc máy trạng thái `3.0B` **không thay thế** đầu ra này; tái sử dụng phải ghi rõ đối chiếu 4 điểm, giữ khóa CR với tài liệu đã `Reviewed`/`Ready`.
  3. **Hiển thị trực tiếp khối Mermaid** của Tầng 1 (+ Tầng 2 mới/thay đổi) kèm link nguồn chỉnh sửa được ngay trong câu trả lời gửi người dùng (riêng Subagent lưu Mermaid vào file đích/`scratch` và giữ trần `< 1.500` ký tự khi báo về Coordinator).
- Khi bóc tách/hoàn thiện module, thực hiện cổng nghiên cứu tại [research-workflow.md](references/research-workflow.md) sau grounding và trước cổng hỏi; dùng [module-coverage.md](references/module-coverage.md) để tìm cả thiếu sót ngoài danh mục hiện có. Khi bảo trì phạm vi hẹp, nghiên cứu delta và giao điểm bị ảnh hưởng, ghi lý do phạm vi.
- Đối chiếu nhanh mẫu câu EARS và checklist chung tại [references/ears-and-checklists.md](references/ears-and-checklists.md) khi viết mục hành vi.
- Đọc **1 Cụm Chính tương ứng** cộng thêm **các Cụm Liên miền được kích hoạt** (theo Bảng Kích hoạt Liên miền) trong [references/domain-lenses.md](references/domain-lenses.md) để hỏi xoáy bẫy đặc thù cho từng module thuộc `M01–M24`.
- **Năm chuẩn BA Thực chiến v2 bắt buộc cho mọi module tách mới:** (1) Đối chiếu từ điển & công thức KPI tại [GLOSSARY.md](../../../01-architecture/GLOSSARY.md); (2) Khai báo `Implementation_Complexity: S|M|L|XL` (kèm phương án cắt gọn `MVP Thin-Slice` nếu `L`/`XL`); (3) Bảng `4.5 Ma trận Phân quyền & Che trường nhạy cảm (Role × Action × Scope × Field Masking)`; (4) Kiểm toán ma sát nhập liệu chống quay về Excel (`Progressive Disclosure`) & Danh mục Biểu mẫu/Mẫu tin nhắn (`Templates & Merge Variables`) tại `## 5`; (5) Quy tắc chuyển đổi dữ liệu đang chạy sống (`In-flight Business Cutover`) tại `## 6.1` (module thuần hạ tầng ghi rõ `N/A — <lý do>`).
- Từ **Wave 2–6**, áp dụng **Mô hình Kế hoạch 2 Cấp** ([WAVE-PLAN.md](../../../03-planning/templates/WAVE-PLAN.md) tại `03-planning/waves/WAVE-x-PLAN.md` và [MODULE-COMPLETION-PLAN.md](../../../03-planning/templates/MODULE-COMPLETION-PLAN.md) tại `03-planning/modules/Mxx-COMPLETION-PLAN.md`): liên tục xử lý mọi việc đã được phép trong phạm vi rõ ràng, nhưng **tuyệt đối không tự chốt nghiệp vụ** để đóng module cho đủ kế hoạch; khi gặp điểm chặn thật từ Chủ dự án hoặc phụ thuộc chưa chốt, dừng đúng nhánh đó, ghi rõ người trả lời & điều kiện tiếp tục vào `Blocking Register` và giữ nguyên giai đoạn `Documentation-Only`.
- Xem ví dụ lệnh gọi và quy trình tương tác chi tiết cho người dùng tại [references/usage-guide.md](references/usage-guide.md).

---

## 2A. Bước Bắt buộc Đầu Mọi Task Mới & Khi Tra cứu Tài liệu: `Analyzed` (`Swarm Neon Collectors`)

Mỗi lần chạy bất kỳ task mới nào thuộc cả 4 chế độ (`research`, `module`, `slice`, `review-change`) **hoặc** khi giữa phiên phát sinh nhu cầu tìm/đọc thêm tài liệu (`Read-on-Demand`), **Coordinator bắt buộc mở bước `Analyzed` (`Pha 0A`)** theo đúng [references/analyzed-collector-protocol.md](references/analyzed-collector-protocol.md) thay vì tự nạp toàn bộ tài liệu thô vào ngữ cảnh chính:

1. **Chạy tiền trạm tất định (`0` token LLM):** Chạy `python 05-tools/build_module_context.py --module <Mxx> --out "<ArtifactDir>/scratch/context-<Mxx>.md" --check-tokens` để lấy danh sách dải dòng `Master v1.9` và danh sách `Contracts`/`ADRs` thuộc **Lớp 2 (`2-Way Graph Filtered`)**.
2. **Phóng Đội Subagent Thu thập Chuyên trách (`Swarm Collectors` ghim `gemini-4-neon-high`):**
   - Dùng tool `swarm` (`action: "add"`, `model: "gemini-4-neon-high"`, `workspace: "inherit"`) chia động **`1–3 Collectors`** theo Lớp Nguồn Chuẩn (*`1` worker cho CR/task hẹp; `2–3` workers song song tách `collector-governance`, `collector-master-trace`, `collector-contracts-research` cho task chuẩn/lớn*).
   - **Dự phòng model có kiểm soát:** Nếu `gemini-4-neon-high` hết quota (`0%`), chuyển sang **`gemini-4-hydrogen-high`** trên Swarm (báo rõ lý do); nếu môi trường phiên không hỗ trợ `swarm`, fallback sang `invoke_subagent` / `run_workflow` với `Model: "flash"`.
   - Giữ các Collector ở trạng thái `waiting` (`0` token khi ngủ) trong suốt phiên để gọi lại khi cần tra cứu `Read-on-Demand`, và `swarm{action:"kill"}` dọn sạch khi kết thúc phiên.
3. **Ba Chốt Chống Bịa Đặt (`Zero-Hallucination`):**
   - **`EXTRACT-ONLY` nguyên văn `1:1`:** Sao chép chính xác từng ký tự mã ID, tên bảng/nhóm `ADR-004`, tên cột, Port/Command/Event, trường JSON schema, `enum`, mã HTTP, `Status` thực của file và nhãn `[MASTER]` / `[PROPOSED]`+`decision_ref` / `[OPEN-GAP]`; mọi dữ kiện bắt buộc đính kèm tọa độ **`[File#Lx-Ly]`**. Cấm suy diễn quy tắc kinh doanh mới ở bước thu thập.
   - **Trung thực `NOT_FOUND_IN_SOURCE` & Đọc đúng nơi:** Không tìm thấy phải ghi rõ `NOT_FOUND_IN_SOURCE (Đã tra tại: [File#Lx-Ly])` — tuyệt đối cấm đoán; cấm đọc `99-archive/`, cấm nạp toàn văn `requirements.json`/`Master v1.9`, cấm mở tràn ngoài Lớp 2.
   - **Báo cáo vào `<ArtifactDir>/scratch/analyzed-*.md` & Triển khai tiếp liền mạch:** Collector ghi báo cáo có cấu trúc ra `scratch/` ngoài kho và chỉ gửi tóm tắt `< 1.500` ký tự về `@coordinator`. Coordinator đọc `analyzed-*.md`, chạy `--verify-packet`, chỉ mở `read_file` kiểm chứng dải dòng gốc tại các điểm nóng/mâu thuẫn (`Targeted Spot-Check`), rồi **dựa vào dữ liệu đó triển khai thẳng sang pha kế tiếp** (không dừng xin phép trung gian nếu chưa tới cổng hỏi chặn Pha 2).

---

## 3. Chế độ chạy song song theo Sóng (`Coordinator + Subagents`)

Khi người dùng yêu cầu chạy song song nhiều module (ví dụ theo Sóng phụ thuộc trong [INDEX.md](../../../01-architecture/INDEX.md)), **bắt buộc tuân thủ 4 khóa an toàn** để tránh ghi đè và lệch tài liệu dùng chung:

1. **Khóa phạm vi ghi của Worker:** Mỗi Subagent chỉ được tạo/sửa file của chính module mình (`02-specs/modules/Mxx-*.md`, `02-specs/contracts/Mxx-*.md`) và chạy kiểm cục bộ `--file` rồi trả kết quả cục bộ về Coordinator.
2. **Gom cổng hỏi ngược:** Chạy song song Pha 1–2 để trích danh sách câu hỏi Blocking về Coordinator; Coordinator hỏi người dùng chốt một lượt (qua công cụ hỏi tương tác hiện có như `ask_question`, hoặc hỏi trực tiếp bằng văn bản nếu phiên không có tool tương tác) rồi mới thả song song Pha 3.
3. **Chờ Public Contract theo DAG:** Module sau (`M02`, `M03`, `M08`, `M09`, `M10`...) chỉ chạy Pha 3 khi module nền tảng đã chốt xong Public Contract liên quan.
4. **Chỉ Coordinator ghi file dùng chung & tổng kiểm:** Duy nhất Coordinator hợp nhất các cập nhật vào `02-specs/README.md`, `03-planning/GAPS.md`, `03-planning/agent/PROGRESS.md`, tái sinh `CONTRACTS-REGISTRY.md` và chạy đủ bộ lệnh kiểm chứng toàn kho ở Mục 4 sau khi sóng kết thúc.

---

## 3B. Kỷ luật Ngữ cảnh Protocol v2, Telemetry & Khóa Liên kết Chéo

1. **Phạm vi ngữ cảnh:** Worker soạn thảo tập trung một module mỗi phiên; module lớn có thể chia theo pha. Research, slice, review liên module và Coordinator được đọc các phụ thuộc cần thiết; không tự mở rộng phạm vi ghi sang module khác.
2. **Nạp, Thu thập (`Bước Analyzed`) & Kiểm chứng Ngữ cảnh Có Chọn lọc theo Wave / Module (Protocol v2 — theo [AGENTS.md](../../../AGENTS.md) Mục 4 & [analyzed-collector-protocol.md](references/analyzed-collector-protocol.md)):**
   - Chạy `python 05-tools/build_module_context.py --module <Mxx> --out "<ArtifactDir>/scratch/context-<Mxx>.md" --check-tokens` (thay `<ArtifactDir>` bằng đường dẫn thực ngoài kho; với slice chạy cho từng module thuộc phạm vi, với review workflow/checker chọn module đại diện và các module bị ảnh hưởng). Script Python trích xuất không gọi LLM, **nhưng việc đọc gói kết quả vẫn tốn token** — do đó giao đội Swarm Collectors ở **Mục `2A` (`gemini-4-neon-high`)** đọc và trích xuất chính xác `1:1` kèm `[File#Lx-Ly]`.
   - Đội Collectors thu thập đủ tối thiểu: [active-task.json](../../../03-planning/agent/active-task.json), mục `## 0. Sticky Wave Context` đầu [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) *(giữ theo ngữ nghĩa `Semantic Wave-Scope Retention`: 100% chi tiết các module thuộc Wave đang chạy + 100% ràng buộc xuyên Wave còn hiệu lực + khối tổng kết Wave đã khóa; không đặt trần số dòng cứng gây mất ngữ cảnh, chỉ chuyển biên bản quá trình từng bước của các Wave đã đóng xuống phần lịch sử bên dưới)*, mục `## 0` (Đường găng) đầu [GAPS.md](../../../03-planning/GAPS.md), [INVARIANTS.md](../../../01-architecture/INVARIANTS.md), [INDEX.md](../../../01-architecture/INDEX.md), [GLOSSARY.md](../../../01-architecture/GLOSSARY.md), [CONTRACTS-REGISTRY.md](../../../02-specs/CONTRACTS-REGISTRY.md), kế hoạch Wave hiện tại (`03-planning/waves/WAVE-x-PLAN.md`), kế hoạch module hiện tại (`03-planning/modules/Mxx-COMPLETION-PLAN.md`), gói `context-<Mxx>.md`, đúng dải dòng `Master v1.9` được chỉ định, và **chỉ mở đọc toàn văn các `contracts/*.md` & `ADR-*` nằm trong danh sách bắt buộc đọc của Lớp 2 (`2-Way Graph Filtered` — có điểm chạm thuận/ngược 2 chiều với `<Mxx>`)**. Toàn văn `DECOMPOSITION-PLAN.md`, bảng chi tiết `GAPS.md` và các Contract/ADR ngoài Lớp 2 chỉ tra tóm tắt tại `CONTRACTS-REGISTRY.md` hoặc đánh thức Collector đọc `Read-on-Demand` khi phát hiện điểm nối mới (hoặc ở Pha 4 khi cập nhật trạng thái).
   - Coordinator đọc báo cáo `<ArtifactDir>/scratch/analyzed-*.md`, thực hiện `Targeted Spot-Check` (`read_file` theo khoảng dòng) trên các điểm nóng/xung đột, và trước khi soạn spec bắt buộc chạy `python 05-tools/build_module_context.py --verify-packet "<ArtifactDir>/scratch/context-<Mxx>.md"`. Nếu nguồn hoặc gói thay đổi phải tạo lại và đọc delta; `.receipt.json` chứng minh phiên bản nguồn/gói, không chứng minh agent đã đọc hoặc hiểu.
   - Coordinator có thể tạo và cấp gói cho Worker: Worker vẫn phải đọc nguồn/báo cáo `analyzed-*.md` trong phạm vi, tự verify trước khi ghi kết quả, báo nguồn stale để Coordinator tái sinh; không tự ghi registry dùng chung. Báo cáo Collector/Worker ở `ArtifactDir/scratch` không kích hoạt kiểm toàn kho; Coordinator hợp nhất tài liệu vào kho chịu trách nhiệm cổng kiểm cuối phiên.
3. **Telemetry Phiên & Ngưỡng Phanh 2 Mức Đèn (`Protocol v2`):**
   - `session_token_telemetry` mặc định là **`UNKNOWN`**; chỉ truyền `--transcript <duong-dan>` khi đã xác định đúng transcript của **phiên hiện tại** (tuyệt đối không tự chọn transcript gần nhất). **`UNKNOWN` không đồng nghĩa `GREEN`**; không dừng/compact/mở chat từ số liệu của phiên khác.
   - Chỉ khi telemetry gắn đúng phiên hiện tại báo vượt ngưỡng mới kích hoạt phanh:
     - **Đèn Vàng (`170.000–210.000` tokens):** Không mở thêm nhánh nghiên cứu dài; lưu kết quả và hoàn tất phần độc lập còn lại. Đây là ngưỡng cục bộ của checker, không phải bảo đảm về context window hoặc thời hạn Prompt Cache của model.
     - **Đèn Đỏ (`> 210.000` tokens):** Dừng mở rộng ngay, lưu file xuống đĩa, ghi bàn giao ngắn vào [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) và mở phiên mới sạch (hoặc `/compact`).
4. **File-Backed Subagent Handoff, Phạm vi Đọc Lọc 2 Chiều & Phân Vai Model 2 Tầng (`Analyzed Neon/Hydrogen` vs `Author/Re-Audit Inherit`):**
   - Mọi Subagent / Swarm Worker (`Analyzed Collector` / `Re-Auditor` / `Researcher` / `Author Worker`) của `<Mxx>` chỉ đọc đúng **phạm vi nguồn được phân công trong gói `context-<Mxx>.md` + hồ sơ Research/Completion Plan của `<Mxx>` + Spec/Contract/CR liên quan + các Contract & ADR có điểm chạm 2 chiều ở Lớp 2 + `INVARIANTS.md` & `GLOSSARY.md`** (và mở `Read-on-Demand` nếu phát hiện nghi vấn mới; không đọc tràn các Contract/ADR ngoài phạm vi, tuyệt đối cấm đọc `99-archive/`). Báo cáo chi tiết (gồm dữ kiện trích xuất `[File#Lx-Ly]` của bước `Analyzed`, hoặc toàn bộ mã nguồn Mermaid User Flow và bảng truy vết của Worker/Re-Auditor) bắt buộc ghi vào file đích được phép hoặc `<ArtifactDir>/scratch/` (**ngoài kho `d:\AI Agent\CRM`** để không ảnh hưởng `verify_delivery_plan.py`), và chỉ gửi tóm tắt **`< 1.500` ký tự** + đường dẫn file qua Swarm board / cơ chế nhắn tin agent về Coordinator. **Coordinator** chịu trách nhiệm đọc file kết quả và hiển thị trực tiếp khối Mermaid User Flow Tầng 1 (+ Tầng 2 bị ảnh hưởng) kèm link nguồn chỉnh sửa được trong câu trả lời gửi người dùng.
   - **Quy tắc gán Model bắt buộc theo 2 tầng vai trò ([analyzed-collector-protocol.md](references/analyzed-collector-protocol.md)):**
     1. **Tầng Thu thập & Tra cứu Dữ liệu (`Analyzed Collectors` đầu task & `Read-on-Demand` giữa phiên):** Dùng `swarm` ghim đích danh **`model: "gemini-4-neon-high"`** (dự phòng sang **`"gemini-4-hydrogen-high"`** nếu hết quota Neon, hoặc fallback sang `invoke_subagent` / `run_workflow` với `Model: "flash"` nếu phiên không bật Swarm), chạy chế độ `EXTRACT-ONLY` nguyên văn `1:1` + `NOT_FOUND_IN_SOURCE`.
     2. **Tầng Suy luận Thiết kế, Soạn thảo Spec & Kiểm toán Độc lập (`Spec Author Workers` & `Fresh-Context Re-Auditor` ở Pha 4 / `Luồng A`):** **Khóa cứng `Model: "inherit"`** (kế thừa đúng model suy luận cao mà Chủ dự án đang chọn cho phiên hiện tại; không tự ý hạ xuống model nhẹ trừ khi Chủ dự án yêu cầu tường minh).
5. **Xử lý Lệch Ngược (`Backward Contract Drift` qua CR bắt buộc):** Khi module Wave 2–5 cần mở rộng field/event/enum của Contract đã `Reviewed`/`Ready` ở Wave trước, **bắt buộc mở Change Proposal nhẹ (`CR-*`) tại `02-specs/changes/`** (nếu người dùng đã phê duyệt đúng phạm vi mở rộng đó thì ghi nhận luôn phê duyệt vào CR, không hỏi lại máy móc), chỉ sửa **additive** trên `02-specs/contracts/*.md`, chạy `--build-registry` cập nhật [CONTRACTS-REGISTRY.md](../../../02-specs/CONTRACTS-REGISTRY.md), và ghi `[PENDING-BACKSYNC]` vào [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) để gom đồng bộ vào `modules/*.md` cuối Wave (chỉ đóng/archive CR sau khi backsync hoàn tất; không nạp lại toàn văn `modules/` cũ vào phiên hiện tại).

---

## 4. Cổng kiểm chứng bắt buộc (Quy định Duy nhất cho Toàn bộ Skill)

Mọi playbook đều tuân theo đúng 1 quy chuẩn kiểm chứng duy nhất dưới đây:

1. **Trong lúc đang soạn thảo hoặc vai Worker song song:** Được phép kiểm riêng từng file đang viết:
   ```powershell
   python 05-tools/verify_module_spec.py --file <duong-dan-file>
   ```
   Worker trả kết quả kiểm cục bộ về Coordinator; kết quả `--file` **không thay thế** kiểm chứng toàn kho.
2. **Khi kết thúc phiên có sửa tài liệu trong `01-architecture/`, `02-specs/`, `03-planning/` (hoặc vai Coordinator cuối sóng):**
   - Cập nhật bảng trạng thái trong [02-specs/README.md](../../../02-specs/README.md) (nếu có thêm/đổi trạng thái module hoặc slice).
   - Cập nhật nhật ký phiên tại [03-planning/agent/PROGRESS.md](../../../03-planning/agent/PROGRESS.md) và [03-planning/GAPS.md](../../../03-planning/GAPS.md) (nếu phát sinh/cập nhật `[OPEN-GAP]`).
   - Tái sinh [CONTRACTS-REGISTRY.md](../../../02-specs/CONTRACTS-REGISTRY.md) (nếu có thêm/sửa module, contract hoặc ADR) và chạy **đủ bộ kiểm chứng toàn kho** (KHÔNG dùng `--file`) từ `d:\AI Agent\CRM`:
     ```powershell
     python 05-tools/build_module_context.py --build-registry
     python 05-tools/build_delivery_inventory.py
     python 05-tools/verify_delivery_plan.py
     python 05-tools/verify_hrm_integration.py
     python 05-tools/verify_module_spec.py
     ```
3. Không tuyên bố `Ready`, `implementation-ready` hay `Pass` nếu còn lỗi từ các script trên hoặc còn GAP chặn phạm vi tương ứng chưa chốt.
4. Nghiên cứu hoàn tất theo phạm vi không có nghĩa đặc tả đã được duyệt. Kiểm tra độ phủ, quyết định và rủi ro còn lại theo [research-workflow.md](references/research-workflow.md); checker chỉ xác nhận cấu trúc/mẫu khai báo. Khi nâng cấp skill, dùng các tình huống hành vi tại [skill-evaluation.md](references/skill-evaluation.md), không chấm chất lượng chỉ bằng số câu hỏi hoặc số nguồn.
