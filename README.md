# Dự án Đặc tả Hệ thống CRM — Agency Marketing & Quản trị Nội bộ

Trạng thái hiện tại: **Triển khai Cuốn chiếu (`Rolling-Wave Coding — SL00 Core Kernel Only` theo [DEC-20261216-STAGE-GATE-SL00](03-planning/gates/SL00-STAGE-GATE-20261216.md)); `SL01` giữ `HOLD_IN_DOCS_ONLY` (`DEC-20261216-STAGE-GATE-SL01-HOLD`); `SL02–SL11` khóa `Documentation-Only`**. Toàn bộ bộ đặc tả (`24/24` Module = `347` bảng, `24/24` Public Contracts & `11/11` Lát cắt trên `Master v2.0`, `0` miễn trừ) đã được Chủ dự án ký duyệt.  
Chặng 1 `SL00` (`Sub-Gate PR #1`: `60` bảng DDL `0001..0006`, SQL Policy Linter, `C14/19/20/23/24`, `6-GUC Runner`) đã ký tag `v2.0-sl00-pr1-ddl-contracts-ready` (`5d26ea2`); Chặng 2 `SL00 Runtime Core` trong `crm-monorepo/` (`158` tệp thuộc whitelist `application_write_scope`, bảo toàn `0` bytes trên `Master v2.0` & `02-specs/`) đã hoàn tất và sẵn sàng chạy CI Linux/Docker (`.github/workflows/sl00-ci.yml`), nghiệm thu thủ công `SL00-UAT01..03` và ký `Exit Gate Done SL00`. Mọi ca kiểm thử trong tài liệu đặc tả `02-specs/` giữ nguyên trạng thái `Not Run` (`INV-16`).

---

## 1. Tài liệu chuẩn & Điểm khởi đầu

