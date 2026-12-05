# M10 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> **Mã điều phối:** `M10-COMPLETION-PLAN` | **Wave:** `Wave 3` ([WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md)) | **Lát cắt mục tiêu:** `SL05` *(AR, Receipts, Allocations, Refunds, Reconciliation & Commission Có điều kiện — `PG-First`)* + Điểm giao diện chờ `SL11` *(HR-C Payroll Route `M22-F18` — `Pending Consumer Verification`)*  
> **Trạng thái hoàn thành đặc tả:** `Reviewed (Conditional)` *(Đã hoàn tất **Chặng 1 Research + Pha 2 `/grill-me` (`5/5` `BLK-M10-01..05 = Option A`)**, **Chặng 2** và **Phiên 1–2 Đóng Wave 3** ngày `2026-11-22` theo `DEC-20261122-WAVE3-GRILL-ME` & `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122`: nâng [M10-COMMISSIONS-PAYOUTS.md](../../02-specs/modules/M10-COMMISSIONS-PAYOUTS.md) và Public Contract `C10` [M10-COMMISSION-PAYOUT-ROUTE.md](../../02-specs/contracts/M10-COMMISSION-PAYOUT-ROUTE.md) lên **`Reviewed (Conditional)`** sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`, archive [CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT.md) & [CR-20261122-WAVE3-BACKSYNC-CLOSING.md](../../02-specs/changes/archive/CR-20261122-WAVE3-BACKSYNC-CLOSING.md) với `[PENDING-BACKSYNC] = 0`; giữ `GAP-M10-01..04` & `O07` ở `PendingPolicy Fail-Closed` chờ `Luồng C v2`)*  
> **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). *"Hoàn thành"* nghĩa là hoàn thành đặc tả trong phạm vi đã chốt, **không** cho phép chuyển sang viết mã nguồn ứng dụng hay sửa `00-master/`.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M10` — Hoa hồng, Quyền hưởng & Tuyến Chi trả (`Commissions, Entitlements & Payout Route`)
- **Kế hoạch Wave chủ quản:** [WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md) (`Wave 3: M07 -> M08 -> M09 -> M10 -> M17`)
- **Baseline Master v1.9:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Gói ngữ cảnh Protocol v2:** Phiên 2 Đóng Wave 3: `C:/Users/SONY/.gemini/antigravity/brain/fa8f6e99-3113-4d3c-9c7c-4a826c9d7748/scratch/context-M10.md` *(Chặng 2: `065823d9-a2c4-4b21-b153-0de70c24adff/scratch/context-M10.md`; `--verify-packet -> context_valid: true, issues: []`; `token_telemetry.status: UNKNOWN`)*
- **Hồ sơ Nghiên cứu Chặng 1:** [m10-research-20261122.md](../research/m10-research-20261122.md)
- **Phụ thuộc `Luồng C` (Tài chính/Kế toán & Pháp chế):** [wave3-finance-legal-questionnaire-20261118.md](../gates/wave3-finance-legal-questionnaire-20261118.md) (`O07`, `DEP-02`, `O02`, `O04`, `O06` — toàn bộ hiện giữ **`Open / Fail-Closed`** qua `M23.Policy_Versions = DRAFT` -> `M10` giữ trạng thái **`PendingPolicy Fail-Closed`**)

### Ranh giới Phạm vi (`IN_SCOPE` vs `OUT_OF_SCOPE`)

- **Trong phạm vi (`IN_SCOPE` cho `M10` ở Chặng 1 & Chặng 2):**
  1. Toàn bộ `7` chức năng danh mục (`M10-F01..07`), `12/12` ID sở hữu trực tiếp (`owner == M10`), `26/26` ID `missing_owner` liên quan trong `context-M10.md` (trừ `RV04` thuộc `M13` ghi rõ `N/A — M13`) + `14` ca nghiệm thu Master/M22 đặc thù giao thoa `M10` (`FA01..03, FA06, U10, CEO-U15, CEO-U16, INT13, INT14, RV07, RV09, U23-R, H-T33, H-T38 + BR-H16`).
  2. Tiêu thụ sạch đầu vào từ `C09` ([M09-ALLOCATION-REFUND-EVENTS.md](../../02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md): `M09.AllocationCommittedOrReversed`, `M09.RefundReservedOrConfirmed`, `M09.FinancePeriodClosed`), giữ bất biến **`PendingPolicy Fail-Closed`** cho `O07`, loại trừ tuyệt đối `MEDIA_PASS_THROUGH`, `VAT`, `Obligation_Adjustments (Write-off / Bank Fee / Commercial Discount)`, `InvoiceAllocationLinked` và `opening_balance_no_live_commission = true`.
  3. Thiết kế `10` bảng logic tách chuẩn `ADR-004` (`6` bảng `Nhóm A` + `4` bảng `Nhóm C Append-Only`), giữ `Policy_Snapshots` là đích chuẩn duy nhất (cấm tạo bảng song song `CommissionPolicies` theo `DB01`/`FA01`), dùng chung sổ kỳ `M09.Finance_Periods (ledger_kind = 'COMMISSION')` theo Canonical Lock Order (`DB03`/`FA02–03`).
  4. Khóa bề mặt Public Contract **`C10`** (`02-specs/contracts/M10-COMMISSION-PAYOUT-ROUTE.md` ở Chặng 2) bảo đảm **tuyến chi trả duy nhất (`M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE`)** và cổng `Reserve / Release / Settle` cho `M22-F18` (`CONTRACT-L3063`, `H-T33`, `H-T38 + BR-H16`) + giao diện `Pending Consumer Verification` cho `M05` (Wave 5), `M12` (Wave 4), `M18` (Wave 5) và `M22` (Wave 6).
  5. Chế độ **`SL05 PG-First`** (`P0` chi trực tiếp qua lô UNC thủ công có chứng từ `M23 CLEAN`, tắt `ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF` & tắt `ENABLE_M10_M22_PAYROLL_ROUTE = OFF` tới `SL11 HR-C`), bảo đảm tuân thủ Bộ luật Lao động Việt Nam 2019 Điều `102/127.2` (cấm tự trừ lương cơ bản ở `M22` khi thu hồi hoa hồng sau `Paid`) và `CUTOVER_INFLIGHT` số dư hoa hồng đầu kỳ.
- **Ngoài phạm vi & Ranh giới cấm (`OUT_OF_SCOPE`):**
  - **Trong Chặng 1:** CHƯA tạo `02-specs/modules/M10-*.md` hay `02-specs/contracts/M10-*.md` (`C10`); giữ nguyên `wave3_specs.M10 = "Not_Started"` tại `active-task.json`.
  - **Xuyên suốt Wave 3 `M10`:** Cấm tự bịa tỷ lệ hoa hồng, tỷ trọng pool `Hunter/Renewal/Referral`, cơ sở `PRODUCTION`, ngưỡng CSAT/chất lượng hay hạn mức holdback/clawback (`O07` giữ `PendingPolicy Fail-Closed`); cấm tạo bảng `Finance_Periods` cạnh tranh với `M09` hay bảng `CommissionPolicies` cạnh tranh với `Policy_Snapshots`; cấm kéo `M17`, Wave 4–6 (`M12, M05, M18, M22`) vào soạn thay; cấm sửa thẳng tài liệu Wave 1–2 đã `Reviewed` (chỉ mở `OpenSpec CR-*` ở Chặng 2; **giữ nguyên khóa `SL01-INTERNAL-WORK.md` & `M16 Simple Mode` tới Bước `20b`**); cấm tạo mã nguồn ứng dụng hay sửa `00-master/`.

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`requirements.json` — `12` IDs):** `FR17`, `M10-AC01`, `M10-AC02`, `M10-AC03`, `M10-AC04`, `M10-F01`, `M10-F02`, `M10-F03`, `M10-F04`, `M10-F05`, `M10-F06`, `M10-F07`.
- **Nhóm `missing_owner` & Ca đối ứng (`GAP-03` — `26` IDs trong `context-M10.md` + `14` ca Master/M22 trực tiếp):** Đã phân tầng đầy đủ `3` nhóm (`11` Primary Owner từ `context-M10.md` + `11` ca Master/M22 đặc thù; `11` Đồng sở hữu / Contract Participant + `3` ca giao thoa; `4` Consumer / Reference gồm `RV04 -> N/A M13`) tại [m10-research-20261122.md](../research/m10-research-20261122.md) Mục `2.3`.
- **Mục & Dải dòng Master v1.9 đã đọc nhắm mục tiêu (`Read-Targeted`):**
  - `M05` Referral/Loyalty (`L645–L680`)
  - `3.6.4` `FR17 Hoa hồng động` & `ĐẶC TẢ MODULE M10` (`L865–L920`)
  - `3.13.4–3.13.5` Quy tắc tiền tệ, làm tròn, hoàn tiền, short-payment & State Machine (`L1510–L1560`)
  - `4.7 UC07 Nhận tiền và tính hoa hồng` (`L2158–L2175`) & `4.13 UC13 Hoàn tiền và điều chỉnh hoa hồng` (`L2238–L2260`)
  - `5.1` Currency/Finite/Quantum (`L2535–L2555`), `5.10–5.11` Payments & Allocations (`L2704–L2737`), `5.12–5.18` `Commission_Entries`, `Policy_Snapshots`, `Finance_Periods`, Locking Order, `ENTITY-L2868` (`L2735–L2895`)
  - `5.22` `M22` `CommissionPayrollLink` (`ENTITY-L3041`) & `POST /commission-links/reserve; /settle` (`CONTRACT-L3063`, `L3025–L3090`) + đối chiếu toàn văn [M22-HUMAN-RESOURCES.md](../../02-specs/modules/M22-HUMAN-RESOURCES.md) (`M22-F18/20/22`, `BR-H16..19`, `UC-H11..14`, `H-T33..41`, `H-O07`)
  - `9.5 U09–U22` (`L3530–L3565`), `9.10–9.12 INT10–15, CEO-U06..26` (`L3630–L3718`), `9.13–9.14 RV06–20, FA01–06` (`L3780–L3820`), `Phụ lục F DB01–DB04 / WF03` (`L4660–L4700`).
