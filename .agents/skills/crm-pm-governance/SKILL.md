---
name: crm-pm-governance
description: >-
  Quản trị dự án (PM/PMO 20 năm), tổng rà soát sức khỏe đa Wave (Wave Audit), đồng bộ ngược lên tài liệu Master (Master Sync v1.9 -> v2.0),
  quản trị rủi ro đối tác & giả định quy mô tải (RAID & Sizing), chấm tuổi nợ quyết định trên đường găng (Decision Aging),
  lập kế hoạch chuyển đổi vận hành/UAT liên phòng ban/quay lui (Cutover, Parallel Run, Business Rollback) và thẩm định cổng mở khóa
  từ Documentation-Only sang Coding theo từng lát cắt (Rolling-Wave Stage-Gate).
  Kích hoạt khi người dùng yêu cầu rà soát toàn bộ 1 hoặc nhiều Wave trước khi chạy /grill-me, cập nhật ngược bổ sung quan trọng về Master,
  kiểm tra rủi ro/điểm nghẽn dự án, lên kế hoạch Go-Live/UAT cho Slice, hoặc đánh giá điều kiện bắt đầu code; không dùng để viết lẻ từng module/CR kỹ thuật (dùng crm-ba-spec).
---

# CRM Project Management & Release Governance (`crm-pm-governance`)

Skill điều phối cấp **Giám đốc Dự án & Quản trị Chuẩn mực (PM / PMO)** trên kho `D:\AI Agent\CRM`, phối hợp khép kín với skill phân tích chi tiết [crm-ba-spec](../crm-ba-spec/SKILL.md).

---

## 1. Bảng Định tuyến Bắt buộc: Khi nào dùng `crm-pm-governance` vs `crm-ba-spec`?

| Tình huống yêu cầu của Người dùng | Kích hoạt Skill nào? | Chế độ tương ứng | Quy tắc Bắt tay (Handoff) giữa 2 Skill |
|---|---|---|---|
| **Tổng rà soát chất lượng BA/PM trên cả 1 hoặc nhiều Wave** (ví dụ rà lại toàn bộ Wave 1 + Wave 2 để chuẩn bị `/grill-me`) | **`crm-pm-governance`** *(Skill này)* | `wave-audit` | Chỉ đọc & xuất Báo cáo Kiểm toán + Backlog Quyết định Ưu tiên; khi Chủ dự án chốt xong, giao `crm-ba-spec` mở `CR-*` hoặc sửa `Draft` |
| **Đồng bộ ngược các bổ sung quan trọng cấp BRD về tài liệu gốc `Master`** (`v1.9 → v2.0`) | **`crm-pm-governance`** *(Skill này)* | `master-sync` | Gom các mục từ [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) theo mốc lớn + chạy `sync_master_baseline.py` |
| Quản lý **Rủi ro đối tác ngoài, Giả định quy mô tải (`RAID`)** hoặc lọc **`GAP-*` nghẽn Đường găng** | **`crm-pm-governance`** *(Skill này)* | `raid-and-aging` | Cập nhật [RAID.md](../../../03-planning/RAID.md) và bảng đường găng đầu [GAPS.md](../../../03-planning/GAPS.md) |
| Lập kịch bản **Business UAT liên phòng ban**, kế hoạch **Pilot, Chạy song song (`Parallel Run`) & Quay lui nghiệp vụ (`Business Rollback`)** | **`crm-pm-governance`** *(Skill này)* | `cutover-and-uat` | Bổ sung khung vận hành thực tế cho các Slice `SL00–SL11` |
| Thẩm định **Go/No-Go mở khóa từ `Documentation-Only` sang `Coding`** cho 1 Slice cụ thể (`SL00`, `SL01`...) | **`crm-pm-governance`** *(Skill này)* | `stage-gate` | Xuất Biên bản Thẩm định 4 Chốt trình Chủ dự án ký lệnh chuyển pha |
| Nghiên cứu bài học sự cố, tách mới/hoàn thiện **1 Module (`M01–M24`)**, viết **Contract (`Cxx`)**, **Slice (`SLxx`)**, xuất phiếu hỏi phòng ban hoặc mở/áp dụng **1 Change Proposal (`CR-*`)** | **[crm-ba-spec](../crm-ba-spec/SKILL.md)** | `research` / `module` / `slice` / `review-change` | Khi phát sinh quyết định cấp BRD ngoài Master, `crm-ba-spec` ghi vào `MASTER-DELTA-QUEUE.md` để `crm-pm-governance` hợp nhất sau |

---

## 2. Ranh giới Bất biến của PM Governance (Không bao giờ vi phạm)

