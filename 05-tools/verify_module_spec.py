"""Analyze & traceability check for 02-specs/ modules, slices, contracts, changes, and skills.
Artifact checks only; never executes or certifies application code.
"""
from pathlib import Path
import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone

sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, str(Path(__file__).resolve().parent))
from context_integrity import SLICE_KEY_RE, context_issues, find_inv27_erasure_issues, wave_guard_issues  # noqa: E402
from build_module_context import check_session_tokens  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
MASTER = ROOT / '00-master' / 'CRM_MASTER_BRD_SRS_HOP_NHAT.md'
SPECS = ROOT / '02-specs'
PLANNING = ROOT / '03-planning'
SKILLS = ROOT / '.agents' / 'skills'

# Keep only un-decomposed baseline / prior-wave specs exempt until their scheduled upgrade wave.
# Wave 6 Step 21 cleared all 3 module exemption sets (`24/24` modules standardized).
LEGACY_EXEMPT_MODULES: set[str] = set()

# Wave 6 Step 22 Batch 22B cleared all slice exemptions (`11/11` slices standardized: SL00..SL11).
LEGACY_EXEMPT_SLICES: set[str] = set()

# Pre-upgrade slice awaiting OpenSpec CR-* to normalize heading numbers (`## 1..## 7`) and add `UF-SL01-01`.
# Enforced as hard error on all other slices (10/11 + any new slice), or on all slices with `--require-slice-uf`.
PRE_UF_SLICES: set[str] = {'SL01-INTERNAL-WORK.md'}


def _extract_slice_key(filename: str) -> str | None:
    m = SLICE_KEY_RE.match(filename)
    return m.group(1) if m else None

# Pre-existing module specs authored before the mandatory 2-tier User Flow (`UF-Mxx-*`) gate.
# Cleared to empty set in Wave 6 Step 21 (`24/24` modules have UF-Mxx-*).
PRE_USER_FLOW_MODULES: set[str] = set()

# Pre-existing module specs authored before the BA v2 practical governance gate.
# Cleared to empty set in Wave 6 Step 21 (`24/24` modules pass BA v2).
PRE_BA_V2_MODULES: set[str] = set()

REQUIRED_MODULE_SECTIONS = [
    ('manifest', r'^##\s+(?:\d+\.\s*)?Manifest\b'),
    ('requirement_trace', r'^##\s+(?:\d+\.\s*)?Requirement\s+trace\b'),
    ('hanh_vi', r'^##\s+(?:\d+\.\s*)?Hành\s+vi\b'),
    ('data_api', r'^##\s+(?:\d+\.\s*)?Data/API\b'),
    ('ui_operations', r'^##\s+(?:\d+\.\s*)?UI/operations\b'),
    ('migration_gate', r'^##\s+(?:\d+\.\s*)?Migration\b'),
]

REQUIRED_SLICE_SECTIONS = [
    ('manifest', r'^##\s+(?:\d+\.\s*)?Manifest\b'),
    ('scope', r'^##\s+(?:\d+\.\s*)?(?:Phạm\s+vi|Scope)\b'),
    ('flow', r'^##\s+(?:\d+\.\s*)?Luồng\b'),
    ('test_matrix', r'^##\s+(?:\d+\.\s*)?Test\b'),
    ('gates_gaps', r'^##\s+(?:\d+\.\s*)?(?:Danh\s+sách\s+Gate|Gate|Gap)\b'),
]

REQUIRED_CONTRACT_PARTS = [
    'Meaning', 'Actor/scope', 'Preconditions', 'Input', 'Output',
    'Errors', 'Concurrency', 'Idempotency', 'Transaction',
    'Compatibility', 'Audit/privacy', 'Tests',
]

REQUIRED_BEHAVIOR_SUBPARTS = [
    ('muc_tieu', r'^\s*-\s+\*\*Mục tiêu\s*&\s*Phạm vi\b'),
    ('tac_nhan', r'^\s*-\s+\*\*Tác nhân\s*&\s*Kích hoạt\b'),
    ('tien_dieu_kien', r'^\s*-\s+\*\*Tiền điều kiện\b'),
    ('mo_ta', r'^\s*-\s+\*\*Mô tả Nghiệp vụ\b'),
    ('dong_thoi', r'^\s*-\s+\*\*(?:Xử lý\s+)?Đồng thời\b'),
    ('ears', r'^\s*-\s+\*\*(?:Ngoại lệ\s*&\s*)?Quy tắc Hành vi\b'),
]

REQUIRED_APPROVAL_FIELDS = (
    'Approved_Scope',
    'Approved_By',
    'Decision_Ref',
    'Approved_At',
)

REQUIRED_ENVELOPE_FIELDS = (
    'event_id',
    'event_type',
    'schema_version',
    'tenant_id',
    'occurred_at',
    'correlation_id',
)

FORBIDDEN_IMMUTABLE_COLS = ('updated_at', 'updated_by', 'row_version', 'archived_at')
GAP_ID_TOKEN_RE = re.compile(r'\b(?:GAP-[A-Z0-9-]+|W-O\d{2}|P-O\d{2}|H-O\d{2}|O\d{2})\b')
PLACEHOLDER_VALUE_RE = re.compile(
    r'^(?:điền\b.*|tbd\b.*|todo\b.*|\.{3}|<[^>]+>|-\s*|\s*|n/a\s*\(draft\)|n/a)$',
    re.I,
)


def _display_path(path: Path, root: Path = ROOT) -> str:
    try:
        return str(path.resolve().relative_to(root.resolve()))
    except ValueError:
        return str(path)


def strip_html_comments(text: str) -> str:
    return re.sub(r'<!--.*?-->', '', text, flags=re.S)


def extract_section(text: str, start_heading_re: str, level: int = 2) -> str:
    normalized = text.replace('\r\n', '\n')
    m = re.search(start_heading_re, normalized, re.M | re.I)
    if not m:
        return ''
    line_start = normalized.rfind('\n', 0, m.start()) + 1
    rest = normalized[line_start:]
    lines = rest.splitlines()
    out = [lines[0]]
    stop_higher = re.compile(rf'^#{{1,{level}}}\s+')
    in_fence = False
    for line in lines[1:]:
        if re.match(r'^\s*`{3,}', line):
            in_fence = not in_fence
        elif (not in_fence) and stop_higher.match(line):
            break
        out.append(line)
    return '\n'.join(out)


def _split_md_row(line: str) -> list[str]:
    s = line.strip()
    if s.startswith('|'):
        s = s[1:]
    if s.endswith('|') and not s.endswith('\\|'):
        s = s[:-1]
    return [c.strip() for c in re.split(r'(?<!\\)\|', s)]


def iter_markdown_tables(section_text: str) -> list[tuple[list[str], list[list[str]]]]:
    tables: list[tuple[list[str], list[list[str]]]] = []
    lines = section_text.replace('\r\n', '\n').splitlines()
    in_fence = False
    i = 0
    while i < len(lines):
        stripped = lines[i].strip()
        if re.match(r'^`{3,}', stripped):
            in_fence = not in_fence
            i += 1
            continue
        if in_fence:
            i += 1
            continue
        if (
            stripped.startswith('|')
            and i + 1 < len(lines)
            and re.match(r'^\|[\s:-]+(?:\|[\s:-]+)*\|?$', lines[i + 1].strip())
        ):
            headers = _split_md_row(lines[i])
            data_rows: list[list[str]] = []
            j = i + 2
            while j < len(lines):
                row_s = lines[j].strip()
                if not row_s.startswith('|') or re.match(r'^\|[\s:-]+(?:\|[\s:-]+)*\|?$', row_s):
                    break
                data_rows.append(_split_md_row(lines[j]))
                j += 1
            tables.append((headers, data_rows))
            i = j
            continue
        i += 1
    return tables


def _is_placeholder(val: str) -> bool:
    cleaned = val.strip().strip('`*"\' ').strip()
    return bool(PLACEHOLDER_VALUE_RE.match(cleaned))


def _normalize_status_bucket(val: str | None) -> str:
    if not val:
        return ''
    cleaned = re.sub(r'[*`"\']', '', val).strip()
    if re.match(r'^Reviewed\b', cleaned, re.I):
        return 'Reviewed'
    if re.match(r'^Ready\b', cleaned, re.I):
        return 'Ready'
    if re.match(r'^Draft_Complete\b', cleaned, re.I):
        return 'Draft_Complete'
    if re.match(r'^Draft\b', cleaned, re.I):
        return 'Draft'
    return cleaned.split()[0] if cleaned else ''


def _find_duplicate_bullet_keys(section_text: str) -> list[str]:
    counts: dict[str, str] = {}
    dups: list[str] = []
    in_fence = False
    for line in section_text.replace('\r\n', '\n').splitlines():
        if re.match(r'^\s*`{3,}', line):
            in_fence = not in_fence
            continue
        if in_fence or line.strip().startswith('|'):
            continue
        m = re.match(r'^\s*-\s+\*\*([^*:\n]+):\*\*', line)
        if m:
            raw_key = m.group(1).strip()
            norm_key = re.sub(r'\s+', ' ', raw_key.lower())
            if norm_key in counts and raw_key not in dups:
                dups.append(raw_key)
            else:
                counts[norm_key] = raw_key
    return dups


def check_manifest_metadata(text: str) -> dict:
    """Validate Manifest Status, duplicate keys, and Approved_* fields when Reviewed/Ready."""
    manifest_sec = extract_section(text, r'^##\s+(?:\d+\.\s*)?Manifest\b', level=2)
    preamble = text.replace('\r\n', '\n')
    first_h2 = re.search(r'^##\s+', preamble, re.M)
    top_block = preamble[:first_h2.start()] if first_h2 else ''
    scan_sec = (top_block + '\n' + manifest_sec).strip() if manifest_sec else top_block

    duplicate_keys = _find_duplicate_bullet_keys(scan_sec)

    status_val = None
    m_bullet = re.search(r'(?im)^\s*-\s+\*\*Status:\*\*\s*(.+)$', scan_sec)
    if m_bullet:
        status_val = m_bullet.group(1).strip()
    else:
        for _, rows in iter_markdown_tables(manifest_sec):
            for row in rows:
                if len(row) >= 2 and re.sub(r'[*` ]', '', row[0]).lower() == 'status':
                    status_val = row[1].strip()
                    break
            if status_val is not None:
                break

    has_status = bool(status_val and not _is_placeholder(status_val))
    status_bucket = _normalize_status_bucket(status_val)
    is_approved_status = status_bucket in {'Reviewed', 'Ready'}

    fields_found: dict[str, str] = {}
    for field in REQUIRED_APPROVAL_FIELDS:
        fb = re.search(rf'(?im)^\s*-\s+\*\*{re.escape(field)}:\*\*\s*(.+)$', scan_sec)
        if fb:
            fields_found[field] = fb.group(1).strip()
            continue
        for _, rows in iter_markdown_tables(manifest_sec):
            for row in rows:
                if len(row) >= 2 and re.sub(r'[*` ]', '', row[0]).lower() == field.lower():
                    fields_found[field] = row[1].strip()
                    break
            if field in fields_found:
                break

    missing_or_empty_approval: list[str] = []
    if is_approved_status:
        for field in REQUIRED_APPROVAL_FIELDS:
            val = fields_found.get(field, '')
            if not val or _is_placeholder(val):
                missing_or_empty_approval.append(field)

    approval_ok = has_status and (not missing_or_empty_approval) and (not duplicate_keys)
    return {
        'has_status': has_status,
        'status_value': status_val,
        'status_bucket': status_bucket,
        'is_approved_status': is_approved_status,
        'missing_approval_fields': missing_or_empty_approval,
        'duplicate_manifest_keys': duplicate_keys,
        'manifest_approval_ok': approval_ok,
    }


