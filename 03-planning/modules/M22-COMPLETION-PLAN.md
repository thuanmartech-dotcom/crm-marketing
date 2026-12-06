# M22 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Phiếu điều phối cho `03-planning/modules/M22-COMPLETION-PLAN.md` thuộc `Wave 6 — Bước 21`. Không thay thế [Master v2.0](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và không sao chép lặp chi tiết đặc tả.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M22` — `Quản trị nhân sự, công và lương` (`FR42`, `M22-F01..28`, phân kỳ `HR-A SL09 -> HR-B SL10 -> HR-C SL11`)
- **Kế hoạch Wave chủ quản:** [WAVE-6-PLAN.md](../waves/WAVE-6-PLAN.md)
- **Gói ngữ cảnh Protocol v2:** `<ArtifactDir>/scratch/context-M22.md` + `<ArtifactDir>/scratch/analyzed-step21-*.md` *(đã xác minh `--verify-packet`: `context_valid: true`)*
- **Trạng thái hoàn thành đặc tả:** **`Reviewed (Conditional)`** *(Chủ dự án ký duyệt `2026-12-06` theo `DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`; giữ `H-O01..10` `Fail-Closed` chờ [wave6-partner-hrm-questionnaire-20261206.md](../gates/wave6-partner-hrm-questionnaire-20261206.md))*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`).

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`requirements.json`):** `135` owned IDs (`FR42`, `M22-F01..28`, `BR-H01..24`, `UC-H01..16`, `H-NFR01..08`, `H-O01..10`, `H-T01..48`) + `8` ID liên quan nhóm `missing_owner` (`CMO-U14`, `CR11`, `CX-U21`, `O03`, `OC09`, `RV10`, `RV15`, `U18`).
- **Mục & Dải dòng Master v2.0:** `3.16` (`L1974–2072`), `4.25` (`L2460–2484`), `5.22` (`L3019–3080`, gồm đủ `19` nhóm entity & `12` nhóm/23 API endpoints Master kể cả `L3032`, `L3043`, `L3063`, `L3064`), `6.8` (`L3243–3262`), `7.9` (`L3355–3368`), `8.7` (`L3471–3480`), `9.18` (`L3986–4048`), `A.9` (`L4255–4277`), `Phụ lục J` (`L4862–4994` — `MDQ-01..04, 06, 07, 15, 16, 23`).
- **ADR & Contract đầu vào bắt buộc:** `ADR-002..010`, `UX-IA-DESIGN-SYSTEM.md`, `C06` (cấm cứng AI), `C09`, `C10`, `C13`, `C14`, `C16`, `C18`, `C19`, `C20`, `C23`, `C24`.
- **Ngưỡng áp dụng `INV-26..28`:** **Áp dụng đầy đủ**: `INV-26` (chi lương `PAYROLL_DISBURSEMENT` & thiết bị chấm công qua `C19` với `allow_auto_retry = false`, `lease_token` CAS / 8-Branch Reaper, `UNKNOWN_OUTCOME` cấm retry mù `H-T38`), `INV-27` (`6` bảng `Nhóm A Content-Immutable` `Employment_Contracts`, `Contract_Amendments`, `Employee_Documents`, `Payslips`, `Payroll_Disputes`, `HR_Decisions` áp `redacted_deletion_ledger_ids[]` + `pending_erasure_ledger_ids[]` + `content_sha256` vs `redacted_content_sha256` + `active_legal_hold_ids[]` + lưu trữ pháp định `HRM_RECORD`), `INV-28` (tách ca `200 OK` vs `409` trên `H-T20`/`H-T31`/`H-T33` và đồng bộ manifest toàn kho).

---

## 3. Đầu ra Cần Hoàn thành

- [x] **Đặc tả Module:** [M22-HUMAN-RESOURCES.md](../../02-specs/modules/M22-HUMAN-RESOURCES.md) (đủ `6` mục chuẩn, `Implementation_Complexity: XL` kèm phân kỳ `HR-A -> HR-B -> HR-C`, bảng trace `9` cột `100%` `135` IDs + `8` `missing_owner`, `UF-M22-01..04` & bảng truy vết `5` cột, `28/28` tiểu mục `M22-F01..28` đủ `6` phần con EARS, `35` bảng độc lập `ADR-004`, bảng `4.5` phân quyền/masking, `Progressive Disclosure`/`Templates`, `In-flight Cutover` 8 bước Excel, `6.2` `10` cột `H-T01..48` `Not Run`).
- [x] **Public Contract:** [M22-HRM-PAYROLL-EVENTS.md](../../02-specs/contracts/M22-HRM-PAYROLL-EVENTS.md) (`C22`, `v1.0` — `2` ports `C22-P01/P02`, bảo toàn `6` events `hr.*.v1` + `M22.HrPayrollCostSummaryPublished`, bảng `12` phần + JSON schema/examples + test matrix `Not Run`).
- [x] **Change Proposal Back-Sync:** [CR-20261206-STEP21-M21-M22-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261206-STEP21-M21-M22-ALIGNMENT.md) đóng sạch stub Wave 6 trên `C09, C10, C14, C18, C19, C20, C23, C24` + `M23` Rule 5 và đóng `Pending Consumer Verification` trên `GAP-M09-04` & `GAP-M10-04`.
- [x] **Đồng bộ Checker & Kho:** Nâng cấp có kiểm soát `05-tools/verify_hrm_integration.py` (giữ `100%` nguyên văn 8 mục trong Master v2.0; chuyển kiểm `M22` sang đủ cấu trúc `MODULE-SPEC` & `100%` IDs), bổ sung `wave6_specs`/`wave6_mods` và gỡ `M22-HUMAN-RESOURCES.md` khỏi cả `3` tập miễn trừ trong `05-tools/verify_module_spec.py`, đăng ký `H-O01..10` (7 trường) + dòng `SL09–11` vào [GAPS.md](../GAPS.md), cập nhật [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md) & [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Analyzed`) | Build/verify `context-M22.md`; chạy 3 Swarm Collectors `EXTRACT-ONLY 1:1` (`analyzed-step21-*.md`) | `Done` | `2026-12-06` (`context_valid: true`) |
| 2 | Pha 2 (`Clarify`) | Chốt 4 quyết định chặn `A1–A4` (`C21/C22`, CR 10 contracts, `verify_hrm_integration.py`, `GAPS.md` + `Draft_Complete`) | `Done` | `DEC-20261206-STEP21-CLARIFY-GATE` |
| 3 | Pha 3 (`Author`) | Nâng chuẩn `M22`, tạo `C22`, đăng ký `H-O01..10`, áp dụng CR back-sync & nâng cấp checker | `Done` | Worker `author-m22-c22` (`Model: inherit`) |
| 4 | Pha 4 (`Re-Audit & Verify`) | Gỡ 3 tập miễn trừ, chạy Fresh-Context Re-Audit (`Model: inherit`) & đủ 5 lệnh `05-tools/` + unit tests | `Done` | Re-Audit R2 **`GO`** (`0C/0H/0M/0L`, `44/44` tests OK — `2026-12-06`) |
| 5 | Kết phiên (`Handoff & Sign-Off`) | Ký duyệt `/grill-me` Wave 6 Bước 21 nâng `M22/C22` lên **`Reviewed (Conditional)`**, xuất phiếu hỏi Wave 6 & đồng bộ toàn kho | `Done` | `2026-12-06` (`DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

| ID Chặn | Vấn đề / Quyết định Còn thiếu | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Điều kiện Tiếp tục | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M22-01` | Phương án tách `C22` (giữ `6` events `hr.*.v1` + `M22.HrPayrollCostSummaryPublished` + `2` ports) & đồng bộ additive trên `C09/C10/C14/C18/C19/C20/C23/C24` | `Decision` | `Chủ dự án` | Đã chốt Phương án A (`A1`, `A2`) tại `DEC-20261206-STEP21-CLARIFY-GATE` (`2026-12-06`) | `Closed` |
| `BLK-M22-02` | Đồng bộ `verify_hrm_integration.py` (giữ kiểm nguyên văn 8 mục trên Master v2.0; chuyển kiểm `M22` sang chuẩn `MODULE-SPEC` & `100%` IDs) | `Decision` | `Chủ dự án` | Đã chốt Phương án A (`A3`) tại `DEC-20261206-STEP21-CLARIFY-GATE` (`2026-12-06`) | `Closed` |
| `BLK-M22-03` | Đăng ký `H-O01..10` vào `GAPS.md`, rà soát `/grill-me` & ký nâng `M22/C22` lên `Reviewed (Conditional)` | `Decision` | `Chủ dự án` | Đã chốt trọn bộ `GM6-21-01/03/04/05` (`DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206` ngày `2026-12-06`) | `Closed (Reviewed Conditional)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

1. Bao phủ `100%` `135` owned IDs + `8` `missing_owner` trong `## 2` (9 cột); truy vết khép kín `Nguồn -> M22-F01..28 / UF-M22-01..04 / C22 -> H-T01..48` ở `## 6.2` (10 cột, `Not Run`).
2. `H-O01..10` đăng ký đủ `7` trường trong [GAPS.md](../GAPS.md) ở chế độ `Fail-Closed` (không tự bịa số liệu); đóng `Pending Consumer Verification` tại `GAP-M09-04` & `GAP-M10-04`.
3. `M22-HUMAN-RESOURCES.md` được gỡ sạch khỏi cả 3 tập `LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES` trong `verify_module_spec.py`.
4. Vượt Fresh-Context Re-Audit độc lập (`Model: inherit`) và toàn bộ bộ kiểm chứng `05-tools/` (gồm `verify_hrm_integration.py` đã nâng cấp & unit tests) với `Master v2.0 SHA-256` bất biến và `application_tests: "Not Run"`.
