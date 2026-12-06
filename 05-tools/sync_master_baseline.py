"""Controlled baseline version & SHA-256 synchronization utility for Master upgrades.

Supports `crm-pm-governance` (`master-sync` mode).
- Default mode is `--dry-run`: inspects `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`,
  `03-planning/MASTER-DELTA-QUEUE.md`, `03-planning/agent/active-task.json`, and
  derived specs/templates without modifying any file.
- `--apply` requires explicit `--expected-old-sha`, `--new-version`, and
  `--confirm-approved-cr` to prevent accidental baseline hash rewrites.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parents[1]
MASTER = ROOT / '00-master' / 'CRM_MASTER_BRD_SRS_HOP_NHAT.md'
ACTIVE_TASK = ROOT / '03-planning' / 'agent' / 'active-task.json'
DELTA_QUEUE = ROOT / '03-planning' / 'MASTER-DELTA-QUEUE.md'


def _extract_master_version(text: str) -> str:
    m = re.search(r'^Phiên bản\s+(\d+\.\d+(?:\.\d+)?)', text, re.M)
    return m.group(1) if m else 'UNRESOLVED'


def _queued_deltas() -> list[str]:
    if not DELTA_QUEUE.is_file():
        return []
    queued: list[str] = []
    for line in DELTA_QUEUE.read_text(encoding='utf-8').splitlines():
        if line.strip().startswith('|') and 'Queued_For_Master_v2' in line:
            cells = [c.strip().strip('` ') for c in line.strip().strip('|').split('|')]
            if cells and cells[0].startswith('MDQ-'):
                queued.append(cells[0])
    return queued


def _candidate_markdown_targets(root: Path = ROOT) -> list[Path]:
    """Return active normative & coordination docs whose baseline SHA-256 updates on Master sync.

    Historical archived CRs (`02-specs/changes/archive/`), historical audits (`03-planning/audits/`),
    research dossiers (`03-planning/research/`), closed module completion plans (`03-planning/modules/`),
    and closed wave plans (`WAVE-2..5-PLAN.md`) are intentionally excluded to preserve point-in-time lineage.
    """
    targets: list[Path] = []
    for folder in (
        root / '02-specs' / 'modules',
        root / '02-specs' / 'contracts',
        root / '02-specs' / 'slices',
        root / '02-specs' / 'templates',
        root / '03-planning' / 'templates',
    ):
        if folder.is_dir():
            targets.extend(sorted(folder.glob('*.md')))
    waves_dir = root / '03-planning' / 'waves'
    if waves_dir.is_dir():
        for wp in sorted(waves_dir.glob('WAVE-*.md')):
            if re.match(r'^WAVE-(?:[6-9]|\d{2,})-PLAN\.md$', wp.name):
                targets.append(wp)
    for single in (
        root / 'README.md',
        root / '02-specs' / 'README.md',
        root / '02-specs' / 'FUNCTION-CATALOG.md',
        root / '03-planning' / 'DECOMPOSITION-PLAN.md',
        root / '03-planning' / 'README.md',
        root / '03-planning' / 'MASTER-DELTA-QUEUE.md',
        root / '03-planning' / 'agent' / 'PROGRESS.md',
        root / '.agents' / 'skills' / 'crm-ba-spec' / 'references' / 'change-proposal-template.md',
    ):
        if single.is_file():
            targets.append(single)
    return targets


def _rewrite_sha_line(line: str, old_sha: str, new_sha: str, old_version: str = '', new_version: str = '') -> str:
    updated = line.replace(old_sha, new_sha)
    if old_version and new_version and old_version != new_version:
        ov = re.escape(old_version)
        updated = re.sub(rf'(\bMaster\s+v?){ov}\b', rf'\g<1>{new_version}', updated)
        updated = re.sub(rf'(\bPhiên\s+bản\s+`?){ov}(`?)\b', rf'\g<1>{new_version}\g<2>', updated)
        updated = re.sub(rf'(`v){ov}(`)', rf'\g<1>{new_version}\g<2>', updated)
        updated = re.sub(rf'(\bv){ov}\b', rf'\g<1>{new_version}', updated)
    return updated


def _replace_recorded_sha_in_doc(
    path: Path,
    old_sha: str,
    new_sha: str,
    root: Path = ROOT,
    old_version: str = '',
    new_version: str = '',
) -> tuple[str, bool]:
    """Replace old_sha with new_sha; for PROGRESS.md only touch active Baseline line(s) in Section 0."""
    txt = path.read_text(encoding='utf-8')
    if old_sha not in txt:
        return txt, False
    if path.resolve() == (root / '03-planning' / 'agent' / 'PROGRESS.md').resolve():
        sep_match = re.search(r'^---\s*$', txt, re.M)
        head = txt[:sep_match.start()] if sep_match else txt
        tail = txt[sep_match.start():] if sep_match else ''
        if old_sha not in head:
            return txt, False
        changed_any = False
        rebuilt_head: list[str] = []
        for ln in head.splitlines(keepends=True):
            if old_sha in ln and re.match(r'^\s*(?:[-*]\s+)?(?:\*\*)?Baseline\b', ln):
                rebuilt_head.append(_rewrite_sha_line(ln, old_sha, new_sha, old_version, new_version))
                changed_any = True
            else:
                rebuilt_head.append(ln)
        if not changed_any:
            return txt, False
        return ''.join(rebuilt_head) + tail, True

    changed_doc = False
    out_lines: list[str] = []
    for ln in txt.splitlines(keepends=True):
        if old_sha in ln:
            out_lines.append(_rewrite_sha_line(ln, old_sha, new_sha, old_version, new_version))
            changed_doc = True
        else:
            out_lines.append(ln)
    return ''.join(out_lines), changed_doc


def main() -> int:
    parser = argparse.ArgumentParser(description='Inspect or synchronize Master baseline SHA-256 across active specs.')
    parser.add_argument('--dry-run', action='store_true', help='Inspect current Master SHA-256 and impacted files without writing.')
    parser.add_argument('--apply', action='store_true', help='Apply SHA-256 & version update after Master has been approved & updated.')
    parser.add_argument('--expected-old-sha', help='Current baseline_sha256 in active-task.json (required with --apply).')
    parser.add_argument('--new-version', help='New Master version string, e.g. 2.0 (required with --apply).')
    parser.add_argument('--confirm-approved-cr', help='Approved Change Proposal ID authorizing Master sync (required with --apply).')
    args = parser.parse_args()

    master_bytes = MASTER.read_bytes()
    master_sha = hashlib.sha256(master_bytes).hexdigest()
    master_version = _extract_master_version(master_bytes.decode('utf-8-sig'))
    manifest = json.loads(ACTIVE_TASK.read_text(encoding='utf-8'))
    recorded_sha = manifest.get('baseline_sha256', '')
    recorded_version = manifest.get('baseline_version', '')
    queued = _queued_deltas()

    candidates = _candidate_markdown_targets()
    files_with_recorded_sha = [
        str(p.relative_to(ROOT))
        for p in candidates
        if recorded_sha and _replace_recorded_sha_in_doc(p, recorded_sha, '__PROBE__', ROOT)[1]
    ]

    if not args.apply:
        print(json.dumps({
            'mode': 'dry-run',
            'master_file': str(MASTER.relative_to(ROOT)),
            'master_detected_version': master_version,
            'master_current_sha256': master_sha,
            'active_task_recorded_version': recorded_version,
            'active_task_recorded_sha256': recorded_sha,
            'master_matches_active_task': master_sha == recorded_sha,
            'queued_master_deltas_count': len(queued),
            'queued_master_deltas': queued,
            'files_referencing_recorded_sha_count': len(files_with_recorded_sha),
            'files_referencing_recorded_sha': files_with_recorded_sha,
        }, ensure_ascii=False, indent=2))
        return 0

    if not (args.expected_old_sha and args.new_version and args.confirm_approved_cr):
        print(json.dumps({
            'error': '--apply requires --expected-old-sha, --new-version, and --confirm-approved-cr',
        }, ensure_ascii=False, indent=2))
        return 1

    if args.expected_old_sha != recorded_sha:
        print(json.dumps({
            'error': 'expected-old-sha does not match active-task.json baseline_sha256',
            'expected_old_sha': args.expected_old_sha,
            'recorded_sha': recorded_sha,
        }, ensure_ascii=False, indent=2))
        return 1

    if master_sha == recorded_sha:
        print(json.dumps({
            'error': 'Master file SHA-256 has not changed; refusing no-op hash rewrite.',
            'master_sha256': master_sha,
        }, ensure_ascii=False, indent=2))
        return 1

    updated_files: list[str] = []
    for p in candidates:
        new_txt, changed = _replace_recorded_sha_in_doc(
            p,
            recorded_sha,
            master_sha,
            ROOT,
            old_version=recorded_version,
            new_version=args.new_version,
        )
        if changed:
            p.write_text(new_txt, encoding='utf-8')
            updated_files.append(str(p.relative_to(ROOT)))

    manifest['baseline_version'] = args.new_version
    manifest['baseline_sha256'] = master_sha
    ACTIVE_TASK.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    updated_files.append(str(ACTIVE_TASK.relative_to(ROOT)))

    print(json.dumps({
        'mode': 'applied',
        'approved_cr': args.confirm_approved_cr,
        'old_sha256': recorded_sha,
        'new_sha256': master_sha,
        'new_version': args.new_version,
        'updated_files_count': len(updated_files),
        'updated_files': updated_files,
        'next_required_commands': [
            'python 05-tools/build_delivery_inventory.py',
            'python 05-tools/build_module_context.py --build-registry',
            'python 05-tools/verify_delivery_plan.py',
            'python 05-tools/verify_hrm_integration.py',
            'python 05-tools/verify_module_spec.py',
        ],
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
