# HỢP ĐỒNG GIAO TIẾP CÔNG KHAI `C18` — TỪ ĐIỂN CHỈ SỐ KPI, DỮ KIỆN BÁO CÁO, P&L HỢP NHẤT & XUẤT CHUYỂN ĐỔI AN TOÀN (`M18`)

## 1. Thông tin chung & Bảng 12 Phần Bắt buộc (`Contract Preamble & 12-Part Specification`)

- **Contract ID & Version:** `CONTRACT-M18-METRIC-FACTS-EXPORT-v1.0` (`C18`, `schema_version: "1.0"`)
- **Master Baseline SHA-256:** `519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`
- **Producer Owner:** `M18` — Từ điển Chỉ số KPI, Báo cáo Điều hành, Attribution & Mở rộng Báo cáo Tổng hợp ([M18-BI-REPORTING-EXPANSION.md](../modules/M18-BI-REPORTING-EXPANSION.md))
- **Consumers:** `M01`, `M02`, `M08` (`Success_Plans`), `M14` (`M14-F06/07/08`), `M15` (`C15-P06`, `M15-F02/03/07`), `M16` (`KPI 8.5` — `0` chạm `C16`), `M17` (`M17-F01/04/06`), `M19` (`ClosedLoopConversionExportStatusChanged`), `M20` (`ClosedLoopConversionExportStatusChanged`), **`M21` ([C21](M21-PARTNER-RESULTS-EVENTS.md) — `M21-F04/08/09/10/14`, `SL08`, 2-Way Synced Wave 6 Bước 21)**, **`M22` ([C22](M22-HRM-PAYROLL-EVENTS.md) — `M22-F25`, `SL09–11`, 2-Way Synced Wave 6 Bước 21)**, `M23` (`M23-F06/07/08`), `M24` (`M24-F05/06/07/08`)
- **Source Requirements:** `FR28`, `FR29`, `M18-F01..07` `[MASTER]`, `M18-F08..11` `[PROPOSED]` (`MDQ-03`, `MDQ-24`), `M18-AC01..04`, `UC14..UC16`, `CR09`, `BR04`, `BR06`, `ENTITY-L2778..2780`, `Master 5.18#L2875`, `ENTITY-L2968..2978`, `CONTRACT-L2993..3009`, `NFR01..12`, `O01`, `O06`, `O07`, `GAP-M18-01..03`, `GAP-M14-02`, `GAP-M14-05`, `GAP-17`, `U16..22`, `CX-U08`, `CX-U14`, `CX-U24`, `CMO-U01..06`, `CMO-U14`, `CMO-U16..25`, `CEO-U01`, `CEO-U14`, `CEO-U18`, `CEO-U22`, `CEO-U23`, `CEO-U25`, `INT14`, `INT18..21`, `INT23`, `INT26`, `INT28`, `RV10`, `RV15`, `RV17`, `RV19`, `RV20`
- **Status:** `Reviewed (Conditional)` *(Chủ dự án ký duyệt nâng đồng loạt `4/4` cụm Wave 5 tại Phiên 2 ngày `2026-12-05` theo `DEC-20261205-WAVE5-GRILL-ME` [`GM5-01..09 = Option A`] & `OWNER-SIGNOFF-WAVE5-REVIEWED-20261205` sau Fresh-Context Re-Audit độc lập `Model: "inherit"` đạt **`0 CRITICAL | 0 HIGH`**; đồng bộ additive `2` chiều qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT` & `CR-20261205-WAVE5-REAUDIT-HOTFIX` với `[PENDING-BACKSYNC] = 0`; `0` chạm `00-master/` & `0` chạm `SL01/M16/C16` tới Bước `20b`; tham số chính sách mở giữ `Fail-Closed` chờ `Luồng C v5`; mọi sửa đổi sau mốc này bắt buộc đi qua OpenSpec `CR-*`; `application_tests: Not Run`)*
- **Approved_Scope:** `Schema & Architecture Reviewed (Conditional — Policy Parameters Fail-Closed in M23.Policy_Versions = DRAFT pending Luong C v5)`
- **Approved_By:** `Chủ dự án (Project Owner)`
- **Decision_Ref:** `DEC-20261205-WAVE5-GRILL-ME (GM5-01, GM5-05, GM5-06, GM5-08); OWNER-SIGNOFF-WAVE5-REVIEWED-20261205; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; DEC-20261204-M18-GRILL-ME (BLK-M18-01..05 = Option A); CR-BI-REPORT-20261115 (MDQ-03, MDQ-24); CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261118-WAVE1-2-GRILL-ME (GM-01..10); DEC-20261122-WAVE3-GRILL-ME (GM3-01..10); DEC-20261123-WAVE4-GRILL-ME (GM4-01..08); DEC-20261206-STEP21-CLARIFY-GATE; CR-20261206-STEP21-M21-M22-ALIGNMENT; ADR-002..010; INV-01..28`
- **Approved_At:** `2026-12-05`
- **Breaking-Change Policy:** Không xóa hoặc đổi tên trường bắt buộc, không thu hẹp enum, không đổi ngữ nghĩa đơn vị tiền tệ (`4` scope kinh tế) hoặc cơ sở thời gian nếu không tăng `major version (v2.0)` và đi qua `OpenSpec CR`; chỉ cho phép mở rộng trường tùy chọn nullable (`?`) hoặc bổ sung giá trị enum mới có cơ chế xử lý tương thích ngược cho consumer.

| Thành phần (`12/12` Phần Chuẩn) | Đặc tả Ràng buộc Thực thi trên `C18` |
|---|---|
| `Meaning` | Cung cấp bề mặt giao tiếp công khai duy nhất của `M18` cho: (1) tra cứu và quản lý vòng đời `KPI_Definitions` & `KPI_Targets` (`C18-P01..P02`); (2) nạp/hiệu chỉnh dữ kiện chuẩn hóa `Metric_Facts` (`C18-P03`); (3) truy vấn thuần Read-Only (`INTERACTIVE_READ`) cho Dashboard `8` vai trò, P&L `4` lớp (loại trừ `M17 LABOR_TIME` ở Lớp 3 theo `GM3-05`), Health `4` chiều (`GAP-M18-01`) và thực thi Ad-hoc AST cấm raw SQL (`C18-P04`); (4) phát hành/restate `Report_Snapshots` kèm `restatement_reason` & nối vòng học hỏi `C15-P06` (`C18-P05`); (5) đánh giá Attribution `FIRST/LAST_TOUCH` (`SL07A`) & xếp hàng closed-loop conversion (`SL07B`) qua `C20-P01 (MARKETING_PROMO) + C20-P02 + C19` (`C18-P06`); (6) lập lịch xuất báo cáo an toàn qua chuỗi `INV-24` (`SL07A`) và lệnh lưu/lưu trữ `Adhoc_Report_Queries` (`SAVE_OR_ARCHIVE_ADHOC_QUERY`, `SL07B`) ở chế độ `GUARDED_EXECUTION` (`C18-P07`); (7) quản lý `Data_Quality_Issues`, tạo Task `C16` và bàn giao Offboarding `M14-F06` (`C18-P08`). |
| `Actor/scope` | Yêu cầu bắt buộc ngữ cảnh `6-GUC` (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) dưới `PostgreSQL FORCE RLS` (`ADR-002`) và quyết định `C14.EvaluateAccessDecision`. `PORTAL_CLIENT` bị khóa cứng ở `O06 = AGGREGATE_ONLY` (chỉ đọc `Report_Snapshots = PUBLISHED` đúng bridge grant, cắt `100%` `BOPLA`, nhận `404` trên `M18-F08/09/11` và tài nguyên chéo khách `U17`). |
| `Preconditions` | `MAINTENANCE_COMPLIANCE_LOCK = false` (`DR Startup Fence INT26` — khi khóa trả `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`) cho mọi lệnh ghi/tổng hợp/xuất; phân pha `SL07A / SL07B` (`GM5-08`): `M18-F05/F10` (`SL07A`) yêu cầu cờ `ENABLE_M18_ATTRIBUTION_ENGINE_P1` / `ENABLE_M18_SCHEDULED_REPORTS_P1 = ON`, còn `M18-F07/F09` (`SL07B`) yêu cầu cờ `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1` / `ENABLE_M18_ADHOC_QUERY_BUILDER_P1 = ON` (giữ `OFF` ở `SL03–SL07A` `RV20`); `M18-F05/07` yêu cầu `O07 = ACTIVE` (cấm tự áp `90 ngày`); `M18-F07` yêu cầu khớp cứng `workspace_id` của `dataset_binding` (`INT18`) + đạt cổng kép `C20-P01 EvaluateOutboundCompliance (message_category = 'MARKETING_PROMO')` + `C20-P02`. |
| `Input` | JSON kiểu mạnh theo `8` schema đầu vào tại `## 2` (`QueryMetricDictionaryAndTargetsInput` .. `ManageDataQualityIssueAndTransferBiOwnershipInput`); mọi cổng đột biến (`C18-P02`, `C18-P03`, `C18-P05`, `C18-P06`, `C18-P07`, `C18-P08`) bắt buộc mang `idempotency_key` & `request_hash` (`char(64)`); tiền tệ dùng chuỗi thập phân chính xác `decimal_string` kèm `currency_code` ISO-4217 (`DB04`); thời gian chuẩn `ISO-8601 UTC`; trình `M18-F09` chỉ chấp nhận `query_ast_json` (từ chối `100%` biểu thức SQL thô). |
| `Output` | JSON kết quả theo `8` schema đầu ra tại `## 2`; mọi tỷ lệ trả kèm `numerator_value`, `denominator_value`, `observed_sample_count`, `sample_sufficiency_status` (`SUFFICIENT \| LOW_SAMPLE_WARNING \| UNAVAILABLE_ZERO_DENOMINATOR`) và `2` trục `freshness_status` × `coverage_status` (`NULL != 0`); lệnh xuất chỉ trả tham chiếu job / đường dẫn `SEC03 Download Gateway` (cấm trả presigned S3 URL tắt `INV-24`). |
| `Errors` | Chuẩn hóa envelope lỗi: `401 AUTH_SESSION_REVOKED_OR_EPOCH_JUMP`, `403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE`, `404 RESOURCE_NOT_FOUND_OR_DENIED` (Non-Disclosure cross-workspace & `PORTAL_CLIENT`), `409 STALE_ROW_VERSION`, `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `409 SNAPSHOT_IMMUTABLE_CREATE_RESTATEMENT`, `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`, `409 AUTH_PERMISSION_VERSION_STALE`, `422 INCOMPLETE_METRIC_CONTRACT_KEEP_DRAFT`, `422 INVALID_ECONOMIC_SCOPE_OR_BASIS`, `422 RAW_SQL_EXPRESSION_FORBIDDEN`, `422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE`, `422 CROSS_SCALE_VOC_AVERAGING_FORBIDDEN`, `422 ATTRIBUTION_POLICY_DRAFT_FAIL_CLOSED`, `422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH`, `422 PRIVACY_TRANSFER_DENIED`, `422 SCHEDULE_QUOTA_EXCEEDED`, `422 FAKE_ZERO_RESOLUTION_FORBIDDEN`, `422 CAPABILITY_DISABLED`, `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`. |
| `Concurrency` | Các bảng `Nhóm A` & `Nhóm B-Governance-Sensitive` dùng khóa lạc quan `expected_row_version` (`CAS`); phép tính `Attribution_Credits` lấy `pg_advisory_xact_lock` trên `(tenant_id, outcome_event_id, model_code)` bảo đảm `SUM(credit_fraction) = 1.0000`; scrub PII trên `Report_Snapshots` lấy khóa dòng `SELECT ... FOR UPDATE` ngắn trên `Lane 3` dưới `privacy_erasure_system_role` (`INV-27`); tác động HTTP ngoài của `Platform_Export_Intents` ủy quyền cho `C19` kế thừa `lease_token` CAS `3` pha & Reaper `8` nhánh (`INV-26`) và hỗ trợ hủy pre-socket `C19-P07`. |
| `Idempotency` | Mọi lệnh ghi (`C18-P02`, `C18-P03`, `C18-P05`, `C18-P06`, `C18-P07`, `C18-P08`) bắt buộc `idempotency_key` (`UUID/string`) và `request_hash` (`char(64)`): trùng key + cùng `request_hash` trả `200 OK (idempotent_replay = true)`, trùng key + khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT` (`INV-28`). Consumer `109` sự kiện khử trùng theo `(tenant_id, source_event_id)` và khóa nghiệp vụ gốc (`M18-AC01`, `NFR08`); `Platform_Export_Intents` sinh `dedup_event_id` tất định chống đếm đôi với Pixel (`E05`). |
| `Transaction` | Đột biến nội bộ của `M18` và ghi sự kiện `M18.*` vào `M23-F12.Internal_Outbox_Events` (`Lane 2`) thực thi nguyên tử trong `1` giao dịch PostgreSQL (`INV-06`, không gọi HTTP ngoài khi giữ DB lock); tải tổng hợp nặng, xuất file `M24-F08` và scrub `INV-27` cô lập trên `M24-F07 Lane 3` (`ADR-005`). |
| `Compatibility` | Tất cả `6` sự kiện phát hành mang `schema_version: "1.0"`; consumer bỏ qua các trường mở rộng không nhận diện (`Ignore-Unknown-Fields`); phân pha `SL03–SL06` (`6–7` bảng) $\rightarrow$ `SL07A` (`+2 = 9` bảng) $\rightarrow$ `SL07B` (`+2 = 11` bảng) $\rightarrow$ `P2 OFF` (`0` bảng mới) bảo đảm tắt cờ `SL07A/SL07B` hoặc `P2` giữ nguyên tính tương thích schema của `6–7` bảng lõi `SL03–SL06` (`RV20`). Tương thích alias Wave 1: tham chiếu `M18.Metric_Definitions` trong tài liệu Wave 1 (`M16` trước Bước `20b`) ánh xạ `1:1` về bảng SSoT chuẩn `M18.KPI_Definitions` (`ENTITY-L2778`). |
| `Audit/privacy` | `4` bảng `Nhóm C` thực thi `Redact-Before-Insert` (cấm lưu PII thô/URL chứa PII); `Report_Snapshots` thực thi scrub đa chủ thể `INV-27` trên đúng `3` thành phần có thực (`gap_explanation_notes`, `restatement_reason`, và nhãn thuyết minh trong `summary_payload_json`; dùng `redacted_deletion_ledger_ids uuid[]`, giữ nguyên `100%` `content_sha256` gốc & con số tổng hợp, tính riêng `redacted_content_sha256`, che `REDACTED-SUBJECT-#<short_hash>`); nhóm HR `< 5` người che `MASKED_SMALL_COHORT_HR_PRIVACY` (`BR-H21`, `H-T44`); cache khóa theo `permission_version` (`INV-25`); log ứng dụng sạch PII (`NFR11`); mọi lượt duyệt/xuất/tải ghi `M23.Audit_Logs`. |
| `Tests` | `19` ca kiểm thử hợp đồng `C18-CT01..CT17, C18-CT18A, C18-CT18B` tại `## 4` nối khép kín với `M18-T01..M18-T22`; toàn bộ giữ trạng thái trung thực `Not Run` trong giai đoạn `Documentation-Only` (`INV-16`, `INV-28`). |

---

## 2. Danh mục `8` Cổng Giao tiếp Công khai (`C18-P01..P08`)

### 2.1. `C18-P01` — `QueryMetricDictionaryAndTargets` (`GET /bi/v1/metrics`)

Cổng tra cứu từ điển chỉ số chuẩn `M18.KPI_Definitions` *(alias tương thích Wave 1: `M18.Metric_Definitions`)* và mục tiêu `M18.KPI_Targets` cho `M14-F08`, `M16`, `M15`, `M17`, `M21` (`SL08`) và `M24`.

**Input Schema (`QueryMetricDictionaryAndTargetsInput`):**
```json
{
  "QueryMetricDictionaryAndTargetsInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid?",
    "namespace_filter": "core | pack.agency_marketing | pack.b2b_consulting | ALL?",
    "metric_codes": ["string"],
    "formula_version": "integer?",
    "status_filter": "ACTIVE | DRAFT | REVIEWED | RETIRED | SUPERSEDED",
    "include_targets_for_period_date": "date (YYYY-MM-DD)?",
    "target_scope_type": "WORKSPACE | BRANCH | DEPARTMENT | CAMPAIGN | PROJECT?",
    "target_scope_ref_id": "uuid?",
    "expected_permission_version": "bigint"
  }
}
```

**Output Schema (`QueryMetricDictionaryAndTargetsOutput`):**
```json
{
  "QueryMetricDictionaryAndTargetsOutput": {
    "metrics": [
      {
        "metric_id": "uuid",
        "metric_code": "string",
        "namespace": "string",
        "formula_version": "integer",
        "aggregation_kind": "ADDITIVE_SUM | RATIO_OF_SUMS | NON_ADDITIVE_SNAPSHOT | COUNT_DISTINCT",
        "economic_scope": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH | CLIENT_BUSINESS_OUTCOME | NON_MONETARY_OPERATIONAL",
        "basis_kind": "BOOKED | RECOGNIZED | COLLECTED | COST_ACTUAL | COST_COMMITTED | OPERATIONAL",
        "grain": "string",
        "direction": "HIGHER_IS_BETTER | LOWER_IS_BETTER | TARGET_RANGE",
        "min_sample_size": "integer",
        "freshness_sla_seconds": "integer",
        "status": "ACTIVE | DRAFT | REVIEWED | RETIRED | SUPERSEDED",
        "active_target": {
          "target_id": "uuid?",
          "target_value": "decimal_string?",
          "target_range_min": "decimal_string?",
          "target_range_max": "decimal_string?",
          "status": "ACTIVE | DRAFT?"
        }
      }
    ],
    "as_of_utc": "datetime_iso8601"
  }
}
```

**Example Payload (`QueryMetricDictionaryAndTargets`):**
```json
{
  "metric_codes": ["core.marketing.agency_paid_cac", "core.marketing.cpl"],
  "status_filter": "ACTIVE",
  "include_targets_for_period_date": "2026-12-01",
  "expected_permission_version": 42,
  "metrics": [
    {
      "metric_id": "18010000-0000-4000-8000-000000000001",
      "metric_code": "core.marketing.cpl",
      "namespace": "core",
      "formula_version": 1,
      "aggregation_kind": "RATIO_OF_SUMS",
      "economic_scope": "AGENCY_ACQUISITION_COST",
      "basis_kind": "COST_ACTUAL",
      "grain": "CAMPAIGN_PERIOD",
      "direction": "LOWER_IS_BETTER",
      "min_sample_size": 30,
      "freshness_sla_seconds": 3600,
      "status": "ACTIVE",
      "active_target": {
        "target_id": "18020000-0000-4000-8000-000000000001",
        "target_value": "100000.0000",
        "status": "ACTIVE"
      }
    }
  ]
}
```

---

### 2.2. `C18-P02` — `ManageKpiDefinitionAndTargetLifecycle` (`POST /bi/v1/metrics/lifecycle`)

Cổng tạo nháp, trình duyệt `M23-F04`, kích hoạt phiên bản mới (`formula_version + 1`) hoặc ngừng hiệu lực `KPI_Definitions` & `KPI_Targets` (`M18-F01/02`).

**Input Schema (`ManageKpiDefinitionAndTargetLifecycleInput`):**
```json
{
  "ManageKpiDefinitionAndTargetLifecycleInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid?",
    "idempotency_key": "string",
    "request_hash": "string (char(64))",
    "operation": "SAVE_DEFINITION_DRAFT | SUBMIT_DEFINITION_REVIEW | ACTIVATE_DEFINITION | RETIRE_DEFINITION | UPSERT_TARGET_DRAFT | ACTIVATE_TARGET",
    "expected_row_version": "bigint?",
    "expected_permission_version": "bigint",
    "definition_payload": {
      "metric_code": "string (required when definition_payload != null; entire definition_payload nullable when operation IN (UPSERT_TARGET_DRAFT, ACTIVATE_TARGET))",
      "namespace": "string",
      "decision_purpose": "string",
      "aggregation_kind": "ADDITIVE_SUM | RATIO_OF_SUMS | NON_ADDITIVE_SNAPSHOT | COUNT_DISTINCT",
      "formula_ast_json": {
        "ast_version": "1.0",
        "numerator_expr_code": "string",
        "denominator_expr_code": "string?"
      },
      "grain": "string",
      "economic_scope": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH | CLIENT_BUSINESS_OUTCOME | NON_MONETARY_OPERATIONAL",
      "basis_kind": "BOOKED | RECOGNIZED | COLLECTED | COST_ACTUAL | COST_COMMITTED | OPERATIONAL",
      "direction": "HIGHER_IS_BETTER | LOWER_IS_BETTER | TARGET_RANGE",
      "min_sample_size": "integer",
      "time_basis": "EVENT_TIME | PROCESSING_TIME",
      "timezone_policy": "string",
      "freshness_sla_seconds": "integer"
    },
    "target_payload": {
      "target_id": "uuid? (nullable when creating new KPI_Targets DRAFT; required when updating/activating existing target; entire target_payload required when operation IN (UPSERT_TARGET_DRAFT, ACTIVATE_TARGET) and null otherwise)",
      "metric_id": "uuid",
      "formula_version": "integer",
      "period_type": "string",
      "period_start_date": "date (YYYY-MM-DD)",
      "period_end_date": "date (YYYY-MM-DD)",
      "target_scope_type": "string",
      "target_scope_ref_id": "uuid?",
      "target_value": "decimal_string?",
      "target_range_min": "decimal_string?",
      "target_range_max": "decimal_string?",
      "currency_code": "char3?",
      "is_pilot_baseline_proposal": "boolean?"
    },
    "m23_approval_decision_id": "uuid?",
    "correlation_id": "uuid"
  }
}
```

**Output Schema (`ManageKpiDefinitionAndTargetLifecycleOutput`):**
```json
{
  "ManageKpiDefinitionAndTargetLifecycleOutput": {
    "metric_id": "uuid",
    "target_id": "uuid? (populated when operation IN (UPSERT_TARGET_DRAFT, ACTIVATE_TARGET))",
    "metric_code": "string",
    "formula_version": "integer",
    "status": "DRAFT | REVIEWED | ACTIVE | RETIRED | SUPERSEDED",
    "superseded_previous_version": "integer?",
    "row_version": "bigint",
    "idempotent_replay": "boolean"
  }
}
```

**Example Payload (`ManageKpiDefinitionAndTargetLifecycle`):**
```json
{
  "request": {
    "tenant_id": "10000000-0000-4000-8000-000000000001",
    "workspace_id": null,
    "idempotency_key": "m18-kpi-activate-cpl-v2-20261205",
    "request_hash": "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    "operation": "ACTIVATE_DEFINITION",
    "expected_row_version": 2,
    "expected_permission_version": 42,
    "definition_payload": {
      "metric_code": "core.marketing.cpl",
      "namespace": "core",
      "decision_purpose": "Theo dõi chi phí tạo 1 lead hợp lệ của Agency",
      "aggregation_kind": "RATIO_OF_SUMS",
      "formula_ast_json": {
        "ast_version": "1.0",
        "numerator_expr_code": "SUM_AGENCY_ACQUISITION_SPEND",
        "denominator_expr_code": "COUNT_QUALIFIED_NEW_LEADS"
      },
      "grain": "CAMPAIGN_PERIOD",
      "economic_scope": "AGENCY_ACQUISITION_COST",
      "basis_kind": "COST_ACTUAL",
      "direction": "LOWER_IS_BETTER",
      "min_sample_size": 30,
      "time_basis": "EVENT_TIME",
      "timezone_policy": "Asia/Ho_Chi_Minh",
      "freshness_sla_seconds": 3600
    },
    "target_payload": null,
    "m23_approval_decision_id": "23040000-0000-4000-8000-000000000021",
    "correlation_id": "30000000-0000-4000-8000-000000000102"
  },
  "response": {
    "metric_id": "18010000-0000-4000-8000-000000000002",
    "target_id": null,
    "metric_code": "core.marketing.cpl",
    "formula_version": 2,
    "status": "ACTIVE",
    "superseded_previous_version": 1,
    "row_version": 3,
    "idempotent_replay": false
  }
}
```

---

### 2.3. `C18-P03` — `IngestOrRestateCanonicalMetricFact` (`POST /bi/v1/facts:ingest`)

Cổng nạp lô dữ kiện chuẩn hóa, hiệu chỉnh delta dữ liệu đến trễ hoặc backfill `CUTOVER_INFLIGHT` (`M18-F03`, `M18-AC01`).

**Input Schema (`IngestOrRestateCanonicalMetricFactInput`):**
```json
{
  "IngestOrRestateCanonicalMetricFactInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "request_hash": "string (char(64))",
    "source_intake_mode": "LIVE_EVENT | CUTOVER_INFLIGHT | HISTORICAL_BACKFILL_SILENT",
    "facts": [
      {
        "metric_code": "string",
        "formula_version": "integer",
        "canonical_source_module": "M01 | M02 | M03 | M04 | M05 | M06 | M07 | M08 | M09 | M10 | M11 | M12 | M13 | M14 | M15 | M16 | M17 | M19 | M20 | M21 | M22 | M23 | M24",
        "source_event_id": "uuid",
        "source_business_key": "string",
        "fact_revision_no": "integer",
        "period_date": "date (YYYY-MM-DD)",
        "economic_scope": "AGENCY_ACQUISITION_COST | AGENCY_SERVICE_ECONOMICS | CLIENT_MEDIA_PASS_THROUGH | CLIENT_BUSINESS_OUTCOME | NON_MONETARY_OPERATIONAL",
        "basis_kind": "BOOKED | RECOGNIZED | COLLECTED | COST_ACTUAL | COST_COMMITTED | OPERATIONAL",
        "numerator_value": "decimal_string?",
        "denominator_value": "decimal_string?",
        "metric_value": "decimal_string?",
        "currency_code": "char3?",
        "target_closed_period_id": "uuid?",
        "freshness_status": "FRESH | STALE | NOT_STARTED",
        "coverage_status": "COMPLETE | PARTIAL | UNKNOWN",
        "provider_delay_ms": "bigint?",
        "agent_net_response_ms": "bigint?",
        "occurred_at": "datetime_iso8601"
      }
    ],
    "correlation_id": "uuid"
  }
}
```

**Output Schema (`IngestOrRestateCanonicalMetricFactOutput`):**
```json
{
  "IngestOrRestateCanonicalMetricFactOutput": {
    "ingested_count": "integer",
    "deduped_noop_count": "integer",
    "opened_data_quality_issue_ids": ["uuid"],
    "silent_backfill_export_suppressed": "boolean",
    "idempotent_replay": "boolean"
  }
}
```

**Example Payload (`IngestOrRestateCanonicalMetricFact`):**
```json
{
  "request": {
    "tenant_id": "10000000-0000-4000-8000-000000000001",
    "workspace_id": "20000000-0000-4000-8000-000000000001",
    "idempotency_key": "m18-ingest-m09-alloc-20261205-001",
    "request_hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
    "source_intake_mode": "LIVE_EVENT",
    "facts": [
      {
        "metric_code": "core.finance.service_cash_collected",
        "formula_version": 1,
        "canonical_source_module": "M09",
        "source_event_id": "09030000-0000-4000-8000-000000000501",
        "source_business_key": "m09-alloc-501",
        "fact_revision_no": 1,
        "period_date": "2026-12-05",
        "economic_scope": "AGENCY_SERVICE_ECONOMICS",
        "basis_kind": "COLLECTED",
        "numerator_value": "120000000.0000",
        "denominator_value": null,
        "metric_value": "120000000.0000",
        "currency_code": "VND",
        "target_closed_period_id": null,
        "freshness_status": "FRESH",
        "coverage_status": "COMPLETE",
        "provider_delay_ms": null,
        "agent_net_response_ms": null,
        "occurred_at": "2026-12-05T02:15:00Z"
      }
    ],
    "correlation_id": "30000000-0000-4000-8000-000000000103"
  },
  "response": {
    "ingested_count": 1,
    "deduped_noop_count": 0,
    "opened_data_quality_issue_ids": [],
    "silent_backfill_export_suppressed": false,
    "idempotent_replay": false
  }
}
```

---

### 2.4. `C18-P04` — `QueryAuthorizedExecutiveAndPnlReport` (`POST /bi/v1/reports:query`)

Cổng truy vấn thuần Read-Only (`INTERACTIVE_READ`, không có lệnh ghi) cho Dashboard `8` vai trò (`M18-F04`), khoan chi tiết `Report_Snapshots` (`M18-F06`), P&L `4` lớp loại trừ `M17 LABOR_TIME` ở Lớp 3 (`M18-F08`) và thực thi AST an toàn (`M18-F09` `ADHOC_AST_EXECUTION` ở `SL07B`; thao tác lưu/lưu trữ truy vấn Ad-hoc thực thi qua cổng Command `C18-P07`).

**Input Schema (`QueryAuthorizedExecutiveAndPnlReportInput`):**
```json
{
  "QueryAuthorizedExecutiveAndPnlReportInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "query_mode": "EXECUTIVE_DASHBOARD | PNL_4_LAYER | ACCOUNT_HEALTH_4D | PUBLISHED_SNAPSHOT_VIEW | ADHOC_AST_EXECUTION",
    "pnl_layer": "LAYER_1_REVENUE_AR | LAYER_2_PROJECT_CONTRIBUTION | LAYER_3_COMPANY_CONSOLIDATED_PNL | LAYER_4_CASHFLOW?",
    "snapshot_id": "uuid?",
    "finance_period_id": "uuid?",
    "period_start_date": "date (YYYY-MM-DD)",
    "period_end_date": "date (YYYY-MM-DD)",
    "timezone": "string",
    "currency_code": "char3",
    "exclude_cutover_inflight": "boolean",
    "query_ast_json": {
      "selected_metric_codes": ["string"],
      "group_by_dimensions": ["string"],
      "row_limit": "integer"
    },
    "expected_permission_version": "bigint"
  }
}
```

**Output Schema (`QueryAuthorizedExecutiveAndPnlReportOutput`):**
```json
{
  "QueryAuthorizedExecutiveAndPnlReportOutput": {
    "query_mode": "string",
    "applied_visibility_mode": "AGENCY_SCOPED_BOPLA | CLIENT_AGGREGATE_ONLY_O06",
    "layer3_m17_labor_time_excluded": "boolean",
    "cards_and_rows": [
      {
        "metric_code": "string",
        "formula_version": "integer",
        "economic_scope": "string",
        "basis_kind": "string",
        "numerator_value": "decimal_string?",
        "denominator_value": "decimal_string?",
        "calculated_value": "decimal_string?",
        "observed_sample_count": "integer",
        "sample_sufficiency_status": "SUFFICIENT | LOW_SAMPLE_WARNING | INSUFFICIENT_DATA | UNAVAILABLE_ZERO_DENOMINATOR",
        "target_evaluation_verdict": "FAVORABLE_MET | UNFAVORABLE_OVER_TARGET | UNFAVORABLE_UNDER_TARGET | IN_OPTIMAL_RANGE | TARGET_DRAFT_UNRATED | NOT_APPLICABLE",
        "freshness_status": "FRESH | STALE | NOT_STARTED",
        "coverage_status": "COMPLETE | PARTIAL | UNKNOWN | NOT_APPLICABLE_PARTNER_NONE",
        "hr_privacy_mask_status": "UNMASKED_AUTHORIZED | MASKED_SMALL_COHORT_HR_PRIVACY | MASKED_BOPLA"
      }
    ],
    "composite_health_score": "decimal_string?",
    "health_gate_note": "string?",
    "last_refreshed_at": "datetime_iso8601"
  }
}
```

**Example Payload (`QueryAuthorizedExecutiveAndPnlReport`):**
```json
{
  "query_mode": "PNL_4_LAYER",
  "pnl_layer": "LAYER_3_COMPANY_CONSOLIDATED_PNL",
  "applied_visibility_mode": "AGENCY_SCOPED_BOPLA",
  "layer3_m17_labor_time_excluded": true,
  "cards_and_rows": [
    {
      "metric_code": "core.finance.company_operating_contribution",
      "formula_version": 1,
      "economic_scope": "AGENCY_SERVICE_ECONOMICS",
      "basis_kind": "RECOGNIZED",
      "numerator_value": "440000000.0000",
      "denominator_value": "1000000000.0000",
      "calculated_value": "0.4400",
      "observed_sample_count": 48,
      "sample_sufficiency_status": "SUFFICIENT",
      "target_evaluation_verdict": "FAVORABLE_MET",
      "freshness_status": "FRESH",
      "coverage_status": "COMPLETE",
      "hr_privacy_mask_status": "UNMASKED_AUTHORIZED"
    }
  ],
  "composite_health_score": null,
  "health_gate_note": "GAP-M18-01 policy in DRAFT — displaying 4 raw health dimensions only",
  "last_refreshed_at": "2026-12-04T05:00:00Z"
}
```

---

### 2.5. `C18-P05` — `ManageReportSnapshotAndRestatement` (`POST /bi/v1/snapshots/lifecycle`)

Cổng đối soát, phát hành đóng băng `Report_Snapshots`, tạo phiên bản hiệu chỉnh `supersedes_snapshot_id` (bắt buộc kèm `restatement_reason`, `M18-AC01`, `UC16`, `GM5-05`) và nối bài học sang `C15-P06`.

**Input Schema (`ManageReportSnapshotAndRestatementInput`):**
```json
{
  "ManageReportSnapshotAndRestatementInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "request_hash": "string (char(64))",
    "operation": "CREATE_SNAPSHOT_DRAFT | RECONCILE_SNAPSHOT | PUBLISH_SNAPSHOT | CREATE_RESTATEMENT_DRAFT | RECORD_CAMPAIGN_LEARNING_VIA_C15",
    "snapshot_id": "uuid?",
    "supersedes_snapshot_id": "uuid?",
    "restatement_reason": "string? (bắt buộc non-null khi supersedes_snapshot_id IS NOT NULL)",
    "report_type": "CAMPAIGN_PERFORMANCE_UC16 | EXECUTIVE_SUMMARY | COMPANY_CONSOLIDATED_PNL | CLIENT_PUBLISHED_SUMMARY",
    "finance_period_id": "uuid?",
    "account_id": "uuid?",
    "campaign_id": "uuid?",
    "gap_explanation_notes": "string?",
    "audience_visibility_mode": "AGENCY_INTERNAL | CLIENT_PUBLISHED_AGGREGATE_O06",
    "c15_learning_draft": {
      "industry_tag_code": "string",
      "channel_tag_code": "META_ADS | GOOGLE_ADS | TIKTOK_ADS | ZALO_ADS | EMAIL_OWNED | KOL_PR | SEO_ORGANIC | OFFLINE_ACTIVATION | MULTI_CHANNEL_GENERAL",
      "title_sanitized": "string",
      "lesson_body_markdown": "string",
      "target_visibility_tier": "PRIVATE_CLIENT_WORKSPACE | PENDING_DLP_AND_QA_REVIEW"
    },
    "expected_row_version": "bigint?",
    "expected_permission_version": "bigint",
    "correlation_id": "uuid"
  }
}
```

**Output Schema (`ManageReportSnapshotAndRestatementOutput`):**
```json
{
  "ManageReportSnapshotAndRestatementOutput": {
    "snapshot_id": "uuid",
    "revision_no": "integer",
    "status": "DRAFT | RECONCILED | PUBLISHED | SUPERSEDED",
    "superseded_snapshot_id": "uuid?",
    "snapshot_totals_hash_sha256": "string?",
    "content_sha256": "string",
    "delegated_c15_learning_item_id": "uuid?",
    "row_version": "bigint",
    "idempotent_replay": "boolean"
  }
}
```

**Example Payload (`ManageReportSnapshotAndRestatement`):**
```json
{
  "request": {
    "tenant_id": "10000000-0000-4000-8000-000000000001",
    "workspace_id": "20000000-0000-4000-8000-000000000001",
    "idempotency_key": "m18-snap-restate-uc16-v2-20261205",
    "request_hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
    "operation": "CREATE_RESTATEMENT_DRAFT",
    "snapshot_id": null,
    "supersedes_snapshot_id": "18070000-0000-4000-8000-000000000009",
    "restatement_reason": "Bổ sung spend Meta ngày 30/11 đồng bộ trễ sau kỳ đối soát ban đầu",
    "report_type": "CAMPAIGN_PERFORMANCE_UC16",
    "finance_period_id": "09090000-0000-4000-8000-000000000011",
    "account_id": "01020000-0000-4000-8000-000000000007",
    "campaign_id": "15010000-0000-4000-8000-000000000015",
    "gap_explanation_notes": "Chênh lệch 1.2% do đồng bộ bù spend ngày 30/11 từ M15 API",
    "audience_visibility_mode": "CLIENT_PUBLISHED_AGGREGATE_O06",
    "expected_row_version": null,
    "expected_permission_version": 42,
    "correlation_id": "30000000-0000-4000-8000-000000000105"
  },
  "response": {
    "snapshot_id": "18070000-0000-4000-8000-000000000010",
    "revision_no": 2,
    "status": "DRAFT",
    "superseded_snapshot_id": "18070000-0000-4000-8000-000000000009",
    "snapshot_totals_hash_sha256": null,
    "content_sha256": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
    "delegated_c15_learning_item_id": null,
    "row_version": 1,
    "idempotent_replay": false
  }
}
```

---

### 2.6. `C18-P06` — `EvaluateAttributionAndEnqueueOutcomeExport` (`POST /bi/v1/attribution-and-exports`)

Cổng truy vấn độ phủ nguồn `P0`, tính `FIRST_TOUCH / LAST_TOUCH` có kiểm vai trò `C01-P03` (`M18-F05` ở `SL07A`, cờ `ENABLE_M18_ATTRIBUTION_ENGINE_P1`) và xếp hàng `Platform_Export_Intents` (`M18-F07` ở `SL07B`, cờ `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1`, chờ PoC `GAP-M18-03`) qua `C20-P01 EvaluateOutboundCompliance (message_category = 'MARKETING_PROMO' khóa cứng)` + `C20-P02 (feature_code = 'M18_CLOSED_LOOP_ADS_EXPORT')` $\rightarrow$ `C19.EnqueueOutboundIntent` (`source_domain_ref = 'm18_closed_loop_conversion'`, `allow_auto_retry = false`, hỗ trợ hủy pre-socket `C19-P07 (caller_module = 'M18', platform_export_intent_id)` sang `CANCELLED_BY_PRIVACY_OR_INCIDENT`, `INT18`, `INV-26`; giữ `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2 = OFF` & `ENABLE_M18_CH_EXPORT_SHADOW_P2 = OFF`).

**Input Schema (`EvaluateAttributionAndEnqueueOutcomeExportInput`):**
```json
{
  "EvaluateAttributionAndEnqueueOutcomeExportInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "request_hash": "string (char(64))",
    "operation": "QUERY_P0_SOURCE_COVERAGE | COMPUTE_P1_ATTRIBUTION | ENQUEUE_OUTCOME_EXPORT | RECONCILE_PROVIDER_RECEIPT",
    "outcome_event_id": "uuid?",
    "model_codes": ["FIRST_TOUCH", "LAST_TOUCH"],
    "o07_policy_version_id": "uuid?",
    "export_request": {
      "provider_code": "META_CAPI | GOOGLE_ADS",
      "m19_connection_id": "uuid",
      "dataset_binding_id": "uuid",
      "adjustment_kind": "INITIAL_CONVERSION | RESTATEMENT | RETRACTION",
      "adjustment_seq": "integer",
      "adjustment_date_time": "datetime_iso8601"
    },
    "expected_permission_version": "bigint",
    "correlation_id": "uuid"
  }
}
```

**Output Schema (`EvaluateAttributionAndEnqueueOutcomeExportOutput`):**
```json
{
  "EvaluateAttributionAndEnqueueOutcomeExportOutput": {
    "operation": "string",
    "attribution_credits": [
      {
        "model_code": "FIRST_TOUCH | LAST_TOUCH",
        "channel_bucket": "string",
        "credit_fraction": "decimal_string",
        "attributed_amount": "decimal_string?",
        "c01_role_verified": "boolean"
      }
    ],
    "platform_export_intent_id": "uuid?",
    "dedup_event_id": "string?",
    "export_status": "QUEUED | DISPATCHED_TO_C19 | PROVIDER_ACCEPTED | REJECTED | UNKNOWN_OUTCOME | MANUAL_RECONCILE_REQUIRED | CANCELLED_BY_PRIVACY_OR_INCIDENT | RECONCILED?",
    "provider_match_status": "UNVERIFIED_RECEIPT | MATCHED_ATTRIBUTED | NOT_MATCHED?",
    "c19_outbound_intent_id": "uuid?",
    "idempotent_replay": "boolean"
  }
}
```

**Example Payload (`EvaluateAttributionAndEnqueueOutcomeExport`):**
```json
{
  "request": {
    "tenant_id": "10000000-0000-4000-8000-000000000001",
    "workspace_id": "20000000-0000-4000-8000-000000000001",
    "idempotency_key": "m18-exp-meta-capi-outcome-001",
    "request_hash": "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    "operation": "ENQUEUE_OUTCOME_EXPORT",
    "outcome_event_id": "18050000-0000-4000-8000-000000000088",
    "model_codes": ["FIRST_TOUCH", "LAST_TOUCH"],
    "o07_policy_version_id": "23090000-0000-4000-8000-000000000007",
    "export_request": {
      "provider_code": "META_CAPI",
      "m19_connection_id": "19010000-0000-4000-8000-000000000003",
      "dataset_binding_id": "19020000-0000-4000-8000-000000000004",
      "adjustment_kind": "INITIAL_CONVERSION",
      "adjustment_seq": 0,
      "adjustment_date_time": "2026-12-05T03:00:00Z"
    },
    "expected_permission_version": 42,
    "correlation_id": "30000000-0000-4000-8000-000000000106"
  },
  "response": {
    "operation": "ENQUEUE_OUTCOME_EXPORT",
    "attribution_credits": [
      {
        "model_code": "FIRST_TOUCH",
        "channel_bucket": "PAID_TRACKED",
        "credit_fraction": "1.0000",
        "attributed_amount": "120000000.0000",
        "c01_role_verified": true
      }
    ],
    "platform_export_intent_id": "18090000-0000-4000-8000-000000000011",
    "dedup_event_id": "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683",
    "export_status": "DISPATCHED_TO_C19",
    "provider_match_status": "UNVERIFIED_RECEIPT",
    "c19_outbound_intent_id": "19050000-0000-4000-8000-000000000099",
    "idempotent_replay": false
  }
}
```

---

### 2.7. `C18-P07` — `ManageReportScheduleAndSafeExport` `(+ Save/Archive Adhoc Query)` (`POST /bi/v1/schedules-and-exports`)

Cổng Command (`GUARDED_EXECUTION`) hợp nhất cho: (a) quản lý `Report_Schedules` (`SL07A`, cờ `ENABLE_M18_SCHEDULED_REPORTS_P1`, hỗ trợ tùy chọn `adhoc_query_id?` khi `SL07B` mở) và kích hoạt xuất báo cáo qua chuỗi bắt buộc `M23-F07 (C23-P02/P03) -> M24-F08 (C24-P04 EnqueueQueueLaneTask trên Lane 3: OWASP CSV/Unicode Neutralization + Watermark) -> C23-P05 RegisterAssetAndDownloadGateway (asset_domain = 'EXPORT_BUNDLE', owner_resource_type = 'EXPORT_REQUEST' | 'REPORT_SNAPSHOT', export_request_id NN, SEC03)` (`M18-F10`, `INV-24`; thông báo ngoài qua `C19` gắn `source_domain_ref = 'm18_scheduled_report_notice'`, hỗ trợ hủy pre-socket `C19-P07`); và (b) lưu, cập nhật hoặc lưu trữ `Adhoc_Report_Queries` (`operation = 'SAVE_OR_ARCHIVE_ADHOC_QUERY'`, `SL07B`, cờ `ENABLE_M18_ADHOC_QUERY_BUILDER_P1`, tách hẳn khỏi cổng đọc `C18-P04` theo `GM5-05`).

**Input Schema (`ManageReportScheduleAndSafeExportInput`):**
```json
{
  "ManageReportScheduleAndSafeExportInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "request_hash": "string (char(64))",
    "operation": "CREATE_OR_UPDATE_SCHEDULE | PAUSE_OR_RETIRE_SCHEDULE | TRIGGER_ON_DEMAND_SAFE_EXPORT | SAVE_OR_ARCHIVE_ADHOC_QUERY",
    "schedule_id": "uuid?",
    "schedule_name": "string?",
    "source_report_code": "string?",
    "snapshot_id": "uuid?",
    "adhoc_query_id": "uuid?",
    "adhoc_query_payload": {
      "query_name": "string",
      "description": "string?",
      "query_ast_json": {
        "selected_metric_codes": ["string"],
        "group_by_dimensions": ["string"],
        "row_limit": "integer"
      },
      "visibility_scope": "PRIVATE_OWNER | SHARED_WORKSPACE_ROLE",
      "archive_flag": "boolean?"
    },
    "cron_expression": "string?",
    "m23_calendar_id": "uuid?",
    "export_format": "PDF | XLSX | CSV?",
    "export_sensitivity_level": "AGGREGATE_CLEAN | CONTAINS_SENSITIVE_OR_PII?",
    "export_purpose_reason": "string?",
    "recipient_principal_ids": ["uuid"],
    "expected_row_version": "bigint?",
    "expected_permission_version": "bigint",
    "correlation_id": "uuid"
  }
}
```

**Output Schema (`ManageReportScheduleAndSafeExportOutput`):**
```json
{
  "ManageReportScheduleAndSafeExportOutput": {
    "schedule_id": "uuid?",
    "schedule_status": "ACTIVE | PAUSED | PAUSED_OWNER_OFFBOARDED | RETIRED?",
    "adhoc_query_id": "uuid?",
    "adhoc_query_status": "ACTIVE | ARCHIVED?",
    "m23_export_request_id": "uuid?",
    "m23_approval_status": "PENDING_CHECKER_APPROVAL | APPROVED_QUEUED_TO_M24?",
    "m24_async_export_job_id": "uuid?",
    "revoked_recipients_scrubbed_count": "integer",
    "sec03_gateway_route_template": "string?",
    "row_version": "bigint",
    "idempotent_replay": "boolean"
  }
}
```

**Example Payload (`ManageReportScheduleAndSafeExport`):**
```json
{
  "request": {
    "tenant_id": "10000000-0000-4000-8000-000000000001",
    "workspace_id": "20000000-0000-4000-8000-000000000001",
    "idempotency_key": "m18-save-adhoc-ast-001",
    "request_hash": "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
    "operation": "SAVE_OR_ARCHIVE_ADHOC_QUERY",
    "schedule_id": null,
    "schedule_name": null,
    "source_report_code": null,
    "snapshot_id": null,
    "adhoc_query_id": "18100000-0000-4000-8000-000000000005",
    "adhoc_query_payload": {
      "query_name": "Weekly CPL vs Agency CAC by Campaign",
      "description": "Truy vấn AST sạch theo 2 metric ACTIVE thuộc Scope 1",
      "query_ast_json": {
        "selected_metric_codes": ["core.marketing.cpl", "core.marketing.agency_paid_cac"],
        "group_by_dimensions": ["campaign_id", "period_week"],
        "row_limit": 500
      },
      "visibility_scope": "SHARED_WORKSPACE_ROLE",
      "archive_flag": false
    },
    "cron_expression": null,
    "m23_calendar_id": null,
    "export_format": null,
    "export_sensitivity_level": null,
    "export_purpose_reason": null,
    "recipient_principal_ids": [],
    "expected_row_version": 1,
    "expected_permission_version": 42,
    "correlation_id": "30000000-0000-4000-8000-000000000107"
  },
  "response": {
    "schedule_id": null,
    "adhoc_query_id": "18100000-0000-4000-8000-000000000005",
    "schedule_status": null,
    "adhoc_query_status": "ACTIVE",
    "m23_export_request_id": null,
    "m23_approval_status": null,
    "m24_async_export_job_id": null,
    "revoked_recipients_scrubbed_count": 0,
    "sec03_gateway_route_template": null,
    "row_version": 2,
    "idempotent_replay": false
  }
}
```

---

### 2.8. `C18-P08` — `ManageDataQualityIssueAndTransferBiOwnership` (`POST /bi/v1/data-quality-and-handover`)

Cổng quản lý vòng đời `Data_Quality_Issues` (`M18-F11`, cấm điền giả `0`), tạo Task khắc phục idempotent qua `C16.CreateTaskByBusinessKey` (`work_type = 'INTERNAL'`, `source_module = 'M18'`, `source_business_key = 'm18-dq-' || data_quality_issue_id`, truyền `typed_links = []` cho lỗi tổng hợp/connector hoặc trỏ tới bản ghi đích thực sự tồn tại trong enum `C16#L105`; khi `sla_due_at IS NULL` và không truyền `due_at` tường minh thì tạo với `initial_lifecycle = 'DRAFT'` tránh `422` tại `C16#L87` — `0` chạm `C16`) và bàn giao Offboarding `2` pha `M14-F06`.

**Input Schema (`ManageDataQualityIssueAndTransferBiOwnershipInput`):**
```json
{
  "ManageDataQualityIssueAndTransferBiOwnershipInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "request_hash": "string (char(64))",
    "operation": "ASSIGN_DQ_ISSUE | MARK_DQ_FIXED_AND_RECHECK | APPROVE_DQ_EXCEPTION | SPAWN_C16_REMEDIATION_TASK | LIST_OWNED_BI_RESOURCES | TRANSFER_BI_OWNERSHIP",
    "data_quality_issue_id": "uuid?",
    "owner_principal_id": "uuid?",
    "due_at": "datetime_iso8601?",
    "resolution_summary": "string?",
    "attempted_zero_fill_override": "boolean?",
    "m23_exception_approval_id": "uuid?",
    "handover_payload": {
      "from_principal_id": "uuid",
      "to_recipient_id": "uuid?",
      "m14_handover_case_id": "uuid",
      "case_type": "OFFBOARD | BRANCH_TRANSFER | ROLE_CHANGE?",
      "handover_phase": "PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER?"
    },
    "expected_row_version": "bigint?",
    "expected_permission_version": "bigint",
    "correlation_id": "uuid"
  }
}
```

**Output Schema (`ManageDataQualityIssueAndTransferBiOwnershipOutput`):**
```json
{
  "ManageDataQualityIssueAndTransferBiOwnershipOutput": {
    "data_quality_issue_id": "uuid?",
    "issue_status": "OPEN | ASSIGNED | FIXED | VERIFIED | ACCEPTED_EXCEPTION?",
    "spawned_c16_task_id": "uuid?",
    "owned_bi_items": [
      {
        "resource_id": "uuid",
        "source_subtype": "DATA_QUALITY_ISSUE_OWNER | REPORT_SNAPSHOT_DRAFT_OWNER | ADHOC_QUERY_OWNER | REPORT_SCHEDULE_OWNER | KPI_GOVERNANCE_OWNER",
        "rollup_bucket_category": "TASK | RECURRING_TEMPLATE | PENDING_APPROVAL",
        "recommended_custodian_id": "uuid?"
      }
    ],
    "transferred_counts": {
      "kpi_definitions_draft_count": "integer",
      "report_snapshots_draft_count": "integer",
      "adhoc_queries_count": "integer",
      "report_schedules_count": "integer",
      "open_dq_issues_count": "integer"
    },
    "row_version": "bigint?",
    "idempotent_replay": "boolean"
  }
}
```

**Example Payload (`ManageDataQualityIssueAndTransferBiOwnership`):**
```json
{
  "request": {
    "tenant_id": "10000000-0000-4000-8000-000000000001",
    "workspace_id": "20000000-0000-4000-8000-000000000001",
    "idempotency_key": "m18-dq-spawn-c16-issue-012",
    "request_hash": "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
    "operation": "SPAWN_C16_REMEDIATION_TASK",
    "data_quality_issue_id": "18060000-0000-4000-8000-000000000012",
    "owner_principal_id": "14010000-0000-4000-8000-000000000008",
    "due_at": null,
    "resolution_summary": null,
    "attempted_zero_fill_override": false,
    "m23_exception_approval_id": null,
    "expected_row_version": 1,
    "expected_permission_version": 42,
    "correlation_id": "30000000-0000-4000-8000-000000000108"
  },
  "response": {
    "data_quality_issue_id": "18060000-0000-4000-8000-000000000012",
    "issue_status": "ASSIGNED",
    "spawned_c16_task_id": "16010000-0000-4000-8000-000000000055",
    "owned_bi_items": [],
    "transferred_counts": {
      "kpi_definitions_draft_count": 0,
      "report_snapshots_draft_count": 0,
      "adhoc_queries_count": 0,
      "report_schedules_count": 0,
      "open_dq_issues_count": 0
    },
    "row_version": 2,
    "idempotent_replay": false
  }
}
```

---

## 3. Hợp đồng Sự kiện Miền (`Domain Events Contract` — `M23-F12 Lane 2`)

### 3.1. Chuẩn Event Envelope (`8` Trường Metadata + `payload` Chuẩn)

Toàn bộ sự kiện `M18.*` được ghi nguyên tử vào `M23-F12.Internal_Outbox_Events` (`Lane 2`) trong cùng giao dịch PostgreSQL với bảng miền và tuyệt đối không chứa PII thô, lương cá nhân hay presigned URL.

**Schema (`M18DomainEventEnvelope`):**
```json
{
  "M18DomainEventEnvelope": {
    "event_id": "uuid",
    "event_type": "M18.KpiDefinitionOrTargetActivated | M18.ReportSnapshotPublishedOrRestated | M18.AccountCompositeHealthAggregated | M18.DataQualityIssueLifecycleChanged | M18.ClosedLoopConversionExportStatusChanged | M18.ScheduledReportDeliveryExecuted",
    "schema_version": "1.0",
    "tenant_id": "uuid",
    "workspace_id": "uuid?",
    "occurred_at": "datetime_iso8601",
    "correlation_id": "uuid",
    "producer_module": "M18",
    "payload": {
      "resource_id": "uuid",
      "status": "string"
    }
  }
}
```

**Example Event Envelope (`M18.ReportSnapshotPublishedOrRestated`):**
```json
{
  "event_id": "18990000-1111-4222-8333-444455556666",
  "event_type": "M18.ReportSnapshotPublishedOrRestated",
  "schema_version": "1.0",
  "tenant_id": "10000000-0000-4000-8000-000000000001",
  "workspace_id": "20000000-0000-4000-8000-000000000001",
  "occurred_at": "2026-12-04T05:10:00Z",
  "correlation_id": "30000000-0000-4000-8000-000000000099",
  "producer_module": "M18",
  "payload": {
    "snapshot_id": "18070000-0000-4000-8000-000000000010",
    "report_type": "CAMPAIGN_PERFORMANCE_UC16",
    "revision_no": 2,
    "status": "PUBLISHED",
    "supersedes_snapshot_id": "18070000-0000-4000-8000-000000000009",
    "snapshot_totals_hash_sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
  }
}
```

### 3.2. Danh mục `6` Sự kiện Phát hành (`Published Events` — `M18.*`)

| Event Name | Khi phát sinh (`Trigger`) | Payload Trọng yếu *(Sạch PII / BOPLA)* | Consumers Bắt buộc |
|---|---|---|---|
| `M18.KpiDefinitionOrTargetActivated` | Khi `KPI_Definitions` hoặc `KPI_Targets` chuyển sang `ACTIVE`, `SUPERSEDED` hoặc `RETIRED` (`C18-P02`) | `metric_id`, `metric_code`, `namespace`, `formula_version`, `economic_scope`, `basis_kind`, `direction`, `min_sample_size`, `target_id?`, `status` | `M14` (`C14` — `M14-F08` Scorecard metadata khi mở `P2`), `M15` (`C15` — đối chiếu chỉ tiêu IMC Plan `M15-F02`), `M17` (`C17` — đồng bộ ngưỡng KPI ngân sách/dự án), **`M21` ([C21](M21-PARTNER-RESULTS-EVENTS.md) — `SL08 Partner_Metric_Observations`, 2-Way Synced Wave 6 Bước 21)**, `M23` (`C23` — `M23-F06` Audit), `M24` (`C24` — invalidate/refresh `M24-F06`) |
| `M18.ReportSnapshotPublishedOrRestated` | Khi `Report_Snapshots` chuyển sang `PUBLISHED` (lần đầu hoặc bản hiệu chỉnh `supersedes_snapshot_id` chuyển bản cũ sang `SUPERSEDED`) (`C18-P05`) | `snapshot_id`, `report_code`, `report_type`, `account_id?`, `campaign_id?`, `finance_period_id?`, `revision_no`, `status`, `supersedes_snapshot_id?`, `audience_visibility_mode`, `snapshot_totals_hash_sha256` | `M08` (`C08` — cập nhật tham chiếu báo cáo định kỳ trên `Success_Plans`), `M15` (`C15` — kích hoạt/liên kết vòng học hỏi chiến dịch `UC16`), `M23` (`C23` — `M23-F06`), `M24` (`C24` — thông báo `M24-F05` & cập nhật `M24-F06`) |
| `M18.AccountCompositeHealthAggregated` | Khi `M18-F04` tính lại vector sức khỏe tổng hợp `4` chiều của Account/Contract trên `Lane 3` (trả `composite_health_score = NULL` khi `GAP-M18-01` đang `DRAFT`) | `account_id`, `contract_id?`, `financial_dim_status`, `delivery_dim_status`, `relationship_voc_dim_status`, `partner_outcome_dim_status` (`gồm NOT_APPLICABLE_PARTNER_NONE`), `composite_health_score?`, `coverage_status`, `freshness_status`, `upsell_analytics_advisory` | `M08` (`C08` — đồng bộ chỉ báo sức khỏe tổng hợp lên `Success_Plans.health_status`), `M14` (`C14` — `M14-F08`), `M17` (`C17` — đối chiếu 2 chiều với SSoT vận hành `M17-F06`), `M24` (`C24` — `M24-F05/F06`) |
| `M18.DataQualityIssueLifecycleChanged` | Khi `Data_Quality_Issues` được mở mới, phân công, gắn `spawned_c16_task_id` (gọi đồng bộ Command `C16-P01 CreateTaskByBusinessKey`), xác minh `VERIFIED` hoặc duyệt `ACCEPTED_EXCEPTION` (`C18-P08`) | `data_quality_issue_id`, `issue_dedup_key`, `issue_category`, `severity`, `source_module`, `status`, `owner_principal_id?`, `spawned_c16_task_id?` | `M01` (`C01` — gắn huy hiệu cảnh báo chất lượng dữ liệu read-only), `M02` (`C02` — gắn huy hiệu cảnh báo thiếu trường phễu read-only), `M23` (`C23` — `M23-F06/F08`), `M24` (`C24` — cập nhật projection `M18_DATA_QUALITY_COCKPIT` & thông báo Steward `M24-F05`) |
| `M18.ClosedLoopConversionExportStatusChanged` | Khi `Platform_Export_Intents` chuyển trạng thái (`DISPATCHED_TO_C19`, `PROVIDER_ACCEPTED`, `REJECTED`, `UNKNOWN_OUTCOME`, `MANUAL_RECONCILE_REQUIRED`, `CANCELLED_BY_PRIVACY_OR_INCIDENT`, `RECONCILED`) (`C18-P06`) | `platform_export_intent_id`, `outcome_event_id`, `provider_code`, `dataset_binding_id`, `adjustment_kind`, `dedup_event_id`, `status`, `provider_match_status` | `M15` (`C15` — hiển thị độ phủ closed-loop trên chiến dịch), `M19`, `M20`, `M23` (`C23` — `M23-F08` giám sát bất thường outbound/dataset mismatch), `M24` (`C24` — `M24-F05/F06`) |
| `M18.ScheduledReportDeliveryExecuted` | Khi một kỳ chạy `Report_Schedules` hoàn tất kiểm quyền người nhận, qua `M23-F07 -> M24-F08` và sẵn sàng tải qua `SEC03` (hoặc bị tạm dừng do owner offboard) (`C18-P07`) | `schedule_id`, `scheduled_slot_utc`, `m23_export_request_id?`, `m24_async_export_job_id?`, `asset_version_id?`, `revoked_recipients_scrubbed_count`, `delivery_status` | `M23` (`M23-F06/F07`), `M24` (`C24` — gửi thông báo chứa link `SEC03` qua `M24-F05` & cập nhật `M24-F06`) |

### 3.3. Danh mục `109` Sự kiện Tiêu thụ (`Subscribed Events` — Đối xứng `100%` `Rule 4d` trên `23` Public Contracts)

Bảng dưới đây liệt kê chính xác `109` sự kiện chuẩn hóa từ `23` Public Contracts của Wave 1–6 (`26 + 14 + 21 + 23 + 18 + 7 = 109`; đồng bộ qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT`, `CR-20261205-WAVE5-CLOSING-ALIGNMENT` & `CR-20261206-STEP21-M21-M22-ALIGNMENT`, bổ sung `5` sự kiện `C21` và `2` sự kiện tổng hợp `C22`; riêng `C16` giữ nguyên `0` chạm vì đã đăng ký sẵn `M18`):

| Nhóm Nguồn & Sự kiện (`Producer.Event` — Đủ `109` Events) | Khóa Khử trùng | Hành vi Xử lý Idempotent tại `M18` |
|---|---|---|
| **Wave 1/1.5 — `C14` (`4` events):** `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned`, `M14.WorkspaceActivated` | `event_id` | Xóa tức thì cache BI & bộ lọc dropdown của principal bị thu hồi (`INV-25`, `E09`); loại tự động nhân sự bị khóa nghỉ việc khỏi `Report_Schedules` & đặt `PAUSED_OWNER_OFFBOARDED` chờ chuyển quyền qua `C18-P08`; khởi tạo cờ `ENABLE_M18_*_P1 = OFF` và `O06 = AGGREGATE_ONLY` cho workspace mới (`UC14`). |
| **Wave 1/1.5 — `C16` (`10` events — `0` chạm `C16`):** `M16.TaskCreated`, `M16.TaskDeadlineOrAssignmentChanged`, `M16.TaskLifecycleOrStageChanged`, `M16.TaskCompleted`, `M16.ProjectInitialized`, `M16.DeliverablePublishedForReview`, `M16.DeliverableReworkRequested`, `M16.DeliverableRevisionBatchOpened`, `M16.DeliverableAccepted`, `M16.ClientWaitIntervalRecorded` | `event_id` | Tính `11` chỉ số KPI quản lý công việc & `Capacity 8.5` (`Unassigned age`, `Acceptance latency`, `Due-cohort completion`, `Submitted on time`, `First-pass acceptance`, `Review latency`, `Blocked time`, `Reopen rate`, `WIP`, `Estimate coverage`, `Milestone reliability`); báo song song `original_due_at` vs `effective_due_at` (`L3455`), tách `client_wait` (`CMO-U14`) và không cộng trùng effort cha–con (`L3437`). |
| **Wave 1/1.5 — `C19` (`3` events):** `M19.OutboundDispatchResulted`, `M19.ConnectionHealthChanged`, `M19.SyncCoverageGapReported` | `event_id` | Cập nhật trạng thái `Platform_Export_Intents` (`PROVIDER_ACCEPTED != MATCHED_ATTRIBUTED`, đóng băng `UNKNOWN_OUTCOME` cấm retry mù `INV-26`); khi connector mất kết nối hoặc báo `SyncCoverageGapReported`, bật `freshness_status = STALE`, `coverage_status = PARTIAL` (`U20`, `OC21`, cấm điền `0`) và mở `Data_Quality_Issues`. |
| **Wave 1/1.5 — `C20` (`4` events):** `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `M20.DataIncidentEscalated`, `M20.EndpointSuppressed` | `deletion_ledger_id` / `event_id` | Thực thi scrub PII đa chủ thể trên đúng `3` thành phần có thực của `Report_Snapshots` (`gap_explanation_notes`, `restatement_reason`, và nhãn thuyết minh trong `summary_payload_json`) qua `Lane 3 SELECT ... FOR UPDATE` dưới `privacy_erasure_system_role` (`INV-27`, giữ nguyên `100%` `content_sha256` gốc & con số tổng hợp, vướng `active_legal_hold_ids[]` thì xếp `pending_erasure_ledger_ids[]`, quét bù ngay khi gỡ Hold); đồng thời khi nhận **`M20.EndpointSuppressed`**, **`M20.SubjectErasureExecuted`** hoặc **`M20.DataIncidentEscalated`**, gọi ngay **`C19-P07` (`CancelStaleDomainOutboundIntents`, `caller_module = 'M18'`, `platform_export_intent_id?` / `report_schedule_id?`)** hủy pre-socket (`http_attempted_at IS NULL`) chuyển `Platform_Export_Intents` sang **`CANCELLED_BY_PRIVACY_OR_INCIDENT`** và tạm dừng/hủy thông báo lịch `Report_Schedules` liên quan. |
| **Wave 1/1.5 — `C23` (`3` events):** `M23.FeatureFlagUpdated`, `M23.ApprovalDecisionRecorded`, `M23.AssetScanStatusUpdated` | `event_id` | Đồng bộ cờ `ENABLE_M18_*_P1` / `P2`; áp quyết định duyệt `M23-F04` cho `KPI_Definitions`, `O07`, `GAP-M18-01`, `Data_Quality_Issues` và `M23-F07 Export_Requests`; chỉ mở link tải qua `SEC03` khi `AssetScanStatusUpdated` xác nhận `scan_status = 'CLEAN'` (`OC14`). |
| **Wave 1/1.5 — `C24` (`2` events):** `M24.AsyncExportJobCompleted`, `M24.QueueBackpressureStateChanged` | `event_id` | Khi `M24.AsyncExportJobCompleted` (đã trung hòa CSV/Unicode formula & đóng watermark), cập nhật `Report_Schedules` và phát `M18.ScheduledReportDeliveryExecuted` chỉ chứa link `SEC03`; điều tiết giãn nhịp job `BI_AGGREGATION` ưu tiên thấp khi `Lane 3` báo nghẽn. |
| **Wave 2 — `C01` (`3` events):** `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged` | `event_id` | Hợp nhất hoặc tách lại định danh tham chiếu cho phễu `lead unique` (`O01`) và `Data_Quality_Issues` mà không ghi đè dòng `Nhóm C` gốc; cập nhật lịch sử vai trò phục vụ kiểm tra `as_of` trong `Attribution_Credits` (`CMO-U04`). |
| **Wave 2 — `C02` (`8` events):** `M02.LeadCreated`, `M02.LeadAssignedOrClaimed`, `M02.LeadStatusOrHandoverChanged`, `M02.LeadConvertedToDeal`, `M02.DealStageOrHoldChanged`, `M02.DealWonHandedOff`, `M02.DealLostOrReopened`, `M02.ActivityRecorded` | `event_id` | Ghi nhận `Touchpoints`, phễu `MQL -> SAL -> SQL`, `SLA phản hồi đầu`, `Win rate = Won / (Won + Lost)`, `Sales cycle`, `Stage-Weighted Forecast` (cấm nhãn `"AI Forecast"`), `CRM Adoption` (`next_action` đúng hạn `L133`), và `Outcome_Events (DEAL_WON != CASH_COLLECTED)`; giữ riêng `NO_CAPACITY != INVALID` (`CMO-U02`) và `RECYCLED != NEW_LEAD` (`CMO-U03`). |
| **Wave 2 — `C03` (`2` events):** `M03.ResponseTargetCompleted`, `M03.ResponseTargetBreached` | `event_id` | Ghi nhận tốc độ phản hồi đa kênh Omnichannel `8.4`, tách minh bạch `provider_delay_ms` khỏi `agent_net_response_ms` và tổng thời gian khách chờ (`CX-U08`, `WF-U05`). |
| **Wave 2 — `C13` (`1` event):** `M13.AppointmentOutcomeRecorded` | `event_id` | Ghi nhận tỷ lệ tham dự/hủy/vắng mặt lịch hẹn (`Show-up / No-show rate`) theo kênh và nhân sự tư vấn vào `Metric_Facts`. |
| **Wave 3 — `C07` (`2` events):** `M07.QuoteAccepted`, `M07.QuoteExpiredOrRejected` | `event_id` | Tính `Proposal win rate`, thời gian duyệt báo giá và phân tích nguyên nhân từ chối theo dòng dịch vụ (`8.2 L3395`). |
| **Wave 3 — `C08` (`4` events):** `M08.ContractActivated`, `M08.OrderScheduleCommitted`, `M08.TerminationSettlementApproved`, `M08.ContractCancelledOrTerminated` | `event_id` | Ghi nhận `Booked Value`, `Retainer MRR` (`NON_ADDITIVE_SNAPSHOT`), `Renewal rate` (loại trừ hợp đồng một lần `L131`, giữ trạng thái đang phục vụ cho hợp đồng trả trước năm `CMO-U05`, `INT19`) và điều chỉnh churn/thanh lý đúng điều khoản version (`CEO-U25`). |
| **Wave 3 — `C09` (`6` events):** `M09.ObligationCreatedOrAdjusted`, `M09.PaymentConfirmed`, `M09.AllocationCommittedOrReversed`, `M09.InvoiceAllocationLinked`, `M09.RefundReservedOrConfirmed`, `M09.FinancePeriodClosed` | `event_id` | Nguồn chân lý duy nhất cho Lớp 1 & Lớp 4 `M18-F08` và `Outcome_Events (CASH_COLLECTED / REFUND_REVERSAL)`: chỉ lấy thực thu phân bổ từ `AllocationCommittedOrReversed` (bỏ qua `DepositOrPaymentAllocated` chống cộng đôi `GM3-03`), tách `MEDIA_PASS_THROUGH`, loại `WRITE_OFF` khỏi thực thu (`CEO-U14`), tính `DSO` & tuổi nợ, khóa `Report_Snapshots` khi đóng kỳ và hạch toán điều chỉnh sau đóng kỳ vào kỳ mở (`CEO-U23`). |
| **Wave 3 — `C10` (`5` events):** `M10.CommissionEntryPostedOrReversed`, `M10.CommissionStatusTransitioned`, `M10.CommissionPayoutReservedOrReleased`, `M10.CommissionPayoutSettled`, `M10.CommissionAdjustmentPosted` | `event_id` | Ghi nhận chi phí hoa hồng kinh doanh vào Lớp 2 & Lớp 3 `M18-F08`; ở Lớp 4 dòng tiền thực chi chỉ cộng tuyến `M10_DIRECT_FINANCE` (loại trừ `M22_PAYROLL_ROUTE` chống cộng trùng bảng lương `M22`). |
| **Wave 3 — `C17` (`4` events):** `M17.ActualCostRecordedOrReversed`, `M17.BudgetPacingOrOverrunAlertRaised`, `M17.MediaFundingStatusChanged`, `M17.CampaignProjectHealthUpdated` | `event_id` | Ghi nhận chi phí trực tiếp dự án, giải tỏa `outstanding_commitment` theo `relief_delta_amount` (`CEO-U22`); **giữ `cost_category = 'LABOR_TIME'` ở Lớp 2 nhưng bắt buộc loại trừ ở Lớp 3 P&L toàn công ty (`GM3-05`)**; đồng bộ cảnh báo vượt ngân sách, quỹ `MEDIA_PREFUND` và đối chiếu sức khỏe vận hành `4` chiều (`INV-17`). |
| **Wave 4 — `C11` (`9` events):** `M11.TicketCreatedOrTriaged`, `M11.TicketSlaClockCompletedOrBreached`, `M11.TicketUpdatePromiseScheduledOrMissed`, `M11.TicketResolutionRouteDispatched`, `M11.TicketRemedyProposalStatusChanged`, `M11.TicketResolvedOrReopened`, `M11.TicketClosed`, `M11.MajorIncidentOrEscalationUpdated`, `M11.TicketEscalatedToRecovery` | `event_id` | Tính SLA hỗ trợ khách hàng (tách `provider_delay_ms` khỏi `agent_net_response_seconds` `CX-U08`), tỷ lệ giữ lời hứa cập nhật, bảo toàn `was_ever_breached = true` khi Reopen (`M11-AC03`), và khử trùng trừ điểm sức khỏe theo `incident_group_key` (`RV19`). |
| **Wave 4 — `C12` (`7` events):** `M12.FeedbackRecorded`, `M12.SurveyInvitationLifecycleUpdated`, `M12.VocMetricSnapshotComputed`, `M12.QualityGateEvidenceEvaluated`, `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryCaseVerifiedOrClosed`, `M12.CapaActionUpdatedOrLessonPublished` | `event_id` | Cô lập thang đo `CSAT_1_5 / NPS_0_10 / CES_1_7`, giữ phễu phản hồi `EXPIRED_SILENT != 0`, tôn trọng cờ `LOW_SAMPLE_WARNING`, tách vai trò `APPROVER_SPONSOR` vs `END_USER` (`CX-U14`, `INT21`), đo SLA phục hồi khách hàng & tỷ lệ vượt cổng QA. |
| **Wave 4 — `C15` (`7` events):** `M15.StrategyBriefApproved`, `M15.ImcPlanApprovedOrSuperseded`, `M15.CampaignLaunchGateEvaluated`, `M15.CampaignLifecycleTransitioned`, `M15.CampaignDailySpendRecorded`, `M15.ExperimentConcludedOrStopped`, `M15.LearningItemSanitizedAndPublished` | `event_id` | Thu nhận chi tiêu chiến dịch theo `economic_scope` (`AGENCY_OWN_ACQUISITION` vs `CLIENT_SERVICE_CAMPAIGN`, chọn `1` nguồn hiệu lực `INV-20`), ánh xạ `SYNC_GAP_DEGRADED -> STALE + PARTIAL` (`U20`), chặn kết luận `WINNER` khi thiếu mẫu (`CMO-U24`) và liên kết bài học `UC16` đã duyệt. |
| **Wave 5 — `C04` (`6` events):** `M04.JourneyVersionLifecycleChanged`, `M04.JourneyInstanceEnrolled`, `M04.JourneyStepExecutedOrHeld`, `M04.FrequencyArbitrationRecorded`, `M04.JourneyInstanceCompletedOrExited`, `M04.AudienceSegmentRefreshed` | `event_id` | Đo lường hiệu quả chuyển đổi hành trình tự động hóa, tỷ lệ bị chặn tần suất/suppression (`FrequencyArbitrationRecorded`) và biến động quy mô tập khách hàng. |
| **Wave 5 — `C05` (`6` events):** `M05.ReferralSubmittedOrEligibilityChanged`, `M05.ReferralAttributionLockedOrAmended`, `M05.ReferralRewardPostedOrReversed`, `M05.ReferralPayoutBatchStatusChanged`, `M05.LoyaltyPointsPostedOrReserved`, `M05.AdvocateAttestationUpdatedOrRevoked` | `event_id` | Cộng chi phí thưởng giới thiệu thực chi cho đối tác/khách ngoài vào rổ `Scope 1 AGENCY_ACQUISITION_COST` (`CAC` Agency), đối soát chi trả ở Lớp 4 dòng tiền và điều chỉnh giảm khi phát sinh clawback hoàn tiền. |
| **Wave 5 — `C06` (`6` events):** `M06.AiInferenceJobStatusChanged`, `M06.AiDraftLifecycleUpdated`, `M06.AiLeadScoreComputedOrOverridden`, `M06.AiModelConfigLifecycleChanged`, `M06.PromptInjectionOrToolDenialDetected`, `M06.QuotaOrCircuitBreakerTripped` | `event_id` | Tổng hợp khối lượng `prompt_tokens`, `completion_tokens`, `audio_seconds`, `estimated_cost_amount` sạch PII từ `AiInferenceJobStatusChanged`, tỷ lệ người dùng chấp nhận/sửa/từ chối nháp AI, tần suất override điểm Lead và thống kê an toàn chặn Prompt Injection. |
| **Wave 6 — `C21` (`5` events):** `M21.PartnerDatasetCommitted`, `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked`, `M21.PartnerReportPublished`, `M21.PartnerExceptionOpened` | `event_id` | Tiếp nhận dữ kiện kết quả đối tác vào `Scope 4 (Client Business Outcome)` theo đúng `1` nguồn hiệu lực cho mỗi phân vùng (`INV-20`, cấm cộng trùng `FILE + API_READ + SUMMARY`, cấm ghép grain `M21` với `M02` `INV-18`); chuyển `coverage_status` sang `NOT_APPLICABLE_PARTNER_NONE` khi `M21 = NONE` (`INV-17`, cấm điền giả `0`); thu hồi quyền hiển thị báo cáo đối tác ngay khi `M21.PartnerSharingRevoked` và theo dõi ngoại lệ `M21.PartnerExceptionOpened` ([C21](M21-PARTNER-RESULTS-EVENTS.md)). |
| **Wave 6 — `C22` (`2` events):** `M22.HrPayrollCostSummaryPublished`, `hr.attendance.locked.v1` | `event_id` | Tiếp nhận nguồn quỹ lương tổng hợp theo pháp nhân/phòng ban/kỳ từ `M22-F25` vào Lớp 3 P&L hợp nhất `M18-F08` (tự động loại trừ `M17 LABOR_TIME` chống cộng trùng quỹ lương `GM3-05`, `MDQ-03`) và tổng hợp ngày công/độ phủ từ `hr.attendance.locked.v1`; cưỡng chế ẩn danh nhóm nhỏ **`k-anonymity >= 5`** (`< 5` người trả `MASKED_SMALL_COHORT_HR_PRIVACY`, `BR-H21`, `H-T44`, `GAP-M18-02`) và cấm tuyệt đối dữ liệu lương từng cá nhân ([C22](M22-HRM-PAYROLL-EVENTS.md)). |

> **Xác nhận Đồng bộ Bước `21` Wave 6 (`M21` & `M22` — `CR-20261206-STEP21-M21-M22-ALIGNMENT`):** Đã chính thức nâng cấp bảng `§3.3` lên `109` sự kiện từ `23` Public Contracts (bắt tay 2 chiều đầy đủ với [C21](M21-PARTNER-RESULTS-EVENTS.md) và [C22](M22-HRM-PAYROLL-EVENTS.md) theo `DEC-20261206-STEP21-CLARIFY-GATE`, `Master v2.0`).

---

## 4. Ma trận Kiểm thử Hợp đồng (`Contract Test Matrix` — `19` Ca `C18-CT01..CT17, C18-CT18A, C18-CT18B`, Trạng thái `Not Run`)

| Mã Test | Cổng / Sự kiện Kiểm chứng | Kịch bản Kiểm thử Hợp đồng (`Precondition -> Action -> Expected`) | Liên kết Module Test | Status / Evidence |
|---|---|---|---|---|
| `C18-CT01` | `C18-P01`, `C18-P02` | Trình kích hoạt `KPI_Definitions` thiếu `denominator_spec` hoặc chứa chuỗi SQL thô $\rightarrow$ bị từ chối `422 INCOMPLETE_METRIC_CONTRACT_KEEP_DRAFT` / `422 RAW_SQL_EXPRESSION_FORBIDDEN`; khi sửa công thức bản `ACTIVE` sinh `formula_version + 1` và phát `M18.KpiDefinitionOrTargetActivated`. | `M18-T10`, `M18-T21` | `Not Run` |
| `C18-CT02` | `C18-P02`, `C18-P04` | Đánh giá `KPI_Targets` với `direction = 'LOWER_IS_BETTER'` (`CPL actual = 150k > target = 100k`), mẫu số `= 0` và cỡ mẫu `n = 10 < 30` $\rightarrow$ trả `UNFAVORABLE_OVER_TARGET`, `UNAVAILABLE_ZERO_DENOMINATOR`, `LOW_SAMPLE_WARNING` (`M18-AC04`, `RV19`). | `M18-T05` | `Not Run` |
| `C18-CT03` | `C18-P03`, `C18 §3.3` | Phát lặp `3` lần cùng sự kiện nguồn vào consumer `M18` và gọi `C18-P03` khi cờ `P1 = OFF` ở `SL03–SL06` $\rightarrow$ `0` nhân bản `Metric_Facts`, cổng `P1` trả `422 CAPABILITY_DISABLED` không lỗi FK (`M18-AC01`, `RV20`). | `M18-T01` | `Not Run` |
| `C18-CT04` | `C18-P04` | Truy vấn `CAC` Agency khi có `20M` chi phí riêng Agency + `300M` `CLIENT_MEDIA_PASS_THROUGH`, và chuyển `30M/50M` commitment sang actual $\rightarrow$ `CAC` không cộng `300M`, tổng dự báo bằng `50M` không thành `80M` (`M18-AC02`, `CEO-U22`). | `M18-T02` | `Not Run` |
| `C18-CT05` | `C18-P04` (`PNL_4_LAYER`) | Truy vấn `M18-F08` Lớp 2 vs Lớp 3 vs Lớp 4 $\rightarrow$ Lớp 2 giữ `M17 LABOR_TIME`, Lớp 3 tự động loại trừ `100%` `M17 LABOR_TIME` chống cộng chồng `M22-F25` (`GM3-05`), Lớp 4 không cộng trùng `M22_PAYROLL_ROUTE` và loại `WRITE_OFF` khỏi thực thu. | `M18-T03` | `Not Run` |
| `C18-CT06` | `C18-P04` (`HR & Partner`) | Khoan chi tiết nhân sự phòng ban `< 5` người, dự án thiếu `cost_rate`, đối tác `M21 = NONE` và đối tác trùng `FILE + API_READ` $\rightarrow$ trả `MASKED_SMALL_COHORT_HR_PRIVACY`, `UNKNOWN_PARTIAL_COVERAGE`, `NOT_APPLICABLE_PARTNER_NONE` và đúng `1` nguồn hiệu lực (`INV-17`, `INV-20`). | `M18-T04` | `Not Run` |
| `C18-CT07` | `C18 §3.3` (`C03`, `C11`, `C12`, `C15`) | Tiêu thụ `M03.ResponseTargetCompleted` & `M11.TicketSlaClockCompletedOrBreached` có `provider_delay_ms`, `C15` `SYNC_GAP_DEGRADED` và `C12` đa vai trò $\rightarrow$ tách độ trễ nhà mạng (`CX-U08`), hiện `STALE + PARTIAL` không điền `0` (`U20`), chặn cộng gộp `NPS + CSAT` (`422`). | `M18-T06` | `Not Run` |
| `C18-CT08` | `C18-P05`, `M18.ReportSnapshotPublishedOrRestated` | Hoàn tiền chạm kỳ kế toán đã `CLOSED` và client dispute trên `Report_Snapshots (PUBLISHED)` $\rightarrow$ giữ bất biến `v1` & `snapshot_totals_hash_sha256`, ghi điều chỉnh vào kỳ mở (`CEO-U23`) hoặc tạo `v2 (supersedes_snapshot_id = v1, restatement_reason NN)` (`M18-AC01`, `UC16`). | `M18-T07` | `Not Run` |
| `C18-CT09` | `C18-P04` (`Fail-Closed Gates`) | Truy vấn khi `GAP-M18-01` và `O01` đang `DRAFT` kèm dữ liệu `CUTOVER_INFLIGHT` và khách trả trước năm $\rightarrow$ trả `composite_health_score = NULL`, không báo `Dormant` sai và tách rời `4` bộ đếm `O01`. | `M18-T08`, `M18-T22` | `Not Run` |
| `C18-CT10` | `C18-P04` (`PORTAL_CLIENT & Cache`) | `PORTAL_CLIENT` gọi `PUBLISHED` đúng grant, thử mở `DRAFT` / khách khác / `M18-F08..11`, và kiểm cô lập cache dropdown `permission_version` $\rightarrow$ cắt `100%` `BOPLA`, trả `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`, `O06`, `E09`). | `M18-T09` | `Not Run` |
| `C18-CT11` | `C18-P04` (`ADHOC_AST_EXECUTION`), `C18-P07` (`SAVE_OR_ARCHIVE_ADHOC_QUERY`) | Gọi `C18-P04` / `C18-P07` ở `SL07A` khi `ENABLE_M18_ADHOC_QUERY_BUILDER_P1 = OFF` trả `422 CAPABILITY_DISABLED`; ở `SL07B` gửi truy vấn Ad-hoc chứa raw SQL hoặc ghép lệch grain `M21` với `M02` / `SUM` `NON_ADDITIVE_SNAPSHOT` $\rightarrow$ từ chối `422 RAW_SQL_EXPRESSION_FORBIDDEN` và `422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE`; lưu/archive hợp lệ qua `C18-P07` dưới `GUARDED_EXECUTION` (`INV-18`). | `M18-T10` | `Not Run` |
| `C18-CT12` | `C18-P07`, `M18.ScheduledReportDeliveryExecuted` | Xuất báo cáo chứa chuỗi `=HYPERLINK(...)` & `＝SUM(...)` cùng số âm `-5000000` ở chế độ `TEAM` $\rightarrow$ chặn tự duyệt `403` (`INV-22`), trung hòa formula giữ nguyên số âm `Decimal`, đăng ký `C23-P05 (asset_domain = 'EXPORT_BUNDLE', owner_resource_type = 'EXPORT_REQUEST' \| 'REPORT_SNAPSHOT', export_request_id NN)` và chỉ trả link `SEC03 Download Gateway` (`INV-24`). | `M18-T11` | `Not Run` |
| `C18-CT13` | `C18-P07`, `C18 §3.3` (`M14.*`) | Thu hồi quyền người nhận trước giờ chạy `Report_Schedules` và trước request `GET/Range` trên `SEC03` $\rightarrow$ loại tự động người nhận khỏi kỳ phát và chặn `401/403` tức thì tại Gateway (`INT23`, `CEO-U18`). | `M18-T12` | `Not Run` |
| `C18-CT14` | `C18-P06` (`Attribution` — `SL07A`) | Gọi `COMPUTE_P1_ATTRIBUTION` khi `O07 = DRAFT` (`422 ATTRIBUTION_POLICY_DRAFT_FAIL_CLOSED`), và khi `O07 = ACTIVE` cho Contact đại diện `2` Account $\rightarrow$ kiểm `C01-P03` đủ `7` `required_roles[]`, tách `MISSING_TRACKING_UNKNOWN != DIRECT_OBSERVED`, tổng credit `<= 1.0000`, không cộng Meta + Google (`M18-AC03`). | `M18-T13` | `Not Run` |
| `C18-CT15` | `C18-P06` (`SL07B`), `C19-P07`, `M18.ClosedLoopConversionExportStatusChanged` | Gọi `ENQUEUE_OUTCOME_EXPORT` với dataset lệch workspace (`422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH` `INT18`), kiểm `C20-P01 EvaluateOutboundCompliance (message_category = 'MARKETING_PROMO')` + `C20-P02`, nhận `M20.EndpointSuppressed / SubjectErasureExecuted / DataIncidentEscalated` gọi `C19-P07 (caller_module = 'M18')` hủy pre-socket chuyển `CANCELLED_BY_PRIVACY_OR_INCIDENT`, Deal `Won` chưa thu tiền (`cấm gửi PAID`), timeout sau `http_attempted_at` (`UNKNOWN_OUTCOME` `INV-26`) và hoàn tiền trên provider không hỗ trợ sửa hồi tố (`MANUAL_RECONCILE_REQUIRED`). | `M18-T14`, `M18-T15` | `Not Run` |
| `C18-CT16` | `C18 §3.3` (`M20.SubjectErasureExecuted`) | Xử lý xóa PII liên tiếp `2` chủ thể `P1, P2` trên `Report_Snapshots` có và sau khi gỡ `active_legal_hold_ids[]` $\rightarrow$ `Lane 3 SELECT ... FOR UPDATE` scrub đa chủ thể đúng `3` thành phần (`gap_explanation_notes`, `restatement_reason`, nhãn thuyết minh `summary_payload_json`), giữ nguyên `100%` `content_sha256` gốc & số tổng hợp, tính riêng `redacted_content_sha256` (`INV-27`). | `M18-T16` | `Not Run` |
| `C18-CT17` | `C18-P05` (`C15-P06`), `C18-P08` (`C16-P01`, `INT26`) | Nối bài học `UC16` sang `C15-P06` (`source_module = 'M18'`), tiêu thụ `5` trường token/cost từ `C06`, chặn điền `0` đóng `Data_Quality_Issues` (`422`), tạo Task `C16` idempotent (`initial_lifecycle = 'DRAFT'` khi `sla_due_at IS NULL`, `0` chạm `C16`), bàn giao Offboarding và khóa `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` dưới `MAINTENANCE_COMPLIANCE_LOCK` (`INT26`). | `M18-T17`, `M18-T18` | `Not Run` |
| `C18-CT18A` | `C18-P02`, `C18-P03`, `C18-P05`, `C18-P06`, `C18-P07`, `C18-P08` | Kiểm chứng ca gọi lặp hợp lệ cùng `(idempotency_key, request_hash)` trả **`200 OK`** (`idempotent_replay = true`) và không sinh bản ghi hay sự kiện trùng lặp (`INV-28`). | `M18-T19` | `Not Run` |
| `C18-CT18B` | `C18-P02`, `C18-P03`, `C18-P05`, `C18-P06`, `C18-P07`, `C18-P08` | Kiểm chứng ca gửi cùng `idempotency_key` nhưng lệch `request_hash` / lệch `expected_row_version` / lệch `expected_permission_version` / ghi đè kỳ kế toán đóng trả **`409 Conflict`** và bảo toàn `Draft` (`INV-28`). | `M18-T20` | `Not Run` |
