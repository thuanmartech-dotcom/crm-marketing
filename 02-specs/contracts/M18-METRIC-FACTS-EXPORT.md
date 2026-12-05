# HỢP ĐỒNG GIAO TIẾP CÔNG KHAI `C18` — TỪ ĐIỂN CHỈ SỐ KPI, DỮ KIỆN BÁO CÁO, P&L HỢP NHẤT & XUẤT CHUYỂN ĐỔI AN TOÀN (`M18`)

## 1. Thông tin chung & Bảng 12 Phần Bắt buộc (`Contract Preamble & 12-Part Specification`)

- **Contract ID & Version:** `CONTRACT-M18-METRIC-FACTS-EXPORT-v1.0` (`C18`, `schema_version: "1.0"`)
- **Producer Owner:** `M18` — Từ điển Chỉ số KPI, Báo cáo Điều hành, Attribution & Mở rộng Báo cáo Tổng hợp ([M18-BI-REPORTING-EXPANSION.md](../modules/M18-BI-REPORTING-EXPANSION.md))
- **Consumers:** `M01`, `M02`, `M03`, `M04`, `M05`, `M06`, `M07`, `M08` (`Success_Plans`), `M09`, `M10`, `M11`, `M12`, `M13`, `M14` (`M14-F06/07/08`), `M15` (`C15-P06`, `M15-F02/03/07`), `M16` (`C16-P01`, `KPI 8.5` — `0` chạm `C16`), `M17` (`M17-F01/04/06`), `M19` (`C19-P02`), `M20` (`C20-P01/02/03`), `M21` (`M21-F04/08/09/10/14`), `M22` (`M22-F25`), `M23` (`M23-F04/06/07/08/09/10/12`), `M24` (`M24-F05/06/07/08`)
- **Source Requirements:** `FR28`, `FR29`, `M18-F01..07` `[MASTER]`, `M18-F08..11` `[PROPOSED]` (`MDQ-03`, `MDQ-24`), `M18-AC01..04`, `UC14..UC16`, `CR09`, `BR04`, `BR06`, `ENTITY-L2778..2780`, `Master 5.18#L2875`, `ENTITY-L2968..2978`, `CONTRACT-L2993..3009`, `NFR01..12`, `O01`, `O06`, `O07`, `GAP-M18-01..03`, `GAP-M14-02`, `GAP-M14-05`, `GAP-17`, `U16..22`, `CX-U08`, `CX-U14`, `CX-U24`, `CMO-U01..06`, `CMO-U14`, `CMO-U16..25`, `CEO-U01`, `CEO-U14`, `CEO-U18`, `CEO-U22`, `CEO-U23`, `CEO-U25`, `INT14`, `INT18..21`, `INT23`, `INT26`, `INT28`, `RV10`, `RV15`, `RV17`, `RV19`, `RV20`
- **Status:** `Draft (Surface Frozen)` *(Đã chốt `5/5` `BLK-M18-01..05 = Option A` theo `DEC-20261204-M18-GRILL-ME`; đồng bộ additive `2` chiều trên `20` cặp Contract+Module Wave 1–5 qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT` với `[PENDING-BACKSYNC] = 0`; `0` chạm `00-master/` & `0` chạm `SL01/M16/C16` tới Bước `20b`; `application_tests: Not Run`)*
- **Decision_Ref:** `DEC-20261204-M18-GRILL-ME` (`BLK-M18-01..05 = Option A`); `CR-BI-REPORT-20261115` (`MDQ-03`, `MDQ-24`); `CR-20261204-M18-BI-REPORTING-ALIGNMENT`; `DEC-20261118-WAVE1-2-GRILL-ME` (`GM-01..10`); `DEC-20261122-WAVE3-GRILL-ME` (`GM3-01..10`); `DEC-20261123-WAVE4-GRILL-ME` (`GM4-01..08`); `ADR-002..009`; `INV-01..28`
- **Breaking-Change Policy:** Không xóa hoặc đổi tên trường bắt buộc, không thu hẹp enum, không đổi ngữ nghĩa đơn vị tiền tệ (`4` scope kinh tế) hoặc cơ sở thời gian nếu không tăng `major version (v2.0)` và đi qua `OpenSpec CR`; chỉ cho phép mở rộng trường tùy chọn nullable (`?`) hoặc bổ sung giá trị enum mới có cơ chế xử lý tương thích ngược cho consumer.

| Thành phần (`12/12` Phần Chuẩn) | Đặc tả Ràng buộc Thực thi trên `C18` |
|---|---|
| `Meaning` | Cung cấp bề mặt giao tiếp công khai duy nhất của `M18` cho: (1) tra cứu và quản lý vòng đời `KPI_Definitions` & `KPI_Targets` (`C18-P01..P02`); (2) nạp/hiệu chỉnh dữ kiện chuẩn hóa `Metric_Facts` (`C18-P03`); (3) truy vấn Dashboard `8` vai trò, P&L `4` lớp (loại trừ `M17 LABOR_TIME` ở Lớp 3 theo `GM3-05`), Health `4` chiều (`GAP-M18-01`) và trình Ad-hoc AST cấm raw SQL (`C18-P04`); (4) phát hành/restate `Report_Snapshots` & nối vòng học hỏi `C15-P06` (`C18-P05`); (5) đánh giá Attribution `FIRST/LAST_TOUCH` & xếp hàng closed-loop conversion qua `C20 + C19` (`C18-P06`); (6) lập lịch xuất báo cáo an toàn qua chuỗi `INV-24` (`C18-P07`); (7) quản lý `Data_Quality_Issues`, tạo Task `C16` và bàn giao Offboarding `M14-F06` (`C18-P08`). |
| `Actor/scope` | Yêu cầu bắt buộc ngữ cảnh `6-GUC` (`app.current_tenant_id`, `app.current_workspace_id`, `app.current_workspace_type`, `app.current_principal_id`, `app.current_permission_version`, `app.current_acting_mode`) dưới `PostgreSQL FORCE RLS` (`ADR-002`) và quyết định `C14.EvaluateAccessDecision`. `PORTAL_CLIENT` bị khóa cứng ở `O06 = AGGREGATE_ONLY` (chỉ đọc `Report_Snapshots = PUBLISHED` đúng bridge grant, cắt `100%` `BOPLA`, nhận `404` trên `M18-F08/09/11` và tài nguyên chéo khách `U17`). |
| `Preconditions` | `MAINTENANCE_COMPLIANCE_LOCK = false` (`DR Startup Fence INT26`) cho mọi lệnh ghi/tổng hợp/xuất; các cổng `SL07 P1` (`M18-F05/07/09/10`) yêu cầu cờ `ENABLE_M18_*_P1 = ON` (`RV20`); `M18-F05/07` yêu cầu `O07 = ACTIVE` (cấm tự áp `90 ngày`); `M18-F07` yêu cầu khớp cứng `workspace_id` của `dataset_binding` (`INT18`) + đạt cổng kép `C20-P01/02`. |
| `Input` | JSON kiểu mạnh theo `8` schema đầu vào tại `## 2` (`QueryMetricDictionaryAndTargetsInput` .. `ManageDataQualityIssueAndTransferBiOwnershipInput`); tiền tệ dùng chuỗi thập phân chính xác `decimal_string` kèm `currency_code` ISO-4217 (`DB04`); thời gian chuẩn `ISO-8601 UTC`; trình `M18-F09` chỉ chấp nhận `query_ast_json` (từ chối `100%` biểu thức SQL thô). |
| `Output` | JSON kết quả theo `8` schema đầu ra tại `## 2`; mọi tỷ lệ trả kèm `numerator_value`, `denominator_value`, `observed_sample_count`, `sample_sufficiency_status` (`SUFFICIENT \| LOW_SAMPLE_WARNING \| UNAVAILABLE_ZERO_DENOMINATOR`) và `2` trục `freshness_status` × `coverage_status` (`NULL != 0`); lệnh xuất chỉ trả tham chiếu job / đường dẫn `SEC03 Download Gateway` (cấm trả presigned S3 URL tắt `INV-24`). |
| `Errors` | Chuẩn hóa envelope lỗi: `401 AUTH_SESSION_REVOKED_OR_EPOCH_JUMP`, `403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE`, `404 RESOURCE_NOT_FOUND_OR_DENIED` (Non-Disclosure cross-workspace & `PORTAL_CLIENT`), `409 STALE_ROW_VERSION`, `409 IDEMPOTENCY_PAYLOAD_CONFLICT`, `409 SNAPSHOT_IMMUTABLE_CREATE_RESTATEMENT`, `409 PERIOD_CLOSED_USE_OPEN_PERIOD_ADJUSTMENT`, `409 AUTH_PERMISSION_VERSION_STALE`, `422 INCOMPLETE_METRIC_CONTRACT_KEEP_DRAFT`, `422 RAW_SQL_EXPRESSION_FORBIDDEN`, `422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE`, `422 CROSS_SCALE_VOC_AVERAGING_FORBIDDEN`, `422 ATTRIBUTION_POLICY_DRAFT_FAIL_CLOSED`, `422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH`, `422 PRIVACY_TRANSFER_DENIED`, `422 FAKE_ZERO_RESOLUTION_FORBIDDEN`, `422 CAPABILITY_DISABLED`, `423 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`. |
| `Concurrency` | Các bảng `Nhóm A` & `Nhóm B-Catalog` dùng khóa lạc quan `expected_row_version` (`CAS`); phép tính `Attribution_Credits` lấy `pg_advisory_xact_lock` trên `(tenant_id, outcome_event_id, model_code)` bảo đảm `SUM(credit_fraction) = 1.0000`; scrub PII trên `Report_Snapshots` lấy khóa dòng `SELECT ... FOR UPDATE` ngắn trên `Lane 3` dưới `privacy_erasure_system_role` (`INV-27`); tác động HTTP ngoài của `Platform_Export_Intents` ủy quyền cho `C19` kế thừa `lease_token` CAS `3` pha & Reaper `8` nhánh (`INV-26`). |
| `Idempotency` | Mọi lệnh ghi bắt buộc `idempotency_key` (`UUID/string`): trùng key + cùng `request_hash` trả `200 OK (idempotent_replay = true)`, trùng key + khác `request_hash` trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT` (`INV-28`). Consumer `101` sự kiện khử trùng theo `(tenant_id, source_event_id)` và khóa nghiệp vụ gốc (`M18-AC01`, `NFR08`); `Platform_Export_Intents` sinh `dedup_event_id` tất định chống đếm đôi với Pixel (`E05`). |
| `Transaction` | Đột biến nội bộ của `M18` và ghi sự kiện `M18.*` vào `M23-F12.Internal_Outbox_Events` (`Lane 2`) thực thi nguyên tử trong `1` giao dịch PostgreSQL (`INV-06`, không gọi HTTP ngoài khi giữ DB lock); tải tổng hợp nặng, xuất file `M24-F08` và scrub `INV-27` cô lập trên `M24-F07 Lane 3` (`ADR-005`). |
| `Compatibility` | Tất cả `6` sự kiện phát hành mang `schema_version: "1.0"`; consumer bỏ qua các trường mở rộng không nhận diện (`Ignore-Unknown-Fields`); tắt cờ `SL07 P1` hoặc `P2` giữ nguyên tính tương thích schema của `6–7` bảng lõi `SL03–SL06` (`RV20`). Tương thích alias Wave 1: tham chiếu `M18.Metric_Definitions` trong tài liệu Wave 1 (`M16` trước Bước `20b`) ánh xạ `1:1` về bảng SSoT chuẩn `M18.KPI_Definitions` (`ENTITY-L2778`). |
| `Audit/privacy` | `4` bảng `Nhóm C` thực thi `Redact-Before-Insert` (cấm lưu PII thô/URL chứa PII); `Report_Snapshots` thực thi scrub đa chủ thể `INV-27` (`redacted_deletion_ledger_ids uuid[]`, giữ nguyên `content_sha256` gốc & con số tổng hợp, tính riêng `redacted_content_sha256`, che `REDACTED-SUBJECT-#<short_hash>`); nhóm HR `< 5` người che `MASKED_SMALL_COHORT_HR_PRIVACY` (`BR-H21`, `H-T44`); cache khóa theo `permission_version` (`INV-25`); log ứng dụng sạch PII (`NFR11`); mọi lượt duyệt/xuất/tải ghi `M23.Audit_Logs`. |
| `Tests` | `18` ca kiểm thử hợp đồng `C18-CT01..CT18` tại `## 4` nối khép kín với `M18-T01..M18-T22`; toàn bộ giữ trạng thái trung thực `Not Run` trong giai đoạn `Documentation-Only` (`INV-16`, `INV-28`). |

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
    "operation": "SAVE_DEFINITION_DRAFT | SUBMIT_DEFINITION_REVIEW | ACTIVATE_DEFINITION | RETIRE_DEFINITION | UPSERT_TARGET_DRAFT | ACTIVATE_TARGET",
    "expected_row_version": "bigint?",
    "expected_permission_version": "bigint",
    "definition_payload": {
      "metric_code": "string",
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
    "metric_code": "string",
    "formula_version": "integer",
    "status": "DRAFT | REVIEWED | ACTIVE | RETIRED | SUPERSEDED",
    "superseded_previous_version": "integer?",
    "row_version": "bigint",
    "idempotent_replay": "boolean"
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

---

### 2.4. `C18-P04` — `QueryAuthorizedExecutiveAndPnlReport` (`POST /bi/v1/reports:query`)

Cổng truy vấn hợp nhất cho Dashboard `8` vai trò (`M18-F04`), khoan chi tiết `Report_Snapshots` (`M18-F06`), P&L `4` lớp loại trừ `M17 LABOR_TIME` ở Lớp 3 (`M18-F08`) và thực thi AST an toàn (`M18-F09`).

**Input Schema (`QueryAuthorizedExecutiveAndPnlReportInput`):**
```json
{
  "QueryAuthorizedExecutiveAndPnlReportInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "query_mode": "EXECUTIVE_DASHBOARD | PNL_4_LAYER | ACCOUNT_HEALTH_4D | PUBLISHED_SNAPSHOT_VIEW | ADHOC_AST_EXECUTION | SAVE_ADHOC_QUERY",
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

Cổng đối soát, phát hành đóng băng `Report_Snapshots`, tạo phiên bản hiệu chỉnh `supersedes_snapshot_id` (`M18-AC01`, `UC16`) và nối bài học sang `C15-P06`.

**Input Schema (`ManageReportSnapshotAndRestatementInput`):**
```json
{
  "ManageReportSnapshotAndRestatementInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "operation": "CREATE_SNAPSHOT_DRAFT | RECONCILE_SNAPSHOT | PUBLISH_SNAPSHOT | CREATE_RESTATEMENT_DRAFT | RECORD_CAMPAIGN_LEARNING_VIA_C15",
    "snapshot_id": "uuid?",
    "supersedes_snapshot_id": "uuid?",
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

---

### 2.6. `C18-P06` — `EvaluateAttributionAndEnqueueOutcomeExport` (`POST /bi/v1/attribution-and-exports`)

Cổng truy vấn độ phủ nguồn `P0`, tính `FIRST_TOUCH / LAST_TOUCH` có kiểm vai trò `C01` (`M18-F05`) và xếp hàng `Platform_Export_Intents` qua `C20-P01/02 -> C19.EnqueueOutboundIntent` (`source_domain_ref = 'm18_closed_loop_conversion'`, `allow_auto_retry = false`, `M18-F07`, `INT18`, `INV-26`; khóa cờ `ENABLE_M18_ATTRIBUTION_ENGINE_P1` / `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1`, giữ `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2 = OFF` & `ENABLE_M18_CH_EXPORT_SHADOW_P2 = OFF`).

**Input Schema (`EvaluateAttributionAndEnqueueOutcomeExportInput`):**
```json
{
  "EvaluateAttributionAndEnqueueOutcomeExportInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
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
    "export_status": "QUEUED | DISPATCHED_TO_C19 | PROVIDER_ACCEPTED | REJECTED | UNKNOWN_OUTCOME | MANUAL_RECONCILE_REQUIRED | RECONCILED?",
    "provider_match_status": "UNVERIFIED_RECEIPT | MATCHED_ATTRIBUTED | NOT_MATCHED?",
    "c19_outbound_intent_id": "uuid?",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.7. `C18-P07` — `ManageReportScheduleAndSafeExport` (`POST /bi/v1/schedules-and-exports`)

Cổng quản lý `Report_Schedules` và kích hoạt xuất báo cáo đi qua chuỗi bắt buộc `M23-F07 (C23-P02/P03) -> M24-F08 (C24-P04 EnqueueQueueLaneTask trên Lane 3: OWASP CSV/Unicode Neutralization + Watermark) -> C23-P05 RegisterAssetAndDownloadGateway (SEC03)` (`M18-F10`, `INV-24`; thông báo ngoài qua `C19` gắn `source_domain_ref = 'm18_scheduled_report_notice'`).

**Input Schema (`ManageReportScheduleAndSafeExportInput`):**
```json
{
  "ManageReportScheduleAndSafeExportInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "operation": "CREATE_OR_UPDATE_SCHEDULE | PAUSE_OR_RETIRE_SCHEDULE | TRIGGER_ON_DEMAND_SAFE_EXPORT",
    "schedule_id": "uuid?",
    "schedule_name": "string",
    "source_report_code": "string",
    "snapshot_id": "uuid?",
    "cron_expression": "string?",
    "m23_calendar_id": "uuid",
    "export_format": "PDF | XLSX | CSV",
    "export_sensitivity_level": "AGGREGATE_CLEAN | CONTAINS_SENSITIVE_OR_PII",
    "export_purpose_reason": "string",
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
    "m23_export_request_id": "uuid?",
    "m23_approval_status": "PENDING_CHECKER_APPROVAL | APPROVED_QUEUED_TO_M24?",
    "m24_async_export_job_id": "uuid?",
    "revoked_recipients_scrubbed_count": "integer",
    "sec03_gateway_route_template": "string",
    "row_version": "bigint",
    "idempotent_replay": "boolean"
  }
}
```

---

### 2.8. `C18-P08` — `ManageDataQualityIssueAndTransferBiOwnership` (`POST /bi/v1/data-quality-and-handover`)

Cổng quản lý vòng đời `Data_Quality_Issues` (`M18-F11`, cấm điền giả `0`), tạo Task khắc phục idempotent qua `C16.CreateTaskByBusinessKey` (`work_type = 'INTERNAL'`, `source_module = 'M18'`, `source_business_key = 'm18-dq-' || data_quality_issue_id`, truyền `typed_links = []` cho lỗi tổng hợp/connector hoặc trỏ tới bản ghi đích thực sự tồn tại trong enum `C16#L105` — `0` chạm `C16`) và bàn giao Offboarding `2` pha `M14-F06`.

**Input Schema (`ManageDataQualityIssueAndTransferBiOwnershipInput`):**
```json
{
  "ManageDataQualityIssueAndTransferBiOwnershipInput": {
    "tenant_id": "uuid",
    "workspace_id": "uuid",
    "idempotency_key": "string",
    "operation": "ASSIGN_DQ_ISSUE | MARK_DQ_FIXED_AND_RECHECK | APPROVE_DQ_EXCEPTION | SPAWN_C16_REMEDIATION_TASK | LIST_OWNED_BI_RESOURCES | TRANSFER_BI_OWNERSHIP",
    "data_quality_issue_id": "uuid?",
    "owner_principal_id": "uuid?",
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
| `M18.KpiDefinitionOrTargetActivated` | Khi `KPI_Definitions` hoặc `KPI_Targets` chuyển sang `ACTIVE`, `SUPERSEDED` hoặc `RETIRED` (`C18-P02`) | `metric_id`, `metric_code`, `namespace`, `formula_version`, `economic_scope`, `basis_kind`, `direction`, `min_sample_size`, `target_id?`, `status` | `M14` (`C14` — `M14-F08` Scorecard metadata khi mở `P2`), `M15` (`C15` — đối chiếu chỉ tiêu IMC Plan `M15-F02`), `M17` (`C17` — đồng bộ ngưỡng KPI ngân sách/dự án), `M21` *(`SL08 Partner_Metric_Observations — Wave 6 Pending`)*, `M23` (`C23` — `M23-F06` Audit), `M24` (`C24` — invalidate/refresh `M24-F06`) |
| `M18.ReportSnapshotPublishedOrRestated` | Khi `Report_Snapshots` chuyển sang `PUBLISHED` (lần đầu hoặc bản hiệu chỉnh `supersedes_snapshot_id` chuyển bản cũ sang `SUPERSEDED`) (`C18-P05`) | `snapshot_id`, `report_code`, `report_type`, `account_id?`, `campaign_id?`, `finance_period_id?`, `revision_no`, `status`, `supersedes_snapshot_id?`, `audience_visibility_mode`, `snapshot_totals_hash_sha256` | `M08` (`C08` — cập nhật tham chiếu báo cáo định kỳ trên `Success_Plans`), `M15` (`C15` — kích hoạt/liên kết vòng học hỏi chiến dịch `UC16`), `M23` (`C23` — `M23-F06`), `M24` (`C24` — thông báo `M24-F05` & cập nhật `M24-F06`) |
| `M18.AccountCompositeHealthAggregated` | Khi `M18-F04` tính lại vector sức khỏe tổng hợp `4` chiều của Account/Contract trên `Lane 3` (trả `composite_health_score = NULL` khi `GAP-M18-01` đang `DRAFT`) | `account_id`, `contract_id?`, `financial_dim_status`, `delivery_dim_status`, `relationship_voc_dim_status`, `partner_outcome_dim_status` (`gồm NOT_APPLICABLE_PARTNER_NONE`), `composite_health_score?`, `coverage_status`, `freshness_status`, `upsell_analytics_advisory` | `M08` (`C08` — đồng bộ chỉ báo sức khỏe tổng hợp lên `Success_Plans.health_status`), `M14` (`C14` — `M14-F08`), `M17` (`C17` — đối chiếu 2 chiều với SSoT vận hành `M17-F06`), `M24` (`C24` — `M24-F05/F06`) |
| `M18.DataQualityIssueLifecycleChanged` | Khi `Data_Quality_Issues` được mở mới, phân công, gắn `spawned_c16_task_id` (gọi đồng bộ Command `C16-P01 CreateTaskByBusinessKey`), xác minh `VERIFIED` hoặc duyệt `ACCEPTED_EXCEPTION` (`C18-P08`) | `data_quality_issue_id`, `issue_dedup_key`, `issue_category`, `severity`, `source_module`, `status`, `owner_principal_id?`, `spawned_c16_task_id?` | `M01` (`C01` — gắn huy hiệu cảnh báo chất lượng dữ liệu read-only), `M02` (`C02` — gắn huy hiệu cảnh báo thiếu trường phễu read-only), `M23` (`C23` — `M23-F06/F08`), `M24` (`C24` — cập nhật projection `M18_DATA_QUALITY_COCKPIT` & thông báo Steward `M24-F05`) |
| `M18.ClosedLoopConversionExportStatusChanged` | Khi `Platform_Export_Intents` chuyển trạng thái (`DISPATCHED_TO_C19`, `PROVIDER_ACCEPTED`, `REJECTED`, `UNKNOWN_OUTCOME`, `MANUAL_RECONCILE_REQUIRED`, `RECONCILED`) (`C18-P06`) | `platform_export_intent_id`, `outcome_event_id`, `provider_code`, `dataset_binding_id`, `adjustment_kind`, `dedup_event_id`, `status`, `provider_match_status` | `M15` (`C15` — hiển thị độ phủ closed-loop trên chiến dịch), `M19`, `M20`, `M23` (`C23` — `M23-F08` giám sát bất thường outbound/dataset mismatch), `M24` (`C24` — `M24-F05/F06`) |
| `M18.ScheduledReportDeliveryExecuted` | Khi một kỳ chạy `Report_Schedules` hoàn tất kiểm quyền người nhận, qua `M23-F07 -> M24-F08` và sẵn sàng tải qua `SEC03` (hoặc bị tạm dừng do owner offboard) (`C18-P07`) | `schedule_id`, `scheduled_slot_utc`, `m23_export_request_id?`, `m24_async_export_job_id?`, `asset_version_id?`, `revoked_recipients_scrubbed_count`, `delivery_status` | `M23` (`M23-F06/F07`), `M24` (`C24` — gửi thông báo chứa link `SEC03` qua `M24-F05` & cập nhật `M24-F06`) |

### 3.3. Danh mục `101` Sự kiện Tiêu thụ (`Subscribed Events` — Đối xứng `100%` `Rule 4d` trên `21` Public Contracts)

Bảng dưới đây liệt kê chính xác `101` sự kiện chuẩn hóa từ `21` Public Contracts của Wave 1–5 (`25 + 14 + 21 + 23 + 18 = 101`; trong đó `20` cặp đồng bộ qua `CR-20261204-M18-BI-REPORTING-ALIGNMENT` và `1` cặp `C16` giữ nguyên `0` chạm vì đã đăng ký sẵn `M18`):

| Nhóm Nguồn & Sự kiện (`Producer.Event` — Đủ `101` Events) | Khóa Khử trùng | Hành vi Xử lý Idempotent tại `M18` |
|---|---|---|
| **Wave 1/1.5 — `C14` (`4` events):** `M14.PermissionVersionBumped`, `M14.UserOffboardingLocked`, `M14.WorkHandoverAssigned`, `M14.WorkspaceActivated` | `event_id` | Xóa tức thì cache BI & bộ lọc dropdown của principal bị thu hồi (`INV-25`, `E09`); loại tự động nhân sự bị khóa nghỉ việc khỏi `Report_Schedules` & đặt `PAUSED_OWNER_OFFBOARDED` chờ chuyển quyền qua `C18-P08`; khởi tạo cờ `ENABLE_M18_*_P1 = OFF` và `O06 = AGGREGATE_ONLY` cho workspace mới (`UC14`). |
| **Wave 1/1.5 — `C16` (`10` events — `0` chạm `C16`):** `M16.TaskCreated`, `M16.TaskDeadlineOrAssignmentChanged`, `M16.TaskLifecycleOrStageChanged`, `M16.TaskCompleted`, `M16.ProjectInitialized`, `M16.DeliverablePublishedForReview`, `M16.DeliverableReworkRequested`, `M16.DeliverableRevisionBatchOpened`, `M16.DeliverableAccepted`, `M16.ClientWaitIntervalRecorded` | `event_id` | Tính `11` chỉ số KPI quản lý công việc & `Capacity 8.5` (`Unassigned age`, `Acceptance latency`, `Due-cohort completion`, `Submitted on time`, `First-pass acceptance`, `Review latency`, `Blocked time`, `Reopen rate`, `WIP`, `Estimate coverage`, `Milestone reliability`); báo song song `original_due_at` vs `effective_due_at` (`L3455`), tách `client_wait` (`CMO-U14`) và không cộng trùng effort cha–con (`L3437`). |
| **Wave 1/1.5 — `C19` (`3` events):** `M19.OutboundDispatchResulted`, `M19.ConnectionHealthChanged`, `M19.SyncCoverageGapReported` | `event_id` | Cập nhật trạng thái `Platform_Export_Intents` (`PROVIDER_ACCEPTED != MATCHED_ATTRIBUTED`, đóng băng `UNKNOWN_OUTCOME` cấm retry mù `INV-26`); khi connector mất kết nối hoặc báo `SyncCoverageGapReported`, bật `freshness_status = STALE`, `coverage_status = PARTIAL` (`U20`, `OC21`, cấm điền `0`) và mở `Data_Quality_Issues`. |
| **Wave 1/1.5 — `C20` (`3` events):** `M20.SubjectErasureExecuted`, `M20.LegalHoldChanged`, `M20.DataIncidentEscalated` | `deletion_ledger_id` / `event_id` | Thực thi scrub PII đa chủ thể trên thuyết minh `Report_Snapshots` qua `Lane 3 SELECT ... FOR UPDATE` dưới `privacy_erasure_system_role` (`INV-27`, giữ nguyên `content_sha256` gốc & con số tổng hợp, vướng `active_legal_hold_ids[]` thì xếp `pending_erasure_ledger_ids[]`, quét bù ngay khi gỡ Hold); tạm dừng lịch xuất liên quan khi có sự cố dữ liệu nghiêm trọng. |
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

> **Ghi chú Giao diện Liên kết Bước `21` Đầu Wave 6 (`M21` & `M22`):** Ngoài `101` sự kiện từ `21` Public Contracts nêu trên, `M18` đã định nghĩa sẵn cấu trúc tiếp nhận `5` sự kiện đối tác của `M21` (`PartnerDatasetCommitted`, `PartnerDataCoverageChanged`, `PartnerSharingRevoked`, `PartnerReportPublished`, `PartnerExceptionOpened` — `Master 5.21#L3011`, `INV-17..20`) và nguồn tổng hợp quỹ lương/nhân sự của `M22` (`M22-F25`, `BR-H21`, `H-T44`); việc ban hành contract riêng cho `M21/M22` được thực hiện tại Bước `21` Wave 6 theo `DECOMPOSITION-PLAN.md#L114` để bảo toàn khóa hash của `M22` ở Wave 5.

---

## 4. Ma trận Kiểm thử Hợp đồng (`Contract Test Matrix` — `C18-CT01..CT18`, Trạng thái `Not Run`)

| Mã Test | Cổng / Sự kiện Kiểm chứng | Kịch bản Kiểm thử Hợp đồng (`Precondition -> Action -> Expected`) | Liên kết Module Test | Status / Evidence |
|---|---|---|---|---|
| `C18-CT01` | `C18-P01`, `C18-P02` | Trình kích hoạt `KPI_Definitions` thiếu `denominator_spec` hoặc chứa chuỗi SQL thô $\rightarrow$ bị từ chối `422 INCOMPLETE_METRIC_CONTRACT_KEEP_DRAFT` / `422 RAW_SQL_EXPRESSION_FORBIDDEN`; khi sửa công thức bản `ACTIVE` sinh `formula_version + 1` và phát `M18.KpiDefinitionOrTargetActivated`. | `M18-T10`, `M18-T21` | `Not Run` |
| `C18-CT02` | `C18-P02`, `C18-P04` | Đánh giá `KPI_Targets` với `direction = 'LOWER_IS_BETTER'` (`CPL actual = 150k > target = 100k`), mẫu số `= 0` và cỡ mẫu `n = 10 < 30` $\rightarrow$ trả `UNFAVORABLE_OVER_TARGET`, `UNAVAILABLE_ZERO_DENOMINATOR`, `LOW_SAMPLE_WARNING` (`M18-AC04`, `RV19`). | `M18-T05` | `Not Run` |
| `C18-CT03` | `C18-P03`, `C18 §3.3` | Phát lặp `3` lần cùng sự kiện nguồn vào consumer `M18` và gọi `C18-P03` khi cờ `P1 = OFF` ở `SL03–SL06` $\rightarrow$ `0` nhân bản `Metric_Facts`, cổng `P1` trả `422 CAPABILITY_DISABLED` không lỗi FK (`M18-AC01`, `RV20`). | `M18-T01` | `Not Run` |
| `C18-CT04` | `C18-P04` | Truy vấn `CAC` Agency khi có `20M` chi phí riêng Agency + `300M` `CLIENT_MEDIA_PASS_THROUGH`, và chuyển `30M/50M` commitment sang actual $\rightarrow$ `CAC` không cộng `300M`, tổng dự báo bằng `50M` không thành `80M` (`M18-AC02`, `CEO-U22`). | `M18-T02` | `Not Run` |
| `C18-CT05` | `C18-P04` (`PNL_4_LAYER`) | Truy vấn `M18-F08` Lớp 2 vs Lớp 3 vs Lớp 4 $\rightarrow$ Lớp 2 giữ `M17 LABOR_TIME`, Lớp 3 tự động loại trừ `100%` `M17 LABOR_TIME` chống cộng chồng `M22-F25` (`GM3-05`), Lớp 4 không cộng trùng `M22_PAYROLL_ROUTE` và loại `WRITE_OFF` khỏi thực thu. | `M18-T03` | `Not Run` |
| `C18-CT06` | `C18-P04` (`HR & Partner`) | Khoan chi tiết nhân sự phòng ban `< 5` người, dự án thiếu `cost_rate`, đối tác `M21 = NONE` và đối tác trùng `FILE + API_READ` $\rightarrow$ trả `MASKED_SMALL_COHORT_HR_PRIVACY`, `UNKNOWN_PARTIAL_COVERAGE`, `NOT_APPLICABLE_PARTNER_NONE` và đúng `1` nguồn hiệu lực (`INV-17`, `INV-20`). | `M18-T04` | `Not Run` |
| `C18-CT07` | `C18 §3.3` (`C03`, `C11`, `C12`, `C15`) | Tiêu thụ `M03.ResponseTargetCompleted` & `M11.TicketSlaClockCompletedOrBreached` có `provider_delay_ms`, `C15` `SYNC_GAP_DEGRADED` và `C12` đa vai trò $\rightarrow$ tách độ trễ nhà mạng (`CX-U08`), hiện `STALE + PARTIAL` không điền `0` (`U20`), chặn cộng gộp `NPS + CSAT` (`422`). | `M18-T06` | `Not Run` |
| `C18-CT08` | `C18-P05`, `M18.ReportSnapshotPublishedOrRestated` | Hoàn tiền chạm kỳ kế toán đã `CLOSED` và client dispute trên `Report_Snapshots (PUBLISHED)` $\rightarrow$ giữ bất biến `v1` & `snapshot_totals_hash_sha256`, ghi điều chỉnh vào kỳ mở (`CEO-U23`) hoặc tạo `v2 (supersedes_snapshot_id = v1)` (`M18-AC01`, `UC16`). | `M18-T07` | `Not Run` |
| `C18-CT09` | `C18-P04` (`Fail-Closed Gates`) | Truy vấn khi `GAP-M18-01` và `O01` đang `DRAFT` kèm dữ liệu `CUTOVER_INFLIGHT` và khách trả trước năm $\rightarrow$ trả `composite_health_score = NULL`, không báo `Dormant` sai và tách rời `4` bộ đếm `O01`. | `M18-T08`, `M18-T22` | `Not Run` |
| `C18-CT10` | `C18-P04` (`PORTAL_CLIENT & Cache`) | `PORTAL_CLIENT` gọi `PUBLISHED` đúng grant, thử mở `DRAFT` / khách khác / `M18-F08..11`, và kiểm cô lập cache dropdown `permission_version` $\rightarrow$ cắt `100%` `BOPLA`, trả `404 RESOURCE_NOT_FOUND_OR_DENIED` (`U17`, `O06`, `E09`). | `M18-T09` | `Not Run` |
| `C18-CT11` | `C18-P04` (`ADHOC_AST_EXECUTION`) | Gửi truy vấn Ad-hoc chứa raw SQL hoặc ghép lệch grain `M21` với `M02` / `SUM` `NON_ADDITIVE_SNAPSHOT` $\rightarrow$ từ chối `422 RAW_SQL_EXPRESSION_FORBIDDEN` và `422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE` (`INV-18`). | `M18-T10` | `Not Run` |
| `C18-CT12` | `C18-P07`, `M18.ScheduledReportDeliveryExecuted` | Xuất báo cáo chứa chuỗi `=HYPERLINK(...)` & `＝SUM(...)` cùng số âm `-5000000` ở chế độ `TEAM` $\rightarrow$ chặn tự duyệt `403` (`INV-22`), trung hòa formula giữ nguyên số âm `Decimal`, chỉ trả link `SEC03 Download Gateway` (`INV-24`). | `M18-T11` | `Not Run` |
| `C18-CT13` | `C18-P07`, `C18 §3.3` (`M14.*`) | Thu hồi quyền người nhận trước giờ chạy `Report_Schedules` và trước request `GET/Range` trên `SEC03` $\rightarrow$ loại tự động người nhận khỏi kỳ phát và chặn `401/403` tức thì tại Gateway (`INT23`, `CEO-U18`). | `M18-T12` | `Not Run` |
| `C18-CT14` | `C18-P06` (`Attribution`) | Gọi `COMPUTE_P1_ATTRIBUTION` khi `O07 = DRAFT` (`422 ATTRIBUTION_POLICY_DRAFT_FAIL_CLOSED`), và khi `O07 = ACTIVE` cho Contact đại diện `2` Account $\rightarrow$ kiểm `C01-P03`, tách `MISSING_TRACKING_UNKNOWN != DIRECT_OBSERVED`, tổng credit `<= 1.0000`, không cộng Meta + Google (`M18-AC03`). | `M18-T13` | `Not Run` |
| `C18-CT15` | `C18-P06`, `M18.ClosedLoopConversionExportStatusChanged` | Gọi `ENQUEUE_OUTCOME_EXPORT` với dataset lệch workspace (`422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH` `INT18`), Deal `Won` chưa thu tiền (`cấm gửi PAID`), timeout sau `http_attempted_at` (`UNKNOWN_OUTCOME` `INV-26`) và hoàn tiền trên provider không hỗ trợ sửa hồi tố (`MANUAL_RECONCILE_REQUIRED`). | `M18-T14`, `M18-T15` | `Not Run` |
| `C18-CT16` | `C18 §3.3` (`M20.SubjectErasureExecuted`) | Xử lý xóa PII liên tiếp `2` chủ thể `P1, P2` trên `Report_Snapshots` có và sau khi gỡ `active_legal_hold_ids[]` $\rightarrow$ `Lane 3 SELECT ... FOR UPDATE` scrub đa chủ thể, giữ nguyên `content_sha256` gốc & số tổng hợp, tính riêng `redacted_content_sha256` (`INV-27`). | `M18-T16` | `Not Run` |
| `C18-CT17` | `C18-P05` (`C15-P06`), `C18-P08` (`C16-P01`, `INT26`) | Nối bài học `UC16` sang `C15-P06` (`source_module = 'M18'`), tiêu thụ `5` trường token/cost từ `C06`, chặn điền `0` đóng `Data_Quality_Issues` (`422`), tạo Task `C16` idempotent (`0` chạm `C16`), bàn giao Offboarding và khóa `423` dưới `MAINTENANCE_COMPLIANCE_LOCK` (`INT26`). | `M18-T17`, `M18-T18` | `Not Run` |
| `C18-CT18` | `C18-P02`, `C18-P03`, `C18-P05`, `C18-P07`, `C18-P08` | Kiểm chứng tách bạch ca gọi lặp hợp lệ cùng `(idempotency_key, request_hash)` trả **`200 OK`** (`idempotent_replay = true`) với ca gửi lệch payload / lệch `expected_row_version` / kỳ kế toán đóng trả **`409 Conflict`** (`INV-28`). | `M18-T19`, `M18-T20` | `Not Run` |