def check_contract_manifest_metadata(text: str) -> dict:
    """Validate Contract preamble Status/Trạng thái, duplicate keys, and Approved_* when Reviewed/Ready."""
    normalized = text.replace('\r\n', '\n')
    sec2_m = re.search(r'^##\s+2\b', normalized, re.M)
    header_sec = normalized[:sec2_m.start()] if sec2_m else normalized
    duplicate_keys = _find_duplicate_bullet_keys(header_sec)

    m_status = re.search(
        r'(?im)^\s*-\s+\*\*(?:Status|Trạng\s+thái|Phạm\s+vi\s*&\s*Trạng\s+thái):\*\*\s*(.+)$',
        header_sec,
    )
    status_val = m_status.group(1).strip() if m_status else None
    has_status = bool(status_val and not _is_placeholder(status_val))
    status_bucket = _normalize_status_bucket(status_val)
    is_approved_status = status_bucket in {'Reviewed', 'Ready'}

    fields_found: dict[str, str] = {}
    for field in REQUIRED_APPROVAL_FIELDS:
        fb = re.search(rf'(?im)^\s*-\s+\*\*{re.escape(field)}:\*\*\s*(.+)$', header_sec)
        if fb:
            fields_found[field] = fb.group(1).strip()

    missing_or_empty_approval: list[str] = []
    if is_approved_status:
        for field in REQUIRED_APPROVAL_FIELDS:
            val = fields_found.get(field, '')
            if not val or _is_placeholder(val):
                missing_or_empty_approval.append(field)

    approval_ok = has_status and (not missing_or_empty_approval) and (not duplicate_keys)
    return {
        'has_status': has_status,
        'status_value': status_val,
        'status_bucket': status_bucket,
        'is_approved_status': is_approved_status,
        'missing_approval_fields': missing_or_empty_approval,
        'duplicate_manifest_keys': duplicate_keys,
        'manifest_approval_ok': approval_ok,
    }


def check_markdown_basics(path: Path) -> tuple[bool, list[str], bool]:
    text = path.read_text(encoding='utf-8')
    fences_balanced = (len(re.findall(r'^`{3,}', text, re.M)) % 2) == 0
    bad_links: list[str] = []
    for href in re.findall(r'\]\(([^)]+)\)', text):
        if href.startswith(('http://', 'https://', '#')):
            continue
        target = (path.parent / href.split('#')[0]).resolve()
        if not target.exists():
            bad_links.append(href)
    fake_pass = False
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped.startswith('|') or re.match(r'^\|[\s:-]+\|$', stripped):
            continue
        cells = [c.strip().strip('`*_ ').lower() for c in stripped.strip('|').split('|')]
        if any(c in {'pass', 'passed', 'verified'} for c in cells):
            fake_pass = True
            break
    return fences_balanced, bad_links, not fake_pass


def load_owned_ids_by_module(req_path: Path | None = None) -> dict[str, list[str]]:
    path = req_path or (PLANNING / 'trace' / 'requirements.json')
    if not path.exists():
        return {}
    records = json.loads(path.read_text(encoding='utf-8')).get('records', [])
    by_owner: dict[str, list[str]] = {}
    for rec in records:
        owner = rec.get('owner')
        if owner and re.match(r'^M\d{2}$', owner):
            by_owner.setdefault(owner, []).append(rec['id'])
    return {k: sorted(set(v)) for k, v in by_owner.items()}


def load_required_functions_by_module(
    catalog_path: Path | None = None,
    req_path: Path | None = None,
) -> dict[str, list[str]]:
    """Collect Mxx-Fyy (and W-F01..14 for M16) per module from FUNCTION-CATALOG.md and requirements.json."""
    by_mod: dict[str, set[str]] = {}
    cat = catalog_path or (SPECS / 'FUNCTION-CATALOG.md')
    if cat.exists():
        current_mod: str | None = None
        for line in cat.read_text(encoding='utf-8').splitlines():
            m_head = re.match(r'^##\s+(M\d{2})\b', line)
            if m_head:
                current_mod = m_head.group(1)
                continue
            if current_mod:
                m_row = re.match(r'^\|\s*\*\*(M\d{2}-F\d{2}|W-F\d{2})\*\*', line)
                if m_row:
                    by_mod.setdefault(current_mod, set()).add(m_row.group(1))
    owned = load_owned_ids_by_module(req_path)
    for mod, ids in owned.items():
        for rid in ids:
            if re.match(r'^(?:M\d{2}-F\d{2}|W-F\d{2})$', rid):
                by_mod.setdefault(mod, set()).add(rid)
    return {k: sorted(v) for k, v in by_mod.items()}


def load_registered_gap_ids(gaps_path: Path | None = None) -> set[str]:
    path = gaps_path or (PLANNING / 'GAPS.md')
    if not path.exists():
        return set()
    clean = strip_html_comments(path.read_text(encoding='utf-8'))
    ids: set[str] = set()
    for _, rows in iter_markdown_tables(clean):
        for row in rows:
            if row:
                ids.update(GAP_ID_TOKEN_RE.findall(row[0]))
    return ids


def find_unregistered_open_gaps(text: str, registered_gaps: set[str]) -> list[str]:
    """Ensure every [OPEN-GAP: ...] tag (outside comments/fences) resolves to registered GAPS.md IDs."""
    clean = strip_html_comments(text)
    lines = []
    in_fence = False
    for line in clean.replace('\r\n', '\n').splitlines():
        if re.match(r'^\s*`{3,}', line):
            in_fence = not in_fence
            continue
        if not in_fence:
            lines.append(line)
    body = '\n'.join(lines)
    # Ignore literal backticked rubric placeholder `[OPEN-GAP]` (no ID),
    # while still validating every concrete `[OPEN-GAP: ...]` tag even inside inline code ticks.
    body_no_inline = re.sub(r'`\[OPEN-GAP\]`', '', body)

    bad: list[str] = []
    for m in re.finditer(r'\[OPEN-GAP(?::([^\]]*))?\]', body_no_inline):
        inner = (m.group(1) or '').strip()
        if not inner:
            bad.append(m.group(0))
            continue
        # Expand any GAP-05..07 or W-O01..04 range inside [OPEN-GAP: ...]
        expanded = re.sub(
            r'(GAP-|W-O|P-O|H-O|O)(\d{2})(?:\.\.|–)(\d{2})',
            lambda rm: ', '.join(
                f'{rm.group(1)}{n:0{len(rm.group(2))}d}'
                for n in range(int(rm.group(2)), int(rm.group(3)) + 1)
            ) if int(rm.group(2)) <= int(rm.group(3)) else rm.group(0),
            inner,
        )
        tokens = GAP_ID_TOKEN_RE.findall(expanded)
        if not tokens:
            bad.append(m.group(0))
            continue
        for tok in tokens:
            if tok not in registered_gaps:
                bad.append(tok)
    return sorted(set(bad))


def missing_owned_ids(mod_id: str, combined_text: str, owned_map: dict[str, list[str]]) -> list[str]:
    ids = owned_map.get(mod_id, [])
    return [
        rid for rid in ids
        if not re.search(rf'(?<![A-Za-z0-9_-]){re.escape(rid)}(?![A-Za-z0-9_-])', combined_text)
    ]


def expand_test_tokens(cell: str) -> tuple[list[str], bool]:
    """Return (expanded_test_ids, has_valid_na_or_gap) from a Requirement trace Test cell or 6.2 Mã Test cell."""
    had_na = bool(re.search(r'\bN/A\b', cell, re.I))
    had_gap = bool(re.search(r'\[OPEN-GAP:', cell))

    work = re.sub(r'\[OPEN-GAP(?::[^\]]*)?\]', ' ', cell)
    work = re.sub(r'\*\([^)]*\)\*', ' ', work)
    work = re.sub(r'\bN/A\b\s*(?:\([^)]*\))?', ' ', work, flags=re.I)
    work = work.replace('`', '')

    # Same-prefix ranges e.g. SL01-T01..SL01-T11
    def _rep_same(m: re.Match) -> str:
        prefix, s_num, e_num = m.group(1), m.group(2), m.group(3)
        start, end = int(s_num), int(e_num)
        if start <= end and (end - start) <= 200:
            width = max(len(s_num), len(e_num))
            return ' '.join(f'{prefix}{n:0{width}d}' for n in range(start, end + 1))
        return m.group(0)

    work = re.sub(r'([A-Z](?:[A-Z0-9-]*[A-Z-])?)(\d+)(?:\.\.|–)\1(\d+)', _rep_same, work)

    # Short-end ranges e.g. W-T01..40, ONFR01..06, M14-AC01..03
    def _rep_short(m: re.Match) -> str:
        prefix, s_num, e_num = m.group(1), m.group(2), m.group(3)
        start, end = int(s_num), int(e_num)
        if start <= end and (end - start) <= 200:
            width = max(len(s_num), len(e_num))
            return ' '.join(f'{prefix}{n:0{width}d}' for n in range(start, end + 1))
        return m.group(0)

    work = re.sub(r'([A-Z](?:[A-Z0-9-]*[A-Z-])?)(\d+)(?:\.\.|–)(\d+)', _rep_short, work)

    # Slash shorthand e.g. W-T01/02/07/29/36 or H-T35/40/41
    def _rep_slash(m: re.Match) -> str:
        prefix, nums = m.group(1), m.group(2)
        return ' '.join(f'{prefix}{n}' for n in nums.split('/'))

    work = re.sub(r'([A-Z](?:[A-Z0-9-]*[A-Z-])?)(\d+(?:/\d+)+)', _rep_slash, work)

    tokens = [
        tok for tok in re.findall(r'\b[A-Z](?:[A-Z0-9-]*[A-Z-])?\d+[A-Z0-9-]*\b', work)
        if not re.match(r'^(?:M\d{2}|ADR-\d+|SL\d{2}|L\d+|P[012]|Q\d+|GAP-[A-Z0-9-]+|W-O\d{2}|P-O\d{2}|H-O\d{2}|O\d{2})$', tok)
    ]
    return tokens, (had_na or had_gap)


def load_known_contract_surface(specs_dir: Path | None = None) -> dict[str, set[str]]:
    """Collect published events, contract port names, and owned tables per contracted module."""
    sdir = specs_dir or SPECS
    known: dict[str, set[str]] = {}
    contract_dir = sdir / 'contracts'
    if contract_dir.exists():
        for cpath in contract_dir.glob('*.md'):
            mod = cpath.name.split('-')[0]
            txt = cpath.read_text(encoding='utf-8')
            syms = set(re.findall(rf'\b{re.escape(mod)}\.([A-Z][A-Za-z0-9_]+)\b', txt))
            for h in re.findall(r'^###\s+2\.\d+.*', txt, re.M):
                for tok in re.findall(r'`([A-Z][A-Za-z0-9_]+)`', h):
                    syms.add(tok)
                    base = re.sub(r'(?:Input|Output|Decision|Result|Note|Ack)$', '', tok)
                    if base:
                        syms.add(base)
            known.setdefault(mod, set()).update(syms)
    module_dir = sdir / 'modules'
    if module_dir.exists():
        for mpath in module_dir.glob('*.md'):
            mod = mpath.name.split('-')[0]
            if mod in known:
                txt = mpath.read_text(encoding='utf-8')
                syms = set(re.findall(r'\|\s*(?:\d+\s*\|\s*)?`([A-Z][A-Za-z0-9_]+)`', txt))
                known[mod].update(syms)
    return known


def find_unknown_cross_module_refs(mod_id: str | None, text: str, known_surface: dict[str, set[str]]) -> list[str]:
    if not mod_id:
        return []
    unknown: set[str] = set()
    for target_mod, sym in re.findall(r'`(M\d{2})\.([A-Z][A-Za-z0-9_]+)`', text):
        if target_mod != mod_id and target_mod in known_surface:
            if sym not in known_surface[target_mod]:
                unknown.add(f'{target_mod}.{sym}')
    return sorted(unknown)


