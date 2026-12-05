# Quy chuẩn vận hành AI Agent — Giai đoạn Brainstorm & Chuẩn hóa Tài liệu

Tệp này quy định kỷ luật làm việc cho mọi AI Agent thao tác trên kho tài liệu `D:\AI Agent\CRM`.

---

## 1. Phạm vi & Ranh giới tuyệt đối (Documentation-Only)

1. **KHÔNG sinh mã nguồn ứng dụng:** Không tạo thư mục code app (`src/`, `packages/`, `apps/`), `package.json`, SQL migration, Dockerfile hay chạy kiểm thử phần mềm ứng dụng cho đến khi bộ đặc tả hoàn chỉnh và chủ dự án chuyển giai đoạn (các script kiểm chứng tài liệu/checker trong `05-tools/` không phải kiểm thử phần mềm CRM).
2. **Master v1.9 là nguồn chuẩn nghiệp vụ:** Mọi đặc tả chi tiết ở `02-specs/` phải truy vết về [CRM_MASTER_BRD_SRS_HOP_NHAT.md](00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md). Không tự ý bịa thêm quy tắc kinh doanh, số liệu KPI/SLA, tên bảng vật lý hoặc chính sách doanh nghiệp khi chưa xác nhận với chủ dự án; các điểm chưa chốt phải ghi nhận vào [03-planning/GAPS.md](03-planning/GAPS.md) hoặc mục tham số mở của module.
   - Master là baseline hiện hành, không bảo đảm mọi lựa chọn đã đầy đủ/tối ưu. Agent chủ động nghiên cứu bài học CRM, tìm phản ví dụ và đề xuất bổ sung/thay đổi trong phạm vi nhiệm vụ, kể cả vấn đề ngoài catalog. Phê duyệt nghiên cứu/nâng skill không tự phê duyệt thay nghiệp vụ. Quy định trái baseline phải đi qua đề xuất có tác động và phê duyệt đúng phạm vi trước khi áp dụng; các bổ sung quan trọng cấp BRD đã duyệt được ghi vào hàng đợi [03-planning/MASTER-DELTA-QUEUE.md](03-planning/MASTER-DELTA-QUEUE.md) (giữ ổn định `SHA-256` của `Master v1.9` trong lúc tách module lẻ) và chỉ cập nhật ngược vào `00-master/` theo mốc lớn qua chế độ `master-sync` của [crm-pm-governance](.agents/skills/crm-pm-governance/SKILL.md); xem thêm [baseline-challenge.md](.agents/skills/crm-ba-spec/references/baseline-challenge.md).
3. **Không dùng `99-archive/` làm nguồn thiết kế hiện hành:** Toàn bộ thư mục [99-archive/](99-archive/README.md) chỉ phục vụ đối chiếu lịch sử; không đọc lẫn vào luồng brainstorm hiện tại và **tuyệt đối không chạy lại** các script trong `99-archive/legacy-build-scripts/`.

---

## 2. Quy tắc tổ chức & đặt tên tệp mới

- **Thư mục đang hoạt động:** Chỉ ghi nhận đặc tả mới vào `01-architecture/` (gồm cả [GLOSSARY.md](01-architecture/GLOSSARY.md)), `02-specs/` (gồm `modules/`, `slices/`, `contracts/` cho public cross-module contract và `changes/` cho Change Proposal) hoặc `03-planning/` (gồm `GAPS.md`, [RAID.md](03-planning/RAID.md), [MASTER-DELTA-QUEUE.md](03-planning/MASTER-DELTA-QUEUE.md), `audits/`, `rollout/`, `gates/`). Quy trình/skill nội bộ cho AI Agent lưu tại `.agents/skills/`.
- **Quy ước đặt tên tệp mới:** Dùng ASCII không dấu, không khoảng trắng (`Mxx-TEN-MODULE.md` cho module spec theo chuẩn `M21`/`M22`, `SLxx-TEN-SLICE.md` cho slice spec theo chuẩn `SL01`/`SL08`, hoặc `kebab-case` cho tài liệu phụ trợ).
- **Bảo toàn mã định danh:** Giữ nguyên mã module `M01–M22` theo Master v1.9 (cùng mã mở rộng đề xuất `M23–M24`, `M18-F08–11`) và toàn bộ namespace ID (`FR`, `BR`, `UC`, `NFR`, `W-F`, `BR-W`, `UC-W`, `W-T`, `M21-F`, `UC-P`, `BR-P`, `P-T`, `M22-F`, `UC-H`, `BR-H`, `H-T`...). Không tự ý gộp hoặc đổi tên mã slice `SL00–SL11`.

