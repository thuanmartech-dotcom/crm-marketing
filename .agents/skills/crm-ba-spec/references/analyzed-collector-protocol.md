# Giao thức Bước `Analyzed` — Tổ chức Subagent Thu thập & Xác thực Dữ liệu (`Swarm Neon Collectors`)

Tài liệu này quy định quy trình bắt buộc ở **đầu mọi task mới** (và mỗi khi phát sinh nhu cầu tìm kiếm / đọc thêm tài liệu giữa phiên `Read-on-Demand`) của skill [crm-ba-spec](../SKILL.md) trên cả 4 chế độ: `research`, `module`, `slice` và `review-change`.

Mục tiêu cốt lõi: **Tách bạch khâu Đọc & Thu thập Dữ liệu Thô khỏi khâu Suy luận Thiết kế của Coordinator**, sử dụng các Worker chuyên trách tốc độ cao – trích xuất chính xác (**`gemini-4-neon-high`**), đảm bảo **đọc đúng nơi nguồn chuẩn, sao chép nguyên văn chính xác 1:1, tuyệt đối không bịa đặt**, báo cáo gọn về Coordinator rồi triển khai liền mạch các bước tiếp theo.

---

## 1. Phân vai Model Chuẩn xác theo Nhiệm vụ (`2-Tier Subagent Policy`)