- **Nguồn chuẩn nghiệp vụ hiện hành (`Baseline v2.0`):** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`4.994` dòng — bảo toàn `100%` số dòng `L0001–L4861` + `Phụ lục J` hợp nhất `MDQ-01..24`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` theo [CR-20261206-MASTER-V2-SYNC.md](02-specs/changes/archive/CR-20261206-MASTER-V2-SYNC.md)).
- **Quy chuẩn vận hành cho AI Agent (bắt buộc đọc):** [AGENTS.md](AGENTS.md).
- **Trạng thái phiên & Kế hoạch Tổng Wave 6 đang mở:** [active-task.json](03-planning/agent/active-task.json), [PROGRESS.md](03-planning/agent/PROGRESS.md) và [WAVE-6-PLAN.md](03-planning/waves/WAVE-6-PLAN.md).
- **Danh mục `224` chức năng (`M01–M24`) & Sổ Hợp đồng Liên Module:** [FUNCTION-CATALOG.md](02-specs/FUNCTION-CATALOG.md) và [CONTRACTS-REGISTRY.md](02-specs/CONTRACTS-REGISTRY.md).
- **Tổng quan kế hoạch phân rã, GAP & Quản trị rủi ro:** [DECOMPOSITION-PLAN.md](03-planning/DECOMPOSITION-PLAN.md), [GAPS.md](03-planning/GAPS.md), [RAID.md](03-planning/RAID.md) và [MASTER-DELTA-QUEUE.md](03-planning/MASTER-DELTA-QUEUE.md).

---

## 2. Cấu trúc thư mục dự án

| Thư mục | Vai trò | Nội dung chính |
|---|---|---|
| [`00-master/`](00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) | Tài liệu chuẩn gốc | Master BRD & SRS `v2.0` (`24` module `M01–M24`, `224` chức năng — nguồn truy vết gốc cho toàn bộ yêu cầu nghiệp vụ). |
| [`01-architecture/`](01-architecture/INDEX.md) | Kiến trúc, UX-IA, Từ điển & Bất biến | Ranh giới module & 3 đồ thị phụ thuộc ([INDEX.md](01-architecture/INDEX.md)), cầu nối giao diện ([UX-IA-DESIGN-SYSTEM.md](01-architecture/UX-IA-DESIGN-SYSTEM.md)), bất biến `INV-01..28` ([INVARIANTS.md](01-architecture/INVARIANTS.md)), từ điển chuẩn ([GLOSSARY.md](01-architecture/GLOSSARY.md)) và `ADR-001..010` (`decisions/`). |
| [`02-specs/`](02-specs/README.md) | Đặc tả Module, Contract & Slice | Bảng điều phối ([02-specs/README.md](02-specs/README.md)), `24/24` đặc tả `modules/` (`M01–M24`), `24/24` hợp đồng `contracts/` (`C01–C24`), `11/11` lát cắt `slices/` (`SL00..SL11`, `0` miễn trừ), lịch sử `changes/archive/` và `templates/`. |
| [`03-planning/`](03-planning/README.md) | Kế hoạch Wave, GAP, RAID & Bằng chứng | Kế hoạch phân rã ([DECOMPOSITION-PLAN.md](03-planning/DECOMPOSITION-PLAN.md)), kế hoạch từng Wave (`waves/`), biên bản kiểm toán & `/grill-me` (`audits/`), phiếu hỏi `Luồng C v5` & Wave 6 Partner/HRM (`gates/`), `GAPS.md`, `RAID.md`, `MASTER-DELTA-QUEUE.md`, `trace/` và `evidence/`. |
| [`04-research/`](04-research/prompts/prompt-phan-ra-goc.md) | Nghiên cứu, Prompt & Nguồn gốc | Bộ prompt phân rã (`prompts/`), báo cáo nghiên cứu/audit (`reports/`), tài liệu nguồn `.docx` và bản trích xuất văn bản (`sources/`). |
| [`05-tools/`](05-tools/verify_module_spec.py) | Công cụ kiểm chứng & Unit Tests | Bộ script Python tái sinh `trace/` + `CONTRACTS-REGISTRY.md`, đồng bộ `SHA-256` Master, kiểm chứng liên kết/cấu trúc/đối xứng hợp đồng, kiểm toán whitelist `application_write_scope` và bộ unit tests hồi quy (mặc định read-only; truyền `--write-evidence` để cập nhật JSON bằng chứng). |
| [`crm-monorepo/`](crm-monorepo/package.json) | Mã nguồn `SL00 Core Kernel` | Monorepo TypeScript (`Node 22 + pnpm`) khóa chặt phạm vi `SL00` (`60` bảng DDL `0001..0006`, `packages/{contracts,db-migrations,policy,shared-kernel,ui}`, `apps/{api,worker,web}` Shell `/ops/*`), kèm CI Linux/Docker tại [`.github/workflows/sl00-ci.yml`](.github/workflows/sl00-ci.yml). |
| [`.agents/skills/`](.agents/skills/crm-ba-spec/SKILL.md) | Workspace Skills chuyên biệt | Bộ đôi skill khép kín: [crm-ba-spec](.agents/skills/crm-ba-spec/SKILL.md) (chiều sâu Module/Contract/Slice/CR) và [crm-pm-governance](.agents/skills/crm-pm-governance/SKILL.md) (chiều rộng Wave Audit, Master Sync, RAID & Stage-Gate). |
| [`99-archive/`](99-archive/README.md) | Kho lưu trữ lịch sử | Các phiên bản Master cũ (`v1.2–v1.9`), bản nháp trung gian và script vá lịch sử *(chỉ đối chiếu lịch sử, cấm nạp vào luồng thiết kế hiện hành)*. |

---

## 3. Lộ trình đọc đề nghị (Context Protocol v2)

1. Đọc [AGENTS.md](AGENTS.md), [active-task.json](03-planning/agent/active-task.json) và Mục `## 0. Sticky Wave Context` của [PROGRESS.md](03-planning/agent/PROGRESS.md).
2. Đọc [INVARIANTS.md](01-architecture/INVARIANTS.md), [INDEX.md](01-architecture/INDEX.md), [GLOSSARY.md](01-architecture/GLOSSARY.md), [CONTRACTS-REGISTRY.md](02-specs/CONTRACTS-REGISTRY.md), Mục `## 0` (Đường găng) của [GAPS.md](03-planning/GAPS.md) và [WAVE-6-PLAN.md](03-planning/waves/WAVE-6-PLAN.md).
3. Sinh gói ngữ cảnh lọc động 2 chiều ra ngoài kho (`python 05-tools/build_module_context.py --module <Mxx> --out "<ArtifactDir>/scratch/context-<Mxx>.md" --check-tokens`) trước khi mở đọc dải dòng Master hoặc các Contract/ADR liên quan trực tiếp.

---

## 4. Lệnh kiểm chứng tính nhất quán toàn kho

Từ thư mục gốc `D:\AI Agent\CRM`, chạy trọn bộ cổng kiểm chứng chuẩn:

```powershell
python 05-tools/build_module_context.py --build-registry
python 05-tools/build_delivery_inventory.py
python 05-tools/verify_delivery_plan.py
python 05-tools/verify_hrm_integration.py
python 05-tools/verify_module_spec.py
python -m unittest discover -s 05-tools -p "test_*.py"
```

> Lưu ý: Các lệnh `05-tools/` trên mặc định chạy **read-only** (chỉ ghi đè `03-planning/evidence/*.json` khi truyền `--write-evidence`) và chỉ kiểm chứng cấu trúc tài liệu, checksum `SHA-256`, liên kết Markdown, truy vết ID và whitelist `application_write_scope` — **không** thay thế bộ kiểm thử ứng dụng `crm-monorepo/` trên PostgreSQL 16 thật hay tự động mở khóa `SL01–SL11` khỏi giai đoạn `Documentation-Only`.
