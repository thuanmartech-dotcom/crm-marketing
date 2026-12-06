# WAVE-6 — Kế hoạch Tổng Cầu nối UX/Vật lý, Đồng bộ Master v2.0, Rà khớp M21/M22 & Đóng gói Lát cắt (`Documentation-Only`)

> Kế hoạch điều phối cấp Wave cho chặng về đích của giai đoạn đặc tả (**`Wave 6`: `Bước 20b → Bước 21 → Bước 22`**) theo [WAVE-PLAN.md](../templates/WAVE-PLAN.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md) và [AGENTS.md](../../AGENTS.md). Mọi hoạt động thuộc Wave 6 tuân thủ tuyệt đối kỷ luật **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`) cho tới khi từng lát cắt vượt qua cổng thẩm định `Stage-Gate` do Chủ dự án ký duyệt.

---

## 1. Phạm vi, Baseline & Bất biến Kế thừa

- **Wave:** `Wave 6 — Cầu nối UX & Kỹ thuật Vật lý (Bước 20b), Hợp nhất Master v2.0, Chuẩn hóa Chéo M21/M22 (Bước 21) & Đóng gói Lát cắt Triển khai SL00–SL11 (Bước 22)`
- **Mục tiêu Trọng tâm:** Chuyển hóa trọn bộ **`24/24` đặc tả module** (`Wave 1–2`: `Reviewed`; `Wave 3–5`: `Reviewed (Conditional)`, gắn mốc Git tag `v1.9-wave5-closed`) và **`22` Public Contracts** đã khóa thành bộ hồ sơ thiết kế cầu nối UX + kiến trúc vật lý hoàn chỉnh, hợp nhất có kiểm soát `24` mục `MDQ-01..24` từ [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) lên `Master v2.0`, gỡ sạch toàn bộ các tập miễn trừ lịch sử trong [verify_module_spec.py](../../05-tools/verify_module_spec.py), và đóng gói đầy đủ các lát cắt triển khai phân tầng (`SL00` Shared Kernel, `SL01` đã nâng cấp, `SL02..SL06`, `SL07A/SL07B`, `SL08`, `SL09–11`) sẵn sàng trình thẩm định `stage-gate` của [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md).
- **Baseline Master Hiện hành:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) — Phiên bản `1.9` (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`), giữ bất biến cho tới khi Chủ dự án ra lệnh tường minh kích hoạt Chặng `20b-3` (`master-sync v1.9 -> v2.0`).
- **Trạng thái Kế hoạch:** `Active — Step 20b-1 Completed (2026-12-05 per DEC-20261205-STEP20B1-GRILL-ME) & Step 20b-2 Completed (2026-12-06 — Archived CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT, [PENDING-BACKSYNC] = 0); Ready for Step 20b-3 (master-sync v2.0 awaiting explicit Owner command)`
- **Tài liệu Nền tảng Kế thừa:**
  - [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [ROADMAP.md](../ROADMAP.md), [GAPS.md](../GAPS.md), [RAID.md](../RAID.md), [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md)
  - [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..28`, đặc biệt `INV-26..28`), [INDEX.md](../../01-architecture/INDEX.md), [GLOSSARY.md](../../01-architecture/GLOSSARY.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md)
  - Các quyết định `/grill-me` xuyên Wave: [wave1-2-grill-me-decisions-20261118.md](../audits/wave1-2-grill-me-decisions-20261118.md) (`GM-01..10`), [wave3-grill-me-decisions-20261122.md](../audits/wave3-grill-me-decisions-20261122.md) (`GM3-01..10`), [wave4-grill-me-decisions-20261123.md](../audits/wave4-grill-me-decisions-20261123.md) (`GM4-01..08`), [wave5-grill-me-decisions-20261205.md](../audits/wave5-grill-me-decisions-20261205.md) (`GM5-01..09`) & [wave6-step20b1-grill-me-decisions-20261205.md](../audits/wave6-step20b1-grill-me-decisions-20261205.md) (`GM6-01..07`)
  - Bộ `ADR-001` .. `ADR-010` tại `01-architecture/decisions/` (gồm [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md)) và [Phiếu hỏi Luồng C v5](../gates/wave3-finance-legal-questionnaire-20261118.md) (thu thập phản hồi song song với tiến độ Wave 6).

### 1.1. Phạm vi Trong Wave vs Ngoài Wave (`Scope Guardrails`)

| Nhóm | Trong Phạm vi Wave 6 (`IN_SCOPE`) | Ngoài Phạm vi Wave 6 (`OUT_OF_SCOPE`) |
|---|---|---|
| **Cầu nối UX & Kỹ thuật Vật lý (`Bước 20b-1`)** | Soạn mới `01-architecture/UX-IA-DESIGN-SYSTEM.md` (App Shell, điều hướng theo vai trò, `5–6` mẫu Layout chuẩn + Wireframe cho `5–6` màn hình tác chiến lõi: `Inbox`, `Today/Pipeline`, `My Work`, `Customer 360`, `Báo giá`, `Client Portal`) và `01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md` (chốt cứng tech stack `GAP-02/18` trên `Single-Cluster PostgreSQL-First`, `6-GUC SET LOCAL RLS`, hàng đợi `SKIP LOCKED`, chỉ mục `pg_trgm + pgvector` cho `SL07B`, cấu trúc Monorepo khóa import graph, mẫu SQL migration `Nhóm A/B/C` & khung `Testcontainers`). | **Cấm sinh mã nguồn ứng dụng thực tế** (`src/`, `apps/`, `packages/`, `package.json`, tệp `.sql` migration chạy thật, `Dockerfile`) khi chưa qua cổng `Stage-Gate` và chưa có lệnh mở `application_write_scope` của Chủ dự án. |
| **CR Cầu nối Bước `20b-2` & Bù Chuẩn Wave 1/1.5** | Thực thi **`01` OpenSpec CR Bước `20b` duy nhất** để: (a) áp dụng `Simple Mode / Quick Task` lên [M16-WORK-PROJECTS-TASK-CORE.md](../../02-specs/modules/M16-WORK-PROJECTS-TASK-CORE.md), [M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md) (`C16`) & [SL01-INTERNAL-WORK.md](../../02-specs/slices/SL01-INTERNAL-WORK.md) theo `GM-06`; (b) đóng sạch các mục `Pending Step 20b Back-Sync` trên `C16 §3.2` và câu chữ `M16` `SELECT ... FOR UPDATE` (`GAP-M16-07`); (c) bù User Flow 2 tầng (`UF-Mxx-*`) & `5` chuẩn BA v2 cho `6` module Wave 1/1.5 (`M14, M16, M19, M20, M23, M24`) để gỡ khỏi `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES`. | **Cấm sửa lén ngoài `CR-*`** lên bất kỳ tệp nào đã đạt `Reviewed` hoặc `Reviewed (Conditional)` của Wave 1–5. |
| **Đồng bộ Ngược `Master v2.0` (`Bước 20b-3`)** | Khi có lệnh tường minh của Chủ dự án, kích hoạt [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md) chế độ `master-sync`: lưu bản chụp `v1.9` vào `99-archive/master-versions/`, hợp nhất `MDQ-01..24` (lọc đúng Tầng 1 BRD) lên `Master v2.0`, chạy `sync_master_baseline.py --apply` đồng bộ `SHA-256` trên toàn bộ tài liệu đang hoạt động (bảo toàn lịch sử CR/Audit/Research cũ) và tái sinh `trace/` + `CONTRACTS-REGISTRY.md`. | **Cấm tự ý sửa** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) khi chưa có lệnh xác nhận danh mục `master-sync` của Chủ dự án; cấm đẩy chi tiết JSON/cột cấp thấp Tầng 2 vào tài liệu Master. |
| **Chuẩn hóa `M21/M22` (`Bước 21`) & Đóng gói Slice (`Bước 22`)** | Nâng cấp & rà khớp contract chéo (`C14/C16/C19/C20/C23/C24`, `C10`, `C17`, `C18`) cho [M21-PARTNER-BUSINESS-RESULTS.md](../../02-specs/modules/M21-PARTNER-BUSINESS-RESULTS.md) & [M22-HUMAN-RESOURCES.md](../../02-specs/modules/M22-HUMAN-RESOURCES.md) (tách `C21`/`C22` nếu Chủ dự án chốt tại cổng Pha 2 Bước 21, gỡ sạch khỏi `LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES`); sau đó tách mới các lát cắt `SL00` (`Shared Kernel`), `SL02`, `SL03`, `SL04`, `SL05`, `SL06`, `SL07A`, `SL07B` và nâng chuẩn [SL08-PARTNER-RESULTS.md](../../02-specs/slices/SL08-PARTNER-RESULTS.md) + [SL09-11-HRM.md](../../02-specs/slices/SL09-11-HRM.md) để đạt `--strict-all` toàn kho, kèm kịch bản `cutover-and-uat` và thẩm định `stage-gate`. | **Cấm bịa tham số chính sách kinh doanh** đang chờ phản hồi tại [Phiếu hỏi Luồng C v5](../gates/wave3-finance-legal-questionnaire-20261118.md); toàn bộ tham số chưa trả lời tiếp tục giữ `Fail-Closed` trên `M23.Policy_Versions = DRAFT`. |

---

## 2. Thứ tự Thực thi & Đồ thị Phụ thuộc (`DAG`)

Thực hiện tuần tự theo **5 chặng sạch có cổng kiểm chứng độc lập** để không gây nhiễu ngữ cảnh hay vỡ checksum `SHA-256` giữa chừng:

```mermaid
flowchart LR
  S20B1["Chặng 20b-1: UX-IA-DESIGN-SYSTEM + ADR-010 (Đóng GAP-02/18)"] --> S20B2["Chặng 20b-2: 01 CR Bước 20b (SL01/M16/C16 Simple Mode + Back-Sync + Bù UF/BA-v2 Wave 1/1.5)"]
  S20B2 --> S20B3["Chặng 20b-3: crm-pm-governance master-sync (Master v1.9 -> v2.0 từ MDQ-01..24)"]
  S20B3 --> S21["Chặng 21: Rà khớp & nâng chuẩn M21 + M22 (Gỡ sạch miễn trừ module)"]
  S21 --> S22["Chặng 22: Đóng gói SL00, SL02..SL07A/SL07B, nâng chuẩn SL08/SL09-11 & bật --strict-all"]
  S22 --> GATE["Cổng Stage-Gate cuốn chiếu (SL00 -> SL01 -> ...) trình Chủ dự án"]
```

| Thứ tự | Chặng / Bước | Kỹ năng Điều phối | Phụ thuộc Đầu vào (`Upstream`) | Đầu ra Trọng tâm | Điều kiện Chuyển Chặng (`Transition Gate`) |
|---:|---|---|---|---|---|
| 1 | `Bước 20b-1` *(Cầu nối UX & Kỹ thuật — **Đã hoàn tất `2026-12-05`**)* | `crm-ba-spec` + Kiến trúc | `24/24` module & `22` contracts đã khóa (`v1.9-wave5-closed`), `ADR-001..009`, `RAID.md` (`ASM-SZ-01..10`) | [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) + [ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) + đóng `GAP-02/18` trong [GAPS.md](../GAPS.md) | **Đã chốt `DEC-20261205-STEP20B1-GRILL-ME` (`GM6-01..07 = Phương án A`)**; giữ nguyên `SHA-256` `Master v1.9`; mở khóa `Bước 20b-2` |
| 2 | `Bước 20b-2` *(CR Cầu nối Wave 1/1.5 & `M16/SL01` — **Đã hoàn tất `2026-12-06`**)* | `crm-ba-spec` (`review-change`) | `UX-IA-DESIGN-SYSTEM.md`, `ADR-010`, `GM-06`, `GM3-06`, `GM4-05`, `GM5-07` | Đã archive [CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT.md): nâng cấp `M16/C16/SL01 Simple Mode`, `REASSIGN_REVIEWER`, cổng `AM/PM` `DEFECT vs CHANGE`, `GAP-M16-07`, `8` bảng `SL01`, đóng sạch `C16 §3.2/§3.3/C06-P04`, bù `UF-Mxx-*` + `5` chuẩn BA v2 & gỡ `6` module Wave 1/1.5 khỏi miễn trừ checker | **Đạt Re-Audit Vòng 2 `GO: 0 CRITICAL \| 0 HIGH \| 0 MEDIUM \| 0 LOW`**; `[PENDING-BACKSYNC] = 0`; bảo toàn `W-T01..40` + `SL01-T12/13` (`Not Run`); giữ nguyên `SHA-256` `Master v1.9`; mở khóa `Bước 20b-3` |
| 3 | `Bước 20b-3` *(Hợp nhất `Master v2.0`)* | `crm-pm-governance` (`master-sync`) | Hoàn tất `Bước 20b-2`, rà soát `MDQ-01..24` tại [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) & lệnh phê duyệt tường minh của Chủ dự án | Lưu snapshot `99-archive/master-versions/CRM_MASTER_v1.9_BEFORE_V2_SYNC_*.md`, ban hành `Master v2.0`, chạy `sync_master_baseline.py --apply`, tái sinh `trace/` & `CONTRACTS-REGISTRY.md`, chuyển `MDQ-01..24 -> Merged_In_Master_v2.0` | `master_hash_matches_baseline: true`, `inventory_checks_pass: true`, `all_passed: true` trên `Master v2.0` |
| 4 | `Bước 21` *(Chuẩn hóa `M21` & `M22`)* | `crm-ba-spec` (`module` / `review-change`) | `Master v2.0`, `C14, C16, C19, C20, C23, C24, C10, C17, C18`, `ADR-002..010` | Nâng cấp [M21-PARTNER-BUSINESS-RESULTS.md](../../02-specs/modules/M21-PARTNER-BUSINESS-RESULTS.md) & [M22-HUMAN-RESOURCES.md](../../02-specs/modules/M22-HUMAN-RESOURCES.md) (kèm contracts `C21`/`C22` nếu chốt), gỡ sạch `LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES = set()` | `24/24` module đạt chuẩn đồng nhất `100%` không còn bất kỳ module miễn trừ nào; `verify_hrm_integration.py` đạt chuẩn |
| 5 | `Bước 22` *(Đóng gói Slice `SL00–SL11` & `Stage-Gate`)* | `crm-ba-spec` (`slice`) + `crm-pm-governance` (`cutover-and-uat`, `stage-gate`) | `UX-IA-DESIGN-SYSTEM.md`, `ADR-010`, `24/24` module chuẩn hóa & ma trận bảng `PG-First` tại [RAID.md](../RAID.md) | Soạn mới `SL00` (`Shared Kernel`), `SL02`, `SL03`, `SL04`, `SL05`, `SL06`, `SL07A`, `SL07B`; nâng chuẩn [SL08-PARTNER-RESULTS.md](../../02-specs/slices/SL08-PARTNER-RESULTS.md) & [SL09-11-HRM.md](../../02-specs/slices/SL09-11-HRM.md) (`LEGACY_EXEMPT_SLICES = set()`); xuất biên bản `Stage-Gate` mở khóa cuốn chiếu từ `SL00` | `verify_module_spec.py --strict-all --require-user-flow --require-ba-v2` đạt `all_passed: true`; sẵn sàng trình ký `Stage-Gate` |

---

## 3. Hợp đồng Dùng chung, Ma trận Gỡ Miễn trừ & Quy tắc Xử lý Phụ thuộc Chéo

### 3.1. Ma trận Gỡ Sạch Miễn trừ trong `05-tools/verify_module_spec.py` qua từng Chặng

| Tập miễn trừ hiện hành trong `verify_module_spec.py` | Các tệp đang nằm trong tập miễn trừ (Đầu Wave 6) | Chặng thực thi gỡ miễn trừ | Trạng thái đích cuối Wave 6 |
|---|---|---|---|
| `PRE_USER_FLOW_MODULES` (`8` tệp) | `M14, M16, M19, M20, M23, M24` *(Wave 1/1.5)* + `M21, M22` *(Baseline 1.8/1.9)* | Gỡ `6` tệp Wave 1/1.5 tại **`Bước 20b-2`**; gỡ `M21, M22` tại **`Bước 21`** | Tập rỗng (`set()`) |
| `PRE_BA_V2_MODULES` (`8` tệp) | `M14, M16, M19, M20, M23, M24` *(Wave 1/1.5)* + `M21, M22` *(Baseline 1.8/1.9)* | Gỡ `6` tệp Wave 1/1.5 tại **`Bước 20b-2`**; gỡ `M21, M22` tại **`Bước 21`** | Tập rỗng (`set()`) |
| `LEGACY_EXEMPT_MODULES` (`2` tệp) | `M21-PARTNER-BUSINESS-RESULTS.md`, `M22-HUMAN-RESOURCES.md` | Gỡ trọn vẹn tại **`Bước 21`** | Tập rỗng (`set()`) |
| `LEGACY_EXEMPT_SLICES` (`2` tệp) | `SL08-PARTNER-RESULTS.md`, `SL09-11-HRM.md` | Gỡ trọn vẹn tại **`Bước 22`** | Tập rỗng (`set()`) |

### 3.2. Ma trận Phân tầng Bảng Kích hoạt theo Lát cắt (`PG-First Runtime-Phased` — Khóa theo `GM-07`, `GM3-07`, `GM4-06`, `GM5-08/09`)

1. **`SL00` (`Shared Kernel` — Nền tảng Dùng chung):** Đóng gói `6-GUC SET LOCAL + FORCE RLS` (`M14/C14`), Dual Outbox + `3` làn Queue `SKIP LOCKED` + Bảng Reaper `8` nhánh (`M19/C19`, `M23-F12`, `M24-F07`, `INV-26`), `Audit_Logs` (`Nhóm C`), `privacy_erasure_system_role` (`INV-27`), `hmac_key_version = 'v1'` và SQL runbook DR (`ADR-007`); tách riêng các cơ chế vận hành hạng nặng (xoay khóa HMAC đa phiên bản, tự động hóa 6-WAL DR, Cold Archive) sang pha **Hardening**.
2. **`SL01` (`Pilot Work Nội bộ`):** Nâng cấp [SL01-INTERNAL-WORK.md](../../02-specs/slices/SL01-INTERNAL-WORK.md) kèm `Simple Mode / Quick Task` (`Bước 20b-2`), giữ nguyên phân loại `40/40` ca `W-T01..40` ở trạng thái `Not Run`.
3. **`SL02` & `SL03` (`Omnichannel Intake, Inbox, Lead/Deal & Lịch hẹn`):** Kích hoạt luồng đầu phễu trên `~71` bảng active lũy kế `SL00–SL03` (gồm `6` bảng lõi `M18`), chạy Mock Adapter kênh ngoài cho tới khi xong PoC `Zalo OA / Meta` (`GAP-08`, `GAP-M19-03/04`).
4. **`SL04` & `SL05` (`Thương mại, Hợp đồng, Tiền, Hoa hồng, Ngân sách, Chiến dịch & CSKH`):** Kích hoạt lũy kế `~136–137` bảng active trên `1` cụm PostgreSQL (`4` sổ kỳ độc lập `FOR KEY SHARE`, `Single SSoT` quỹ Media `5-tuple`, `Fast-Path` báo giá `0%` & `Aspect Auto-Match`, `1-tap WallClock S3`).
5. **`SL06`, `SL07A` & `SL07B` (`Automation, Tăng trưởng, AI Co-Pilot & BI Nâng cao`):**
   - `SL06`: mở `+6` bảng `M04` (`Fast-Path` Task-only `C16`, cắt `C03-P03`; giữ `M05 = 0`, `M06 = 0`).
   - `SL07A` *(Pilot Mỏng `+19` bảng Wave 5)*: `M04 (+2 Segments)`, `M05 (+7 Referral AGENCY-Only)`, `M06 (+8 Rule Scoring PG + Pilot STT/Draft)`, `M18 (+2 Attribution_Credits & Report_Schedules)`, khảo sát `M12` & `Major_Incidents M11`.
   - `SL07B` *(Nâng cao `+3` bảng Wave 5)*: `M06.AI_Knowledge_Chunks` (`pgvector`), `M18.Platform_Export_Intents` & `M18.Adhoc_Report_Queries` (sau khi ổn định `SL07A` & hoàn tất PoC/TIA `GAP-M20-07`, `GAP-M18-03`).
6. **`SL08` (`Partner Results M21`) & `SL09–11` (`HRM M22`):** Đồng bộ hợp đồng nền tảng và nâng chuẩn cấu trúc Slice đầy đủ tại Bước `22`.

### 3.3. Quy tắc Xử lý Phụ thuộc Chéo & Khóa Tài liệu Đã Duyệt
1. **Bảo vệ tuyệt đối khóa `Reviewed` / `Reviewed (Conditional)`:** Mọi điều chỉnh phát sinh ở Bước `20b–22` chạm tới bất kỳ module/contract nào thuộc Wave 1–5 bắt buộc đi qua `Change Proposal (CR-*)` tại `02-specs/changes/` và lưu trữ gọn vào `02-specs/changes/archive/` với `[PENDING-BACKSYNC] = 0`.
2. **Quản trị bước `Analyzed` & Subagent 2 tầng:** Khi chạy các nhiệm vụ thuộc `crm-ba-spec`, tuân thủ bước `Analyzed` (`Swarm Neon Collectors` ghim `gemini-4-neon-high`, `EXTRACT-ONLY 1:1`, cấm đọc `99-archive/`) và khóa cứng `Model: "inherit"` cho `Author Workers` / `Fresh-Context Re-Auditors`.
3. **Song hành `Luồng C v5` không chặn tiến độ đóng gói Slice:** Các tham số định lượng chưa có phản hồi từ [Phiếu hỏi Luồng C v5](../gates/wave3-finance-legal-questionnaire-20261118.md) chỉ chặn kích hoạt chính sách tương ứng tại `Stage-Gate SL04–SL07B`, không chặn việc hoàn thiện tài liệu Wave 6 hay mở `Stage-Gate SL00 / SL01`.

---

## 4. Điều kiện Đóng Wave 6 (`Definition of Done`)

- [x] Hoàn thành và được Chủ dự án duyệt [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) (+ `6` core wireframes `[Z1..Zn]`) và [ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) (chính thức đóng `GAP-02` & `GAP-18` ngày `05/12/2026` theo `DEC-20261205-STEP20B1-GRILL-ME`).
- [x] Thực thi và archive gọn `01` CR Bước `20b` duy nhất ([CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT.md) ngày `06/12/2026`: `SL01/M16/C16 Simple Mode` + đóng sạch `C16 §3.2/§3.3/C06-P04 Pending Step 20b Back-Sync` + bù `UF-Mxx-*` & `5` chuẩn BA v2 và gỡ `6` module Wave 1/1.5 khỏi `PRE_USER_FLOW_MODULES` / `PRE_BA_V2_MODULES`; `[PENDING-BACKSYNC] = 0`, Re-Audit Vòng 2 `GO: 0C/0H/0M/0L`).
- [ ] Hoàn tất `master-sync` nâng Baseline lên **`Master v2.0`** (hợp nhất `MDQ-01..24`, lưu snapshot `v1.9` vào `99-archive/master-versions/`, đồng bộ `SHA-256` toàn bộ tài liệu đang hoạt động và tái sinh `trace/` + `CONTRACTS-REGISTRY.md`).
- [ ] Hoàn tất nâng chuẩn & rà khớp contract chéo cho `M21` và `M22`, đưa cả `3` tập miễn trừ module (`LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES`) về rỗng (`0` miễn trừ).
- [ ] Hoàn tất bộ đặc tả đầy đủ cho toàn bộ các Slice (`SL00`, `SL01`, `SL02`, `SL03`, `SL04`, `SL05`, `SL06`, `SL07A`, `SL07B`, `SL08`, `SL09–11`), đưa `LEGACY_EXEMPT_SLICES` về rỗng và lập biên bản thẩm định `Stage-Gate` đầu tiên (`SL00` / `SL01`).
- [ ] Cập nhật đồng bộ [02-specs/README.md](../../02-specs/README.md), [03-planning/README.md](../README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md) và vượt `100%` trọn bộ lệnh kiểm chứng toàn kho `05-tools/` ở chế độ `--strict-all --require-user-flow --require-ba-v2` + toàn bộ unit tests (giữ nguyên `application_tests: "Not Run"` cho tới khi Chủ dự án ký lệnh mở khóa `Stage-Gate`).