| Nhóm Vai trò | Công cụ & Tham số Model Bắt buộc | Nhiệm vụ được phép | Điều bị cấm tuyệt đối |
|---|---|---|---|
| **Nhóm 1: Thu thập & Tra cứu Dữ liệu (`Analyzed Collectors` & `Read-on-Demand`)** | **Chính:** `swarm` (`action: "add"`, `model: "gemini-4-neon-high"`, `workspace: "inherit"`).<br>**Dự phòng Quota Swarm (#1):** Nếu `gemini-4-neon-high` hết quota (`0%`), dùng **`gemini-4-hydrogen-high`** (báo rõ lý do đổi model).<br>**Dự phòng Không có Swarm (#2):** Dùng `invoke_subagent` (`TypeName: "research"` hoặc `"self"`, `Model: "flash"`) hoặc `run_workflow` (`model: "flash"`). | Đọc đúng nguồn chuẩn được phân công, trích xuất `EXTRACT-ONLY` nguyên văn `1:1` kèm tọa độ dòng `[File#Lx-Ly]`, tra cứu tài liệu ngoài (ở `research`), ghi gói kết quả vào `<ArtifactDir>/scratch/analyzed-*.md` và báo cáo tóm tắt `< 1.500` ký tự về `@coordinator`. | Cấm tự suy diễn quy tắc nghiệp vụ, cấm đề xuất con số SLA/KPI/tiền tệ, cấm tóm tắt làm lệch tên cột/enum/ID, cấm sửa bất kỳ tệp nào trong kho `D:\AI Agent\CRM`. |
| **Nhóm 2: Suy luận Thiết kế, Soạn thảo Spec & Kiểm toán Ngữ nghĩa (`Coordinator`, `Spec Author Workers`, `Fresh-Context Re-Auditor`)** | **Khóa cứng `Model: "inherit"`** (kế thừa đúng model suy luận cao mà Chủ dự án đang chọn cho phiên hiện tại, ví dụ `Gemini 4 Carbon (High)` / `Claude Opus`). | Phân tích đánh đổi kiến trúc, hỏi chặn Pha 2 (`/grill-me`), soạn thảo `MODULE-SPEC.md` / `CONTRACT.md` / `SLxx` / `CR-*`, và chạy `Fresh-Context Re-Audit` rà 9 điểm nóng ngữ nghĩa ở Pha 4 / `Luồng A`. | Cấm tự ý hạ xuống model nhẹ ở khâu viết đặc tả hoặc kiểm toán ngữ nghĩa độc lập Pha 4 trừ khi Chủ dự án yêu cầu tường minh. |

> **Lưu ý kỹ thuật nền tảng Antigravity:** Tool `invoke_subagent` và `run_workflow` chỉ nhận 4 mức tier chung (`"inherit" | "flash_lite" | "flash" | "pro"`), không nhận mã model cụ thể. Do đó, để ghim đích danh **`gemini-4-neon-high`** (hoặc **`gemini-4-hydrogen-high`**), Coordinator ưu tiên dùng tool **`swarm`** (`swarm{action:"add", name:"...", model:"gemini-4-neon-high", brief:"..."}`).

---

## 2. Quy trình Thực thi Bước `Analyzed` Đầu Mọi Task Mới (`Pha 0A`)

### Bước 1 — Tiền trạm Tất định `0` Token LLM (Do Coordinator chạy nhanh)
Trước khi phóng Collector cho bất kỳ task nào gắn với module `<Mxx>` (hoặc danh sách module của `slice` / `Analyze`), Coordinator chạy script trích xuất 4 lớp & lọc đồ thị 2 chiều:

```powershell
python 05-tools/build_module_context.py --module <Mxx> --out "<ArtifactDir>/scratch/context-<Mxx>.md" --check-tokens
```

- Lệnh Python này không tốn token LLM, tạo sẵn danh sách **dải dòng `Master v1.9`** và danh sách **`Contracts` / `ADRs` thuộc Lớp 2 (`2-Way Graph Filtered`)**.
- **Coordinator KHÔNG tự mở đọc toàn văn các tệp nguồn dài** ở bước này mà chuyển danh sách mục tiêu cho đội Collector xử lý. *(Với task nhỏ không gắn module cụ thể, bỏ qua lệnh build packet nếu không áp dụng, hoặc chọn module đại diện theo [AGENTS.md](../../../../AGENTS.md) Mục 4.2).*

### Bước 2 — Tổ chức Đội hình Động `1–3 Collectors` theo "Đọc Đúng Nơi Nguồn Chuẩn"
Tùy quy mô task, Coordinator đặt tên swarm (`swarm{action:"title", title:"analyzed-<pham-vi>"}`) và phóng **`1` đến `3` Swarm Collectors** chạy song song trên `model: "gemini-4-neon-high"` (**không chồng lấn phạm vi đọc**):

1. **Quy mô Nhỏ (`1 Collector`: `collector-analyzed`)** — Dùng cho `CR-*` phạm vi hẹp, sửa điểm lẻ, hoặc gom Phiếu hỏi Stakeholder (`Luồng C`) trên 1 cụm nhỏ:
   - Giao 1 worker duy nhất đọc đúng các tệp mục tiêu + `active-task.json` + mục `## 0` của `PROGRESS.md`/`GAPS.md` và xuất 1 tệp `<ArtifactDir>/scratch/analyzed-<pham-vi>.md`.
2. **Quy mô Chuẩn / Lớn (`2–3 Collectors` chạy song song)** — Dùng cho tách/hoàn thiện `module`, `research` toàn diện, lập `slice`, hoặc `Analyze` liên module:
   - **`collector-governance` (Lớp Điều phối, Bất biến & Kế hoạch):**
     - **Đọc đúng nơi:** [active-task.json](../../../../03-planning/agent/active-task.json), mục `## 0. Sticky Wave Context` đầu [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md), mục `## 0` (Đường găng) đầu [GAPS.md](../../../../03-planning/GAPS.md), [INVARIANTS.md](../../../../01-architecture/INVARIANTS.md), [INDEX.md](../../../../01-architecture/INDEX.md), [GLOSSARY.md](../../../../01-architecture/GLOSSARY.md), kế hoạch Wave hiện tại (`03-planning/waves/WAVE-x-PLAN.md`) và phiếu kế hoạch module (`03-planning/modules/Mxx-COMPLETION-PLAN.md`) *(cùng `RAID.md` / biên bản quyết định `audits/wave*-grill-me-decisions-*.md` nếu liên quan trực tiếp)*.
     - **Ghi ra:** `<ArtifactDir>/scratch/analyzed-<pham-vi>-governance.md`.
   - **`collector-master-trace` (Lớp Baseline Master v1.9, Danh mục Chức năng & Độ phủ ID):**
     - **Đọc đúng nơi:** Gói `<ArtifactDir>/scratch/context-<Mxx>.md`, các dải dòng chỉ định trong [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v1.9` — đọc bằng `read_file` có `StartLine`/`EndLine`), mục `<Mxx>` trong [FUNCTION-CATALOG.md](../../../../02-specs/FUNCTION-CATALOG.md), và quét nhóm `missing_owner` / `PLATFORM` / `ENTITY-Lxxxx` liên quan trực tiếp đến `<Mxx>`.
     - **Ghi ra:** `<ArtifactDir>/scratch/analyzed-<pham-vi>-master.md`.
   - **`collector-contracts-research` (Lớp 2 Contracts, ADRs & Hồ sơ Nghiên cứu):**
     - **Đọc đúng nơi:** [CONTRACTS-REGISTRY.md](../../../../02-specs/CONTRACTS-REGISTRY.md) + mở đọc toàn văn **chỉ các `02-specs/contracts/*.md` và `01-architecture/decisions/ADR-*.md` nằm trong danh sách Lớp 2 (`2-Way Graph Filtered`)** của `context-<Mxx>.md` *(các Contract/ADR ngoài Lớp 2 chỉ lấy dòng tóm tắt tại Registry)* + hồ sơ `03-planning/research/mxx-research-*.md` / `04-research/` liên quan + *(nếu ở chế độ `research`)* chạy `search_web` thu thập tài liệu chính thức/postmortem/release notes.
     - **Ghi ra:** `<ArtifactDir>/scratch/analyzed-<pham-vi>-contracts.md`.

> **Lưu ý nhịp chờ của `swarm`:** Ở lượt đầu tiên gọi `swarm{action:"add", ...}`, Coordinator khởi tạo xong toàn bộ các Collector cần thiết (và hiển thị dòng `open_board` nếu tool trả về theo chuẩn Swarm UI) rồi kết thúc lượt để các Collector chạy song song; khi tất cả báo về `@coordinator`, Coordinator đọc kết quả và triển khai tiếp ngay.

### Bước 3 — Tái sử dụng Collector đang Ngủ (`0` Token) cho Tra cứu Giữa Phiên (`Read-on-Demand`)
- Sau khi báo cáo xong ở đầu phiên, các Collector chuyển sang trạng thái `waiting` trên Swarm board (**tốn `0` token khi ngủ**).
- Bất cứ khi nào trong Pha 1B, Pha 2, Pha 3 hoặc khi soạn `CR-*` phát sinh nhu cầu **tìm tài liệu hoặc đọc thêm dải dòng ở module/contract/báo cáo khác (`Read-on-Demand`)**, Coordinator dùng `post_message` gọi đích danh `@collector-contracts-research` (hoặc `@collector-master-trace`) đi đọc đúng tọa độ đó và cập nhật bổ sung vào `scratch/analyzed-ondemand-*.md`.
- Khi hoàn tất toàn bộ phiên làm việc (sau cổng kiểm chứng Pha 4), Coordinator gọi `swarm{action:"kill", name:"..."}` để đóng sạch các Collector đã tạo.

---

## 3. Ba Chốt Chống Bịa Đặt Bắt Buộc (`Zero-Hallucination & Provenance Gate`)

Mọi Collector ở bước `Analyzed` bắt buộc tuân thủ nghiêm ngặt **3 chốt khóa sự thật** sau:

### Chốt 1 — Chế độ `EXTRACT-ONLY` & Độ chính xác Nguyên văn `1:1`
- **Không suy diễn – Không sáng tác:** Collector đóng vai "máy trích xuất pháp y tài liệu", tuyệt đối không viết đề xuất nghiệp vụ mới, không tự quy đổi thuật ngữ, không tự chọn `Safe Default` kinh doanh.
- **Sao chép nguyên văn ký tự `1:1`** cho mọi thành phần định danh và kỹ thuật:
  - Mã yêu cầu & quy tắc: `FR*`, `BR*`, `UC*`, `NFR*`, `INV-*`, `GAP-*`, `Mxx-Fyy`, `Mxx-AC*`, `ENTITY-L*`, `O*`, `W-O*`, `P-O*`, `H-O*`, `MDQ-*`.
  - Định danh dữ liệu & hợp đồng: Tên bảng vật lý/logic, phân nhóm `ADR-004` (`Nhóm A`, `Nhóm B-Catalog`, `Nhóm B-Governance-Sensitive`, `Nhóm C Append-Only`), tên cột `snake_case`, kiểu dữ liệu, ràng buộc `CHECK/UNIQUE`, tên Port (`Cxx-Pyy`), tên Command/Event, trường JSON payload, giá trị `enum`, mã HTTP (`200`, `409`, `422`, `423`).
  - Trạng thái phê duyệt & nguồn: Chuỗi `SHA-256` baseline, `Status` thực tế trong `## 1. Manifest` của từng file (`Draft`, `Draft_Complete`, `Reviewed`, `Reviewed (Conditional)`, `Ready`), nhãn `[MASTER]`, `[PROPOSED]` kèm `decision_ref`, `[OPEN-GAP: GAP-...]`.
- **Trích dẫn tọa độ bắt buộc:** Mọi gạch đầu dòng dữ kiện trong file `analyzed-*.md` đều phải gắn `[duong-dan-tuong-doi#Lx-Ly]` (ví dụ: `[00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md#L952-L974]`, `[02-specs/contracts/M16-TASK-CORE-COMMANDS.md#L210-L248]`).

### Chốt 2 — Khai báo Trung thực `NOT_FOUND_IN_SOURCE` & Vùng Cấm Đọc
- **Không thấy = Ghi rõ `NOT_FOUND_IN_SOURCE`:** Bất kỳ thông tin nào được giao kiểm tra nhưng không tồn tại trong tài liệu nguồn chuẩn phải ghi đúng cú pháp:
  `NOT_FOUND_IN_SOURCE — Đã tra cứu tại: [<File1#Lx-Ly>], [<File2#La-Lb>]; không có quy định/trường tương ứng.`
  Tuyệt đối cấm lấp chỗ trống bằng kiến thức chung bên ngoài hoặc câu mơ hồ kiểu *"hệ thống thường hỗ trợ..."*.
- **Với nguồn ngoài (trong chế độ `research`):** Phải ghi rõ URL gốc, tên hãng/sản phẩm/version, ngày sự kiện/công bố, ngày truy cập và phân loại `INCIDENT | LIMITATION | GUIDANCE | UNVERIFIED`. Nếu trang web bị chặn không đọc được nội dung thực, bắt buộc ghi `UNREACHABLE_SOURCE` — cấm đoán nội dung từ tiêu đề tìm kiếm.
- **Bốn vùng cấm đọc:**
  1. Cấm đọc bất kỳ tệp nào trong `99-archive/**` làm căn cứ thiết kế hiện hành.
  2. Cấm nạp toàn văn `03-planning/trace/requirements.json` (`2,77 MB`) hoặc toàn văn `CRM_MASTER_BRD_SRS_HOP_NHAT.md` (`4.861` dòng) vào ngữ cảnh LLM.
  3. Cấm mở đọc tràn các `02-specs/modules/*.md` hoặc `02-specs/contracts/*.md` nằm ngoài Lớp 2 khi chưa có yêu cầu `Read-on-Demand` chỉ đích danh.
  4. Cấm tạo hoặc sửa bất kỳ tệp nào bên trong kho `D:\AI Agent\CRM` (chỉ được ghi báo cáo vào `<ArtifactDir>/scratch/analyzed-*.md` ngoài kho).

### Chốt 3 — Coordinator Đối chứng Điểm Nóng (`Targeted Spot-Check`) & Triển khai Tiếp Liền Mạch
Sau khi các Collector báo hoàn tất về `@coordinator`:
1. Coordinator đọc các tệp báo cáo `<ArtifactDir>/scratch/analyzed-*.md` trong thư mục `scratch/`.
2. Trước khi soạn đặc tả, Coordinator chạy kiểm chứng tính toàn vẹn gói ngữ cảnh:
   ```powershell
   python 05-tools/build_module_context.py --verify-packet "<ArtifactDir>/scratch/context-<Mxx>.md"
   ```
3. **Đối chứng Điểm Nóng (`Targeted Spot-Check`):** Coordinator **chỉ dùng `read_file` (`StartLine`/`EndLine`) mở kiểm trực tiếp trên file gốc** đối với các dải dòng nhạy cảm:
   - Điểm có xung đột SSoT/enum/schema giữa các tài liệu mà Collector báo về;
   - Bề mặt Port/Schema khóa cứng (`INV-26` `lease_token`/Reaper, `INV-27` `privacy_erasure_system_role`, `INV-28`) hoặc mục dự kiến mở `OpenSpec CR-*` trên tài liệu đã `Reviewed` / `Reviewed (Conditional)`.
4. **Triển khai tiếp ngay không ngắt quãng thừa:** Dựa trên báo cáo `Analyzed` đã xác thực, Coordinator **bước thẳng vào pha nghiệp vụ kế tiếp** của chế độ đang chạy (`Pha 1B` lập hồ sơ nghiên cứu / `Pha 2` đặt câu hỏi chặn nếu có điểm cần Chủ dự án quyết định / `Pha 3` soạn đặc tả hoặc `CR-*`). Không dừng lại chỉ để hỏi *"Tôi đã đọc xong bước Analyzed, có làm tiếp không?"*.
5. Cuối phiên, ghi nhận vào [PROGRESS.md](../../../../03-planning/agent/PROGRESS.md): tên/model các Collector đã chạy ở bước `Analyzed`, đường dẫn các tệp `scratch/analyzed-*.md` và kết quả `--verify-packet`.

---

## 4. Khuôn mẫu Brief Giao Việc & Khuôn mẫu Báo cáo `analyzed-*.md`

### 4.1. Mẫu Brief ngắn gọn khi Coordinator gọi `swarm{action:"add"}`
```text
Vai trò: Analyzed Data Collector (EXTRACT-ONLY, Zero-Hallucination) cho <Mxx / SLxx / CR-*>.
1. CHỈ ĐỌC đúng danh sách nguồn được giao: <liệt kê đường dẫn & dải dòng>. Tuyệt đối KHÔNG đọc 99-archive/, KHÔNG đọc tràn ngoài danh sách, KHÔNG sửa bất kỳ file nào trong kho D:\AI Agent\CRM.
2. Trích xuất NGUYÊN VĂN 1:1 mọi ID, tên bảng/nhóm ADR-004, tên cột, tên Port/Command/Event, JSON schema field, enum, mã HTTP, Status tài liệu, nhãn [MASTER]/[PROPOSED]+decision_ref/[OPEN-GAP]. Mọi mục bắt buộc kèm tọa độ [path#Lx-Ly].
3. Mục nào cần tìm mà nguồn không ghi, bắt buộc đánh dấu NOT_FOUND_IN_SOURCE (Đã tra tại: [path#Lx-Ly]) — tuyệt đối cấm suy diễn hay bịa số liệu.
4. Ghi toàn bộ báo cáo có cấu trúc vào <ArtifactDir>/scratch/analyzed-<pham-vi>-<nhom>.md, rồi post_message tag @coordinator tóm tắt < 1.500 ký tự (đường dẫn file, số nguồn đã đọc, các mục NOT_FOUND_IN_SOURCE và xung đột/điểm nóng cần chú ý).
```

### 4.2. Cấu trúc Chuẩn của Tệp Báo cáo `<ArtifactDir>/scratch/analyzed-<pham-vi>-*.md`
1. **`## 1. Phạm vi Đã Đọc & Xác nhận Ranh giới Nguồn`** (Danh sách file + dải dòng thực tế đã đọc, `SHA-256` / `Status` trong Manifest từng file; xác nhận `0` đọc `99-archive/`).
2. **`## 2. Dữ kiện Trích xuất Nguyên văn theo Chủ đề (`EXTRACT-ONLY`)`** (Bảng hoặc danh sách có tọa độ `[File#Lx-Ly]`, giữ nguyên `1:1` ID, bảng/cột/nhóm `ADR-004`, Port/Event/JSON field/enum, bất biến `INV-*` & ràng buộc Wave `GM-*`).
3. **`## 3. Danh mục Không Tìm Thấy trong Nguồn (`NOT_FOUND_IN_SOURCE`) & GAP Hiện Hữu`** (Liệt kê rõ từng điểm trống kèm tọa độ nơi đã kiểm tra + các `[OPEN-GAP]` sẵn có và trạng thái khóa `Fail-Closed`).
4. **`## 4. Cảnh báo Điểm Nóng / Nghi vấn Lệch Chéo Cần Coordinator Spot-Check`** (Chỉ ra đúng cặp `[FileA#Lx] vs [FileB#Ly]` nếu phát hiện khác biệt tên trường, enum, trạng thái khóa `Reviewed` hoặc ranh giới SSoT).