def _check_cross_contract_symmetry(strict_wave4: bool = False, strict_wave5: bool = False) -> list[str]:
    """Rule 4 (GM3-09 / AUD-W3-M09 / Wave 4 / Wave 5): Cross-contract enum & event consumer symmetry checks."""
    issues: list[str] = []
    contracts_dir = SPECS / 'contracts'
    modules_dir = SPECS / 'modules'
    if not contracts_dir.is_dir():
        return issues

    # 4a. C16 CreateTaskByBusinessKey source_module & target_resource_type symmetry.
    c16_path = contracts_dir / 'M16-TASK-CORE-COMMANDS.md'
    if c16_path.is_file():
        c16_txt = c16_path.read_text(encoding='utf-8')
        sm_match = re.search(r'"source_module"\s*:\s*"([^"]+)"', c16_txt)
        allowed_source_mods = set(re.findall(r'\bM\d{2}\b', sm_match.group(1))) if sm_match else set()
        if allowed_source_mods:
            for folder in (modules_dir, contracts_dir):
                if not folder.is_dir():
                    continue
                for p in sorted(folder.glob('M*-*.md')):
                    mod_m = re.match(r'^(M\d{2})-', p.name)
                    if not mod_m:
                        continue
                    mod_id = mod_m.group(1)
                    if mod_id in {'M16', 'M24'}:
                        continue
                    txt = p.read_text(encoding='utf-8')
                    if 'C16.CreateTaskByBusinessKey' in txt or re.search(
                        rf'source_module["\']?\s*[:=]\s*["\']{re.escape(mod_id)}["\']', txt
                    ):
                        if mod_id not in allowed_source_mods:
                            issues.append(
                                f'{p.name}: invokes C16.CreateTaskByBusinessKey with {mod_id}, '
                                f'but {mod_id} is missing from C16 source_module enum'
                            )

    # 4b. C20 vs C23 SEC03 owner_resource_type symmetry.
    c20_path = contracts_dir / 'M20-SUPPRESSION-PRIVACY-GATE.md'
    c23_path = contracts_dir / 'M23-PLATFORM-GOVERNANCE-OUTBOX.md'
    if c20_path.is_file() and c23_path.is_file():
        c20_txt = c20_path.read_text(encoding='utf-8')
        c23_txt = c23_path.read_text(encoding='utf-8')
        c20_ort = re.findall(r'"EvaluateAssetDownloadPrivacyGateInput"\s*:\s*\{.*?"owner_resource_type"\s*:\s*"([^"]+)"', c20_txt, re.S)
        c23_reg = re.findall(r'"RegisterAssetVersionInput"\s*:\s*\{.*?"owner_resource_type"\s*:\s*"([^"]+)"', c23_txt, re.S)
        c23_dl = re.findall(r'"DownloadGatewayStep3Input"\s*:\s*\{.*?"owner_resource_type"\s*:\s*"([^"]+)"', c23_txt, re.S)
        tok_re = re.compile(r'\b[A-Z][A-Z0-9_]{2,}\b')
        ignore_toks = {'NN', 'C14', 'C20'}
        if c20_ort and c23_dl:
            s_c20 = set(tok_re.findall(c20_ort[0].split('—')[0])) - ignore_toks
            s_c23_dl = set(tok_re.findall(c23_dl[0].split('—')[0])) - ignore_toks
            diff_dl = sorted(s_c20 ^ s_c23_dl)
            if diff_dl:
                issues.append(f'C20 vs C23 DownloadGatewayStep3Input owner_resource_type mismatch: {diff_dl}')
            if c23_reg:
                s_c23_reg = set(tok_re.findall(c23_reg[0].split('—')[0])) - ignore_toks
                missing_reg = sorted(s_c20 - s_c23_reg)
                if missing_reg:
                    issues.append(f'C23 RegisterAssetVersionInput owner_resource_type missing C20 tokens: {missing_reg}')

    # 4c. C24 vs M24 Read_Model_Projections enum symmetry.
    m24_path = modules_dir / 'M24-PERFORMANCE-AND-PRODUCTIVITY.md'
    c24_path = contracts_dir / 'M24-PRODUCTIVITY-CACHE-QUEUE.md'
    if m24_path.is_file() and c24_path.is_file():
        m24_txt = m24_path.read_text(encoding='utf-8')
        c24_txt = c24_path.read_text(encoding='utf-8')
        proj_row = next(
            (ln for ln in m24_txt.splitlines() if ln.lstrip().startswith('|') and '`Read_Model_Projections`' in ln and 'projection_name' in ln),
            '',
        )
        if proj_row:
            m_enum = re.search(r'projection_name.*?\(`([^`]+)`\)', proj_row)
            if m_enum:
                allowed_proj = {t.strip() for t in re.split(r'\\?\|', m_enum.group(1)) if t.strip()}
                for m_ref in re.finditer(r'`Read_Model_Projections`\s*\(`([^`]+)`\)', c24_txt):
                    used_proj = {t.strip() for t in re.split(r'\\?\|', m_ref.group(1)) if re.match(r'^[A-Z0-9_]+$', t.strip())}
                    bad_proj = sorted(used_proj - allowed_proj)
                    if bad_proj:
                        issues.append(f'C24 references unknown M24 Read_Model_Projections enum(s): {bad_proj}')

    # 4d. Wave 3, Wave 4, Wave 5 & Wave 6 Published vs Subscribed event existence & consumer-list symmetry across contracts.
    wave3_mods = {'M07', 'M08', 'M09', 'M10', 'M17'}
    wave4_mods = {'M15', 'M11', 'M12'}
    wave5_mods = {'M04', 'M05', 'M06', 'M18'}
    wave6_mods = {'M21', 'M22'}
    enforce_full_wave4 = strict_wave4
    enforce_full_wave5 = strict_wave5
    enforce_full_wave6 = False
    manifest_for_sym = PLANNING / 'agent' / 'active-task.json'
    if manifest_for_sym.exists():
        try:
            sym_manifest = json.loads(manifest_for_sym.read_text(encoding='utf-8'))
            if not enforce_full_wave4:
                w4_map = sym_manifest.get('wave4_specs', {})
                if any(
                    str(w4_map.get(k, '')).startswith(('Reviewed', 'Ready'))
                    for k in ('M15', 'C15', 'M11', 'C11', 'M12', 'C12')
                ):
                    enforce_full_wave4 = True
            if not enforce_full_wave5:
                w5_map = sym_manifest.get('wave5_specs', {})
                if any(
                    str(w5_map.get(k, '')).startswith(('Reviewed', 'Ready'))
                    for k in ('M04', 'C04', 'M05', 'C05', 'M06', 'C06', 'M18', 'C18')
                ):
                    enforce_full_wave5 = True
            w6_map = sym_manifest.get('wave6_specs', {})
            if any(
                str(w6_map.get(k, '')) not in {'', 'Not_Started'}
                for k in ('M21', 'C21', 'M22', 'C22')
            ):
                enforce_full_wave6 = True
        except Exception:
            pass
    ev_pat = re.compile(r'\b(M\d{2})\.([A-Za-z0-9_]+)\b|\b(hr\.[a-z0-9_.]+\.v\d+)\b')

    def _iter_events(text_val: str) -> list[tuple[str, str]]:
        found: list[tuple[str, str]] = []
        for m_ev in ev_pat.finditer(text_val):
            if m_ev.group(1) and m_ev.group(2):
                found.append((m_ev.group(1), f'{m_ev.group(1)}.{m_ev.group(2)}'))
            elif m_ev.group(3):
                found.append(('M22', m_ev.group(3)))
        return found

    pub_consumers: dict[str, str] = {}
    for cp in sorted(contracts_dir.glob('M*-*.md')):
        txt = cp.read_text(encoding='utf-8').replace('\r\n', '\n')
        sec32 = re.search(r'^### 3\.2\..*?(?=^### 3\.3\.|^## 4\.|\Z)', txt, re.M | re.S)
        sec33 = re.search(r'^### 3\.3\..*?(?=^## 4\.|\Z)', txt, re.M | re.S)
        c_override: dict[str, str] = {}
        if sec33 and re.search(r'Ma\s+trận\s+Consumer', sec33.group(0), re.I):
            for headers, rows in iter_markdown_tables(sec33.group(0)):
                for row in rows:
                    if len(row) >= 2:
                        for _, ev in _iter_events(row[0]):
                            c_override[ev] = row[1]
        if sec32:
            for headers, rows in iter_markdown_tables(sec32.group(0)):
                con_idx = next((i for i, h in enumerate(headers) if re.search(r'consumer|tiêu\s*thụ', h, re.I)), -1)
                for row in rows:
                    if not row:
                        continue
                    ev_col = 1 if (row[0].isdigit() and len(row) >= 2) else 0
                    for _, ev in _iter_events(row[ev_col]):
                        c_txt = row[con_idx] if (0 <= con_idx < len(row)) else c_override.get(ev, ' | '.join(row[ev_col + 1:]))
                        pub_consumers[ev] = pub_consumers.get(ev, '') + ' ' + c_txt

    for cp in sorted(contracts_dir.glob('M*-*.md')):
        mod_m = re.match(r'^(M\d{2})-', cp.name)
        if not mod_m:
            continue
        sub_mod = mod_m.group(1)
        txt = cp.read_text(encoding='utf-8').replace('\r\n', '\n')
        sec33 = re.search(r'^### 3\.3\..*?(?=^## 4\.|\Z)', txt, re.M | re.S)
        sec4 = re.search(r'^## 4\.\s+.*?(?:Subscribed\s+Events|Tiêu\s+thụ).*?(?=^## 5\.|\Z)', txt, re.M | re.S | re.I)
        sub_sec = sec4 if (sec33 and re.search(r'Ma\s+trận\s+Consumer', sec33.group(0), re.I) and sec4) else sec33
        if not sub_sec:
            continue
        for _, rows in iter_markdown_tables(sub_sec.group(0)):
            for row in rows:
                if not row:
                    continue
                ev_col = 1 if (row[0].isdigit() and len(row) >= 2) else 0
                cell0 = row[ev_col]
                for prod_mod, full_ev in _iter_events(cell0):
                    if prod_mod == sub_mod:
                        continue
                    in_wave3_scope = (sub_mod in wave3_mods) or (prod_mod in wave3_mods)
                    in_wave4_intra = (sub_mod in wave4_mods) and (prod_mod in wave4_mods)
                    in_wave4_full = enforce_full_wave4 and ((sub_mod in wave4_mods) or (prod_mod in wave4_mods))
                    in_wave5_intra = (sub_mod in wave5_mods) and (prod_mod in wave5_mods)
                    in_wave5_full = enforce_full_wave5 and ((sub_mod in wave5_mods) or (prod_mod in wave5_mods))
                    in_wave6_intra = (sub_mod in wave6_mods) and (prod_mod in wave6_mods)
                    in_wave6_full = enforce_full_wave6 and ((sub_mod in wave6_mods) or (prod_mod in wave6_mods))
                    if not (in_wave3_scope or in_wave4_intra or in_wave4_full or in_wave5_intra or in_wave5_full or in_wave6_intra or in_wave6_full):
                        continue
                    prod_contract_exists = any(contracts_dir.glob(f'{prod_mod}-*.md'))
                    if not prod_contract_exists:
                        continue
                    if full_ev not in pub_consumers:
                        issues.append(f'{cp.name}: subscribes to undeclared event {full_ev}')
                        continue
                    declared_c = pub_consumers[full_ev]
                    has_wildcard = bool(re.search(r'M01[–-]M24|Toàn\s+bộ|Domain\s+nguồn|Mọi\s+consumer', declared_c, re.I))
                    if not has_wildcard and not re.search(rf'\b{re.escape(sub_mod)}\b', declared_c):
                        issues.append(
                            f'{cp.name} ({sub_mod}) subscribes to {full_ev}, '
                            f'but {prod_mod} contract does not list {sub_mod} as consumer'
                        )
    return issues


STAGE_GATE_DECISION_REF_RE = re.compile(r'^DEC-\d{8}-STAGE-GATE-SL[0-9A-Z-]+$')


