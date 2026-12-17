"""Regression tests for verify_module_spec.py (documentation & traceability validator only)."""
import hashlib
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import verify_module_spec as vms


def _real_baseline_sha() -> str:
    return hashlib.sha256(vms.MASTER.read_bytes()).hexdigest()


def _valid_module_text(baseline_sha: str) -> str:
    return f"""# M91 — Widget Test Module

## 1. Manifest

- **Baseline nguồn:** `CRM_MASTER_BRD_SRS_HOP_NHAT.md` (v1.9, `SHA-256: {baseline_sha}`)
- **Status:** `Reviewed`
- **Approved_Scope:** Wave 1 Validation Fixture
- **Approved_By:** Chủ dự án
- **Decision_Ref:** CR-TEST-001
- **Approved_At:** 2026-11-16
- **Implementation_Complexity:** `M` *(P0 Thin-Slice chuẩn)*

## 2. Requirement trace

| ID nguồn | Source anchor/line | Ý nghĩa | Owner/consumer | Hành vi / Contract | Priority | Applicability | Test | Evidence |
|---|---|---|---|---|---|---|---|---|
| `FR91` | `L100` | Tạo widget theo scope | `M91` | `### 3.1 M91-F01` | P0 | In Scope | `M91-AC01` | `Not Run` |
| `M91-F01` | `L101` | Create widget | `M91` | `### 3.1 M91-F01` | P0 | In Scope | `M91-AC01` | `Not Run` |
| `M91-F02` | `L105` | Read widget | `M91` | `### 3.2 M91-F02` | P0 | In Scope | `M91-AC02`, `[OPEN-GAP: GAP-01]` | `Not Run` |

## 3. Hành vi

### 3.0A. Tổng quan Cơ chế Hoạt động & Hành trình Người dùng

#### 3.0A.1. Kiến trúc Luồng Xử lý

Nối `M91-F01` và `M91-F02` qua cổng `M14`.

#### 3.0A.2. Hành trình Người dùng Tổng quan (`UF-M91-01`)

```mermaid
flowchart TD
  subgraph SG_OP["Vai trò: Operator (AGENCY)"]
    S00(["Bắt đầu: Mở danh sách Widget"]) --> S01["S01: Bấm Tạo Widget mới"]
  end
  subgraph SG_SYS["Hệ thống: M91 & C14"]
    S01 --> G01{{"G01: Đủ quyền C14 & đúng scope?"}}
    G01 -- "Không đủ quyền" --> B01[["B01: Từ chối Non-Disclosure (404/403)"]]
    G01 -- "Hợp lệ" --> S02["S02: Lưu Widget_Items & ghi Audit"]
  end
  S02 --> S99(["Kết thúc: Hiển thị Widget vừa tạo"])
```

| Flow / Bước | Vai trò & Bề mặt | Mxx-Fyy / UC / Rule / Contract | Nhãn nguồn & decision_ref | Ca nghiệm thu |
|---|---|---|---|---|
| `UF-M91-01 / S01..S99` | `Operator (AGENCY)` / `Hệ thống` | `M91-F01`, `M91-F02` | `[MASTER]`, `[PROPOSED]` | `M91-AC01`, `M91-AC02` |

### 3.1. `M91-F01` — Create Widget

- **Mục tiêu & Phạm vi:** Tạo widget gắn scope tenant/workspace (`[MASTER]`).
- **Tác nhân & Kích hoạt:** Actor nội bộ gọi `POST /widgets`.
- **Tiền điều kiện & Đầu vào bắt buộc:** Có `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id` và quyền hợp lệ qua `M14.EvaluateAccessDecision`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:** Kiểm quyền rồi chèn `Widget_Items` và ghi `Widget_Audit_Logs`.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Dùng `Idempotency-Key` trong bảng outbox cùng transaction.
- **Ngoại lệ & Quy tắc Hành vi (EARS):** `[MASTER]` When thiếu `tenant_id`, system shall reject `401/403` fail-closed. `[OPEN-GAP: GAP-01]`

### 3.2. `M91-F02` — Read Widget

- **Mục tiêu & Phạm vi:** Đọc danh sách widget đúng scope (`[PROPOSED]`).
- **Tác nhân & Kích hoạt:** Actor có grant hợp lệ truy vấn `GET /widgets`.
- **Tiền điều kiện & Đầu vào bắt buộc:** Có `tenant_id`, `workspace_id` và phạm vi RLS đã bind.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước:** Lọc bằng compiled predicate trước khi trả kết quả.
- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Read-only snapshot; không phát side effect ghi.
- **Ngoại lệ & Quy tắc Hành vi (EARS):** `[PROPOSED]` While thiếu grant, system shall deny access and emit `0` rows.

## 4. Data/API

### 4.1. Sơ đồ ERD

```mermaid
erDiagram
  Widget_Items ||--o{{ Widget_Audit_Logs : logs
```

### 4.2. Từ điển bảng

| Tên bảng độc lập | Nguồn truy vết Master | Các cột chuyên biệt & Kiểu dữ liệu | Nhóm kế thừa & Ràng buộc |
|---|---|---|---|
| `Widget_Items` | `[MASTER] L100` | `code varchar(50) NN`, `title text NN`, `branch_id uuid NULL`, `legal_entity_id uuid NULL`, `business_line_id uuid NULL` | `Nhóm A`; `UNIQUE (tenant_id, workspace_id, code)` |
| `Widget_Audit_Logs` | `[PROPOSED] ADR-004` | `event_code varchar(50) NN`, `actor_id uuid NN`, `occurred_at timestamptz NN` | `Nhóm C` (Append-only immutable) |

### 4.5. Ma trận Phân quyền Nghiệp vụ & Che Trường Nhạy cảm

| Vai trò Nghiệp vụ | Hành động / Command | Phạm vi Dữ liệu (`Scope`) | Trường Che (`Field Masking`) & Non-Disclosure | Điều kiện Duyệt kép |
|---|---|---|---|---|
| `Operator (AGENCY)` | `CreateWidget`, `ReadWidget` | `Workspace` | Trả `404/403` không lộ sự tồn tại ngoài scope | `N/A` |

## 5. UI/operations

- Hỗ trợ đủ 4 trạng thái Empty / Loading / Error / Conflict và logging ẩn PII.
- **Kiểm toán Ma sát Nhập liệu & Chống quay về Excel (`Progressive Disclosure`):** Chỉ bắt buộc nhập `code` và `title` ở bước tạo nhanh.
- **Danh mục Biểu mẫu, Chứng từ & Mẫu Tin nhắn Xuất bản (`Templates & Merge Variables`):** `N/A — module nội bộ không phát hành biểu mẫu in hay tin nhắn ZNS`.

## 6. Migration và gate

### 6.1. Chiến lược Migration & Dữ liệu Sống

- **Nâng cấp Kỹ thuật:** Clean install & upgrade idempotent (`INV-15`).
- **Quy tắc Chuyển đổi Dữ liệu Đang Chạy Sống (`In-flight Business Cutover & Legacy Cleansing`):** Chỉ nạp các `Widget_Items` đang `ACTIVE` từ bảng cũ sau khi chuẩn hóa mã `code` duy nhất; tắt phát thông báo khi import lịch sử.

### 6.2. Ma trận Kiểm thử & Cổng Nghiệm thu

| Mã Test | Yêu cầu / Chức năng | Severity | Kịch bản kiểm thử & Tiêu chí Đậu | Actual | Build | Fixture | Applicability / Slice | Status | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| `M91-AC01` | `FR91`, `M91-F01` | Blocker | Nạp widget hợp lệ giữ cô lập scope | Not Run / No Repo | N/A (Docs-Only) | Clean Fixture | `SL01` | `Not Run` | `Not Run` |
| `M91-AC02` | `M91-F02` | Critical | Từ chối đọc trái phạm vi tenant/workspace | Not Run / No Repo | N/A (Docs-Only) | Cross-Tenant Fixture | `SL01` | `Not Run` | `Not Run` |
"""


