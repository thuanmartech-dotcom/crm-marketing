# Kế hoạch hoàn thành Module M17 — Ngân sách, Quỹ Media & Kiểm soát Chi tiêu (`Budgets, Costs, Media Funding & Campaign Health`)

- **Module:** `M17` — Ngân sách, Quỹ Media & Kiểm soát Chi tiêu (`Budgets, Costs, Media Funding & Campaign Health`)
- **Wave:** `Wave 3 — Commercial, Finance & Project Backbones` (Bước `20` — Hoàn tất Chặng 1 & Chặng 2)
- **Slice đích:** `SL05` (`Project, Campaign, Budget & Cost Control`)
- **Trạng thái kế hoạch:** **`Reviewed (Conditional)`** (Đã hoàn tất 100% Chặng 1, Chặng 2 và Phiên 1–2 Đóng Wave 3 theo `DEC-20261122-WAVE3-GRILL-ME` & `OWNER-SIGNOFF-WAVE3-REVIEWED-20261122`: nâng [M17-BUDGETS-MEDIA-FUNDING.md](../../02-specs/modules/M17-BUDGETS-MEDIA-FUNDING.md) và Public Contract `C17` [M17-MEDIA-FUNDING-EVENTS.md](../../02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md) lên **`Reviewed (Conditional)`** sau Fresh-Context Re-Audit `0 CRITICAL | 0 HIGH`, áp dụng & archive [CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT.md) + [CR-20261122-WAVE3-BACKSYNC-CLOSING.md](../../02-specs/changes/archive/CR-20261122-WAVE3-BACKSYNC-CLOSING.md) với `[PENDING-BACKSYNC] = 0`; giữ `GAP-M17-01..04` / `Luồng C v2` `Fail-Closed` trên `M23.Policy_Versions = DRAFT`)
- **Chủ sở hữu đặc tả:** AI Agent (`crm-ba-spec`)
- **Cập nhật gần nhất:** `2026-11-22`

---

## 1. Con trỏ nguồn (Source Pointers — Không chép lại văn bản gốc)

- **Gói ngữ cảnh (Context Packet — Protocol v2):** `C:\Users\SONY\.gemini\antigravity\brain\fa8f6e99-3113-4d3c-9c7c-4a826c9d7748\scratch\context-M17.md` (`--verify-packet`: `context_valid: true, issues: []`; `token_telemetry.status = "UNKNOWN"`).
- **Dải dòng Master v1.9:**
  - `L1–160` (`Chương 1 — Mục tiêu, Phạm vi & Tách Rổ Tiền Agency vs Client`)
  - `L370–420` (`Chương 2 — Vai trò, Ma trận RACI & Cổng phê duyệt ngân sách/quỹ Media`)
  - `L755–815` (`Chương 3.6 — M07, M08, M09, M10 Commercial & Finance Guardrails`)
  - `L1080–1290` (`Chương 3.9–3.11 — M15 Campaign, M16 Project, 3.10.2 FR26, M17 Budgets/Costs/Media Funding/Health & M18 Analytics/Client Health`)
  - `L1500–1550` (`Chương 3.13.3–3.13.5 — Tích hợp Ads/Analytics Ingestion, Freshness & Spend Controls`)
  - `L2120–2310` (`Chương 4 — UC04, UC05, UC06, UC07, UC08, UC09, UC14, UC16`)
  - `L2760–2900` (`Chương 5.13–5.18 — ENTITY-L2767 Campaigns/Spend, ENTITY-L2771 Projects/Deliverables, ENTITY-L2775 Budgets/Budget_Lines/Budget_Adjustments, ENTITY-L2864 Invoices/Receipts/Credit_Holds, ENTITY-L2874 Finance_Periods/Media_Funding_Authorizations`)
  - `L3390–3460` (`Chương 8.2 — Khung đánh giá sức khỏe chiến dịch/khách hàng & Chống xanh giả`)
  - `L3630–3820` (`Chương 9 — INT08..30, CEO-U01..26, CMO-U01..26, CX-U01..24, RV01..20, WF-U01..FA06`)
  - `L4150–4861` (`Phụ lục kiểm toán, 4 rổ kinh tế & Bất biến đối soát kỳ tài chính`)