def _validate_application_write_scope(manifest: dict, gates_dir: Path | None = None) -> list[str]:
    """Validate Rolling-Wave Stage-Gate authorization whenever application_write_scope is non-null."""
    scope = manifest.get('application_write_scope')
    if scope is None:
        return []

    issues: list[str] = []
    if not isinstance(scope, list) or not scope:
        issues.append(
            'active-task.json application_write_scope must be null in Documentation-Only phase '
            'or a non-empty whitelist array backed by a signed stage_gate_decision_ref'
        )
        return issues

    for idx, entry in enumerate(scope):
        if not isinstance(entry, str) or not entry.strip():
            issues.append(f'active-task.json application_write_scope[{idx}] must be a non-empty string path pattern')
            continue
        cleaned = entry.strip()
        if not cleaned.startswith('crm-monorepo/'):
            issues.append(
                f'active-task.json application_write_scope[{idx}] ({cleaned}) must be scoped under crm-monorepo/'
            )
        if cleaned in ('crm-monorepo/**', 'crm-monorepo/*', 'crm-monorepo/'):
            issues.append(
                f'active-task.json application_write_scope[{idx}] ({cleaned}) must not grant unrestricted wildcard write scope'
            )

    raw_ref = manifest.get('stage_gate_decision_ref')
    if not isinstance(raw_ref, str) or not raw_ref.strip():
        issues.append(
            'active-task.json application_write_scope is non-null but stage_gate_decision_ref is missing or empty'
        )
        return issues

    refs = [tok.strip() for tok in re.split(r'[;,]', raw_ref) if tok.strip()]
    if not refs:
        issues.append('active-task.json stage_gate_decision_ref contains no valid decision reference')
        return issues

    gdir = gates_dir if gates_dir is not None else (PLANNING / 'gates')
    gate_files = sorted(gdir.glob('*STAGE-GATE*.md')) if gdir.exists() else []
    gate_texts = [(gf, gf.read_text(encoding='utf-8')) for gf in gate_files]

    for ref in refs:
        if not STAGE_GATE_DECISION_REF_RE.match(ref):
            issues.append(
                f'active-task.json stage_gate_decision_ref ({ref}) does not match DEC-YYYYMMDD-STAGE-GATE-SLxx format'
            )
            continue
        matched_file = None
        matched_text = ''
        for gf, txt in gate_texts:
            if ref in txt:
                matched_file = gf
                matched_text = txt
                break
        if matched_file is None:
            issues.append(
                f'active-task.json stage_gate_decision_ref ({ref}) not found in any signed gate dossier under 03-planning/gates/'
            )
            continue
        has_checked_go = bool(
            re.search(
                r'`?\[[xX]\]`?\s*\*\*PHÊ\s+DUYỆT\s+`(?:GO_FOR_SCOPED_IMPLEMENTATION|PRE-AUTHORIZED CONDITIONAL GO)`',
                matched_text,
            )
        )
        if not has_checked_go:
            issues.append(
                f'Gate dossier {matched_file.name} for {ref} does not have a checked [x] GO_FOR_SCOPED_IMPLEMENTATION approval'
            )
        signer_row = re.search(r'^\|\s*\*\*Người Phê duyệt & Ngày ký\*\*[^\n]*$', matched_text, re.M)
        if not signer_row or '____-__-__' in signer_row.group(0) or '________' in signer_row.group(0):
            issues.append(
                f'Gate dossier {matched_file.name} for {ref} still has an unsigned Project Owner / date placeholder'
            )
    return issues


def check_cross_doc_consistency(baseline_sha: str, strict_wave4: bool = False, strict_wave5: bool = False) -> dict:
    """Check manifest status sync and cross-document semantic invariants (W1-01..W1-05, GM3-09, Wave 4 & Wave 5)."""
    issues: list[str] = (
        context_issues()
        + wave_guard_issues()
        + _check_cross_contract_symmetry(strict_wave4=strict_wave4, strict_wave5=strict_wave5)
    )
    manifest_path = PLANNING / 'agent' / 'active-task.json'
    plan_path = PLANNING / 'DECOMPOSITION-PLAN.md'
    specs_readme_path = SPECS / 'README.md'

    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        if manifest.get('baseline_sha256') != baseline_sha:
            issues.append(
                f"active-task.json baseline_sha256 does not match Master v{manifest.get('baseline_version', '1.9')}"
            )
        next_actions_joined = ' '.join(manifest.get('next_actions', []))
        if 'M01-M20' in next_actions_joined and 'Wave 2' not in next_actions_joined:
            issues.append('active-task.json next_actions contains stale M01-M20 text after Wave 1')
        issues.extend(_validate_application_write_scope(manifest))

        wave1_specs = manifest.get('wave1_specs', {})
        plan_txt = plan_path.read_text(encoding='utf-8') if plan_path.exists() else ''
        readme_txt = specs_readme_path.read_text(encoding='utf-8') if specs_readme_path.exists() else ''
        declared_active_keys: dict[str, str] = {}
        if not wave1_specs:
            issues.append('active-task.json missing wave1_specs status map')
        else:
            for key, status_val in wave1_specs.items():
                declared_active_keys[key] = status_val
                if status_val != 'Reviewed':
                    issues.append(f'wave1_specs[{key}] expected Reviewed, got {status_val}')
                folder_w1 = 'contracts' if key.startswith('C') else ('slices' if key.startswith('SL') else 'modules')
                prefix_w1 = 'M' + key[1:] if key.startswith('C') else key
                matches_w1 = sorted((SPECS / folder_w1).glob(prefix_w1 + '-*.md'))
                if matches_w1:
                    disk_txt = strip_html_comments(matches_w1[0].read_text(encoding='utf-8'))
                    disk_meta = check_contract_manifest_metadata(disk_txt) if key.startswith('C') else check_manifest_metadata(disk_txt)
                    if disk_meta['status_bucket'] != _normalize_status_bucket(status_val):
                        issues.append(
                            f'{matches_w1[0].name} Status on disk ({disk_meta["status_value"]}) '
                            f'does not match wave1_specs[{key}]={status_val}'
                        )
                if key.startswith('M') and f'`{key}`' in plan_txt:
                    row_match = re.search(rf'\|\s*`{re.escape(key)}[^`]*`\s*[^\n]*\n', plan_txt)
                    if row_match and ('Reviewed' not in row_match.group(0)):
                        issues.append(f'DECOMPOSITION-PLAN.md row for {key} does not report Reviewed')
                if key.startswith('M') and readme_txt:
                    row_match = re.search(rf'\|\s*{re.escape(key)}\s*\|[^\n]+\n', readme_txt)
                    if row_match and ('Reviewed' not in row_match.group(0)):
                        issues.append(f'02-specs/README.md row for {key} does not report Reviewed')
                elif key.startswith('SL') and readme_txt and matches_w1:
                    fname_w1 = matches_w1[0].name
                    if f'](slices/{fname_w1})' not in readme_txt:
                        issues.append(f'02-specs/README.md missing markdown link to slices/{fname_w1} for {key}')
                    else:
                        row_match_sl = re.search(
                            rf'^\|[^\n]*\]\(slices/{re.escape(fname_w1)}\)[^\n]*$',
                            readme_txt,
                            re.M,
                        )
                        if row_match_sl and ('Reviewed' not in row_match_sl.group(0)):
                            issues.append(f'02-specs/README.md row for {key} does not report Reviewed')

        for wave_field in ('wave2_specs', 'wave3_specs', 'wave4_specs', 'wave5_specs', 'wave6_specs'):
            wave_map = manifest.get(wave_field, {})
            if not isinstance(wave_map, dict):
                continue
            for key, status_val in wave_map.items():
                folder = 'contracts' if key.startswith('C') else ('slices' if key.startswith('SL') else 'modules')
                prefix = 'M' + key[1:] if key.startswith('C') else key
                matches = sorted((SPECS / folder).glob(prefix + '-*.md'))
                if status_val == 'Not_Started':
                    exempt_set = LEGACY_EXEMPT_SLICES if key.startswith('SL') else LEGACY_EXEMPT_MODULES
                    non_legacy = [m for m in matches if m.name not in exempt_set]
                    if non_legacy:
                        issues.append(f'{wave_field}[{key}] is Not_Started but {non_legacy[0].name} exists on disk')
                    continue

                declared_active_keys[key] = status_val
                if not matches:
                    issues.append(f'{wave_field}[{key}]={status_val} but no file matches 02-specs/{folder}/{prefix}-*.md')
                    continue

                fname = matches[0].name
                expected_bucket = _normalize_status_bucket(str(status_val))
                disk_txt = strip_html_comments(matches[0].read_text(encoding='utf-8'))
                disk_meta = check_contract_manifest_metadata(disk_txt) if key.startswith('C') else check_manifest_metadata(disk_txt)
                if disk_meta['status_bucket'] != expected_bucket:
                    issues.append(
                        f'{fname} Status on disk ({disk_meta["status_value"]}) '
                        f'does not match {wave_field}[{key}]={status_val}'
                    )
                expected_tok = (
                    'Reviewed' if str(status_val).startswith('Reviewed')
                    else ('Ready' if str(status_val).startswith('Ready') else 'Draft_Complete')
                )
                if key.startswith('M'):
                    row_plan = re.search(rf'\|\s*`{re.escape(key)}[^`]*`\s*[^\n]*\n', plan_txt) if plan_txt else None
                    if row_plan:
                        if expected_tok not in row_plan.group(0):
                            issues.append(f'DECOMPOSITION-PLAN.md row for {key} does not report {expected_tok}')
                        if f'](../02-specs/modules/{fname})' not in row_plan.group(0):
                            issues.append(f'DECOMPOSITION-PLAN.md row for {key} missing markdown link to {fname}')
                    row_readme = re.search(rf'\|\s*{re.escape(key)}\s*\|[^\n]+\n', readme_txt) if readme_txt else None
                    if row_readme:
                        if expected_tok not in row_readme.group(0):
                            issues.append(f'02-specs/README.md row for {key} does not report {expected_tok}')
                        if f'](modules/{fname})' not in row_readme.group(0):
                            issues.append(f'02-specs/README.md row for {key} missing markdown link to modules/{fname}')
                elif key.startswith('C'):
                    if readme_txt:
                        if f'](contracts/{fname})' not in readme_txt:
                            issues.append(f'02-specs/README.md missing markdown link to contracts/{fname} for {key}')
                        c_badge = re.search(rf'\(`?{re.escape(key)}`?\s*—\s*([^)]+)\)', readme_txt)
                        if c_badge and _normalize_status_bucket(c_badge.group(1)) != expected_bucket:
                            issues.append(
                                f'02-specs/README.md contract status badge for {key} ({c_badge.group(1)}) '
                                f'does not match {wave_field}[{key}]={status_val}'
                            )
                    if plan_txt:
                        if fname not in plan_txt:
                            issues.append(f'DECOMPOSITION-PLAN.md missing contract reference {fname} for {key}')
                        mod_for_c = 'M' + key[1:]
                        row_plan_c = re.search(rf'\|\s*\d+\s*\|[^|]*\|\s*`{re.escape(mod_for_c)}`[^\n]*\n', plan_txt)
                        if row_plan_c and f'](../02-specs/contracts/{fname})' not in row_plan_c.group(0):
                            issues.append(f'DECOMPOSITION-PLAN.md row for {mod_for_c} missing contract link to {fname}')
                elif key.startswith('SL'):
                    if readme_txt:
                        if f'](slices/{fname})' not in readme_txt:
                            issues.append(f'02-specs/README.md missing markdown link to slices/{fname} for {key}')
                        else:
                            row_readme_sl = re.search(
                                rf'^\|[^\n]*\]\(slices/{re.escape(fname)}\)[^\n]*$',
                                readme_txt,
                                re.M,
                            )
                            if row_readme_sl and expected_tok not in row_readme_sl.group(0):
                                issues.append(f'02-specs/README.md row for {key} does not report {expected_tok}')

        for mpath in sorted((SPECS / 'modules').glob('M*-*.md')):
            if mpath.name in LEGACY_EXEMPT_MODULES:
                continue
            mod_key = mpath.name.split('-')[0]
            if mod_key not in declared_active_keys:
                issues.append(f'Module spec {mpath.name} on disk missing active status in active-task.json ({mod_key})')
            if readme_txt and f'](modules/{mpath.name})' not in readme_txt:
                issues.append(f'02-specs/README.md missing link to modules/{mpath.name}')
            if plan_txt and mpath.name not in plan_txt:
                issues.append(f'DECOMPOSITION-PLAN.md missing reference to {mpath.name}')

        for cpath in sorted((SPECS / 'contracts').glob('M*-*.md')):
            mod_part = cpath.name.split('-')[0]
            if not re.match(r'^M\d{2}$', mod_part):
                continue
            con_key = 'C' + mod_part[1:]
            if con_key not in declared_active_keys:
                issues.append(f'Contract {cpath.name} on disk missing active status in active-task.json ({con_key})')
            if readme_txt and f'](contracts/{cpath.name})' not in readme_txt:
                issues.append(f'02-specs/README.md missing link to contracts/{cpath.name}')

        for spath in sorted((SPECS / 'slices').glob('SL*-*.md')):
            if spath.name in LEGACY_EXEMPT_SLICES:
                continue
            sl_key = _extract_slice_key(spath.name)
            if not sl_key:
                issues.append(f'Unrecognized slice filename on disk: {spath.name}')
                continue
            if sl_key not in declared_active_keys:
                issues.append(f'Slice spec {spath.name} on disk missing active status in active-task.json ({sl_key})')
            if readme_txt and f'](slices/{spath.name})' not in readme_txt:
                issues.append(f'02-specs/README.md missing link to slices/{spath.name}')

    # INV-27 / W1-01 single-shot erasure checks and cross-doc privacy_erasure_system_role
    # alignment are enforced in wave_guard_issues() (`context_integrity.py`).

    m19_path = SPECS / 'modules' / 'M19-INTEGRATION-ADAPTERS-OUTBOX.md'
    c19_path = SPECS / 'contracts' / 'M19-DURABLE-INGEST-OUTBOX.md'
    adr005_path = ROOT / '01-architecture' / 'decisions' / 'ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md'
    for p in (m19_path, c19_path, adr005_path):
        if p.exists():
            txt = p.read_text(encoding='utf-8')
            if 'lease_token' not in txt:
                issues.append(f'{p.relative_to(ROOT)} missing lease_token fencing specification (W1-02)')
            if 'EXPIRED_CANCELLED' not in txt or 'RETRY_WAITING' not in txt or 'QUEUED' not in txt or 'UNKNOWN_OUTCOME' not in txt:
                issues.append(f'{p.relative_to(ROOT)} missing full 8-branch reaper state transitions (W1-03)')

    c16_path = SPECS / 'contracts' / 'M16-TASK-CORE-COMMANDS.md'
    if c16_path.exists():
        c16_txt = c16_path.read_text(encoding='utf-8')
        if 'rút submission (WithdrawSubmission) hay sửa khi đang duyệt trả 409' in c16_txt:
            issues.append('C16 still has contradictory W-T15 summary stating WithdrawSubmission returns 409 (W1-04)')

    inv_path = ROOT / '01-architecture' / 'INVARIANTS.md'
    if inv_path.exists():
        inv_txt = inv_path.read_text(encoding='utf-8')
        for inv_id in ('INV-26', 'INV-27', 'INV-28'):
            if inv_id not in inv_txt:
                issues.append(f'01-architecture/INVARIANTS.md missing {inv_id}')

    progress_path = PLANNING / 'agent' / 'PROGRESS.md'
    if progress_path.exists():
        prog_txt = progress_path.read_text(encoding='utf-8')
        if '## 0. Sticky Wave Context' not in prog_txt:
            issues.append('03-planning/agent/PROGRESS.md missing "## 0. Sticky Wave Context" top anchor')

    reg_path = SPECS / 'CONTRACTS-REGISTRY.md'
    if reg_path.exists():
        reg_txt = reg_path.read_text(encoding='utf-8')
        for cp in sorted((SPECS / 'contracts').glob('*.md')):
            if cp.name not in reg_txt:
                issues.append(f'02-specs/CONTRACTS-REGISTRY.md missing contract {cp.name} (re-run --build-registry)')
        for adrp in sorted((ROOT / '01-architecture' / 'decisions').glob('ADR-*.md')):
            if adrp.name not in reg_txt:
                issues.append(f'02-specs/CONTRACTS-REGISTRY.md missing ADR {adrp.name} (re-run --build-registry)')
        if 'INV-26' not in reg_txt or 'INV-27' not in reg_txt or 'INV-28' not in reg_txt:
            issues.append('02-specs/CONTRACTS-REGISTRY.md missing INV-26..28 section 4b (re-run --build-registry)')

    return {
        'passed': len(issues) == 0,
        'issues': issues,
    }