---

## 3. Phân vai 2 Workspace Skills & Quy trình chuẩn (`M01–M24`, `SL00–SL11`)

Kho dự án vận hành bằng **2 Workspace Skills chuyên biệt, bắt tay khép kín** (chọn đúng skill theo phạm vi để tiết kiệm context):
- **Kích hoạt [crm-ba-spec](.agents/skills/crm-ba-spec/SKILL.md)** (`research`, `module`, `slice`, `review-change`) khi làm việc ở **chiều sâu từng Module/Contract/Slice**: nghiên cứu bài học sự cố module, bóc tách/hoàn thiện đặc tả `M01–M24` & `Cxx`, lập/cập nhật kỹ thuật `SL00–SL11`, rà chéo cụm nhỏ, xuất phiếu hỏi phòng ban, hoặc mở/apply `Change Proposal (CR-*)`.
- **Kích hoạt [crm-pm-governance](.agents/skills/crm-pm-governance/SKILL.md)** (`wave-audit`, `master-sync`, `raid-and-aging`, `cutover-and-uat`, `stage-gate`) khi điều phối ở **chiều rộng Dự án / Đa Wave**: tổng rà soát BA/PM toàn Wave trước khi chạy `/grill-me`, hợp nhất ngược từ `MASTER-DELTA-QUEUE.md` lên `00-master/` (`v1.9 -> v2.0`), quản trị rủi ro đối tác/quy mô tải (`RAID.md`) & tuổi nợ GAP đường găng, lập kịch bản *Day-in-the-Life Business UAT* / *Parallel Run* / *Business Rollback*, hoặc thẩm định cổng mở khóa từ `Documentation-Only` sang `Coding` theo từng Slice cuốn chiếu.

Khi thực thi đặc tả, bắt buộc đảm bảo đủ theo phạm vi:

