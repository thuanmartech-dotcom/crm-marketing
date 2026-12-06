# M21 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Phiếu điều phối cho `03-planning/modules/M21-COMPLETION-PLAN.md` thuộc `Wave 6 — Bước 21`. Không thay thế [Master v2.0](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và không sao chép lặp chi tiết đặc tả.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M21` — `Kết quả kinh doanh đối tác và chia sẻ dữ liệu theo mức` (`FR41`, `M21-F01..14`)
- **Kế hoạch Wave chủ quản:** [WAVE-6-PLAN.md](../waves/WAVE-6-PLAN.md)
- **Gói ngữ cảnh Protocol v2:** `<ArtifactDir>/scratch/context-M21.md` + `<ArtifactDir>/scratch/analyzed-step21-*.md` *(đã xác minh `--verify-packet`: `context_valid: true`)*
- **Trạng thái hoàn thành đặc tả:** **`Reviewed (Conditional)`** *(Chủ dự án ký duyệt `2026-12-06` theo `DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`; giữ `P-O01..08` `Fail-Closed` chờ [wave6-partner-hrm-questionnaire-20261206.md](../gates/wave6-partner-hrm-questionnaire-20261206.md))*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`).

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`requirements.json`):** `101` owned IDs (`FR41`, `M21-F01..14`, `BR-P01..20`, `UC-P01..10`, `P-NFR01..08`, `P-O01..08`, `P-T01..40`) + `7` ID liên quan nhóm `missing_owner` (`CEO-U26`, `CMO-U22`, `CR04`, `INT18`, `OC09`, `U08`, `U18`).
- **Mục & Dải dòng Master v2.0:** `2.6` (`L270–275`), `3.15` (`L1810–1973`), `4.24` (`L2443–2459`), `5.21` (`L2962–3018`), `6.7` (`L3226–3242`), `7.8` (`L3340–3354`), `8.6` (`L3457–3470`), `9.17` (`L3933–3985`), `A.8` (`L4238–4254`), `Phụ lục I` (`L4851–4863`), `Phụ lục J` (`L4862–4994` — `MDQ-01/02/03/04/06/17/24`).
- **ADR & Contract đầu vào bắt buộc:** `ADR-002..007`, `ADR-009`, `ADR-010`, `UX-IA-DESIGN-SYSTEM.md`, `C14`, `C15`, `C16`, `C17`, `C18`, `C19`, `C20`, `C23`, `C24`.
- **Ngưỡng áp dụng `INV-26..28`:** **Áp dụng đầy đủ**: `INV-26` (worker đồng bộ `API_READ` qua `C19` & import `Lane 3` có `lease_token` CAS / 8-Branch Reaper + khóa `READ_ONLY_PARTNER_SYNC` `422`), `INV-27` (3 bảng `Nhóm A Content-Immutable` `Partner_Dataset_Versions`, `Partner_Order_Snapshots`, `Partner_Report_Snapshots` dùng `redacted_deletion_ledger_ids[]` + `pending_erasure_ledger_ids[]` + `content_sha256` vs `redacted_content_sha256` + `REDACTED-SUBJECT-#<short_hash>`), `INV-28` (tách ca `200 OK` vs `409` trên `P-T25` và đồng bộ manifest toàn kho).

---

## 3. Đầu ra Cần Hoàn thành