def _check_function_subsections(
    behavior_sec: str,
    required_funcs: list[str],
) -> tuple[list[str], dict[str, list[str]]]:
    """Verify every required Mxx-Fyy / W-Fzz has a ### 3.x subsection with all 6 substantive sub-parts + provenance."""
    lines = behavior_sec.replace('\r\n', '\n').splitlines()
    blocks: list[tuple[str, str]] = []
    cur_head: str | None = None
    cur_body: list[str] = []
    in_fence = False
    for line in lines:
        if re.match(r'^\s*`{3,}', line):
            in_fence = not in_fence
            if cur_head is not None:
                cur_body.append(line)
            continue
        if (not in_fence) and line.startswith('### '):
            if re.match(r'^###\s+3\.(?:0[A-Z]?|[1-9]\d*(?!\.\d))\b', line):
                if cur_head is not None:
                    blocks.append((cur_head, '\n'.join(cur_body)))
                if re.match(r'^###\s+3\.([1-9]\d*(?!\.\d))\b', line):
                    cur_head = line
                    cur_body = []
                else:
                    cur_head = None
                    cur_body = []
            elif cur_head is not None:
                # Keep rogue nested H3 inside cur_body so _validate_block flags it explicitly
                cur_body.append(line)
        elif cur_head is not None:
            cur_body.append(line)
    if cur_head is not None:
        blocks.append((cur_head, '\n'.join(cur_body)))

    missing_funcs: list[str] = []
    incomplete_subparts: dict[str, list[str]] = {}

    def _validate_block(label: str, body: str) -> list[str]:
        issues: list[str] = []
        if not re.search(r'\[(MASTER|PROPOSED|OPEN-GAP(?::[^\]]+)?)\]', body):
            issues.append('missing_provenance_tag')
        b_lines = body.splitlines()
        in_sub_fence = False
        for ln in b_lines:
            if re.match(r'^\s*`{3,}', ln):
                in_sub_fence = not in_sub_fence
                continue
            if (not in_sub_fence) and ln.startswith('### '):
                issues.append('nested_h3_heading_disallowed_use_h4')
                break
        for key, pat in REQUIRED_BEHAVIOR_SUBPARTS:
            matched_idx = None
            for idx, ln in enumerate(b_lines):
                if re.match(pat, ln):
                    matched_idx = idx
                    break
            if matched_idx is None:
                issues.append(f'missing_{key}')
                continue
            head_line = b_lines[matched_idx]
            after_colon = head_line.split(':', 1)[1].strip() if ':' in head_line else ''
            sub_lines: list[str] = []
            for j in range(matched_idx + 1, len(b_lines)):
                if re.match(r'^-\s+\*\*', b_lines[j]) or re.match(r'^#{3,6}\s+', b_lines[j]):
                    break
                if b_lines[j].strip():
                    sub_lines.append(b_lines[j].strip())
            combined_val = ' '.join([after_colon] + sub_lines).strip()
            if not combined_val or _is_placeholder(combined_val):
                issues.append(f'empty_{key}')
        return issues

    if required_funcs:
        for fid in required_funcs:
            pat = re.compile(rf'(?<![A-Za-z0-9_-]){re.escape(fid)}(?![A-Za-z0-9_-])')
            match_blk = next(((h, b) for h, b in blocks if pat.search(h)), None)
            if match_blk is None:
                missing_funcs.append(fid)
            else:
                sub_issues = _validate_block(fid, match_blk[1])
                if sub_issues:
                    incomplete_subparts[fid] = sub_issues
    else:
        if not blocks:
            missing_funcs.append('### 3.x')
        for idx, (h, b) in enumerate(blocks, 1):
            sub_issues = _validate_block(f'3.{idx}', b)
            if sub_issues:
                incomplete_subparts[h[:50]] = sub_issues

    return missing_funcs, incomplete_subparts


def _check_user_flow(
    behavior_sec: str,
    mod_id: str | None,
    require_user_flow: bool = False,
    strict_mermaid: bool = False,
) -> dict:
    """Validate 2-tier User Flow (`UF-Mxx-*`), trace table test links, and Mermaid flowchart hygiene."""
    uf_token_re = re.compile(r'\bUF-M\d{2}-\d{2}\b')
    uf_table_ids: set[str] = set()
    uf_test_ids: set[str] = set()
    invalid_uf_test_cells: list[str] = []
    uf_issues: list[str] = []
    has_uf_table = False

    for headers, rows in iter_markdown_tables(behavior_sec):
        h_lower = ' | '.join(h.lower() for h in headers)
        row_joined_all = '\n'.join(' | '.join(r) for r in rows)
        is_uf_table = (
            (('flow' in h_lower or 'bước' in h_lower) and ('vai trò' in h_lower or 'nghiệm thu' in h_lower))
            or bool(uf_token_re.search(row_joined_all))
        )
        if not is_uf_table:
            continue
        has_uf_table = True
        test_col_idx = next(
            (i for i, h in enumerate(headers) if re.search(r'nghiệm\s*thu|test', h, re.I)),
            len(headers) - 1 if headers else None,
        )
        for row in rows:
            if not row:
                continue
            row_id = row[0]
            uf_table_ids.update(uf_token_re.findall(' | '.join(row)))
            if test_col_idx is not None and test_col_idx < len(row):
                tval = row[test_col_idx]
                toks, has_na_or_gap = expand_test_tokens(tval)
                if not toks and not has_na_or_gap:
                    invalid_uf_test_cells.append(f'{row_id[:40]}: {tval[:40]}')
                uf_test_ids.update(toks)

    sec_30a = extract_section(behavior_sec, r'^###\s+3\.0A\b', level=3)
    mermaid_30a = re.findall(r'```mermaid\s*\n(.*?)\n```', sec_30a, re.S) if sec_30a else []
    has_30a_flowchart = any(
        re.search(r'(?m)^\s*(?:flowchart|graph)\b', blk)
        for blk in mermaid_30a
    )

    # Collect UF-Mxx-NN IDs mentioned outside fences in behavior_sec
    non_fence_lines: list[str] = []
    in_fence = False
    for ln in behavior_sec.replace('\r\n', '\n').splitlines():
        if re.match(r'^\s*`{3,}', ln):
            in_fence = not in_fence
            continue
        if not in_fence:
            non_fence_lines.append(ln)
    prose_uf_ids = set(uf_token_re.findall('\n'.join(non_fence_lines)))

    active_uf = require_user_flow or has_uf_table or bool(prose_uf_ids)
    expected_overview = f'UF-{mod_id}-01' if mod_id else None

    if active_uf:
        if not sec_30a or not has_30a_flowchart:
            uf_issues.append('missing_30a_flowchart')
        if not has_uf_table or not uf_table_ids:
            uf_issues.append('missing_uf_trace_table')
        if expected_overview:
            if expected_overview not in (prose_uf_ids | uf_table_ids):
                uf_issues.append(f'missing_overview_{expected_overview}')
        elif not any(uid.endswith('-01') for uid in (prose_uf_ids | uf_table_ids)):
            uf_issues.append('missing_overview_UF_01')

        untraced_uf = sorted(prose_uf_ids - uf_table_ids)
        if untraced_uf:
            uf_issues.append('untraced_uf_ids:' + ','.join(untraced_uf))

    # Check Mermaid flowchart hygiene on strict modules or on UF subsections (3.0A.2 / UF-Mxx blocks)
    all_mermaid = list(re.finditer(r'```mermaid\s*\n(.*?)\n```', behavior_sec.replace('\r\n', '\n'), re.S))
    for idx, mm in enumerate(all_mermaid):
        blk = mm.group(1)
        if not re.search(r'(?m)^\s*(?:flowchart|graph)\b', blk):
            continue
        prefix_ctx = behavior_sec[:mm.start()][-300:]
        is_uf_block = strict_mermaid or ('3.0A.2' in prefix_ctx) or bool(uf_token_re.search(prefix_ctx))
        if not is_uf_block:
            continue
        if re.search(r'<\s*/?\s*(?:br|b|i|span|div)\b', blk, re.I):
            uf_issues.append(f'mermaid_block#{idx}:html_tag_disallowed')
        sub_open = len(re.findall(r'(?m)^\s*subgraph\b', blk))
        sub_end = len(re.findall(r'(?m)^\s*end\s*$', blk))
        if sub_open != sub_end:
            uf_issues.append(f'mermaid_block#{idx}:unbalanced_subgraph({sub_open}_vs_{sub_end})')

    return {
        'has_user_flow': bool(has_30a_flowchart and has_uf_table and uf_table_ids and not uf_issues),
        'uf_test_ids': uf_test_ids,
        'invalid_uf_test_cells': invalid_uf_test_cells,
        'user_flow_issues': uf_issues,
    }