1. **Đọc ngữ cảnh tối thiểu trước:**
   - [03-planning/agent/active-task.json](03-planning/agent/active-task.json), [03-planning/agent/PROGRESS.md](03-planning/agent/PROGRESS.md) và [02-specs/CONTRACTS-REGISTRY.md](02-specs/CONTRACTS-REGISTRY.md)
   - [01-architecture/INVARIANTS.md](01-architecture/INVARIANTS.md), [01-architecture/INDEX.md](01-architecture/INDEX.md), [01-architecture/GLOSSARY.md](01-architecture/GLOSSARY.md) và các ADR liên quan trong `01-architecture/decisions/`
   - Chạy `python 05-tools/build_module_context.py --module <Mxx>` để xác định đúng dải dòng liên quan trong [00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md](00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (tránh nạp nguyên file `requirements.json` hay toàn văn Master)
   - Các báo cáo/nguồn liên quan trong `04-research/` nếu cần đối chiếu nguồn gốc.
   - Khi bóc tách/hoàn thiện module, áp dụng [research-workflow.md](.agents/skills/crm-ba-spec/references/research-workflow.md) trước cổng hỏi: khảo sát đủ các chiều và chức năng, truy vết vấn đề → bằng chứng → giải pháp/kết quả → mức phù hợp → quyết định → ca nghiệm thu. Bảo trì hẹp chỉ nghiên cứu delta và giao điểm bị ảnh hưởng. Hồ sơ mới lưu ở `03-planning/research/`; nguồn ngoài không tự trở thành `[MASTER]`, giải pháp dự kiến không ghi thành đã khắc phục.
2. **Tuân thủ khuôn mẫu, User Flow hai tầng & Cổng hỏi ngược:** Bắt buộc dùng [MODULE-SPEC.md](02-specs/templates/MODULE-SPEC.md) cho module mới, viết hành vi theo chuẩn EARS kèm nhãn `[MASTER]` / `[PROPOSED]` / `[OPEN-GAP]`, lập/rà soát **User Flow hai tầng** (tổng quan `UF-Mxx-01` + chi tiết nhánh phức tạp `UF-Mxx-02..NN`, phân vai & Non-Disclosure, luồng đầu-cuối, nhánh ngoại lệ/chờ duyệt/bảo toàn `Draft`/phục hồi, điểm bàn giao, bảng truy vết khớp mã Test `## 6.2`, và hiển thị trực tiếp khối Mermaid kèm nguồn chỉnh sửa được trong câu trả lời theo [user-flow.md](.agents/skills/crm-ba-spec/references/user-flow.md)), thực hiện cổng hỏi chặn cho quyết định ranh giới/state machine (qua công cụ hỏi tương tác hiện có như `ask_question`, hoặc hỏi trực tiếp bằng văn bản nếu môi trường không có tool tương tác), và dùng [CONTRACT.md](02-specs/templates/CONTRACT.md) tại `02-specs/contracts/` cho public cross-module command/event.
3. **Phân biệt rõ trạng thái thông tin & Khóa sửa spec đã duyệt:** Tách bạch giữa (a) quy định đã có trong Master v1.9 (`[MASTER]`), (b) đề xuất thiết kế mới (`[PROPOSED]` — kể cả sau khi được duyệt vẫn giữ `[PROPOSED]` kèm `decision_ref`, không đổi thành `[MASTER]`), và (c) điểm còn mở (`[OPEN-GAP]` phân loại rõ phạm vi chặn). Mọi thay đổi trên spec đã `Reviewed`/`Ready` (kể cả khi đóng GAP từ trả lời Stakeholder hoặc mở rộng contract Wave trước) phải đi qua Change Proposal tại `02-specs/changes/`.
4. **Cập nhật điều hướng & kiểm chứng sau mỗi thay đổi:**
   - Cập nhật trạng thái bảng trong [02-specs/README.md](02-specs/README.md) và nhật ký trong [03-planning/agent/PROGRESS.md](03-planning/agent/PROGRESS.md).
   - Trong lúc soạn thảo hoặc vai Worker song song có thể chạy kiểm cục bộ `--file`; khi kết thúc phiên có sửa tài liệu (hoặc vai Coordinator cuối sóng), bắt buộc chạy tái sinh registry (nếu có thêm/sửa module, contract hoặc ADR) và đủ 4 lệnh kiểm chứng toàn kho:
     ```powershell
     python 05-tools/build_module_context.py --build-registry
     python 05-tools/build_delivery_inventory.py
     python 05-tools/verify_delivery_plan.py
     python 05-tools/verify_hrm_integration.py
     python 05-tools/verify_module_spec.py
     ```
   - Chỉ báo cáo trạng thái test ứng dụng là `Not Run`; tuyệt đối không ghi `Pass` khi chưa có phần mềm chạy thật. Trạng thái tài liệu `Ready` theo phạm vi cũng không tự cho phép chuyển khỏi giai đoạn `Documentation-Only`.


## 4. Cổng nạp ngữ cảnh đầu phiên — protocol v2

Quy trình này thay thế hướng dẫn cũ trong skill về tự dò transcript, “0 token LLM” và ngữ cảnh tự động đầy đủ. Áp dụng cho module, slice và review/change. Đây là quy trình agent bắt buộc thực hiện, không phải hook chạy khi mở chat.

1. Đọc manifest (`active-task.json`), mục `## 0. Sticky Wave Context` đầu `PROGRESS.md` (giữ theo ngữ nghĩa Wave đang hoạt động + toàn bộ ràng buộc xuyên Wave còn hiệu lực, không cắt bớt thông tin Wave hiện tại và không đặt trần số dòng cứng), mục `## 0` (Đường găng) đầu `GAPS.md`, `INVARIANTS.md`, `INDEX.md`, `GLOSSARY.md`, `CONTRACTS-REGISTRY.md`, kế hoạch Wave hiện tại (`03-planning/waves/WAVE-x-PLAN.md`) và phiếu kế hoạch module hiện tại (`03-planning/modules/Mxx-COMPLETION-PLAN.md`). Đường dẫn tương đối trong manifest tính từ thư mục chứa manifest (`DECOMPOSITION-PLAN.md` và phần bảng chi tiết `GAPS.md` đọc theo nhu cầu `Read-on-Demand` hoặc ở Pha 4 khi cập nhật trạng thái).
2. Chạy `python 05-tools/build_module_context.py --module Mxx --out "<ArtifactDir>/scratch/context-Mxx.md" --check-tokens`, thay placeholder bằng đường dẫn thực ngoài kho. Với slice, chạy cho từng module thuộc phạm vi; với review workflow/checker, chọn module đại diện và các module bị ảnh hưởng. Thiếu nguồn hoặc registry cũ phải xử lý lỗi; tái sinh registry khi nguồn thay đổi.
3. Đọc gói `context-Mxx.md`, **chỉ mở đọc toàn văn các `contracts/*.md` và `ADR-*` nằm trong danh sách liên quan trực tiếp (Lớp 2 — Lọc Động 2 Chiều `2-Way Graph Filtered`)** cùng đúng dải dòng `Master v1.9` được chỉ định. Các ô tóm tắt có `...` trong `CONTRACTS-REGISTRY.md` **chỉ bắt buộc đọc tiếp file nguồn đối với các Contract và ADR thuộc danh sách liên quan trực tiếp của module/slice đang xử lý**; các Contract/ADR nằm ở danh sách ngoài phạm vi trực tiếp chỉ tra cứu tóm tắt tại Registry và mở `Read-on-Demand` khi phát sinh điểm nối mới. Python trích xuất không gọi LLM, nhưng đọc kết quả vẫn tốn token; trong `crm-ba-spec`, bước đọc & thu thập dữ liệu đầu mọi task mới và `Read-on-Demand` giữa phiên bắt buộc tổ chức qua **bước `Analyzed`** ([analyzed-collector-protocol.md](.agents/skills/crm-ba-spec/references/analyzed-collector-protocol.md)) ghi báo cáo `EXTRACT-ONLY` nguyên văn `1:1` kèm `[File#Lx-Ly]` (+ `NOT_FOUND_IN_SOURCE` cho mục không có) vào `<ArtifactDir>/scratch/analyzed-*.md` rồi Coordinator kiểm chéo điểm nóng và triển khai tiếp liền mạch.
4. Trước khi soạn spec, chạy `python 05-tools/build_module_context.py --verify-packet "<ArtifactDir>/scratch/context-Mxx.md"`. Nếu gói hoặc nguồn đổi, tạo lại và đọc delta. File `.receipt.json` chứng minh phiên bản nguồn/gói, không chứng minh agent đã đọc hoặc hiểu. Cập nhật tiến độ cần ghi module, đường dẫn gói (`context-Mxx.md` + `analyzed-*.md` nếu dùng `crm-ba-spec`), kết quả kiểm và quyết định W1 áp dụng/không áp dụng có lý do.
5. Telemetry mặc định `UNKNOWN`; chỉ dùng `--transcript` khi đã xác định đúng phiên hiện tại. Không tự chọn transcript gần nhất. UNKNOWN không đồng nghĩa GREEN; không dừng/compact/mở chat từ số liệu phiên khác. **Phân vai Model Subagent 2 tầng:** (a) Các Subagent/Swarm Collectors chuyên thu thập & tra cứu tài liệu ở **bước `Analyzed` / `Read-on-Demand`** của `crm-ba-spec` ghim đích danh **`gemini-4-neon-high`** qua `swarm` (dự phòng sang **`gemini-4-hydrogen-high`** nếu hết quota Neon, hoặc `invoke_subagent`/`run_workflow` `Model: "flash"` nếu phiên không bật Swarm) và chạy chế độ `EXTRACT-ONLY` không suy diễn; (b) Các Subagent suy luận thiết kế, viết đặc tả song song (`Author Worker`) và kiểm toán ngữ nghĩa độc lập (`Fresh-Context Re-Auditor` Pha 4 / `Luồng A` / `wave-audit`) **khóa cứng `Model: "inherit"`** (kế thừa model phiên hiện tại). Mọi Subagent chỉ đọc đúng gói ngữ cảnh lọc 2 chiều của phạm vi được giao (+ mở `Read-on-Demand` khi phát hiện nghi vấn mới, cấm đọc `99-archive/`).
6. Checker chỉ kiểm cấu trúc và mẫu hồi quy khai báo; vẫn phải rà ngữ nghĩa. Contract Reviewed/Ready kể cả additive vẫn cần Change Proposal theo Mục 3.