- **Mã yêu cầu thuộc module (`12/12` owned IDs trong `requirements.json`):** `FR26`, `M17-AC01`, `M17-AC02`, `M17-AC03`, `M17-AC04`, `M17-F01`, `M17-F02`, `M17-F03`, `M17-F04`, `M17-F05`, `M17-F06`, `M17-F07`.
- **Các `missing_owner` IDs trong `context-M17.md` (`11/11` IDs) & các ca Master giao thoa được phân loại tại `M17`:**
  - *Danh sách `11/11` `missing_owner` trong `context-M17.md`:* `CEO-U01`, `CEO-U05`, `CEO-U22`, `CMO-U16`, `CMO-U17`, `CMO-U18`, `CR08`, `CX-U11`, `DB04`, `O05`, `RV18`.
  - *Các ca Master & Entity giao thoa trực tiếp:* `ENTITY-L2775` (`Budgets`, `Budget_Lines`, `Budget_Adjustments` — `M17` nhận SSoT; `Campaigns`, `Ad_Groups`, `Campaign_Spend_Daily` giữ SSoT ở `M15`; `Projects`, `Milestones`, `Deliverables`, `Tasks`, `Time_Logs`, `Approvals` đã có SSoT ở `M16`/`M23`), `ENTITY-L2874` (`Media_Funding_Authorizations` — `M17` nhận SSoT; `Finance_Periods` giữ SSoT ở `M09`), `CMO-U12`, `CMO-U14`, `CMO-U25`, `CX-U24`, `RV19`, `INT13`, `INT16`, `FA02`, `FA03`, `FA06`, `CEO-U10`, `CEO-U17`, `CEO-U23`, `CEO-U26`, `U11`, `U12`, `WF03`, `GAP-M18-01`, `GAP-M16-06`.
- **Contracts liên quan (`02-specs/CONTRACTS-REGISTRY.md`):**
  - *Lớp 2 — Lọc Động 2 Chiều (`2-Way Graph Filtered`, đã đọc toàn văn `9/9` file gồm `C10`):*
    - [M07-QUOTE-COMMITMENT.md](../../02-specs/contracts/M07-QUOTE-COMMITMENT.md) (`C07`)
    - [M08-START-AUTHORIZATION.md](../../02-specs/contracts/M08-START-AUTHORIZATION.md) (`C08`)
    - [M09-ALLOCATION-REFUND-EVENTS.md](../../02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md) (`C09`)
    - [M10-COMMISSION-PAYOUT-ROUTE.md](../../02-specs/contracts/M10-COMMISSION-PAYOUT-ROUTE.md) (`C10`)
    - [M14-PRINCIPAL-ACCESS-DECISION.md](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md) (`C14`)
    - [M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md) (`C16`)
    - [M20-SUPPRESSION-PRIVACY-GATE.md](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`C20`)
    - [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`C23`)
    - [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`C24`)
  - *Ngoài phạm vi Lớp 2 (đã tra tóm tắt tại `CONTRACTS-REGISTRY.md` — `Read-on-Demand`):* `C01`, `C02`, `C03`, `C13`, `C19`.
  - *Contract đầu ra của `M17` (đề xuất tách ở Chặng 2 theo `Q01` / `BLK-M17-01`):* `02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md` (`C17`).
