# M09 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> **Mã điều phối:** `M09-COMPLETION-PLAN` | **Wave:** `Wave 3` ([WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md)) | **Lát cắt mục tiêu:** `SL05` *(AR, Receipts, Allocations, Refunds & Reconciliation — `PG-First`)* + Điểm chạm ngược `SL04` *(Cấp tín hiệu cọc/tiền media về `M08-F04 Start Authorization`)*  
> **Trạng thái hoàn thành đặc tả:** `Reviewed (Conditional)` *(Đã hoàn tất **Chặng 1 Research + Pha 2 `/grill-me` (`5/5` `BLK-M09-01..05 = Option A`)** ngày `2026-11-19`, **Chặng 2** và **Phiên 1–2 Đóng Wave 3** ngày `2026-11-22` theo `DEC-20261122-WAVE3-GRILL-ME` & `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122`: nâng [M09-AR-RECEIPTS-RECONCILIATION.md](../../02-specs/modules/M09-AR-RECEIPTS-RECONCILIATION.md) và [C09 M09-ALLOCATION-REFUND-EVENTS.md](../../02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md) lên **`Reviewed (Conditional)`** sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`, archive [CR-20261122-M09-AR-FINANCE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261122-M09-AR-FINANCE-ALIGNMENT.md) & [CR-20261122-WAVE3-BACKSYNC-CLOSING.md](../../02-specs/changes/archive/CR-20261122-WAVE3-BACKSYNC-CLOSING.md) với `[PENDING-BACKSYNC] = 0`; `Luồng C v2` chạy song song với cơ chế `Fail-Closed` trên `M23.Policy_Versions = DRAFT` kèm `Safe Default Pilot <= 200.000 VND` `GM3-08`)*  
> **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). *"Hoàn thành"* nghĩa là hoàn thành đặc tả trong phạm vi đã chốt, **không** cho phép chuyển sang viết mã nguồn ứng dụng hay sửa `00-master/`.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M09` — Nghĩa vụ thu, Nhận tiền, Phân bổ, Hoàn tiền & Đối soát (`AR, Receipts, Allocations, Refunds & Reconciliation`)
- **Kế hoạch Wave chủ quản:** [WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md) (`Wave 3: M07 -> M08 -> M09 -> M10 -> M17`)
- **Baseline Master v1.9:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Gói ngữ cảnh Protocol v2:** Phiên 2 Đóng Wave 3: `C:/Users/SONY/.gemini/antigravity/brain/fa8f6e99-3113-4d3c-9c7c-4a826c9d7748/scratch/context-M09.md` *(Chặng 2: `278463d8-e766-4125-96f2-e7ad6a6f4e58/scratch/context-M09.md`; đã tái sinh & `--verify-packet -> context_valid: true, issues: []`; `token_telemetry.status: UNKNOWN`)*
- **Hồ sơ Nghiên cứu Chặng 1:** [m09-research-20261119.md](../research/m09-research-20261119.md)
- **Phụ thuộc `Luồng C` (Tài chính/Kế toán & Pháp chế):** [wave3-finance-legal-questionnaire-20261118.md](../gates/wave3-finance-legal-questionnaire-20261118.md) (`DEP-02, O04, O02, O06, O07` — hiện giữ **`Open / Fail-Closed`** qua `M23.Policy_Versions = DRAFT`)

### Ranh giới Phạm vi (`IN_SCOPE` vs `OUT_OF_SCOPE`)

- **Trong phạm vi (`IN_SCOPE` cho `M09` ở Chặng 1 & Chặng 2):**
  1. Toàn bộ `7` chức năng danh mục (`M09-F01..07`), `21/21` ID sở hữu trực tiếp (`owner == M09`), `35/35` ID `missing_owner` liên quan trong `context-M09.md` + `10` ca nghiệm thu Master đặc thù `M09` (`U09, U10, CEO-U06/08/09/14/23, INT14, RV08, RV09`).
  2. Thiết kế `15` bảng logic tách chuẩn `ADR-004` (`10` bảng `Nhóm A` + `5` bảng `Nhóm C Append-Only`), bảo toàn tách cứng `M09.Bank_Accounts` (`O04`, hiện `1` pháp nhân / `2` chi nhánh `GM-08`) khỏi `M22.Employee_Bank_Accounts`.
  3. Khóa bề mặt Public Contract **`C09`** (`02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md` ở Chặng 2) bắt tay 2 chiều với `C08` (`M08`), cấp đầu vào sạch không lẫn Media/VAT/Write-off cho `M10`, `M17`, `M05`, `M18`, và khóa kỳ/watermark cho `M22-F20`.
  4. Chế độ **`SL05 PG-First`** (`P0 Manual Statement Reconciliation` trên `1` cụm PostgreSQL, tắt cứng adapter `BANK_API` / `ERP_MISA` tới khi chốt `O04`/`DEP-02` + PoC `M19`), quy trình `CUTOVER_INFLIGHT` nạp công nợ/cọc đầu kỳ không bắn trùng hoa hồng `M10`.
- **Ngoài phạm vi & Ranh giới cấm (`OUT_OF_SCOPE`):**
  - **Trong Chặng 1:** CHƯA tạo `02-specs/modules/M09-*.md` hay `02-specs/contracts/M09-*.md` (`C09`); giữ `wave3_specs.M09 = "Not_Started"` tại `active-task.json`.
  - **Xuyên suốt Wave 3 `M09`:** Cấm tự bịa thuế suất, làm tròn, danh mục TK ngân hàng thực tế, ngưỡng phí NH hay ngày khóa sổ (`DEP-02, O04, O02, O07` giữ `Fail-Closed` ở `M23.Policy_Versions = DRAFT`); cấm kéo `M10`, `M17`, Wave 4–6 (`M15, M11, M12, M05, M18, M22`) vào soạn thay; cấm sửa thẳng tài liệu Wave 1–2 đã `Reviewed` (chỉ mở `OpenSpec CR-*` ở Chặng 2; **giữ nguyên khóa `SL01-INTERNAL-WORK.md` & `M16 Simple Mode` tới Bước `20b`**); cấm tạo mã nguồn ứng dụng hay sửa `00-master/`.

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`requirements.json` — `21` IDs):** `BR04`, `FA01`, `FA02`, `FA03`, `FA04`, `FA05`, `FA06`, `FR16`, `M09-AC01`, `M09-AC02`, `M09-AC03`, `M09-AC04`, `M09-F01`, `M09-F02`, `M09-F03`, `M09-F04`, `M09-F05`, `M09-F06`, `M09-F07`, `UC07`, `UC13`.
- **Nhóm `missing_owner` & Ca đối ứng (`GAP-03` — `35` IDs trong `context-M09.md` + `10` ca Master trực tiếp):** Đã phân tầng đầy đủ `3` nhóm (`14` Primary Owner + `10` ca Master bổ sung, `12` Đồng sở hữu / Contract Participant, `9` Consumer / Reference) tại [m09-research-20261119.md](../research/m09-research-20261119.md) Mục `2.3`.
- **Mục & Dải dòng Master v1.9 đã đọc nhắm mục tiêu (`Read-Targeted`):**
  - `2.5` API mẫu `POST /v1/payments/{id}/allocate` & outbox (`L255–L280`)
  - `3.6.3` `FR16 Đối soát thanh toán` & `ĐẶC TẢ MODULE M09` (`L828–L869`) + biên giao thoa `M10` (`L870–L907`)
  - `3.13.3–3.13.5` Handoff, Rounding, Công thức Reserve Hoàn tiền, Short-payment & State Machine (`L1500–L1550`)
  - `4.7 UC07` (`L2161–L2173`) & `4.13 UC13` (`L2239–L2251`)
  - `5.1` Quy ước tiền tệ/quantum/cấm NaN-Infinity (`L2540–L2553`), `5.10 Payments` (`L2704–L2720`), `5.11 Payment_Allocations` (`L2721–L2737`), `5.13–5.14` `Invoice_Lines`, `Finance_Periods`, Locking Order & Period Close (`L2768–L2809`), `5.18` `Bank_Accounts`, `Payment_Obligations`, `Payment_Evidence`, `Reconciliation_Cases`, `Invoice_Allocation_Links`, `Obligation_Adjustments`, `Refund_Reservations` (`L2860–L2885`)
  - `9.5 U09–12, U21, U23-R/L` (`L3552–L3568`), `9.6 Cutover` (`L3570–L3575`), `9.10 INT10–15, INT26` (`L3632–L3649`), `9.12 CEO-U06..14, CEO-U23..26` (`L3693–L3714`), `9.13 RV06..09` (`L3788–L3792`), `9.14 FA01..06` (`L3815–L3821`), `Phụ lục F DB02..DB04` (`L4682–L4684`).
