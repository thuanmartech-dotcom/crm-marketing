# Mxx — Tên module

> Khuôn mẫu đặc tả chuẩn hóa cho `02-specs/modules/Mxx-TEN-MODULE.md` (`Documentation-Only`). Không tự ý nâng `Status` hoặc ghi `Pass` cho kiểm thử ứng dụng CRM.

---

## 1. Manifest

- **Baseline:** `Master v2.0` (`00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`) — `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` — Nguồn mục/dòng: `<Mục 3.x L...; 4.x L...; 5.x L...>`
- **Status:** `Draft` *(chỉ nâng lên `Reviewed` hoặc `Ready (Scope: <phạm vi>)` khi có xác nhận và điền đủ 4 trường duyệt bên dưới; giữ nguyên `Documentation-Only`)*
- **Approved_Scope:** `N/A (Draft)` *(khi `Reviewed`/`Ready`: nêu rõ phạm vi đã duyệt)*
- **Approved_By:** `N/A (Draft)` *(vai trò/chủ dự án duyệt)*
- **Decision_Ref:** `N/A (Draft)` *(mã `CR-*` hoặc phiên chốt quyết định; đề xuất `[PROPOSED]` đã duyệt vẫn giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref`, không đổi thành `[MASTER]`; nếu thuộc bổ sung cấp BRD thì đăng ký thêm vào `03-planning/MASTER-DELTA-QUEUE.md`)*
- **Approved_At:** `N/A (Draft)` *(`YYYY-MM-DD`)*
- **Implementation_Complexity:** `M` *(`S | M | L | XL` — ghi kèm cảnh báo Over-engineering & phương án cắt gọn P0 Thin-Slice nếu ở mức `L`/`XL`)*
- **Domain Owner & Roles:** `<Accountable business role | Technical reviewer>`
- **Owned Entities / Commands / Events / Projections:** `<Liệt kê thực thể sở hữu SSoT, lệnh, domain events và read projections>`
- **Consumers & Public Contract Links:** `<Danh sách module tiêu thụ + link tới 02-specs/contracts/*.md liên quan>`
- **Core / Industry-Pack Boundary & Capability Closure:** `<Core vs Pack P0/P1/P2; điều kiện capability>`
- **Read First / Read On Demand:**
  - *Read first:* `INVARIANTS.md`, `INDEX.md`, `GLOSSARY.md`, `CONTRACTS-REGISTRY.md`, `03-planning/waves/WAVE-x-PLAN.md`, `03-planning/modules/Mxx-COMPLETION-PLAN.md`
  - *Read on demand:* `<Public contracts, ADR-001..009, dải dòng Master v1.9>`
- **Allowed Write Paths:** `Documentation-Only` (`02-specs/modules/Mxx-TEN-MODULE.md`, `02-specs/contracts/Mxx-*.md`; `application_write_scope: null`).

---

## 2. Requirement trace

Bao phủ **100% ID** có `owner == Mxx` trong `03-planning/trace/requirements.json` và các ID liên quan thuộc nhóm `missing_owner`/`PLATFORM` (`GAP-03`) ngay trong các hàng bảng dưới đây (cấm giấu trong HTML comment hoặc đoạn văn rời).

| ID nguồn | Source anchor/line | Ý nghĩa | Owner/consumer | Hành vi / Contract | Priority | Applicability | Test | Evidence |
|---|---|---|---|---|---|---|---|---|
| `<FRxx / UCxx / Mxx-F01>` | `<3.x L123>` | `<Tóm tắt ngắn>` | `Primary Owner: Mxx` / `Consumer: Myy` | `### 3.1 Mxx-F01` / `Cxx` | `P0` | `<Capability/Slice>` | `<Mxx-T01>` *(phải tồn tại ở `## 6.2`)* | `Not Run` |

---

## 3. Hành vi

### 3.0A. Tổng quan Cơ chế Hoạt động & Hành trình Người dùng của Module

#### 3.0A.1. Kiến trúc Luồng Xử lý & Cổng Nền tảng

Mô tả cơ chế kỹ thuật đầu-cuối của module và vẽ sơ đồ `flowchart TD` nối liền các chức năng `Mxx-Fyy` với cổng nền tảng (`M14`, `M19`, `M20`, `M23`, `M24`).

#### 3.0A.2. Hành trình Người dùng Tổng quan (`Tầng 1 — UF-Mxx-01`) & Bảng Truy vết

Vẽ sơ đồ Mermaid `flowchart TD` hoặc `LR` (`8–15` bước chính, phân vai bằng `subgraph SG_...["..."]`, bọc ngoặc kép `"..."` cho toàn bộ nhãn, cấm thẻ HTML `<br/>`, tuân thủ Non-Disclosure/Masking theo [user-flow.md](../../.agents/skills/crm-ba-spec/references/user-flow.md); nếu hoàn toàn không có tác nhân người dùng trực tiếp thì ghi rõ `N/A — không có tác nhân người dùng trực tiếp` kèm lý do và vẽ luồng tác nhân hệ thống + điểm tác động tới hành trình tiêu thụ):

```mermaid
flowchart TD
  subgraph SG_ROLE["Vai trò: <Tác nhân chính (AGENCY / PORTAL_CLIENT)>"]
    S00(["Bắt đầu: <Điểm vào & Tiền điều kiện>"]) --> S01["S01: <Thao tác nghiệp vụ cụ thể>"]
  end
  subgraph SG_SYS["Hệ thống: Mxx & Cổng nền tảng"]
    S01 --> G01{"G01: Đủ quyền C14 & đúng expected_version?"}
    G01 -- "Không đủ quyền / Ngoài scope" --> B01[["B01: Từ chối Non-Disclosure (404/403)"]]
    G01 -- "Xung đột 409 / Lỗi dữ liệu" --> S02["S02: Giữ nguyên Draft & hướng dẫn gỡ kẹt"]
    G01 -- "Hợp lệ" --> W01{{"W01: Xử lý / Chờ duyệt M23-F04 (nếu có)"}}
  end
  W01 -. "Bàn giao: Cxx.<EventOrCommand>" .-> S99(["Kết thúc: <Phản hồi nhìn thấy & Bước đi tiếp>"])
```

| Flow / Bước | Vai trò & Bề mặt | Mxx-Fyy / UC / Rule / Contract | Nhãn nguồn & decision_ref | Ca nghiệm thu |
|---|---|---|---|---|
| `UF-Mxx-01 / S01..S99` | `<Vai trò (AGENCY / PORTAL_CLIENT / Hệ thống)>` | `Mxx-F01`, `R-Mxx-F01-01`, `Cxx` | `[MASTER]` / `[PROPOSED]` / `[OPEN-GAP: GAP-Mxx-01]` | `<Mxx-T01>` *(phải tồn tại ở `## 6.2`, giữ `Not Run`)* |

### 3.0B. Mô hình Máy trạng thái Cốt lõi

Vẽ `stateDiagram-v2` cho các thực thể có $\ge 3$ trạng thái (nêu rõ `N/A (<lý do>)` nếu stateless), kèm bảng chuyển trạng thái hợp lệ/bị cấm và tác nhân có quyền chuyển.

### 3.1. Mxx-F01 — `<Tên chức năng>`

*(Lặp lại đủ 1 tiểu mục `### 3.x Mxx-Fyy` cho 100% chức năng trong `FUNCTION-CATALOG.md`, mỗi chức năng có đủ 6 phần con bên dưới.)*

- **Mục tiêu & Phạm vi:** `<Mục tiêu nghiệp vụ, phạm vi P0/P1/P2 và ranh giới với module khác>`
- **Tác nhân & Kích hoạt:** `<Actor, Trigger command/event/schedule>`
- **Tiền điều kiện & Đầu vào bắt buộc:** `<Quyền M14 / 6 GUC, trạng thái hợp lệ, policy active, input/default>`
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:** `<Từng bước xử lý kèm ví dụ thực tế cụ thể>`
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** `<expected_version/CAS, idempotency_key, lease_token nếu nhả lock theo INV-26, Dual Outbox M19 ngoài vs M23-F12 nội bộ theo ADR-005 — hoặc ghi N/A kèm lý do>`
- **Ngoại lệ & Quy tắc Hành vi (EARS):**
  - `[MASTER] Khi ..., Mxx phải ...` (`R-Mxx-F01-01`, Test: `Mxx-T01`)
  - `[PROPOSED] Nếu ..., Mxx phải ...` (`R-Mxx-F01-02`, Test: `Mxx-T02`)
  - `[OPEN-GAP: GAP-Mxx-01] Nếu thiếu cấu hình ..., Mxx phải ... (Fail-Closed)` (`R-Mxx-F01-03`, Test: `Mxx-T03`)

#### Luồng chi tiết Tầng 2 (`UF-Mxx-02` — bắt buộc tách riêng khi chức năng có `>= 3` nhánh ngoại lệ/chờ duyệt/đua `409`/phục hồi; xóa mục `####` này nếu Tầng 1 đã đủ rõ; tuyệt đối không dùng `###` phụ bên trong `### 3.x`)

*(Đặt khối `flowchart TD` bọc nhãn `"..."` không chứa `<br/>`, thể hiện rõ giữ `Draft` và người gỡ kẹt cho từng nhánh ngoại lệ, kèm dòng truy vết trong bảng `3.0A.2`.)*

---

## 4. Data/API

### 4.1. Mô hình Dữ liệu Logic (`ERD Scoped`)

```mermaid
erDiagram
  %% Chỉ khai báo thực thể và quan hệ thuộc phạm vi module
```

### 4.2. Từ điển Thực thể & Phân nhóm Kế thừa (`ADR-004` — `1 bảng = 1 dòng`)

Tuân thủ [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md): tách mọi bảng gộp thành **1 bảng = 1 dòng**, phân loại rõ `Nhóm A` (`12` cột chuẩn gồm `tenant_id`, `workspace_id NN`, `branch_id`, `legal_entity_id`, `business_line_id`...), `Nhóm B-Catalog`, `Nhóm B-Governance-Sensitive` (`app.current_workspace_type IN ('AGENCY', 'SYSTEM')`), hoặc `Nhóm C` (`Append-Only`: kế thừa `occurred_at`, `received_at`, `correlation_id` — **tuyệt đối cấm `updated_at`, `updated_by`, `row_version`, `archived_at`**). Nếu bảng bất biến cho phép scrub PII, áp dụng `redacted_deletion_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc và tính riêng `redacted_content_sha256` (`INV-27`).

| Bảng Logic | Mã `ENTITY` | Nhóm Kế thừa (`ADR-004`) | Trường Trọng yếu, Nullability & Ràng buộc | Ghi chú Bất biến / PII / Hold |
|---|---|---|---|---|
| `Example_Table` | `ENTITY-Lxxxx` | `Nhóm A` | `id uuid PK`, `idempotency_key text`, `row_version int`... | `[MASTER]` / `[PROPOSED]` |

### 4.3. Tham số Mở & Chính sách (`7` Trường Phân loại Khớp `03-planning/GAPS.md`)

Mọi `[OPEN-GAP]` trong spec phải đăng ký đủ 7 trường phân loại tại bảng này và đồng bộ 1-1 với [03-planning/GAPS.md](../../03-planning/GAPS.md).

| ID GAP | Tham số / Chính sách Mở | Chặn thiết kế? | Chặn triển khai? | Chặn kích hoạt? | Phạm vi bị chặn | Hành vi khi thiếu cấu hình (`Fail-Closed` / `Safe Default`) | Người quyết định | Điều kiện đóng |
|---|---|---|---|---|---|---|---|---|
| `GAP-Mxx-01` | `<Tên tham số>` | `Không` | `Có/Không` | `Có` | `<Phạm vi/chức năng>` | `Fail-Closed: ...` | `<Vai trò>` | `<Điều kiện chốt>` |

### 4.4. Giao diện Command / Query / Error Envelope & Public Contracts

- **Public Contracts phát hành / tiêu thụ:** `<Link tới 02-specs/contracts/*.md>`
- **Lệnh & Truy vấn nội bộ module:**

| Command / Query | Actor & Quyền (`M14`) | Đầu vào chính | Đầu ra / Trạng thái | Mã lỗi & Non-disclosure | Idempotency & Concurrency |
|---|---|---|---|---|---|
| `<CommandName>` | `<Role / Grant>` | `<Fields>` | `<200/201 Payload>` | `<400/403/404/409/422>` | `<expected_version / idempotency_key>` |

### 4.5. Ma trận Phân quyền Nghiệp vụ & Che Trường Nhạy cảm (`Role × Action × Scope × Field Masking`)

Khóa rõ từng vai trò nghiệp vụ được thực hiện thao tác nào trên phạm vi dữ liệu nào (`Own / Team / Branch / Workspace AGENCY / Portal CLIENT`) và trường nhạy cảm nào bắt buộc che (`Masking`) hoặc trả `404/403 Non-Disclosure`:

| Vai trò Nghiệp vụ | Hành động / Command | Phạm vi Dữ liệu (`Scope`) | Trường Che (`Field Masking`) & Non-Disclosure | Điều kiện Duyệt kép / Ngoại lệ (`M23`) |
|---|---|---|---|---|
| `<Sales / CS / Lead / Client>` | `<Xem / Tạo / Claim / Sửa / Xuất>` | `<Own / Team / Branch / Workspace / Client>` | `<Che SĐT/Email trước Claim; che giá vốn với Client...>` | `<Maker != Checker ở TEAM hoặc N/A>` |

---

## 5. UI/operations

- **Màn hình & Hành động chính:** `<Danh sách màn hình, action, kiểm tra quyền trên UI>`
- **4 Trạng thái UI bắt buộc:** `Empty` (gồm trạng thái chưa cấu hình policy) | `Loading` | `Error` | `Permission Denied` (non-disclosure)
- **Kiểm toán Ma sát Nhập liệu & Chống quay về Excel (`Progressive Disclosure`):** `<Chỉ rõ số trường bắt buộc tối thiểu ở bước tạo nhanh đầu phễu vs các trường kiểm chặn khi chuyển Stage/chốt bước; hoặc ghi N/A — lý do nếu là module nền không có form nhập liệu>`
- **Danh mục Biểu mẫu, Chứng từ & Mẫu Tin nhắn Xuất bản (`Templates & Merge Variables`):** `<Liệt kê PDF/Email/ZNS/Thông báo phát sinh, nguồn snapshot của biến trộn và hành vi fallback/chặn khi biến NULL; hoặc ghi N/A — lý do nếu module không xuất biểu mẫu/tin nhắn>`
- **Độ tươi dữ liệu, Log, Alert, Runbook & Khôi phục:** `<Metric freshness, retention, backup/restore, ownership khi integration lỗi>`

---

## 6. Migration và gate

### 6.1. Chiến lược Migration, Backfill, Feature Flag Closure & Phục hồi

- **Nâng cấp Kỹ thuật, Backfill, Feature Flag & DR:** Mô tả clean install, upgrade không phá vỡ (`INV-15`), backfill/reconcile idempotent, feature flag closure (`M23-F09`) và điều kiện DR (`ADR-007`).
- **Quy tắc Chuyển đổi Dữ liệu Đang Chạy Sống (`In-flight Business Cutover & Legacy Cleansing`):** `<Xác định dữ liệu đang mở từ Excel/công cụ cũ (hồ sơ trùng, Deal/Hợp đồng dở dang, số dư đầu kỳ, nhân sự đã nghỉ việc) nạp vào trạng thái nào, quy tắc làm sạch, tắt cờ kích hoạt tự động hóa khi import lịch sử và miễn trừ trường thiếu có kiểm soát; hoặc ghi N/A — lý do nếu module thuần hạ tầng>`

### 6.2. Test Applicability Matrix (`10` Cột Chuẩn — Giữ `Not Run`)

Tách riêng ca thành công (`200 OK`) khỏi ca xung đột (`409`) (`INV-28`). Mọi dòng bắt buộc ghi rõ **Tiền điều kiện & Hành động** và **Kết quả mong đợi quan sát được**; giữ `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`, `Status / Evidence = Not Run`.

| Mã Test | Severity | Capability / Priority | Applicability | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Fixture | Build | Actual | Status / Evidence |
|---|---|---|---|---|---|---|---|---|---|
| `Mxx-T01` | `High` | `P0` | `SLxx` | `<Tiền điều kiện cụ thể + hành động gửi lệnh>` | `<HTTP status, DB state, outbox event quan sát được>` | `<Synthetic>` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