- **Invariants & ADR liên quan:**
  - [INVARIANTS.md](../../01-architecture/INVARIANTS.md): `INV-01..28` (trọng tâm `INV-02`, `INV-05`, `INV-06`, `INV-07`, `INV-10`, `INV-11`, `INV-13`, `INV-16`, `INV-17`, `INV-18`, `INV-22`, `INV-23`, `INV-24`, `INV-25`, `INV-26`, `INV-27`, `INV-28`).
  - [GLOSSARY.md](../../01-architecture/GLOSSARY.md): 4 rổ kinh tế (`Agency_Acquisition_Cost`, `Agency_Service_Economics`, `Client_Media_Pass_Through`, `Client_Business_Outcome`), `Media_Funding_Mode`, `Delivery_Auth_Status`, `Optimization_Envelope`, `Finance_Period`.
  - *ADRs Lớp 2 (đã đọc toàn văn `6/6` file):* [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md), [ADR-003](../../01-architecture/decisions/ADR-003-PERMISSION-VERSION-CACHE-AND-MODE-GOVERNANCE.md), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-006](../../01-architecture/decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md) (các `ADR-001`, `ADR-007`, `ADR-008` tra tóm tắt tại `CONTRACTS-REGISTRY.md`).
- **Tài liệu nghiên cứu (`04-research/` & `03-planning/research/`):**
  - Hồ sơ nghiên cứu Chặng 1: [m17-research-20261122.md](../../03-planning/research/m17-research-20261122.md).
  - Phiếu hỏi Tài chính & Pháp lý Luồng C: [wave3-finance-legal-questionnaire-20261118.md](../../03-planning/gates/wave3-finance-legal-questionnaire-20261118.md) (`O02`, `O04`, `DEP-02`, `O06`, `O07`, `GAP-M17-01`, `GAP-M18-01`).

---

## 2. Danh sách kiểm các mục bắt buộc (Required Sections Checklist)