- [x] **Đặc tả Module:** [M21-PARTNER-BUSINESS-RESULTS.md](../../02-specs/modules/M21-PARTNER-BUSINESS-RESULTS.md) (đủ `6` mục chuẩn, `Implementation_Complexity: XL` kèm `MVP Thin-Slice P0`, bảng trace `9` cột `100%` IDs, `UF-M21-01..03` & bảng truy vết `5` cột, `14/14` tiểu mục `M21-F01..14` đủ `6` phần con EARS, `12` bảng `ADR-004`, bảng `4.5` phân quyền/masking, `Progressive Disclosure`/`Templates`, `In-flight Cutover`, `6.2` `10` cột `Not Run`).
- [x] **Public Contract:** [M21-PARTNER-RESULTS-EVENTS.md](../../02-specs/contracts/M21-PARTNER-RESULTS-EVENTS.md) (`C21`, `v1.0` — `2` ports `C21-P01/P02` + `5` published events `M21.*` + bảng `12` phần + JSON schema/examples + test matrix `Not Run`).
- [x] **Change Proposal Back-Sync:** [CR-20261206-STEP21-M21-M22-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261206-STEP21-M21-M22-ALIGNMENT.md) đồng bộ additive trên `C14, C15, C17, C18, C19, C20, C23, C24` + `M23` Rule 5 và đã lưu trữ vào `archive/`.
- [x] **Đồng bộ Kho & Gỡ Miễn trừ:** Đăng ký `P-O01..08` (7 trường) + dòng `SL08` vào [GAPS.md](../GAPS.md), gỡ `M21-PARTNER-BUSINESS-RESULTS.md` khỏi `LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES` trong `05-tools/verify_module_spec.py`, cập nhật [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md) & [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Analyzed`) | Build/verify `context-M21.md`; chạy 3 Swarm Collectors `EXTRACT-ONLY 1:1` (`analyzed-step21-*.md`) | `Done` | `2026-12-06` (`context_valid: true`) |
| 2 | Pha 2 (`Clarify`) | Chốt 4 quyết định chặn `A1–A4` (`C21/C22`, CR 10 contracts, checker, `GAPS.md` + `Draft_Complete`) | `Done` | `DEC-20261206-STEP21-CLARIFY-GATE` |
| 3 | Pha 3 (`Author`) | Nâng chuẩn `M21`, tạo `C21`, đăng ký `P-O01..08`, áp dụng CR back-sync | `Done` | Worker `author-m21-c21` (`Model: inherit`) |
| 4 | Pha 4 (`Re-Audit & Verify`) | Gỡ 3 tập miễn trừ, chạy Fresh-Context Re-Audit (`Model: inherit`) & đủ 5 lệnh `05-tools/` | `Done` | Re-Audit R2 **`GO`** (`0C/0H/0M/0L`, `44/44` tests OK — `2026-12-06`) |
| 5 | Kết phiên (`Handoff & Sign-Off`) | Ký duyệt `/grill-me` Wave 6 Bước 21 nâng `M21/C21` lên **`Reviewed (Conditional)`**, xuất phiếu hỏi Wave 6 & đồng bộ toàn kho | `Done` | `2026-12-06` (`DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

| ID Chặn | Vấn đề / Quyết định Còn thiếu | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Điều kiện Tiếp tục | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M21-01` | Phương án tách `C21` (`5` events `M21.*` + `2` ports) & đồng bộ additive trên `C14/C15/C17/C18/C19/C20/C23/C24` | `Decision` | `Chủ dự án` | Đã chốt Phương án A (`A1`, `A2`) tại `DEC-20261206-STEP21-CLARIFY-GATE` (`2026-12-06`) | `Closed` |
| `BLK-M21-02` | Đăng ký `P-O01..08` vào `GAPS.md`, rà soát `/grill-me` & ký nâng `M21/C21` lên `Reviewed (Conditional)` | `Decision` | `Chủ dự án` | Đã chốt trọn bộ `GM6-21-01/02/04/05` (`DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206` ngày `2026-12-06`) | `Closed (Reviewed Conditional)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

1. Bao phủ `100%` `101` owned IDs + `7` `missing_owner` trong `## 2` (9 cột); truy vết khép kín `Nguồn -> M21-F01..14 / UF-M21-01..03 / C21 -> P-T01..42` ở `## 6.2` (10 cột, `Not Run`).
2. `P-O01..08` đăng ký đủ `7` trường trong [GAPS.md](../GAPS.md) ở chế độ `Fail-Closed` (không tự bịa số liệu).
3. `M21-PARTNER-BUSINESS-RESULTS.md` được gỡ sạch khỏi cả 3 tập `LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES` trong `verify_module_spec.py`.
4. Vượt Fresh-Context Re-Audit độc lập (`Model: inherit`) và toàn bộ bộ kiểm chứng `05-tools/` + unit tests với `Master v2.0 SHA-256` bất biến và `application_tests: "Not Run"`.