- **ADR & Contract đầu vào bắt buộc (Lớp 2 — `2-Way Graph Filtered`, đã đọc toàn văn `10/10` Contracts & `5/5` ADRs):**
  - **Contracts (`10/13`):** `C02`, `C07`, `C08`, `C09` ([M09-ALLOCATION-REFUND-EVENTS.md](../../02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md)), `C14`, `C16`, `C19`, `C20`, `C23`, `C24`. *(Ngoài phạm vi trực tiếp: `C01`, `C03`, `C13` — chỉ tra tóm tắt tại [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md)).*
  - **ADRs (`5/9`):** `ADR-002`, `ADR-003`, `ADR-004`, `ADR-005`, `ADR-009`. *(Ngoài phạm vi trực tiếp: `ADR-001`, `ADR-006`, `ADR-007`, `ADR-008` — chỉ tra tóm tắt tại `CONTRACTS-REGISTRY.md`).*
- **Ngưỡng áp dụng `INV-26..28` tại `M10`:**
  - **`INV-26` (Áp dụng đầy đủ):** Mọi sự kiện nội bộ (`M10 -> M09/M05/M18/M22/M24`) phát qua `M23-F12` (`Lane 2`) trong cùng DB transaction. Khi mở `P1` chi trả trực tiếp qua ngân hàng (`ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF` ở `SL05`), lệnh gọi ngoài chạy qua `C19` ngoài DB lock với `allow_auto_retry = false`, `lease_token` fencing CAS 3 pha + Bảng Reaper 8 nhánh; cả `M10` Direct lẫn `M22-F18` Payroll khi rơi vào `UNKNOWN_OUTCOME` đều **khóa vĩnh viễn reservation** (cấm tự nhả theo TTL hay tự chuyển tuyến chi trả `H-T38 + BR-H16`). Kiểm tra đóng kỳ `COMMISSION` với `M09-F07` không giữ DB lock chờ consumer (`FA03`).
  - **`INV-27` (Áp dụng có kiểm soát — tôn trọng Lưu trữ Kế toán & Lao động):** Toàn bộ `4` bảng `Nhóm C Append-Only` (`Commission_Entries`, `Commission_Status_Events`, `Commission_Adjustments`, `Payout_Settlement_Events`) áp `Redact-Before-Insert` (bất biến `100%`, không lưu PII tự do). `2` bảng `Nhóm A` có trường ghi chú tự do có thể lọt PII (`Commission_Disputes.description / resolution_notes`, `Payout_Batches.notes`) áp **`Lane 3 SELECT ... FOR UPDATE`** (`privacy_erasure_system_role`) + `redacted_deletion_ledger_ids uuid[]` + `pending_erasure_ledger_ids uuid[]` + dual SHA-256 (`content_sha256` gốc vs `redacted_content_sha256`), **bảo toàn `100%` số tiền, chứng từ chi trả/thuế TNCN và quyền hưởng lịch sử khi còn nghĩa vụ lưu giữ kế toán–lao động hoặc `active_legal_hold_ids[]`**.
  - **`INV-28` (Áp dụng đầy đủ):** Tách bạch ca test `200 OK` khỏi ca `409 Conflict` (đua reserve `M10` vs `M22` `H-T33`, đua post vs close kỳ `FA02`, lệch `expected_row_version`, pending watermark `FA03`) / `422` (`PendingPolicy Fail-Closed`, `SUM(share) != 1`, `FA06` tiền tệ/quantum, vượt số dư hiệu lực khi đảo) / `403` (Sales xem hoa hồng người khác, tự duyệt ngoại lệ của mình, Client Portal mở hoa hồng agency `CEO-U17`); đồng bộ nhất quán trạng thái giữa `active-task.json`, `02-specs/README.md`, `DECOMPOSITION-PLAN.md` và `WAVE-3-PLAN.md`.