| # | Mục trong `MODULE-SPEC.md` | Trạng thái | Ghi chú hoàn thiện |
| :--- | :--- | :--- | :--- |
| 1 | `## 1.3. Ranh giới Nghiệp vụ & SSoT` | `[x]` | Đã khóa tại [M17-BUDGETS-MEDIA-FUNDING.md](../../02-specs/modules/M17-BUDGETS-MEDIA-FUNDING.md) theo `BLK-M17-01`: `M17` sở hữu SSoT `10` bảng ngân sách/cam kết chi/chi thực tế/quỹ Media/sức khỏe; không lấn sân `M09` (`Finance_Periods`, `Allocations`), `M08` (`Start_Authorizations`), `M10` (`Commission_Entries`), `M15` (`Campaign_Spend_Daily`), `M16` (`Projects/Time_Entries`), `M18` (`Unit Economics P&L View`). |
| 2 | `## 2.2 / 3.0A. Luồng Trải nghiệm Người dùng (User Flow 2 tầng)` | `[x]` | Đã hoàn thiện `UF-M17-01` (Tổng quan) và `UF-M17-02..04` (Chi tiết nhánh phức tạp) kèm bảng truy vết 5 cột khớp `M17-T01..T22`. |
| 3 | `## 3.1–3.7. Yêu cầu Chức năng chi tiết (EARS)` | `[x]` | Đã đặc tả đủ `7/7` chức năng `M17-F01..07` với đủ 6 tiểu mục chuẩn và quy tắc EARS kèm nhãn `[MASTER]` / `[PROPOSED]` / `[OPEN-GAP]`. |
| 4 | `## 4.1–4.2. Mô hình Dữ liệu & Bất biến (Data Model & Invariants)` | `[x]` | Đã đặc tả đầy đủ `10` bảng (`6` bảng `Nhóm A` + `4` bảng `Nhóm C Append-Only`) tuân thủ `ADR-004` và `INV-26..28` theo `BLK-M17-05`. |
| 5 | `## 3.0B. Vòng đời Trạng thái (State Machine)` | `[x]` | Đã đặc tả 5 State Machines cho `Budgets`, `Budget_Revisions`, `Cost_Commitments`, `Media_Funding_Authorizations` và `Health_Evaluations`. |
| 6 | `## 4.4. Đặc tả Tương tác & Hợp đồng Giao diện (API/Event)` | `[x]` | Đã ban hành Public Contract `C17` ([M17-MEDIA-FUNDING-EVENTS.md](../../02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md)) gồm `7` cổng `C17-P01..P07`, `8` Published Events và `C17-T01..T12`. |
| 7 | `## 4.5. Bảo mật, Phân quyền, Ranh giới Pháp nhân & Dữ liệu nhạy cảm` | `[x]` | Đã áp dụng `C14` (`6` GUCs + `FORCE RLS`), ma trận BOPLA ẩn giá vốn/margin với `PORTAL_CLIENT` (`CEO-U17`), tách cứng 4 rổ kinh tế và `INV-26..28`. |
| 8 | `## 5. Khả năng Phục hồi, UX, Templates & Feature Flag Closure` | `[x]` | Đã khóa `FOR UPDATE NOWAIT` + `C09-P08 AcquireOpenFinancePeriodFence (ledger_kind = 'COST_BUDGET', FOR KEY SHARE)` (`GM3-04`), bảng UX Friction, Templates & Merge Variables, và `SL05 PG-First Feature Flag Closure` (`10 -> 7` bảng active theo `GM3-07`). |
| 9 | `## 4.3. Điểm Mở, Giả định & Rủi ro (Open Gaps)` | `[x]` | Đã đăng ký `GAP-M17-01..04` đủ 7 trường vào `## 4.3` và [GAPS.md](../GAPS.md) kèm khóa `Fail-Closed` cho `O02`, `O04`, `DEP-02`, `O05` (`Optimization_Envelope = 0% / 0 VND`), `GAP-M18-01`, `GAP-M16-06`. |
| 10 | `## 6.1. Chiến lược Chuyển đổi Dữ liệu (Migration & Cutover)` | `[x]` | Đã đặc tả đối soát tam giác `CUTOVER_INFLIGHT` (`M08 <-> M09 <-> M17`) khớp từng đồng (`0` lệch) và ma trận cắt gọn `10 -> 7` bảng active `SL05 PG-First` (`GM3-07`). |
| 11 | `## 6.2. Ma trận Kiểm thử Nghiệm thu (Acceptance Test Matrix)` | `[x]` | Đã lập `22` dòng test bao phủ `22` mã test `M17-T01..T22` (tách ca `200 OK` vs `409 Conflict` theo `INV-28`, `Status: Not Run`). |
| 12 | `## 2. Truy vết Yêu cầu (Requirements Traceability)` | `[x]` | Đã phủ `12/12` owned IDs + `11/11` `missing_owner` IDs + `20` ca Master giao thoa + `5` `ENTITY-L*`. |

---

## 3. Sổ đăng ký điểm nghẽn & Phụ thuộc (Blocking Register)