1. **Documentation-Only Mặc định:** Tuyệt đối không tạo mã nguồn ứng dụng (`src/`, `apps/`, `packages/`), SQL migration hay tự ý mở `application_write_scope` trong [active-task.json](../../../03-planning/agent/active-task.json). Chế độ `stage-gate` chỉ lập biên bản thẩm định; duy nhất **Chủ dự án** mới có quyền ra lệnh chuyển pha.
2. **Bảo vệ Baseline `Master v1.9`:** Không sửa trực tiếp [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) trong các phiên rà soát/lập kế hoạch thông thường. Chỉ thực hiện cập nhật Master khi người dùng gọi tường minh chế độ `master-sync` và đã phê duyệt danh mục trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md).
3. **Không phá khóa tài liệu `Reviewed` / `Ready`:** Chế độ `wave-audit` là **Read-Only đối với `02-specs/`** (chỉ ghi báo cáo kiểm toán vào `03-planning/audits/` hoặc `<ArtifactDir>/scratch/`). Mọi sửa đổi sau kiểm toán lên tài liệu đã `Reviewed`/`Ready` bắt buộc bàn giao sang `crm-ba-spec` (`review-change` — `CR-*`).
4. **Kiểm soát Chi phí Độ phức tạp (`Cost-of-Complexity Guard`):** Luôn đối chiếu thiết kế với quy mô thực tế tại [RAID.md](../../../03-planning/RAID.md) (`~40–45` tài khoản nội bộ, `2` chi nhánh, `100` nhân sự HR); chủ động cảnh báo khi đặc tả bị đẩy độ phức tạp quá đà (`Over-engineering`) cho tính năng `P1/P2`.
5. **Trung thực Kiểm chứng, Ngữ cảnh Protocol v2 & Quản trị Sticky theo Ngữ nghĩa Wave:** Tuân thủ [AGENTS.md](../../../AGENTS.md) Mục 4; mọi trạng thái test ứng dụng giữ nguyên `Not Run`; dùng Subagent đọc song song (`Model: "inherit"`, phạm vi lọc 2 chiều theo cụm module được giao) ghi ra `<ArtifactDir>/scratch/` (tóm tắt `< 1.500` ký tự về Coordinator) để không bao giờ vượt ngưỡng Đèn Đỏ `210.000` tokens. Khi đóng một Wave (`Reviewed` 100%), giữ trên mục `## 0. Sticky Wave Context` của [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) đầy đủ 100% chi tiết Wave đang chạy + toàn bộ ràng buộc xuyên Wave còn hiệu lực + khối tổng kết Wave vừa khóa (không đặt trần số dòng cứng), và chuyển biên bản quá trình từng bước lẻ của Wave đã đóng xuống phần lịch sử bên dưới.

---

## 3. Năm Chế độ Thực thi Cốt lõi (Đọc Đúng Playbook Tương ứng)

Để tiết kiệm context, xác định đúng nhiệm vụ PM và **chỉ đọc playbook của chế độ được gọi** trong `references/`:

| Chế độ | Khi nào kích hoạt | Playbook bắt buộc đọc | Đầu ra chính |
|---|---|---|---|
| **`wave-audit`** | Tổng rà soát toàn bộ 1 hoặc nhiều Wave (vd: Wave 1 + Wave 2) theo chính sách phân tầng rủi ro trước khi chạy `/grill-me` | [references/wave-audit.md](references/wave-audit.md) | `03-planning/audits/wave*-ba-pm-audit-YYYYMMDD.md` + Danh sách câu hỏi chốt ưu tiên |
| **`master-sync`** | Hợp nhất có kiểm soát các mục cấp BRD từ `MASTER-DELTA-QUEUE.md` ngược vào `00-master/` (`v1.9 → v2.0`) | [references/master-sync.md](references/master-sync.md) | Bản lưu `99-archive/master-versions/`, Master mới + đồng bộ `SHA-256` toàn kho |
| **`raid-and-aging`** | Rà soát Rủi ro đối tác ngoài, Giả định quy mô tải (`Sizing`), hoặc lọc các `GAP-*` tồn đọng lâu ngày trên Đường găng | [references/raid-and-aging.md](references/raid-and-aging.md) | Cập nhật [RAID.md](../../../03-planning/RAID.md) & Mục `## 0` của [GAPS.md](../../../03-planning/GAPS.md) |
| **`cutover-and-uat`** | Thiết kế kịch bản *Day-in-the-Life Business UAT* xuyên phòng ban, kế hoạch Pilot, Chạy song song & Quay lui dữ liệu | [references/cutover-and-uat.md](references/cutover-and-uat.md) | Mục vận hành/UAT của Slice hoặc `03-planning/rollout/SLxx-ROLLOUT-UAT.md` |
| **`stage-gate`** | Đánh giá 1 Slice (`SL00`, `SL01`, `SL02`...) đã đủ 4 chốt an toàn để mở khóa sang giai đoạn Coding cuốn chiếu chưa | [references/stage-gate.md](references/stage-gate.md) | Biên bản Go/No-Go tại `03-planning/gates/SLxx-STAGE-GATE-YYYYMMDD.md` |

- Xem các câu lệnh gọi nhanh và kịch bản phối hợp mẫu tại [references/usage-guide.md](references/usage-guide.md).

---

## 4. Cổng Kiểm chứng Cuối Phiên (Đồng bộ Chuẩn Toàn Kho)

Khi kết thúc bất kỳ phiên `crm-pm-governance` nào có tạo mới hoặc chỉnh sửa tệp trong `00-master/`, `01-architecture/`, `02-specs/`, `03-planning/` hoặc `.agents/skills/`:

1. Cập nhật nhật ký bàn giao tại [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) (ghi rõ chế độ PM đã chạy, tệp tạo/sửa, trạng thái telemetry và bước tiếp theo).
2. Chạy trọn bộ lệnh kiểm chứng toàn kho từ `D:\AI Agent\CRM`:
   ```powershell
   python 05-tools/build_module_context.py --build-registry
   python 05-tools/build_delivery_inventory.py
   python 05-tools/verify_delivery_plan.py
   python 05-tools/verify_hrm_integration.py
   python 05-tools/verify_module_spec.py
   ```
3. Giữ nguyên `application_tests: "Not Run"` và không báo hoàn tất nếu còn liên kết hỏng (`bad_links`) hoặc khối mã lệch (`bad_fences`).