def _valid_contract_text() -> str:
    return """# Contract C91 — Widget Port

- **Status:** `Draft (Surface Frozen)`

## 1. Bảng chuẩn Contract

| Phần | Nội dung |
|---|---|
| `Meaning` | Cổng khởi tạo widget chuẩn hóa theo scope `tenant_id` / `workspace_id`. |
| `Actor/scope` | Internal worker hoặc backend service với 6 GUC scope hợp lệ. |
| `Preconditions` | Principal đã vượt qua cổng `M14.EvaluateAccessDecision`. |
| `Input` | `tenant_id`, `workspace_id`, `widget_code`, `idempotency_key`. |
| `Output` | `widget_id`, `status`, `schema_version`. |
| `Errors` | `401/403` AuthZ fail-closed; `409` idempotency conflict. |
| `Concurrency` | Khóa lạc quan `expected_version` và `UNIQUE (tenant_id, workspace_id, widget_code)`. |
| `Idempotency` | Trùng `idempotency_key` cùng payload trả kết quả cũ; khác payload trả `409`. |
| `Transaction` | Commit nghiệp vụ + outbox trong cùng 1 local DB transaction. |
| `Compatibility` | Additive optional fields trên `schema_version = "1.0"`. |
| `Audit/privacy` | Không đưa PII vào technical error logs; mọi lệnh có `correlation_id`. |
| `Tests` | `M91-AC01` (`Not Run` ở giai đoạn Docs-Only). |

## 2. Schemas Cổng Công khai

### 2.1. `CreateWidgetInput` & `CreateWidgetOutput`

```json
{
  "CreateWidgetInput": {
    "tenant_id": "uuid NN",
    "workspace_id": "uuid NN",
    "widget_code": "string NN (1..50 chars)",
    "idempotency_key": "string NN"
  },
  "CreateWidgetOutput": {
    "widget_id": "uuid NN",
    "status": "enum(ACTIVE|PENDING)",
    "schema_version": "string NN"
  }
}
```

**Ví dụ (`Example`) `CreateWidgetInput`:**

```json
{
  "CreateWidgetInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "widget_code": "WDG-001",
    "idempotency_key": "req-91001"
  }
}
```

## 3. Domain Events (`Published Events` & Envelope)

### 3.1. Envelope Chuẩn

```json
{
  "event_id": "uuid NN",
  "event_type": "string NN",
  "schema_version": "1.0",
  "tenant_id": "uuid NN",
  "occurred_at": "timestamptz UTC NN",
  "correlation_id": "uuid NN",
  "payload": {
    "widget_id": "uuid NN",
    "status": "string NN"
  }
}
```
"""


def _valid_slice_text(baseline_sha: str) -> str:
    return f"""# SL91 — Test Slice

## 1. Manifest

- **Baseline nguồn:** `SHA-256: {baseline_sha}`
- **Status:** `Reviewed`
- **Approved_Scope:** Wave 1 Slice Fixture
- **Approved_By:** Chủ dự án
- **Decision_Ref:** CR-TEST-001
- **Approved_At:** 2026-11-16
- **Implementation_Complexity:** `M` *(P0 Thin-Slice chuẩn)*

## 2. Phạm vi và Ranh giới

Thuộc phạm vi thử nghiệm `[OPEN-GAP: GAP-01]`.

## 3. Luồng Nghiệp vụ Chính (`UF-SL91-01`)

1. Nạp yêu cầu hợp lệ và xác nhận đầu ra bất biến.

## 4. Test Matrix

| ID | Setup/action | Kết quả bắt buộc | Status |
|---|---|---|---|
| `SL91-T01` | Gửi lệnh hợp lệ | Ghi thành công đúng scope | `Not Run` |

## 5. Danh sách Gate & GAP

- Giữ nguyên cổng `Not Run` trong Docs-Only.
"""


class VerifyModuleSpecTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.baseline_sha = _real_baseline_sha()
        cls.owned_map = {'M91': ['FR91', 'M91-F01', 'M91-F02']}
        cls.req_funcs = {'M91': ['M91-F01', 'M91-F02']}
        cls.real_gaps = vms.load_registered_gap_ids()
        cls.real_surface = vms.load_known_contract_surface()

    def _run_module_fixture(self, content: str, filename: str = 'M91-TEST.md') -> dict:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / filename
            p.write_text(content, encoding='utf-8')
            return vms.check_module_file(
                p,
                self.baseline_sha,
                self.owned_map,
                known_surface=self.real_surface,
                required_funcs_map=self.req_funcs,
                registered_gaps=self.real_gaps,
                root=Path(td),
            )

    def _run_contract_fixture(self, content: str, filename: str = 'M91-PORT.md') -> dict:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / filename
            p.write_text(content, encoding='utf-8')
            return vms.check_contract_file(p, registered_gaps=self.real_gaps, root=Path(td))

    def _run_slice_fixture(self, content: str, filename: str = 'SL91-TEST.md') -> dict:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / filename
            p.write_text(content, encoding='utf-8')
            return vms.check_slice_file(p, self.baseline_sha, registered_gaps=self.real_gaps, root=Path(td))

    def test_minimal_valid_fixtures_pass(self) -> None:
        mod_res = self._run_module_fixture(_valid_module_text(self.baseline_sha))
        con_res = self._run_contract_fixture(_valid_contract_text())
        sli_res = self._run_slice_fixture(_valid_slice_text(self.baseline_sha))
        self.assertTrue(mod_res['passed'], mod_res)
        self.assertTrue(con_res['passed'], con_res)
        self.assertTrue(sli_res['passed'], sli_res)

    def test_fake_module_hidden_ids_in_html_comment_wrong_hash_and_empty_tests_fails(self) -> None:
        fake = """# M91 — Fake Empty Module

## 1. Manifest
- **Baseline nguồn:** Master v1.9 (`SHA-256: deadbeef`)
- **Status:** `Reviewed`

## 2. Requirement trace
<!-- `FR91` `M91-F01` `M91-F02` -->
| ID nguồn | Hành vi / Contract | Test |
|---|---|---|

## 3. Hành vi
Chưa tách tiểu mục chức năng.

## 4. Data/API
### 4.2. Từ điển bảng
- Thiếu bảng và thiếu cột scope.

## 5. UI/operations
Tóm tắt ngắn.

## 6. Migration và gate
### 6.2. Ma trận Kiểm thử
| Mã Test | Yêu cầu | Severity | Kịch bản | Actual | Build | Fixture | Slice | Status | Evidence |
|---|---|---|---|---|---|---|---|---|---|
"""
        res = self._run_module_fixture(fake)
        self.assertFalse(res['passed'])
        self.assertFalse(res['has_baseline_ref'])
        self.assertFalse(res['manifest_approval_ok'])
        self.assertFalse(res['trace_ids_complete'])
        self.assertIn('FR91', res['missing_ids_sample'])
        self.assertEqual(set(res['missing_function_subsections']), {'M91-F01', 'M91-F02'})
        self.assertFalse(res['test_matrix_rows_valid'])

    def test_fake_contract_with_12_headers_and_empty_json_blocks_fails(self) -> None:
        fake = """# Contract C91 — Empty

## 1. Metadata
| Phần | Nội dung |
|---|---|
| Meaning | Điền nội dung |
| Actor/scope | TBD |
| Preconditions | ... |
| Input | <input> |
| Output | - |
| Errors | Điền lỗi |
| Concurrency | TBD |
| Idempotency | TBD |
| Transaction | TBD |
| Compatibility | TBD |
| Audit/privacy | TBD |
| Tests | TBD |

## 2. Schemas

### 2.1. `EmptyPortInput`

```json
{}
```

## 3. Events (`Published Events`)

```json
{}
```
"""
        res = self._run_contract_fixture(fake)
        self.assertFalse(res['passed'])
        self.assertTrue(len(res['empty_contract_parts']) >= 1)
        self.assertTrue(len(res['empty_json_nodes']) >= 2)
        self.assertFalse(res['has_port_schema'])
        self.assertFalse(res['has_matching_example'])
        self.assertFalse(res['has_event_envelope_fields'])

    def test_module_missing_one_function_subsection_fails(self) -> None:
        txt = _valid_module_text(self.baseline_sha)
        broken = txt.split('### 3.2. `M91-F02`')[0] + '\n## 4. Data/API' + txt.split('## 4. Data/API')[1]
        res = self._run_module_fixture(broken)
        self.assertFalse(res['passed'])
        self.assertEqual(res['missing_function_subsections'], ['M91-F02'])

    def test_trace_test_id_missing_from_matrix_fails(self) -> None:
        txt = _valid_module_text(self.baseline_sha).replace('`M91-AC02`, `[OPEN-GAP: GAP-01]`', '`M91-MISSING-99`', 1)
        res = self._run_module_fixture(txt)
        self.assertFalse(res['passed'])
        self.assertIn('M91-MISSING-99', res['missing_test_matrix_ids'])

    def test_nhom_c_table_with_updated_at_fails(self) -> None:
        txt = _valid_module_text(self.baseline_sha).replace(
            '`occurred_at timestamptz NN`',
            '`occurred_at timestamptz NN`, `updated_at timestamptz NN`',
        )
        res = self._run_module_fixture(txt)
        self.assertFalse(res['passed'])
        self.assertTrue(any('updated_at' in item for item in res['forbidden_immutable_columns']))

    def test_unregistered_open_gap_fails(self) -> None:
        txt = _valid_module_text(self.baseline_sha).replace('[OPEN-GAP: GAP-01]', '[OPEN-GAP: GAP-M99-99]')
        res = self._run_module_fixture(txt)
        self.assertFalse(res['passed'])
        self.assertIn('GAP-M99-99', res['unregistered_open_gaps'])

    def test_unknown_cross_module_contract_ref_fails(self) -> None:
        txt = _valid_module_text(self.baseline_sha).replace(
            '`M14.EvaluateAccessDecision`',
            '`M14.KhongTonTai`',
        )
        res = self._run_module_fixture(txt)
        self.assertFalse(res['passed'])
        self.assertIn('M14.KhongTonTai', res['unknown_cross_module_refs'])

    def test_contract_nested_empty_object_or_mismatched_example_fails(self) -> None:
        bad_nested = _valid_contract_text().replace(
            '"widget_id": "uuid NN",\n    "status": "string NN"',
            '"nested_empty": {}',
        )
        res1 = self._run_contract_fixture(bad_nested)
        self.assertFalse(res1['passed'])
        self.assertTrue(any('nested_empty' in e for e in res1['empty_json_nodes']))

        bad_ex = _valid_contract_text().replace('"tenant_id": "11111111-1111-4111-8111-111111111111",', '').replace(
            '"workspace_id": "22222222-2222-4222-8222-222222222222",', ''
        ).replace('"widget_code": "WDG-001",', '').replace('"idempotency_key": "req-91001"', '"unrelated": true')
        res2 = self._run_contract_fixture(bad_ex)
        self.assertFalse(res2['passed'])
        self.assertFalse(res2['has_matching_example'])

    def test_slice_missing_hash_or_approval_fails(self) -> None:
        bad_sha = _valid_slice_text('deadbeef' * 8)
        res1 = self._run_slice_fixture(bad_sha)
        self.assertFalse(res1['passed'])
        self.assertFalse(res1['has_baseline_ref'])

        no_appr = _valid_slice_text(self.baseline_sha).replace('- **Approved_Scope:** Wave 1 Slice Fixture\n', '')
        res2 = self._run_slice_fixture(no_appr)
        self.assertFalse(res2['passed'])
        self.assertIn('Approved_Scope', res2['missing_approval_fields'])

    def test_inv27_erasure_regression_checks_and_exemptions(self) -> None:
        # 1. Single-shot scrub phrasing in module fixture fails inv27_erasure_issues.
        bad_single_shot = _valid_module_text(self.baseline_sha).replace(
            'Read-only snapshot; không phát side effect ghi.',
            '`privacy_erasure_system_role` chỉ scrub 1 lần `M16.Task_Submissions.privacy_redacted_at`.',
        )
        res_single = self._run_module_fixture(bad_single_shot)
        self.assertFalse(res_single['passed'])
        self.assertTrue(res_single['inv27_erasure_issues'], res_single)

        # 2. Compound WHERE ... privacy_redacted_at IS NULL in module & contract fails.
        bad_mod_null = _valid_module_text(self.baseline_sha).replace(
            'Read-only snapshot; không phát side effect ghi.',
            'Cập nhật `Task_Submissions` `WHERE cardinality(active_legal_hold_ids) = 0 AND privacy_redacted_at IS NULL`.',
        )
        res_mod_null = self._run_module_fixture(bad_mod_null)
        self.assertFalse(res_mod_null['passed'])
        self.assertTrue(res_mod_null['inv27_erasure_issues'], res_mod_null)

        bad_con_null = _valid_contract_text().replace(
            'Không đưa PII vào technical error logs; mọi lệnh có `correlation_id`.',
            'Áp dụng 1-time scrub khi `privacy_redacted_at IS NULL`.',
        )
        res_con_null = self._run_contract_fixture(bad_con_null)
        self.assertFalse(res_con_null['passed'])
        self.assertTrue(res_con_null['inv27_erasure_issues'], res_con_null)

        # 3. Valid prohibition and historical replaced-design phrase in active module pass.
        good_prohibition = _valid_module_text(self.baseline_sha).replace(
            'Read-only snapshot; không phát side effect ghi.',
            '**Cấm dùng** khóa một lần `privacy_redacted_at IS NULL`; thiết kế cũ \'chỉ scrub 1 lần\' đã bị thay thế.',
        )
        res_good = self._run_module_fixture(good_prohibition)
        self.assertTrue(res_good['passed'], res_good)
        self.assertEqual(res_good['inv27_erasure_issues'], [])

        # 4. Mixed clause does NOT get exempted by an earlier unrelated negation.
        mixed_clause = _valid_module_text(self.baseline_sha).replace(
            'Read-only snapshot; không phát side effect ghi.',
            'Cấm admin tự xóa; `privacy_erasure_system_role` chỉ scrub 1 lần `M16.Task_Submissions`.',
        )
        res_mixed = self._run_module_fixture(mixed_clause)
        self.assertFalse(res_mixed['passed'])
        self.assertTrue(res_mixed['inv27_erasure_issues'], res_mixed)

        # 5. Sandbox-mutated M23 restoring historical bug fails check_module_file on inv27_erasure_issues.
        m23_real = (vms.SPECS / 'modules' / 'M23-SYSTEM-ADMIN-SECURITY-OPS.md').read_text(encoding='utf-8')
        m23_mutated_lines = [
            '   - `privacy_erasure_system_role` (chỉ scrub 1 lần `M16.Task_Submissions.privacy_redacted_at` ngoài `Legal_Hold` theo `ADR-004`).'
            if '**`privacy_erasure_system_role`**' in ln
            else ln
            for ln in m23_real.splitlines()
        ]
        m23_mutated = '\n'.join(m23_mutated_lines) + '\n'
        with tempfile.TemporaryDirectory() as td:
            m23_sandbox = Path(td) / 'M23-SYSTEM-ADMIN-SECURITY-OPS.md'
            m23_sandbox.write_text(m23_mutated, encoding='utf-8')
            owned_map = vms.load_owned_ids_by_module()
            req_funcs = vms.load_required_functions_by_module()
            res_m23_bad = vms.check_module_file(
                m23_sandbox,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
                root=Path(td),
            )
            self.assertFalse(res_m23_bad['passed'])
            self.assertTrue(res_m23_bad['inv27_erasure_issues'], res_m23_bad)

    def test_aligned_wave1_wave15_repo_files_pass(self) -> None:
        owned_map = vms.load_owned_ids_by_module()
        req_funcs = vms.load_required_functions_by_module()
        for mod_name in (
            'M14-ORG-ACCESS-DELEGATION.md',
            'M16-WORK-PROJECTS-TASK-CORE.md',
            'M19-INTEGRATION-ADAPTERS-OUTBOX.md',
            'M20-PRIVACY-CONSENT-RETENTION.md',
            'M23-SYSTEM-ADMIN-SECURITY-OPS.md',
            'M24-PERFORMANCE-AND-PRODUCTIVITY.md',
        ):
            res = vms.check_module_file(
                vms.SPECS / 'modules' / mod_name,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
            )
            self.assertTrue(res['passed'], res)
        for con_path in sorted((vms.SPECS / 'contracts').glob('*.md')):
            res = vms.check_contract_file(con_path, registered_gaps=self.real_gaps)
            self.assertTrue(res['passed'], res)
        sl01 = vms.check_slice_file(
            vms.SPECS / 'slices' / 'SL01-INTERNAL-WORK.md',
            self.baseline_sha,
            registered_gaps=self.real_gaps,
        )
        self.assertTrue(sl01['passed'], sl01)

    def test_new_module_missing_user_flow_fails(self) -> None:
        base = _valid_module_text(self.baseline_sha)
        stripped = base.split('### 3.0A.')[0] + '### 3.1. `M91-F01`' + base.split('### 3.1. `M91-F01`')[1]
        res = self._run_module_fixture(stripped)
        self.assertFalse(res['passed'])
        self.assertIn('missing_30a_flowchart', res['user_flow_issues'])
        self.assertIn('missing_uf_trace_table', res['user_flow_issues'])

    def test_user_flow_orphan_test_or_untraced_uf_id_fails(self) -> None:
        orphan_test = _valid_module_text(self.baseline_sha).replace(
            '`M91-AC01`, `M91-AC02`',
            '`M91-AC01`, `M91-UF-ORPHAN-99`',
        )
        res1 = self._run_module_fixture(orphan_test)
        self.assertFalse(res1['passed'])
        self.assertIn('M91-UF-ORPHAN-99', res1['missing_test_matrix_ids'])

        untraced_uf = _valid_module_text(self.baseline_sha).replace(
            '### 3.2. `M91-F02` — Read Widget',
            '#### Luồng chi tiết `UF-M91-02` — Nhánh xung đột\n\n### 3.2. `M91-F02` — Read Widget',
        )
        res2 = self._run_module_fixture(untraced_uf)
        self.assertFalse(res2['passed'])
        self.assertTrue(any('untraced_uf_ids:UF-M91-02' in x for x in res2['user_flow_issues']), res2)

    def test_tier2_h4_passes_while_nested_h3_inside_3x_fails(self) -> None:
        good_h4 = _valid_module_text(self.baseline_sha).replace(
            '| `UF-M91-01 / S01..S99` | `Operator (AGENCY)` / `Hệ thống` | `M91-F01`, `M91-F02` | `[MASTER]`, `[PROPOSED]` | `M91-AC01`, `M91-AC02` |',
            '| `UF-M91-01 / S01..S99` | `Operator (AGENCY)` / `Hệ thống` | `M91-F01`, `M91-F02` | `[MASTER]`, `[PROPOSED]` | `M91-AC01`, `M91-AC02` |\n'
            '| `UF-M91-02 / E01..E03` | `Operator (AGENCY)` | `M91-F01` | `[PROPOSED]` | `M91-AC01` |',
        ).replace(
            '### 3.2. `M91-F02` — Read Widget',
            '#### Luồng chi tiết `UF-M91-02` — Nhánh lỗi\n\n```mermaid\nflowchart TD\n  E01["E01: Lỗi 409"] --> E02["E02: Giữ nguyên Draft"]\n```\n\n### 3.2. `M91-F02` — Read Widget',
        )
        res_good = self._run_module_fixture(good_h4)
        self.assertTrue(res_good['passed'], res_good)

        bad_nested_h3 = _valid_module_text(self.baseline_sha).replace(
            '- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Dùng `Idempotency-Key` trong bảng outbox cùng transaction.',
            '### 3.1.1. Luồng chi tiết sai cấp heading\n\n- **Đồng thời, Idempotency & Tác động phụ / Outbox:** Dùng `Idempotency-Key` trong bảng outbox cùng transaction.',
        )
        res_bad = self._run_module_fixture(bad_nested_h3)
        self.assertFalse(res_bad['passed'])
        self.assertIn('nested_h3_heading_disallowed_use_h4', res_bad['incomplete_function_subparts'].get('M91-F01', []))

    def test_mermaid_html_br_or_unbalanced_subgraph_in_uf_fails(self) -> None:
        bad_br = _valid_module_text(self.baseline_sha).replace(
            'S01["S01: Bấm Tạo Widget mới"]',
            'S01["S01: Bấm Tạo<br/>Widget mới"]',
        )
        res_br = self._run_module_fixture(bad_br)
        self.assertFalse(res_br['passed'])
        self.assertTrue(any('html_tag_disallowed' in x for x in res_br['user_flow_issues']), res_br)

        bad_sub = _valid_module_text(self.baseline_sha).replace(
            '  subgraph SG_OP["Vai trò: Operator (AGENCY)"]\n    S00(["Bắt đầu: Mở danh sách Widget"]) --> S01["S01: Bấm Tạo Widget mới"]\n  end',
            '  subgraph SG_OP["Vai trò: Operator (AGENCY)"]\n    S00(["Bắt đầu: Mở danh sách Widget"]) --> S01["S01: Bấm Tạo Widget mới"]',
        )
        res_sub = self._run_module_fixture(bad_sub)
        self.assertFalse(res_sub['passed'])
        self.assertTrue(any('unbalanced_subgraph' in x for x in res_sub['user_flow_issues']), res_sub)

    def test_pre_upgrade_module_exempt_until_require_user_flow_flag(self) -> None:
        from unittest.mock import patch

        stripped_uf = (
            _valid_module_text(self.baseline_sha).split('#### 3.0A.2.')[0]
            + '### 3.1.'
            + _valid_module_text(self.baseline_sha).split('### 3.1.')[1]
        )
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / 'M91-TEST.md'
            p.write_text(stripped_uf, encoding='utf-8')
            with patch.object(vms, 'PRE_USER_FLOW_MODULES', {'M91-TEST.md'}):
                res_default = vms.check_module_file(
                    p,
                    self.baseline_sha,
                    self.owned_map,
                    known_surface=self.real_surface,
                    required_funcs_map=self.req_funcs,
                    registered_gaps=self.real_gaps,
                    root=Path(td),
                )
                self.assertTrue(res_default['passed'], res_default)
                res_strict_uf = vms.check_module_file(
                    p,
                    self.baseline_sha,
                    self.owned_map,
                    known_surface=self.real_surface,
                    required_funcs_map=self.req_funcs,
                    registered_gaps=self.real_gaps,
                    root=Path(td),
                    require_user_flow=True,
                )
                self.assertFalse(res_strict_uf['passed'])
                self.assertTrue(res_strict_uf['user_flow_issues'])

    def test_new_module_missing_ba_v2_elements_fails(self) -> None:
        stripped = (
            _valid_module_text(self.baseline_sha)
            .replace('- **Implementation_Complexity:** `M` *(P0 Thin-Slice chuẩn)*\n', '')
            .split('### 4.5.')[0]
            + '## 5. UI/operations\n\nHỗ trợ 4 trạng thái cơ bản.\n\n## 6. Migration và gate\n\n### 6.2. Ma trận Kiểm thử & Cổng Nghiệm thu'
            + _valid_module_text(self.baseline_sha).split('### 6.2. Ma trận Kiểm thử & Cổng Nghiệm thu')[1]
        )
        res = self._run_module_fixture(stripped)
        self.assertFalse(res['passed'])
        self.assertEqual(
            set(res['ba_v2_issues']),
            {
                'missing_implementation_complexity',
                'missing_45_role_masking_matrix',
                'missing_ux_progressive_disclosure',
                'missing_document_message_templates',
                'missing_inflight_business_cutover',
            },
        )

    def test_pre_ba_v2_module_exempt_until_require_ba_v2_flag(self) -> None:
        from unittest.mock import patch

        stripped_ba = (
            _valid_module_text(self.baseline_sha)
            .replace('- **Implementation_Complexity:** `M` *(P0 Thin-Slice chuẩn)*\n', '')
            .split('### 4.5.')[0]
            + '## 5. UI/operations\n\nHỗ trợ 4 trạng thái cơ bản.\n\n## 6. Migration và gate\n\n### 6.2. Ma trận Kiểm thử & Cổng Nghiệm thu'
            + _valid_module_text(self.baseline_sha).split('### 6.2. Ma trận Kiểm thử & Cổng Nghiệm thu')[1]
        )
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / 'M91-TEST.md'
            p.write_text(stripped_ba, encoding='utf-8')
            with patch.object(vms, 'PRE_BA_V2_MODULES', {'M91-TEST.md'}):
                res_default = vms.check_module_file(
                    p,
                    self.baseline_sha,
                    self.owned_map,
                    known_surface=self.real_surface,
                    required_funcs_map=self.req_funcs,
                    registered_gaps=self.real_gaps,
                    root=Path(td),
                )
                self.assertTrue(res_default['passed'], res_default)
                self.assertEqual(res_default['ba_v2_issues'], [])

                res_strict_ba = vms.check_module_file(
                    p,
                    self.baseline_sha,
                    self.owned_map,
                    known_surface=self.real_surface,
                    required_funcs_map=self.req_funcs,
                    registered_gaps=self.real_gaps,
                    root=Path(td),
                    require_ba_v2=True,
                )
                self.assertFalse(res_strict_ba['passed'])
                self.assertTrue(res_strict_ba['ba_v2_issues'])

    def test_wave2_draft_modules_pass_unexempted_user_flow_and_ba_v2(self) -> None:
        owned_map = vms.load_owned_ids_by_module()
        req_funcs = vms.load_required_functions_by_module()
        for fname in (
            'M01-CDP-IDENTITY-MERGE.md',
            'M02-LEAD-DEAL-PIPELINE.md',
            'M03-OMNICHANNEL-INBOX.md',
        ):
            self.assertNotIn(fname, vms.PRE_USER_FLOW_MODULES)
            self.assertNotIn(fname, vms.PRE_BA_V2_MODULES)
            res = vms.check_module_file(
                vms.SPECS / 'modules' / fname,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
            )
            self.assertTrue(res['passed'], f'{fname}: {res}')
            self.assertTrue(res['has_user_flow'], fname)
            self.assertTrue(res['has_ba_v2'], fname)
            self.assertEqual(res['user_flow_issues'], [])
            self.assertEqual(res['ba_v2_issues'], [])

    def test_cross_doc_consistency_catches_wave2_manifest_and_readme_drift(self) -> None:
        import json
        from unittest.mock import patch

        original_read_text = Path.read_text

        def stale_manifest(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave2_specs']['M02'] = 'Not_Started'
                data['wave2_specs'].pop('C02', None)
                return json.dumps(data, ensure_ascii=False, indent=2)
            return txt

        with patch.object(Path, 'read_text', stale_manifest):
            res_manifest = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_manifest['passed'])
        self.assertTrue(
            any('wave2_specs[M02] is Not_Started' in x for x in res_manifest['issues']),
            res_manifest['issues'],
        )
        self.assertTrue(
            any('M02-DEAL-WON-HANDOFF.md' in x and 'C02' in x for x in res_manifest['issues']),
            res_manifest['issues'],
        )

        def stale_readme(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p == vms.SPECS / 'README.md':
                return txt.replace('[M02-LEAD-DEAL-PIPELINE.md](modules/M02-LEAD-DEAL-PIPELINE.md)', '—')
            return txt

        with patch.object(Path, 'read_text', stale_readme):
            res_readme = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_readme['passed'])
        self.assertTrue(
            any('02-specs/README.md' in x and 'M02-LEAD-DEAL-PIPELINE.md' in x for x in res_readme['issues']),
            res_readme['issues'],
        )

    def test_wave3_and_wave4_modules_pass_unexempted_user_flow_and_ba_v2(self) -> None:
        owned_map = vms.load_owned_ids_by_module()
        req_funcs = vms.load_required_functions_by_module()
        for fname in (
            'M13-APPOINTMENTS-RESOURCES.md',
            'M07-CATALOG-QUOTING.md',
            'M08-CONTRACTS-ONBOARDING.md',
            'M09-AR-RECEIPTS-RECONCILIATION.md',
            'M10-COMMISSIONS-PAYOUTS.md',
            'M17-BUDGETS-MEDIA-FUNDING.md',
            'M15-BRIEF-STRATEGY-IMC-LAUNCH.md',
            'M11-TICKETS-SLA-INCIDENTS.md',
            'M12-VOC-CSAT-CX-RECOVERY.md',
        ):
            self.assertNotIn(fname, vms.LEGACY_EXEMPT_MODULES)
            self.assertNotIn(fname, vms.PRE_USER_FLOW_MODULES)
            self.assertNotIn(fname, vms.PRE_BA_V2_MODULES)
            res = vms.check_module_file(
                vms.SPECS / 'modules' / fname,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
            )
            self.assertTrue(res['passed'], f'{fname}: {res}')
            self.assertTrue(res['has_user_flow'], fname)
            self.assertTrue(res['has_ba_v2'], fname)
            self.assertEqual(res['user_flow_issues'], [])
            self.assertEqual(res['ba_v2_issues'], [])

    def test_wave4_manifest_drift_intra_symmetry_and_step20b_guard(self) -> None:
        import json
        from unittest.mock import patch

        original_read_text = Path.read_text

        # 1. Manifest drift on wave4_specs (M15/C15) is caught
        def stale_wave4_manifest(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave4_specs']['M15'] = 'Not_Started'
                data['wave4_specs'].pop('C15', None)
                return json.dumps(data, ensure_ascii=False, indent=2)
            return txt

        with patch.object(Path, 'read_text', stale_wave4_manifest):
            res_w4 = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_w4['passed'])
        self.assertTrue(
            any('wave4_specs[M15] is Not_Started' in x for x in res_w4['issues']),
            res_w4['issues'],
        )
        self.assertTrue(
            any('M15-CAMPAIGN-LAUNCH-EVENTS.md' in x and 'C15' in x for x in res_w4['issues']),
            res_w4['issues'],
        )

        # 2. Intra-Wave 4 undeclared/unlisted consumer drift is caught in default mode
        def broken_intra_wave4(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'M12-VOC-RECOVERY-CAPA-EVENTS.md':
                return txt.replace(
                    '| `M15.CampaignLifecycleTransitioned`',
                    '| `M11.NonExistentTicketEvent`, `M15.CampaignLifecycleTransitioned`',
                )
            return txt

        with patch.object(Path, 'read_text', broken_intra_wave4):
            intra_issues = vms._check_cross_contract_symmetry(strict_wave4=False)
        self.assertTrue(
            any('M11.NonExistentTicketEvent' in x for x in intra_issues),
            intra_issues,
        )

        # 3. strict_wave4 respects explicit M16 Pending Step 20b Back-Sync tags on C12
        strict_issues = vms._check_cross_contract_symmetry(strict_wave4=True)
        self.assertFalse(
            any('M16.DeliverableReworkRequested' in x and 'M12' in x for x in strict_issues),
            strict_issues,
        )
        self.assertFalse(
            any('M16.ClientWaitIntervalRecorded' in x and 'M12' in x for x in strict_issues),
            strict_issues,
        )

    def test_wave5_modules_pass_unexempted_user_flow_and_ba_v2(self) -> None:
        owned_map = vms.load_owned_ids_by_module()
        req_funcs = vms.load_required_functions_by_module()
        for fname in (
            'M04-JOURNEY-AUTOMATION.md',
            'M05-REFERRAL-LOYALTY.md',
            'M06-AI-COPILOT-GOVERNED.md',
            'M18-BI-REPORTING-EXPANSION.md',
        ):
            self.assertNotIn(fname, vms.LEGACY_EXEMPT_MODULES)
            self.assertNotIn(fname, vms.PRE_USER_FLOW_MODULES)
            self.assertNotIn(fname, vms.PRE_BA_V2_MODULES)
            res = vms.check_module_file(
                vms.SPECS / 'modules' / fname,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
            )
            self.assertTrue(res['passed'], f'{fname}: {res}')
            self.assertTrue(res['has_user_flow'], fname)
            self.assertTrue(res['has_ba_v2'], fname)
            self.assertEqual(res['user_flow_issues'], [])
            self.assertEqual(res['ba_v2_issues'], [])

    def test_wave5_manifest_drift_symmetry_auto_strict_and_step20b_guard(self) -> None:
        import json
        from unittest.mock import patch

        original_read_text = Path.read_text

        # 1. Manifest drift on wave5_specs (M18/C18) is caught (M18 is no longer legacy-exempt)
        def stale_wave5_manifest(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave5_specs']['M18'] = 'Not_Started'
                data['wave5_specs'].pop('C18', None)
                return json.dumps(data, ensure_ascii=False, indent=2)
            return txt

        with patch.object(Path, 'read_text', stale_wave5_manifest):
            res_w5 = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_w5['passed'])
        self.assertTrue(
            any('wave5_specs[M18] is Not_Started' in x for x in res_w5['issues']),
            res_w5['issues'],
        )
        self.assertTrue(
            any('M18-METRIC-FACTS-EXPORT.md' in x and 'C18' in x for x in res_w5['issues']),
            res_w5['issues'],
        )

        # 2. Intra-Wave 5 undeclared event drift is caught in default mode
        def broken_intra_wave5(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'M18-METRIC-FACTS-EXPORT.md':
                return txt.replace(
                    '`M06.AiInferenceJobStatusChanged`',
                    '`M06.AiInferenceJobStatusChanged`, `M06.NonExistentAiEvent`',
                )
            return txt

        with patch.object(Path, 'read_text', broken_intra_wave5):
            intra_issues = vms._check_cross_contract_symmetry(strict_wave5=False)
        self.assertTrue(
            any('M06.NonExistentAiEvent' in x for x in intra_issues),
            intra_issues,
        )

        # 3. strict_wave5 respects explicit M16 Pending Step 20b Back-Sync tags on C06 and passes clean repo
        strict_issues = vms._check_cross_contract_symmetry(strict_wave5=True)
        self.assertEqual(strict_issues, [])

        # 4. Auto-enables full Wave 5 cross-wave symmetry when wave5_specs is promoted to Reviewed (Conditional)
        def reviewed_w5_with_missing_upstream_consumer(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave5_specs']['M04'] = 'Reviewed (Conditional)'
                return json.dumps(data, ensure_ascii=False, indent=2)
            if p.name == 'M01-IDENTITY-PROFILE-EVENTS.md':
                return txt.replace('`M04`', '`M99`')
            return txt

        with patch.object(Path, 'read_text', reviewed_w5_with_missing_upstream_consumer):
            auto_strict_issues = vms._check_cross_contract_symmetry(strict_wave5=False)
        self.assertTrue(
            any('M04' in x and 'M01.' in x for x in auto_strict_issues),
            auto_strict_issues,
        )

    def test_wave1_modules_pass_unexempted_user_flow_and_ba_v2_and_step20b_closed(self) -> None:
        owned_map = vms.load_owned_ids_by_module()
        req_funcs = vms.load_required_functions_by_module()
        wave1_files = (
            'M14-ORG-ACCESS-DELEGATION.md',
            'M16-WORK-PROJECTS-TASK-CORE.md',
            'M19-INTEGRATION-ADAPTERS-OUTBOX.md',
            'M20-PRIVACY-CONSENT-RETENTION.md',
            'M23-SYSTEM-ADMIN-SECURITY-OPS.md',
            'M24-PERFORMANCE-AND-PRODUCTIVITY.md',
        )
        for fname in wave1_files:
            self.assertNotIn(fname, vms.PRE_USER_FLOW_MODULES)
            self.assertNotIn(fname, vms.PRE_BA_V2_MODULES)
            res = vms.check_module_file(
                vms.SPECS / 'modules' / fname,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
            )
            self.assertTrue(res['passed'], f'{fname}: {res}')
            self.assertTrue(res['has_user_flow'], fname)
            self.assertTrue(res['has_ba_v2'], fname)
            self.assertEqual(res['user_flow_issues'], [])
            self.assertEqual(res['ba_v2_issues'], [])

        # Confirm zero remaining Pending Step 20b Back-Sync tags in contracts/modules
        for sub in ('contracts', 'modules', 'slices'):
            for md in (vms.SPECS / sub).glob('*.md'):
                txt = md.read_text(encoding='utf-8')
                self.assertNotRegex(
                    txt,
                    r'Pending\s+Step\s+20b\s+Back-Sync',
                    f'Found stale Pending Step 20b Back-Sync in {md.name}',
                )

    def test_wave6_step21_zero_module_exemptions_and_m21_m22_symmetry(self) -> None:
        import json
        from unittest.mock import patch

        self.assertEqual(vms.LEGACY_EXEMPT_MODULES, set())
        self.assertEqual(vms.PRE_USER_FLOW_MODULES, set())
        self.assertEqual(vms.PRE_BA_V2_MODULES, set())

        owned_map = vms.load_owned_ids_by_module()
        req_funcs = vms.load_required_functions_by_module()
        for fname in (
            'M21-PARTNER-BUSINESS-RESULTS.md',
            'M22-HUMAN-RESOURCES.md',
        ):
            res = vms.check_module_file(
                vms.SPECS / 'modules' / fname,
                self.baseline_sha,
                owned_map,
                known_surface=self.real_surface,
                required_funcs_map=req_funcs,
                registered_gaps=self.real_gaps,
                require_user_flow=True,
                require_ba_v2=True,
            )
            self.assertTrue(res['passed'], f'{fname}: {res}')
            self.assertTrue(res['has_user_flow'], fname)
            self.assertTrue(res['has_ba_v2'], fname)
            self.assertEqual(res['user_flow_issues'], [])
            self.assertEqual(res['ba_v2_issues'], [])

        for cfname in (
            'M21-PARTNER-RESULTS-EVENTS.md',
            'M22-HRM-PAYROLL-EVENTS.md',
        ):
            cres = vms.check_contract_file(vms.SPECS / 'contracts' / cfname, registered_gaps=self.real_gaps)
            self.assertTrue(cres['passed'], f'{cfname}: {cres}')

        original_read_text = Path.read_text

        def stale_wave6_manifest(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave6_specs']['M21'] = 'Not_Started'
                data['wave6_specs'].pop('C22', None)
                return json.dumps(data, ensure_ascii=False, indent=2)
            return txt

        with patch.object(Path, 'read_text', stale_wave6_manifest):
            res_w6 = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_w6['passed'])
        self.assertTrue(
            any('wave6_specs[M21] is Not_Started' in x for x in res_w6['issues']),
            res_w6['issues'],
        )
        self.assertTrue(
            any('M22-HRM-PAYROLL-EVENTS.md' in x and 'C22' in x for x in res_w6['issues']),
            res_w6['issues'],
        )

        def broken_wave6_event(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'M18-METRIC-FACTS-EXPORT.md':
                return txt.replace(
                    '`M22.HrPayrollCostSummaryPublished`',
                    '`M22.HrPayrollCostSummaryPublished`, `M21.NonExistentPartnerEvent`',
                )
            return txt

        with patch.object(Path, 'read_text', broken_wave6_event):
            sym_w6 = vms._check_cross_contract_symmetry()
        self.assertTrue(
            any('M21.NonExistentPartnerEvent' in x for x in sym_w6),
            sym_w6,
        )

        # Verify Rule 4d also catches undeclared & unsymmetric hr.*.v1 events mapped to M22 (F-S21-L04).
        def broken_hr_event(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'M14-PRINCIPAL-ACCESS-DECISION.md':
                return txt.replace(
                    '`hr.employment.changed.v1`',
                    '`hr.employment.changed.v1`, `hr.undeclared_probe.v1`',
                )
            if p.name == 'M22-HRM-PAYROLL-EVENTS.md':
                return txt.replace(
                    '`M10` *(bật `m22_payroll_run_locked = true`',
                    '`M99` *(bật `m22_payroll_run_locked = true`',
                )
            return txt

        with patch.object(Path, 'read_text', broken_hr_event):
            sym_hr = vms._check_cross_contract_symmetry()
        self.assertTrue(
            any('hr.undeclared_probe.v1' in x for x in sym_hr),
            sym_hr,
        )
        self.assertTrue(
            any('hr.payroll.locked.v1' in x and 'M10' in x for x in sym_hr),
            sym_hr,
        )

    def test_wave6_step22_zero_slice_exemptions_and_slices_reverse_scan(self) -> None:
        import json
        from unittest.mock import patch

        self.assertEqual(vms.LEGACY_EXEMPT_SLICES, set())

        slice_files = sorted((vms.SPECS / 'slices').glob('SL*-*.md'))
        self.assertEqual(len(slice_files), 11, [p.name for p in slice_files])
        extracted_keys = [vms._extract_slice_key(p.name) for p in slice_files]
        self.assertEqual(
            extracted_keys,
            ['SL00', 'SL01', 'SL02', 'SL03', 'SL04', 'SL05', 'SL06', 'SL07A', 'SL07B', 'SL08', 'SL09-11'],
        )
        for spath in slice_files:
            res = vms.check_slice_file(
                spath,
                self.baseline_sha,
                strict_all=True,
                registered_gaps=self.real_gaps,
            )
            self.assertTrue(res['passed'], f'{spath.name}: {res}')
            self.assertEqual(res['bad_links'], [], spath.name)
            self.assertEqual(res['unregistered_open_gaps'], [], spath.name)
            self.assertEqual(res['inv27_erasure_issues'], [], spath.name)
            self.assertTrue(res['no_fake_pass'], spath.name)
            self.assertTrue(res['has_valid_test_matrix'], spath.name)

        original_read_text = Path.read_text

        def mutated_slice_manifest_and_readme(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave6_specs']['SL08'] = 'Not_Started'
                data['wave6_specs'].pop('SL09-11', None)
                data['wave6_specs'].pop('SL07A', None)
                return json.dumps(data, ensure_ascii=False, indent=2)
            if p.name == 'README.md' and p.parent.name == '02-specs':
                return txt.replace('](slices/SL06-WORK-EXTENSION-AUTOMATION-CORE.md)', '](slices/REMOVED.md)')
            return txt

        with patch.object(Path, 'read_text', mutated_slice_manifest_and_readme):
            res_sl = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_sl['passed'])
        self.assertTrue(
            any('wave6_specs[SL08] is Not_Started' in x for x in res_sl['issues']),
            res_sl['issues'],
        )
        self.assertTrue(
            any('SL09-11-HRM.md' in x and '(SL09-11)' in x for x in res_sl['issues']),
            res_sl['issues'],
        )
        self.assertTrue(
            any('SL07A-GROWTH-AI-PILOT.md' in x and '(SL07A)' in x for x in res_sl['issues']),
            res_sl['issues'],
        )
        self.assertTrue(
            any('slices/SL06-WORK-EXTENSION-AUTOMATION-CORE.md' in x for x in res_sl['issues']),
            res_sl['issues'],
        )

        # AUD-22B-H04 probes:
        # (a) Mutate SL01 status (Reviewed -> Draft) & SL06 status (Reviewed (Conditional) -> Draft) in 02-specs/README.md.
        def mutated_readme_slice_statuses(p: Path, *args, **kwargs) -> str:
            txt = original_read_text(p, *args, **kwargs)
            if p.name == 'README.md' and p.parent.name == '02-specs':
                txt = txt.replace(
                    '| **`Reviewed`** *(Nâng cấp `GM-06`',
                    '| **`Draft`** *(Nâng cấp `GM-06`',
                )
                txt = txt.replace(
                    '| **`Reviewed (Conditional)`** *(Chủ dự án ký duyệt `2026-12-16` theo `DEC-20261216-WAVE6-STEP22-GRILL-ME` — `UF-SL06-01`',
                    '| **`Draft`** *(Chủ dự án ký duyệt `2026-12-16` theo `DEC-20261216-WAVE6-STEP22-GRILL-ME` — `UF-SL06-01`',
                )
            return txt

        with patch.object(Path, 'read_text', mutated_readme_slice_statuses):
            res_st = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_st['passed'])
        self.assertTrue(
            any('02-specs/README.md row for SL01 does not report Reviewed' in x for x in res_st['issues']),
            res_st['issues'],
        )
        self.assertTrue(
            any('02-specs/README.md row for SL06 does not report Reviewed' in x for x in res_st['issues']),
            res_st['issues'],
        )

        # (b) Unrecognized slice filename on disk (e.g. SL05b-ROGUE.md) must not be silently skipped.
        original_glob = Path.glob

        def glob_with_rogue_slice(p: Path, pattern: str):
            items = list(original_glob(p, pattern))
            if p.name == 'slices' and pattern == 'SL*-*.md':
                items.append(p / 'SL05b-ROGUE.md')
            return iter(items)

        with patch.object(Path, 'glob', glob_with_rogue_slice):
            res_rogue = vms.check_cross_doc_consistency(self.baseline_sha)
        self.assertFalse(res_rogue['passed'])
        self.assertTrue(
            any('Unrecognized slice filename on disk: SL05b-ROGUE.md' in x for x in res_rogue['issues']),
            res_rogue['issues'],
        )

        # (c) verify_hrm_integration.has_fake_pass_cell must catch markdown-wrapped Pass/Passed/Verified.
        import verify_hrm_integration as vhi

        self.assertTrue(vhi.has_fake_pass_cell('| H-T01 | Test | `Pass` |'))
        self.assertTrue(vhi.has_fake_pass_cell('| H-T02 | Test | **Verified** |'))
        self.assertTrue(vhi.has_fake_pass_cell('| H-T03 | Test | _Passed_ |'))
        self.assertFalse(vhi.has_fake_pass_cell('| H-T04 | Test | `Not Run` |'))

    def test_rolling_wave_stage_gate_application_write_scope_controls(self) -> None:
        # 1. Documentation-Only (application_write_scope: null) stays valid without stage_gate_decision_ref.
        self.assertEqual(vms._validate_application_write_scope({'application_write_scope': None}), [])

        # 2. Signed SL00 Stage-Gate in live repo passes.
        live_manifest = vms.json.loads((vms.PLANNING / 'agent' / 'active-task.json').read_text(encoding='utf-8'))
        self.assertEqual(vms._validate_application_write_scope(live_manifest), [])

        # 3. Non-null application_write_scope WITHOUT stage_gate_decision_ref MUST fail.
        missing_ref = {
            'application_write_scope': ['crm-monorepo/package.json'],
        }
        issues_missing = vms._validate_application_write_scope(missing_ref)
        self.assertTrue(any('stage_gate_decision_ref is missing' in x for x in issues_missing), issues_missing)

        # 4. Unrestricted wildcard or out-of-monorepo path MUST fail.
        bad_scope = {
            'stage_gate_decision_ref': 'DEC-20261216-STAGE-GATE-SL00',
            'application_write_scope': ['crm-monorepo/**', '02-specs/**'],
        }
        issues_wild = vms._validate_application_write_scope(bad_scope)
        self.assertTrue(any('unrestricted wildcard' in x for x in issues_wild), issues_wild)
        self.assertTrue(any('must be scoped under crm-monorepo/' in x for x in issues_wild), issues_wild)

        # 5. Reference to an unsigned gate dossier MUST fail.
        with tempfile.TemporaryDirectory() as td:
            gates_dir = Path(td)
            (gates_dir / 'SL00-STAGE-GATE-20261216.md').write_text(
                "| **Quyết định Stage-Gate `SL00`** | `[ ]` **PHÊ DUYỆT `GO_FOR_SCOPED_IMPLEMENTATION`** |\n"
                "| **Mã Quyết định (`decision_ref`)** | `DEC-20261216-STAGE-GATE-SL00` |\n"
                "| **Người Phê duyệt & Ngày ký** | Chủ dự án: ________________________ • Ngày: `____-__-__` |\n",
                encoding='utf-8',
            )
            issues_unsigned = vms._validate_application_write_scope(
                {
                    'stage_gate_decision_ref': 'DEC-20261216-STAGE-GATE-SL00',
                    'application_write_scope': ['crm-monorepo/package.json'],
                },
                gates_dir=gates_dir,
            )
            self.assertTrue(any('does not have a checked [x]' in x for x in issues_unsigned), issues_unsigned)
            self.assertTrue(any('unsigned Project Owner' in x for x in issues_unsigned), issues_unsigned)

        # 6. Reference to HOLD_IN_DOCS_ONLY gate (SL01) MUST fail if trying to unlock code.
        issues_hold = vms._validate_application_write_scope(
            {
                'stage_gate_decision_ref': 'DEC-20261216-STAGE-GATE-SL01-HOLD',
                'application_write_scope': ['crm-monorepo/apps/api/src/modules/m16/**'],
            }
        )
        self.assertTrue(any('does not match' in x or 'does not have a checked [x]' in x for x in issues_hold), issues_hold)

    def test_slice_structure_and_user_flow_checks(self) -> None:
        sl01_path = vms.SPECS / 'slices' / 'SL01-INTERNAL-WORK.md'
        res_default = vms.check_slice_file(sl01_path, self.baseline_sha, registered_gaps=self.real_gaps)
        self.assertTrue(res_default['passed'])
        self.assertFalse(res_default['slice_structure_enforced'])
        self.assertIn('missing_slice_user_flow:UF-SL01-01', res_default['slice_structure_issues'])
        self.assertTrue(
            any(x.startswith('non_contiguous_slice_headings:') for x in res_default['slice_structure_issues']),
            res_default['slice_structure_issues'],
        )

        res_strict = vms.check_slice_file(
            sl01_path, self.baseline_sha, registered_gaps=self.real_gaps, require_slice_uf=True
        )
        self.assertFalse(res_strict['passed'])
        self.assertTrue(res_strict['slice_structure_enforced'])

        # Any non-exempt slice (e.g. SL02 copy missing UF-SL02-01 or skipping heading) MUST fail by default.
        with tempfile.TemporaryDirectory() as td:
            bad_slice = Path(td) / 'SL02-TEST-SLICE.md'
            bad_slice.write_text(
                f"# SL02 — Test\n\n## 1. Manifest\n\n- Baseline: `{self.baseline_sha}`\n"
                "- **Status:** `Reviewed`\n- **Approved_Scope:** Test\n- **Approved_By:** Owner\n"
                "- **Decision_Ref:** DEC-TEST\n- **Approved_At:** 2026-12-17\n\n"
                "## 2. Phạm vi\n\nScope.\n\n## 4. Luồng\n\nMissing UF and skipped heading 3.\n\n"
                "## 5. Test\n\n| Test | Status |\n|---|---|\n| T1 | Not Run |\n\n"
                "## 6. Danh sách Gate\n\nGate.\n",
                encoding='utf-8',
            )
            res_bad = vms.check_slice_file(bad_slice, self.baseline_sha, registered_gaps=self.real_gaps, root=Path(td))
            self.assertFalse(res_bad['passed'])
            self.assertIn('missing_slice_user_flow:UF-SL02-01', res_bad['slice_structure_issues'])
            self.assertIn('non_contiguous_slice_headings:[1, 2, 4, 5, 6]', res_bad['slice_structure_issues'])

    def test_verify_delivery_plan_scans_custom_dirs_and_is_readonly_by_default(self) -> None:
        import verify_delivery_plan as vdp

        with tempfile.TemporaryDirectory() as td:
            td_root = Path(td)
            (td_root / 'docs').mkdir()
            orphan = td_root / 'docs' / 'orphan.md'
            orphan.write_text('# Orphan\n', encoding='utf-8')
            (td_root / '99-archive').mkdir()
            (td_root / '99-archive' / 'old.md').write_text('# Old\n', encoding='utf-8')
            found = [p.relative_to(td_root).as_posix() for p in vdp.collect_active_markdown_files(td_root)]
            self.assertIn('docs/orphan.md', found)
            self.assertNotIn('99-archive/old.md', found)

        ev_path = vms.PLANNING / 'evidence' / 'package-validation.json'
        before = ev_path.read_bytes()
        res = vdp.run_validation(write_evidence=False)
        self.assertTrue(all(res['checks'].values()), res)
        self.assertFalse(res['evidence_written'])
        self.assertEqual(ev_path.read_bytes(), before)

    def test_inventory_module_status_and_scope_audit(self) -> None:
        import build_delivery_inventory as bdi

        manifest = bdi.load_active_task_manifest(vms.ROOT)
        self.assertIsNotNone(manifest)
        self.assertIn('Scoped Implementation In Progress', bdi.resolve_module_implementation_status('M14', manifest, vms.ROOT))
        self.assertIn('Scoped Implementation In Progress', bdi.resolve_module_implementation_status('M23', manifest, vms.ROOT))
        self.assertIn('Documentation-Only', bdi.resolve_module_implementation_status('M16', manifest, vms.ROOT))

        real_audit = bdi.audit_application_write_scope(vms.ROOT, manifest)
        self.assertTrue(real_audit['monorepo_present'])
        self.assertEqual(real_audit['out_of_scope_count'], 0, real_audit['out_of_scope_files'])

        with tempfile.TemporaryDirectory() as td:
            td_root = Path(td)
            ok_file = td_root / 'crm-monorepo' / 'apps' / 'api' / 'src' / 'modules' / 'm14' / 'ok.ts'
            bad_file = td_root / 'crm-monorepo' / 'apps' / 'api' / 'src' / 'modules' / 'm16' / 'forbidden.ts'
            ok_file.parent.mkdir(parents=True, exist_ok=True)
            bad_file.parent.mkdir(parents=True, exist_ok=True)
            ok_file.write_text('// ok\n', encoding='utf-8')
            bad_file.write_text('// forbidden SL01\n', encoding='utf-8')
            tmp_audit = bdi.audit_application_write_scope(td_root, manifest)
            self.assertEqual(tmp_audit['out_of_scope_count'], 1)
            self.assertEqual(tmp_audit['out_of_scope_files'], ['crm-monorepo/apps/api/src/modules/m16/forbidden.ts'])


if __name__ == '__main__':
    unittest.main()