| Mã Blocker | Phân loại | Mô tả điểm nghẽn | Tác động nếu chưa chốt | Chủ sở hữu quyết định | Hướng xử lý | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BLK-M17-01` (`Q01`) | `Tầng 1 — Cổng hỏi Agent/PM` | Chốt ranh giới SSoT `M17`, giao thức bắt tay khóa kỳ chung với `M09.Finance_Periods` (`AcquireOpenFinancePeriodFence`) & quyết định **tách riêng Public Contract `C17` (`02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md`)** ở Chặng 2. | Không khóa được mặt cắt API/Event cho `M08`, `M09`, `M10`, `M15`, `M16`, `M18` và bước `20b` mở khóa `SL01 & M16 Simple Mode`. | Chủ dự án / PM | Đã chốt **Option A (`Recommended`)**: Tách riêng `C17` (`02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md`) ở Chặng 2 gồm `7` cổng đồng bộ + `8` domain events; `M17` sở hữu SSoT `10` bảng và dùng chung `M09.Finance_Periods` qua `C09.AcquireOpenFinancePeriodFence` (`FOR KEY SHARE`). | `Resolved (Option A — Approved 2026-11-22)` |
| `BLK-M17-02` (`Q02`) | `Tầng 1 — Cổng hỏi Agent/PM` | Chốt quy tắc tách cứng **4 rổ kinh tế** (`GLOSSARY.md`), công thức bất biến **Cấn trừ Cam kết chi (`Commitment Relief`)** (`M17-AC01`, `CEO-U22`, `CMO-U16`: `Commitment 100 -> Actual 40 => OutstandingCommitment 60, Total = 100`), tách `ETC`/`Contingency` không trừ trùng, xử lý thiếu cost = `'UNKNOWN'` (`CEO-U01`) và bất biến snapshot giá vốn kỳ đã chốt (`M17-AC04`, `CMO-U17`, `RV18`). | Rủi ro trừ trùng ngân sách (`100 + 40 = 140`), trộn tiền Media `300` của khách vào `CAC = 20` của Agency (`CMO-U18`), hoặc sửa giá vốn hồi tố làm nhảy số kỳ đã khóa. | Chủ dự án / PM | Đã chốt **Option A (`Recommended`)**: Tách cứng 4 rổ kinh tế + kiểm `(currency_code, tax_basis)`; thực thi `Commitment Relief` nguyên tử trong 1 transaction; khi hủy chỉ giải phóng `unfulfilled_releasable_amount`; tách `uncommitted_etc_amount`; thiếu giá vốn gán `'UNKNOWN'` (cấm điền `0`); đóng băng `cost_rate_snapshot_json` ở kỳ đã chốt và ghi true-up `RV18` vào kỳ `OPEN`. | `Resolved (Option A — Approved 2026-11-22)` |
| `BLK-M17-03` (`Q03`) | `Tầng 1 — Cổng hỏi Agent/PM` | Chốt máy trạng thái & rào chắn **`Media_Funding_Authorizations` (`M17-F05`, `M17-AC02`, `CEO-U05`, `CR08`, `INT16`)**: khóa chặt theo `(buyer_account_id, contract_id, order_id, order_line_id = MEDIA_PASS_THROUGH, currency_code)` chống dùng tiền Khách A chi cho Khách B, `Fail-Closed` khi `O02/O04` còn `DRAFT`, và cơ chế cảnh báo/tạo Task dừng chiến dịch ngoài kênh (`C16`) khi spend chạm cap hoặc `STALE` (vì nút CRM không tự pause Ads Manager bên ngoài ở `SL05 P0`). | Rủi ro ứng tiền chùa khi `CREATIVE_ONLY_NO_MEDIA`, lấy cọc khách A chi Ads cho khách B, hoặc hiểu lầm nút pause trong CRM đã tắt chiến dịch thật trên Meta/Google. | Chủ dự án / PM | Đã chốt **Option A (`Recommended`)**: Khóa định danh 5 tầng theo đúng `(legal_entity_id, buyer_account_id/contact_id, contract_id, order_id, order_line_id = MEDIA_PASS_THROUGH, currency_code)` từ phân bổ thực thu `M09`; chặn khi `M08` là `CREATIVE_ONLY_NO_MEDIA`; khóa `Fail-Closed` khi `O02/O04` còn `DRAFT`; khi chạm cap/spend `STALE`/khách đòi hoàn tiền (`CEO-U05`) thì chuyển `SUSPENDED`, đóng băng phần `Actual + Irrevocable_Committed` và gọi `C16` tạo Task khẩn bắt buộc `AdOps` nộp bằng chứng dừng kênh ngoài (`CLEAN`). | `Resolved (Option A — Approved 2026-11-22)` |
| `BLK-M17-04` (`Q04`) | `Tầng 1 — Cổng hỏi Agent/PM` | Chốt cơ chế **Vector Sức khỏe 4 Chiều (`M17-F06`, `M17-AC03`, `RV19`, `CMO-U25`, `CX-U24`, `GAP-M18-01`)** chống "xanh giả" (`composite_health_score = NULL` khi `GAP-M18-01` `DRAFT`, ép `UNKNOWN/DEGRADED_STALE` khi thiếu nguồn/quá hạn `freshness_ttl`/`coverage_ratio` thấp, kiểm đúng hướng CPL và khử trùng theo `incident_group_key`) cùng quy trình **Điều chỉnh Ngân sách (`M17-F07`, `CMO-U12`, `CX-U11`, `GAP-M16-06`)** trong/ngoài `Optimization_Envelope`. | Rủi ro báo sức khỏe xanh giả kích hoạt Upsell sai trên khách sắp rời bỏ, hoặc bắt duyệt lại mọi tinh chỉnh nhỏ trong envelope / cho sửa ngân sách làm mất baseline. | Chủ dự án / PM | Đã chốt **Option A (`Recommended`)**: Lưu Vector 4 chiều độc lập; khóa `composite_health_score = NULL` khi `GAP-M18-01` còn `DRAFT`; ép `UNKNOWN/DEGRADED_STALE` (cấm báo `HEALTHY` & cấm gợi ý Upsell) khi quá hạn `freshness_ttl` hoặc `coverage_ratio < ngưỡng`; kiểm đúng `metric_polarity` và khử trùng theo `incident_group_key`; cho phép tinh chỉnh trong `Optimization_Envelope` (`net_delta=0`, cùng rổ, ghi `Budget_Adjustments`) và bắt buộc tạo `Budget_Revisions N+1` qua `M23-F04` khi vượt envelope hoặc có `Project CR`. | `Resolved (Option A — Approved 2026-11-22)` |
| `BLK-M17-05` (`Q05`) | `Tầng 1 — Cổng hỏi Agent/PM` | Chốt phân tầng **`10` bảng dữ liệu `M17`** theo `ADR-004` (`6` bảng `Nhóm A` + `4` bảng `Nhóm C Append-Only`) tuân thủ `INV-26..28`, quy trình **`CUTOVER_INFLIGHT`** nạp ngân sách/quỹ Media đang chạy dở lúc Go-Live khớp với `M09`, và danh mục **`01` `OpenSpec CR-*` additive** cập nhật Wave 1–2 (`C14/M14`, `C23/M23`, `C20/M20`, `C24/M24`) + đồng bộ nhẹ `C08/C09 Draft` ở Chặng 2. | Không có danh mục bảng chuẩn `1 bảng = 1 dòng` cho checker `verify_module_spec.py`, lệch số dư quỹ Media lúc Go-Live hoặc thiếu contract governance ở Chặng 2. | Chủ dự án / PM | Đã chốt **Option A (`Recommended`)**: Chốt `10` bảng chuẩn `ADR-004` (`6` bảng `Nhóm A` + `4` bảng `Nhóm C Append-Only`); quy trình `CUTOVER_INFLIGHT` (`CUTOVER_DRY_RUN -> CUTOVER_COMMIT`) khớp từng đồng với `M09`; mở `01` `OpenSpec CR-*` additive (`CR-W3-M17-CONTRACT-GOVERNANCE-SYNC`) ở Chặng 2 cho `C14/M14`, `C23/M23`, `C20/M20`, `C24/M24` (+ sync nhẹ `C08/C09 Draft`). | `Resolved (Option A — Approved 2026-11-22)` |
| `DEP-M17-LUONG-C` | `Tầng 2 — GAP Tham số Chính sách (Luồng C v2)` | Các tham số tài chính/vận hành chờ CFO/CMO/COO điền tại [wave3-finance-legal-questionnaire-20261118.md](../../03-planning/gates/wave3-finance-legal-questionnaire-20261118.md): `GAP-M17-01` (`O02/O04` chính sách tín dụng Media trả sau & SLA Kill-Switch), `GAP-M17-02` (`O05` biên độ `%` `Optimization_Envelope = 0% / 0 VND` Fail-Closed), `GAP-M17-03` <-> `GAP-M18-01` (trọng số/cửa sổ sức khỏe 4 chiều), `GAP-M17-04` (`DEP-02` ngưỡng cảnh báo overrun & dung sai write-off). | Đã chốt `GM3-01` & `GM3-05` giữ `Fail-Closed` qua `M23.Policy_Versions = DRAFT` cho phép ký **`Reviewed (Conditional)`**; chỉ chặn kích hoạt Live tại `Stage-Gate SL05`. | CFO / CMO / COO (`Luồng C v2`) | Ghi nhận `[OPEN-GAP]` tại `## 4.3` của spec `M17` kèm cơ chế `Fail-Closed`. | `Mitigated (Fail-Closed — Reviewed Conditional)` |