def _check_42_table_dictionary(data_sec: str) -> dict:
    """Verify every owned entity table row in ### 4.2 declares ADR-004 group and Nhóm C avoids mutable audit cols."""
    sec_42 = extract_section(data_sec, r'^###\s+4\.2\b', level=3)
    if not sec_42:
        return {
            'has_42_section': False,
            'owned_rows_count': 0,
            'missing_group_rows': ['### 4.2 section missing'],
            'forbidden_immutable_columns': [],
        }

    missing_group_rows: list[str] = []
    forbidden_cols: list[str] = []
    owned_rows = 0
    group_re = re.compile(r'Nhóm\s+(?:A|B-Catalog|B-Agency-Catalog|B-Governance-Sensitive|B-Gov|C)\b')

    for headers, rows in iter_markdown_tables(sec_42):
        h_joined = ' | '.join(headers)
        if 'SSoT' in h_joined and 'Tên bảng độc lập' not in h_joined:
            continue
        if not re.search(r'Tên bảng', h_joined):
            continue

        fields_idx = next(
            (i for i, h in enumerate(headers) if re.search(r'Cột|Trường|Columns|Fields', h, re.I)),
            len(headers) - 2 if len(headers) >= 3 else 0,
        )
        name_idx = next(
            (i for i, h in enumerate(headers) if 'Tên bảng' in h),
            0,
        )
        for row in rows:
            if not row:
                continue
            owned_rows += 1
            row_joined = ' | '.join(row)
            table_label = row[name_idx] if name_idx < len(row) else row[0]
            groups_found = group_re.findall(row_joined)
            if not groups_found:
                missing_group_rows.append(table_label[:60])
                continue
            is_nhom_c = ('Nhóm C' in group_re.findall(table_label)) or (
                'Nhóm C' in groups_found and len(set(groups_found)) == 1
            ) or bool(re.search(r'(?:\*\*|`)Nhóm C\b', row_joined))
            if is_nhom_c:
                fields_text = row[fields_idx] if fields_idx < len(row) else ''
                for col in FORBIDDEN_IMMUTABLE_COLS:
                    if re.search(rf'(?<![A-Za-z0-9_]){col}(?![A-Za-z0-9_])', fields_text):
                        forbidden_cols.append(f'{table_label}: {col}')

    return {
        'has_42_section': True,
        'owned_rows_count': owned_rows,
        'missing_group_rows': missing_group_rows,
        'forbidden_immutable_columns': forbidden_cols,
    }


def _check_ba_v2_elements(
    clean_text: str,
    data_sec: str,
    ui_sec: str,
    mig_sec: str,
    require_ba_v2: bool = False,
) -> dict:
    """Validate practical BA v2 sections (`Implementation_Complexity`, `4.5`, UX/Templates, Cutover)."""
    manifest_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?Manifest\b', level=2)
    complexity_val = ''
    m_comp = re.search(r'(?im)^\s*-\s+\*\*Implementation_Complexity:\*\*\s*(.+)$', manifest_sec)
    if m_comp:
        complexity_val = m_comp.group(1).strip()
    else:
        for _, rows in iter_markdown_tables(manifest_sec):
            for row in rows:
                if len(row) >= 2 and re.sub(r'[*` ]', '', row[0]).lower() == 'implementation_complexity':
                    complexity_val = row[1].strip()
                    break
            if complexity_val:
                break
    has_complexity = bool(
        complexity_val
        and not _is_placeholder(complexity_val)
        and re.search(r'(?<![A-Za-z])(?:S|M|L|XL)(?![A-Za-z])', re.sub(r'\(.*?\)', '', complexity_val))
        and not re.search(r'S\s*\|\s*M\s*\|\s*L\s*\|\s*XL', complexity_val.split('*(')[0])
    )

    has_role_masking_matrix = False
    for headers, rows in iter_markdown_tables(data_sec):
        h_joined = ' | '.join(headers).lower()
        if (
            re.search(r'vai\s*trò|role|actor', h_joined)
            and re.search(r'phạm\s*vi|scope', h_joined)
            and re.search(r'trường\s*che|masking|non-disclosure', h_joined)
            and len(rows) >= 1
        ):
            valid_r = [
                r for r in rows
                if len(r) == len(headers) and not any(_is_placeholder(c) for c in r[:4])
            ]
            if valid_r:
                has_role_masking_matrix = True
                break

    def _has_substantive_line(sec_txt: str, label_re: str) -> bool:
        m = re.search(rf'(?im)^\s*(?:-\s+\*\*[^*\n]*?(?:{label_re})[^*\n]*?\*\*:?|###+\s+[^\n]*?(?:{label_re})[^\n]*)\s*(.*)$', sec_txt)
        if not m:
            return False
        tail = m.group(1).strip()
        if tail:
            return not _is_placeholder(tail)
        rest = sec_txt[m.end():].strip().splitlines()
        for ln in rest[:5]:
            s = ln.strip()
            if not s:
                continue
            if re.match(r'^#+\s+', s):
                return False
            return not _is_placeholder(s)
        return False

    has_ux_disclosure = _has_substantive_line(ui_sec, r'Progressive\s+Disclosure|Ma\s+sát\s+Nhập\s+liệu|quay\s+về\s+Excel')
    has_templates = _has_substantive_line(ui_sec, r'Biểu\s+mẫu|Templates?\s*(?:&|và)?\s*Merge|Mẫu\s+Tin\s+nhắn')
    has_business_cutover = _has_substantive_line(mig_sec, r'In-flight\s+Business\s+Cutover|Dữ\s+liệu\s+Đang\s+Chạy\s+Sống')

    raw_issues: list[str] = []
    if not has_complexity:
        raw_issues.append('missing_implementation_complexity')
    if not has_role_masking_matrix:
        raw_issues.append('missing_45_role_masking_matrix')
    if not has_ux_disclosure:
        raw_issues.append('missing_ux_progressive_disclosure')
    if not has_templates:
        raw_issues.append('missing_document_message_templates')
    if not has_business_cutover:
        raw_issues.append('missing_inflight_business_cutover')

    return {
        'has_ba_v2': len(raw_issues) == 0,
        'ba_v2_issues': raw_issues if require_ba_v2 else [],
    }


def check_module_file(
    path: Path,
    baseline_sha: str,
    owned_map: dict[str, list[str]],
    strict_all: bool = False,
    known_surface: dict[str, set[str]] | None = None,
    required_funcs_map: dict[str, list[str]] | None = None,
    registered_gaps: set[str] | None = None,
    root: Path = ROOT,
    require_user_flow: bool = False,
    require_ba_v2: bool = False,
) -> dict:
    raw_text = path.read_text(encoding='utf-8')
    clean_text = strip_html_comments(raw_text)
    fences_ok, bad_links, no_fake_pass = check_markdown_basics(path)
    is_legacy = (path.name in LEGACY_EXEMPT_MODULES) and not strict_all

    missing_sections: list[str] = []
    if not is_legacy:
        for key, pattern in REQUIRED_MODULE_SECTIONS:
            if not re.search(pattern, clean_text, re.M | re.I):
                missing_sections.append(key)

    has_provenance_tags = bool(re.search(r'\[(MASTER|PROPOSED|OPEN-GAP(?::[^\]]+)?)\]', clean_text))
    has_baseline_ref = baseline_sha in clean_text
    manifest_info = check_manifest_metadata(clean_text)

    trace_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?Requirement\s+trace\b', level=2)
    trace_tables = iter_markdown_tables(trace_sec) if trace_sec else []
    trace_data_text_parts: list[str] = []
    trace_9col_ok = len(trace_tables) >= 1
    empty_contract_col_rows: list[str] = []
    invalid_test_trace_cells: list[str] = []
    trace_test_ids: set[str] = set()

    for headers, rows in trace_tables:
        if len(headers) < 9 or not rows:
            trace_9col_ok = False
        contract_idx = next(
            (i for i, h in enumerate(headers) if ('hành vi' in h.lower() and 'contract' in h.lower())),
            None,
        )
        test_idx = next((i for i, h in enumerate(headers) if h.strip().lower() == 'test'), None)
        if contract_idx is None or test_idx is None:
            trace_9col_ok = False
        for row in rows:
            if len(row) != len(headers):
                trace_9col_ok = False
            trace_data_text_parts.append(' | '.join(row))
            row_id = row[0] if row else '?'
            if contract_idx is not None:
                cval = row[contract_idx] if contract_idx < len(row) else ''
                if not cval or _is_placeholder(cval):
                    empty_contract_col_rows.append(row_id[:40])
            if test_idx is not None and test_idx < len(row):
                tval = row[test_idx]
                toks, has_na_or_gap = expand_test_tokens(tval)
                if not toks and not has_na_or_gap:
                    invalid_test_trace_cells.append(f'{row_id}: {tval[:40]}')
                trace_test_ids.update(toks)

    mod_match = re.match(r'^(M\d{2})-', path.name)
    mod_id = mod_match[1] if mod_match else None
    trace_scan_text = '\n'.join(trace_data_text_parts) if not is_legacy else clean_text
    missing_ids = missing_owned_ids(mod_id, trace_scan_text, owned_map) if mod_id else []
    trace_ids_complete = (len(missing_ids) == 0)

    behavior_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?Hành\s+vi\b', level=2)
    req_map = required_funcs_map if required_funcs_map is not None else load_required_functions_by_module()
    req_funcs = req_map.get(mod_id, []) if mod_id else []
    missing_funcs, incomplete_subparts = _check_function_subsections(behavior_sec, req_funcs)
    has_precondition_blocks = bool(re.search(r'^\s*-\s+\*\*Tiền điều kiện', behavior_sec, re.M))

    data_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?Data/API\b', level=2)
    has_base_scope_columns = all(col in clean_text for col in ('branch_id', 'legal_entity_id', 'business_line_id'))
    tdict_info = _check_42_table_dictionary(data_sec) if data_sec else {
        'has_42_section': False,
        'owned_rows_count': 0,
        'missing_group_rows': ['Data/API section missing'],
        'forbidden_immutable_columns': [],
    }

    ui_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?UI/operations\b', level=2)
    mig_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?Migration\b', level=2)
    test_matrix_ids: set[str] = set()
    has_10col_test_matrix = False
    test_matrix_rows_valid = False
    for headers, rows in iter_markdown_tables(mig_sec):
        if headers and headers[0].strip().lower() == 'mã test':
            header_joined = ' | '.join(headers)
            has_10col_test_matrix = (
                len(headers) == 10
                and all(req in header_joined for req in ('Severity', 'Fixture', 'Build', 'Actual'))
                and (('Status' in header_joined) or ('Evidence' in header_joined))
            )
            valid_rows = 0
            all_not_run = True
            for row in rows:
                if len(row) != len(headers) or any(not c.strip() for c in row):
                    all_not_run = False
                    continue
                if 'not run' not in ' | '.join(row).lower():
                    all_not_run = False
                toks, _ = expand_test_tokens(row[0])
                test_matrix_ids.update(toks)
                valid_rows += 1
            test_matrix_rows_valid = (valid_rows >= 1) and all_not_run
            break

    must_have_uf = (not is_legacy) and (require_user_flow or (path.name not in PRE_USER_FLOW_MODULES))
    uf_info = _check_user_flow(
        behavior_sec,
        mod_id,
        require_user_flow=must_have_uf,
        strict_mermaid=(require_user_flow or (path.name not in PRE_USER_FLOW_MODULES)),
    )
    must_have_ba_v2 = (not is_legacy) and (require_ba_v2 or (path.name not in PRE_BA_V2_MODULES))
    ba_v2_info = _check_ba_v2_elements(
        clean_text,
        data_sec,
        ui_sec,
        mig_sec,
        require_ba_v2=must_have_ba_v2,
    )
    missing_test_matrix_ids = sorted((trace_test_ids | uf_info['uf_test_ids']) - test_matrix_ids)
    reg_gaps = registered_gaps if registered_gaps is not None else load_registered_gap_ids()
    unregistered_open_gaps = find_unregistered_open_gaps(clean_text, reg_gaps)
    unknown_cross_refs = find_unknown_cross_module_refs(mod_id, clean_text, known_surface or {})
    inv27_issues = find_inv27_erasure_issues(clean_text, _display_path(path, root))

    passed = (
        fences_ok
        and (not bad_links)
        and no_fake_pass
        and (not missing_sections)
        and (not unregistered_open_gaps)
        and (not inv27_issues)
    )
    if not is_legacy:
        passed = (
            passed
            and has_provenance_tags
            and has_baseline_ref
            and manifest_info['manifest_approval_ok']
            and trace_9col_ok
            and (not empty_contract_col_rows)
            and (not invalid_test_trace_cells)
            and (not uf_info['invalid_uf_test_cells'])
            and (not uf_info['user_flow_issues'])
            and (not ba_v2_info['ba_v2_issues'])
            and (not missing_test_matrix_ids)
            and has_precondition_blocks
            and (not missing_funcs)
            and (not incomplete_subparts)
            and has_base_scope_columns
            and tdict_info['has_42_section']
            and (tdict_info['owned_rows_count'] >= 1)
            and (not tdict_info['missing_group_rows'])
            and (not tdict_info['forbidden_immutable_columns'])
            and has_10col_test_matrix
            and test_matrix_rows_valid
            and trace_ids_complete
            and (not unknown_cross_refs)
        )

    return {
        'file': _display_path(path, root),
        'mode': 'legacy_or_extension' if is_legacy else 'standard_module_spec',
        'fences_balanced': fences_ok,
        'bad_links': bad_links,
        'no_fake_pass': no_fake_pass,
        'missing_sections': missing_sections,
        'has_provenance_tags': has_provenance_tags,
        'has_baseline_ref': has_baseline_ref,
        'manifest_approval_ok': manifest_info['manifest_approval_ok'],
        'missing_approval_fields': manifest_info['missing_approval_fields'],
        'duplicate_manifest_keys': manifest_info['duplicate_manifest_keys'],
        'trace_9col_ok': trace_9col_ok,
        'empty_contract_col_rows': empty_contract_col_rows[:15],
        'invalid_test_trace_cells': invalid_test_trace_cells[:15],
        'has_user_flow': uf_info['has_user_flow'],
        'invalid_user_flow_test_cells': uf_info['invalid_uf_test_cells'][:15],
        'user_flow_issues': uf_info['user_flow_issues'],
        'has_ba_v2': ba_v2_info['has_ba_v2'],
        'ba_v2_issues': ba_v2_info['ba_v2_issues'],
        'missing_test_matrix_ids': missing_test_matrix_ids[:25],
        'missing_function_subsections': missing_funcs,
        'incomplete_function_subparts': incomplete_subparts,
        'has_precondition_blocks': has_precondition_blocks,
        'has_base_scope_columns': has_base_scope_columns,
        'table_42_missing_group_rows': tdict_info['missing_group_rows'],
        'forbidden_immutable_columns': tdict_info['forbidden_immutable_columns'],
        'has_10col_test_matrix': has_10col_test_matrix,
        'test_matrix_rows_valid': test_matrix_rows_valid,
        'trace_ids_complete': trace_ids_complete,
        'missing_ids_count': len(missing_ids),
        'missing_ids_sample': missing_ids[:25],
        'unregistered_open_gaps': unregistered_open_gaps,
        'unknown_cross_module_refs': unknown_cross_refs,
        'inv27_erasure_issues': inv27_issues,
        'passed': passed,
    }