- **ADR & Contract đầu vào bắt buộc (Lớp 2 — `2-Way Graph Filtered`, đã đọc toàn văn `10/10` Contracts & `7/7` ADRs):**
  - **Contracts (`10/12`):** `C08` ([M08-START-AUTHORIZATION.md](../../02-specs/contracts/M08-START-AUTHORIZATION.md)), `C07` ([M07-QUOTE-COMMITMENT.md](../../02-specs/contracts/M07-QUOTE-COMMITMENT.md)), `C14`, `C20`, `C23`, `C24`, `C19`, `C01`, `C02`, `C16`. *(Ngoài phạm vi trực tiếp: `C03`, `C13` — chỉ tra tóm tắt tại [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md)).*
  - **ADRs (`7/9`):** `ADR-002`, `ADR-003`, `ADR-004`, `ADR-005`, `ADR-006`, `ADR-007`, `ADR-009`. *(Ngoài phạm vi trực tiếp: `ADR-001`, `ADR-008` — chỉ tra tóm tắt tại `CONTRACTS-REGISTRY.md`).*
- **Ngưỡng áp dụng `INV-26..28` tại `M09`:**
  - **`INV-26` (Áp dụng đầy đủ):** Giao tiếp sự kiện nội bộ (`M09 -> M08/M10/M17/M05/M18/M24/M22`) đi qua `M23-F12` (`Lane 2`) trong cùng DB transaction; mọi lệnh gọi ngân hàng / cổng thanh toán / ERP ngoài ở `P1` (hoàn tiền `Refund_Reservations` hoặc sync `ERP_MISA`) đi qua `C19` với `allow_auto_retry = false`, `lease_token` CAS 3 pha + Bảng Reaper 8 nhánh, **tuyệt đối không giữ DB lock khi gọi I/O ngoài hoặc khi chờ consumer lúc `ClosePeriod` (`FA03`, `M09-AC04`)**; batch import sao kê chạy nền trên `Lane 3` áp lease fencing.
  - **`INV-27` (Áp dụng có kiểm soát — tôn trọng Lưu trữ Kế toán Pháp định):** Các bảng `Nhóm C Append-Only` (`Payment_Allocations`, `Obligation_Adjustments`, `Invoice_Allocation_Links`, `Finance_Period_Close_Snapshots`, `Payment_Lifecycle_Events`) áp `Redact-Before-Insert` (bất biến tuyệt đối, không lưu PII tự do). Các bảng `Nhóm A` chứng từ có trường mô tả/chuyển khoản tự do có thể lọt PII cá nhân (`Payments.payer_memo`, `Payment_Evidence.raw_memo_snippet`, `Reconciliation_Cases.notes`, `Refund_Reservations.beneficiary_memo`) áp **`Lane 3 SELECT ... FOR UPDATE`** (`privacy_erasure_system_role`) + `redacted_deletion_ledger_ids uuid[]` + `pending_erasure_ledger_ids uuid[]` + dual SHA-256 (`content_sha256` gốc vs `redacted_content_sha256`), **bảo toàn 100% số tiền/chủ thể pháp lý/sổ cái khi còn nghĩa vụ lưu giữ kế toán pháp định hoặc `active_legal_hold_ids[]`**.
  - **`INV-28` (Áp dụng đầy đủ):** Tách bạch ca test `200 OK` vs `409 Conflict` (`M09-AC02`, `M09-AC04`, `FA02..05`) / `422` (`FA06`, `CEO-U10`) / `403` (`U09`); đồng bộ nhất quán trạng thái giữa `active-task.json`, `02-specs/README.md`, `DECOMPOSITION-PLAN.md` và `WAVE-3-PLAN.md`.

