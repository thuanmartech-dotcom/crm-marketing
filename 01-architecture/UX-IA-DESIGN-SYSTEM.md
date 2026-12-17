# Kiến trúc Thông tin, Hệ thống Thiết kế Giao diện & Đặc tả Wireframe 6 Màn hình Lõi (`UX-IA-DESIGN-SYSTEM`)

> **Trạng thái:** `Approved (Wave 6 Step 20b-1 — DEC-20261205-STEP20B1-GRILL-ME; Rolling-Wave SL00 Shell 3 /ops/* & packages/ui Active per DEC-20261216-STAGE-GATE-SL00; Shells /app/*, /portal/*, /ext/* Locked 404 CAPABILITY_DISABLED in SL00)`  
> **Nguồn chuẩn & Truy vết:** [Master v2.0](../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`2.7–2.8`, `3.0#L412–L414`, `6.1–6.8`, `7.1–7.4`, `8.1–8.5`, `NFR01..12`, `ONFR01..04`), [INVARIANTS.md](INVARIANTS.md) (`INV-01..28`), [GLOSSARY.md](GLOSSARY.md), [INDEX.md](INDEX.md), [ADR-002](decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md), [ADR-003](decisions/ADR-003-PERMISSION-VERSION-CACHE-AND-MODE-GOVERNANCE.md), [ADR-006](decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md), [ADR-007](decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [ADR-010](decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [CONTRACTS-REGISTRY.md](../02-specs/CONTRACTS-REGISTRY.md), [WAVE-6-PLAN.md](../03-planning/waves/WAVE-6-PLAN.md) và [DEC-20261205-STEP20B1-GRILL-ME](../03-planning/audits/wave6-step20b1-grill-me-decisions-20261205.md) (`GM6-01..07`).  
> **Mục đích:** Đóng vai trò **Cầu nối UX & Frontend Architecture duy nhất** giữa `24/24` đặc tả nghiệp vụ (`02-specs/modules/`) + `24` Public Contracts (`02-specs/contracts/`) với giai đoạn đóng gói Slice (`SL00–SL11`) và triển khai mã nguồn bởi đội `1–3` kỹ sư + AI Coding Agent.

---

## 1. Phạm vi, Nguyên tắc Cốt lõi & Quy ước Nhãn Nguồn

1. **Ranh giới Giai đoạn (`Rolling-Wave — SL00 Only`):** Tài liệu này khóa đặc tả giao diện, luồng điều hướng, hợp đồng trạng thái lỗi, quy tắc che dữ liệu (`BOPLA` / `Non-Disclosure`) và bố cục Wireframe `[Z1..Zn]`. Từ mốc `DEC-20261216-STAGE-GATE-SL00`, chỉ **Shell 3 (`/ops/*`) & `packages/ui`** trong `crm-monorepo/` được phép triển khai cho `SL00`; các bề mặt `/app/*`, `/portal/*`, `/ext/*` thuộc `SL01–SL11` tiếp tục bị khóa cứng `404 CAPABILITY_DISABLED` cho tới khi từng lát cắt qua `Stage-Gate`.
2. **Bốn Nguyên tắc Thiết kế Thực chiến chống "Quay lại Excel & Zalo cá nhân" (`RSK-02`):**
   - **Tốc độ Tác nghiệp `<= 3` Thao tác (`[MASTER]` `NFR09`):** Ghi kết quả cuộc gọi, tạo `Next Action`, mở hồ sơ khách từ Task hoặc Triage hội thoại thực hiện trong tối đa `3` thao tác điều hướng mà không làm mất ngữ cảnh đang mở.
   - **Progressive Disclosure Xuyên Sóng (`[PROPOSED]` `GM-04, GM-06, GM3-07/08, GM4-06, GM5-04/08`):** Chỉ yêu cầu tối thiểu `2–4` trường bắt buộc ở bước tiếp nhận đầu phễu (`Quick Lead <= 3`, `Quick Contact <= 2`, `Quick Booking <= 4`, `Ticket/VoC Quick Intake < 15s = 3`, `Quick Estimate <= 5`, `Simple Mode Quick Task = 2` chờ áp qua CR Bước `20b-2`); tự động điền ngầm `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id` từ phiên xác thực.
   - **Server-Authoritative Security & Zero Optimistic Lie (`[MASTER]` `3.0#L412`, `7.4#L3299`, `INV-02`):** Ẩn nút trên UI chỉ nhằm giảm nhiễu thị giác, **không bao giờ thay thế kiểm tra quyền `M14` hoặc lọc trường `BOPLA` tại Server DTO**; cấm báo thành công giả (`Optimistic Success`) đối với duyệt hợp đồng, ghi sổ tiền, gửi tin ra ngoài hay chuyển `Task = DONE` khi server chưa commit bền vững.
   - **Bảo toàn `100%` Bản nháp Người dùng (`Draft-Preserved on 409/422`):** Mọi xung đột phiên bản `409` (đua `Claim`, `row_version` cũ, `permission_version` thay đổi, đụng lịch `M13`, đổi hash khía cạnh `M15`) hoặc lỗi dữ liệu `422` đều phải giữ nguyên `100%` nội dung người dùng vừa nhập kèm công cụ đối chiếu/chọn lại.
3. **Quy ước Nhãn Nguồn:** `[MASTER]` chỉ quy định có sẵn trong Baseline Master v2.0; `[PROPOSED]` kèm `decision_ref` chỉ thiết kế kiến trúc đã được Chủ dự án phê duyệt qua `/grill-me`; `[OPEN-GAP: GAP-...]` chỉ tham số chính sách đang khóa `Fail-Closed` chờ [Phiếu hỏi Luồng C v5](../03-planning/gates/wave3-finance-legal-questionnaire-20261118.md).

---

## 2. Kiến trúc Thông tin Tổng thể (`Information Architecture`) & Cô lập `3` Route Shell (`GM6-01`)

### 2.1. Sơ đồ Phân tách Không gian Làm việc & Điều hướng Tổng thể

Theo phán quyết `[PROPOSED]` (`DEC-20261205-STEP20B1-GRILL-ME` / `GM6-01`), ứng dụng Frontend được đóng gói trong **`1` codebase `apps/web` (`React 19 + Vite 6 + TanStack Router`)** nhưng tách cứng thành **3 Route Shell có cây điều hướng, kho lưu trữ phiên và bộ nhớ đệm `TanStack Query` cô lập hoàn toàn** (kèm `1` bề mặt chứng từ đơn không trạng thái `/ext/*` cho khách lẻ `B2C`), triệt tiêu nguy cơ rò rỉ cache/menu chéo giữa nội bộ Agency và cổng khách hàng (`INV-01`, `CEO-U17`, `NFR07`):

```mermaid
flowchart TD
  Entry["Cổng Định tuyến Ứng dụng Web (apps/web)"] --> Guard{"Xác thực Principal & Loại Workspace (M14 C14)"}

  Guard -->|"USER + workspace_type = AGENCY"| S_Agency["Shell 1: /app/* — AGENCY Backoffice (2 Chi nhánh / 1 Pháp nhân)"]
  Guard -->|"PORTAL_CLIENT + workspace_type = CLIENT (B2B)"| S_Portal["Shell 2: /portal/* — CLIENT Portal B2B (Magic Link + OTP, O06 = AGGREGATE_ONLY)"]
  Guard -->|"TECH_ADMIN / OPS_ADMIN / PRIVACY + SYSTEM"| S_Ops["Shell 3: /ops/* — SYSTEM Platform, Privacy & DR Fence Console"]
  Entry -->|"Token + Email/SMS OTP (B2C U05, 0 Workspace)"| S_Ext["Bề mặt Phụ: /ext/* — Single-Document OTP Surface (Quote / Biên nhận Ticket / Khảo sát)"]

  S_Agency --> A_Nav1["Nhóm Tác chiến Hàng ngày: Hôm nay Hub (M02+M16+M13) | Hộp thư M03 | Lịch M13"]
  S_Agency --> A_Nav2["Nhóm Khách hàng & Doanh thu: Khách hàng 360 M01 | Lead & Deal M02 | Báo giá M07 | Hợp đồng M08"]
  S_Agency --> A_Nav3["Nhóm Chuyển giao & Tăng trưởng: Dự án & Đầu ra M16 | Chiến dịch M15 | Hỗ trợ & VoC M11/M12 | Hành trình & Giới thiệu M04/M05"]
  S_Agency --> A_Nav4["Nhóm Quản trị Theo Quyền: Tài chính & Ngân sách M09/M10/M17 | Báo cáo BI M18 & Đối tác M21 | Nhân sự M22 | Tổ chức M14"]

  S_Portal --> P_SL04["Mở từ SL04: Đầu ra & Nghiệm thu (M16) | Hợp đồng & SOW (M08) | Hỗ trợ SLA (M11) | Phản hồi Recovery (M12)"]
  S_Portal --> P_SL05["Mở từ SL05: Báo cáo Kỳ PUBLISHED (M18)"]
  S_Portal --> P_SL06["Mở từ SL06+: Xem & Duyệt Báo giá (M07) | Kế hoạch Thành công (M08)"]
  S_Portal --> P_SL08["Mở từ SL08: Duyệt Khía cạnh Chiến dịch (M15) | Kết quả Đối tác (M21) | Giới thiệu (M05)"]

  S_Ops --> O_Mod["Cấu hình Cờ & Chính sách (M23) | Sổ Kiểm toán & Break-Glass (M23-F03/F06) | Tích hợp & DLQ (M19/M24) | Tuân thủ & DR Fence (M20)"]
```

### 2.2. Ánh xạ `13` Mục Điều hướng Chuẩn `Master 3.0#L414` sang Cấu trúc Menu `/app/*` (`AGENCY`)

Menu bên trái của `/app/*` chỉ hiển thị mục mà **(a) Feature Flag của lát cắt tương ứng đã bật (`RV20`)** VÀ **(b) `M14` cấp quyền đọc tối thiểu cho vai trò hiện hành** (`[MASTER]` `3.0#L414` + `[PROPOSED]` `GM6-01`):

| # | Mục Menu Gốc (`Master#L414`) | Route Chuẩn (`/app/*`) | Module SSoT & Nguồn Dữ liệu | Quy tắc Hợp nhất IA & Lát cắt Kích hoạt |
|---:|---|---|---|---|
| 1 | **Công việc hôm nay** *(Hợp nhất thành **"Hôm nay"**)* | `/app/today` | `M02` (`TODAY_SALES_QUEUE`), `M16` (`MY_WORK_SUMMARY`), `M13` (`Confirmed Appointments`) | **`[PROPOSED]` (`GM6-01`):** Hợp nhất thành **1 Hub đa tab theo vai trò**: nhân sự Sales/AM mở mặc định tab `Ưu tiên Bán hàng (Sales Today)` + chuyển 1 chạm sang tab `Việc của tôi (My Work 4 tab con)`; nhân sự Delivery/Ops/Finance mở thẳng `Việc của tôi` tích hợp lịch hẹn `M13`. Mở từ `SL01` (`My Work`) & `SL03` (`Sales Today`). |
| 2 | **Hộp thư** | `/app/inbox` | `M03` (`INBOX_CONVERSATION_QUEUE`), `M24-F02/F04`, `M06` *(Side-Panel `SL07A`)* | Màn hình tác chiến #1 (`3-Pane Split-View`), `5` kênh P0 (`Zalo, Facebook, Telegram, Email, Voice Call`). Mở từ `SL02`. |
| 3 | **Khách hàng** | `/app/customers` | `M01` (`Contacts`, `Accounts`, `CUSTOMER_360_TIMELINE`, `Duplicate_Candidates`) | Màn hình tác chiến #4 (`Customer 360`, Danh bạ `B2B Accounts`, Hàng đợi gộp trùng của `Data Steward`). Mở từ `SL02`. |
| 4 | **Lead / Cơ hội** | `/app/pipeline` | `M02` (`Lead_Queues`, `LEAD_PIPELINE_BOARD`, `DEAL_PIPELINE_BOARD`) | Màn hình tác chiến #2 (`2` phễu `B2B` & `B2C`, Hàng đợi Lead che PII trước `Claim`). Mở từ `SL03`. |
| 5 | **Lịch** | `/app/calendar` | `M13` (`Appointments`, `Resources`, `Resource_Bookings`) | Dòng thời gian Nhân sự & Phòng họp/Thiết bị dùng chung + `Quick Booking Drawer` nhúng xuyên `M02/M03/M16`. Mở từ `SL03`. |
| 6 | **Báo giá** | `/app/quotes` | `M07` (`Service_Catalog_*`, `Quotes`, `Quote_Revisions`) | Màn hình tác chiến #5 (`Quick Estimate` $\rightarrow$ `Binding Quote` `4` rổ kinh tế, khóa `FAST_TRACK_APPROVED` trên `M02` khi mở). Mở từ `SL04`. |
| 7 | **Hợp đồng** | `/app/contracts` | `M08` (`Contracts`, `SOW_Versions`, `Orders`, `Start_Authorizations`) | Quản lý kích hoạt hợp đồng, bàn giao `1`-click Handoff sang `M16`, `2` đèn `Delivery Auth` vs `Media Spend Auth` (`SL05`). Mở từ `SL04`. |
| 8 | **Dự án / Đầu ra** | `/app/work` | `M16` (`Projects`, `Deliverables`, `Tasks`, `Work_Queues`, `Task_Reviews`) | Màn hình tác chiến #3 (`My Work`, `Team Work` [`List` ở `SL01`, `Kanban` ở `SL06`], `Deliverables & Client Review` ở `SL04`). |
| 9 | **Marketing** | `/app/marketing` | `M15` (`Briefs/IMC/Campaigns`), `M04` (`Journeys/Segments`), `M05` (`Referrals`) | Phân kỳ rõ: `M15` mở ở `SL04`; `M04` mở ở `SL06` (`+Segments` ở `SL07A`); `M05 Referral AGENCY-Only` mở ở `SL07A` (`Loyalty/Advocacy P2 = OFF`). |
| 10 | **Hỗ trợ / Phản hồi** | `/app/support` | `M11` (`Tickets`, `SLA`, `Ticket_Update_Promises`), `M12` (`Feedback`, `Recovery`, `CAPA`) | Mở từ `SL04` (`Major_Incidents` & khảo sát tự động `M12` giữ ẩn tới `SL07A`). |
| 11 | **Tài chính / Hoa hồng** *(Theo quyền)* | `/app/finance` | `M09` (`AR/Receipts/Allocations/4 Periods`), `M10` (`Commissions`), `M17` (`Budgets/Media`) | **Ẩn hoàn toàn với Sales thường & `TECH_ADMIN`** (`Master#L414`, `M14-AC02`); Sales chỉ xem phiếu tạm tính hoa hồng cá nhân của chính mình qua `C10-P01`. Mở ở `SL05`. |
| 12 | **Báo cáo** | `/app/reports` | `M18` (`KPI Dictionary`, `Executive/P&L`, `Report_Snapshots`, `Attribution`, `DQ`), `M21` (`SL08`) | Mở bảng cơ sở `M18` từ `SL03`, `Report_Snapshots` & P&L `4` lớp từ `SL05`, `Attribution/Schedules` ở `SL07A`, `Ad-hoc AST & Ads Export` ở `SL07B`, `M21` ở `SL08`. |
| 13 | **Quản trị & Nhân sự** *(Tách 2 vùng quyền)* | `/app/org` & `/app/hrm` (+ `/ops/*`) | `M14` (`Org/Members/Delegation/Handover`), `M22` (`HRM SL09–11`), `M23/M19/M20` (`/ops/*`) | Quản trị tổ chức/bàn giao (`M14`) & Nhân sự/Bảng lương (`M22`, khóa chặt quyền HR `Master 6.8`) tách rời khỏi `/ops/*` của `TECH_ADMIN` (`SEC06`). |

### 2.3. Ranh giới Cứng `Client Portal (/portal/*)` cho `B2B` vs Bề mặt `/ext/*` cho `B2C` (`GM6-01`, `U05`)

1. **`B2B` có `CLIENT workspace` (`/portal/*` — Màn hình lõi #6):**
   - Chỉ cấp định danh `Portal_Clients` (`principal_type = 'PORTAL_CLIENT'`) gắn cứng vào `CLIENT workspace` và đối soát quyền qua `M14.Contract_Workspace_Grants` (`ACTIVE`, trong hạn hiệu lực). **Cấm tuyệt đối** tạo `Membership` cho khách hàng tại `AGENCY workspace` (`CEO-U17`).
   - **Xác thực đăng nhập (`GM6-01`):** Dùng **Passwordless Magic Link kết hợp mã OTP 6 số qua Email đã xác minh (`C01.BindOrVerifyIdentityEvidence` [`Cổng 4 / C01-P04`] `VERIFIED`)**, phiên ngắn hạn (`HttpOnly, Secure, SameSite=Lax`), thu hồi tức thì qua `M14.Principal_Permission_Versions` khi hết hạn hợp đồng hoặc thu hồi grant.
   - **Khóa lộ trình bật Tab theo Slice (`RV20`):** Tab của module chưa mở ở lát cắt hiện hành bị loại bỏ hoàn toàn khỏi thanh điều hướng Portal (`SL04`: `Deliverables M16`, `Hợp đồng M08`, `Tickets M11`, `Phản hồi Recovery M12`; `SL05`: thêm `Báo cáo M18`; `SL06+`: thêm `Báo giá M07` & `Success Plans M08`; `SL08`: thêm `Duyệt Chiến dịch M15`, `Kết quả Đối tác M21`, `Giới thiệu M05`). **Trợ lý AI `M06` bị cấm vĩnh viễn trên Portal (`100%` trả `404`)**.
2. **Khách lẻ `B2C` (`account_id IS NULL, buyer_contact_id NOT NULL` — `/ext/*` & `5` Kênh `M03`):**
   - Tuân thủ [M11](../02-specs/modules/M11-TICKETS-SLA-INCIDENTS.md) (`#L427`) và `GM6-01`: khách lẻ `B2C` **không tạo `M01.Accounts` giả** và **không cấp tài khoản `CLIENT workspace`**.
   - Khi `M07` (`SL06+`), `M11` hoặc `M12` (`SL07A`) cần khách lẻ `B2C` xem/xác nhận một chứng từ đơn lẻ (Báo giá `buyer_contact_id`, Biên nhận Ticket, Phiếu khảo sát `{{survey_magic_url}}`), hệ thống cấp **Single-Document Action Link (`/ext/quotes/{token}`, `/ext/tickets/{token}`, `/ext/surveys/{token}`)** yêu cầu xác minh OTP trên đúng `buyer_contact_id` trước khi gọi `C14 SECURITY DEFINER` Write Port; nếu người gửi chưa xác minh danh tính (`PROVISIONAL_REPORTER`), áp dụng **`Zero-Disclosure` tuyệt đối (`CX-U12`)** chỉ hiện mã biên nhận, ẩn `100%` lịch sử/PII.

---

## 3. Ma trận Phân vai, Bảo vệ `BOPLA`, Quy tắc Thống kê & Hợp đồng Lỗi Toàn cục (`GM6-02`)

### 3.1. Quy tắc Bất biến về Kiểm soát Hiển thị, `BOPLA` & Thống kê

1. **Cấm Che Trường Nhạy Cảm bằng CSS/JS Phía Client (`BOPLA Server DTO Stripping`):**
   - Các trường giá vốn, biên lợi nhuận gộp, lương nhân sự, hoa hồng người khác, số tài khoản ngân hàng mã hóa, ghi chú nội bộ và dữ liệu `CAPA` liên khách hàng **phải bị cắt bỏ hoàn toàn khỏi JSON response tại tầng Server DTO** trước khi rời `apps/api` (trả kèm cờ siêu dữ liệu như `cost_visibility: "MASKED_BY_BOPLA"` hoặc `commercial_amounts_masked: true` để UI hiển thị nhãn *"Đã ẩn theo phân quyền"* thay vì `0 đ`).
2. **Chống Dò Tồn tại & Cấm Lộ Số Đếm Ẩn (`404 Non-Disclosure` — `INV-02`, `U17`, `CX-U01`, `NFR07`):**
   - Truy cập trực tiếp URL/ID của bản ghi thuộc `Workspace`, `Branch` hoặc `Account` ngoài phạm vi được cấp quyền bắt buộc trả **`404 RESOURCE_NOT_FOUND_OR_DENIED`** với giao diện trung tính duy nhất (*"Không tìm thấy dữ liệu hoặc bạn không có quyền truy cập"*).
   - Trên `Command Palette (Ctrl+K)`, `Federated Timeline 360` (`C01.QueryFederatedTimeline360` [`Cổng 5 / C01-P05`]), `My Work` (`W-T36`) và danh sách `Inbox/Pipeline`, `M14.CompileScopeFilter` chạy **trước** bước đếm badge và phân trang; **nghiêm cấm** hiển thị `total_hidden_count` hay thông báo kiểu *"Có 3 tin nhắn/công việc bị ẩn"*.
3. **Quy tắc Hiển thị Con số Kinh tế & Thống kê Chuẩn ([GLOSSARY.md](GLOSSARY.md) `§3`, `Master 8.1–8.5`):**
   - Tách rõ `4` Rổ Kinh tế trên mọi bảng/biểu đồ; **cấm cộng gộp `MEDIA_PASS_THROUGH` vào doanh thu dịch vụ Agency**.
   - Khi mẫu số `= 0` hoặc nguồn dữ liệu chưa sẵn sàng (`M21 = NONE`, `cost_basis_status = UNKNOWN`): bắt buộc hiển thị **`N/A (Unavailable)`** hoặc huy hiệu vàng **`Unknown`** — **tuyệt đối cấm hiển thị `0`, `0%` hay `100%`** (`M07-AC01`, `INV-17`, `U20`).
   - Khi cỡ mẫu quan sát `< 30` (`[OPEN-GAP: GAP-M14-05]`): bắt buộc hiển thị kèm **`tử số / mẫu số`** + cảnh báo `LOW_SAMPLE_WARNING` và khóa bảng xếp hạng nhân sự (`INSUFFICIENT_DATA`).
   - Mọi bảng chiếu đọc `M24-F06` bắt buộc hiển thị mốc **`Cập nhật lúc HH:mm:ss` (`last_refreshed_at`)** kèm trạng thái `FRESH` hoặc `LAG_SYNCING` (**cấm dán nhãn giả `"Realtime"`**).

### 3.2. Hợp đồng Xử lý Mã HTTP, Xung đột Phiên bản & Cờ Tính năng Toàn cục (`Global UI State Contract`)

Mọi màn hình trong `apps/web` dùng chung **1 Interceptor & Error Boundary chuẩn** dưới đây (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-02`):

| Tình huống / Mã Phản hồi Server | Mã Lỗi Chuẩn Tiêu biểu | Hành vi Bắt buộc của Giao diện (`apps/web`) | Bảo toàn `Draft`? |
|---|---|---|---|
| **Rollback Quyền sau DR (`401`)** | `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` *(khi `client_permission_version > db_version` theo `ADR-003`)* | **Cắt phiên ngay lập tức**, xóa trắng `100%` bộ nhớ `TanStack Query` + cache nhạy cảm cục bộ và điều hướng về màn hình Đăng nhập kèm thông báo phiên đã thu hồi (**cấm tự gọi làm mới cache**). | Xóa phiên theo khóa an ninh `ADR-003` |
| **Lệch `permission_version` khi Thực thi (`409`)** | `409 AUTH_PERMISSION_VERSION_STALE` *(ở `GUARDED_EXECUTION`: Bulk, Worker, Duyệt)* | Tải lại ngầm `permission_version` và quyền mới từ server; nếu vẫn còn quyền thì mời người dùng bấm xác nhận gửi lại, nếu đã mất quyền thì chuyển vùng thao tác sang chỉ-đọc. | **Giữ nguyên `100%` `Draft`** |
| **Xung đột CAS Nghiệp vụ (`409`)** | `CLAIM_ALREADY_TAKEN`, `STALE_ASSIGNMENT_OR_EPISODE_VERSION`, `TASK_VERSION_CONFLICT`, `REVISION_STALE`, `HOLD_ALREADY_EXPIRED`, `RESOURCE_PHYSICAL_CAPACITY_EXCEEDED`, `MERGE_PREVIEW_STALE_VERSION`, `ASPECT_HASH_CHANGED_SINCE_REVIEW` | Không xóa form đang nhập; hiển thị banner vàng đối chiếu thay đổi mới nhất từ đồng nghiệp (hoặc gợi ý `3` khung giờ rảnh gần nhất trên `M13`) để người dùng chọn hợp nhất hoặc hủy chủ động. | **Giữ nguyên `100%` `Draft`** |
| **Ngoài Phạm vi / Non-Disclosure (`404`)** | `404 RESOURCE_NOT_FOUND_OR_DENIED`, `404 CAPABILITY_DISABLED` | Render thẻ trống trung tính chuẩn, ẩn toàn bộ metadata liên quan, `0` tiết lộ sự tồn tại của bản ghi. | Không áp dụng |
| **Thiếu Thẩm quyền Hành động / SoD (`403`)** | `403 AUTH_RBAC_FORBIDDEN`, `403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE`, `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` | Giữ ngữ cảnh hiện tại, hiển thị rõ lý do bị chặn (ví dụ: *"Chế độ TEAM yêu cầu người duyệt khác người tạo — INV-22"*) và nút chuyển yêu cầu cho vai trò có thẩm quyền. | **Giữ nguyên `100%` `Draft`** |
| **Tải Tệp qua `Download Gateway SEC03` (`401/403/410/422`)** | `403 AUTH_PERMISSION_VERSION_STALE_DOWNLOAD`, `422 ASSET_NOT_CLEAN` *(kèm `ASSET_QUARANTINED_OR_INFECTED`)*, `410 EXPORT_LINK_EXPIRED` | Cấm mở tab trắng lỗi thô; hiển thị toast/modal giải thích rõ (`Đang quét virus PENDING`, `Tệp bị cách ly QUARANTINED`, `Liên kết hết hạn` hoặc `Quyền truy cập đã thu hồi`). | Không áp dụng |
| **Thiếu Chính sách / Chặn Tuân thủ (`422`)** | `422 POLICY_OR_CONSENT_MISSING_FAIL_CLOSED`, `422 TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED`, `422 VENDOR_TRANSFER_POLICY_BLOCKED` | Tô sáng đúng trường/điều kiện vướng (ví dụ tên khách còn `"Provisional #..."` hoặc `O05/O07/TIA = DRAFT`), kích hoạt chế độ nhập tay dự phòng (`fallback_manual_mode` cho `M06`). | **Giữ nguyên `100%` `Draft`** |
| **Khóa Bảo trì Phục hồi Thảm họa (`503`)** | `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` (`GM5-06`, `ADR-007`) | Bật dải băng toàn cục *"Hệ thống đang đối soát an toàn dữ liệu sau bảo trì (DR Fence)"*, tạm khóa toàn bộ nút ghi/gửi tin. | **Giữ nguyên `100%` `Draft` cục bộ** |
| **Cờ Tính năng `OFF` vs Chính sách `DRAFT`** | `Feature_Flag = OFF` (`RV20`) vs `M23.Policy_Versions = DRAFT` | **`Feature_Flag = OFF`:** ẩn `100%` menu/tab/nút khỏi DOM. **`Policy = DRAFT`:** hiện huy hiệu hổ phách `[Chưa cấu hình chính sách — Fail-Closed]` kèm mã `GAP-*` và vai trò cần phê duyệt. | Không áp dụng |

---

## 4. Hệ thống Thiết kế (`packages/ui`), Phím tắt An toàn Tiếng Việt & `5` Mẫu Layout Chuẩn (`GM6-02`, `GM6-03`)

### 4.1. Ngăn xếp Giao diện, Semantic Tokens & Khả năng Tiếp cận (`WCAG AA` — `NFR10`)

1. **Kiến trúc `packages/ui` cho AI Coding Agent (`GM6-02`):**
   - Sử dụng **`Tailwind CSS v4` + `shadcn/ui` xây trên `Radix UI Primitives` + `Lucide Icons`**, toàn bộ mã nguồn component đặt tường minh trong `packages/ui/src/components/` với kiểu dữ liệu TypeScript chặt chẽ nối trực tiếp sang `packages/contracts`.
   - **Mật độ hiển thị (`Density`):** Mặc định chế độ **`Compact`** cho các bề mặt tác nghiệp cường độ cao của Agency (`Inbox`, `Today`, `Kanban`, `Data Table`: chiều cao dòng bảng `32px–36px`, cỡ chữ cơ sở `13px/14px` tối ưu dấu tiếng Việt trên font `Inter` / `Be Vietnam Pro`); chế độ **`Comfortable`** (`15px`, khoảng thở rộng) cho `Client Portal (/portal/*)` và `/ext/*`.
2. **Bảng Tín hiệu Ngữ nghĩa Đa Kênh ("Không chỉ dùng màu" — `[MASTER]` `NFR10`):**
   - Mọi trạng thái bắt buộc kết hợp đồng thời **Màu nền/viền (độ tương phản `>= 4.5:1`) + Biểu tượng (`Icon`) + Nhãn chữ tường minh**:
     - `INTERNAL_NOTE` (Ghi chú nội bộ trên `M03` / `M11`): nền vàng nhạt (`amber-50`), viền đứt nét vàng đậm, biểu tượng ổ khóa nội bộ và tiêu đề cố định **`[Ghi chú nội bộ — Không gửi khách]`**, đồng thời đổi nút chính thành *"Lưu ghi chú nội bộ"*.
     - `SLA Clock`: Đang chạy (`Icon đồng hồ + còn X phút`), Sắp chạm hạn `>= 80%` (`Nền cam nhạt + Icon cảnh báo tam giác + Sắp quá hạn`), Vi phạm (`Nền đỏ nhạt + Icon chuông báo + Đã quá hạn +Xh`), Thiếu lịch/policy (`Nền xám/vàng + Icon tạm dừng + Chờ cấu hình lịch`).
     - `RESTRICTED_LEGAL_HOLD`: Dải băng đỏ sẫm cố định trên đầu hồ sơ **`[ĐANG GIỮ PHÁP LÝ (LEGAL HOLD) — CHỈ ĐỌC THEO THẨM QUYỀN]`**, vô hiệu hóa toàn bộ thao tác sửa/xuất/xóa.
     - `UNVERIFIED REPORTER — ZERO-DISCLOSURE LOCKED` (`M11` `CX-U12`): Dải băng hổ phách khóa tính năng chèn thông tin hợp đồng/khách hàng cho tới khi hoàn tất xác minh `C01.BindOrVerifyIdentityEvidence` (`Cổng 4 / C01-P04`).

### 4.2. Bản đồ Phím tắt Toàn cục An toàn Bộ gõ Tiếng Việt (`Telex / VNI Safe Keybindings` — `GM6-03`)

Để triệt tiêu lỗi gõ chữ tiếng Việt (`s, f, r, x, j, w, a, e, o, d`) bị bắt nhầm thành phím tắt kiểu Gmail/Linear khi nhân viên đang thao tác nhanh, hệ thống **cấm tuyệt đối phím tắt chữ cái đơn không kèm phím bổ trợ ở phạm vi toàn cục**:

| Tổ hợp Phím | Phạm vi Kích hoạt | Hành động Thực thi & Ràng buộc Quyền | Truy vết |
|---|---|---|---|
| `Ctrl+K` / `Cmd+K` | Toàn cục trên `/app/*` | Mở **`Command Palette`** tìm kiếm tiếng Việt có/không dấu (`M24-F01`, `limit <= 20`, đã lọc `CompileScopeFilter` & mask SĐT) và chạy lệnh nhanh trong `<= 3` bước. | `M24-F01`, `NFR09` |
| `F6` | Các màn hình `Split-View` (`L1`) | Chuyển tiêu điểm bàn phím tuần hoàn giữa `Khung Hàng đợi Trái` $\rightarrow$ `Khung Xử lý Giữa` $\rightarrow$ `Khung Hồ sơ 360 Phải` (`Landmark Skip-Link`). | `M24-F02`, `NFR10` |
| `Alt+C` | Trên `Inbox`, `Lead/Deal`, `Task`, `Customer 360` | Mở ngăn kéo **`Ghi cuộc gọi 2 chạm & Tạo Next Action`** kế thừa sẵn thực thể đang mở (thay cho phím đơn `C` dễ đụng chữ `c` tiếng Việt). | `M24-F01`, `M02 §5.3`, `NFR09` |
| `Alt+N` | Toàn cục trên `/app/*` | Mở hộp thoại **Tạo nhanh theo ngữ cảnh** (`Quick Lead <= 3 trường` / `Quick Task` / `Quick Ticket < 15s`). | `NFR09`, `GM6-03` |
| `Alt+B` | Trên `Inbox`, `Lead/Deal`, `Project` | Mở **`Quick Booking Drawer <= 4 trường`** (`M13`) kế thừa sẵn khách hàng & thực thể đang xem. | `M13 §5.1`, `GM6-03` |
| `/macro` *(gõ ở đầu dòng)* | Chỉ bên trong ô soạn tin `M03` / `M11` | Bật menu chọn **`Quick Replies / Macro`** (`M24-F04`), tự lọc biến ngữ cảnh theo `field_policy` và chỉ điền vào nháp composer (chặn `"Provisional #..."`). | `M24-F04`, `OM-G06` |
| `Ctrl+Enter` / `Cmd+Enter` | Chỉ bên trong ô Composer / Form | Gửi tin nhắn hoặc Lưu biểu mẫu hiện tại (có hộp xác nhận nếu gửi ra kênh ngoài ở chế độ khẩn). | `NFR10` |
| `Escape` / `↑` `↓` / `Tab` | Mọi Drawer, Modal, Dropdown | Đóng lớp phủ (bảo toàn `Draft` chưa xóa) và điều hướng danh sách chuẩn `aria-activedescendant`. | `NFR10` |

### 4.3. Năm (`5`) Mẫu Layout Chuẩn (`Canonical Archetypes`) & Đáp ứng Thiết bị / PWA Offline

1. **Năm Mẫu Layout Chuẩn cho AI Coding Agent tái sử dụng xuyên `24` module (`GM6-03`):**
   - **`Archetype L1 — 3-Pane Split-View Workspace` (`M24-F02`):** Gồm `Z1 Hàng đợi lọc keyset cursor (280–320px)` + `Z2 Không gian xử lý trung tâm (linh hoạt)` + `Z3 Ngữ cảnh 360 & Liên kết độc lập ACL (340–380px, kèm tab Co-Pilot ở SL07A)`. Áp dụng cho: `Omnichannel Inbox (M03)`, `Support Triage (M11)`, `Lead/Deal Detail Split-View (M02)`. **Quy tắc cứng `INV-02`:** Mỗi khung tự gọi query kiểm quyền `M14` riêng; lỗi hoặc `403` ở `Z3` không bao giờ làm sập `Z2`.
   - **`Archetype L2 — Action Hub & Dual-Funnel Kanban`:** Thanh chuyển chế độ/phễu cố định phía trên + dải thẻ chỉ số hành động (không hiện `%` giả khi mẫu nhỏ) + bảng danh sách nhóm theo hạn hoặc bảng kéo-thả có kiểm tra guard server trước khi chuyển cột (`BR-W02`) + ngăn kéo `Bulk Dry-Run -> Commit` (`M24-F03`). Áp dụng cho: `Hôm nay Hub & Pipeline (M02/M13)`, `My Work & Team Work (M16)`.
   - **`Archetype L3 — Master-Detail Federated 360 & Side-by-Side Diff Queue`:** Cột trái định danh/vai trò/consent + cột chính dòng thời gian hợp nhất theo con trỏ (`C01.QueryFederatedTimeline360` [`Cổng 5 / C01-P05`]) + chế độ đối chiếu song song `2` cột khóa phiên bản kép (`Merge Preview M01`, `Task Review v1 vs v2 M16`, `AI Side-by-Side Per-Field Review M06`).
   - **`Archetype L4 — Structured Multi-Basket Document Builder`:** Luồng `2` nấc (`Nháp Ước tính Nhanh` $\rightarrow$ `Chứng từ Ràng buộc`), chia khu vực tách biệt theo **`4` Rổ Kinh tế** + khung SOW cấu trúc + ngăn kéo `BOPLA Cost/Margin` chỉ render khi server trả dữ liệu cho vai trò có `FINANCIAL_COST_READ`. Áp dụng cho: `Catalog & Quoting (M07)`, `Contracts & Orders (M08)`, `Campaign Brief & IMC (M15)`.
   - **`Archetype L5 — Zero-Leak External Portal & Single-Doc Surface`:** Giao diện tối giản một cột trung tâm hoặc tab ngang phẳng, không có thanh tìm kiếm toàn cục (`Ctrl+K` bị gỡ bỏ hoàn toàn), chỉ hiển thị dữ liệu đã xuất bản (`PUBLISHED` / `CLIENT_REVIEW`) qua `Contract_Workspace_Grants`. Áp dụng cho: `Client Portal (/portal/*)` và `/ext/*`.
2. **Responsive Breakpoints & Ranh giới PWA Offline (`Master 7.4#L3296–L3300`, `GM6-02`):**
   - **Desktop (`>= 1280px`):** Hiển thị đầy đủ `3` cột của `Archetype L1` và bảng Kanban ngang.
   - **Tablet / Laptop nhỏ (`768px – 1279px`):** Hiển thị `2` cột (`Z1 + Z2`), thu gọn `Z3 Hồ sơ 360 / Co-Pilot` thành ngăn kéo trượt (`Slide-over Sheet`).
   - **Mobile PWA (`< 768px`):** Chuyển về bố cục `1` khung xếp chồng có thanh điều hướng đáy ưu tiên **`Hôm nay` (`Today`)**, `Hộp thư` và `Ghi nhanh`; Kanban chuyển sang chế độ danh sách lọc theo Stage.
   - **Ranh giới Offline PWA bất biến:** Service Worker & IndexedDB trên thiết bị di động **chỉ được phép lưu hàng đợi bản nháp ngoại tuyến cho `Ghi chú cuộc gọi/tương tác` và `Task nháp` gắn `client_operation_id`**; tuyệt đối **cấm** duyệt hợp đồng/thanh toán offline, **cấm** cache danh bạ PII diện rộng xuống máy cá nhân, **cấm** xuất file offline, tự động xóa sạch bộ nhớ cục bộ ngay khi hết phiên/`401` và bắt buộc mở hộp thoại người dùng tự chọn khi đồng bộ đụng xung đột version (không `Last-Write-Wins`).

---

## 5. Đặc tả Wireframe Chi tiết `6` Màn hình Tác chiến Lõi (`GM6-03`)

---

### 5.1. Màn hình Lõi #1 — `Omnichannel Inbox & Co-Pilot Side-Panel` (`M03`, `M24-F02/F04`, `M06`)

- **Đường dẫn & Archetype:** `/app/inbox` • `Archetype L1 (3-Pane Split-View: INBOX_360)` • Mở từ **`SL02`** (nhánh Co-Pilot mở từ **`SL07A/SL07B`**).
- **Vai trò sử dụng:** `CS / Trực Inbox`, `Sales / AM (LINKED_SUBJECT_OWNER)`, `Team Lead / Supervisor`, `Integration Operator` *(chỉ khi có Break-Glass)*; **`PORTAL_CLIENT` bị chặn cứng `404`**.

#### A. Khung Bố cục Wireframe (`[Z1..Z5]`)

```text
+----------------------------------------------------------------------------------------------------------------------+
| [Z0] TOPBAR AGENCY: [Chi nhánh: HCM/HN] | [Tìm nhanh Ctrl+K] | [+ Tạo nhanh Alt+N] | [Chuông M24-F05] | [User/Mode]  |
+---------------------------+--------------------------------------------------------+---------------------------------+
| [Z1] HÀNG ĐỢI INBOX       | [Z2] LUỒNG HỘI THOẠI & COMPOSER                        | [Z4] NGỮ CẢNH 360 & 9 SUBJECTS  |
| Kênh: [Tất cả|Zalo|FB|    | Khách: Nguyễn Văn A (VERIFIED)  [Zalo OA Chính thức]   | [Tab: Hồ sơ 360] [Tab: AI SL07A]|
|        Tele|Email|Call]   | Người trực: Lan CS | Đợt: Episode #2 | [Đặt lịch Alt+B]|---------------------------------|
| Lọc: [Chờ Triage (4)]     | SLA Phản hồi đầu: [Đang chạy - còn 09:42] (Safe 15p)   | Khách hàng (C01 LookupProfile): |
| [Chưa nhận Claim (7)]     |--------------------------------------------------------| SĐT: +84901234567 [DNC: Không]  |
| [Đợi Agent] [Cảnh báo SLA]|  --- Vạch ngăn Episode #1 (Đã đóng 12/11/2026) ---     | Công ty B2B: Cty TNHH Sao Việt  |
| Cập nhật: 13:05:10 [FRESH]|  --- Bắt đầu Episode #2 (Mở 05/12/2026 12:55) ---      | (Cảnh báo OC12 Reassign nếu có) |
|---------------------------|  [Khách 12:55]: Bên mình cần báo giá gói Ads Quý 1     |---------------------------------|
| > * Nguyễn Văn A   [Zalo] |  [Đã sửa 1 lần - Bấm xem lịch sử Message_Revisions]    | Hồ sơ Nghiệp vụ Liên kết (9 FK):|
|   "Cần báo giá..."  09p   |                                                        | + [Deal #DL-204: Gói Ads Q1]    |
|   [Đợi Agent] [Ep #2]     |  [Ghi chú nội bộ - Không gửi khách | Nam Sales 12:58]: | + [Quote #QT-88: Đang nháp]     |
|---------------------------|  "Khách cũ của anh, ngân sách khoảng 80tr/tháng nhé."  | + [Gắn thêm: Lead / Deal /      |
|   * Khách #8821     [FB]  |                                                        |    Quote / Ticket / Recovery /  |
|   SĐT: 090***1234 (Che)   |  [Lan CS 13:01]: Dạ em chào Anh Hùng, bên em đã nhận...|    Project / Deliverable /      |
|   [Nút: Nhận Claim 1 chạm]|  Trạng thái gửi: [ACCEPTED/SENT - Đã dừng đồng hồ SLA] |    Appointment / Conversation]  |
|---------------------------+--------------------------------------------------------+---------------------------------|
| (Bulk CONVERSATION:       | [Z3] KHUNG SOẠN THẢO (Chuyển chế độ rõ ràng):          | [Z5] TÁC VỤ NHANH & ĐỒNG HỒ SLA |
|  Ẩn hoàn toàn ở SL02;     | (o) Trả lời khách [Zalo]   ( ) Ghi chú nội bộ (Nền vàng| - [Triage 2 chạm -> Tạo Lead]   |
|  SL03+ chỉ mở Assign/     | Mục tiêu SLA: [Tự động gắn Ep #2] (Chỉ hỏi khi >= 2)   | - [Ghi cuộc gọi 2 chạm (Alt+C)] |
|  Tag/Resolve, cấm Send)   | [Nhập tin nhắn hoặc gõ /macro... Đính kèm qua SEC03  ] | - Đồng hồ SLA_Episodes: FRT 15p |
|                           | [Hủy nháp]                [Gửi phản hồi (Ctrl+Enter)]  |   (Dừng tại ACCEPTED/SENT)      |
+---------------------------+--------------------------------------------------------+---------------------------------+
```

#### B. Sơ đồ Điều hướng & Tương tác Màn hình #1

```mermaid
flowchart LR
  Q["Z1: Hàng đợi Unassigned (Che SĐT 090***1234)"] -->|"Bấm Claim 1 chạm (CAS)"| Claim{"Server kiểm row_version"}
  Claim -->|"200 OK"| Thread["Z2: Mở SĐT theo quyền & Bật Composer"]
  Claim -->|"409 CLAIM_ALREADY_TAKEN"| Refresh["Làm mới thẻ hàng đợi (Không mất nháp khác)"]
  Thread -->|"Chế độ Ghi chú nội bộ"| Note["Lưu INTERNAL_NOTE (Sales/AM ghi không kẹt 409)"]
  Thread -->|"Gửi trả lời ngoài (<=1 SLA tự gắn)"| Guard{"Kiểm C20.EvaluateOutboundCompliance & Chặn Provisional #"}
  Guard -->|"200 Enqueued (C19.EnqueueOutboundIntent)"| Receipt["Hiện QUEUED -> ACCEPTED/SENT (Dừng SLA) -> DELIVERED"]
  Guard -->|"409/422"| KeepDraft["Giữ 100% Conversation_Drafts cá nhân & Báo lý do"]
  Thread -->|"Triage <= 2 chạm (C03.TriageConversationSubject)"| Subj["Z4: Gắn 1 trong 9 FK Business_Subjects"]
```

#### C. Bảng Ràng buộc `Component × Port/API × BOPLA × 5 Trạng thái UI`

| Mã Vùng | Thành phần UI (`packages/ui`) | Port / Endpoint Kết nối | Quy tắc `BOPLA` & `Feature Flag` | 5 Trạng thái Chuẩn (`Empty / Loading / Error / 404-403 / 409`) |
|---|---|---|---|---|
| `Z1` | `InboxQueueList` (Keyset Cursor `50`) | `GET /productivity/v1/projections/INBOX_CONVERSATION_QUEUE` (`M24-F06`), `ClaimConversation` | Trước khi `Claim`: che cứng SĐT (`090***1234`), Email (`a***@domain.com`), ẩn tệp nhạy cảm (`masking_applied = true`). Ẩn Bulk toolbar ở `SL02` (`GM6-03`; khi mở ở `SL03+` ánh xạ `Assign/Tag/Resolve` sang đúng `4` enum `ASSIGN_OWNER \| ADD_TAG \| REMOVE_TAG \| CLOSE_NON_FINANCIAL` của `C24.ExecuteDryRunAndCommitBulkCommand`, cấm gửi tin hàng loạt). | `Empty`: *"Không có hội thoại chờ xử lý"*; `Loading`: skeleton 8 dòng; `Error`: nút thử lại kèm `correlation_id`; `404`: ẩn sạch hội thoại Page/nhánh khác (`0` `hidden_count`); `409`: báo đồng nghiệp vừa nhận `Claim`. |
| `Z2` | `ConversationThread` + `RevisionDrawer` | `C03.QueryAuthorizedConversationContext` (`C03-P05`), `AcknowledgeMessageEditReview`, `SEC03` Download | Ẩn `EMAIL_BCC` không thuộc hộp thư người xem (`OM-G05`); `TECH_ADMIN` bị che `100%` nội dung trừ khi có `Break_Glass_Grants` (`TTL <= 240p`); ẩn VoIP Callbar ở `SL02` (`GM-07`). | `Empty`: hướng dẫn gửi tin mở đầu; `Loading`: skeleton bong bóng chat; `Error`: giữ tin cũ + báo lỗi tải thêm; `403`: chặn tải tệp `SEC03` đã thu hồi quyền; `409`: banner có tin mới vừa đến. |
| `Z3` | `DualModeComposer` + `MacroPicker` | `SendConversationMessage` / `C03.SendScopedMessageFromDomain` (`C03-P03`, `LINKED_SUBJECT_OWNER`), `SaveConversationDraft`, `M24-F04` `/macro` | `Conversation_Drafts` cô lập RLS theo chính `author_principal_id` (Team Lead cũng không đọc nháp cá nhân cấp dưới); chặn `422 TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED` nếu còn `"Provisional #..."`. | `Empty`: placeholder theo kênh & khả năng adapter (`Master#L313`); `Loading`: khóa nút gửi chống đúp; `Error`/`422`: tô đỏ biến lỗi/DNC; `403`: khóa gửi ngoài nếu kênh chỉ nhận 1 chiều; **`409`: giữ `100%` nháp đang gõ**. |
| `Z4–Z5` | `SubjectContext360` (`9` FK) + `AiCopilotTab` (`SL07A`) | `C01.LookupAuthorizedProfileBatch` (`Cổng 2 / C01-P02`), `C03.TriageConversationSubject` (`C03-P01`), `C03.LinkOrUnlinkBusinessSubject` (`C03-P02`), `C06-P02/P03`, `C03-P06 UpsertAiApprovedConversationDraft` | Kiểm ACL `M14` độc lập từng thẻ liên kết (`INV-02`): CS thấy hội thoại nhưng thẻ `Deal/Contract` che số tiền (`commercial_amounts_masked = true`). Tab AI ẩn `100%` ở `SL00–SL06` (`RV20`); ở `SL07A` chỉ đẩy nháp đã duyệt vào `Conversation_Drafts` qua `C03-P06 UpsertAiApprovedConversationDraft` (cấm tự gửi). | `Empty`: nút `Triage <= 2 chạm`; `Loading`: skeleton độc lập không chặn `Z2/Z3`; `Error`: lỗi tải thẻ 360 không khóa khung chat; `403/404`: hiện *"Không có quyền xem chi tiết hồ sơ này"*; `409`: giữ nháp liên kết/nháp AI khi lệch version. |

---

### 5.2. Màn hình Lõi #2 — `Hôm nay (Today Hub), Lead/Deal Pipeline & Quick Booking` (`M02`, `M13`, `M24-F03`)

- **Đường dẫn & Archetype:** `/app/today` & `/app/pipeline` • `Archetype L2 (Action Hub & Dual-Funnel Kanban)` • Mở từ **`SL01`** (nhánh `My Work`) & **`SL03`** (`Sales Today`, `Pipeline`, `M13 Booking`).
- **Vai trò sử dụng:** `Sales`, `Sales Manager / Director`, `AM`, `Marketing Ops` *(chỉ xem đầu phễu được cấp)*, `Ekip/Resource Coordinator`.

#### A. Khung Bố cục Wireframe (`[Z1..Z5]`)

```text
+----------------------------------------------------------------------------------------------------------------------+
| [Z1] THANH CHUYỂN CHẾ ĐỘ "HÔM NAY" & PIPELINE:                                                                       |
| [Tab 1: Ưu tiên Bán hàng (Sales Today M02)] [Tab 2: Việc của tôi (My Work M16)] | Chuyển nhanh: [Bảng Kanban Phễu]   |
| Phễu Kanban: (o) Phễu B2B (Discovery -> Proposal -> Negotiation -> Won/Lost)  ( ) Phễu B2C (Offer -> Won/Lost)       |
| Công cụ: [+ Tạo Lead <=3 trường (Alt+N)] [Hàng đợi Lead Mới (12 - Che SĐT)] [Cập nhật lô Dry-Run (M24-F03)] [FRESH]  |
+----------------------------------------------------------------------------------------------------------------------+
| [Z2] DẢI 4 HỘP HÀNH ĐỘNG TRONG NGÀY (Khi ở Tab Sales Today — GET /v1/sales/today):                                   |
| [1. Lead Chờ Chạm SLA 60p: 5] | [2. Task & Lịch hẹn M13 Hôm nay: 6] | [3. Cần đặt lịch tiếp: 3] | [4. Deal OnHold: 2]|
|                                                                      (Không báo quá hạn giả!)                        |
+------------------------+------------------------+------------------------+---------------------+---------------------+
| [Z3] BẢNG KANBAN PHỄU B2B (Mỗi thẻ hiện: Tên KH, Người phụ trách, Hạn bước tiếp, Giá trị nếu có quyền BOPLA):       |
| CỘT 1: DISCOVERY (0 đ) | CỘT 2: PROPOSAL (>0 đ) | CỘT 3: NEGOTIATION     | CỘT 4: TẠM DỪNG     | CỘT 5: CHỐT WON/LOST|
|------------------------|------------------------|------------------------| (ON HOLD - Giữ cột) |---------------------|
| [DL-301: Cty Ánh Dương]| [DL-290: Mỹ phẩm Mia]  | [DL-275: Nha khoa Tâm] | [DL-260: Nội thất X]| Cổng Chốt Deal Won: |
| Giá trị: Chưa bắt buộc | Dịch vụ: 45.000.000 đ  | Dịch vụ: 120.000.000 đ | Đang ở: Proposal    | - SL03: Duyệt Fast- |
| Hẹn: 15:00 hôm nay     | Media:   80.000.000 đ  | [Hẹn lịch ngay Alt+B]  | Lý do: Chờ duyệt NS |   Track + PDF CLEAN |
| [Alt+C: Log gọi 2 chạm]| (Sales nhóm khác: Ẩn đ)|                        | Đếm giờ dừng: 48h   | - SL04+: Khóa cứng, |
|                        |                        |                        | Xét lại: 06/12/2026 |   bắt buộc Báo giá  |
+------------------------+------------------------+------------------------+---------------------+   M07 Accepted!     |
| [Z4] NGĂN KÉO ĐẶT LỊCH NHANH <= 4 TRƯỜNG (M13 Quick Booking Drawer — Trượt bên phải khi bấm Alt+B):                  |
| 1. Tiêu đề: [Tư vấn Gói Ads - Cty Ánh Dương (Tự điền)]  2. Hình thức: (o) Phòng họp  ( ) Online  ( ) Tại khách       |
| 3. Khung giờ gợi ý rảnh 1 chạm: [14:00-15:00 Hôm nay] [09:30-10:30 Mai]  4. Tài nguyên: [Phòng Họp A] (Khác: "Busy") |
| [Giữ chỗ tạm 30 phút (Safe Default)]                                     [Xác nhận Đặt lịch (C13-P02)]               |
|----------------------------------------------------------------------------------------------------------------------|
| [Z5] THANH TRẠNG THÁI OFFLINE PWA (Chỉ trên Mobile <768px): [Đang lưu 1 ghi chú cuộc gọi ngoại tuyến - op_id #99a1]  |
+----------------------------------------------------------------------------------------------------------------------+
```

#### B. Sơ đồ Luồng Tác nghiệp Màn hình #2

```mermaid
flowchart LR
  LQ["Lead_Queues (Che SĐT 090***1234)"] -->|"Claim 1 chạm (C02-P02)"| Call["Log Gọi 2 chạm (Alt+C) + Tự tạo Task C16"]
  Call -->|"Convert ở Discovery = 0 đ (C02-P03)"| Disc["Kanban Discovery"]
  Disc -->|"Nhập giá trị > 0 đ"| Prop["Proposal / Negotiation"]
  Prop -->|"Đặt lịch <= 4 trường (C13-P02)"| Book{"Kiểm GiST / FOR UPDATE"}
  Book -->|"200 Confirmed"| NextAct["Tự cập nhật Deals.next_action_at"]
  Book -->|"409 Đụng phòng/người"| AltSlot["Giữ 100% Draft + Gợi ý 3 giờ rảnh gần nhất"]
  Prop -->|"Chốt Won"| WonGate{"SL03 Fast-Track hay SL04+ C07 Quote?"}
  WonGate -->|"Đủ bằng chứng"| Won["DealWonHandedOff"]
```

#### C. Bảng Ràng buộc `Component × Port/API × BOPLA × 5 Trạng thái UI`

| Mã Vùng | Thành phần UI (`packages/ui`) | Port / Endpoint Kết nối | Quy tắc `BOPLA` & `Feature Flag` | 5 Trạng thái Chuẩn (`Empty / Loading / Error / 404-403 / 409`) |
|---|---|---|---|---|
| `Z1–Z2` | `TodayActionHub` + `QuickLeadModal` (`<= 3` trường) | `GET /v1/sales/today`, `C02-P01 IntakeLeadFromChannel`, `M24-F06 TODAY_SALES_QUEUE` | Tạo nhanh Lead mặc định mã vùng `VN (+84)`; thẻ `UNSCHEDULED_NEEDS_FOLLOWUP` tách riêng khỏi quá hạn thật; `CUTOVER_INFLIGHT` hiện ân hạn `72h`. | `Empty`: *"Bạn đã xử lý hết ưu tiên hôm nay"*; `Loading`: skeleton 4 hộp; `Error`: tải lại từng hộp độc lập; `404`: ẩn Lead khác chi nhánh; `409`: giữ nguyên 3 trường Lead đang nhập nếu trùng key. |
| `Z3` | `DualFunnelKanban` (`B2B` / `B2C`) + `BulkActionDrawer` | `C02-P02..P04`, `/stage-transition`, `/won`, `C24.ExecuteDryRunAndCommitBulkCommand` | **BOPLA Cứng (`M02 §4.5`):** Sales khác nhóm, CS và Marketing Ops bị cắt `service_amount / media_amount / total_amount = null` (`commercial_amounts_masked = true`); ẩn điểm AI `FR12` ở `SL03` (`RV20`), mở Rule Score thuần PG ở `SL07A`. Bulk cấm tuyệt đối đóng/chốt `DEAL` (`403`). | `Empty`: gợi ý nhận Lead từ hàng đợi; `Loading`: cột skeleton; `Error`/`422`: hoàn tác vị trí kéo thẻ nếu thiếu giá trị từ `Proposal` trở đi (`422 COMMERCIAL_AMOUNT_REQUIRED_FROM_PROPOSAL`); `403`: chặn chốt Won không qua cổng duyệt; `409`: giữ nháp ghi chú chuyển bước. |
| `Z4` | `QuickBookingDrawer` (`<= 4` trường) & `ResourceTimeline` | `C13-P01 QueryAvailabilityAndCalendarSlots`, `C13-P02 CreateOrHoldAppointmentBooking`, `C13-P03 ConfirmRescheduleOrCancelAppointment`, `C13-P04 RecordAppointmentOutcome` | Tài nguyên dùng chung hoặc lịch đồng nghiệp ngoài quyền chỉ hiện khối xám **`Busy (Shared Resource)`** (`appointment_id = null`); khóa cứng GPS `P2 = OFF` ở `SL03` (`M13-AC04`). | `Empty`: hiện khung giờ trống mặc định; `Loading`: khóa nút xác nhận; `Error`: giữ form; `404`: đoán ID lịch ngoài quyền trả trung tính; **`409`: bảo toàn `100%` Draft + tô đỏ phòng/nhân sự trùng + `3` gợi ý giờ trống** (hoặc xin Manager duyệt override trùng nhân sự). |

---

### 5.3. Màn hình Lõi #3 — `My Work, Task Core & Review Queue` (`M16`, `SL01`, Chuẩn bị `GM-06 Simple Mode`)

- **Đường dẫn & Archetype:** `/app/work` (và Tab `Việc của tôi` trong `/app/today`) • `Archetype L2 + L1 (TASK_CONTEXT_360)` • Mở từ **`SL01`** (`List` view; `Kanban` mở ở **`SL06`**; `Deliverables` mở ở **`SL04`**).
- **Vai trò sử dụng:** Mọi nhân sự nội bộ `AGENCY` (`Assignee`, `Creator`, `Collaborator`, `Reviewer`, `Watcher`, `Queue Manager / Team Lead`). *Lưu ý khóa phạm vi: file `M16`/`SL01` trên đĩa giữ `0` chạm ở Bước `20b-1`; thiết kế dưới đây tương thích sẵn `100%` với CR `GM-06 Simple Mode` sẽ áp ở Bước `20b-2`.*

#### A. Khung Bố cục Wireframe (`[Z1..Z4]`)

```text
+----------------------------------------------------------------------------------------------------------------------+
| [Z1] THANH ĐIỀU HƯỚNG WORK CORE & TẠO NHANH:                                                                         |
| Không gian: [AGENCY - Chi nhánh HCM] | Chế độ xem: [Danh sách (SL01+)] *(Bảng Kanban mở từ SL06)* | [Cập nhật FRESH] |
| 4 Tab Cố định: [1. Được giao (8)]  [2. Tôi giao (3)]  [3. Chờ tôi duyệt (2)]  [4. Theo dõi (5)]   *(Đã lọc trước ACL)|
| Tạo nhanh Task (Simple Mode GM-06 - Bước 20b-2): [Nhập tiêu đề công việc...] [Giao cho: Minh Thiết kế] [Enter = Tạo] |
+----------------------------------------------------+-----------------------------------------------------------------+
| [Z2] DANH SÁCH THEO 4 NHÓM HẠN (Cursor = 50):      | [Z3] CHI TIẾT TASK, RACI & NỘP/DUYỆT KẾT QUẢ BẤT BIẾN (INV-11): |
| [v] QUÁ HẠN (1)                                    | Mã: #TSK-1042 | Loại: PROJECT | Trạng thái: [IN_REVIEW]         |
|  * #TSK-1042 Thiết kế Key Visual Chiến dịch Tết    | Vai trò: Thực hiện: Minh | Duyệt: Lan Lead [Đổi người duyệt]    |
|    Nguồn: [TASK] | Hạn cam kết: Hôm qua 17:00      | Hạn gốc: 04/12 (Bất biến) | Hạn hiệu lực: 04/12 | Cam kết: 05/12|
|----------------------------------------------------| Phụ thuộc: [Phụ thuộc bị hạn chế truy cập (#TSK-0988)] (UC-W03) |
| [v] HÔM NAY (3)                                    | Hồ sơ CRM gắn kèm: [Chiến dịch Tết 2027] (Kiểm ACL độc lập)     |
|  * #APT-220 Họp tư vấn Cty Ánh Dương 15:00         |-----------------------------------------------------------------|
|    Nguồn: [CRM_APPOINTMENT - M13] [Chốt KQ 2 chạm] | [Z4] KHU VỰC NỘP BÀI (SUBMISSION v2) & SO SÁNH DIFF REVIEW:     |
|  * #PRM-019 Hẹn phản hồi Ticket S3 lúc 17:00       | Phiên bản nộp: [v2 - 05/12 11:20] | SHA-256: a8f3...91c2        |
|    Nguồn: [TICKET_PROMISE - M11]                   | [Xem so sánh v1 vs v2] | Tệp đính kèm: KV_v2.pdf [CLEAN - SEC03]|
|  * #TSK-1055 Chuẩn bị đề cương cá nhân [RIÊNG TƯ]  | Ghi chú: Đã chỉnh lại bố cục logo theo góp ý vòng 1.            |
|    (Ẩn 100% nội dung & số đếm với cả Cấp trên!)    | (Lưu ý INV-05: Duyệt Task DONE không tự nghiệm thu khách/chi!)  |
|----------------------------------------------------| Hành động Reviewer (Cấm Assignee == Reviewer W-T16):            |
| [>] SẮP TỚI (4)        [>] KHÔNG CÓ HẠN (0)        | [Trả làm lại (Bắt buộc nhập lý do)]     [Phê duyệt đúng bản v2] |
+----------------------------------------------------+-----------------------------------------------------------------+
```

#### B. Sơ đồ Vòng đời Nhận việc & Duyệt Kết quả Màn hình #3

```mermaid
flowchart LR
  Q["Hàng đợi Work_Queues (queue_manager_user_id NN)"] -->|"Offer / Claim CAS"| Run["IN_PROGRESS (Lưu Result Draft)"]
  Q -->|"Từ chối Offer (kèm lý do)"| BackQ["Trả lại Queue (Giữ nguyên queue_entered_at)"]
  Run -->|"Submit (Chốt content_sha256)"| Rev["IN_REVIEW (Khóa sửa Draft)"]
  Rev -->|"Assignee bấm Withdraw"| Run
  Rev -->|"Reviewer Reject có lý do"| Run
  Rev -->|"Reviewer Approve khớp version + hash"| Done["DONE (does_not_imply_acceptance = true)"]
```

#### C. Bảng Ràng buộc `Component × Port/API × BOPLA × 5 Trạng thái UI`

| Mã Vùng | Thành phần UI (`packages/ui`) | Port / Endpoint Kết nối | Quy tắc `BOPLA` & `Feature Flag` | 5 Trạng thái Chuẩn (`Empty / Loading / Error / 404-403 / 409`) |
|---|---|---|---|---|
| `Z1–Z2` | `MyWorkUnifiedList` + `QuickTaskBar` | `GET /v1/work/my` (`M24-F06 MY_WORK_SUMMARY`), `C16.CreateTaskByBusinessKey`, `POST /v1/tasks/{id}/claim` | `CompileScopeFilter` chạy **trước** khi tính số đếm trên 4 tab (`W-T36`); ẩn `100%` task `PRIVATE/PERSONAL` khỏi người khác kể cả CEO/Manager (`W-O04`); giữ nguyên nguồn `TASK \| CRM_APPOINTMENT \| TICKET_PROMISE` không nhân bản (`INV-04`). | `Empty`: *"Không có đầu việc trong nhóm này"*; `Loading`: skeleton theo nhóm hạn; `Error`: báo lỗi kèm mã tra cứu; `404`: ẩn task ngoài quyền; `409`: đua `ClaimFromQueue` báo người khác vừa nhận (`TASK_VERSION_CONFLICT`). |
| `Z3` | `TaskDetailPanel` + `DependencyBadge` | `C16` Lifecycle Commands, `POST /v1/tasks/{id}/stage-move`, `POST /v1/tasks/{id}/reopen-family` | `Watcher` bị khóa toàn bộ nút sửa (`403`); dependency ngoài quyền đọc chỉ hiện **`"Phụ thuộc bị hạn chế truy cập (#ID)"`**; ẩn đơn giá giờ công `Time_Entries.applied_rate_snapshot` nếu thiếu `FINANCIAL_COST_READ` (`GM-06`). | `Empty`: chọn 1 việc bên trái; `Loading`: skeleton 2 vùng; `Error`/`422`: chặn kéo sang `Done` chưa qua Review (`422 REVIEW_REQUIRED_BEFORE_DONE`) hoặc mở lẻ task con khi cha đã Done (`422 PARENT_DONE_REOPEN_FORBIDDEN`); `403`: chặn không đúng vai RACI; `409`: giữ nháp mô tả. |
| `Z4` | `ImmutableSubmissionDiff` & `ReviewerActionBox` | `PUT /v1/tasks/{id}/result-draft`, `WithdrawSubmission`, `POST /v1/submissions/{id}/reviews`, `SEC03` | Khóa nút sửa nháp khi đang `IN_REVIEW`; khóa nút `Approve` nếu người đang đăng nhập trùng `Assignee` (`W-T16`); tệp đính kèm tải qua `SEC03` sau khi `CLEAN`. | `Empty`: khung nộp kết quả lần đầu; `Loading`: tiến trình băm & quét tệp; `Error`: cấm hiện `DONE` giả trước khi server commit; `403`: chặn tự duyệt bài mình nộp; **`409`: nếu Assignee vừa `Withdraw` hoặc nộp `v+1`, cảnh báo Reviewer tải lại bản mới nhất & giữ nguyên nhận xét đang gõ**. |

---

### 5.4. Màn hình Lõi #4 — `Customer 360, B2B Accounts & Steward Merge Preview` (`M01`, `M20`, `M24-F06`)

- **Đường dẫn & Archetype:** `/app/customers` & `/app/customers/{contactId}` • `Archetype L3 (Master-Detail Federated 360 & Diff Queue)` • Mở từ **`SL02`**.
- **Vai trò sử dụng:** `Sales`, `AM`, `CS`, `Marketing`, `Data Steward` *(quyền gộp/tách hồ sơ trùng)*, `Privacy Owner`.

#### A. Khung Bố cục Wireframe (`[Z1..Z4]`)

```text
+----------------------------------------------------------------------------------------------------------------------+
| [Z1] THANH TÌM KIẾM TIẾNG VIỆT CÓ/KHÔNG DẤU (`pg_trgm + unaccent`) & TẠO NHANH <= 2 TRƯỜNG:                          |
| [Tìm tên "Nguyen Van A", SĐT, MST...] | [+ Tạo Contact <=2 trường (Mặc định VN +84)] | [+ Tạo Account B2B <=2 trường]|
| Hàng đợi Data Steward: [Hồ sơ Nghi trùng chờ duyệt: 3]  [Cần phân bổ lại sau Tách gộp (OC12): 1]                     |
+-----------------------------------+----------------------------------------------------------------------------------+
| [Z2] THẺ ĐỊNH DANH & ĐỒNG THUẬN   | [Z3] DÒNG THỜI GIAN HỢP NHẤT 360 (`C01.QueryFederatedTimeline360` — Cổng 5):    |
| Tên: Trần Minh Hoàng              | Bộ lọc: [Tất cả] [Hội thoại M03] [Giao dịch M02/07/08] [Hỗ trợ M11/12] [Hành trình]|
| Định danh: [VERIFIED]             | Cập nhật: 13:10:05 [FRESH] — *(Tuyệt đối KHÔNG hiện "Có X mục bị ẩn" — U17!)*    |
| Vòng đời:  [CUSTOMER] (Tách riêng)|----------------------------------------------------------------------------------|
|-----------------------------------| * 05/12 12:55 [M03 Chat Zalo]: Hỏi báo giá gói Ads Q1 (Ep #2) [Mở hội thoại]     |
| Điểm liên hệ & Cổng chặn M20:     | * 02/12 10:15 [M08 Hợp đồng #HD-19]: Đã kích hoạt gói Quản trị Fanpage           |
| - SĐT 1: +84909***567 *(Nếu ngoài |   Tệp: HD-19-Signed.pdf [Tải an toàn qua SEC03]                                  |
|   quyền phụ trách -> Che mặc định)| * 28/11 16:00 [M13 Lịch hẹn]: Họp nghiệm thu tháng 11 — Hoàn thành               |
| - Email: ho***@saoviet.vn         |   *(Lưu ý M01-AC02: Nếu Hoàng đại diện 2 công ty A & B, AM của công ty A chỉ thấy|
|   [M20 MARKETING: SUPPRESSED/DNC] |    các sự kiện gắn Công ty A; toàn bộ sự kiện Công ty B tự động lọc ẩn sạch!)*   |
|-----------------------------------+----------------------------------------------------------------------------------|
| Vai trò Đại diện B2B (Có thời hạn)| [Z4] CHẾ ĐỘ ĐỐI CHIẾU GỘP HỒ SƠ CỦA DATA STEWARD (`Merge Preview` — 2 Cột CAS):  |
| 1. Cty Sao Việt: [DECISION_MAKER] | Hồ sơ Giữ lại (`Survivor` v4)     | Hồ sơ Gộp vào (`Merged` v2)   | Giá trị Chọn |
|    Hiệu lực: 01/2025 -> Đang mở   | Tên: Trần Minh Hoàng              | Tên: Anh Hoàng Sao Việt       | (o) Cột Trái |
| 2. Cty Cũ XYZ: [ENDED 06/2024]    | SĐT: +84909112567 (VERIFIED)      | Zalo UID: zalo_882910         | [Gộp cả hai] |
| *(Khách B2C: Không ép tạo Account!| *(Cặp có Deal/Hợp đồng mở -> Chuyển duyệt kép Checker M23-F04; hỗ trợ Undo Merge)*|
|  Panel RFM: Ẩn ở SL02 theo GM-07)*| [Hủy bỏ]                    [Xác nhận Gộp Khóa Kép Version (RequestIdentityMerge)]|
+-----------------------------------+----------------------------------------------------------------------------------+
```

#### B. Sơ đồ Kiểm soát Quyền 360 & Gộp/Tách Hồ sơ Màn hình #4

```mermaid
flowchart LR
  Open["Mở Customer 360"] --> Scope{"Kiểm M14 Scope & Contact_Account_Roles"}
  Scope -->|"Ngoài Workspace"| N404["404 RESOURCE_NOT_FOUND_OR_DENIED"]
  Scope -->|"Cùng Workspace, chưa là Owner/Grant"| Mask["Hiện thẻ cơ bản, Che SĐT/Email & Lọc Timeline"]
  Scope -->|"Owner / Có Grant Account A"| FullA["Mở SĐT liên hệ + Chỉ hiện Timeline của Account A (0 hidden_count)"]
  FullA -->|"Đề xuất trùng"| Steward["Z4: Steward chọn từng trường + Khóa (v_survivor, v_merged)"]
  Steward -->|"409 MERGE_PREVIEW_STALE_VERSION"| KeepMap["Giữ 100% bảng chọn trường & Nạp lại diff mới"]
  Steward -->|"Undo Merge về sau"| Reassign["Khôi phục trạng thái cũ + Đẩy bản ghi mới vào OC12 Queue"]
```

#### C. Bảng Ràng buộc `Component × Port/API × BOPLA × 5 Trạng thái UI`

| Mã Vùng | Thành phần UI (`packages/ui`) | Port / Endpoint Kết nối | Quy tắc `BOPLA` & `Feature Flag` | 5 Trạng thái Chuẩn (`Empty / Loading / Error / 404-403 / 409`) |
|---|---|---|---|---|
| `Z1–Z2` | `IdentityProfileCard` + `B2BRoleTimeline` + `QuickContactModal` | `C01` (`Cổng 1..4`: `ResolveOrCreateProvisionalContact`, `LookupAuthorizedProfileBatch`, `CheckContactAccountRole`, `BindOrVerifyIdentityEvidence`), `POST /v1/contacts` | Che mặc định SĐT (`090***567`), Email (`ng***@domain.com`) và ẩn `ciphertext` với user chưa phụ trách; ẩn `include_anti_fraud_signals` khỏi vai trò thường (`403`); ẩn `RFM Panel` ở `SL02` (`GM-07`, khi mở nếu thiếu policy hiện `'Unknown'`). | `Empty`: gợi ý tạo Contact `<= 2` trường (`VN +84`); `Loading`: skeleton thẻ trái; `Error`/`422`: báo SĐT thiếu mã vùng nếu gọi API sai chuẩn; `404`: khác workspace trả trung tính; `409`: giữ nháp thêm điểm liên hệ khi trùng. |
| `Z3` | `FederatedTimeline360` (Keyset Cursor) | `C01.QueryFederatedTimeline360` (`Cổng 5 / C01-P05`, `GET /v1/contacts/{id}/timeline`), `SEC03` | Kiểm `permission_version` đầu hàm (`client > db -> 401`); lọc live `M14.EvaluateAccessDecision` từng dòng sự kiện & từng tệp đính kèm; **cấm trả `total_hidden_count`** (`U17`, `M01-AC02`). | `Empty`: *"Chưa có tương tác nào trong phạm vi quyền của bạn"*; `Loading`: skeleton dòng thời gian; `Error`: giữ trang hiện tại + nút tải lại con trỏ; `401`: cắt phiên ngay nếu rollback DR; `403`: chặn tải tệp lẻ bị thu hồi quyền. |
| `Z4` | `StewardMergeDiffMatrix` & `ReassignReviewQueue` | `POST /v1/identity-merge-reviews`, `C01.RequestIdentityMerge` (`Cổng 6 / C01-P06`), `undo-merge` | Chỉ `DATA_STEWARD` (và `Checker M23-F04` cho ca rủi ro cao) được thực thi gộp/tách; cấm gộp nhầm `Partner Buyer M21` (`422 PARTNER_BUYER_SCOPE_FORBIDDEN` `INV-18`). | `Empty`: *"Không có cặp hồ sơ nghi trùng"*; `Loading`: khóa nút gộp; `Error`/`422`: báo vướng `Legal_Hold`; `403`: Sales chỉ thấy nút `Đề xuất trùng`; **`409`: lệch `survivor/merged version` giữ nguyên `100%` lựa chọn trường `field_resolution_map_json`**. |

---

### 5.5. Màn hình Lõi #5 — `Catalog & Quoting Builder (4 Rổ Kinh tế & BOPLA)` (`M07`, `M08`, `M05`)

- **Đường dẫn & Archetype:** `/app/quotes` & `/app/quotes/{quoteId}` • `Archetype L4 (Structured Multi-Basket Document Builder)` • Mở từ **`SL04`** (nút khách tự bấm chấp nhận trên Portal dời sang **`SL06+`**).
- **Vai trò sử dụng:** `AGENCY_SALES`, `SALES_MANAGER`, `DELIVERY_PM`, `FINANCE_ACCOUNTING`, `CEO_OWNER`.

#### A. Khung Bố cục Wireframe (`[Z1..Z4]`)

```text
+----------------------------------------------------------------------------------------------------------------------+
| [Z1] THANH TIẾN TRÌNH BÁO GIÁ 2 NẤC & LUỒNG DUYỆT NHANH (`Safe Default Pilot GM3-08`):                               |
| Mã: #QT-2026-088 (Rev 2) | Hình thức: (o) B2B [Account: Cty Sao Việt]  ( ) B2C [Contact: Anh Hoàng - 0 Account giả]  |
| Giai đoạn: [1. Ước tính Nhanh <=5 trường (ESTIMATE_ONLY)] ===> [2. Báo giá Ràng buộc & SOW (Đang mở)]                |
| Luồng duyệt tự động nhận diện: [FAST-PATH 1 CẤP SALES_MANAGER] *(Đạt đủ 5 điều kiện chuẩn Catalog, Giảm giá = 0%)*   |
+---------------------------------------------------------------------------------+------------------------------------+
| [Z2] BẢNG DÒNG HÀNG TÁCH CỨNG THEO RỔ KINH TẾ (`line_category` & `funding`):    | [Z4] NGĂN KÉO BOPLA GIÁ VỐN & BIÊN |
| [Nút 1 chạm: Tự điền SOW chuẩn từ Catalog]  [Áp mã ưu đãi Giới thiệu C05-P04]  | *(Server DTO kiểm `FINANCIAL_COST_ |
|---------------------------------------------------------------------------------|   READ` — Cắt sạch nếu thiếu quyền)|
| A. RỔ 2 — KINH TẾ DỊCH VỤ AGENCY (`SERVICE` + `PRODUCTION` — Tính doanh thu):   |------------------------------------|
|  1. Quản trị Chiến dịch Đa kênh (SERVICE)     SL: 3 tháng | Đơn giá: 25.000.000 | - Giá vốn chuẩn:   48.000.000 đ    |
|  2. Sản xuất Bộ Video Quảng cáo (PRODUCTION)  SL: 1 gói   | Đơn giá: 30.000.000 | - Biên gộp dự kiến: 57.000.000 đ   |
|  -> Cộng Rổ Dịch vụ & Sản xuất (Chưa thuế):                 105.000.000 VND     | - Tỷ suất biên:     54,29%         |
|---------------------------------------------------------------------------------| *(Nếu `cost_basis = UNKNOWN` ->    |
| B. RỔ 3 — NGÂN SÁCH MEDIA THU/CHI HỘ (`MEDIA_PASS_THROUGH` — Cấm cộng vào DT!): |   Bắt buộc hiện `N/A (Unknown)`,   |
|  3. Ngân sách Meta & TikTok Ads   | Chế độ quỹ: [AGENCY_PREPAID (Thu trước)]    |   CẤM hiện biên lợi nhuận `100%`!  |
|     *(Cấm chọn `AGENCY_POSTPAID_EXPOSED` khi chính sách tín dụng O04 = DRAFT!)* |   Nếu Sales thường xem -> Hiện thẻ |
|  -> Cộng Rổ Ngân sách Media (Tách riêng):                   200.000.000 VND     |   "Đã ẩn theo phân quyền BOPLA")*  |
|---------------------------------------------------------------------------------+------------------------------------+
| [Z3] 3 TAB ĐIỀU KHOẢN SOW, NGƯỜI ĐẠI DIỆN KÝ & GỬI BÁO GIÁ:                     | Hành động theo Phiên bản (Rev 2):  |
| [Tab 1: SOW 5 Phần] [Tab 2: Lịch Thanh toán] [Tab 3: Người duyệt B2B CheckRole] | [Lưu nháp Rev 2]                   |
| Hiệu lực chào giá đến (`valid_until`): [20/12/2026] *(Quá hạn ép Revalidate!)*  | [Trình duyệt 1 cấp Sales Manager]  |
| Bằng chứng khách chốt ở SL04: [Đính kèm Scan PDF / Email CLEAN -> C07-P04]      | [Chuyển sang Hợp đồng M08 C07-P02] |
+---------------------------------------------------------------------------------+------------------------------------+
```

#### B. Sơ đồ Phê duyệt, Gửi & Chuyển giao Báo giá Màn hình #5

```mermaid
flowchart LR
  Est["Quick Estimate <=5 trường (Watermark ESTIMATE_ONLY)"] -->|"Nâng lên Báo giá Ràng buộc + 1-Click SOW"| Eval{"Kiểm 5 điều kiện Chuẩn Catalog"}
  Eval -->|"Giảm giá 0% + Catalog ACTIVE + Cost VERIFIED + Không Postpaid"| Fast["Trình 1 cấp SALES_MANAGER (M23-F04)"]
  Eval -->|"Có chiết khấu / Ngoại lệ SOW / Postpaid"| Multi["Trình Đa cấp Finance + CEO (M23-F04)"]
  Fast -->|"Maker != Checker ở TEAM"| Send["Gửi Báo giá qua M03 / C19.EnqueueOutboundIntent (INV-06 + INV-26)"]
  Multi -->|"Approved"| Send
  Send -->|"Xác minh người ký C01.CheckContactAccountRole (B2B) / LookupAuthorizedProfileBatch (B2C)"| Acc["QuoteAccepted -> C07-P02 Giữ chỗ sang M08"]
```

#### C. Bảng Ràng buộc `Component × Port/API × BOPLA × 5 Trạng thái UI`

| Mã Vùng | Thành phần UI (`packages/ui`) | Port / Endpoint Kết nối | Quy tắc `BOPLA` & `Feature Flag` | 5 Trạng thái Chuẩn (`Empty / Loading / Error / 404-403 / 409`) |
|---|---|---|---|---|
| `Z1–Z2` | `MultiBasketQuoteGrid` (`SERVICE / PRODUCTION / MEDIA_PASS_THROUGH`) | `C07-P01 QueryAuthorizedQuoteContext`, `C07-P03 CreateRenewalOrChangeQuoteFromAgreement`, `C05-P04 LockReferralAttributionAndIssueBenefitToken` | Tách cứng tổng tiền Rổ 2 khỏi Rổ 3; khóa `AGENCY_POSTPAID_EXPOSED` trả `422 MEDIA_CREDIT_POLICY_DRAFT_FAIL_CLOSED` khi `O04 = DRAFT`; hỗ trợ Renewal `PA-A` từ `M08` không tạo `Lead` giả. | `Empty`: chọn gói từ `Service_Catalog_Versions = ACTIVE`; `Loading`: skeleton bảng dòng hàng; `Error`/`422`: tô đỏ dòng vi phạm tiền tệ `VND` lẻ thập phân hoặc thiếu `media_funding_mode`; `404`: báo giá nhánh khác trả trung tính; **`409`: `REVISION_STALE` giữ nguyên `100%` dòng hàng đang sửa**. |
| `Z3` | `SowStructuredEditor` & `ClientDecisionRecorder` | `C07-P04 RecordCustomerQuoteDecision`, `C07-P05 RevalidateOrSupersedeExpiredQuote`, `C07-P02 ReserveAcceptedQuoteForContract` | Ẩn nút khách tự bấm ký Portal ở `SL04` (`ENABLE_M07_PORTAL_QUOTE_ACCEPT_UI_P1 = OFF` dời sang `SL06+`); kiểm tra hiệu lực vai trò người ký `B2B` qua `C01.CheckContactAccountRole` (`Cổng 3 / C01-P03`: `DECISION_MAKER \| CLIENT_APPROVER`). | `Empty`: nút `1-Click Auto-fill SOW`; `Loading`: khóa nút gửi/chốt; `Error`/`422`: quá hạn `valid_until` hiện nút `Revalidate / Tạo Rev N+1` (`422 REVALIDATE_REQUIRED`); `403`: chặn Sales tự duyệt báo giá mình tạo ở chế độ `TEAM` (`INV-22`); `409`: `QUOTE_ALREADY_RESERVED` báo đã chuyển sang Hợp đồng `M08`. |
| `Z4` | `BoplaMarginSummaryCard` | Trích từ DTO `C07-P01` đã lọc Server-side theo quyền `M14` | **Server DTO Stripping (`M07 §4.5`):** Nếu người xem không có `FINANCIAL_COST_READ`, server không trả `cost_unit_snapshot`, `agency_service_cost_total`, `agency_gross_margin_amount`, `agency_margin_pct`; khi `cost_basis_status = UNKNOWN` bắt buộc trả `margin = null` (cấm hiện `100%`). | `Empty`: chưa có dòng hàng; `Loading`: skeleton thẻ biên; `Error`: hiện `N/A (Unavailable)`; `403` (`MASKED_BY_BOPLA`): hiện thẻ trung tính *"Thông tin giá vốn chỉ dành cho Tài chính/Ban giám đốc"*; `409`: tự đồng bộ lại theo `Rev` mới. |

---

### 5.6. Màn hình Lõi #6 — `Client Portal (B2B Workspace)` & `Single-Doc OTP Surface (B2C)` (`M14`, `M16`, `M08`, `M15`, `M18`, `M11`, `M12`, `M07`)

- **Đường dẫn & Archetype:** `/portal/*` (cho `B2B` có `CLIENT workspace`) & `/ext/*` (cho khách lẻ `B2C` `U05`) • `Archetype L5 (Zero-Leak External Surface)` • Mở từ **`SL04`** (mở rộng cuốn chiếu tại `SL05`, `SL06+`, `SL08`).
- **Vai trò sử dụng:** `PORTAL_CLIENT` (`B2B` đã xác thực Magic Link + OTP) và Khách lẻ `B2C` xác thực OTP theo từng chứng từ (`/ext/*`). **`M06 AI Co-Pilot` và `Ctrl+K` bị gỡ bỏ vĩnh viễn (`404`)**.

#### A. Khung Bố cục Wireframe (`[Z1..Z4]`)

```text
+----------------------------------------------------------------------------------------------------------------------+
| [Z1] HEADER CLIENT PORTAL B2B (`/portal/*` — Không có Ctrl+K, Không có bộ chọn sang AGENCY!):                        |
| Không gian Khách hàng: [CÔNG TY TNHH SAO VIỆT] | Hợp đồng hiệu lực: #HD-2026-019 | Chế độ dữ liệu: [AGGREGATE_ONLY]  |
| Người đại diện: Trần Minh Hoàng (Authorized Approver) | [Đăng xuất an toàn]                                          |
|----------------------------------------------------------------------------------------------------------------------|
| [Z2] THANH TAB PHÂN KỲ THEO SLICE (Tab chưa tới lát cắt bị ẩn 100% khỏi DOM — RV20):                                 |
| [1. Đầu ra Nghiệm thu M16 (SL04)] [2. Hợp đồng & SOW M08 (SL04)] [3. Hỗ trợ SLA M11 & Phản hồi M12 (SL04)]          |
| [4. Báo cáo Kỳ M18 (Mở từ SL05)]  *(SL06+: thêm Báo giá M07 | SL08: thêm Chiến dịch M15, Đối tác M21, Giới thiệu M05)|
+-------------------------------------------------------------------+--------------------------------------------------+
| [Z3] NỘI DUNG CHÍNH (Ví dụ Tab 1: Nghiệm thu Đầu ra + Tóm tắt Kỳ):| [Z4] QUY TẮC CẮT SẠCH BOPLA & BỀ MẶT PHỤ `/ext/*`|
| ĐẦU RA CHỜ NGHIỆM THU (`Deliverables = CLIENT_REVIEW`):           | 1. Kiểm soát Cắt Trường tại Server (`BOPLA`):    |
| * Gói Thiết kế Bộ Nhận diện Chiến dịch Tết (Phiên bản gói #v3)    |  - Ẩn 100% Tasks nội bộ, giờ công, giá vốn,      |
|   Mã băm gói đã kiểm chứng: sha256:7d91...44b0                    |    biên lợi nhuận, phí sản xuất nội bộ (`M15`),  |
|   Tệp bàn giao: Bo_KV_Tet_Final.zip [Tải qua SEC03 - Đã quét Sạch]|    `INTERNAL_NOTE`, tên nhân sự chịu lỗi, `CAPA` |
|   *(Lưu ý GAP-M16-04: Quá hạn khách chưa bấm vẫn giữ chờ duyệt,   |    và toàn bộ bản nháp `DRAFT/RECONCILED` (`404`)|
|     tuyệt đối KHÔNG tự động chuyển sang Đã nghiệm thu!)*          |  - Báo cáo `M18` (`SL05+`): chỉ hiện `PUBLISHED`,|
|   [Yêu cầu chỉnh sửa (AM/PM sẽ phân loại Lỗi vs Đổi yêu cầu)]     |    mẫu số = 0 hiện `N/A (Unavailable)`.          |
|   [Ký Nghiệm thu Chính thức (Qua C14 SECURITY DEFINER Write Port)]|--------------------------------------------------|
|-------------------------------------------------------------------| 2. Bề mặt Đơn chứng từ `/ext/*` cho `B2C` (`U05`):|
| TÓM TẮT CHIẾN DỊCH ĐÃ XUẤT BẢN (`C15-P01` — Xem từ SL04):         |  - Khách lẻ B2C không có `/portal/*` workspace.  |
| * Ngân sách Media chi hộ (`CLIENT_MEDIA_PASS_THROUGH`): 200tr VND |  - Mở link `/ext/tickets/{token}` + nhập OTP ->  |
|   *(Đã cắt 100% `AGENCY_SERVICE_ECONOMICS` & chi phí sản xuất!)*  |    xem tiến độ hoặc xác nhận đóng Ticket.        |
|   *(Nút ký duyệt Aspect trực tiếp mở ở SL08; SL04 dùng biên bản)* |  - Chưa xác minh -> khóa `ZERO-DISCLOSURE`!      |
+-------------------------------------------------------------------+--------------------------------------------------+
```

#### B. Sơ đồ Bảo vệ 2 Lớp Cổng Khách hàng Màn hình #6

```mermaid
flowchart LR
  Login["Khách B2B mở Magic Link + Nhập OTP Email"] --> Grant{"Kiểm Portal_Clients & Contract_Workspace_Grants"}
  Grant -->|"Hết hạn / Thu hồi / Sai ID"| Deny["401 / 404 Non-Disclosure"]
  Grant -->|"ACTIVE (workspace_type = CLIENT)"| Read["Đọc dữ liệu đã Publish (RLS 2 chiều + Cắt sạch BOPLA)"]
  Read -->|"Tải tệp bàn giao / PDF"| Sec03["Download Gateway SEC03 (Kiểm CLEAN + Live ACL + Watermark)"]
  Read -->|"Bấm Nghiệm thu / Tạo Ticket / Đóng Ticket"| WPort["C14 SECURITY DEFINER Write Port (Kiểm actor_id == portal_principal_id)"]
  WPort -->|"Yêu cầu sửa Deliverable"| AmGate["Ghi Revision Request -> Chờ AM/PM nội bộ phân loại DEFECT vs CHANGE"]
```

#### C. Bảng Ràng buộc `Component × Port/API × BOPLA × 5 Trạng thái UI`

| Mã Vùng | Thành phần UI (`packages/ui`) | Port / Endpoint Kết nối | Quy tắc `BOPLA` & `Feature Flag` | 5 Trạng thái Chuẩn (`Empty / Loading / Error / 404-403 / 409`) |
|---|---|---|---|---|
| `Z1–Z2` | `ClientPortalShell` + `SliceGatedNavTabs` | Magic Link + OTP Auth (`M14`), `Contract_Workspace_Grants` | Khóa mặc định `O06 = AGGREGATE_ONLY` (`[OPEN-GAP: GAP-M14-02]`); ẩn `100%` tab chưa mở theo Slice (`RV20`); mọi đường dẫn `/portal/*` gọi nhầm sang `M06` / `M22` / `M23` trả cứng **`404`**. | `Empty`: thông báo chưa có hạng mục xuất bản; `Loading`: skeleton gọn 1 cột; `Error`: mã tham chiếu hỗ trợ; `401`: hết hạn grant/session đưa về trang yêu cầu link mới; `404`: thử đổi `contract_id`/`account_id` trả trang không tìm thấy. |
| `Z3` *(M16, M08, M11, M12)* | `DeliverableAcceptanceCard`, `ContractSummaryPane`, `PortalTicketThread` | `C16.RecordClientAcceptance`, `C08-P01`, `C11-P01/P02/P04/P06`, `C12-P02` qua **`C14 SECURITY DEFINER` Write Port** | Cấm cấp quyền `INSERT/UPDATE` trực tiếp lên bảng `AGENCY`; cắt `100%` `Tasks` nội bộ, `INTERNAL_NOTE`, `CAPA`, chi phí/hoa hồng nội bộ; khách gửi yêu cầu sửa không tự trừ quota (`AM/PM` xác nhận `DEFECT vs CHANGE` theo `GM-06`). | `Empty`: *"Hiện không có đầu ra chờ nghiệm thu"*; `Loading`: khóa nút ký nghiệm thu chống bấm đúp; `Error`/`422`: báo gói tệp đang quét hoặc thiếu thông tin bắt buộc; `403`: tài khoản khách không nằm trong `authorized_client_approvers[]` (`403 ACCEPTANCE_AUTHORITY_REQUIRED`); **`409`: gói đầu ra vừa được Agency cập nhật phiên bản mới, giữ nguyên nội dung góp ý của khách**. |
| `Z3–Z4` *(M18, M15, `/ext/*`)* | `PublishedReportViewer` (`SL05+`), `CampaignClientSummary`, `SingleDocOtpView` | `C18-P04` *(chỉ `Report_Snapshots = PUBLISHED`)*, `C15-P01`, `SEC03` | Trên `M15` ẩn `total_planned_production_amount` & toàn bộ `AGENCY_SERVICE_ECONOMICS` (`GM4-02`); trên `M18` chặn `404` với bản `DRAFT/RECONCILED` và toàn bộ `M18-F08/F09/F11`; trên `/ext/*` khóa `UNVERIFIED_PROVISIONAL_RECEIPT_ONLY` (`Zero-Disclosure`) trước khi xác minh OTP. | `Empty`: *"Chưa có báo cáo kỳ xuất bản"*; `Loading`: skeleton thẻ chỉ số; `Error`: hiện `N/A (Unavailable)` khi mẫu số `= 0` (cấm hiện `0%`); `403/410`: link OTP hết hạn mời nhận mã mới; `409`: báo chứng từ đã có bản đính chính (`SUPERSEDED`) và mở bản mới nhất. |

---

## 6. Quy tắc Bàn giao cho AI Coding Agent (Sau Khi Mở Cổng `Stage-Gate`)

Khi Chủ dự án ký duyệt biên bản `Stage-Gate` mở khóa viết mã cho từng lát cắt (`SL00` $\rightarrow$ `SL01` $\rightarrow$ ...), mọi AI Coding Agent xây dựng `apps/web` và `packages/ui` bắt buộc tuân thủ **5 chốt kiểm tra giao diện**:

1. **Khớp Port & Zod Schema `1:1`:** Mọi form và bảng trong `[Z1..Zn]` bắt buộc nhập trực tiếp kiểu DTO và `Zod` validator từ `packages/contracts`, cấm định nghĩa lại kiểu dữ liệu rời rạc ở tầng UI.
2. **Kiểm chứng Không Lộ BOPLA & Không Lộ `hidden_count`:** Viết bài test `Playwright` + `Vitest` xác nhận payload mạng trả về trình duyệt của vai trò không có quyền đã bị cắt sạch trường nhạy cảm ở Server DTO (không tồn tại trong tab Network DevTools) và không xuất hiện chuỗi đếm bản ghi ẩn (`Gate 1` tại [ADR-010](decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md)).
3. **Kiểm chứng Bảo toàn `100%` `Draft` khi `409`:** Mọi form tạo/sửa/duyệt/gửi tin phải có ca kiểm thử giả lập server trả `409` chứng minh văn bản và lựa chọn người dùng đang nhập không bị xóa trắng.
4. **Kiểm chứng An toàn Bộ gõ Tiếng Việt (`Telex/VNI`) & `WCAG AA`:** Chạy kiểm thử gõ câu tiếng Việt đầy đủ dấu trong mọi ô input/composer đảm bảo không kích hoạt nhầm phím tắt toàn cục, kiểm tra điều hướng bàn phím `Tab / F6 / Ctrl+K / Escape` và độ tương phản màu sắc.
5. **Kiểm chứng Ngân sách Tốc độ `Fast 4G` (`NFR02`):** Đo tải danh sách `Inbox / Pipeline / Today / My Work` trên cấu hình mạng mô phỏng `Fast 4G` (`RTT = 150ms`, `cursor_limit = 50`) đạt `p95 <= 2000ms` và hoàn tất thao tác cốt lõi trong `<= 3` bước (`NFR09`).