---

## 3. Đầu ra Cần Hoàn thành *(Chỉ soạn tài liệu `02-specs/` ở Chặng 2 sau khi chốt Pha 2)*

- [x] **Đặc tả Module (Chặng 2 & Phiên 2 Đóng Wave):** [M10-COMMISSIONS-PAYOUTS.md](../../02-specs/modules/M10-COMMISSIONS-PAYOUTS.md) (`Reviewed (Conditional)`, đủ `6` mục chuẩn, `Implementation_Complexity`, `9` cột trace, User Flow 2 tầng `UF-M10-01..04` & bảng truy vết `5` cột, `7` tiểu mục `M10-F01..07` đủ `6` phần con, `10` bảng `ADR-004` [`SL05`: `9` bảng active theo `GM3-07`], bảng `4.5` phân quyền & masking, kiểm toán ma sát UX & biểu mẫu tại `## 5`, `CUTOVER_INFLIGHT` hoa hồng đầu kỳ tại `## 6.1`, `10` cột test matrix `Not Run` tại `## 6.2`).
- [x] **Public Contract (Chặng 2 & Phiên 2 Đóng Wave):** [M10-COMMISSION-PAYOUT-ROUTE.md](../../02-specs/contracts/M10-COMMISSION-PAYOUT-ROUTE.md) (`C10` — `Reviewed (Conditional)`).
- [x] **Change Proposal & Đồng bộ `C09 Draft` (Chặng 2 & Phiên 1 Đóng Wave):** Đã đồng bộ `C09 Draft` (`C09-P08 AcquireOpenFinancePeriodFence` chia sẻ khóa đọc `FOR KEY SHARE` trên `Finance_Periods (ledger_kind = 'COMMISSION')` & kết nối `C10-P06 QueryCommissionPeriodCloseReadiness` tại `C09-P06`) và mở/apply & archive [CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT.md) + [CR-20261122-WAVE3-BACKSYNC-CLOSING.md](../../02-specs/changes/archive/CR-20261122-WAVE3-BACKSYNC-CLOSING.md) additive cho cụm Wave 1–2 `Reviewed` (`[PENDING-BACKSYNC] = 0`; giữ nguyên khóa `SL01` & `M16 Simple Mode` tới Bước `20b`).
- [x] **Đồng bộ Kho & Đăng ký (Chặng 2 cập nhật trạng thái `Draft_Complete`):** [GAPS.md](../GAPS.md) (`GAP-M10-01..04` đủ `7` trường), [MASTER-DELTA-QUEUE.md](../MASTER-DELTA-QUEUE.md) (`MDQ-15` & `MDQ-16`), [02-specs/README.md](../../02-specs/README.md), [03-planning/README.md](../README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [WAVE-3-PLAN.md](../waves/WAVE-3-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding`) | Đọc lõi Protocol v2 + sinh/verify `context-M10.md` + đọc `10/10` Contracts & `5/5` ADRs Lớp 2 + dải dòng Master `v1.9` & `M22-HUMAN-RESOURCES.md` | `Completed` | Phiên Chặng 1 (`2026-11-22`, `context_valid: true`, `telemetry: UNKNOWN`) |
| 2 | Pha 1B (`Research`) | Lập [m10-research-20261122.md](../research/m10-research-20261122.md) đủ `12/12` chiều, `7/7` chức năng, `E01..E06`, `UF-M10-01..02`, `CUTOVER_INFLIGHT`, `Luồng C` & sổ Drift `CR-*` | `Completed` | Phiên Chặng 1 (`2026-11-22`) |
| 3 | Pha 2 (`Clarify / /grill-me`) | Trình hỏi tương tác lần lượt `BLK-M10-01..05` (`Q01..Q05`) kèm User Flow nháp & độ phức tạp `S/M/L/XL` (`PG-First SL05`) | `Completed` | Chủ dự án đã chốt **`5/5` `BLK-M10-01..05 = Option A (Recommended)`** qua `ask_question` (`2026-11-22`) |
| 4 | Pha 3 (`Author` — Chặng 2) | Soạn `M10-COMMISSIONS-PAYOUTS.md`, `C10 M10-COMMISSION-PAYOUT-ROUTE.md`, đồng bộ nhẹ `C09 Draft`, mở/apply & archive `CR-*` Wave 1–2 | `Completed` | Phiên Chặng 2 (`2026-11-22`, `[PENDING-BACKSYNC] = 0`) |
| 5 | Pha 4 (`Re-Audit & Verify` — Chặng 2) | Chạy Fresh-Context Re-Audit độc lập (`Model: "inherit"`), vá `100%` findings, chạy `--build-registry` + đủ `4` lệnh `05-tools/` | `Completed` | Subagent `e839075d-7038-4c6c-9477-8a1d869a6168` (`0 CRITICAL \| 2 HIGH \| 2 MEDIUM \| 1 LOW` -> đã vá `5/5` & vượt `5/5` lệnh `05-tools/`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

- **Nguyên tắc xử lý:** Agent liên tục thực thi toàn bộ công việc nghiên cứu & chuẩn hóa trong Chặng 1; **tuyệt đối không tự chốt nghiệp vụ Tầng 1** và không tạo spec `M10`/`C10` trước khi Chủ dự án phê duyệt `BLK-M10-01..05`.

| ID Chặn | Vấn đề / Quyết định Còn thiếu | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Điều kiện Tiếp tục | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M10-01` (`Q01`) | Ranh giới SSoT `M10` (`Policy_Snapshots` duy nhất cấm `CommissionPolicies` `DB01`, dùng chung `M09.Finance_Periods` `COMMISSION` qua khóa `FOR KEY SHARE` vs `CLOSE_PERIOD FOR UPDATE` `DB03`/`FA02–03`), phạm vi Public Contract `C10` (`Reserve/Release/Settle` cho `M22-F18` + watermark readiness cho `M09-F07`) & sync nhẹ `C09 Draft` | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 trước khi soạn `M10` & `C10` | **`Approved — Option A (Recommended) (2026-11-22)`** |
| `BLK-M10-02` (`Q02`) | Cơ chế `PendingPolicy Fail-Closed` cho `O07`, lọc sạch `4` rổ tiền (`SERVICE` vs `PRODUCTION` `PendingCostBasis`/`RV18` vs loại trừ `MEDIA`/`VAT`/`Write-off`/`InvoiceLink`/`Cutover`), làm tròn `Largest Remainder` (`DB04`/`RV09`) & **Quy tắc chống đảo trùng 2 lần** (`M09.AllocationCommittedOrReversed REVERSE` là nguồn đảo duy nhất; `RefundReservedOrConfirmed` chỉ gắn cờ `PAYOUT_HOLD_REFUND_PENDING`) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-22)`** |
| `BLK-M10-03` (`Q03`) | State Machine command-only (`Commission_Status_Events`, cấm `PATCH status` `WF03`), tách bạch **Hoa hồng cơ bản (theo tiền thực thu)** khỏi **Thưởng chất lượng / Holdback (`M10-F04`)** (thiếu CSAT/nghiệm thu giữ `PendingEvidence`, cấm mặc định `1.0` hay tự đạt sau 14 ngày `CEO-U16`), duyệt `M23-F04` (`Maker != Checker`, cấm sửa số tiền gốc) & `Commission_Disputes` chống shadow accounting | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-22)`** |
| `BLK-M10-04` (`Q04`) | Độc quyền tuyến chi trả duy nhất (`M10_DIRECT_FINANCE XOR M22_PAYROLL_ROUTE`) với `Commission_Payout_Reservations` (`H-T33`, `H-T38 + BR-H16` cho `UNKNOWN_OUTCOME` khóa vĩnh viễn cấm auto-release `INV-26`; `H-T34` cho clawback sau `Paid`/nghỉ việc), `SL05 PG-First` (`P0` UNC thủ công, tắt bank `P1` & tắt `M22` tới `SL11`), và thu hồi sau `Paid` / kỳ đóng qua `Commission_Adjustments (DEBIT)` kỳ mở (**tuyệt đối không tự trừ lương cơ bản ở `M22`** theo BLLĐ 2019 Điều `102/127.2`) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-22)`** |
| `BLK-M10-05` (`Q05`) | Phân tầng `10` bảng `ADR-004` (`6` `Nhóm A` + `4` `Nhóm C`, `SL05` active `9` bảng), `INV-27` (`Lane 3 FOR UPDATE`) tôn trọng lưu trữ kế toán–lao động, `CUTOVER_INFLIGHT` số dư hoa hồng đầu kỳ không đụng dòng tiền đầu kỳ `M09`, và gói `01` `OpenSpec CR-*` additive Wave 1–2 ở Chặng 2 (`C14/C23/C20/C24/C19`; giữ nguyên khóa `SL01` & `M16 Simple Mode` tới Bước `20b`) | `Decision` | `Chủ dự án` | Chốt phương án qua `ask_question` Pha 2 | **`Approved — Option A (Recommended) (2026-11-22)`** |
| `DEP-M10-LUONG-C` | Phản hồi Tài chính/Kế toán, Sales & Pháp chế cho [Phiếu hỏi Luồng C v2](../gates/wave3-finance-legal-questionnaire-20261118.md) (`O07`, `DEP-02`, `O02`, `O04`, `O06`) | `Dependency` | `Finance Lead + Sales Lead + Pháp chế + Chủ dự án` | Đã chốt `GM3-01` (`DEC-20261122-WAVE3-GRILL-ME`) giữ **`PendingPolicy Fail-Closed`** (`M23.Policy_Versions = DRAFT`) cho phép ký **`Reviewed (Conditional)`** toàn Wave 3; chỉ chặn `Stage-Gate` & bật tính/chi hoa hồng Live tại `SL05` | `Mitigated (Fail-Closed — Reviewed Conditional)` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

1. **Hoàn thành Chặng 1 (`Research & Clarify`):** Lập xong `M10-COMPLETION-PLAN.md` & [m10-research-20261122.md](../research/m10-research-20261122.md), hiển thị trực tiếp User Flow nháp `UF-M10-01..02`, chốt `BLK-M10-01..05` qua `ask_question`, giữ nguyên `wave3_specs.M10 = "Not_Started"`, cập nhật `03-planning/README.md`, `WAVE-3-PLAN.md`, `PROGRESS.md` và vượt đủ `5` lệnh kiểm chứng toàn kho `05-tools/` + `--verify-packet`.
2. **Hoàn thành Chặng 2 (`Draft_Complete` — phiên sau):** Bao phủ `100%` `12` owned IDs + `26` `missing_owner` (`25` thuộc/giao thoa `M10` + `1` `RV04 -> N/A M13`) + `14` ca Master/M22 đặc thù, đủ User Flow 2 tầng (`UF-M10-01..04`), `5` chuẩn BA v2, tách `10` bảng `ADR-004`, ban hành `C10`, đồng bộ nhẹ `C09 Draft`, đóng & archive sạch `CR-*` Wave 1–2 (`[PENDING-BACKSYNC] = 0`), vượt Fresh-Context Re-Audit độc lập (`Model: "inherit"`) và vượt `5/5` lệnh kiểm chứng `05-tools/` với `application_tests: "Not Run"`.