---

## 3. Đầu ra Cần Hoàn thành *(Chỉ soạn tài liệu `02-specs/` ở Chặng 2 sau khi chốt Pha 2)*

- [x] **Đặc tả Module (Chặng 2):** [M09-AR-RECEIPTS-RECONCILIATION.md](../../02-specs/modules/M09-AR-RECEIPTS-RECONCILIATION.md) (`Draft_Complete`, đủ `6` mục chuẩn, `Implementation_Complexity`, `9` cột trace, User Flow 2 tầng `UF-M09-01..04` & bảng truy vết `5` cột, `7` tiểu mục `M09-F01..07` đủ `6` phần con, `15` bảng `ADR-004`, bảng `4.5` phân quyền & masking, kiểm toán ma sát UX & biểu mẫu tại `## 5`, `CUTOVER_INFLIGHT` công nợ đầu kỳ tại `## 6.1`, `10` cột test matrix `Not Run` tại `## 6.2`).
- [x] **Public Contract (Chặng 2):** [M09-ALLOCATION-REFUND-EVENTS.md](../../02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md) (`C09` — `Draft (Surface Frozen)`).
- [x] **Change Proposal & Đồng bộ `C08 Draft` (Chặng 2):** Đồng bộ nhẹ `C08 Draft` (`M08.OrderScheduleCommitted` phân rã `order_line_components[]` & `buyer_contact_id` B2C; khóa schema `M09.DepositOrPaymentAllocated` & `M09.RefundReservedOrConfirmed`) và mở/apply & archive [CR-20261122-M09-AR-FINANCE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261122-M09-AR-FINANCE-ALIGNMENT.md) cho cụm Wave 1–2 `Reviewed` (`C14/M14`, `C23/M23`, `C20/M20`, `C24/M24`, `C01/M01` với `[PENDING-BACKSYNC] = 0`; giữ nguyên khóa `SL01` & `M16 Simple Mode` tới Bước `20b`).
- [x] **Đồng bộ Kho & Đăng ký:** [GAPS.md](../GAPS.md) (`GAP-M09-01..04` đủ `7` trường), [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) (`MDQ-15`), [02-specs/README.md](../../02-specs/README.md), [03-planning/README.md](../README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding`) | Đọc lõi Protocol v2 + sinh/verify `context-M09.md` + đọc `10/10` Contracts & `7/7` ADRs Lớp 2 + dải dòng Master `v1.9` | `Completed` | Phiên Chặng 1 (`2026-11-19`, `context_valid: true`, `telemetry: UNKNOWN`) |
| 2 | Pha 1B (`Research`) | Lập [m09-research-20261119.md](../research/m09-research-20261119.md) đủ `12/12` chiều, `7/7` chức năng, `E01..E06`, `UF-M09-01..02`, `CUTOVER_INFLIGHT`, `Luồng C` & sổ Drift `CR-*` | `Completed` | Phiên Chặng 1 (`2026-11-19`) |
| 3 | Pha 2 (`Clarify / /grill-me`) | Trình hỏi tương tác lần lượt `BLK-M09-01..05` (`Q01..Q05`) kèm User Flow nháp & độ phức tạp `S/M/L/XL` (`PG-First SL05`) | `Completed` | Chủ dự án đã chốt **`5/5` `BLK-M09-01..05 = Option A (Recommended)`** qua `ask_question` (`2026-11-19`) |
| 4 | Pha 3 (`Author` — Chặng 2) | Soạn `M09-AR-RECEIPTS-RECONCILIATION.md`, `C09 M09-ALLOCATION-REFUND-EVENTS.md`, đồng bộ nhẹ `C08 Draft`, mở/apply & archive `CR-20261122-M09-AR-FINANCE-ALIGNMENT` Wave 1–2 | `Completed` | Phiên Chặng 2 (`2026-11-22`, `[PENDING-BACKSYNC] = 0`, `Luồng C` giữ `Fail-Closed`) |
| 5 | Pha 4 (`Re-Audit & Verify` — Chặng 2) | Chạy Fresh-Context Re-Audit độc lập (`Model: "inherit"`), vá `100%` findings, chạy `--build-registry` + đủ `4` lệnh `05-tools/` | `Completed` | Phiên Chặng 2 (`2026-11-22`, Subagent `62a8a2b7-4650-4bf4-bfc5-ecd30bb8c977`, vá `16/16` findings `3 CRITICAL \| 6 HIGH \| 3 MEDIUM \| 4 LOW`, `5/5` `05-tools/` + `--verify-packet`, `application_tests: Not Run`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

- **Nguyên tắc xử lý:** Agent liên tục thực thi toàn bộ công việc nghiên cứu & chuẩn hóa trong Chặng 1; **tuyệt đối không tự chốt nghiệp vụ Tầng 1** và không tạo spec `M09`/`C09` trước khi Chủ dự án phê duyệt `BLK-M09-01..05`.

| ID Chặn | Vấn đề / Quyết định Còn thiếu | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Điều kiện Tiếp tục | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M09-01` (`Q01`) | Ranh giới SSoT `M09` vs `M08`/`M10`/`M17`/`M22` (`Bank_Accounts` `O04`), phạm vi Public Contract `C09` (`M09.DepositOrPaymentAllocated` -> `M08-F04`) & bổ sung phân rã `order_line_id + line_category` / `buyer_contact_id` trên `C08 Draft` | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 trước khi soạn `M09` & `C09` | **`Approved — Option A (Recommended) (2026-11-19)`** |
| `BLK-M09-02` (`Q02`) | Chế độ `SL05 PG-First` (`P0 Manual Statement Reconciliation`, tắt `BANK_API`/`ERP_MISA`), dedup xuyên nguồn không tự drop 2 khoản thật giống nhau (`M09-AC01`), chặn Sales xác nhận cọc (`U09`), `Unidentified`, trả hộ & chặn chéo pháp nhân (`CEO-U10`) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-19)`** |
| `BLK-M09-03` (`Q03`) | Bất biến số học `DB04` (`numeric`, allowlist currency, `VND` nguyên đồng, `Largest Remainder` `RV09`), thứ tự phân bổ, công thức reserve hoàn tiền `Available = C - R - A - Ru >= 0` & `Ra(a) <= A_effective(a)` (`M09-AC03`/`FA04–05`), xử lý `UNKNOWN` giữ reserve không tự nhả theo TTL (`RV08`, `INV-26`) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-19)`** |
| `BLK-M09-04` (`Q04`) | Tách `Invoice_Allocation_Links` khỏi `Payment_Allocations` (`CEO-U11`), phân loại `4` loại `Short-payment / Bank fee / Write-off` (`RV07` — cấm tạo hoa hồng tiền mặt giả), giữ thuế `DEP-02` `POLICY_DRAFT_UNSET` `Fail-Closed` và cơ chế khóa kỳ `Finance_Periods` (`M09-AC04`, `FA02–03`, nhả lock trả `409` khi còn pending, không chờ I/O dưới DB lock) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-19)`** |
| `BLK-M09-05` (`Q05`) | Phân tầng `15` bảng `ADR-004` (`10` `Nhóm A` + `5` `Nhóm C`), `INV-27` (`Lane 3 FOR UPDATE`) tôn trọng lưu giữ chứng từ kế toán pháp định, `CUTOVER_INFLIGHT` công nợ/cọc đầu kỳ không bắn trùng hoa hồng `M10`, và phạm vi `OpenSpec CR-*` additive Wave 1–2 ở Chặng 2 (`C14/C23/C20/C24/C01`) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-19)`** |
| `DEP-M09-LUONG-C` | Phản hồi Tài chính/Kế toán & Pháp chế cho [Phiếu hỏi Luồng C v2](../gates/wave3-finance-legal-questionnaire-20261118.md) (`DEP-02`, `O04`, `O02`, `O06`, `O07`) | `Dependency` | `Finance Lead + Pháp chế + Chủ dự án` | Đã chốt `GM3-01` & `GM3-08` (`DEC-20261122-WAVE3-GRILL-ME`) giữ `M23.Policy_Versions = DRAFT Fail-Closed` cho phép ký **`Reviewed (Conditional)`** toàn Wave 3; chỉ chặn `Stage-Gate` & kích hoạt Live `SL04/SL05` | `Mitigated (Fail-Closed — Reviewed Conditional)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

1. **Hoàn thành Chặng 1 (`Research & Clarify`):** Lập xong `M09-COMPLETION-PLAN.md` & [m09-research-20261119.md](../research/m09-research-20261119.md), hiển thị trực tiếp User Flow nháp `UF-M09-01..02`, chốt `BLK-M09-01..05` qua `ask_question`, giữ `wave3_specs.M09 = "Not_Started"`, cập nhật `02-specs/README.md`, `03-planning/README.md`, `WAVE-3-PLAN.md`, `PROGRESS.md` và vượt đủ `5` lệnh kiểm chứng toàn kho `05-tools/` + `--verify-packet`.
2. **Hoàn thành Chặng 2 (`Draft_Complete` — phiên sau):** Bao phủ `100%` `21` owned IDs + `35` `missing_owner` + `10` ca Master trực tiếp, đủ User Flow 2 tầng (`UF-M09-01..04`), `5` chuẩn BA v2, tách `15` bảng `ADR-004`, ban hành `C09`, đồng bộ nhẹ `C08 Draft`, đóng & archive sạch `CR-*` Wave 1–2 (`[PENDING-BACKSYNC] = 0`), vượt Fresh-Context Re-Audit độc lập (`Model: "inherit"`) và pass `5/5` lệnh kiểm chứng `05-tools/` với `application_tests: "Not Run"`.
