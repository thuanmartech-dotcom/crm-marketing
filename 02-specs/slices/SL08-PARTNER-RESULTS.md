# SL08 — Kết quả Kinh doanh Đối tác (`MVP Thin-Slice P0: NONE / SUMMARY / FILE CSV`) & Hợp nhất Bề mặt Portal B2B (`M05`, `M15`)

> **Tuyên bố Trạng thái (`Documentation-Only`):** Đặc tả lát cắt triển khai `SL08` thuộc `Wave 6 — Bước 22 (Đợt 22B)` (`Status: Reviewed (Conditional)`), nâng chuẩn từ đặc tả legacy `SL08` và truy vết trực tiếp về [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (**`Master v2.0`**, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), đồng bộ `1:1` với các đặc tả đã khóa `Reviewed` / `Reviewed (Conditional)`: [M21](../modules/M21-PARTNER-BUSINESS-RESULTS.md), [C21](../contracts/M21-PARTNER-RESULTS-EVENTS.md), [M05](../modules/M05-REFERRAL-LOYALTY.md) *(làn UI `PORTAL_CLIENT`)*, [C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md), [M15](../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md) *(làn UI `PORTAL_CLIENT_DIRECT`)*, [C15](../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md), [M14](../modules/M14-ORG-ACCESS-DELEGATION.md), [M16](../modules/M16-WORK-PROJECTS-TASK-CORE.md), [M18](../modules/M18-BI-REPORTING-EXPANSION.md), [M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) và [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md). **Phạm vi ghi ứng dụng:** `application_write_scope: null` (chưa sinh mã nguồn, SQL migration hay chạy kiểm thử phần mềm); toàn bộ ca kiểm thử hiện ở trạng thái **`application_tests: Not Run`**. Oracle [partner-results-fixture.json](../../03-planning/evidence/partner-results-fixture.json) chỉ là oracle thiết kế, không phải dữ liệu đối tác hay chứng nhận quyền API Pancake (`INV-16`, `BR-P20`).

---

## 1. Manifest

| Hạng mục | Giá trị Chuẩn hóa (`Wave 6 Bước 22 — Đợt 22B`) |
|---|---|
| **Slice ID & Tên** | `SL08` — Kết quả Kinh doanh Đối tác (`MVP Thin-Slice P0: NONE / SUMMARY / FILE CSV`) & Hợp nhất Bề mặt Portal B2B (`M05 PORTAL_CLIENT` Referral & `M15 PORTAL_CLIENT_DIRECT` Aspect Sign-off) |
| **Baseline** | [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` — Mục `2.6`, `3.15`, `4.24`, `5.21`, `6.7`, `7.8`, `8.6`, `9.17`, `A.8`, `S07`, `H.1`, `Phụ lục I`, `Phụ lục J`) |
| **Status** | `Reviewed (Conditional)` |
| **Approved_Scope** | `Wave 6 Step 22 SL08 Partner Business Results MVP Thin-Slice P0 (NONE/SUMMARY/FILE CSV, 12 M21 Tables, 4 Flags OFF per GM6-21-02) + Unified /portal/* for M05 Referral & M15 Aspect Sign-off (0 new tables; P-O01..08 Fail-Closed pending wave6-partner-hrm-questionnaire-20261206.md)` |
| **Approved_By** | `Chủ dự án (Project Owner)` |
| **Decision_Ref** | `DEC-20261216-WAVE6-STEP22-GRILL-ME (GM6-22-01..05); OWNER-SIGNOFF-WAVE6-STEP22-SLICES-20261216; DEC-20261206-WAVE6-STEP21-GRILL-ME (GM6-21-02)` |
| **Approved_At** | `2026-12-16` |
| **Decision_Basis** | `DEC-20261206-WAVE6-STEP21-GRILL-ME` (`GM6-21-01`, `GM6-21-02`, `GM6-21-04`, `GM6-21-05`, `GM6-21-06`, `GM6-21-07`), `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`, `DEC-20261205-STEP20B1-GRILL-ME` (`ADR-010`, `UX-IA-DESIGN-SYSTEM`), `DEC-20261205-WAVE5-GRILL-ME` (`GM5-08`), `DEC-20261123-WAVE4-GRILL-ME` (`GM4-06`) |
| **Phụ thuộc Lát cắt Trước** | **Định vị độc lập của `SL08`:** `SL08` là ID ổn định, **không bắt buộc chờ `SL07A`/`SL07B` mới triển khai phần lõi `M21`**; có thể chạy ngay sau foundation tối thiểu về quyền/metrics/assets ([SL00](SL00-SHARED-KERNEL-FOUNDATION.md), [SL01](SL01-INTERNAL-WORK.md), [SL03](SL03-LEAD-DEAL-APPOINTMENT.md) `M02` Lead B2C + `M18` lõi, [SL04](SL04-QUOTE-CONTRACT-CAMPAIGN-CX.md) `M08` Workspace Grants & `M15`). Riêng `2` làn UI Portal hợp nhất kích hoạt tương ứng theo module nguồn (`M15` từ `SL04`, `M05` từ `SL07A`), không yêu cầu hoàn thành toàn bộ agency trước. |
| **Module Chủ quản & Phối hợp** | **Chủ quản trực tiếp:** [M21-PARTNER-BUSINESS-RESULTS.md](../modules/M21-PARTNER-BUSINESS-RESULTS.md) (`12` bảng). **Hợp nhất bề mặt `/portal/*` (`0` bảng mới):** [M05-REFERRAL-LOYALTY.md](../modules/M05-REFERRAL-LOYALTY.md) (`PORTAL_CLIENT` Referral UI `GM5-08`) & [M15-BRIEF-STRATEGY-IMC-LAUNCH.md](../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md) (`PORTAL_CLIENT_DIRECT` Aspect Sign-off `GM4-06`). **Phối hợp nền tảng & liên miền:** [M02](../modules/M02-LEAD-DEAL-PIPELINE.md), [M08](../modules/M08-CONTRACTS-ONBOARDING.md), [M14](../modules/M14-ORG-ACCESS-DELEGATION.md) (`FR41`, `PORTAL_CLIENT` Write Port, `M14-F06`), [M16](../modules/M16-WORK-PROJECTS-TASK-CORE.md), [M17](../modules/M17-BUDGETS-MEDIA-FUNDING.md), [M18](../modules/M18-BI-REPORTING-EXPANSION.md), [M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) |
| **Public Contracts & ADRs** | [C21](../contracts/M21-PARTNER-RESULTS-EVENTS.md), [C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md), [C15](../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md), [C08](../contracts/M08-START-AUTHORIZATION.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C16](../contracts/M16-TASK-CORE-COMMANDS.md), [C17](../contracts/M17-MEDIA-FUNDING-EVENTS.md), [C18](../contracts/M18-METRIC-FACTS-EXPORT.md), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md); [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..28`, trọng tâm `INV-17..21`, `INV-26..28`), [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md)..[ADR-007](../../01-architecture/decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) |
| **Quy mô Bảng PG-First** | **`12` bảng `M21`** (`6 Nhóm A` + `3 Nhóm A Content-Immutable INV-27` + `3 Nhóm C Append-Only`; trong đó `Partner_Order_Snapshots` khóa `OFF` ở `P0`; **`0` bảng mới thêm** cho `2` luồng Portal `M05`/`M15`) trên `1` cụm Managed PostgreSQL `16` duy nhất; khớp [RAID.md](../../03-planning/RAID.md) `ASM-SZ-10` (`347` bảng toàn kho `24/24` module) |
| **Capability Flags** | **Active (`ON` cuốn chiếu `SL08 P0`):** `ENABLE_M21_CORE_P0 = ON` (`NONE / SUMMARY / Reconcile / Report / Revoke / Export`), `ENABLE_M21_FILE_IMPORT_P0 = ON` (`FILE CSV`). **Khóa cứng `OFF` mặc định (`GM6-21-02`, `422 CAPABILITY_DISABLED`):** `ENABLE_M21_FILE_XLSX_P0 = OFF`, `ENABLE_M21_API_READ_P1 = OFF` *(cùng `FLAG_M21_PANCAKE_SYNC = OFF` tại `M19`)*, `ENABLE_M21_ORDER_DRILLDOWN_P1 = OFF`, `ENABLE_M21_EXCEPTION_TASK_P0 = OFF` *(AM vẫn tạo thủ công có `business_key`)*. Mở rộng bề mặt `/portal/*` cho `M05 PORTAL_CLIENT` (`GM5-08`) & `M15 PORTAL_CLIENT_DIRECT` (`GM4-06`) theo `Contract_Workspace_Grants` |
| **Tuyên bố Kiểm chứng** | `Documentation-Only` (`application_write_scope: null`, `Build: N/A (Docs-Only)`, `Actual: Not Run / No Repo`, `application_tests: Not Run`) |

---

## 2. Phạm vi, Ranh giới SSoT & Feature Flag Closure

### 2.1. Giá trị Nghiệp vụ, Định vị Độc lập & Ranh giới Sở hữu (`SSoT`)

1. **Giá trị kinh doanh `MVP Thin-Slice P0` (`NONE + SUMMARY + FILE CSV` — `GM6-21-02`):**
   - Cho phép đội AM và vận hành quản lý trọn vẹn dịch vụ đối tác dù đối tác **không cấp API** (`NONE` hợp lệ `100%`, không cần credential, metric value hay buyer PII); khi đối tác cung cấp số liệu tổng hợp (`SUMMARY`) hoặc tệp CSV hợp lệ (`FILE`), hệ thống đối soát đa nguồn không cộng trùng và phát hành báo cáo đóng băng bất biến có đủ nhãn `provenance / verification / coverage / freshness`. Pancake và hệ thống phía đối tác tiếp tục giữ vận hành đơn hàng/tồn kho — `M21` tuyệt đối không biến thành OMS.
   - **Định vị độc lập của `SL08`:** Không bắt buộc chờ `SL07A`/`SL07B` mới xây phần lõi `M21`; chỉ cần nền tảng quyền/metrics/assets tối thiểu (`SL00/SL01/SL03/SL04`) và phối hợp Lead B2C (`M02`). Không cần tài khoản API Pancake để khởi động `NONE / SUMMARY / FILE (CSV)`; **cấm xây dummy connector** chỉ để UI hiển thị `Active`, và **cấm mở API qua direct job hoặc endpoint** dù UI đã ẩn (`BR-P20`).
2. **Các Ranh giới SSoT Tuyệt đối (`INV-17..21`, `INV-26..28`, `GM6-21-02`, `GM5-08`, `GM4-06`):**
   - **Tách cứng `Scope 4` khỏi `Scope 1/2/3` (`INV-18`, `BR-P01`, `CR04`):** Đơn hàng/GMV shop đối tác (`M21`) thuộc `CLIENT` scope; tuyệt đối cấm cộng GMV vào doanh thu/AR Agency (`M09`), cấm sinh `M01.Contacts` / `M02.Leads` giả từ người mua đối tác, và cấm dùng kết quả đối tác chưa được phê duyệt để tính phí hay hoa hồng (`M10`, `P-O08`).
   - **Trung thực Thiếu Dữ liệu & Một Nguồn Hiệu lực (`INV-17`, `INV-19`, `INV-20`):** `NONE` trả `NOT_APPLICABLE_PARTNER_NONE` qua `C21-P01` để `M08/M15/M17/M18` không báo lỗi hay phạt điểm sức khỏe (`U08`); thiếu dữ liệu hoặc mẫu số `= 0` luôn trả `NULL / Unavailable`, cấm hiển thị `0` hay `0%`; mỗi phân vùng `(shop, period, grain, currency, basis)` chỉ chọn **duy nhất `1` nguồn hiệu lực** (`INV-20`, cấm cộng `SUMMARY + FILE + API_READ`); báo cáo `Partner_Report_Snapshots` đã `PUBLISHED` bất biến `100%` — sửa sai luôn phát hành bản `correction` mới (`supersedes_id`).
   - **Tách Grant khỏi Credential & Thu hồi Tức thì (`BR-P02`, `BR-P03`, `INV-21`):** Quyền chia sẻ (`Partner_Data_Profiles`) tách khỏi secret/token (`M19`); mọi truy vấn/import/commit/publish kiểm quyền hiện hành; khi `revoke` chặn ngay truy cập/fetch/commit mới trước khi chạy cleanup theo retention/`Legal_Hold` (không đợi purge xong mới thu hồi).
   - **Hợp nhất `2` Làn UI Portal B2B vào `/portal/*` tại `SL08` (`0` bảng mới thêm):**
     - **`M05 PORTAL_CLIENT` Referral UI (`GM5-08`):** Mở giao diện giới thiệu trên `/portal/*` đồng bộ `M07/M15` sau pha `SL07A AGENCY-Only`. Khóa cứng `bopla_projection_tier = 'PORTAL_REFERRER_NON_DISCLOSURE'` trên `C05-P01`: ánh xạ đồng nhất `PENDING_VERIFICATION | DISPUTED | PENDING_POLICY_FAIL_CLOSED -> UNDER_REVIEW`, chỉ `REJECTED -> NOT_ELIGIBLE_PER_PROGRAM_POLICY`; ẩn `100%` tên Sales, giá trị Deal/Hợp đồng và lý do nội bộ bên mua; mọi truy vấn `PORTAL_CLIENT` vào `Referral_Payout_Batches` hay `Referral_Disputes` nội bộ trả cứng `404 RESOURCE_NOT_FOUND_OR_DENIED`; khi `PORTAL_CLIENT` gửi `C05-P02`, server tự resolve `(agency_workspace_id, branch_id, business_line_id)` và chuyển ngữ cảnh sang `M05 SERVICE_PRINCIPAL` trước khi gọi `C01-P01`/`C02-P01`.
     - **`M15 PORTAL_CLIENT_DIRECT` Aspect Sign-off UI (`GM4-06`):** Mở làn khách hàng tự ký duyệt khía cạnh chiến dịch trên `C15-P04 RecordCampaignAspectDecision` đi qua `PORTAL_CLIENT SECURITY DEFINER` Write Port (kiểm `published_to_client_workspace_id == workspace_id`, `M14.Contract_Workspace_Grants` khớp `CAMPAIGN_ASPECT_APPROVAL`, `actor_principal_id` thuộc `authorized_client_approvers[]`, và khóa CAS `expected_aspect_sha256` — lệch trả `409 ASPECT_HASH_CHANGED_SINCE_REVIEW` `U19`); `C15-P01` cắt sạch `AGENCY_OWN_ACQUISITION`, `total_planned_production_amount` và chi phí nội bộ `AGENCY_SERVICE_ECONOMICS` (`O06 = AGGREGATE_ONLY`, `BOPLA` `CEO-U17`).

### 2.2. Ma trận Chức năng & Phủ Đầy đủ Mã ID Master (`101` Owned IDs + `7` `missing_owner` + Portal `M05/M15`)

| Miền / Module | `In-Scope SL08 P0` (Chức năng & Mã Master kích hoạt) | `Gated tại SL08 P0` (Cờ `OFF` / Policy `DRAFT` `Fail-Closed`) | `Deferred` (`SL08 P1` có điều kiện) |
|---|---|---|---|
| **`M21` Core & Ingestion (`FR41`)** | `M21-F01` (Hồ sơ đối tác), `M21-F02` (Phê duyệt scope/grant & thu hồi), `M21-F03` (`NONE` — `Unavailable != 0`), `M21-F04` (`SUMMARY` staged/confirm/correction), `M21-F05` (`FILE CSV` quét `SEC03`, dry-run, preview lỗi, commit nguyên tử `Lane 3`), `M21-F07` (Namespace & mapping trạng thái bán/hoàn, crosswalk `PROPOSED`), `M21-F08` (Đối soát `1` nguồn hiệu lực `INV-20`), `M21-F09` (Attribution `CONFIRMED/INFERRED/UNKNOWN`, `SUM <= 1.0`), `M21-F10` (`Partner_Report_Snapshots` bất biến & correction), `M21-F13` (Revoke tức thì, retention/hold, `INV-27`, bàn giao `C21-P02`), `M21-F14` (Export `INV-24` qua `M23-F07 -> M24-F08 -> SEC03`, CSV formula safety & DR restore). **Đủ `101/101` owned IDs:** `FR41`, `M21-F01`..`M21-F14`, `BR-P01`, `BR-P02`, `BR-P03`, `BR-P04`, `BR-P05`, `BR-P06`, `BR-P07`, `BR-P08`, `BR-P09`, `BR-P10`, `BR-P11`, `BR-P12`, `BR-P13`, `BR-P14`, `BR-P15`, `BR-P16`, `BR-P17`, `BR-P18`, `BR-P19`, `BR-P20`, `UC-P01`, `UC-P02`, `UC-P03`, `UC-P04`, `UC-P05`, `UC-P06`, `UC-P07`, `UC-P08`, `UC-P09`, `UC-P10`, `P-NFR01`, `P-NFR02`, `P-NFR03`, `P-NFR04`, `P-NFR05`, `P-NFR06`, `P-NFR07`, `P-NFR08`, `P-O01`..`P-O08`, `P-T01`..`P-T40` (+ `P-T41..42`) & **`7` `missing_owner`**: `CEO-U26`, `CMO-U22`, `CR04`, `INT18`, `OC09`, `U08`, `U18`. | Khóa cứng **`4` cờ `OFF` (`GM6-21-02`)**: `ENABLE_M21_FILE_XLSX_P0 = OFF`, `ENABLE_M21_API_READ_P1 = OFF` (`FLAG_M21_PANCAKE_SYNC = OFF`), `ENABLE_M21_ORDER_DRILLDOWN_P1 = OFF`, `ENABLE_M21_EXCEPTION_TASK_P0 = OFF` (`M21-F12` chỉ tự tạo khi rule `P-O08` bật; AM vẫn tạo thủ công có `business_key`). Tham số `P-O01..08` khóa `DRAFT Fail-Closed` (`O06 = AGGREGATE_ONLY`, `P-O01` PoC `<= 5.000` đơn/tháng; `[OPEN-GAP: P-O01, P-O02, P-O03, P-O04, P-O05, P-O06, P-O07, P-O08]`). | **`SL08 P1` có điều kiện:** `M21-F06` (`API_READ` qua `M19 READ_ONLY_PARTNER_SYNC` sau PoC `P-O03` / `GAP-M19-10`), `M21-F11` (`Order Drill-down` trên `Partner_Order_Snapshots` sau DPA `O06` / `GAP-M08-03`), `FILE XLSX` sau khi pin parser & chốt `P-O05`. |
| **`M05` Portal (`GM5-08`)** | Mở giao diện `PORTAL_CLIENT` Referral trên `/portal/*` (`C05-P01`, `C05-P02` qua `M05 SERVICE_PRINCIPAL`), khóa `bopla_projection_tier = 'PORTAL_REFERRER_NON_DISCLOSURE'` (`DISPUTED -> UNDER_REVIEW`, `REJECTED -> NOT_ELIGIBLE_PER_PROGRAM_POLICY`, `404` trên `Referral_Payout_Batches` & `Referral_Disputes`). | Giữ nguyên `GAP-M05-01/02/03` (`PENDING_POLICY_FAIL_CLOSED`, `ENABLE_M05_LOYALTY_POINTS_P2 = OFF`, `ENABLE_M05_ADVOCATE_REVIEWS_P2 = OFF`). | `Loyalty Points P2` & `Advocate Reviews P2` (`Post-SL07`). |
| **`M15` Portal (`GM4-06`)** | Mở làn UI `PORTAL_CLIENT_DIRECT` trên `/portal/*` gọi `C15-P04 RecordCampaignAspectDecision` qua `PORTAL_CLIENT SECURITY DEFINER` Write Port (`Contract_Workspace_Grants` `CAMPAIGN_ASPECT_APPROVAL`, `authorized_client_approvers[]`, `expected_aspect_sha256` `U19`) & `C15-P01` cắt sạch `AGENCY_OWN_ACQUISITION` và `total_planned_production_amount`. | Giữ nguyên khóa `GAP-M15-02` (ma trận duyệt ngoại lệ `M23-F04`) & `O06 = AGGREGATE_ONLY`. | Không mở rộng sang chỉnh sửa chiến dịch trực tiếp từ Portal. |
| **`M14` & `M18` Phối hợp** | `M14` (`FR41`, `PORTAL_CLIENT SECURITY DEFINER` Write Port kiểm `actor_id == app.current_principal_id`, thu hồi tức thì `Contract_Workspace_Grants` khi nhận `M21.PartnerSharingRevoked`, `C14-P06 -> C21-P02` Offboarding `2` pha); `M18` tiêu thụ `5` sự kiện `M21.*` vào `Scope 4`, công nhận `M21 = NONE` (`INV-17`), chọn `1` nguồn (`INV-20`). | Giữ nguyên `O06 = AGGREGATE_ONLY` (`[OPEN-GAP: GAP-M14-02, GAP-M08-03]`) & `composite_health_score = NULL` (`[OPEN-GAP: GAP-M17-03, GAP-M18-01]`). | Mở `SCOPED_PII_WITH_DPA` chỉ khi có DPA `ACTIVE` & `CR-*`. |

### 2.3. Feature Flag Closure, `Safe Default PoC` & Chính sách `Fail-Closed`

1. **Đóng kín `100%` `4` cờ `OFF` tại `SL08 P0` (`BR-P20`, `GM6-21-02`, `RV20`):** Gọi trực tiếp bất kỳ API, worker job hay export thuộc `ENABLE_M21_FILE_XLSX_P0 = OFF`, `ENABLE_M21_API_READ_P1 = OFF` (`FLAG_M21_PANCAKE_SYNC = OFF`), `ENABLE_M21_ORDER_DRILLDOWN_P1 = OFF`, hoặc auto-create của `ENABLE_M21_EXCEPTION_TASK_P0 = OFF` đều phải trả cứng **`422 CAPABILITY_DISABLED`** (`P-T16`, `P-T31`) và ẩn `100%` nút/tab trên DOM `/app/reports` & `/portal/*`. Riêng khi `ENABLE_M21_API_READ_P1` được mở ở `P1`, adapter `M19 READ_ONLY_PARTNER_SYNC` tiếp tục khóa cứng `422 READ_ONLY_ADAPTER_WRITE_FORBIDDEN` (`INV-21`, `P-T17`).
2. **Rào chắn `Fail-Closed` & `Safe Default PoC` Trọng yếu:**
   - **`P-O01` PoC Sizing (`ADR-010`):** Giữ giả định tạm `<= 5.000` đơn/tháng (`~67–167` đơn/ngày) chỉ để kiểm tải PoC `20 MiB / 50.000` dòng trên `worker_lane3_pool` (`max = 6`, tự giãn về `25%` khi `Lane 1 > 500ms`); không cam kết QPS hay sizing production.
   - **Tắt Auto-Task khi `HISTORICAL_CUTOVER` (`BR-P10`, `OC09`):** Nạp file lịch sử gắn `source_intake_mode = 'HISTORICAL_CUTOVER'` tự động khóa `100%` tự động tạo task `M21-F12` và chiến dịch live chống bão task.
   - **Khóa cứng `O06 = AGGREGATE_ONLY` & Chống rò Portal:** `Partner_Order_Snapshots.buyer_display_ref = NULL` mặc định; toàn bộ `/portal/*` khóa `404 RESOURCE_NOT_FOUND_OR_DENIED` đối với `/app/*`, `M06`, `M22`, `M23`, `Ctrl+K`, dữ liệu đối tác khác (`P-T02`) và bảng nội bộ `M05`/`M15`.
   - **Cấm tự tính hoa hồng & Cấm tự chấp nhận đối soát:** Thiếu `tolerance_policy_version = ACTIVE` (`P-O04`) giữ `Partner_Reconciliation_Cases = REVIEW_REQUIRED`; `P-O08` cấm dùng outcome đối tác chưa duyệt tính phí `M09` hay hoa hồng `M10`.

---

## 3. Luồng Nghiệp vụ End-to-End, Hành trình Người dùng & Tích hợp Liên Module

### 3.1. Sơ đồ Hành trình Người dùng End-to-End (`UF-SL08-01`)

Sơ đồ dưới đây bao quát toàn trình `SL08`: thiết lập hồ sơ `NONE` vs `SUMMARY -> FILE (CSV)` với đối soát `INV-20`, phát hành `Partner_Report_Snapshots` + `correction` + `revoke` tức thì, cùng `2` luồng Portal B2B hợp nhất (`M05` Non-Disclosure & `M15 PORTAL_CLIENT_DIRECT`) và nhánh ngoại lệ `401/403/404/409/422/503` bảo toàn `Draft`.

```mermaid
flowchart TD
  subgraph SG_PROFILE["Vai trò 1: AM & Data Owner — Hồ sơ Chia sẻ M21 (/app/reports)"]
    P1(["Bắt đầu SL08: AM tạo Partner_Data_Profiles (Account <-> CLIENT Workspace bridge M14/M08)"])
    P2{"Chọn chế độ chia sẻ?"}
    P3["Mode NONE (ACTIVE không cần token M19): C21-P01 trả NOT_APPLICABLE_PARTNER_NONE -> M08/M15/M17/M18 vận hành bình thường"]
    P4{{"Chờ Data Owner duyệt /activate (M23-F04, Maker != Checker tại TEAM; kiểm P-O02/P-O06)"}}
    P5["Data Owner / Privacy gọi POST /revoke -> Phát M21.PartnerSharingRevoked (chặn ngay access/fetch/commit, KHÔNG đợi purge)"]
  end

  subgraph SG_INGEST["Vai trò 2: Analyst & Dataset Reviewer — SUMMARY / FILE CSV & Đối soát (Lane 3)"]
    I1["Mode SUMMARY: Partner/AM gửi POST /v1/partner-observations (NULL != 0) -> Partner Approver /confirm (PARTNER_REPORTED)"]
    I2["Mode FILE (CSV): Tải tệp -> Quét ClamAV SEC03 (CLEAN) -> Staging Dry-run (Partner_Import_Batches + Row_Errors sạch PII)"]
    I3{{"Chờ Dataset Reviewer kiểm lỗi/overlap -> POST /imports/{id}/commit (CAS expected_row_version + lease_token INV-26)"}}
    I4["M21-F08 Đối soát đa nguồn: Chọn DUY NHẤT 1 effective_dataset_version_id mỗi phân vùng (INV-20) hoặc mở REVIEW_REQUIRED"]
    I5["Gắn Attribution M21-F09 (CONFIRMED/INFERRED/UNKNOWN, SUM credit <= 1.0) -> Phát M21.PartnerDatasetCommitted sang M18 Scope 4"]
  end

  subgraph SG_REPORT["Vai trò 3: Report Approver & Export — Snapshot Bất biến & INV-24"]
    R1["Lập Partner_Report_Snapshots (DRAFT + content_sha256) kèm nhãn provenance/coverage/freshness/caveats"]
    R2{{"Chờ Report Approver duyệt /publish (CAS version + sha256; bắt buộc caveat_acceptance nếu PARTIAL/STALE/DISPUTED)"}}
    R3["Bản PUBLISHED khóa cứng bất biến -> Xuất CSV/XLSX/PDF qua INV-24 (M23-F07 -> M24-F08 -> SEC03, trung hòa formula, giữ -500000)"]
    R4["Dữ liệu mới/sửa sai -> POST /corrections tạo revision v2 (supersedes_id = v1; v1 giữ bất biến 100%)"]
  end

  subgraph SG_PORTAL["Vai trò 4: Khách hàng B2B PORTAL_CLIENT — Hợp nhất /portal/* (M21, M05, M15)"]
    C1["Tab Kết quả Đối tác (M21): Xem Data Availability, nhập SUMMARY, xem Report PUBLISHED (O06 = AGGREGATE_ONLY)"]
    C2["Tab Giới thiệu (M05 GM5-08): C05-P02 chạy ngữ cảnh M05 SERVICE_PRINCIPAL; C05-P01 Non-Disclosure (DISPUTED -> UNDER_REVIEW; 404 bảng nội bộ)"]
    C3["Tab Duyệt Khía cạnh (M15 GM4-06): C15-P01 cắt giá vốn/Own-Acq -> C15-P04 PORTAL_CLIENT_DIRECT (SECURITY DEFINER + expected_aspect_sha256)"]
    C4(["Kết thúc & Đồng bộ: M18 Scope 4, M15 Launch Gate, M05 Referral Tracking, M14-F06 Offboarding qua C21-P02"])
  end

  subgraph SG_ERR["Ngoại lệ Fail-Closed, Non-Disclosure & Bảo toàn Draft"]
    E1[["401 Phiên thu hồi / DR rollback -> Xóa trắng cache; 404 Chéo khách / Ngoài grant / M06-M22-M23 trên Portal (0 lộ tồn tại)"]]
    E2[["403 RBAC-SoD / 409 STALE_ROW_VERSION, IDEMPOTENCY_PAYLOAD_CONFLICT, ASPECT_HASH_CHANGED_SINCE_REVIEW / 422 CAPABILITY_DISABLED (4 cờ OFF), FILE_UNSUPPORTED / 503 DR Fence -> Giữ 100% Draft"]]
  end

  P1 --> P2
  P2 -->|"NONE"| P3
  P2 -->|"SUMMARY / FILE CSV"| P4
  P2 -->|"API_READ / XLSX / Drill-down OFF"| E2
  P3 --> R1
  P4 -->|"Đã duyệt"| I1
  P4 -->|"Đã duyệt"| I2
  P4 -->|"Thiếu bridge / SoD / Policy"| E2
  I1 --> I4
  I2 --> I3
  I2 -->|"INFECTED / Macro / Bad CSV"| E2
  I3 -->|"CAS 200 OK"| I4
  I3 -->|"CAS 409 / Revoked"| E2
  I4 --> I5
  I5 --> R1
  R1 --> R2
  R2 -->|"200 OK PUBLISHED"| R3
  R2 -->|"Version conflict 409"| E2
  R3 --> R4
  R3 -. "Publish theo Contract_Workspace_Grants" .-> C1
  P5 -. "M21.PartnerSharingRevoked -> M14 bump version & dừng job Lane 3" .-> E1
  C1 --> C4
  C2 --> C4
  C3 -->|"SHA-256 khớp (200 OK)"| C4
  C3 -->|"Lệch expected_aspect_sha256 (409 U19)"| E2
  C1 -->|"Truy cập chéo khách / sau revoke"| E1
  C2 -->|"Đọc Payout_Batches / Disputes nội bộ (404)"| E1
```

> *Trạng thái hiển thị sơ đồ (`user-flow.md`): **Chưa kiểm tra bản render** (giai đoạn `Documentation-Only`).*

### 3.2. Bảng Khớp nối `Handoff Out <-> Trigger In` & Truy vết User Flow (`5` Cột)

#### A. Bảng Khớp nối Liên Module (`Handoff Out <-> Trigger In`)

| Điểm Bàn giao Ra (`Handoff Out`) | Tín hiệu / Contract Truyền tải | Điểm Tiếp nhận (`Trigger In`) & Vai trò Xử lý | Kiểm soát `BOPLA` / Bảo toàn `Draft` & Người Gỡ kẹt |
|---|---|---|---|
| `M21` Hồ sơ & Khả dụng (`NONE/SUMMARY/FILE`) | `C21-P01 QueryAuthorizedPartnerCoverageAndMode` + `M21.PartnerDataCoverageChanged` | `M08`, `M15`, `M17`, `M18` (`AM`, `Analytics`, `PORTAL_CLIENT`) | `NONE -> NOT_APPLICABLE_PARTNER_NONE` (`INV-17`, cấm `0`); truy cập chéo đối tác trả `404`; `O06 = AGGREGATE_ONLY`; gỡ kẹt: `Data Owner / AM`. |
| `M21` Commit Dataset & Report Snapshot | `M21.PartnerDatasetCommitted` (`is_effective_partition_source = true`, `INV-20`) & `M21.PartnerReportPublished` (`content_sha256` bất biến) | `M18` (`Scope 4` BI, `C18-CT06/10`), `M23-F07 -> M24-F08 -> SEC03` (`INV-24`), `/portal/*` | Cấm cộng trùng `SUMMARY + FILE`; correction tạo revision mới không sửa `v1`; trung hòa CSV formula nhưng giữ nguyên số âm `-500000`; `409` giữ `100% Draft`; gỡ kẹt: `Dataset/Report Approver`. |
| `M21` Thu hồi Quyền & Bàn giao Offboarding | `M21.PartnerSharingRevoked` & `C21-P02 ListAndTransferOpenPartnerOwnership` (`POST /v1/partner-ownership:handover`, `4` loại thực thể) | `M14` (`Contract_Workspace_Grants` / `Portal_Clients` revoke + `M14-F06` 2 pha), `M19`, `M20`, `M24-F06` | Chặn ngay access/fetch/commit mới trước khi purge; `C21-P02` khóa CAS `(resource_type ASC, resource_id ASC)` sạch buyer PII; gỡ kẹt: `Privacy Owner / Ops`. |
| `M21` Ngoại lệ (`M21-F12` thủ công / khi bật cờ) | `M21.PartnerExceptionOpened` -> `C16.CreateTaskByBusinessKey` (`business_key + episode`, `sanitized_approval_ref` khi thiếu quyền nguồn) | `M16` (`AM`, `Ops`, `Dataset Reviewer`) | Tắt auto-create mặc định (`ENABLE_M21_EXCEPTION_TASK_P0 = OFF`); `M16.TaskCompleted` không tự đóng case (`INV-05`, `P-T34`); gỡ kẹt: `Service Owner / M23-F04`. |
| `M05` Portal B2B Referral (`GM5-08`) | `C05-P01` (`bopla_projection_tier = 'PORTAL_REFERRER_NON_DISCLOSURE'`) & `C05-P02` (chuyển ngữ cảnh `M05 SERVICE_PRINCIPAL` gọi `C01-P01/C02-P01`) | `PORTAL_CLIENT` trên `/portal/*` Tab Giới thiệu & `M05` Steward nội bộ | `PENDING_VERIFICATION \| DISPUTED \| PENDING_POLICY_FAIL_CLOSED -> UNDER_REVIEW`; `REJECTED -> NOT_ELIGIBLE_PER_PROGRAM_POLICY`; `404` trên `Referral_Payout_Batches` & `Referral_Disputes`; gỡ kẹt: `M05 Steward / CMO`. |
| `M15` Portal B2B Aspect Sign-off (`GM4-06`) | `C15-P01` (cắt `AGENCY_OWN_ACQUISITION` & `total_planned_production_amount`) & `C15-P04 RecordCampaignAspectDecision` (`approval_lane = 'PORTAL_CLIENT_DIRECT'`) | `PORTAL_CLIENT` qua `PORTAL_CLIENT SECURITY DEFINER` Write Port (`M14`) -> `M15` Launch Gate | Kiểm `Contract_Workspace_Grants (CAMPAIGN_ASPECT_APPROVAL)`, `authorized_client_approvers[]` & `expected_aspect_sha256` (`409 ASPECT_HASH_CHANGED_SINCE_REVIEW` giữ `Draft`); gỡ kẹt: `CMO / Account Owner`. |

#### B. Bảng Truy vết User Flow (`5` Cột Khớp Mã Test tại Mục `6`)

| Flow / Bước | Vai trò & Bề mặt | Chức năng / Rule / Contract | Nhãn nguồn & `decision_ref` | Ca nghiệm thu (`## 6`) |
|---|---|---|---|---|
| `UF-SL08-01 / P1–P4, E2` | `AM`, `Data Owner` (`/app/reports`) | `M21-F01`, `M21-F02`, `M21-F03`, `BR-P01..04`, `BR-P20`, `UC-P01`, `UC-P02`, `C21-P01`, `U08`, `CR04`, `CMO-U22`, `INT18` | `[MASTER]` (`2.6`, `3.15`, `4.24`, `5.21`, `6.7`) + `[PROPOSED]` (`GM6-21-02`, `ADR-010`) + `[OPEN-GAP: P-O01, P-O02, P-O03]` | `SL08-T01`, `SL08-T02`, `SL08-T07`, `P-T01..P-T07`, `P-T16`, `P-T31`, `C21-CT01`, `C21-CT02`, `SL08-UAT01` |
| `UF-SL08-01 / I1–I5, E2` | `Partner Reporter`, `Analyst`, `Dataset Reviewer` (`/app/reports`, `/portal/*`) | `M21-F04`, `M21-F05`, `M21-F07`, `M21-F08`, `M21-F09`, `BR-P05..14`, `UC-P03`, `UC-P04`, `UC-P06`, `INV-20`, `INV-26`, `U18`, `OC09` | `[MASTER]` (`3.15`, `4.24`, `5.21`, `7.8`) + `[PROPOSED]` (`GM6-21-02`, `ADR-005`, `ADR-010`) + `[OPEN-GAP: P-O04, P-O05]` | `SL08-T03`, `SL08-T04`, `SL08-T05`, `SL08-T12`, `P-T08..P-T15`, `P-T21..P-T27`, `P-T39`, `C21-CT03`, `SL08-UAT02` |
| `UF-SL08-01 / R1–R4, P5, E1–E2` | `Report Approver`, `Privacy Owner`, `Ops` (`/app/reports`, `/ops/*`) | `M21-F10`, `M21-F12`, `M21-F13`, `M21-F14`, `BR-P15..19`, `UC-P07..10`, `C21-P02`, `INV-19`, `INV-24`, `INV-27`, `INV-28`, `CEO-U26` | `[MASTER]` (`3.15`, `5.21`, `7.8`, `8.6`, `9.17`) + `[PROPOSED]` (`GM6-21-02`, `ADR-006`, `ADR-007`) + `[OPEN-GAP: P-O06, P-O07, P-O08, GAP-M20-05]` | `SL08-T06`, `SL08-T08`, `SL08-T09`, `SL08-T13`, `SL08-T14`, `P-T28..P-T30`, `P-T32..P-T38`, `P-T40..P-T42`, `C21-CT04..CT08`, `SL08-UAT02` |
| `UF-SL08-01 / C1–C4, E1–E2` | `PORTAL_CLIENT` (`/portal/*` Màn hình `#6 L5`) | `M21-F04/10`, `M05` (`C05-P01`, `C05-P02` `GM5-08`), `M15` (`C15-P01`, `C15-P04 PORTAL_CLIENT_DIRECT` `GM4-06`), `C14` Write Port, `O06 = AGGREGATE_ONLY` | `[MASTER]` (`3.15`, `6.7`, `Phụ lục J`) + `[PROPOSED]` (`GM5-08`, `GM4-06`, `UX-IA`) + `[OPEN-GAP: GAP-M08-03, GAP-M14-02, GAP-M05-01, GAP-M15-02]` | `SL08-T10`, `SL08-T11`, `C05-CT02`, `C05-CT10`, `C05-CT15`, `C05-CT16`, `C15-T01`, `C15-T07`, `C15-T13`, `C15-T14`, `SL08-UAT03` |

### 3.3. Sơ đồ Trình tự Giao dịch (`FILE CSV Lane 3 CAS`, `Revoke` Tức thì & `PORTAL_CLIENT SECURITY DEFINER`)

```mermaid
sequenceDiagram
  actor Analyst as Analyst / Dataset Reviewer
  actor Client as PORTAL_CLIENT (/portal/*)
  participant API as API M21 / M05 / M15 + M14 Guard
  participant PG as PostgreSQL 16 (6-GUC + FORCE RLS)
  participant Lane3 as worker_lane3_pool (INV-26)

  Analyst->>API: POST /v1/partner-imports (CSV CLEAN, file_sha256, operation_key)
  API->>PG: BEGIN + 6-GUC -> Kiem current grant + INSERT Partner_Import_Batches (STAGED)
  PG-->>API: 202 Accepted (chua publish)
  Lane3->>PG: Acquire lease_token CAS (INV-26) -> Validate CSV -> Ghi Partner_Import_Row_Errors (Nhom C, sach PII)
  Analyst->>API: POST /v1/partner-imports/{id}/commit (expected_row_version)
  API->>PG: BEGIN + 6-GUC -> Kiem grant hien hanh + CAS row_version -> INSERT Partner_Dataset_Versions (INV-27) + Outbox M21.PartnerDatasetCommitted
  alt Grant bi thu hoi truoc commit (BR-P03)
    PG-->>API: ROLLBACK -> CANCELED / 403-404 (0 commit trai quyen)
  else Hop le & chon 1 nguon hieu luc (INV-20)
    PG-->>API: COMMIT Atomic (200 OK) -> Cap nhat M18 Scope 4
  end

  Client->>API: POST C15-P04 (PORTAL_CLIENT_DIRECT, expected_aspect_sha256) hoac C05-P02 (Referral)
  API->>PG: BEGIN + 6-GUC -> PORTAL_CLIENT SECURITY DEFINER Write Port (M14 Grants + authorized_client_approvers[] / M05 SERVICE_PRINCIPAL)
  alt Lech expected_aspect_sha256 (U19) hoac chao khach
    PG-->>API: 409 ASPECT_HASH_CHANGED_SINCE_REVIEW (giu Draft) / 404 Non-Disclosure
  else Hop le (200 OK)
    PG-->>API: COMMIT Atomic + Outbox (M15.CampaignAspectApprovalUpdated / M05.ReferralSubmittedOrEligibilityChanged)
  end
```

---

## 4. Hợp đồng Công khai, Dữ liệu Tối thiểu PG-First & Trật tự Migration

### 4.1. Public Ports, API Endpoints & Domain Events Active tại `SL08`

| Hợp đồng | Ports & Endpoints Active tại `SL08 P0` (Nhánh khóa `OFF` ghi rõ) | Published / Subscribed Events Active (`M23-F12 Lane 2`) | Ghi chú Kiểm soát & Concurrency |
|---|---|---|---|
| **[C21](../contracts/M21-PARTNER-RESULTS-EVENTS.md)** | `C21-P01 QueryAuthorizedPartnerCoverageAndMode` (`RO`, `NONE -> NOT_APPLICABLE_PARTNER_NONE`), `C21-P02 ListAndTransferOpenPartnerOwnership` (`RW`, `POST /v1/partner-ownership:handover`, Offboarding `2` pha `PHASE_1_CUSTODIAN_LOCK \| PHASE_2_CONFIRMED_HANDOVER` cho `4` loại thực thể), cùng `19` API endpoints Master `/v1/partner-*` (`CONTRACT-L2991..L3009`) = **`20` endpoints** *(trong đó `/sync` `CONTRACT-L3001` & `/order-snapshots` `CONTRACT-L3005` khóa cứng `422 CAPABILITY_DISABLED` khi cờ `P1 = OFF`)*. | **`5` Published Events (sạch buyer PII):** `M21.PartnerDatasetCommitted`, `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked`, `M21.PartnerReportPublished`, `M21.PartnerExceptionOpened`. **`20` Subscribed Events** từ `8` contracts (`C14:4, C16:3, C17:1, C18:1, C19:3, C20:4, C23:3, C24:1`). | `expected_row_version` CAS, `idempotency_key + request_hash`, `lease_token` CAS `INV-26` trên `worker_lane3_pool` |
| **[C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md) (`Portal SL08`)** | Mở rộng `C05-P01 QueryAuthorizedReferralLoyaltyAndAdvocacyContext` (`bopla_projection_tier = 'PORTAL_REFERRER_NON_DISCLOSURE'`) & `C05-P02 SubmitReferralAndManageCode` cho `PORTAL_CLIENT` (`GM5-08`; `C05-P06/P07 P2` giữ `OFF`). | Giữ nguyên `4/6` Published Events active từ `SL07A` (tiếp tục khóa `2` sự kiện `P2`: `M05.LoyaltyPointsPostedOrReserved` & `M05.AdvocateAttestationUpdatedOrRevoked`); không phát thông tin Deal/Sales/Payout nội bộ ra Portal. | Server resolve `(agency_workspace_id, branch_id, business_line_id)` và chuyển sang `M05 SERVICE_PRINCIPAL` trước khi gọi `C01-P01/C02-P01` |
| **[C15](../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md) (`Portal SL08`)** | Mở rộng `C15-P01 QueryAuthorizedBriefAndCampaignContext` (cắt `AGENCY_OWN_ACQUISITION` & `total_planned_production_amount`) & `C15-P04 RecordCampaignAspectDecision` (`approval_lane = 'PORTAL_CLIENT_DIRECT'`, `GM4-06`). | Giữ nguyên `M15.CampaignAspectApprovalUpdated` & tiêu thụ `M21.PartnerDataCoverageChanged` / `M21.PartnerSharingRevoked`. | `PORTAL_CLIENT SECURITY DEFINER` Write Port kiểm `Contract_Workspace_Grants (CAMPAIGN_ASPECT_APPROVAL)`, `authorized_client_approvers[]`, `expected_aspect_sha256` (`409 U19`) |
| **[C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) & [C18](../contracts/M18-METRIC-FACTS-EXPORT.md)** | `C14`: `PORTAL_CLIENT SECURITY DEFINER` Write Port cho `M21/M05/M15`, `C14-P06 -> C21-P02` (`PARTNER_PROFILE_OR_CASE_OWNER -> TASK`). `C18`: tiêu thụ `5` sự kiện `M21.*` vào `Scope 4`, kiểm chứng `C18-CT06` & `C18-CT10`. | `C14` tiêu thụ `M21.PartnerSharingRevoked` thu hồi tức thì `Contract_Workspace_Grants` / `Portal_Clients` & bump `Principal_Permission_Versions`. | `INV-17` (`NONE` hợp lệ), `INV-20` (`1` nguồn hiệu lực), `INV-24` (`M23-F07 -> M24-F08 -> SEC03`) |

### 4.2. Ma trận `12` Bảng Vật lý `ADR-004` & Đối soát Số học với [RAID.md](../../03-planning/RAID.md) (`ASM-SZ-10`)

Toàn bộ `12` bảng `M21` chạy trên `1` cụm Managed PostgreSQL `16` (`ADR-010`, `6-GUC FORCE RLS`, `numeric(18,2)` hữu hạn). Bảo toàn nguyên tắc thiết kế legacy: **`FILE summary` không bắt buộc sử dụng bảng chi tiết đơn hàng (`Partner_Order_Snapshots` khóa `OFF` ở `P0`)**, và **không tự mở FK vật lý sang module chưa có bảng** (chọn dependency thật ở nền tảng đã triển khai hoặc giữ logical ref có kiểm contract).

| # | Tên bảng (`M21`) | Mã `ENTITY` | Phân nhóm `ADR-004` | Vai trò & Trạng thái Kích hoạt tại `SL08 P0` |
|---:|---|---|---|---|
| 1 | `Partner_Data_Profiles` | `ENTITY-L2968` | `Nhóm A` (`12` cột chuẩn + `FORCE RLS`) | **Active `P0`:** Hồ sơ chia sẻ có phiên bản; `NONE` được phép `ACTIVE` không cần connection; chịu `C21-P02` & `active_legal_hold_ids[]`. |
| 2 | `Partner_Source_Bindings` | `ENTITY-L2969` | `Nhóm A` | **Active `P0`:** Ràng buộc nguồn/shop/account; cấm lưu token plaintext (`M19` giữ vault); chống clone `shop_id` chéo khách (`CMO-U22`, `INT18`). |
| 3 | `Partner_Import_Batches` | `ENTITY-L2971` | `Nhóm A` | **Active `P0` (`FILE CSV`):** Chứa `lease_token`, `lease_expires_at`, `checkpoint_cursor` CAS (`INV-26`) trên `worker_lane3_pool`; gắn `source_intake_mode = 'HISTORICAL_CUTOVER'` khi cutover. |
| 4 | `Partner_Order_Identity_Links` | `ENTITY-L2975` | `Nhóm A` | **Active `P0/P1` Crosswalk:** Lưu ánh xạ `PROPOSED / VERIFIED`; chỉ `VERIFIED` mới được khử trùng chéo nguồn (`P-T14`, `P-T22`). |
| 5 | `Partner_Reconciliation_Cases` | `ENTITY-L2976` | `Nhóm A` | **Active `P0`:** Đối soát đa nguồn (`INV-20`), CAS `expected_row_version`, chịu `C21-P02` & `Legal_Hold`. |
| 6 | `Partner_Exception_Cases` | `ENTITY-L2979` | `Nhóm A` | **Active `P0` (thủ công; auto-task tắt cờ `P0`):** `UNIQUE (tenant_id, workspace_id, business_key, episode)`, Task `Done` không tự đóng (`INV-05`). |
| 7 | `Partner_Dataset_Versions` | `ENTITY-L2973` | **`Nhóm A Content-Immutable` (`INV-27`)** | **Active `P0`:** Đóng băng `content_sha256` gốc bất biến, `redacted_content_sha256`, `redacted_deletion_ledger_ids[]`, `pending_erasure_ledger_ids[]`, `active_legal_hold_ids[]`. |
| 8 | `Partner_Order_Snapshots` | `ENTITY-L2974` | **`Nhóm A Content-Immutable` (`INV-27`)** | **Gated `OFF` ở `SL08 P0` (`ENABLE_M21_ORDER_DRILLDOWN_P1 = OFF`):** Chỉ mở ở `P1` sau DPA `O06`; `buyer_display_ref NULL` mặc định, scrub `REDACTED-SUBJECT-#<short_hash>`. |
| 9 | `Partner_Report_Snapshots` | `ENTITY-L2978` | **`Nhóm A Content-Immutable` (`INV-27`)** | **Active `P0`:** Khóa cứng sau `PUBLISHED`, correction tạo revision mới (`supersedes_id`), scrub `INV-27` chỉ ở `caveat_notes`/nhãn thuyết minh. |
| 10 | `Partner_Metric_Observations` | `ENTITY-L2970` | **`Nhóm C Append-Only`** (`REVOKE UPDATE, DELETE`) | **Active `P0` (`SUMMARY/FILE`):** `Redact-Before-Insert`, `NULL != 0` (`CHECK (value IS NOT NULL OR missing_reason IS NOT NULL)`). |
| 11 | `Partner_Import_Row_Errors` | `ENTITY-L2972` | **`Nhóm C Append-Only`** | **Active `P0` (`FILE CSV`):** `Redact-Before-Insert` (chỉ lưu `redacted_reason` + `row_key_hash`, cấm raw buyer PII). |
| 12 | `Partner_Attribution_Links` | `ENTITY-L2977` | **`Nhóm C Append-Only`** | **Active `P0` (Attribution cơ bản):** `CONFIRMED / INFERRED / UNKNOWN`, `SUM(credit) <= 1.0000`, `campaign_ref NULL` khi `UNKNOWN`. |

#### Đối soát Số học Minh bạch với [RAID.md](../../03-planning/RAID.md) (`ASM-SZ-10`)

| Thành phần Quy hoạch (`RAID ASM-SZ-10`) | Số bảng (`347` Toàn kho) | Ghi chú Đối soát tại `SL08` |
|---|---:|---|
| Wave 1–5 (`22` module: `291` bảng active/gated `SL00–SL07B` + `9` bảng `P2 OFF` toàn kho Wave 1–5 [`5` Wave 5 + `4` Wave 1–4]) | `300` | `M05` (`11` bảng) & `M15` (`12` bảng) đã nằm trọn trong `300` bảng này; **`0` bảng mới thêm** khi mở `2` làn UI `/portal/*` tại `SL08`. |
| **`SL08` (`M21` — `12` bảng)** | **`+12`** | **`11` bảng vận hành ở `SL08 P0` (`NONE/SUMMARY/FILE CSV`) + `1` bảng `Partner_Order_Snapshots` khóa `OFF` chờ `P1`**. |
| `SL09–11` (`M22` — `35` bảng) | `+35` | Bàn giao sang [SL09-11-HRM.md](SL09-11-HRM.md) (`SL09: 23 \| SL10: +1 \| SL11: +11`). |
| **Tổng cộng toàn kho (`24/24` module)** | **`347`** | Khớp `100%` với `RAID.md ASM-SZ-10` & `INDEX.md`, không cộng trùng bảng giữa các lát cắt. |

### 4.3. Trật tự Migration, Mock Discipline, Biểu mẫu, `UX-IA` & Observability

1. **Trật tự Migration PG-First (`Expand -> Migrate -> Contract` `INV-15`, `migration_owner_role`):**
   - **Bước 1:** Xác minh nền tảng `M14/M18/M20/M23/M24` (`6-GUC FORCE RLS`, `Assets CLEAN`, `M23-F12` Outbox, `M24-F07` `worker_lane3_pool`); chốt OpenAPI/DDL vật lý từ `Master 5.21` trước khi viết code (`GAP-04`).
   - **Bước 2:** Tạo `6` bảng `Nhóm A` (`Partner_Data_Profiles`, `Partner_Source_Bindings`, `Partner_Import_Batches`, `Partner_Order_Identity_Links`, `Partner_Reconciliation_Cases`, `Partner_Exception_Cases`) + `3` bảng `Nhóm A Content-Immutable` (`Partner_Dataset_Versions`, `Partner_Report_Snapshots`, và `Partner_Order_Snapshots` ở trạng thái khóa cờ `OFF`) + `3` bảng `Nhóm C` (`Partner_Metric_Observations`, `Partner_Import_Row_Errors`, `Partner_Attribution_Links` kèm `REVOKE UPDATE, DELETE`).
   - **Bước 3:** Nạp `4` cờ `OFF` trong `M23-F09`, triển khai `PORTAL_CLIENT SECURITY DEFINER` Write Port cho `M21/M05/M15` và vượt `5` CI Gates `Testcontainers` PG `16` (`ADR-010`).
2. **Kỷ luật Mock & Oracle Thiết kế (Bảo toàn `100%` Legacy `SL08`):**
   - Trong phát triển/test cục bộ trước kết nối thật: chỉ mock `source adapter` đọc fixture sạch, `notification sink`, và **`current-grant resolver` fake có hỗ trợ thu hồi `revoke` (tuyệt đối cấm hardcoded `always-allow`)**; giữ `API provider = OFF`.
   - Mọi luồng `commit`, `publish`, `revoke`, `RLS` và `PORTAL_CLIENT Write Port` bắt buộc kiểm thử trên **PostgreSQL thật dưới `app_runtime_role / worker_runtime_role` (`NOBYPASSRLS`)** khi triển khai.
   - Tài liệu biểu mẫu & oracle đi kèm: [PARTNER-DATA-PROFILE.md](../templates/PARTNER-DATA-PROFILE.md) (phiếu `16` hạng mục xác nhận phạm vi `NONE/SUMMARY/FILE/API_READ`), [PARTNER-REPORT.md](../templates/PARTNER-REPORT.md) (mẫu báo cáo `4` phần giữ nguyên nguyên tắc không giả `0` & tách thực thu Agency khỏi GMV), và [partner-results-fixture.json](../../03-planning/evidence/partner-results-fixture.json) (oracle thiết kế tổng hợp, không chứa người thật).
3. **Màn hình `UX-IA` mở tại `SL08` ([UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md)):**
   - **Shell 1 `/app/reports` (`AGENCY` Backoffice):** `Partner Data Profile` (`Progressive Disclosure` tối thiểu `4` trường, chọn `NONE` hoàn tất trong `1` màn hình), `Data Availability` (`"Đối tác chưa cung cấp số liệu kỳ này"` tách biệt lỗi kết nối), `Summary Entry`, `Import Wizard` (CSV `P0`, nhớ `mapping_version`, xem lỗi sạch PII), `Reconciliation`, `Client Performance`, `Report Review/Publish`; `Connection Health` ẩn khi `ENABLE_M21_API_READ_P1 = OFF`.
   - **Shell 2 `/portal/*` (`CLIENT` Portal B2B — Màn hình `#6 L5`):** Mở đồng bộ `3` tab mới của `SL08`: **`[Kết quả Đối tác M21]`** (`Data Availability`, `Summary Entry` theo grant, `Partner_Report_Snapshots PUBLISHED` dưới `O06 = AGGREGATE_ONLY`), **`[Duyệt Khía cạnh M15]`** (`PORTAL_CLIENT_DIRECT` `C15-P04` cắt sạch giá vốn/Own-Acq), và **`[Giới thiệu M05]`** (`PORTAL_REFERRER_NON_DISCLOSURE`). Chặn cứng `404` đối với `M06`, `M22`, `M23` và `Ctrl+K`.
4. **Observability (`P-NFR01..08`, sạch PII):** Theo dõi `m21_ingest_lag_seconds`, `m21_coverage_gap_count`, `m21_import_batch_failure_rate`, `m21_open_reconciliation_disputes`, `m21_stale_report_count`, `m21_open_exception_case_age_hours`; log chạy `Pino` Redactor sạch PII/token; tắt hoàn toàn cảnh báo kết nối cho hồ sơ `NONE`.

---

## 5. Chuyển đổi Vận hành (Cutover), Kịch bản Day-in-the-Life UAT & Quay lui Nghiệp vụ (Business Rollback)

### 5.1. Kế hoạch Chuyển đổi Dữ liệu Lịch sử (`HISTORICAL_CUTOVER`) & Đào tạo Vận hành

1. **Chuyển đổi Tệp Lịch sử An toàn (`OC09`, `BR-P10`):** Toàn bộ tệp CSV/báo cáo đối tác trước ngày Go-Live nạp vào `Partner_Import_Batches` gắn cờ **`source_intake_mode = 'HISTORICAL_CUTOVER'`**, tách rõ `source_as_of` khỏi `ingested_at`; **tắt `100%` tự động tạo task ngoại lệ `M21-F12` và kích hoạt chiến dịch live** trong suốt quá trình nạp lịch sử. Sau `Dry-run` đối soát số dòng, tổng giá trị `Decimal` và mã đơn chưa crosswalk, tại mốc `cutover_at` đóng băng kỳ lịch sử và chọn **duy nhất `1` nguồn hiệu lực cho từng phân vùng `(shop, period, grain)`** (`INV-20`), tuyệt đối không cộng chồng file lịch sử với luồng live mới.
2. **Đào tạo Vai trò Trước Enable (Bảo toàn Legacy `SL08`):**
   - `AM`: thực hành chọn đúng mode theo thỏa thuận, giải thích `Unavailable != 0` và nhận biết số liệu tự khai (`PARTNER_REPORTED != RECONCILED`).
   - `Analyst / Importer`: thực hành dry-run CSV, xử lý `Partner_Import_Row_Errors` sạch PII, chọn `source_precedence` và đối soát `REVIEW_REQUIRED`.
   - `Reviewer / Report Approver`: thực hành phát hành `Partner_Report_Snapshots` có caveat rõ và lập bản `correction` không sửa bản cũ.
   - `Ops / Privacy`: thực hành tạm dừng profile, replay batch `Lane 3` sau crash, kiểm coverage watermark, thu hồi `revoke` tức thì và bàn giao `C21-P02`.

### 5.2. Kịch bản Nghiệm thu Liên phòng ban (`Day-in-the-Life Business UAT` — `SL08-UAT01..03`)

1. **`SL08-UAT01` — Đối tác A Chọn `NONE`: Vận hành Trọn vẹn Không Phụ thuộc Dữ liệu Bán hàng (`AM -> Delivery -> Finance -> Portal`):**
   - *Diễn biến:* Tạo `Partner_Data_Profiles` cho Đối tác A chọn `partner_sharing_mode = NONE` (không nhập token `M19`, không metric value, không buyer PII). AM quản lý Lead B2C (`M02`), Hợp đồng (`M08`), Task (`M16`), Tài chính (`M09/M17`) bình thường; gọi `C21-P01` nhận `NOT_APPLICABLE_PARTNER_NONE`. Lập và phát hành báo cáo `PARTNER-REPORT.md` thể hiện tiến độ công việc (`work evidence`) và nhãn `"chưa có dữ liệu bán hàng"` (`Unavailable`); xác minh không tính ROAS/conversion outcome và tuyệt đối không gắn nhãn `partner-reported` hay `reconciled` khi chưa có observation.
   - *Tiêu chí ký nhận:* `0` lỗi connector spam; `0` hiển thị `0`/`0%` giả; luồng agency không bị chặn bởi `NONE` (`INV-17`).
2. **`SL08-UAT02` — Đối tác B Chia sẻ `SUMMARY` rồi `FILE (CSV)`: Overlap, Correction Bất biến & Revoke Tức thì (`Partner -> Analyst -> Reviewer -> Privacy`):**
   - *Diễn biến:* Cấu hình scope/kỳ/basis cho Đối tác B (`2 CLIENT` workspace cùng tenant + `1` tenant khác để kiểm cô lập, fixture không chứa người thật); Partner Reporter gửi `SUMMARY` và Partner Approver `/confirm` (`PARTNER_REPORTED`). Tiếp theo, Analyst tải tệp `FILE (CSV)` `CLEAN`, chạy dry-run kiểm lỗi dòng, phát hiện overlap cùng phân vùng với `SUMMARY`; Dataset Reviewer chọn duy nhất `1` nguồn hiệu lực theo policy (`INV-20`) và commit nguyên tử (`Lane 3`). Report Approver phát hành `Partner_Report_Snapshots v1`, sau đó nạp tệp đính chính mới tạo bản `correction v2` (`supersedes_id = v1`) xác minh `v1` giữ bất biến `100%`. Cuối cùng, Privacy/Data Owner bấm `POST /revoke` thu hồi recipient — xác minh chặn ngay tải export mới qua `SEC03` và chặn mọi job đang chờ mà không đợi purge.
   - *Tiêu chí ký nhận:* `0` cộng trùng `SUMMARY + FILE`; `0` rò dữ liệu giữa `2 CLIENT` workspace hay khác tenant; `v1` bất biến; `revoke` cắt truy cập tức thì.
3. **`SL08-UAT03` — Hợp nhất `/portal/*` B2B: `M05 PORTAL_CLIENT` Non-Disclosure & `M15 PORTAL_CLIENT_DIRECT` Aspect Sign-off (`PORTAL_CLIENT -> CMO -> M05 Steward`):**
   - *Diễn biến:* Khách hàng B2B đăng nhập `/portal/*` (Magic Link + OTP). Trên Tab `[Giới thiệu M05]`, khách giới thiệu một đầu mối trùng Deal đang mở: hệ thống tạo `M05` qua `M05 SERVICE_PRINCIPAL`, đưa hồ sơ vào `DISPUTED` nội bộ nhưng màn hình Portal chỉ hiện **`UNDER_REVIEW`** (ẩn `100%` tên Sales, giá trị Deal, lý do nội bộ; thử truy cập trực tiếp `Referral_Payout_Batches` hay `Referral_Disputes` nhận `404`). Trên Tab `[Duyệt Khía cạnh M15]`, khách mở khía cạnh `CREATIVE` (xác minh `C15-P01` cắt sạch `AGENCY_OWN_ACQUISITION` và `total_planned_production_amount`): (a) khi Agency vừa sửa Creative ở nền, khách bấm duyệt gửi `expected_aspect_sha256` cũ bị chặn `409 ASPECT_HASH_CHANGED_SINCE_REVIEW` và giữ nguyên ghi chú `Draft`; (b) sau khi tải lại hash mới, khách ký duyệt thành công (`200 OK`) qua `PORTAL_CLIENT SECURITY DEFINER` Write Port. Thử mở đường dẫn `/app/*`, `M06`, `M22`, `M23` đều nhận `404`.
   - *Tiêu chí ký nhận:* `0` rò rỉ nội bộ Agency/Deal/chi phí; `200 OK` vs `409` tách rạch ròi; `0` bảng mới phát sinh cho `M05`/`M15`.

### 5.3. Runbook Xử lý Sự cố, Business Rollback & `DR 5-step Fence`

1. **Runbook Sự cố Ingest & Thu hồi Quyền Tức thì (Bảo toàn `100%` Legacy `SL08`):**
   - *Ingest lỗi:* Xác định đúng `scope / batch / grant` $\rightarrow$ tạm dừng nguồn lỗi, giữ nguyên báo cáo đã phát hành kèm nhãn `STALE` $\rightarrow$ sửa template/mapping hoặc authorization có review $\rightarrow$ chạy `dry-run / reconcile` $\rightarrow$ commit `Partner_Dataset_Versions` mới $\rightarrow$ phát hành bản `correction` mới khi cần. **Cấm tuyệt đối sửa giá trị trên bản báo cáo đã gửi để che lỗi.**
   - *Thu hồi quyền (`Revoke`):* Chặn ngay `access / fetch / commit` mới trước (`M21.PartnerSharingRevoked` $\rightarrow$ `M14` revoke grants & bump `permission_version`, dừng job `Lane 3`), sau đó mới chạy cleanup theo `M20.Retention_Policies` và `active_legal_hold_ids[]` (**không đợi purge xong mới thu hồi quyền**).
2. **Quy tắc Quay lui (`Business Rollback`) & Tiêu chí `No-Go`:**
   - Tắt `API_READ`/sync hoặc mode gặp lỗi ngay bằng phiên bản policy/flag (`M23-F09`), **giữ nguyên `100%` audit log và dataset đã commit** (không `DROP/DELETE` `Nhóm C`); chỉ quay về `FILE` hoặc `SUMMARY` khi được phép và có `source_precedence_policy_ref` tường minh để không cộng trùng nguồn cũ/mới.
   - **Tiêu chí `No-Go` tuyệt đối:** Bất kỳ rủi ro **sai khách hàng (rò chéo workspace), sai số tiền/cộng trùng nguồn, hoặc giả trạng thái `verification`** (`PARTNER_REPORTED` gắn nhầm `RECONCILED`) đều là **no-go** chặn phát hành hoặc buộc dừng ngay capability liên quan.
3. **Hàng rào `DR 5-step Fence` & Restore Drill (`ADR-007`, `P-NFR07`, `CEO-U26`):**
   - **(1)** Khóa `MAINTENANCE_COMPLIANCE_LOCK = ON` (`503` mọi lệnh ghi/commit/sync/export/handover, UI giữ `Draft`); **(2)** Khôi phục sổ thu hồi quyền `M14` (`acl_epoch` jump + danh sách `Partner_Data_Profiles = REVOKED`), vô hiệu hóa cache `M24-F06` và hủy mọi job mang token/grant cũ (không tái kích hoạt token cũ); **(3)** Chạy `M20.VerifyPostRestoreComplianceGate` tái áp `Deletion_Ledger` & `active_legal_hold_ids[]`, scrub bù `INV-27` trên `3` bảng `Nhóm A Content-Immutable` và đối chiếu `content_sha256` / `redacted_content_sha256`; **(4)** Xác nhận `Feature Flag Closure` (giữ khóa `OFF` toàn bộ `API_READ`); **(5)** Ký biên bản đối soát hậu restore (`Ops + Privacy Owner`) rồi mới mở khóa `503`.

---

## 6. Test Applicability Matrix & Kịch bản Kiểm chứng (`Not Run`)

> **Tuyên bố Trạng thái Trung thực (`Documentation-Only`, `INV-16`, `INV-28`):** Toàn bộ kiểm thử ứng dụng dưới đây giữ **`Build = N/A (Docs-Only)`**, **`Actual = Not Run / No Repo`** và **`Status / Evidence = Not Run`**. Mọi ca `P1` chưa bật cờ (`P-T16..P-T20` khi `ENABLE_M21_API_READ_P1 = OFF`) được đánh dấu tường minh `applicability = false (P1 OFF)` kèm bằng chứng kiểm tra `Feature Flag Closure` (`P-T16`, `P-T31`), tuyệt đối không biến thành `Pass`.

### 6.1. Ma trận Ánh xạ Kiểm thử Nguồn (`P-T01..P-T42`, `C21-CT01..08`, Portal `M05`/`M15` & `C18`)

| Nhóm / Nguồn | Mã Test Đầy đủ (Liệt kê Tường minh Đúng Namespace) | Phạm vi & Quy tắc `Applicability` tại `SL08 P0` | Build / Actual | Status / Evidence |
|---|---|---|---|---|
| **`M21` Core & Summary (`P0`)** | `P-T01`, `P-T02`, `P-T03`, `P-T04`, `P-T05`, `P-T06`, `P-T07`, `P-T08`, `P-T09`, `P-T10` (`10` ca) | `SL08 Core & Summary` (`applicability = true`): `NONE`, cô lập A/B (`404`), bridge (`403`), authority/SoD, revoke chặn job in-flight, field grant, `NULL != 0`, `SUMMARY` confirm (`PARTNER_REPORTED`) & correction (`supersedes_id`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **`M21` File CSV & Crosswalk (`P0`)** | `P-T11`, `P-T12`, `P-T13`, `P-T14`, `P-T15`, `P-T21`, `P-T22`, `P-T39` (`8` ca) | `SL08 File CSV` (`applicability = true`): quét malware/macro/zip bomb (`SEC03`), parse `Decimal` hữu hạn (`U18`), retry `10` lần (`200` vs `409`), crosswalk `PROPOSED` chống cộng trùng, worker crash resume `INV-26`, mapping bán/hoàn tách biệt, cấm merge SĐT che, tải PoC `20 MiB / 50k` dòng `Lane 3`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **`M21` Reconcile, Attribution, Report, Exception & Ops (`P0`)** | `P-T23`, `P-T24`, `P-T25`, `P-T26`, `P-T27`, `P-T28`, `P-T29`, `P-T30`, `P-T31`, `P-T32`, `P-T33`, `P-T34`, `P-T35`, `P-T36`, `P-T37`, `P-T38`, `P-T40`, `P-T41`, `P-T42` (`19` ca) | `SL08 Core/Reports/Export/Ops` (`applicability = true`; riêng `P-T32..34` cho ngoại lệ thủ công/khi bật `P-O08`, `P-T31` xác minh chặn `422` direct call khi `ORDER_DRILLDOWN_P1 = OFF`): `1` nguồn `INV-20`, tolerance `REVIEW_REQUIRED`, CAS `409`, `SUM(credit) <= 1.0`, caveat & correction `v2`, revoke export `SEC03`, đổi mode, `BOPLA`, hold/purge/restore, CSV formula giữ `-500000`, E2E `NONE`, `P-T41` (`INV-27` Multi-Subject Erasure), `P-T42` (`C21-P02` Offboarding `200 OK` vs `409` `INV-28`). | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **`M21` `API_READ` (`P1` Gated `OFF`)** | `P-T16`, `P-T17`, `P-T18`, `P-T19`, `P-T20` (`5` ca) | **`SL08 API_READ P1` — `applicability = false` khi `ENABLE_M21_API_READ_P1 = OFF` (`GM6-21-02`):** riêng kiểm chứng chặn bật trái phép/direct call của `P-T16` chạy ngay ở `P0` (`422 CAPABILITY_DISABLED`); toàn bộ `P-T16..P-T20` live chỉ kích hoạt sau PoC `P-O03` / `GAP-M19-10`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **Contract `C21`** | `C21-CT01`, `C21-CT02`, `C21-CT03`, `C21-CT04`, `C21-CT05`, `C21-CT06`, `C21-CT07`, `C21-CT08` (`8` ca) | Kiểm chứng đủ `C21-P01`, `C21-P02` (`200 OK` vs `409`), `5` Published Events, `Revoke`, `Sanitized Task`, `INV-27` & `DR 5-step Fence`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **Hợp nhất Portal `M05`, `M15` & BI `M18`** | `C05-CT02`, `C05-CT10`, `C05-CT15`, `C05-CT16`; `C15-T01`, `C15-T07`, `C15-T13`, `C15-T14`; `C18-CT06`, `C18-CT10` (`10` ca) | Portal `M05` Non-Disclosure (`DISPUTED -> UNDER_REVIEW`, `404` Payout/Disputes), Portal `M15 PORTAL_CLIENT_DIRECT` (`C15-P01` BOPLA, `C15-P04` `200 OK` vs `409` `U19`), `M18` `Scope 4` `INV-17/20`. | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |

### 6.2. Ma trận Ca Kiểm chứng Dẫn xuất Tích hợp Lát cắt (`SL08-T01..SL08-T14` & `SL08-UAT01..03` — `INV-26/27/28`)

| Mã Test | Mục tiêu & Kịch bản Tích hợp Liên Module (`SL08`) | Kết quả Kỳ vọng Bắt buộc (Tách `200 OK` vs `409/403/404/422` theo `INV-28`) | Build / Actual | Status / Evidence |
|---|---|---|---|---|
| `SL08-T01` | Chế độ `NONE` Độc lập (`INV-17`, `U08`): Tạo `Partner_Data_Profiles = NONE` (không token `M19`), vận hành `M02/M08/M16/M09/M17` và gọi `C21-P01` | Toàn bộ luồng Agency chạy `200 OK`; `C21-P01` trả `NOT_APPLICABLE_PARTNER_NONE`; UI/Report hiện `Unavailable` không hiển thị `0`, `0` spam cảnh báo kết nối | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T02` | Cô lập `2 CLIENT` Workspace Cùng Tenant + `1` Tenant Khác & Bridge (`P-T02/03/36`, `CMO-U22`, `INT18`): Truy vấn profile/shop/count/file đối tác B từ đối tác A, hoặc tạo profile sai bridge `M14/M08` | Chéo khách/chéo tenant trả cứng `404 RESOURCE_NOT_FOUND_OR_DENIED` (`0` lộ bộ đếm/tên shop); sai bridge trả `403 PARTNER_SCOPE_FORBIDDEN` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T03` | Luồng `SUMMARY` (`M21-F04`, `INV-19`): (A) Gửi observation `value = NULL` có `missing_reason` rồi Partner Approver `/confirm`; (B) Gửi `period_end <= period_start` hoặc sai `basis` | (A) `201/200 OK` gắn `PARTNER_REPORTED` (chưa `RECONCILED`), correction tạo bản ghi mới gắn `supersedes_id`; (B) Trả `422 METRIC_BASIS_MISMATCH` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T04` | Luồng `FILE (CSV)` An toàn & Crash Resume (`M21-F05`, `INV-26`, `U18`): (A) Nạp CSV `CLEAN` qua `Lane 3`, tiêm lỗi crash giữa validate/commit rồi resume; (B) Nạp tệp `INFECTED`/macro hoặc dòng `NaN/Infinity` | (A) Worker mới lấy `lease_token` mới hoàn tất nguyên tử `0` partial publish; (B) Khóa `REJECTED` (`422 ASSET_NOT_CLEAN` / `FILE_UNSUPPORTED`), lỗi từng dòng ghi vào `Partner_Import_Row_Errors` sạch PII | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T05` | Chống Cộng Trùng Overlap & CAS Đối soát (`INV-20`, `INV-28`): (A) Có cả `SUMMARY` & `FILE` cùng phân vùng, reviewer chọn `1` nguồn hiệu lực (`200 OK`); (B) `2` reviewer đồng thời gửi quyết định cùng `expected_row_version` | (A) `M18 Scope 4` & `/v1/partner-results` chỉ nhận đúng `1` `effective_dataset_version_id` (`0` cộng tổng); (B) `1` bên thắng `200 OK`, bên thua nhận `409 STALE_ROW_VERSION` giữ `100% Draft` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T06` | `Partner_Report_Snapshots` Bất biến, Caveats & Correction (`M21-F10`, `INV-19`): (A) Publish bản `PARTIAL/STALE` thiếu `caveat_acceptance`; (B) Publish bản `v1` hợp lệ rồi nạp dataset mới tạo `correction v2` | (A) Chặn `422`; (B) `v1` khóa cứng `content_sha256` bất biến (`v1 -> SUPERSEDED`), `v2` trỏ `supersedes_id = v1` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T07` | `Feature Flag Closure` `4` Cờ `OFF` (`GM6-21-02`, `BR-P20`, `P-T16/31`): Gọi trực tiếp endpoint/job cho `FILE XLSX`, `API_READ /sync`, `Order Drill-down /order-snapshots` & auto-create `M21-F12` | Tất cả trả cứng `422 CAPABILITY_DISABLED` thống nhất trên UI, API, worker và export; AM vẫn tạo `Partner_Exception_Cases` thủ công có `business_key` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T08` | Thu hồi Quyền Tức thì (`BR-P03`, `P-T05/30/35`) Không Đợi Purge: Xếp hàng batch `FILE` + tạo link export `SEC03`, sau đó gọi `POST /revoke` | `M21.PartnerSharingRevoked` đẩy `M14` revoke grants & bump `permission_version`; job đang chờ bị hủy (`0` commit), link export cũ trả `401/403` ngay lập tức trước khi chạy retention cleanup | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T09` | Bàn giao `C21-P02` (`M14-F06`) & `INV-28` (`P-T42`, `C21-CT05/06`): (A) `LIST_OPEN_ITEMS` -> `TRANSFER_OWNERSHIP` hợp lệ + replay cùng hash; (B) Cùng `idempotency_key` khác `request_hash` hoặc đua cùng `expected_row_version` | (A) Trả `200 OK` (`idempotent_replay = true` ở lần lặp) bàn giao đủ `4` loại thực thể sạch PII; (B) Trả cứng `409 IDEMPOTENCY_PAYLOAD_CONFLICT` / `409 STALE_ROW_VERSION` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T10` | Hợp nhất Portal `M05 PORTAL_CLIENT` Non-Disclosure (`GM5-08`, `C05-CT02/15/16`): (A) `PORTAL_CLIENT` gửi `C05-P02` giới thiệu khách trùng Deal mở + replay đúng hash; (B) Đọc trạng thái qua `C05-P01` & thử gọi `Referral_Payout_Batches` / `Referral_Disputes` | (A) Server chuyển ngữ cảnh `M05 SERVICE_PRINCIPAL` xử lý `200 OK` (lần `2` `idempotent_replay = true`; khác payload trả `409`); (B) `C05-P01` ánh xạ `DISPUTED -> UNDER_REVIEW`, che `100%` Sales/Deal, bảng nội bộ trả cứng `404` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T11` | Hợp nhất Portal `M15 PORTAL_CLIENT_DIRECT` (`GM4-06`, `C15-T01/07/13/14`, `INV-28`): (A) Đọc `C15-P01` từ `PORTAL_CLIENT`; (B) Gửi `C15-P04` với `expected_aspect_sha256` khớp vs `expected_aspect_sha256` cũ (`U19`) hoặc user ngoài `authorized_client_approvers[]` | (A) Cắt sạch `AGENCY_OWN_ACQUISITION` & `total_planned_production_amount`; (B) Hash khớp trả `200 OK` qua `PORTAL_CLIENT SECURITY DEFINER` Write Port; hash cũ trả `409 ASPECT_HASH_CHANGED_SINCE_REVIEW` (giữ `Draft`); sai approver trả `403` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T12` | `HISTORICAL_CUTOVER` (`OC09`), Attribution `SUM <= 1.0` & Task `Done` (`INV-05`): Nạp lô `HISTORICAL_CUTOVER`, thử ghi `credit = 1.2`, và hoàn tất Task `M16` liên kết `Partner_Exception_Cases` | Lô lịch sử phát `0` task `M21-F12` hay chiến dịch live; `credit > 1.0` trả `422 ATTRIBUTION_CREDIT_SUM_EXCEEDED`; `M16.TaskCompleted` không tự đóng case | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T13` | Xuất An toàn `INV-24` & CSV Formula Safety (`M21-F14`, `P-T38`): Xuất báo cáo chứa `=HYPERLINK(...)`, `+1+1`, `@SUM(A1)` và số âm hoàn tiền `-500000` qua `M23-F07 -> M24-F08 -> SEC03` | Chuỗi công thức bị trung hòa an toàn, số âm `-500000` giữ nguyên `Decimal`, tải có watermark & recheck ACL sống, log sạch PII/token | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-T14` | `INV-27` Multi-Subject Erasure & `DR 5-step Fence` (`P-T37/41`, `C21-CT08`, `CEO-U26`): Xóa PII `2` chủ thể `S1, S2` trên `3` bảng `Content-Immutable` (có rồi gỡ `Legal_Hold`) và diễn tập PITR restore dưới `MAINTENANCE_COMPLIANCE_LOCK` | Khi còn Hold ghi `pending_erasure_ledger_ids[]`; khi gỡ Hold `privacy_erasure_system_role` scrub đủ `2` chủ thể (`REDACTED-SUBJECT-#<short_hash>`), giữ nguyên `content_sha256` gốc & tính `redacted_content_sha256`; hậu DR chặn `503`, đối soát grant/deletion ledger, `0` tái kích hoạt token cũ | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-UAT01` | Day-in-the-Life UAT #1: Đối tác A `NONE` vận hành trọn vẹn & báo cáo `Unavailable` không fake `0` | `0` chặn luồng Agency, `0` nhãn `partner-reported/reconciled` giả, `0` spam alert | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-UAT02` | Day-in-the-Life UAT #2: Đối tác B `SUMMARY -> FILE CSV` + overlap `INV-20` + correction `v2` + `revoke` tức thì | `0` cộng trùng, `v1` bất biến, `0` rò chéo `2 CLIENT` workspace, `revoke` cắt tải tức thì | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL08-UAT03` | Day-in-the-Life UAT #3: Hợp nhất `/portal/*` B2B với `M05` Non-Disclosure & `M15 PORTAL_CLIENT_DIRECT` (`200` vs `409`) | `0` rò thông tin nội bộ Deal/Sales/chi phí, `404` cho `/app/*` & `M06/M22/M23`, `409` giữ `Draft` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |

---

## 7. Danh sách Gate Sẵn sàng (`Ready / Exit Criteria`) & Blocking Gaps

### 7.1. Tiêu chí Sẵn sàng Chuyển Sang Code (`Stage-Gate SL08 Entry`) & Nghiệm thu (`Exit`)

1. **Đã khóa Thiết kế (`Design Blocker = 0`):** `M21/C21`, `M05/C05`, `M15/C15` cùng nền tảng `M14/M16/M18/M19/M20/M23/M24` đều đã khóa `Reviewed` / `Reviewed (Conditional)`; kiến trúc vật lý PG-First (`ADR-010`) & thiết kế Portal `/portal/*` (`UX-IA-DESIGN-SYSTEM.md`) đã duyệt.
2. **Điều kiện Mở khóa Code & Go-Live `SL08 P0`:**
   - **Không cần tài khoản Pancake để bắt đầu `NONE / SUMMARY / FILE (CSV)`**; thiếu xác minh API (`P-O03` / `GAP-M19-10`) chỉ chặn nhánh `API_READ P1`.
   - Trước code: có phê duyệt chuyển giai đoạn (`[OPEN-GAP: GAP-01]`), chốt OpenAPI & DDL vật lý từ `Master 5.21` (`[OPEN-GAP: GAP-04, GAP-10]`), review mô hình `immutable dataset` & `source_precedence`, thu thập phản hồi Phần A trên [Phiếu hỏi Wave 6](../../03-planning/gates/wave6-partner-hrm-questionnaire-20261206.md) cho `P-O01..08` (tối thiểu `P-O02/04/05/06` cho các mode dự kiến bật live).
   - Trước enable (`Exit`): `100%` ca `P0` áp dụng (`P-T01..15`, `P-T21..42`, `C21-CT01..08`, `SL08-T01..14`, `SL08-UAT01..03`) chạy đạt thật trên PostgreSQL `16` (`Testcontainers` + E2E dưới runtime role), kiểm chứng ACL/count/file/export, `NULL != 0`, overlap/correction, `revoke` tức thì, `restore drill` đối chiếu deletion/grant ledger và hashes; các ca `P-T16..20` (`API_READ P1`) chưa bật có bản ghi `applicability = false` rõ ràng; đo `P-NFR` áp dụng với build/dataset/machine cụ thể; đào tạo AM/Analyst/Reviewer/Ops hoàn tất; `0` lỗi **no-go** (sai khách, sai tiền, giả verification).

### 7.2. Bảng Blocking Gaps Đang Mở của `SL08` (Khớp `1:1` [GAPS.md](../../03-planning/GAPS.md) & [Phiếu hỏi Wave 6](../../03-planning/gates/wave6-partner-hrm-questionnaire-20261206.md))

| Nhóm Miền | Mã `[OPEN-GAP]` Đăng ký tại `GAPS.md` | Tham số / Chính sách Còn mở & Hành vi `Fail-Closed / Safe Default PoC` tại `SL08` | Mức Chặn & Người Quyết định |
|---|---|---|---|
| **Chuyển giai đoạn & Hạ tầng** | `[OPEN-GAP: GAP-01, GAP-04, GAP-10, GAP-12, GAP-14, GAP-17]` | Giữ `Documentation-Only` (`GAP-01`), chốt DDL/OpenAPI & bộ test thật (`GAP-04`, `GAP-10`), dự toán & `RPO/RTO` DR lõi (`GAP-12`), cổng tải `SEC03` sạch mã độc (`GAP-14`), ngưỡng DLP export (`GAP-17`). | Chặn Code/Go-Live — Chủ dự án + Tech Lead + Security |
| **`M21` Sizing, Authority & API (`P-O01..03`)** | `[OPEN-GAP: P-O01, P-O02, P-O03, GAP-M19-10]` | Chuẩn hóa số lead B2C & `2.000–5.000` đơn/tháng (`P-O01` — dùng profile PoC tạm `<= 5.000` đơn/tháng `ADR-010`); thẩm quyền chia sẻ phía đối tác (`P-O02` — mặc định `DRAFT/NONE`); PoC Pancake/POS scopes chỉ đọc (`P-O03`, `GAP-M19-10` — khóa cứng `ENABLE_M21_API_READ_P1 = OFF` & `FLAG_M21_PANCAKE_SYNC = OFF`, chỉ chặn `P1`). | `Phiếu hỏi Wave 6` (`P-O01/02` chặn Go-Live; `P-O03` chỉ chặn `API_READ P1`) — Chủ dự án + AM + Data Owner + Integration Owner |
| **`M21` Chỉ số, Template & Đối soát (`P-O04..05`)** | `[OPEN-GAP: P-O04, P-O05]` | Từ điển chỉ số, basis thuế/ship/hoàn/cutoff & tolerance (`P-O04` — thiếu tolerance đẩy `REVIEW_REQUIRED`, không tự khớp); template CSV/XLSX, `source_precedence` & crosswalk (`P-O05` — giữ `ENABLE_M21_FILE_XLSX_P0 = OFF`, chỉ cho dry-run tới khi duyệt `mapping_version`, cấm sum overlap `INV-20`). | `Phiếu hỏi Wave 6` (Chặn commit `FILE` live & xuất bản chỉ số tính) — Analytics + Data Steward + Client |
| **`M21` Privacy, Vận hành & Ngoại lệ (`P-O06..08`)** | `[OPEN-GAP: P-O06, P-O07, P-O08, GAP-M08-03, GAP-M14-02, GAP-M20-05]` | Chính sách retention `5` nhóm/hold/DPA/audience (`P-O06`, `GAP-M08-03`, `GAP-M14-02` — khóa `O06 = AGGREGATE_ONLY`, `ENABLE_M21_ORDER_DRILLDOWN_P1 = OFF`, tắt auto-purge); lịch độ tươi/alert/nhân sự (`P-O07` — tách `FRESH/STALE`, không gắn real-time); rule ngoại lệ & phạm vi hoa hồng (`P-O08` — khóa `ENABLE_M21_EXCEPTION_TASK_P0 = OFF`, cấm dùng outcome tính phí/hoa hồng); gỡ chặn suppression (`GAP-M20-05`). | `Phiếu hỏi Wave 6` (Chặn live intake/auto-purge/auto-task) — Privacy Owner + Service Owner + Finance + Ops |
| **Liên kết Health & Hợp nhất Portal (`M05 / M15 / M17 / M18`)** | `[OPEN-GAP: GAP-M17-03, GAP-M18-01, GAP-M05-01, GAP-M15-02]` | Trọng số điểm sức khỏe gộp `4` chiều (`GAP-M17-03`, `GAP-M18-01` — giữ `composite_health_score = NULL`, công nhận `M21 = NONE`); tham số chính sách thưởng Referral (`GAP-M05-01` — `PENDING_POLICY_FAIL_CLOSED`); ma trận duyệt ngoại lệ `5` khía cạnh chiến dịch (`GAP-M15-02` — giữ `Fast-Path Aspect Auto-Match`). | `Luồng C v5` (Chặn điểm gộp & auto-reward live) — Chủ dự án + CMO + CFO + CX Lead |