def check_slice_structure_and_user_flow(clean_text: str, filename: str) -> list[str]:
    """Verify slice User Flow ID (`UF-<SLICE>-01`) and contiguous numbered `## 1..## N` sections."""
    issues: list[str] = []
    slice_key = _extract_slice_key(filename)
    if slice_key:
        expected_uf = f'UF-{slice_key}-01'
        if not re.search(rf'(?<![A-Za-z0-9_-]){re.escape(expected_uf)}(?![A-Za-z0-9_-])', clean_text):
            issues.append(f'missing_slice_user_flow:{expected_uf}')

    in_fence = False
    heading_nums: list[int] = []
    for line in clean_text.replace('\r\n', '\n').splitlines():
        if re.match(r'^\s*```', line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = re.match(r'^##\s+(\d+)\.\s+', line)
        if m:
            heading_nums.append(int(m.group(1)))

    if heading_nums:
        expected_seq = list(range(1, len(heading_nums) + 1))
        if heading_nums != expected_seq:
            issues.append(f'non_contiguous_slice_headings:{heading_nums}')
    return issues


def check_slice_file(
    path: Path,
    baseline_sha: str,
    strict_all: bool = False,
    registered_gaps: set[str] | None = None,
    root: Path = ROOT,
    require_slice_uf: bool = False,
) -> dict:
    raw_text = path.read_text(encoding='utf-8')
    clean_text = strip_html_comments(raw_text)
    fences_ok, bad_links, no_fake_pass = check_markdown_basics(path)
    is_legacy = (path.name in LEGACY_EXEMPT_SLICES) and not strict_all

    missing_sections: list[str] = []
    if not is_legacy:
        for key, pattern in REQUIRED_SLICE_SECTIONS:
            if not re.search(pattern, clean_text, re.M | re.I):
                missing_sections.append(key)

    has_baseline_ref = baseline_sha in clean_text
    manifest_info = check_manifest_metadata(clean_text)

    test_sec = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?Test\b', level=2)
    test_tables = iter_markdown_tables(test_sec) if test_sec else []
    has_valid_test_matrix = False
    if test_tables:
        all_rows_ok = True
        row_count = 0
        for headers, rows in test_tables:
            if not rows:
                all_rows_ok = False
                continue
            status_idx = next((i for i, h in enumerate(headers) if 'status' in h.lower() or 'evidence' in h.lower()), None)
            for row in rows:
                row_count += 1
                if len(row) != len(headers) or any(not c.strip() for c in row):
                    all_rows_ok = False
                elif status_idx is not None and 'not run' not in row[status_idx].lower():
                    all_rows_ok = False
        has_valid_test_matrix = (row_count >= 1) and all_rows_ok

    reg_gaps = registered_gaps if registered_gaps is not None else load_registered_gap_ids()
    unregistered_open_gaps = find_unregistered_open_gaps(clean_text, reg_gaps)
    inv27_issues = find_inv27_erasure_issues(clean_text, _display_path(path, root))
    slice_structure_issues = check_slice_structure_and_user_flow(clean_text, path.name)
    enforce_slice_structure = (path.name not in PRE_UF_SLICES) or require_slice_uf

    passed = (
        fences_ok
        and (not bad_links)
        and no_fake_pass
        and (not missing_sections)
        and (not unregistered_open_gaps)
        and (not inv27_issues)
        and ((not slice_structure_issues) if enforce_slice_structure else True)
    )
    if not is_legacy:
        passed = (
            passed
            and has_baseline_ref
            and manifest_info['manifest_approval_ok']
            and has_valid_test_matrix
        )

    return {
        'file': _display_path(path, root),
        'mode': 'legacy_slice' if is_legacy else 'standard_slice_spec',
        'fences_balanced': fences_ok,
        'bad_links': bad_links,
        'no_fake_pass': no_fake_pass,
        'missing_sections': missing_sections,
        'has_baseline_ref': has_baseline_ref,
        'manifest_approval_ok': manifest_info['manifest_approval_ok'],
        'missing_approval_fields': manifest_info['missing_approval_fields'],
        'duplicate_manifest_keys': manifest_info['duplicate_manifest_keys'],
        'has_valid_test_matrix': has_valid_test_matrix,
        'unregistered_open_gaps': unregistered_open_gaps,
        'inv27_erasure_issues': inv27_issues,
        'slice_structure_issues': slice_structure_issues,
        'slice_structure_enforced': enforce_slice_structure,
        'passed': passed,
    }


def _find_empty_json_nodes(obj, depth: int = 0, allow_empty_list: bool = False, loc: str = 'root') -> list[str]:
    """Check depth 0/1/2 objects & values to forbid empty {} and empty strings."""
    errors: list[str] = []
    if depth > 2:
        return errors
    if isinstance(obj, dict):
        if len(obj) == 0:
            errors.append(f'{loc}: empty JSON object {{}}')
            return errors
        for k, v in obj.items():
            if not str(k).strip():
                errors.append(f'{loc}: empty key')
            child_loc = f'{loc}.{k}'
            if isinstance(v, str) and not v.strip():
                errors.append(f'{child_loc}: empty string value')
            elif isinstance(v, (dict, list)):
                errors.extend(_find_empty_json_nodes(v, depth + 1, allow_empty_list, child_loc))
    elif isinstance(obj, list):
        if len(obj) == 0:
            if depth == 0 or not allow_empty_list:
                errors.append(f'{loc}: empty JSON array []')
        else:
            for idx, item in enumerate(obj[:5]):
                if isinstance(item, (dict, list)):
                    errors.extend(_find_empty_json_nodes(item, depth + 1, allow_empty_list, f'{loc}[{idx}]'))
    return errors


def _collect_all_dict_keys(obj) -> set[str]:
    keys: set[str] = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            keys.add(str(k))
            keys.update(_collect_all_dict_keys(v))
    elif isinstance(obj, list):
        for item in obj:
            keys.update(_collect_all_dict_keys(item))
    return keys


def _extract_schema_field_names(obj) -> set[str]:
    """Collect concrete declared field names from Input/Output Schema JSON blocks."""
    wrapper_suffixes = ('Input', 'Output', 'Decision', 'Result', 'Ack', 'Note', 'Request', 'Response')
    fields: set[str] = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, dict) and (k.endswith(wrapper_suffixes) or k.lower() in {'input', 'output', 'schema'}):
                for fk, fv in v.items():
                    fields.add(fk)
                    if isinstance(fv, dict):
                        fields.update(fv.keys())
            else:
                fields.add(k)
                if isinstance(v, dict):
                    fields.update(v.keys())
    return fields


def check_contract_file(
    path: Path,
    registered_gaps: set[str] | None = None,
    root: Path = ROOT,
) -> dict:
    raw_text = path.read_text(encoding='utf-8')
    clean_text = strip_html_comments(raw_text)
    fences_ok, bad_links, no_fake_pass = check_markdown_basics(path)

    # Check ## 1 table has all 12 standard parts with substantive descriptions (no blank/Điền/TBD)
    sec1 = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?', level=2)
    sec1_tables = iter_markdown_tables(sec1) if sec1 else []
    part_values: dict[str, str] = {}
    for _, rows in sec1_tables:
        for row in rows:
            if len(row) >= 2:
                key_cell = row[0]
                val_cell = row[1]
                for part in REQUIRED_CONTRACT_PARTS:
                    if part.lower() in key_cell.lower():
                        part_values[part] = val_cell

    missing_parts: list[str] = []
    empty_contract_parts: list[str] = []
    for part in REQUIRED_CONTRACT_PARTS:
        if part not in part_values:
            if not re.search(re.escape(part), clean_text, re.I):
                missing_parts.append(part)
            else:
                # Part appeared outside a valid 2-col table -> still missing structured row
                empty_contract_parts.append(part)
        elif _is_placeholder(part_values[part]):
            empty_contract_parts.append(part)

    normalized = clean_text.replace('\r\n', '\n')
    lines = normalized.splitlines()

    # Locate section boundaries for ## 2 and ## 3
    sec2_match = re.search(r'^##\s+2\b', normalized, re.M)
    sec3_match = re.search(r'^##\s+3\b', normalized, re.M)
    sec2_start = sec2_match.start() if sec2_match else -1
    sec2_end = sec3_match.start() if sec3_match else len(normalized)

    json_matches = list(re.finditer(r'```json\s*\n(.*?)\n```', normalized, re.S))
    invalid_json_blocks: list[str] = []
    empty_json_nodes: list[str] = []
    declared_schema_fields: set[str] = set()
    port_schema_count = 0
    example_blocks: list[tuple[int, dict | list]] = []

    for idx, jm in enumerate(json_matches):
        block_str = jm.group(1)
        try:
            parsed = json.loads(block_str)
        except json.JSONDecodeError as exc:
            invalid_json_blocks.append(f'block#{idx}: {exc.msg} (line {exc.lineno})')
            continue

        # Grab context heading/lines before this code block
        prefix_lines = [ln.strip() for ln in normalized[:jm.start()].splitlines() if ln.strip()]
        nearby_ctx = ' '.join(prefix_lines[-4:])
        last_h3 = next((ln for ln in reversed(prefix_lines) if ln.startswith('### ')), '')

        top_keys = list(parsed.keys()) if isinstance(parsed, dict) else []
        is_example = bool(re.search(r'\b(Example|Sample|Ví dụ)\b', nearby_ctx, re.I)) or any(
            k.lower().startswith(('example', 'sample')) for k in top_keys
        )
        is_envelope = isinstance(parsed, dict) and {'event_id', 'event_type', 'correlation_id'}.issubset(parsed.keys()) and not is_example

        node_errs = _find_empty_json_nodes(parsed, depth=0, allow_empty_list=is_example, loc=f'block#{idx}')
        empty_json_nodes.extend(node_errs)

        if is_example:
            example_blocks.append((idx, parsed))
        elif (not is_envelope) and sec2_start != -1 and sec2_start <= jm.start() < sec2_end:
            has_port_hint = bool(last_h3 and re.search(r'`?[A-Za-z][A-Za-z0-9_]+`?', last_h3)) or any(
                re.search(r'(Input|Output|Decision|Result|Ack|Request|Response)$', k) or isinstance(v, dict)
                for k, v in (parsed.items() if isinstance(parsed, dict) else [])
            )
            if has_port_hint:
                port_schema_count += 1
                declared_schema_fields.update(_extract_schema_field_names(parsed))

    has_port_schema = (port_schema_count >= 1) and (len(declared_schema_fields) >= 1)

    matching_examples = 0
    for _, ex_obj in example_blocks:
        ex_keys = _collect_all_dict_keys(ex_obj)
        overlap = ex_keys & declared_schema_fields
        min_needed = 2 if len(declared_schema_fields) >= 2 else 1
        if len(overlap) >= min_needed:
            matching_examples += 1
    has_matching_example = (len(example_blocks) >= 1) and (matching_examples >= 1)

    has_published_events = bool(re.search(r'Published\s+Events|Sự\s+kiện\s+Phát\s+hành', clean_text, re.I))
    sec3 = extract_section(clean_text, r'^##\s+(?:\d+\.\s*)?(?:Domain\s+Events|Published|Event)', level=2) or clean_text
    missing_envelope_fields = [f for f in REQUIRED_ENVELOPE_FIELDS if f not in sec3] if has_published_events else []
    has_event_envelope_fields = len(missing_envelope_fields) == 0

    reg_gaps = registered_gaps if registered_gaps is not None else load_registered_gap_ids()
    unregistered_open_gaps = find_unregistered_open_gaps(clean_text, reg_gaps)
    inv27_issues = find_inv27_erasure_issues(clean_text, _display_path(path, root))
    contract_manifest = check_contract_manifest_metadata(clean_text)

    passed = (
        fences_ok
        and (not bad_links)
        and no_fake_pass
        and contract_manifest['manifest_approval_ok']
        and (not missing_parts)
        and (not empty_contract_parts)
        and (not invalid_json_blocks)
        and (not empty_json_nodes)
        and has_port_schema
        and has_matching_example
        and has_event_envelope_fields
        and (not unregistered_open_gaps)
        and (not inv27_issues)
    )
    return {
        'file': _display_path(path, root),
        'fences_balanced': fences_ok,
        'bad_links': bad_links,
        'no_fake_pass': no_fake_pass,
        'manifest_approval_ok': contract_manifest['manifest_approval_ok'],
        'missing_approval_fields': contract_manifest['missing_approval_fields'],
        'duplicate_manifest_keys': contract_manifest['duplicate_manifest_keys'],
        'missing_contract_parts': missing_parts,
        'empty_contract_parts': empty_contract_parts,
        'json_schema_count': port_schema_count,
        'example_count': len(example_blocks),
        'matching_example_count': matching_examples,
        'has_port_schema': has_port_schema,
        'has_matching_example': has_matching_example,
        'invalid_json_blocks': invalid_json_blocks,
        'empty_json_nodes': empty_json_nodes,
        'has_event_envelope_fields': has_event_envelope_fields,
        'missing_envelope_fields': missing_envelope_fields,
        'unregistered_open_gaps': unregistered_open_gaps,
        'inv27_erasure_issues': inv27_issues,
        'passed': passed,
    }


