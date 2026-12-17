# HỢP ĐỒNG GIAO TIẾP CÔNG KHAI `C21` — KẾT QUẢ KINH DOANH ĐỐI TÁC & CHIA SẺ DỮ LIỆU THEO MỨC (`M21`)

> Đặc tả Public Contract chuẩn cho `02-specs/contracts/M21-PARTNER-RESULTS-EVENTS.md` (`Documentation-Only`). Quy định giao diện đọc độ phủ/chế độ chia sẻ (`C21-P01`), bàn giao sở hữu 2 pha khi offboarding (`C21-P02`), `5` sự kiện phát hành nội bộ `M21.*` qua `M23-F12` (`Lane 2`) và `20` sự kiện tiêu thụ đối xứng `1:1` từ `8` hợp đồng nguồn (`C14`, `C16`, `C17`, `C18`, `C19`, `C20`, `C23`, `C24`). Không sao chép nguyên bản ghi DB hay buyer PII vào DTO/event công khai.

---

## 1. Thông tin chung & Bảng 12 Phần Bắt buộc (`Contract Preamble & 12-Part Specification`)

- **Contract ID & Version:** `CONTRACT-M21-PARTNER-RESULTS-v1.0` (`C21`, `SemVer 1.0.0`, `schema_version: "1.0"`)
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` (`Master v2.0` — `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`)
- **Producer Owner:** `M21` — Kết quả kinh doanh đối tác và chia sẻ dữ liệu theo mức ([M21-PARTNER-BUSINESS-RESULTS.md](../modules/M21-PARTNER-BUSINESS-RESULTS.md))
- **Consumers:** `M08` (`Success_Plans`), `M14` (`M14-F06` Offboarding 2 pha), `M15` (`C15-P06`), `M16` (`M21-F12` Exception Task), `M17` (`C17-P05` Health Vector), `M18` (`C18-P03`/`C18-P04` BI Aggregator), `M23` (`M23-F06`/`F07`/`F09`/`F12`), `M24` (`M24-F05`/`F06`/`F07`/`F08`), `PORTAL_CLIENT` (`SL08` Tab Kết quả Đối tác)
- **Source Requirements:** `FR41`, `M21-F01..14`, `BR-P01..20`, `UC-P01..10`, `P-NFR01..08`, `P-O01..08`, `P-T01..40`, `ENTITY-L2968..L2979`, `CONTRACT-L2991..L3009`, `INV-17..21`, `INV-22..28`, `ADR-002..007`, `ADR-009`, `ADR-010`, `MDQ-01`, `MDQ-02`, `MDQ-03`, `MDQ-04`, `MDQ-06`, `MDQ-17`, `MDQ-24`
- **Status:** `Reviewed (Conditional)` *(Đã ký duyệt phiên `/grill-me` Wave 6 Bước 21 ngày `2026-12-06` — `DEC-20261206-WAVE6-STEP21-GRILL-ME` & `OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206`; giữ nguyên `Documentation-Only`, `application_tests: Not Run`)*
- **Approved_Scope:** `Schema, Contract & Architecture Reviewed (Conditional — P-O01..08 & SL08 P0 MVP Thin-Slice NONE+SUMMARY+FILE CSV Fail-Closed pending wave6-partner-hrm-questionnaire-20261206.md & Luong C v5)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `DEC-20261206-WAVE6-STEP21-GRILL-ME; OWNER-SIGNOFF-WAVE6-STEP21-REVIEWED-20261206; DEC-20261206-STEP21-CLARIFY-GATE (A1..A4); CR-PARTNER-RESULTS-20261018; CR-20261206-MASTER-V2-SYNC`
- **Approved_At:** `2026-12-06`
- **Breaking-Change Policy:** Chỉ mở rộng additive (thêm trường tùy chọn nullable `?` hoặc giá trị enum mới có cơ chế tương thích ngược) trong `major version 1.x`. Mọi thay đổi xóa/đổi tên trường bắt buộc, thu hẹp `partner_sharing_mode` / `coverage_status` hoặc thay đổi ngữ nghĩa Scope 4 (`INV-18`) bắt buộc nâng `major version (v2.0)` và mở OpenSpec `CR-*` cho toàn bộ Consumer chịu ảnh hưởng.

