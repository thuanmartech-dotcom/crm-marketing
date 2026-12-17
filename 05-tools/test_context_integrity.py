"""Regression tests for documentation tooling only."""
import sys
import tempfile
from pathlib import Path
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import context_integrity as ci
import build_module_context as loader


class ContextIntegrityTests(unittest.TestCase):
    def test_unbound_telemetry_is_unknown(self):
        self.assertEqual(loader.check_session_tokens()['status'], 'UNKNOWN')

    def test_required_source_missing_is_error(self):
        original = Path.is_file
        with patch.object(Path, 'is_file', lambda p: False if p.name == 'INVARIANTS.md' else original(p)):
            self.assertTrue(any('INVARIANTS' in s for s in ci.context_issues()))

    def test_registry_detects_content_change(self):
        original = Path.read_bytes
        with patch.object(Path, 'read_bytes', lambda p: original(p) + b'changed' if p.name.startswith('M20-') else original(p)):
            self.assertTrue(any('Registry stale' in s for s in ci.context_issues()))

    def test_reaper_wrong_destination_is_error(self):
        original = Path.read_text
        def changed(p, *a, **kw):
            text = original(p, *a, **kw)
            if p.name.startswith('M19-DURABLE'):
                text = '\n'.join(line.replace('RETRY_WAITING', 'QUEUED') if 'Nhánh 7 (' in line else line
                                 for line in text.splitlines())
            return text
        with patch.object(Path, 'read_text', changed):
            self.assertTrue(any('branch 7' in s for s in ci.wave_guard_issues()))

    def test_receipt_rejects_packet_and_source_changes(self):
        with tempfile.TemporaryDirectory() as directory:
            packet = Path(directory) / 'context.md'
            packet.write_text('context', encoding='utf-8')
            ci.write_receipt(packet)
            self.assertEqual(ci.verify_receipt(packet), [])
            packet.write_text('tampered', encoding='utf-8')
            self.assertIn('Context packet changed', ci.verify_receipt(packet))
            original = Path.read_bytes
            with patch.object(Path, 'read_bytes', lambda p: original(p) + b'changed' if p.name == 'active-task.json' else original(p)):
                self.assertTrue(any('active-task.json' in s for s in ci.verify_receipt(packet)))

    def test_full_invariant_and_harvest(self):
        packet = loader.build_module_context_packet('M01')
        inv = next(item for item in loader.extract_extended_invariants() if item['id'] == 'INV-26')
        self.assertNotIn('...', inv['rule'])
        self.assertIn(inv['rule'], packet)
        import re
        count = int(re.search(r'Unnumbered rules liên quan \((\d+)\)', packet)[1])
        self.assertEqual(count, len(re.findall(r'  - `UNNUMBERED-', packet)))

    def test_wave_guard_inv27_aligned_repo_passes(self):
        self.assertEqual(ci.wave_guard_issues(), [])

    def test_inv27_mutated_m23_and_is_null_gate_caught_without_false_positives(self):
        original_read_text = Path.read_text

        def mutated_m23_single_shot(p, *a, **kw):
            text = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                lines = [
                    '   - `privacy_erasure_system_role` (chỉ scrub 1 lần `M16.Task_Submissions.privacy_redacted_at` ngoài `Legal_Hold` theo `ADR-004`).'
                    if '**`privacy_erasure_system_role`**' in ln
                    else ln
                    for ln in text.splitlines()
                ]
                return '\n'.join(lines) + '\n'
            return text

        with patch.object(Path, 'read_text', mutated_m23_single_shot):
            issues = ci.wave_guard_issues()
        self.assertTrue(any('M23-SYSTEM-ADMIN-SECURITY-OPS.md' in s and 'single-shot PII scrub' in s for s in issues), issues)
        self.assertTrue(any('M23-SYSTEM-ADMIN-SECURITY-OPS.md' in s and 'redacted_deletion_ledger_ids' in s for s in issues), issues)

        def mutated_m16_is_null(p, *a, **kw):
            text = original_read_text(p, *a, **kw)
            if p.name == 'M16-WORK-PROJECTS-TASK-CORE.md':
                return text.replace(
                    'cardinality(active_legal_hold_ids) = 0 AND NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])',
                    'cardinality(active_legal_hold_ids) = 0 AND privacy_redacted_at IS NULL',
                )
            return text

        with patch.object(Path, 'read_text', mutated_m16_is_null):
            issues_null = ci.wave_guard_issues()
        self.assertTrue(any('M16-WORK-PROJECTS-TASK-CORE.md' in s and 'privacy_redacted_at IS NULL gate' in s for s in issues_null), issues_null)

        # Valid prohibitions, deprecated replaced-design notes, and CR history quotes must pass.
        self.assertEqual(
            ci.find_inv27_erasure_issues('Cấm dùng khóa một lần `privacy_redacted_at IS NULL` trên `Task_Submissions`.', '02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md'),
            [],
        )
        self.assertEqual(
            ci.find_inv27_erasure_issues("Thiết kế cũ 'chỉ scrub 1 lần' (1-time scrub) đã bị loại bỏ.", '02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md'),
            [],
        )
        self.assertEqual(
            ci.find_inv27_erasure_issues("Mô tả lỗi gốc trước khi sửa: chỉ scrub 1 lần `M16.Task_Submissions`.", '02-specs/changes/CR-20261117-TEST.md'),
            [],
        )
        # Mixed clause: prior negation does NOT exempt an independent disallowed clause.
        mixed = ci.find_inv27_erasure_issues(
            'Cấm admin tự xóa; `privacy_erasure_system_role` chỉ scrub 1 lần `M16.Task_Submissions`.',
            '02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md',
        )
        self.assertTrue(len(mixed) >= 1, mixed)
        # Parenthetical prohibition following privacy_erasure_system_role (as in C02 L27) must pass.
        self.assertEqual(
            ci.find_inv27_erasure_issues(
                'dưới `privacy_erasure_system_role` theo `INV-27` (cấm dùng điều kiện `privacy_redacted_at IS NULL` làm khóa một lần).',
                '02-specs/contracts/M02-DEAL-WON-HANDOFF.md',
            ),
            [],
        )
        # Contrastive clause inside span (`cấm ... nhưng chỉ scrub 1 lần`) must still be caught.
        contrastive = ci.find_inv27_erasure_issues(
            '`privacy_erasure_system_role` cấm user thường xóa nhưng chỉ scrub 1 lần `Task_Submissions`.',
            '02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md',
        )
        self.assertTrue(len(contrastive) >= 1, contrastive)

    def test_wave2_not_started_and_undeclared_disk_file_caught(self):
        import json
        original_read_text = Path.read_text

        def mutated_manifest(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave2_specs']['M02'] = 'Not_Started'
                data['wave2_specs'].pop('C02', None)
                return json.dumps(data, ensure_ascii=False)
            return txt

        with patch.object(Path, 'read_text', mutated_manifest):
            issues = ci.context_issues(check_registry=False)
        self.assertTrue(any('wave2_specs[M02] is Not_Started' in s for s in issues), issues)
        self.assertTrue(any('Undeclared or Not_Started contract on disk' in s and 'C02' in s for s in issues), issues)

    def test_two_way_graph_filtering_scopes_contracts_and_adrs(self):
        with patch.object(loader, 'context_issues', lambda: []):
            packet_m09 = loader.build_module_context_packet('M09')
            packet_m10 = loader.build_module_context_packet('M10')
        self.assertIn('2-Way Graph Filtered', packet_m09)
        self.assertIn('02-specs/contracts/M08-START-AUTHORIZATION.md', packet_m09)
        self.assertIn('02-specs/contracts/M07-QUOTE-COMMITMENT.md', packet_m09)
        self.assertIn('01-architecture/decisions/ADR-002-', packet_m09)
        self.assertIn('01-architecture/decisions/ADR-004-', packet_m09)
        self.assertIn('01-architecture/decisions/ADR-005-', packet_m09)
        self.assertIn('01-architecture/decisions/ADR-007-', packet_m09)
        # M13 (Appointments) & M03 (Inbox) contracts and ADR-001/ADR-008 should be deferred for M09
        deferred_contract_lines = [
            ln for ln in packet_m09.splitlines()
            if ln.startswith('- **Contracts ngoài phạm vi trực tiếp')
        ]
        self.assertEqual(len(deferred_contract_lines), 1)
        self.assertIn('M13-APPOINTMENT-BOOKING-EVENTS.md', deferred_contract_lines[0])
        self.assertIn('M03-INBOX-TRIAGE-HANDOFF.md', deferred_contract_lines[0])
        deferred_adr_lines = [
            ln for ln in packet_m09.splitlines()
            if ln.startswith('- **ADRs ngoài phạm vi trực tiếp')
        ]
        self.assertEqual(len(deferred_adr_lines), 1)
        self.assertIn('ADR-001-', deferred_adr_lines[0])
        self.assertIn('ADR-008-', deferred_adr_lines[0])
        # M10 (Commissions) should defer ADR-006, ADR-007, ADR-008 and M01/M03/M13 contracts
        m10_deferred_adrs = [
            ln for ln in packet_m10.splitlines()
            if ln.startswith('- **ADRs ngoài phạm vi trực tiếp')
        ][0]
        self.assertIn('ADR-006-', m10_deferred_adrs)
        self.assertIn('ADR-007-', m10_deferred_adrs)
        self.assertIn('ADR-008-', m10_deferred_adrs)

    def test_rule1_c17_four_column_event_parser_and_agency_catalog_group(self):
        c17_path = ci.ROOT / '02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md'
        summary = loader.extract_contract_summary(c17_path)
        ev = next(e for e in summary['published_events'] if 'M17.MediaFundingStatusChanged' in e['event'])
        self.assertIn('media_funding_auth_id', ev['payload'])
        self.assertIn('M08', ev['consumers'])
        self.assertNotIn('Khi `Media_Funding_Authorizations`', ev['payload'])

        with tempfile.TemporaryDirectory() as tmp:
            mfile = Path(tmp) / 'M07-TEST.md'
            mfile.write_text(
                '### 4.2. Tables\n\n'
                '| Tên bảng | Phân loại | Cột | Khóa |\n'
                '|---|---|---|---|\n'
                '| `Service_Catalog_Versions` | `Nhóm B-Agency-Catalog` | `default_unit_cost` | `UNIQUE` |\n',
                encoding='utf-8',
            )
            ents = loader.extract_module_entities(mfile)
            self.assertEqual(ents[0]['group'], 'Nhóm B-Agency-Catalog')

    def test_rule2_and_rule3_manifest_duplicates_contract_approvals_and_status_sync(self):
        import verify_module_spec as vms
        dup_doc = (
            '# M07\n- **Module:** `M07`\n- **Status:** `Draft_Complete`\n'
            '## 1. Manifest\n- **Module:** `M07`\n- **Status:** `Draft_Complete`\n'
        )
        m_res = vms.check_manifest_metadata(dup_doc)
        self.assertFalse(m_res['manifest_approval_ok'])
        self.assertIn('Module', m_res['duplicate_manifest_keys'])
        self.assertIn('Status', m_res['duplicate_manifest_keys'])

        reviewed_contract_missing_app = (
            '# C07\n- **Contract ID:** `C07`\n- **Status:** `Reviewed`\n'
            '- **Approved_Scope:** `Wave 3`\n\n## 2. Schemas\n'
        )
        c_res = vms.check_contract_manifest_metadata(reviewed_contract_missing_app)
        self.assertFalse(c_res['manifest_approval_ok'])
        self.assertIn('Approved_By', c_res['missing_approval_fields'])
        self.assertIn('Decision_Ref', c_res['missing_approval_fields'])
        self.assertIn('Approved_At', c_res['missing_approval_fields'])

    def test_rule4_and_rule5_symmetry_and_m23_content_immutable_guards(self):
        import verify_module_spec as vms
        original_read_text = Path.read_text

        def mutated_c24(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M24-PRODUCTIVITY-CACHE-QUEUE.md':
                return txt + '\n| `M08.ContractActivated` | `Read_Model_Projections` (`BOGUS_PROJECTION_NAME`) |\n'
            return txt

        with patch.object(Path, 'read_text', mutated_c24):
            sym_issues = vms._check_cross_contract_symmetry()
        self.assertTrue(any('BOGUS_PROJECTION_NAME' in s for s in sym_issues), sym_issues)

        def mutated_m23_missing_quote_rev(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return txt.replace('M07.Quote_Revisions', 'M07.Removed_Table')
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_quote_rev):
            wg_issues = ci.wave_guard_issues()
        self.assertTrue(any('M07.Quote_Revisions' in s for s in wg_issues), wg_issues)

    def test_wave4_two_way_graph_filtering_and_m23_erasure_and_nhom_c_guards(self):
        with patch.object(loader, 'context_issues', lambda: []):
            packet_m15 = loader.build_module_context_packet('M15')
            packet_m11 = loader.build_module_context_packet('M11')
            packet_m12 = loader.build_module_context_packet('M12')
        self.assertIn('02-specs/contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md', packet_m15)
        self.assertIn('02-specs/contracts/M11-TICKET-SLA-EVENTS.md', packet_m11)
        self.assertIn('02-specs/contracts/M12-VOC-RECOVERY-CAPA-EVENTS.md', packet_m12)

        original_read_text = Path.read_text

        # Missing Wave 4 Nhóm A Content-Immutable table in M23/C20 must be caught
        def mutated_m23_missing_wave4_immutable(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return txt.replace('M12.Feedback_Entries', 'M12.Removed_Immutable')
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_wave4_immutable):
            wg_imm = ci.wave_guard_issues()
        self.assertTrue(any('M12.Feedback_Entries' in s for s in wg_imm), wg_imm)

        # Missing Wave 4 Nhóm C Append-Only exclusion in M23 must be caught
        def mutated_m23_missing_wave4_nhom_c(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return txt.replace('M11.Ticket_SLA_Ledger', 'M11.Removed_NhomC')
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_wave4_nhom_c):
            wg_nhom_c = ci.wave_guard_issues()
        self.assertTrue(any('Wave 4 Nhóm C exclusion M11.Ticket_SLA_Ledger' in s for s in wg_nhom_c), wg_nhom_c)

    def test_wave5_two_way_graph_filtering_and_m23_erasure_and_nhom_c_guards(self):
        with patch.object(loader, 'context_issues', lambda: []):
            packet_m04 = loader.build_module_context_packet('M04')
            packet_m05 = loader.build_module_context_packet('M05')
            packet_m06 = loader.build_module_context_packet('M06')
            packet_m18 = loader.build_module_context_packet('M18')
        self.assertIn('02-specs/contracts/M04-JOURNEY-ARBITRATION-EVENTS.md', packet_m04)
        self.assertIn('02-specs/contracts/M05-REFERRAL-LOYALTY-EVENTS.md', packet_m05)
        self.assertIn('02-specs/contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md', packet_m06)
        self.assertIn('02-specs/contracts/M18-METRIC-FACTS-EXPORT.md', packet_m18)

        original_read_text = Path.read_text

        # Missing Wave 5 Nhóm A Content-Immutable tables (M06.AI_Drafts, M18.Report_Snapshots) in M23 must be caught
        def mutated_m23_missing_wave5_immutable(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return txt.replace('M06.AI_Drafts', 'M06.Removed_Immutable').replace(
                    'M18.Report_Snapshots', 'M18.Removed_Immutable'
                )
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_wave5_immutable):
            wg_imm = ci.wave_guard_issues()
        self.assertTrue(any('M06.AI_Drafts' in s for s in wg_imm), wg_imm)
        self.assertTrue(any('M18.Report_Snapshots' in s for s in wg_imm), wg_imm)

        # Missing Wave 5 Nhóm C Append-Only exclusions in M23 must be caught
        def mutated_m23_missing_wave5_nhom_c(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return (
                    txt.replace('M04.Journey_Execution_Logs', 'M04.Removed_NhomC')
                    .replace('M05.Referral_Reward_Ledger', 'M05.Removed_NhomC')
                    .replace('M06.AI_Usage_And_Quota_Ledger', 'M06.Removed_NhomC')
                    .replace('M18.Metric_Facts', 'M18.Removed_NhomC')
                )
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_wave5_nhom_c):
            wg_nhom_c = ci.wave_guard_issues()
        for tbl in (
            'M04.Journey_Execution_Logs',
            'M05.Referral_Reward_Ledger',
            'M06.AI_Usage_And_Quota_Ledger',
            'M18.Metric_Facts',
        ):
            self.assertTrue(
                any(f'Wave 5 Nhóm C exclusion {tbl}' in s for s in wg_nhom_c),
                f'Missing guard for {tbl}: {wg_nhom_c}',
            )

    def test_wave6_master_v2_inventory_and_sync_baseline_readiness(self):
        import json
        import build_delivery_inventory as bdi
        import sync_master_baseline as smb

        req_records = json.loads((ci.ROOT / '03-planning/trace/requirements.json').read_text(encoding='utf-8'))['records']
        reg_map = {r['id']: {**r, 'occurrences': []} for r in req_records}
        hrm_matrix = json.loads((ci.ROOT / '03-planning/trace/hrm-trace.json').read_text(encoding='utf-8'))['feature_matrix']
        mods_22 = [{'id': f'M{i:02}'} for i in range(1, 23)]
        mods_24 = [{'id': f'M{i:02}'} for i in range(1, 25)]
        mods_20 = [{'id': f'M{i:02}'} for i in range(1, 21)]

        checks_v2_22 = bdi.evaluate_inventory_checks('2.0', mods_22, reg_map, hrm_matrix, 'sha', 'sha', [])
        self.assertTrue(all(checks_v2_22.values()), checks_v2_22)
        checks_v2_24 = bdi.evaluate_inventory_checks('2.0', mods_24, reg_map, hrm_matrix, 'sha', 'sha', [])
        self.assertTrue(all(checks_v2_24.values()), checks_v2_24)
        checks_v2_20 = bdi.evaluate_inventory_checks('2.0', mods_20, reg_map, hrm_matrix, 'sha', 'sha', [])
        self.assertFalse(checks_v2_20['module_count_matches_baseline'])

        # Ensure v2.0 does NOT silently disable M21/M22 checks when a required definition is missing
        reg_missing_m22 = dict(reg_map)
        reg_missing_m22['M22-F01'] = {'id': 'M22-F01', 'definition_lines': [], 'verification_status': 'Not Run', 'occurrences': []}
        checks_v2_missing_hrm = bdi.evaluate_inventory_checks('2.0', mods_24, reg_missing_m22, hrm_matrix, 'sha', 'sha', [])
        self.assertFalse(checks_v2_missing_hrm['hrm_namespaces_defined'])

        # Ensure sync_master_baseline includes active contracts & catalog, excludes historical archives/audits/WAVE-2..5,
        # and only rewrites Section 0 Sticky Wave Context in PROGRESS.md.
        target_rels = {p.relative_to(ci.ROOT).as_posix() for p in smb._candidate_markdown_targets(ci.ROOT)}
        self.assertIn('02-specs/contracts/M01-IDENTITY-PROFILE-EVENTS.md', target_rels)
        self.assertIn('02-specs/FUNCTION-CATALOG.md', target_rels)
        self.assertFalse(any(r.startswith('02-specs/changes/') for r in target_rels))
        self.assertFalse(any(r.startswith('03-planning/audits/') for r in target_rels))
        self.assertFalse(any(r.startswith('03-planning/research/') for r in target_rels))
        self.assertNotIn('03-planning/waves/WAVE-5-PLAN.md', target_rels)

        with tempfile.TemporaryDirectory() as tmp:
            fake_root = Path(tmp)
            prog = fake_root / '03-planning' / 'agent' / 'PROGRESS.md'
            prog.parent.mkdir(parents=True, exist_ok=True)
            prog.write_text(
                '# Progress\n## 0. Sticky Wave Context\n'
                '  - **Baseline:** Master v1.9 (`SHA-256: OLD_SHA_123`)\n'
                '  - Closed step note: preserved v1.9 (`SHA-256: OLD_SHA_123`)\n\n---\n\n'
                '## Historical Log\nOld snapshot: OLD_SHA_123\n',
                encoding='utf-8',
            )
            replaced, did_change = smb._replace_recorded_sha_in_doc(
                prog, 'OLD_SHA_123', 'NEW_SHA_456', fake_root, old_version='1.9', new_version='2.0'
            )
            self.assertTrue(did_change)
            self.assertIn('**Baseline:** Master v2.0 (`SHA-256: NEW_SHA_456`)', replaced)
            self.assertIn('Closed step note: preserved v1.9 (`SHA-256: OLD_SHA_123`)', replaced)
            self.assertIn('Old snapshot: OLD_SHA_123', replaced)

    def test_wave6_step21_m21_m22_rule5_erasure_and_nhom_c_guards(self):
        original_read_text = Path.read_text

        def mutated_m23_missing_wave6_immutable(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return txt.replace('M21.Partner_Report_Snapshots', 'M21.Removed_Immutable').replace(
                    'M22.Payslips', 'M22.Removed_Immutable'
                )
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_wave6_immutable):
            wg_imm = ci.wave_guard_issues()
        self.assertTrue(any('M21.Partner_Report_Snapshots' in s for s in wg_imm), wg_imm)
        self.assertTrue(any('M22.Payslips' in s for s in wg_imm), wg_imm)

        def mutated_m23_missing_wave6_nhom_c(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'M23-SYSTEM-ADMIN-SECURITY-OPS.md':
                return txt.replace('M21.Partner_Metric_Observations', 'M21.Removed_NhomC').replace(
                    'M22.Payroll_Lines', 'M22.Removed_NhomC'
                )
            return txt

        with patch.object(Path, 'read_text', mutated_m23_missing_wave6_nhom_c):
            wg_nhom_c = ci.wave_guard_issues()
        for tbl in ('M21.Partner_Metric_Observations', 'M22.Payroll_Lines'):
            self.assertTrue(
                any(f'Wave 6 Nhóm C exclusion {tbl}' in s for s in wg_nhom_c),
                f'Missing guard for {tbl}: {wg_nhom_c}',
            )

    def test_wave6_step22_slice_reverse_scan_caught(self):
        import json
        original_read_text = Path.read_text

        def mutated_slice_manifest(p, *a, **kw):
            txt = original_read_text(p, *a, **kw)
            if p.name == 'active-task.json':
                data = json.loads(txt)
                data['wave6_specs']['SL08'] = 'Not_Started'
                data['wave6_specs'].pop('SL09-11', None)
                data['wave6_specs'].pop('SL07B', None)
                return json.dumps(data, ensure_ascii=False, indent=2)
            return txt

        with patch.object(Path, 'read_text', mutated_slice_manifest):
            issues = ci.context_issues(check_registry=False)
        self.assertTrue(any('wave6_specs[SL08] is Not_Started' in s for s in issues), issues)
        self.assertTrue(any('Undeclared or Not_Started slice spec on disk: SL09-11-HRM.md (SL09-11)' in s for s in issues), issues)
        self.assertTrue(any('Undeclared or Not_Started slice spec on disk: SL07B-RAG-ADS-EXPORT-ADHOC.md (SL07B)' in s for s in issues), issues)

        original_glob = Path.glob

        def glob_with_rogue_slice(p: Path, pattern: str):
            items = list(original_glob(p, pattern))
            if p.name == 'slices' and pattern == 'SL*-*.md':
                items.append(p / 'SL05b-ROGUE.md')
            return iter(items)

        with patch.object(Path, 'glob', glob_with_rogue_slice):
            rogue_issues = ci.context_issues(check_registry=False)
        self.assertTrue(
            any('Unrecognized slice filename on disk: SL05b-ROGUE.md' in s for s in rogue_issues),
            rogue_issues,
        )


if __name__ == '__main__':
    unittest.main()
