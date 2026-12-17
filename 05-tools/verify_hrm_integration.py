"""Validate documentation integrity and HRM trace, never application behavior."""
from pathlib import Path
import argparse
import json, re, hashlib, sys
from datetime import datetime, timezone

sys.stdout.reconfigure(encoding='utf8')
root = Path(__file__).resolve().parents[1]
master = root / '00-master' / 'CRM_MASTER_BRD_SRS_HOP_NHAT.md'
specs = root / '02-specs'
planning = root / '03-planning'
archive = root / '99-archive'


def has_fake_pass_cell(doc_text: str) -> bool:
    """Detect bare pass/passed/verified table cells even when wrapped in markdown emphasis/backticks."""
    return any(
        cell.strip().strip('`*_ ').lower() in {'pass', 'passed', 'verified'}
        for line in doc_text.splitlines()
        if line.strip().startswith('|')
        for cell in line.strip().strip('|').split('|')
    )


def run_validation(write_evidence: bool = False) -> dict:
    text = master.read_text(encoding='utf8')
    ver_match = re.search(r'^Phiên bản\s+(\d+\.\d+(?:\.\d+)?)', text.lstrip('\ufeff'), re.M)
    detected_baseline = ver_match.group(1) if ver_match else '1.9'
    sha = hashlib.sha256(master.read_bytes()).hexdigest()
    records = {r['id']: r for r in json.loads((planning / 'trace' / 'requirements.json').read_text(encoding='utf8'))['records']}
    trace = json.loads((planning / 'trace' / 'hrm-trace.json').read_text(encoding='utf8'))

    prefixes = {'M22-F': 28, 'UC-H': 16, 'BR-H': 24, 'H-T': 48, 'H-NFR': 8, 'H-O': 10}
    expected = {f'{p}{i:02}' for p, end in prefixes.items() for i in range(1, end + 1)}
    checks = {
        'all_hrm_ids_defined_once': all(rid in records and len(records[rid]['definition_lines']) == 1 for rid in expected),
        'all_hrm_ids_owned_by_M22': all(records[rid]['owner'] == 'M22' for rid in expected),
        'feature_trace_covers_28': len(trace['feature_matrix']) == 28,
        'all_features_link_uc_rule_tests': all(r['use_cases'] and r['rules'] and r['tests'] for r in trace['feature_matrix']),
        'trace_references_resolve': all(ref in records for r in trace['feature_matrix'] for k in ['use_cases', 'rules', 'tests'] for ref in r[k]),
        'every_test_covered_by_feature': {t for r in trace['feature_matrix'] for t in r['tests']} == {f'H-T{i:02}' for i in range(1, 49)},
        'uc_rules_nfr_have_test_links': all(records[rid]['tests'] for rid in expected if rid.startswith(('UC-H', 'BR-H', 'H-NFR'))),
        'no_hrm_app_pass_claim': all(records[rid]['verification_status'] == 'Not Run' for rid in expected),
        'trace_hash_current': trace['source_sha256'] == sha,
        'manifest_hash_current': json.loads((planning / 'agent' / 'active-task.json').read_text(encoding='utf8'))['baseline_sha256'] == sha,
        'readme_hash_current': sha in (planning / 'README.md').read_text(encoding='utf8'),
        'archive_baseline_preserved': (archive / 'master-versions' / 'CRM_MASTER_v1.8_BEFORE_HRM_2026-10-18.md').exists(),
        'no_crcrlf': b'\r\r\n' not in master.read_bytes(),
    }
    source = (archive / 'legacy-working-drafts' / 'hrm_sections.md').read_text(encoding='utf8')
    parts = re.split(r'<!-- SECTION:([3456789A]) -->\s*', source)
    module = (specs / 'modules' / 'M22-HUMAN-RESOURCES.md').read_text(encoding='utf8')
    m22_expected_ids = expected | {'FR42'}
    checks['all_reviewed_sections_in_master'] = all(s.strip() in text for s in parts[2::2])
    checks['m22_module_upgraded_trace_complete'] = (
        sha in module
        and all(
            re.search(pat, module, re.M | re.I)
            for pat in (
                r'^##\s+1\.\s*Manifest\b',
                r'^##\s+2\.\s*Requirement\s+trace\b',
                r'^##\s+3\.\s*Hành\s+vi\b',
                r'^##\s+4\.\s*Data/API\b',
                r'^##\s+5\.\s*UI/operations\b',
                r'^##\s+6\.\s*Migration\b',
            )
        )
        and 'UF-M22-01' in module
        and all(re.search(rf'(?<![A-Za-z0-9_-]){re.escape(rid)}(?![A-Za-z0-9_-])', module) for rid in m22_expected_ids)
        and not has_fake_pass_cell(module)
    )
    sl09_11 = (specs / 'slices' / 'SL09-11-HRM.md').read_text(encoding='utf8')
    checks['sl09_11_slice_upgraded_trace_complete'] = (
        sha in sl09_11
        and all(
            re.search(pat, sl09_11, re.M | re.I)
            for pat in (
                r'^##\s+(?:\d+\.\s*)?Manifest\b',
                r'^##\s+(?:\d+\.\s*)?(?:Phạm\s+vi|Scope)\b',
                r'^##\s+(?:\d+\.\s*)?Luồng\b',
                r'^##\s+(?:\d+\.\s*)?Test\b',
                r'^##\s+(?:\d+\.\s*)?(?:Danh\s+sách\s+Gate|Gate|Gap)\b',
            )
        )
        and 'UF-SL09-11-01' in sl09_11
        and all(tok in sl09_11 for tok in ('SL09', 'SL10', 'SL11', 'HR-A', 'HR-B', 'HR-C', 'Not Run'))
        and all(re.search(rf'(?<![A-Za-z0-9_-]){re.escape(rid)}(?![A-Za-z0-9_-])', sl09_11) for rid in m22_expected_ids)
        and not has_fake_pass_cell(sl09_11)
    )
    checks['module_anchor_unique'] = text.count('<a id="module-m22"></a>') == 1

    result = {
        'checked_at': datetime.now(timezone.utc).isoformat(),
        'baseline': detected_baseline,
        'sha256': sha,
        'kind': 'documentation structural validation only',
        'counts': prefixes,
        'checks': checks,
        'evidence_written': write_evidence,
        'application_tests': 'Not Run',
        'limitations': [
            'Policy parameters, actual Excel data and physical schema remain unconfirmed.',
            'Legacy registry unresolved owners are preserved, not claimed fixed by M22.',
        ],
    }
    if write_evidence:
        (planning / 'evidence' / 'hrm-integration-validation.json').write_text(
            json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf8'
        )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    assert all(checks.values()), 'HRM validation failed'
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description='Validate M22 HRM documentation integrity and trace.')
    parser.add_argument(
        '--write-evidence',
        action='store_true',
        help='Write 03-planning/evidence/hrm-integration-validation.json (default is read-only).',
    )
    args = parser.parse_args()
    run_validation(write_evidence=args.write_evidence)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
