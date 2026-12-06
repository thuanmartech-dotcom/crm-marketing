# Change Proposal: `CR-20261206-MASTER-V2-SYNC`

> **Quy trình PM Governance (`master-sync` — Wave 6 Chặng `20b-3`):** Thực thi hợp nhất có kiểm soát toàn bộ `24` mục cấp BRD (`MDQ-01..24`) từ [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) ngược lên tài liệu chuẩn gốc [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`Phiên bản 1.9` $\rightarrow$ `Phiên bản 2.0`), chụp snapshot bảo toàn byte-level vào `99-archive/master-versions/CRM_MASTER_v1.9_BEFORE_V2_SYNC_2026-12-06.md`, đồng bộ `SHA-256` qua `05-tools/sync_master_baseline.py --apply` và tái sinh trọn bộ `03-planning/trace/` + [CONTRACTS-REGISTRY.md](../../CONTRACTS-REGISTRY.md). Trạng thái: **`Applied & Archived`** (`[PENDING-BACKSYNC] = 0`, `application_tests: Not Run`).

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261206-MASTER-V2-SYNC`
- **Trạng thái:** `Applied & Archived` *(`[PENDING-BACKSYNC] = 0`)*
- **Loại thay đổi baseline:** `MASTER-SYNC (v1.9 -> v2.0)` + `BASELINE-CHALLENGE MERGE (MDQ-08 Simple Mode / GM-06)`
- **Baseline Master trước khi áp dụng:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) — Phiên bản `1.9` (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`; đã lưu trữ nguyên bản tại `99-archive/master-versions/CRM_MASTER_v1.9_BEFORE_V2_SYNC_2026-12-06.md`)
- **Baseline Master sau khi áp dụng:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) — Phiên bản `2.0` (`4.994` dòng, bảo toàn `100%` số dòng `L0001–L4861`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`)
- **Implementation_Complexity:** `M` *(Hợp nhất tài liệu chuẩn Tầng 1 BRD + đồng bộ mã băm tự động trên `49` tệp Markdown đang hoạt động & `active-task.json` + tái sinh `trace/` và `CONTRACTS-REGISTRY.md`; không sinh mã nguồn ứng dụng — `Documentation-Only`)*
- **Master_Merge_Flag:** `MERGED_TO_MASTER_V2.0` *(Đóng trọn bộ `24/24` mục `MDQ-01..24` trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) sang trạng thái `Merged_In_Master_v2.0`)*
- **Phân loại nguồn:** `[MASTER-BASELINE-UPGRADE]` *(Giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref` lịch sử bên trong các tệp đặc tả `02-specs/modules/*.md` và `02-specs/contracts/*.md` theo quy tắc truy vết dòng thời gian tại [AGENTS.md](../../../AGENTS.md) Mục 3.3 và [master-sync.md](../../../.agents/skills/crm-pm-governance/references/master-sync.md) Bước 5.2)*
- **Dấu vết phê duyệt:**
  - `Approved_By`: `Chủ dự án`
  - `Approved_Scope`: `Wave 6 Step 20b-3: Snapshot Master v1.9 -> Merge Tier-1 BRD Items MDQ-01..24 into Master v2.0 (Zero-Line-Shift L0001..L4861 + Appendix J) -> sync_master_baseline.py --apply -> Rebuild trace/ & CONTRACTS-REGISTRY.md`
  - `Decision_Ref`: `OWNER-EXEC-STEP20B3-20261206; GM3-10 (DEC-20261122-WAVE3-GRILL-ME); GM4-08 (DEC-20261123-WAVE4-GRILL-ME); GM5-09 (DEC-20261205-WAVE5-GRILL-ME); DEC-20261205-STEP20B1-GRILL-ME`
  - `Approved_At`: `2026-12-06`