---

## 4. Tiêu chí nghiệm thu cổng (Exit Criteria)

### 4.1. Cổng hoàn thành Chặng 1 (Research & `/grill-me` — Phiên hiện tại)
- [x] Đã chạy `build_module_context.py --module M17` và `--verify-packet` hợp lệ (`context_valid: true, issues: []`).
- [x] Đã đọc toàn văn `8/8` Contracts Lớp 2, `6/6` ADRs Lớp 2 và các dải dòng Master `v1.9` liên quan.
- [x] Đã khảo sát `6` bằng chứng thực tế (`E01..E06`) và lập hồ sơ nghiên cứu [m17-research-20261122.md](../../03-planning/research/m17-research-20261122.md) bao phủ đủ `12/12` chiều `D01..D12`, `7/7` chức năng `M17-F01..07`, `12/12` owned IDs + `11/11` `missing_owner` IDs, User Flow 2 tầng nháp (`UF-M17-01..02`), sổ Backward Drift `CR-*` và `14` kịch bản nghiệm thu dự kiến (`Actual: Not Run`).
- [x] Trình Chủ dự án chốt `5` câu hỏi chặn `Q01..Q05` (`BLK-M17-01..05`) qua `ask_question` (đã duyệt 100% Option A ngày `2026-11-22`).
- [x] Cập nhật phán quyết vào `M17-COMPLETION-PLAN.md`, `m17-research-20261122.md`, `03-planning/README.md`, `WAVE-3-PLAN.md`, `PROGRESS.md` và vượt qua 100% 5 lệnh kiểm chứng toàn kho `05-tools/` (chưa tạo file spec `02-specs/modules/M17-*.md` hay `02-specs/contracts/M17-*.md` ở Chặng 1).