def check_basic_doc_file(path: Path, root: Path = ROOT) -> dict:
    fences_ok, bad_links, no_fake_pass = check_markdown_basics(path)
    return {
        'file': _display_path(path, root),
        'fences_balanced': fences_ok,
        'bad_links': bad_links,
        'no_fake_pass': no_fake_pass,
        'passed': fences_ok and (not bad_links) and no_fake_pass,
    }


def compute_trace_coverage(module_files: list[Path], owned_map: dict[str, list[str]]) -> dict:
    files_by_mod: dict[str, list[Path]] = {}
    for mf in module_files:
        m = re.match(r'^(M\d{2})-', mf.name)
        if m:
            files_by_mod.setdefault(m[1], []).append(mf)

    coverage: dict[str, dict] = {}
    for mod in sorted(owned_map):
        ids = owned_map[mod]
        if mod not in files_by_mod:
            coverage[mod] = {
                'spec_files': [],
                'total_owned_ids': len(ids),
                'covered_ids': 0,
                'missing_ids_count': len(ids),
                'status': 'not_decomposed_yet',
            }
            continue
        scan_chunks: list[str] = []
        for p in files_by_mod[mod]:
            clean = strip_html_comments(p.read_text(encoding='utf-8'))
            if p.name in LEGACY_EXEMPT_MODULES:
                scan_chunks.append(clean)
            else:
                tsec = extract_section(clean, r'^##\s+(?:\d+\.\s*)?Requirement\s+trace\b', level=2)
                for _, rows in iter_markdown_tables(tsec):
                    for r in rows:
                        scan_chunks.append(' | '.join(r))
        combined = '\n'.join(scan_chunks)
        missing = missing_owned_ids(mod, combined, owned_map)
        coverage[mod] = {
            'spec_files': [str(p.relative_to(ROOT)) for p in files_by_mod[mod]],
            'total_owned_ids': len(ids),
            'covered_ids': len(ids) - len(missing),
            'missing_ids_count': len(missing),
            'missing_ids_sample': missing[:25],
            'status': 'complete_id_mentions' if not missing else 'partial_id_mentions',
        }
    return coverage


def main() -> int:
    parser = argparse.ArgumentParser(description='Validate CRM BA specs, slices, contracts, skills, and traceability.')
    parser.add_argument('--file', help='Optional single spec file path (relative to repo root or absolute).')
    parser.add_argument('--strict-all', action='store_true', help='Enforce standard spec sections on legacy/CR modules & slices too.')
    parser.add_argument('--strict-wave4', action='store_true', help='Enforce full Wave 4 cross-wave contract consumer symmetry even before Wave 4 Reviewed promotion.')
    parser.add_argument('--strict-wave5', action='store_true', help='Enforce full Wave 5 cross-wave contract consumer symmetry even before Wave 5 Reviewed promotion.')
    parser.add_argument('--require-user-flow', action='store_true', help='Enforce UF-Mxx-01 + User Flow trace table even on pre-upgrade modules.')
    parser.add_argument('--require-ba-v2', action='store_true', help='Enforce BA v2 practical elements (Complexity, 4.5 Role/Masking, UX/Templates, Cutover) even on pre-upgrade modules.')
    parser.add_argument('--require-slice-uf', action='store_true', help='Enforce UF-SLxx-01 and contiguous numbered headings even on pre-upgrade slices (e.g., SL01).')
    parser.add_argument('--write-evidence', action='store_true', help='Write 03-planning/evidence/module-spec-validation.json (default is read-only).')
    parser.add_argument('--transcript', help='Optional explicit transcript JSONL path of THIS session for token telemetry.')
    args = parser.parse_args()

    baseline_sha = hashlib.sha256(MASTER.read_bytes()).hexdigest()
    owned_map = load_owned_ids_by_module()
    required_funcs_map = load_required_functions_by_module()
    registered_gaps = load_registered_gap_ids()
    known_surface = load_known_contract_surface()
    token_telemetry = check_session_tokens(Path(args.transcript) if args.transcript else None)

    if args.file:
        target = Path(args.file)
        if not target.is_absolute():
            target = (ROOT / target).resolve()
        if not target.exists():
            print(json.dumps({'error': f'File not found: {args.file}'}, ensure_ascii=False, indent=2))
            return 1
        if 'contracts' in target.parts:
            res = check_contract_file(target, registered_gaps=registered_gaps)
        elif 'changes' in target.parts or '.agents' in target.parts or target.name == 'CONTRACTS-REGISTRY.md':
            res = check_basic_doc_file(target)
        elif 'slices' in target.parts:
            res = check_slice_file(
                target,
                baseline_sha,
                strict_all=args.strict_all,
                registered_gaps=registered_gaps,
                require_slice_uf=args.require_slice_uf,
            )
        else:
            res = check_module_file(
                target,
                baseline_sha,
                owned_map,
                strict_all=args.strict_all,
                known_surface=known_surface,
                required_funcs_map=required_funcs_map,
                registered_gaps=registered_gaps,
                require_user_flow=args.require_user_flow,
                require_ba_v2=args.require_ba_v2,
            )
        res['session_token_telemetry'] = token_telemetry
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0 if res['passed'] else 1

    module_files = sorted((SPECS / 'modules').glob('*.md')) if (SPECS / 'modules').exists() else []
    slice_files = sorted((SPECS / 'slices').glob('*.md')) if (SPECS / 'slices').exists() else []
    contract_files = sorted((SPECS / 'contracts').glob('*.md')) if (SPECS / 'contracts').exists() else []
    change_files = sorted((SPECS / 'changes').rglob('*.md')) if (SPECS / 'changes').exists() else []
    skill_files = sorted(SKILLS.rglob('*.md')) if SKILLS.exists() else []
    registry_file = SPECS / 'CONTRACTS-REGISTRY.md'

    module_results = [
        check_module_file(
            p,
            baseline_sha,
            owned_map,
            strict_all=args.strict_all,
            known_surface=known_surface,
            required_funcs_map=required_funcs_map,
            registered_gaps=registered_gaps,
            require_user_flow=args.require_user_flow,
            require_ba_v2=args.require_ba_v2,
        )
        for p in module_files
    ]
    slice_results = [
        check_slice_file(
            p,
            baseline_sha,
            strict_all=args.strict_all,
            registered_gaps=registered_gaps,
            require_slice_uf=args.require_slice_uf,
        )
        for p in slice_files
    ]
    contract_results = [check_contract_file(p, registered_gaps=registered_gaps) for p in contract_files]
    change_results = [check_basic_doc_file(p) for p in change_files]
    skill_results = [check_basic_doc_file(p) for p in skill_files]
    registry_results = [check_basic_doc_file(registry_file)] if registry_file.exists() else []
    coverage = compute_trace_coverage(module_files, owned_map)
    cross_doc_consistency = check_cross_doc_consistency(
        baseline_sha, strict_wave4=args.strict_wave4, strict_wave5=args.strict_wave5
    )

    all_results = module_results + slice_results + contract_results + change_results + skill_results + registry_results
    all_passed = all(r['passed'] for r in all_results) and cross_doc_consistency['passed']
    partial_modules = {
        mod: info['missing_ids_count']
        for mod, info in coverage.items()
        if info['status'] == 'partial_id_mentions'
    }
    slice_structure_warnings = {
        r['file']: r['slice_structure_issues']
        for r in slice_results
        if r.get('slice_structure_issues') and not r.get('slice_structure_enforced', True)
    }

    report = {
        'run_at': datetime.now(timezone.utc).isoformat(),
        'kind': 'spec-analyze-and-traceability validation only',
        'baseline_sha256': baseline_sha,
        'all_passed': all_passed,
        'modules_checked': len(module_results),
        'slices_checked': len(slice_results),
        'contracts_checked': len(contract_results),
        'changes_checked': len(change_results),
        'skills_checked': len(skill_results),
        'registry_checked': len(registry_results),
        'partial_trace_warnings': partial_modules,
        'slice_structure_warnings': slice_structure_warnings,
        'cross_doc_consistency': cross_doc_consistency,
        'module_results': module_results,
        'slice_results': slice_results,
        'contract_results': contract_results,
        'change_results': change_results,
        'skill_results': skill_results,
        'registry_results': registry_results,
        'trace_coverage': coverage,
        'session_token_telemetry': token_telemetry,
        'evidence_written': args.write_evidence,
        'application_tests': 'Not Run',
    }
    evidence_file = PLANNING / 'evidence' / 'module-spec-validation.json'
    if args.write_evidence:
        evidence_file.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({
        'all_passed': all_passed,
        'modules_checked': len(module_results),
        'slices_checked': len(slice_results),
        'contracts_checked': len(contract_results),
        'changes_checked': len(change_results),
        'skills_checked': len(skill_results),
        'registry_checked': len(registry_results),
        'partial_trace_warnings': partial_modules,
        'slice_structure_warnings': slice_structure_warnings,
        'cross_doc_consistency': cross_doc_consistency,
        'evidence': str(evidence_file.relative_to(ROOT)),
        'evidence_written': args.write_evidence,
        'session_token_telemetry': token_telemetry,
        'application_tests': 'Not Run',
    }, ensure_ascii=False, indent=2))
    return 0 if all_passed else 1


if __name__ == '__main__':
    raise SystemExit(main())