- **Tài liệu bị ảnh hưởng:**
  - **Master & Archive Snapshot:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`) và bản lưu `99-archive/master-versions/CRM_MASTER_v1.9_BEFORE_V2_SYNC_2026-12-06.md` (`v1.9`).
  - **Đồng bộ `SHA-256` & nhãn phiên bản `Baseline` tự động (`sync_master_baseline.py --apply`):** `22` tệp `02-specs/modules/*.md` (`M01–M20`, `M23–M24`), `16` tệp `02-specs/contracts/*.md`, [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md), [MODULE-SPEC.md](../../templates/MODULE-SPEC.md), [WAVE-PLAN.md](../../../03-planning/templates/WAVE-PLAN.md), [WAVE-6-PLAN.md](../../../03-planning/waves/WAVE-6-PLAN.md), [README.md](../../../README.md), [02-specs/FUNCTION-CATALOG.md](../../FUNCTION-CATALOG.md), [DECOMPOSITION-PLAN.md](../../../03-planning/DECOMPOSITION-PLAN.md), [03-planning/README.md](../../../03-planning/README.md), [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md), dòng `Baseline` hiện hành tại Mục `## 0` của [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) (bảo toàn hash lịch sử `v1.9` trên các đoạn tổng kết chặng cũ), [change-proposal-template.md](../../../.agents/skills/crm-ba-spec/references/change-proposal-template.md) và [active-task.json](../../../03-planning/agent/active-task.json) (cùng gia cố [sync_master_baseline.py](../../../05-tools/sync_master_baseline.py) + [test_context_integrity.py](../../../05-tools/test_context_integrity.py) và cập nhật nhãn phiên bản điều hướng tại [INDEX.md](../../../01-architecture/INDEX.md), [GLOSSARY.md](../../../01-architecture/GLOSSARY.md), [02-specs/README.md](../../README.md), [GAPS.md](../../../03-planning/GAPS.md)).
  - **Tái sinh tự động:** Trọn bộ `03-planning/trace/*.json` + `coverage.csv`, `03-planning/evidence/*.json` và [CONTRACTS-REGISTRY.md](../../CONTRACTS-REGISTRY.md).

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

- **Vấn đề giải quyết:** Trong suốt Wave 1–5 và Chặng `20b-1..20b-2`, dự án giữ bất biến byte-level tệp `Master v1.9` để bảo toàn `SHA-256` và số dòng truy vết, đồng thời tích lũy `24` bổ sung/điều chỉnh cấp BRD đã được Chủ dự án duyệt tại [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md) (`MDQ-01..24`). Tại mốc Chặng `20b-3` (trước Bước `21` rà khớp `M21/M22` và Bước `22` đóng gói `SL00–SL11`), cần hợp nhất chính thức lên `Master v2.0` để `trace/modules.json` và `trace/requirements.json` bao phủ đủ `24/24` module (`M01–M24`) và `224` chức năng.
- **Chiến lược thực thi (`Zero-Line-Shift` trên `L0001–L4861`):**
  1. **Cập nhật tại chỗ `1-đổi-1` trên `9` dòng đơn lẻ (`8, 9, 18, 33, 37, 49, 1654, 3584, 4216`):** Nâng thông tin phiên bản/lịch sử lên `2.0`, phản ánh trực tiếp `[BASELINE-CHALLENGE]` `Simple Mode / Quick Task` của `M16` tại dòng `1654` (`MDQ-08`), chốt `CRM Native Unified Inbox` làm SSoT mặc định cho `5` kênh gốc tại dòng `3584` (`MDQ-10`), và làm rõ `3` nhánh `O08` (`O08a` đã đóng `2` chi nhánh thuộc `1` pháp nhân) tại dòng `4216` (`MDQ-06`), bảo toàn chính xác `4.861` dòng đầu để **không làm xô lệch bất kỳ mã `ENTITY-Lxxxx` hay tham chiếu `#Lxxxx` nào** trên toàn bộ `24` module specs.
  2. **Nối tiếp `PHỤ LỤC J` (`L4862–L4994`):** Khai báo chính thức `M23` và `M24` (đủ `24` module trong `trace/modules.json`), định nghĩa cấp BRD cho `24` chức năng mở rộng (`M23-F01..12`, `M24-F01..08`, `M18-F08..11`), hợp nhất súc tích toàn bộ chính sách Tầng 1 BRD của `MDQ-01..24` theo cụm chương và lập bảng truy vết tổng hợp tại Mục `J.4` (lọc bỏ hoàn toàn JSON Schema, tên cột vật lý và CAS token cấp thấp Tầng 2).
- **Tác động User Flow (`UF-Mxx-*`):** `Không thay đổi` (toàn bộ `UF-Mxx-*` của Wave 1–5 đã được cập nhật và kiểm chứng ở các bước trước; `CR` này chỉ đồng bộ ngược tầng BRD lên `Master v2.0`).
- **Không thuộc phạm vi (Non-goals):** Không sửa nội dung lịch sử của các `CR` đã lưu trữ (`02-specs/changes/archive/`), biên bản kiểm toán (`03-planning/audits/`), hồ sơ nghiên cứu (`03-planning/research/`), kế hoạch Wave cũ (`WAVE-2..5-PLAN.md`); không đổi nhãn `[PROPOSED]` thành `[MASTER]` trong `02-specs/`; không chạm nội dung nghiệp vụ của `M21/M22` (chờ Bước `21`) và không sinh mã nguồn ứng dụng (`application_write_scope: null`).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** `Không` (giữ nguyên toàn bộ `22` Public Contracts đã khóa).
- **Ảnh hưởng `INVARIANTS.md`:** Bảo toàn trọn vẹn `INV-01..28` (đặc biệt `INV-17`, `INV-22..28`).
- **Tác động Test Matrix & GAPS:** Giữ nguyên toàn bộ ca kiểm thử ở trạng thái `Not Run` (`no_application_pass_claims: true`, `work_tests_01_40_classified_once: true`, `all_hrm_ids_defined_once: true`).
- **Tác động Baseline & Trace:**
  - `trace/modules.json`: tăng từ `22` module (`M01–M22`) lên **`24` module (`M01–M24`)**.
  - `trace/requirements.json`: bổ sung chính thức `24` định nghĩa chức năng mở rộng (`M23-F01..12`, `M24-F01..08`, `M18-F08..11`), giữ nguyên số lần định nghĩa `= 1` cho toàn bộ các mã chuẩn hiện hữu.

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã chạy `sync_master_baseline.py --dry-run` và nhận phê duyệt tường minh cả `3/3` lựa chọn từ Chủ dự án (`OWNER-EXEC-STEP20B3-20261206`).
- [x] Đã tạo commit mốc khóa Chặng `20b-1 + 20b-2` (`df7685d`, tag `v1.9-before-v2-sync`) và chụp snapshot `99-archive/master-versions/CRM_MASTER_v1.9_BEFORE_V2_SYNC_2026-12-06.md` khớp `100%` byte-level `SHA-256`.
- [x] Đã nâng cấp `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` lên `Phiên bản 2.0` (`4.994` dòng) và chạy `sync_master_baseline.py --apply` đồng bộ `SHA-256` mới.
- [x] Đã khép `24/24` mục `MDQ-01..24` trong `03-planning/MASTER-DELTA-QUEUE.md` sang `Merged_In_Master_v2.0`, cập nhật sổ điều hướng và `03-planning/agent/PROGRESS.md`.
- [x] Đã chạy trọn bộ lệnh tái sinh & kiểm chứng toàn kho (`build_delivery_inventory.py`, `build_module_context.py --build-registry`, `verify_delivery_plan.py`, `verify_hrm_integration.py`, `verify_module_spec.py` và unit tests `05-tools/`) đạt `100%` (test ứng dụng giữ `Not Run`).
- [x] Đã lưu trữ biên bản này tại `02-specs/changes/archive/CR-20261206-MASTER-V2-SYNC.md`.