### 4.2. Cổng hoàn thành Chặng 2 (Authoring `M17`, `C17`, `CR-*` & Verify — Đã hoàn tất `2026-11-22`)
- [x] `python 05-tools/verify_module_spec.py --file 02-specs/modules/M17-BUDGETS-MEDIA-FUNDING.md` trả về `0` lỗi (`passed = true`).
- [x] Đã tạo Public Contract [02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md](../../02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md) (`C17`) và mở/apply/archive [CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT.md) (`CR-W3-M17-CONTRACT-GOVERNANCE-SYNC`) additive cho Wave 1–2 (`C14/M14`, `C23/M23`, `C20/M20`, `C24/M24`) + đồng bộ nhẹ `C08/C09 Draft` với `[PENDING-BACKSYNC] = 0`.
- [x] Toàn bộ `12/12` owned IDs (`FR26`, `M17-AC01..04`, `M17-F01..07`) và `11/11` `missing_owner` IDs có mặt trong `## 2`, `## 3` và `## 6.2` của spec `M17`.
- [x] Mọi bảng trong `## 4.1–4.2` đều tuân thủ `ADR-004` + `INV-26..28`.
- [x] User Flow 2 tầng (`UF-M17-01..04`) đầy đủ sơ đồ Mermaid, phân vai & Non-Disclosure, bảng truy vết khớp mã `M17-T01..T22` tại `## 6.2`.
- [x] Mọi kịch bản trong `## 6.2` giữ trạng thái `Not Run`.
- [x] Chạy đủ 5 lệnh kiểm chứng toàn kho `05-tools/` xanh 100% (`0` lỗi), sẵn sàng cho kiểm toán tổng Wave 3 (`wave-audit -> /grill-me -> Reviewed`).