| Phần (`12/12` Chuẩn) | Đặc tả Ràng buộc Thực thi trên `C21` |
|---|---|
| `Meaning` | Cung cấp bề mặt giao tiếp công khai chuẩn hóa của `M21` cho: (1) `C21-P01 QueryAuthorizedPartnerCoverageAndMode` (`Query RO`) để `M15`, `M17`, `M18`, `M08` và `PORTAL_CLIENT` đọc trạng thái hồ sơ chia sẻ, chế độ `NONE \| SUMMARY \| FILE \| API_READ`, phiên bản dataset hiệu lực duy nhất (`INV-20`), trạng thái độ phủ/độ tươi và mã lý do bất khả dụng (`INV-17`: `NONE -> NOT_APPLICABLE_PARTNER_NONE`, cấm trả giả `0`); (2) `C21-P02 ListAndTransferOpenPartnerOwnership` (`Command/Query RW`) để `M14-F06` liệt kê và bàn giao 2 pha quyền `owner_id`/`reviewer` trên các thực thể đối tác đang mở khi nhân sự nghỉ việc/chuyển bộ phận; (3) phát hành `5` sự kiện miền `M21.*` sạch PII qua `M23-F12` (`Lane 2`) và tiêu thụ đối xứng `20` sự kiện từ `8` hợp đồng nguồn. |
| `Actor/scope` | Áp dụng ngữ cảnh phiên giao dịch `6-GUC` (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) dưới `PostgreSQL FORCE RLS` (`ADR-002`, `ADR-010`) kết hợp `C14.EvaluateAccessDecision` & `C14.CompileScopeFilter`. Hỗ trợ `3` loại chủ thể: `USER` (`AGENCY` backoffice), `SERVICE_PRINCIPAL` (chỉ được phép cho lệnh nội bộ/sync phạm vi hẹp, tách khỏi `M22`) và `PORTAL_CLIENT` (neo cứng vào `CLIENT` workspace + `Contract_Workspace_Grants`, khóa cứng `O06 = AGGREGATE_ONLY`, chặn truy cập chéo đối tác `INV-01`/`INV-02`). Mọi phạm vi tài nguyên lấy từ `tenant_id`/`workspace_id` tin cậy, không lấy từ payload đầu vào. |
| `Preconditions` | `MAINTENANCE_COMPLIANCE_LOCK = false` (`DR Startup Fence` `ADR-007` — khi bật khóa trả `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` cho lệnh ghi/bàn giao/sync). Cổng `C21-P01` yêu cầu cờ `ENABLE_M21_CORE_P0 = ON` (nếu tắt trả `422 CAPABILITY_DISABLED`) và quyền đọc hợp lệ trên `PARTNER_DATA_PROFILE`; nếu truy vấn ở mode `API_READ` thì kết nối `M19` phải đã verified `READ_ONLY_PARTNER_SYNC` (`P-O03`, `GAP-M19-10`, `INV-21`). Cổng `C21-P02` yêu cầu chế độ `GUARDED_EXECUTION` đọc trực tiếp Primary DB của `M14` (`ADR-003`), caller là `M14-F06` (`SERVICE_PRINCIPAL` hoặc `HR/Ops Admin` có quyền `HANDOVER_EXECUTE`), và `to_principal_id` là principal `ACTIVE` trong đúng `tenant_id`/`workspace_id` đích. |
| `Input` | JSON kiểu mạnh theo `2` cặp Compact Field-Map Schema tại `## 2` (`QueryAuthorizedPartnerCoverageAndModeInput` và `ListAndTransferOpenPartnerOwnershipInput`). Toàn bộ định danh dùng `uuid`, thời gian dùng `ISO-8601 UTC`, khoảng kỳ dùng nửa mở `[period_start_utc, period_end_utc)` với `period_end_utc > period_start_utc` (`BR-P05`). Cổng đột biến `C21-P02` (`TRANSFER_OWNERSHIP`) bắt buộc mang `idempotency_key` (`1..128` ký tự), `request_hash` (`char(64)` SHA-256), `expected_permission_version` (`bigint`) và `expected_row_version` (`bigint`) trên từng mục tiêu cập nhật (hoặc mảng `target_items[]` mang từng `expected_row_version`). |
| `Output` | DTO công khai tách biệt khỏi hàng DB vật lý, tuân thủ `BOPLA` (`bopla_projection_tier`: `AGENCY_FULL_ANALYTICS \| AGENCY_SUMMARY_ONLY \| PORTAL_CLIENT_PUBLISHED_AGGREGATE`). Cổng `C21-P01` luôn trả minh bạch `partner_sharing_mode`, `profile_status`, `effective_dataset_version_id` (`null` khi `NONE` hoặc chưa có dataset committed), `coverage_status` (`NONE -> NOT_APPLICABLE_PARTNER_NONE`), `freshness_status` (`NONE -> NOT_APPLICABLE`), `unavailable_reason_code` (`INV-17`) và `available_metric_codes[]` mà không bao giờ thay thế dữ liệu thiếu bằng `0`. Cổng `C21-P02` trả danh sách rút gọn sạch PII (`redacted_title`) cùng kết quả bàn giao từng thực thể kèm `new_row_version` và `audit_ref`. |
| `Errors` | Chuẩn hóa Error Envelope `{code, message, field_errors, correlation_id}` không lộ raw SQL/stack trace hay thông tin ngoài scope (`P-NFR04`): `400 VALIDATION_FAILED`, `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, `403 PARTNER_SCOPE_FORBIDDEN`, `403 HANDOVER_AUTHORITY_DENIED`, `404 RESOURCE_NOT_FOUND_OR_DENIED` (Non-Disclosure cross-client/cross-workspace & `PORTAL_CLIENT`), `409 STALE_ROW_VERSION`, `409 AUTH_PERMISSION_VERSION_STALE`, `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `409 HANDOVER_TARGET_LOCKED_OR_MODIFIED`, `422 CAPABILITY_DISABLED`, `422 INVALID_PERIOD_RANGE`, `422 INVALID_HANDOVER_RECIPIENT_SCOPE`, `422 READ_ONLY_ADAPTER_WRITE_FORBIDDEN` (`ADR-005`), `429 RATE_LIMIT_EXCEEDED`, `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`. |
| `Concurrency` | `C21-P01` chạy `INTERACTIVE_READ` (`ADR-003`), gắn `permission_version` vào cache `M24-F06` (`INV-25`) và fail-closed `401` nếu `client_version > db_version` (chống DR rollback). `C21-P02` (`TRANSFER_OWNERSHIP`) áp khóa lạc quan `expected_row_version` (`CAS`) theo thứ tự khóa khóa chính `(resource_type ASC, resource_id UUID ASC)` chống deadlock; yêu cầu thua cuộc nhận `409 STALE_ROW_VERSION` và không ghi một phần. Các tác vụ đồng bộ/import nền của `M21` nhả DB lock áp `lease_token` fencing CAS `3` pha & Bảng Quyết định Reaper `8` nhánh (`INV-26`) trên `worker_lane3_pool`. |
| `Idempotency` | Mọi lệnh `C21-P02 (TRANSFER_OWNERSHIP)` bắt buộc `(tenant_id, workspace_id, idempotency_key)` + `request_hash`: gọi lại đúng key + đúng `request_hash` trong cửa sổ lưu giữ trả `200 OK (idempotent_replay = true)` không phát thêm sự kiện hay audit trùng; gọi lại cùng key nhưng khác `request_hash` trả cứng `409 IDEMPOTENCY_PAYLOAD_CONFLICT` (`INV-09`, `INV-28`). Kiểm tra quyền hiện hành `M14` bắt buộc chạy **trước** khi trả replay response (`BR-P03`). Toàn bộ consumer `20` sự kiện ở `§3.3` khử trùng bền vững theo `(tenant_id, event_id)` và business key (`P-NFR03`). |
| `Transaction` | Trong `C21-P02` và mọi lệnh đột biến nội bộ `M21`, cập nhật bảng miền `M21` + ghi lịch sử/audit + chèn sự kiện `M21.*` vào `M23-F12.Internal_Outbox_Events` (`Lane 2`) thực thi nguyên tử trong cùng `1` giao dịch PostgreSQL (`INV-06`, `ADR-005`). Tuyệt đối không thực hiện lời gọi HTTP ra ngoài hoặc tác động ngoài DB khi đang giữ transaction lock. Tác vụ import tệp `FILE`, đồng bộ `API_READ` (qua `M19`), kết xuất file `M24-F08` và scrub `INV-27` chạy bất đồng bộ trên `Lane 3` (`worker_lane3_pool`, `ADR-010`). |
| `Compatibility` | `SemVer 1.0.0`, `schema_version: "1.0"`. Consumer bắt buộc áp dụng `Ignore-Unknown-Fields`. Năm sự kiện `M21.*` giữ nguyên trường định danh và ánh xạ alias `1:1` với `5` tên gốc tại `Master 5.21#L3011` (`PartnerDatasetCommitted`, `PartnerDataCoverageChanged`, `PartnerSharingRevoked`, `PartnerReportPublished`, `PartnerExceptionOpened`) để đảm bảo tương thích với ghi chú bước 21 của `C18#L927`. Với consumer Wave 3–4 (`C15-P06`, `C17-P05`) đang gom `SUMMARY_FILE`, ánh xạ xác định: `SUMMARY -> SUMMARY_FILE`, `FILE -> SUMMARY_FILE`, `NONE -> NONE`, `API_READ -> API_READ`. |
| `Audit/privacy` | Mọi truy vấn nhạy cảm và lệnh `C21-P02` truyền xuyên suốt `correlation_id`, ghi `M23.Audit_Logs` (`Nhóm C`) với `actor_id`, `transfer_reason`, `before/after owner_id` đã lọc sạch PII. Cấm tuyệt đối đưa số điện thoại, địa chỉ người mua đối tác, token API hay raw payload đơn hàng vào event payload `M21.*` hoặc application log (`Master 5.21#L3011`, `P-NFR08`). Khi nhận `M20.SubjectErasureExecuted` / `M20.LegalHoldChanged`, `M21` áp `INV-27` (`redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc, tính riêng `redacted_content_sha256`, che danh tính `REDACTED-SUBJECT-#<short_hash>` theo `ADR-007`) trên `3` bảng `Nhóm A Content-Immutable` (`Partner_Dataset_Versions`, `Partner_Order_Snapshots`, `Partner_Report_Snapshots`). |
| `Tests` | `8` ca kiểm thử hợp đồng `C21-CT01..CT08` tại `## 4` nối khép kín với `P-T01..P-T42` trong `M21-PARTNER-BUSINESS-RESULTS.md` (gồm positive, negative, non-disclosure, replay, race `200 OK` vs `409 Conflict` theo `INV-28`, `INV-17`, `INV-20`, `INV-21`, `INV-27` và `DR Fence`). Toàn bộ giữ trạng thái trung thực `Not Run` trong giai đoạn `Documentation-Only` (`INV-16`). |

---

## 2. Giao diện Cổng / Lệnh (`Ports / Commands` — Compact Field-Map JSON + Ví dụ)

### 2.1. `C21-P01` — `QueryAuthorizedPartnerCoverageAndMode` (`Query RO`)

Cổng truy vấn thuần chỉ đọc (`GET /v1/partner-data-profiles/{id}/availability` & Internal Port RO) dành cho `M15` (`C15-P06`), `M17` (`C17-P05`), `M18` (`C18-P04`), `M08` (`Success_Plans`) và `PORTAL_CLIENT` (`SL08`) nhằm xác định chế độ chia sẻ hiện hành, phiên bản dataset hiệu lực duy nhất (`INV-20`), tình trạng độ phủ/độ tươi và lý do thiếu dữ liệu (`INV-17`: `NONE -> NOT_APPLICABLE_PARTNER_NONE`, tuyệt đối không fake `0`).

- **Input Schema (`QueryAuthorizedPartnerCoverageAndModeInput`):**
```json
{
  "QueryAuthorizedPartnerCoverageAndModeInput": {
    "tenant_id": "uuid (required, trusted from M14.BindDbTransactionContext)",
    "workspace_id": "uuid (required, AGENCY or CLIENT workspace per 6-GUC)",
    "profile_id": "uuid? (optional if account_id + shop_ref provided; required on direct profile lookup)",
    "account_id": "uuid? (optional, scoped B2B partner account ID via M08/M14 bridge)",
    "shop_external_key": "string? (optional, namespaced provider:account:shop key)",
    "period_start_utc": "string (required, ISO-8601 UTC half-open start [start, end))",
    "period_end_utc": "string (required, ISO-8601 UTC strictly > period_start_utc)",
    "metric_codes": [
      "string (optional filter, canonical M18.KPI_Definitions.metric_code)"
    ],
    "caller_module": "string (required, M08 | M15 | M17 | M18 | PORTAL_CLIENT | M21_UI)",
    "expected_permission_version": "integer (required, bigint >= 1 per ADR-003)",
    "correlation_id": "uuid (required, propagated end-to-end)"
  }
}
```

- **Output Schema (`QueryAuthorizedPartnerCoverageAndModeOutput`):**
```json
{
  "QueryAuthorizedPartnerCoverageAndModeOutput": {
    "profile_id": "uuid (required, active or latest scoped Partner_Data_Profiles.id)",
    "account_id": "uuid (required, verified account bridge)",
    "client_workspace_id": "uuid (required, isolated CLIENT workspace)",
    "partner_sharing_mode": "string (required, NONE | SUMMARY | FILE | API_READ)",
    "profile_status": "string (required, DRAFT | REVIEWED | ACTIVE | SUSPENDED | REVOKED | CLOSED)",
    "effective_dataset_version_id": "uuid? (nullable; NULL when NONE or no committed dataset covers period)",
    "coverage_status": "string (required, COMPLETE | PARTIAL | UNKNOWN | NOT_APPLICABLE_PARTNER_NONE)",
    "freshness_status": "string (required, FRESH | STALE | NOT_APPLICABLE)",
    "provenance_status": "string? (nullable; API_OBSERVED | FILE_IMPORTED | PARTNER_REPORTED | NOT_APPLICABLE)",
    "verification_status": "string? (nullable; UNVERIFIED | RECONCILED | DISPUTED | NOT_APPLICABLE)",
    "source_precedence_policy_ref": "uuid? (nullable; M23.Policy_Versions / precedence rule ID governing single effective source INV-20)",
    "available_metric_codes": [
      "string (authorized M18 metric_code list visible to caller; empty when NONE)"
    ],
    "missing_periods": [
      {
        "period_start_utc": "string (required, ISO-8601 UTC)",
        "period_end_utc": "string (required, ISO-8601 UTC)",
        "gap_reason_code": "string (required, NO_IMPORT_SUBMITTED | CONNECTOR_SYNC_GAP | REVOKED_WINDOW | PARTNER_NONE_MODE)"
      }
    ],
    "bopla_projection_tier": "string (required, AGENCY_FULL_ANALYTICS | AGENCY_SUMMARY_ONLY | PORTAL_CLIENT_PUBLISHED_AGGREGATE)",
    "unavailable_reason_code": "string? (nullable; required when coverage_status IN ('UNKNOWN', 'NOT_APPLICABLE_PARTNER_NONE') or effective_dataset_version_id == null; optional on PARTIAL where missing_periods[].gap_reason_code carries gap details, e.g. PARTNER_MODE_NONE | NO_COMMITTED_DATASET | PROFILE_REVOKED_OR_EXPIRED | CONNECTOR_DEGRADED | POLICY_DRAFT_FAIL_CLOSED)",
    "source_as_of_utc": "string? (nullable, ISO-8601 UTC of effective dataset watermark)",
    "as_of_utc": "string (required, ISO-8601 UTC server evaluation timestamp)",
    "caveat_notice": "string? (nullable, localized non-PII disclosure caveat for UI/report card)"
  }
}
```

- **Ví dụ Payload `C21-P01` — Trường hợp `partner_sharing_mode = NONE` (`INV-17`, `P-T01`, `Example`):**
```json
{
  "profile_id": "21010000-0000-4000-8000-000000000001",
  "account_id": "01010000-0000-4000-8000-000000000088",
  "client_workspace_id": "14020000-0000-4000-8000-000000000088",
  "partner_sharing_mode": "NONE",
  "profile_status": "ACTIVE",
  "effective_dataset_version_id": null,
  "coverage_status": "NOT_APPLICABLE_PARTNER_NONE",
  "freshness_status": "NOT_APPLICABLE",
  "provenance_status": "NOT_APPLICABLE",
  "verification_status": "NOT_APPLICABLE",
  "source_precedence_policy_ref": null,
  "available_metric_codes": [],
  "missing_periods": [],
  "bopla_projection_tier": "AGENCY_SUMMARY_ONLY",
  "unavailable_reason_code": "PARTNER_MODE_NONE",
  "source_as_of_utc": null,
  "as_of_utc": "2026-12-06T03:00:00Z",
  "caveat_notice": "Đối tác không chia sẻ số liệu bán hàng (chế độ NONE hợp lệ theo INV-17); không hiển thị 0."
}
```

- **Ví dụ Payload `C21-P01` — Trường hợp `partner_sharing_mode = FILE` đang có dữ liệu `PARTIAL` (`INV-19`, `INV-20`, `Example`):**
```json
{
  "profile_id": "21010000-0000-4000-8000-000000000002",
  "account_id": "01010000-0000-4000-8000-000000000099",
  "client_workspace_id": "14020000-0000-4000-8000-000000000099",
  "partner_sharing_mode": "FILE",
  "profile_status": "ACTIVE",
  "effective_dataset_version_id": "21060000-0000-4000-8000-000000000015",
  "coverage_status": "PARTIAL",
  "freshness_status": "FRESH",
  "provenance_status": "FILE_IMPORTED",
  "verification_status": "RECONCILED",
  "source_precedence_policy_ref": "23050000-0000-4000-8000-000000000021",
  "available_metric_codes": [
    "core.partner.orders_canonical_count",
    "core.partner.gross_outcome_value"
  ],
  "missing_periods": [
    {
      "period_start_utc": "2026-11-25T00:00:00Z",
      "period_end_utc": "2026-12-01T00:00:00Z",
      "gap_reason_code": "NO_IMPORT_SUBMITTED"
    }
  ],
  "bopla_projection_tier": "PORTAL_CLIENT_PUBLISHED_AGGREGATE",
  "unavailable_reason_code": null,
  "source_as_of_utc": "2026-11-24T23:59:59Z",
  "as_of_utc": "2026-12-06T03:05:00Z",
  "caveat_notice": "Dữ liệu phủ 24/30 ngày từ nguồn FILE ưu tiên hiệu lực; không cộng trùng nguồn SUMMARY."
}
```

---

### 2.2. `C21-P02` — `ListAndTransferOpenPartnerOwnership` (`Command/Query RW`)

Cổng tích hợp trực tiếp với quy trình Offboarding / Điều chuyển `2` pha của `M14-F06` (`POST /v1/partner-ownership:handover`): lượt đọc (`operation = LIST_OPEN_ITEMS`) liệt kê toàn bộ trách nhiệm `owner_id` / `reviewer` đang mở mà nhân sự sắp nghỉ việc/chuyển bộ phận đang nắm trên `4` loại thực thể `M21` (`PARTNER_DATA_PROFILE`, `PARTNER_RECONCILIATION_CASE`, `PARTNER_EXCEPTION_CASE`, `PARTNER_REPORT`); lượt ghi (`operation = TRANSFER_OWNERSHIP`) bắt buộc truyền `handover_phase = PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER` (khớp `C14#L545`) để chuyển quyền giám hộ tạm (`interim_custodian_id`) hoặc bàn giao chính thức (`to_principal_id`) nguyên tử theo khóa lạc quan `expected_row_version`, đảm bảo `0` hồ sơ/khiếu nại đối tác mồ côi (`MDQ-06`).

- **Input Schema (`ListAndTransferOpenPartnerOwnershipInput`):**
```json
{
  "ListAndTransferOpenPartnerOwnershipInput": {
    "tenant_id": "uuid (required, trusted from M14.BindDbTransactionContext)",
    "workspace_id": "uuid (required, AGENCY workspace scope)",
    "operation": "string (required, LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP)",
    "handover_phase": "string? (nullable on LIST_OPEN_ITEMS; required when operation = TRANSFER_OWNERSHIP: PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER)",
    "from_principal_id": "uuid (required, departing or reassigned principal)",
    "to_principal_id": "uuid? (required when operation = TRANSFER_OWNERSHIP; must be ACTIVE principal with matching scope)",
    "interim_custodian_id": "uuid? (required when handover_phase = PHASE_1_CUSTODIAN_LOCK and permanent owner not yet appointed per M14-F06)",
    "transfer_reason": "string (required, M14_OFFBOARDING | ROLE_CHANGE | BRANCH_TRANSFER | MANAGER_REASSIGN)",
    "m14_handover_case_id": "uuid? (required when transfer_reason = M14_OFFBOARDING)",
    "resource_types_filter": [
      "string (required, PARTNER_DATA_PROFILE | PARTNER_RECONCILIATION_CASE | PARTNER_EXCEPTION_CASE | PARTNER_REPORT)"
    ],
    "target_items": [
      {
        "resource_type": "string (required, PARTNER_DATA_PROFILE | PARTNER_RECONCILIATION_CASE | PARTNER_EXCEPTION_CASE | PARTNER_REPORT)",
        "resource_id": "uuid (required)",
        "ownership_role": "string (required, OWNER | REVIEWER | APPROVER)",
        "expected_row_version": "integer (required, bigint >= 1 for CAS)"
      }
    ],
    "idempotency_key": "string? (required when operation = TRANSFER_OWNERSHIP, 1..128 chars)",
    "request_hash": "string? (required when operation = TRANSFER_OWNERSHIP, char(64) SHA-256)",
    "expected_permission_version": "integer (required, bigint >= 1 under GUARDED_EXECUTION)",
    "correlation_id": "uuid (required, propagated end-to-end)"
  }
}
```

- **Output Schema (`ListAndTransferOpenPartnerOwnershipOutput`):**
```json
{
  "ListAndTransferOpenPartnerOwnershipOutput": {
    "operation": "string (required, LIST_OPEN_ITEMS | TRANSFER_OWNERSHIP)",
    "handover_phase": "string? (nullable on LIST_OPEN_ITEMS; PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER on TRANSFER_OWNERSHIP)",
    "from_principal_id": "uuid (required)",
    "to_principal_id": "uuid? (nullable on LIST_OPEN_ITEMS)",
    "idempotent_replay": "boolean (required, true when replayed with same idempotency_key + request_hash)",
    "open_or_transferred_count": "integer (required >= 0)",
    "items": [
      {
        "resource_type": "string (required, PARTNER_DATA_PROFILE | PARTNER_RECONCILIATION_CASE | PARTNER_EXCEPTION_CASE | PARTNER_REPORT)",
        "resource_id": "uuid (required)",
        "account_id": "uuid (required)",
        "client_workspace_id": "uuid (required)",
        "ownership_role": "string (required, OWNER | REVIEWER | APPROVER)",
        "current_status": "string (required, current lifecycle state of the resource)",
        "redacted_title": "string (required, max 160 chars, zero buyer PII)",
        "row_version": "integer (required, current or updated bigint >= 1)",
        "transfer_result": "string (required, OPEN_PENDING_HANDOVER | TRANSFERRED | CONFLICT_STALE_VERSION | ALREADY_CLOSED)"
      }
    ],
    "audit_log_ref_id": "uuid? (nullable on LIST_OPEN_ITEMS; required on TRANSFER_OWNERSHIP)",
    "processed_at_utc": "string (required, ISO-8601 UTC)"
  }
}
```

- **Ví dụ Payload `C21-P02` — Bàn giao Offboarding `M14-F06` (`Example`):**
```json
{
  "tenant_id": "10000000-0000-4000-8000-000000000001",
  "workspace_id": "14010000-0000-4000-8000-000000000001",
  "operation": "TRANSFER_OWNERSHIP",
  "handover_phase": "PHASE_2_CONFIRMED_HANDOVER",
  "from_principal_id": "14050000-0000-4000-8000-000000000011",
  "to_principal_id": "14050000-0000-4000-8000-000000000022",
  "interim_custodian_id": null,
  "transfer_reason": "M14_OFFBOARDING",
  "m14_handover_case_id": "14060000-0000-4000-8000-000000000777",
  "resource_types_filter": [
    "PARTNER_DATA_PROFILE",
    "PARTNER_RECONCILIATION_CASE",
    "PARTNER_EXCEPTION_CASE",
    "PARTNER_REPORT"
  ],
  "target_items": [
    {
      "resource_type": "PARTNER_DATA_PROFILE",
      "resource_id": "21010000-0000-4000-8000-000000000002",
      "ownership_role": "OWNER",
      "expected_row_version": 4
    },
    {
      "resource_type": "PARTNER_EXCEPTION_CASE",
      "resource_id": "21120000-0000-4000-8000-000000000009",
      "ownership_role": "OWNER",
      "expected_row_version": 2
    }
  ],
  "idempotency_key": "m14-offboard-handover-20261206-0011-m21",
  "request_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "expected_permission_version": 58,
  "correlation_id": "30000000-0000-4000-8000-000000000210"
}
```

---

## 3. Domain Events (`Published` & `Subscribed`)

### 3.1. Event Envelope Chuẩn (`ADR-005` — Qua `M23-F12 Internal_Outbox_Events` `Lane 2`)

Toàn bộ `5` sự kiện miền của `M21` được ghi nguyên tử vào `M23-F12.Internal_Outbox_Events` (`Lane 2`) trong cùng giao dịch PostgreSQL với bảng miền (`INV-06`), mang đủ `6` trường envelope chuẩn (`event_id`, `event_type`, `schema_version`, `tenant_id`, `occurred_at`, `correlation_id`) cùng `workspace_id`, `received_at`, `causation_id`, `producer_module` và payload tối thiểu sạch PII (tuyệt đối không nhúng số điện thoại, địa chỉ người mua hay chi tiết raw order theo `Master 5.21#L3011`).

- **Event Envelope Schema (Compact Field-Map JSON):**
```json
{
  "event_id": "uuid (required, unique per emitted event for consumer dedup)",
  "event_type": "string (required, M21.PartnerDatasetCommitted | M21.PartnerDataCoverageChanged | M21.PartnerSharingRevoked | M21.PartnerReportPublished | M21.PartnerExceptionOpened)",
  "schema_version": "string (required, 1.0)",
  "tenant_id": "uuid (required)",
  "workspace_id": "uuid (required, CLIENT or AGENCY workspace scope)",
  "occurred_at": "string (required, ISO-8601 UTC domain event timestamp)",
  "received_at": "string (required, ISO-8601 UTC outbox persistence timestamp)",
  "correlation_id": "uuid (required, trace ID propagated end-to-end)",
  "causation_id": "uuid? (nullable, triggering command or upstream event ID)",
  "producer_module": "string (required, M21)",
  "payload": {
    "profile_id": "uuid (required)",
    "account_id": "uuid (required)",
    "aggregate_id": "uuid (required, dataset/profile/report/case ID)",
    "aggregate_version": "integer (required, bigint >= 1)",
    "source_binding_id": "uuid? (nullable when profile-level NONE or report-level)"
  }
}
```

- **Ví dụ Event Payload (`Example` — `M21.PartnerDatasetCommitted`):**
```json
{
  "event_id": "21990000-0000-4000-8000-000000000101",
  "event_type": "M21.PartnerDatasetCommitted",
  "schema_version": "1.0",
  "tenant_id": "10000000-0000-4000-8000-000000000001",
  "workspace_id": "14020000-0000-4000-8000-000000000099",
  "occurred_at": "2026-12-06T03:15:00Z",
  "received_at": "2026-12-06T03:15:00Z",
  "correlation_id": "30000000-0000-4000-8000-000000000211",
  "causation_id": "21040000-0000-4000-8000-000000000044",
  "producer_module": "M21",
  "payload": {
    "profile_id": "21010000-0000-4000-8000-000000000002",
    "account_id": "01010000-0000-4000-8000-000000000099",
    "aggregate_id": "21060000-0000-4000-8000-000000000015",
    "aggregate_version": 1,
    "source_binding_id": "21020000-0000-4000-8000-000000000007",
    "partner_sharing_mode": "FILE",
    "provenance": "FILE_IMPORTED",
    "verification": "UNVERIFIED",
    "coverage_status": "COMPLETE",
    "coverage_from_utc": "2026-11-01T00:00:00Z",
    "coverage_to_utc": "2026-12-01T00:00:00Z",
    "content_sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "is_effective_partition_source": true
  }
}
```

### 3.2. Danh sách `5` Sự kiện Phát hành (`Published Events` — Chuẩn hóa `M21.*` qua `M23-F12 Lane 2`)

| Event Name (`M21.*` & Alias `Master 5.21#L3011`) | Khi phát sinh (`Trigger`) | Outbox Lane (`ADR-005`) | Payload Trọng yếu *(Sạch Buyer PII)* | Consumers Bắt buộc |
|---|---|---|---|---|
| `M21.PartnerDatasetCommitted` *(Alias Master 5.21: `PartnerDatasetCommitted`)* | Khi `Partner_Import_Batches` commit nguyên tử (`M21-F05`), observation `SUMMARY` được chọn vào dataset (`M21-F04`), hoặc phiên đồng bộ `API_READ` chốt `Partner_Dataset_Versions` mới (`M21-F06`) và chọn nguồn hiệu lực (`INV-20`) | `M23-F12 (Lane 2)` | `profile_id`, `account_id`, `source_binding_id`, `dataset_version_id`, `revision`, `partner_sharing_mode`, `provenance`, `verification`, `coverage_status`, `coverage_from_utc`, `coverage_to_utc`, `source_as_of_utc`, `content_sha256`, `supersedes_id?`, `is_effective_partition_source` | `M18` (`C18-P03` nạp Scope 4 `Metric_Facts` đúng `1` nguồn hiệu lực `INV-20`), `M17` (`C17-P05` cập nhật chiều `outcome_performance_status`), `M24` (`M24-F06` làm mới projection & `M24-F05` thông báo) |
| `M21.PartnerDataCoverageChanged` *(Alias Master 5.21: `PartnerDataCoverageChanged`)* | Khi đổi mode chia sẻ (`M21-F01`/`F03`), kích hoạt profile `NONE`, thay đổi `coverage_status` (`COMPLETE \| PARTIAL \| UNKNOWN \| NOT_APPLICABLE_PARTNER_NONE`), đổi `freshness_status` (`FRESH \| STALE \| NOT_APPLICABLE`) hoặc chốt quyết định đối soát thay đổi nguồn hiệu lực (`M21-F08`) | `M23-F12 (Lane 2)` | `profile_id`, `account_id`, `source_binding_id?`, `previous_mode?`, `partner_sharing_mode`, `previous_coverage_status?`, `coverage_status`, `freshness_status`, `unavailable_reason_code?`, `effective_dataset_version_id?`, `source_precedence_policy_ref?` | `M18` (cập nhật huy hiệu `coverage × freshness`, công nhận `NOT_APPLICABLE_PARTNER_NONE` `INV-17`), `M17` (`C17-P05` không phạt điểm oan khi `NONE`), `M15` (`C15-P06` hiển thị trạng thái kết quả chiến dịch), `M24` (`M24-F05`/`F06`) |
| `M21.PartnerSharingRevoked` *(Alias Master 5.21: `PartnerSharingRevoked`)* | Khi chủ sở hữu/Privacy thu hồi (`REVOKED`), tạm đình chỉ (`SUSPENDED`), đóng (`CLOSED`) hoặc hồ sơ hết hạn hiệu lực `effective_to` (`M21-F02`/`F13`, `UC-P08`) | `M23-F12 (Lane 2)` | `profile_id`, `account_id`, `client_workspace_id`, `previous_status`, `new_status` (`SUSPENDED \| REVOKED \| CLOSED`), `revocation_reason_code`, `effective_at_utc`, `cancelled_batch_ids[]`, `disabled_source_binding_ids[]`, `retention_hold_preserved` | `M18` (đánh dấu ngừng cập nhật mới, bảo toàn bản `PUBLISHED` lịch sử đúng quyền), `M17` (chuyển chiều outcome về `UNKNOWN` / `NOT_APPLICABLE_PARTNER_NONE` không phạt nhầm), `M15` (dừng đọc mới trên chiến dịch), `M14` (đồng bộ thu hồi grant/cache `permission_version`), `M24` (xóa tức thì cache `M24-F06` & thông báo Ops `M24-F05`) |
| `M21.PartnerReportPublished` *(Alias Master 5.21: `PartnerReportPublished`)* | Khi `Partner_Report_Snapshots` chuyển sang `PUBLISHED` (bản gốc hoặc bản đính chính `correction` đặt bản trước sang `SUPERSEDED` theo `M21-F10`, `UC-P07`, `MDQ-24`) | `M23-F12 (Lane 2)` | `report_snapshot_id`, `profile_id`, `account_id`, `report_revision`, `supersedes_id?`, `status` (`PUBLISHED \| SUPERSEDED \| WITHDRAWN`), `as_of_utc`, `coverage_status`, `freshness_status`, `verification_summary`, `has_caveats`, `audience_grant_ref`, `content_sha256` | `M18` (đồng bộ tham chiếu báo cáo đã chốt vào kho báo cáo tổng hợp `M18-F06` & `M18-F04`), `M24` (thông báo người nhận có grant hiện hành qua `M24-F05` & cập nhật `M24-F06`) |
| `M21.PartnerExceptionOpened` *(Alias Master 5.21: `PartnerExceptionOpened`)* | Khi phát sinh hoặc mở lại `episode` mới trên `Partner_Exception_Cases` (sai lệch vượt ngưỡng `M21-F08`, đứt coverage/sync vượt SLA, tranh chấp dữ liệu cần xử lý; riêng việc mở Task trên `M16` thực thi qua command đồng bộ `C16.CreateTaskByBusinessKey` tại `M21-F12`, `UC-P09`) | `M23-F12 (Lane 2)` | `exception_case_id`, `profile_id`, `account_id`, `source_binding_id?`, `business_key`, `episode`, `rule_version`, `exception_category`, `severity`, `owner_id`, `linked_task_id?`, `state` (`OPEN \| RESOLVED \| SUPPRESSED`) | `M18` (gắn cờ chất lượng/tuổi ngoại lệ trên Dashboard `8.6` & `Data_Quality_Issues`), `M24` (`M24-F05` thông báo sạch PII & `M24-F06` cập nhật danh sách mở) |

### 3.3. Danh sách `20` Sự kiện Tiêu thụ (`Subscribed Events` — Khớp `1:1` với `8` Contract Nguồn)

| Nguồn & Event (`20` Sự kiện Khớp `1:1`) | Idempotency Key | Hành vi Tiêu thụ Bắt buộc tại `M21` | Lỗi / DLQ |
|---|---|---|---|
| `M14.WorkspaceActivated` | `(tenant_id, event_id)` | Khởi tạo năng lực tạo `Partner_Data_Profiles` cho `CLIENT` workspace mới trong đúng `account_id`/`legal_entity_id`; mặc định `O06 = AGGREGATE_ONLY` và chế độ khởi đầu `NONE` (không tự mở `FILE`/`API_READ` hay cấp token). | `M23-F12 DLQ` |
| `M14.PermissionVersionBumped` | `(tenant_id, event_id)` | Vô hiệu hóa tức thì cache đọc `C21-P01`, kết quả `/v1/partner-results`, quyền tải `Partner_Report_Snapshots` và đánh dấu kiểm lại quyền trên mọi job import/sync đang chờ của principal liên quan (`BR-P03`, `INV-25`, `P-T05`/`P-T30`). | `M23-F12 DLQ` |
| `M14.UserOffboardingLocked` | `(tenant_id, event_id)` | Đánh dấu tài khoản `owner_id`/`reviewer`/`approver` bị khóa trên các `Partner_Data_Profiles`, `Partner_Reconciliation_Cases`, `Partner_Exception_Cases`, `Partner_Report_Snapshots` đang mở; tạm chặn tự duyệt/commit mới từ principal này và chuẩn bị danh mục chờ `C21-P02`. | `M23-F12 DLQ` |
| `M14.WorkHandoverAssigned` | `(tenant_id, event_id)` | Đồng bộ tham chiếu biên bản bàn giao `M14-F06`, đối chiếu hoàn tất chuyển giao `C21-P02` sang người nhận mới hoặc người giám hộ tạm thời và phát thông báo nhận việc sạch PII qua `M24-F05`. | `M23-F12 DLQ` |
| `M16.TaskCreated` | `(tenant_id, event_id)` | Ghi nhận `linked_task_id` vào `Partner_Exception_Cases` theo `source_business_key` + `episode` (idempotent, đảm bảo `1` case/episode gắn đúng `1` task `BR-P16`, `P-T32`). | `M23-F12 DLQ` |
| `M16.TaskLifecycleOrStageChanged` | `(tenant_id, event_id)` | Đồng bộ chỉ báo tiến độ xử lý task (`IN_PROGRESS`, `BLOCKED`, `CANCELLED`) lên màn hình `Partner_Exception_Cases` mà không thay đổi trạng thái `Open/Resolved` của case đối soát (`BR-P17`). | `M23-F12 DLQ` |
| `M16.TaskCompleted` | `(tenant_id, event_id)` | Cập nhật chỉ báo task đã hoàn thành và nhắc `owner_id` đối soát bằng chứng đóng case; **cấm tuyệt đối** tự động chuyển `Partner_Reconciliation_Cases` sang `Resolved`, tự xác nhận số liệu hay tự đóng `Partner_Exception_Cases` (`INV-05`, `BR-P17`, `P-T34`). | `M23-F12 DLQ` |
| `M17.MediaFundingStatusChanged` | `(tenant_id, event_id)` | Đồng bộ ngữ cảnh `funding_mode` và `bopla_projection_tier` liên quan chiến dịch để tính tỷ số hiệu quả có ngữ cảnh (`Attributable ROAS` / `Blended Ratio`) đúng ranh giới Scope 3 vs Scope 4 (`INV-18`), cắt sạch chi phí nội bộ Agency trên bề mặt đối tác (`BOPLA`). | `M23-F12 DLQ` |
| `M18.KpiDefinitionOrTargetActivated` | `(tenant_id, event_id)` | Cập nhật bộ đệm siêu dữ liệu `metric_definition_version`, `grain`, `basis_kind`, `direction`, `currency` từ `M18.KPI_Definitions` (`C18-P01`) để kiểm định `Partner_Metric_Observations` mới; **tuyệt đối không** viết lại hay làm thay đổi bản `Partner_Report_Snapshots` đã `PUBLISHED` (`BR-P05`, `BR-P07`). | `M23-F12 DLQ` |
| `M19.InboundEventPersisted` | `(tenant_id, event_id)` | Khi `M21-F06 (API_READ)` đang `ON` & profile `ACTIVE` (`P-O03`), kiểm tra lại quyền hiện hành (`BR-P03`), giải mã namespace `provider/account/shop/object_type` (`BR-P08`), áp ordering guard `source_revision/source_updated_at` (`BR-P10`) để cập nhật `Partner_Order_Snapshots` & `Partner_Dataset_Versions` trên `Lane 3`. | `M23-F12 DLQ` |
| `M19.ConnectionHealthChanged` | `(tenant_id, event_id)` | Khi kết nối `API_READ` chuyển sang `DEGRADED`, `REAUTHORIZATION_REQUIRED`, `PAUSED` hoặc `DISCONNECTED`: tách bạch trạng thái lỗi kết nối khỏi chế độ `NONE` (`BR-P04`), ngừng kéo mới, cập nhật `freshness_status = STALE`, phát `M21.PartnerDataCoverageChanged` và mở ngoại lệ nếu vượt ngưỡng (`P-T20`). | `M23-F12 DLQ` |
| `M19.SyncCoverageGapReported` | `(tenant_id, event_id)` | Đánh dấu `coverage_status = PARTIAL` hoặc `UNKNOWN` trên dải thời gian `[coverage_from, coverage_to]` bị thiếu của `Partner_Dataset_Versions`, phát `M21.PartnerDataCoverageChanged` (cấm tự điền `0` vào kỳ thiếu `INV-17`) và mở `Partner_Exception_Cases` nếu bật rule. | `M23-F12 DLQ` |
| `M20.EndpointSuppressed` | `(tenant_id, event_id)` | Đồng bộ trạng thái không liên hệ (`DNC/Suppression`) theo `endpoint_lookup_hash` lên các projection hiển thị có liên quan trong phạm vi được cấp quyền và đảm bảo không sinh đề xuất liên hệ/marketing tới người mua đối tác (`BR-P01`, `Master 6.7#L3239`). | `M23-F12 DLQ` |
| `M20.SubjectErasureExecuted` | `(tenant_id, deletion_ledger_id)` | Chạy worker `privacy_erasure_system_role` trên `Lane 3` (`SELECT ... FOR UPDATE`, `INV-27`): truy tìm đa nguồn (`erased_subject_refs[]` + `subject_hmac_sha256` + văn bản tự do) trên `3` bảng `Nhóm A Content-Immutable` (`Partner_Dataset_Versions`, `Partner_Order_Snapshots`, `Partner_Report_Snapshots`); nếu `cardinality(active_legal_hold_ids) > 0` thì ghi `pending_erasure_ledger_ids[]`, nếu `= 0` thì thay PII thành `REDACTED-SUBJECT-#<short_hash>`, nối `redacted_deletion_ledger_ids[]`, **giữ nguyên `content_sha256` gốc** và tính riêng `redacted_content_sha256` (`ADR-007`, `P-T37`/`P-T41`). | `M23-F12 DLQ` |
| `M20.LegalHoldChanged` | `(tenant_id, event_id)` | Đồng bộ thêm/gỡ `legal_hold_id` trong mảng `active_legal_hold_ids[]` trên các thực thể `M21` chịu phạm vi Hold (`Partner_Data_Profiles`, `Partner_Import_Batches`, `Partner_Dataset_Versions`, `Partner_Order_Snapshots`, `Partner_Reconciliation_Cases`, `Partner_Report_Snapshots`, `Partner_Exception_Cases`); khóa purge vật lý khi còn Hold và quét bù `pending_erasure_ledger_ids[]` ngay khi mảng Hold trở về rỗng (`P-T37`). | `M23-F12 DLQ` |
| `M20.DataIncidentEscalated` | `(tenant_id, event_id)` | Khóa tạm xuất khẩu/chia sẻ mới trên các `Partner_Data_Profiles` / `Partner_Source_Bindings` thuộc phạm vi sự cố dữ liệu, treo các job `API_READ` & export đang chờ (`P-T05`) và mở cảnh báo ưu tiên cao cho `Privacy Owner`. | `M23-F12 DLQ` |
| `M23.FeatureFlagUpdated` | `(tenant_id, event_id)` | Áp dụng `Feature Flag Closure` (`BR-P20`, `M23-F09`) cho toàn bộ cờ `ENABLE_M21_CORE_P0`, `ENABLE_M21_FILE_IMPORT_P0`, `ENABLE_M21_FILE_XLSX_P0`, `ENABLE_M21_API_READ_P1`, `ENABLE_M21_ORDER_DRILLDOWN_P1`, `ENABLE_M21_EXCEPTION_TASK_P0` đồng nhất trên UI, API, worker và export (`422 CAPABILITY_DISABLED` khi tắt, `P-T31`). | `M23-F12 DLQ` |
| `M23.ApprovalDecisionRecorded` | `(tenant_id, event_id)` | Áp quyết định duyệt `M23-F04` / `M23-F07` cho: (a) kích hoạt/thay đổi phạm vi nhạy cảm của `Partner_Data_Profiles`, (b) duyệt `sanitized_approval_ref` tạo task `M16` sanitized fallback (`BR-P17`, `P-T33`), và (c) duyệt xuất file lớn `POST /v1/partner-reports/{id}/exports` (`INV-24`). | `M23-F12 DLQ` |
| `M23.AssetScanStatusUpdated` | `(tenant_id, event_id)` | Chỉ cho phép `Partner_Import_Batches` chuyển `STAGED -> VALIDATING` và chỉ mở tải bản xuất báo cáo qua `SEC03` khi `scan_status = 'CLEAN'`; nếu `INFECTED` hoặc `SCAN_FAILED` thì khóa `REJECTED`/quarantine lập tức và ghi audit (`BR-P09`, `P-T11`). | `M23-F12 DLQ` |
| `M24.QueueBackpressureStateChanged` | `(tenant_id, event_id)` | Khi `M24-F07` báo áp lực `Lane 1` (`lane1_oldest_pending_age > 500ms`, `ADR-010`), tự động hạ mức song song các job import `FILE` lớn (`M21-F05`), đồng bộ backfill `API_READ` (`M21-F06`) và export báo cáo trên `worker_lane3_pool` về `25%` mà không ảnh hưởng luồng Lead/Tiền/SLA (`P-NFR02`, `P-T39`). | `M23-F12 DLQ` |

---

## 4. Ma trận Kiểm thử Hợp đồng (`C21-CT01..CT08` — Trạng thái `Not Run`)

| Mã Test | Loại (`Positive / Negative / Replay / Race`) | Cổng / Sự kiện Kiểm chứng | Tiền điều kiện & Hành động | Kết quả mong đợi quan sát được | Liên kết Module Test | Status / Evidence |
|---|---|---|---|---|---|---|
| `C21-CT01` | `Positive` | `C21-P01`, `M21.PartnerDataCoverageChanged` | Đối tác có `Partner_Data_Profiles` ở `partner_sharing_mode = NONE`, `status = ACTIVE`, không cấp token `M19`; `M17`/`M18`/`M15` gọi `C21-P01`. | Trả `200 OK` với `coverage_status = NOT_APPLICABLE_PARTNER_NONE`, `freshness_status = NOT_APPLICABLE`, `effective_dataset_version_id = null`, `unavailable_reason_code = PARTNER_MODE_NONE`; `M17/M18` không phạt điểm oan và không hiển thị `0` (`INV-17`). | `P-T01`, `P-T07`, `P-T40` | `Not Run` |
| `C21-CT02` | `Negative` | `C21-P01` (`Non-Disclosure & BOPLA`) | User thuộc `PORTAL_CLIENT` của đối tác A gọi `C21-P01` với `profile_id` đối tác B, hoặc gọi khi `ENABLE_M21_ORDER_DRILLDOWN_P1 = OFF` để lấy raw order. | Trả `404 RESOURCE_NOT_FOUND_OR_DENIED` không lộ tồn tại profile B; mọi phản hồi hợp lệ của đối tác A khóa cứng `bopla_projection_tier = PORTAL_CLIENT_PUBLISHED_AGGREGATE`, cắt `100%` chi phí nội bộ Agency và buyer PII (`INV-01`, `INV-02`, `O06`). | `P-T02`, `P-T06`, `P-T31`, `P-T36` | `Not Run` |
| `C21-CT03` | `Positive / Negative` | `M21.PartnerDatasetCommitted`, `M21.PartnerReportPublished` | Commit thành công dataset `FILE` trùng kỳ với `SUMMARY` đã có theo `source_precedence_policy_ref`, sau đó phát hành `Partner_Report_Snapshots` rồi nạp dataset mới hơn. | Phát `M21.PartnerDatasetCommitted` với `is_effective_partition_source = true` chọn đúng `1` nguồn hiệu lực (`INV-20`), `M18` không cộng trùng `FILE + SUMMARY`; `M21.PartnerReportPublished` mang `content_sha256` bất biến, dữ liệu mới không sửa bản đã phát hành (`INV-19`). | `P-T10`, `P-T23`, `P-T28`, `P-T29` | `Not Run` |
| `C21-CT04` | `Negative` | `M21.PartnerSharingRevoked`, `M14.PermissionVersionBumped`, `M23.AssetScanStatusUpdated` | Chủ sở hữu thu hồi profile ngay sau khi analyst đã xếp hàng import batch/sync job và trước khi người dùng tải link export cũ; đồng thời gửi tệp nhiễm `INFECTED`. | Phát `M21.PartnerSharingRevoked` qua `M23-F12 Lane 2`; job đang chờ bị hủy/quarantine không commit, lượt tải qua `SEC03` trả `401/403`, tệp `INFECTED` bị khóa `REJECTED` ngay khi nhận `M23.AssetScanStatusUpdated` (`BR-P03`, `INV-24`). | `P-T05`, `P-T11`, `P-T30`, `P-T35` | `Not Run` |
| `C21-CT05` | `Positive / Negative` | `C21-P02` (`M14-F06` 2-Phase Handover) | `M14-F06` gọi `C21-P02 (LIST_OPEN_ITEMS)` rồi `TRANSFER_OWNERSHIP` (`transfer_reason = M14_OFFBOARDING`) cho `PARTNER_DATA_PROFILE`, `PARTNER_RECONCILIATION_CASE`, `PARTNER_EXCEPTION_CASE`, `PARTNER_REPORT`; kiểm thêm trường hợp `to_principal_id` khác tenant/đã khóa. | Ca hợp lệ trả `200 OK` cập nhật nguyên tử `owner_id`, tăng `row_version`, ghi `M23.Audit_Logs` sạch PII; ca sai scope/principal bị khóa trả `422 INVALID_HANDOVER_RECIPIENT_SCOPE` và không ghi một phần (`MDQ-06`). | `P-T03`, `P-T04`, `P-T42` | `Not Run` |
| `C21-CT06` | `Replay / Race` | `C21-P02` (`INV-28` Tách `200 OK` vs `409`) | (a) Gửi lặp `3` lần cùng `(idempotency_key, request_hash)` hợp lệ; (b) gửi lại cùng `idempotency_key` với `request_hash` khác hoặc gửi `2` lệnh `TRANSFER_OWNERSHIP` đồng thời cùng `expected_row_version`. | (a) Trả `200 OK` (`idempotent_replay = true`) với đúng `1` hiệu ứng; (b) nhánh khác payload trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, nhánh đua thua trả `409 STALE_ROW_VERSION` giữ nguyên dữ liệu đã commit (`INV-09`, `INV-28`). | `P-T13`, `P-T25`, `P-T42` | `Not Run` |
| `C21-CT07` | `Positive / Negative` | `M21.PartnerExceptionOpened`, `M16.TaskCompleted`, `M19.InboundEventPersisted` | (a) Replay `5` lần cùng sự kiện ngoại lệ và chuyển task `M16` sang `Done` khi chưa có bằng chứng đối soát; (b) adapter `API_READ` thử gọi HTTP write tới Pancake. | (a) Chỉ mở `1` case/episode & `1` task `M16` đúng scope (`sanitized_approval_ref` nếu thiếu quyền nguồn), `M16.TaskCompleted` **không** tự đóng case (`INV-05`, `BR-P17`); (b) adapter chặn cứng `422 READ_ONLY_ADAPTER_WRITE_FORBIDDEN` (`INV-21`, `ADR-005`). | `P-T17`, `P-T32`, `P-T33`, `P-T34` | `Not Run` |
| `C21-CT08` | `Positive / Negative` | `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `DR Startup Fence` | (a) Xóa PII liên tiếp `2` chủ thể `S1`, `S2` trên `Partner_Report_Snapshots` / `Partner_Order_Snapshots` / `Partner_Dataset_Versions` có rồi gỡ `active_legal_hold_ids[]`; (b) gọi `C21-P02` khi `MAINTENANCE_COMPLIANCE_LOCK = true`. | (a) Khi còn Hold ghi `pending_erasure_ledger_ids[]`; khi gỡ Hold `privacy_erasure_system_role` chạy `SELECT ... FOR UPDATE` trên `Lane 3`, thay bằng `REDACTED-SUBJECT-#<short_hash>`, nối `redacted_deletion_ledger_ids[]`, giữ nguyên `content_sha256` gốc & tính riêng `redacted_content_sha256` (`INV-27`); (b) trả `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` (`ADR-007`). | `P-T37`, `P-T40`, `P-T41` | `Not Run` |
