# WAVE-2 — Kế hoạch Tổng Triển khai Đặc tả (`Documentation-Only`)

> Kế hoạch điều phối cấp Wave cho cụm **Nghiệp vụ Cốt lõi Khách hàng & Bán hàng (`Wave 2`: `M01 → M03 → M02 → M13`)** theo [WAVE-PLAN.md](../templates/WAVE-PLAN.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md) và [AGENTS.md](../../AGENTS.md). Mọi hoạt động thuộc Wave 2 tuân thủ tuyệt đối kỷ luật **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`).

---

## 1. Phạm vi, Baseline & Bất biến Kế thừa

- **Wave:** `Wave 2 — Hồ sơ Khách hàng 360, Inbox Đa kênh, Lead/Deal & Lịch hẹn`
- **Mục tiêu Trọng tâm:** Hoàn thiện tuần tự, dứt điểm bộ đặc tả chi tiết, Public Contracts dùng chung và bảng truy vết khép kín cho `4` module nghiệp vụ cốt lõi (`M01 → M03 → M02 → M13`) trên nền kiến trúc bảo mật/pháp lý/vận hành đã chốt ở Wave 1 & Wave 1.5, bảo đảm ranh giới SSoT sạch, không trùng lặp dữ liệu (`INV-04`), không chồng lấn phạm vi Wave 3–6 và sẵn sàng bàn giao theo nguyên tắc **"1 module / 1 phiên sạch"**.
- **Baseline Master v1.9:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`4.861` dòng, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`).
- **Trạng thái Kế hoạch:** `Completed (Reviewed — 100% Wave 2 Approved 2026-11-18; Documentation-Only)` *(Hoàn tất trọn vẹn **Bước A + Bước B** theo `DEC-20261118-WAVE1-2-GRILL-ME`, archive `CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT` đóng chính thức `GAP-M16-07` & `ISS-03` với `[PENDING-BACKSYNC] = 0`, và Chủ dự án đã phê duyệt nâng đồng loạt cả `4/4` cụm `M01/C01`, `M03/C03`, `M02/C02`, `M13/C13` từ `Draft_Complete / Draft (Surface Frozen)` lên **`Reviewed`** ngày `2026-11-18`; mở chuyển tiếp sang [WAVE-3-PLAN.md](WAVE-3-PLAN.md) trong giai đoạn `Documentation-Only`, `application_tests: "Not Run"`)*
- **Trạng thái Mục tiêu Đề xuất *(phân biệt rõ theo kỷ luật kho)*:**
  - `Draft_Complete`: Đặc tả module + contract tương ứng hoàn tất 6 mục chuẩn, bao phủ 100% owned IDs & `missing_owner` liên quan (`GAP-03`), khai báo GAP Tầng 2 đủ 7 trường tại [GAPS.md](../GAPS.md), vượt qua toàn bộ kiểm chứng `05-tools/` với `application_tests: "Not Run"` — áp dụng khi vừa soạn xong hoặc đang chờ xác nhận/rá soát độc lập.
  - `Reviewed`: Chỉ gán cho module/contract sau khi (a) toàn bộ quyết định Tầng 1 (ranh giới, SSoT, state machine, Public Contract) đã được Chủ dự án xác nhận rõ, (b) hoàn tất Fresh-Context Re-Audit / rà soát chéo cụm (`review-change` Luồng A), (c) không còn mục `[PENDING-BACKSYNC]` mở, và (d) pass `--build-registry` + 4 lệnh `05-tools/`.
  - `Ready (Scope: Documentation-Only)`: Ngưỡng phê duyệt cao nhất của giai đoạn tài liệu; **chỉ được ghi nhận khi Chủ dự án phê duyệt tường minh** kết quả rà soát và điền đủ `Approved_By` / `Approved_At` / `Approved_Scope`. Tuyệt đối **không** tự ghi nhận Chủ dự án đã phê duyệt trước khi có phản hồi chính thức; ngay cả khi đạt `Ready`, vẫn không tự chuyển sang giai đoạn viết code ứng dụng (`GAP-01/02/10`).
  - **Đề xuất mục tiêu Wave 2:** Từng module đạt **`Draft_Complete` $\rightarrow$ `Reviewed`** sau khi chốt các điểm hỏi Tầng 1 và rà chéo; toàn Wave 2 đề xuất đích **`Reviewed` *(trình Chủ dự án xem xét xác nhận `Ready (Scope: Documentation-Only)`)* **.

### 1.1. Phạm vi Trong Wave vs Ngoài Wave (`Scope Guardrails`)

| Nhóm | Trong Phạm vi Wave 2 (`IN_SCOPE`) | Ngoài Phạm vi Wave 2 (`OUT_OF_SCOPE`) |
|---|---|---|
| **Module Specs** | Soạn & hoàn thiện dứt điểm lần lượt `M01`, `M03`, `M02`, `M13` theo chuẩn [MODULE-SPEC.md](../../02-specs/templates/MODULE-SPEC.md) và [crm-ba-spec](../../.agents/skills/crm-ba-spec/SKILL.md). | **Cấm kéo** `M11`, `M12` (Wave 4), `M08`, `M15` (Wave 3/4), `M04`, `M05`, `M06`, `M07`, `M09`, `M10`, `M17`, `M18` (Wave 3–6) vào Wave 2. |
| **Public Contracts & CRs** | Tạo/khóa Public Contracts đầu ra của `M01`, `M03`, `M02` và phân tích/khóa nhu cầu contract của `M13`; xử lý các Change Proposal (`CR-*`) **trực tiếp liên quan** để khép module đang thực hiện (ví dụ: chỉnh sửa/bổ sung additive trên `M14`/`M20`/`M16`/`M24` nếu phát sinh khi chốt `M01..M13`). | **Cấm** thực hiện lại đợt làm sạch Wave 1/1.5 (`CR-20261116-WAVE1-REVIEW-FIXES`, `CR-20261117-M23-ERASURE-ALIGNMENT`); **cấm** tự soạn toàn bộ module Wave khác dưới danh nghĩa *"dứt điểm phụ thuộc"*. |
| **Lát cắt & Hạ tầng** | Kiểm tra đủ neo schema/API/acceptance cho `SL02` (`M01`, `M03`) và `SL03` (`M02`, `M13`). | **Cấm** kéo công việc soạn toàn văn `SL02`/`SL03` từ Wave 6 về Wave 2; **cấm** sinh mã nguồn (`src/`, `package.json`, SQL migration, `Dockerfile`), cấu hình kênh live hoặc sửa Master v1.9. |
| **Thẩm quyền Quyết định** | Nhận diện thiếu sót thật từ Master/ADRs/Contracts, phân tích phương án + đề xuất `(Recommended)` và gom hỏi Chủ dự án đúng cấp Tầng 1. | **Cấm** tự chốt nghiệp vụ, state machine, SSoT, KPI/SLA, Safe Default chưa duyệt; **cấm** sao chép các `BLK-W2-*` thử nghiệm của sandbox `S1` thành blocker dự án thật. |

### 1.2. Tài liệu Nền tảng Kế thừa & Bất biến Bắt buộc

- **Tài liệu Nền:** [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [ROADMAP.md](../ROADMAP.md), [GAPS.md](../GAPS.md), [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..28`), [INDEX.md](../../01-architecture/INDEX.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).
- **ADRs Kế thừa (`01-architecture/decisions/`):** [ADR-001](../../01-architecture/decisions/ADR-001-BASELINE-AND-STACK.md) (Baseline & Stack), [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md) (RLS 4 trục, `6` GUC `SET LOCAL`, `Principals`, `Workspace_Account_Links`, `Contract_Workspace_Grants`), [ADR-003](../../01-architecture/decisions/ADR-003-PERMISSION-VERSION-CACHE-AND-MODE-GOVERNANCE.md) (`permission_version` rollback guard), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md) (Unbundling `Nhóm A/B-Catalog/B-Gov/C`, `active_legal_hold_ids[]`, `privacy_erasure_system_role`), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md) (Dual Outbox, `lease_token` fencing CAS, 8-branch Reaper, multi-source `INV-27`), [ADR-006](../../01-architecture/decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md) (`SEC03`, `SEC04`, AI boundary `Placeholder_Vault`), [ADR-007](../../01-architecture/decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md) (Dual HMAC keys & 5-step DR Fence), [ADR-008](../../01-architecture/decisions/ADR-008-OMNICHANNEL-CONTRACTS-RECEIPTS-AND-CROSS-EVENTS.md) (Global `Channel_Connections` uniqueness, Early Receipts, Consumer Matrix), [ADR-009](../../01-architecture/decisions/ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md) (Ranh giới `M16`/`M23`/`M14`/`M13`).
- **Wave 1/1.5 Contracts Tiêu thụ Nền:**
  - `C14` — [M14-PRINCIPAL-ACCESS-DECISION.md](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md) (`v1.1`)
  - `C20` — [M20-SUPPRESSION-PRIVACY-GATE.md](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`v1.1`)
  - `C19` — [M19-DURABLE-INGEST-OUTBOX.md](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md) (`v1.2`)
  - `C16` — [M16-TASK-CORE-COMMANDS.md](../../02-specs/contracts/M16-TASK-CORE-COMMANDS.md) (`v1.0`)
  - `C23` — [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`v1.0`)
  - `C24` — [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`v1.0`)
- **Áp dụng Nghiêm ngặt `INV-26..28` trong Wave 2:**
  1. **`INV-26`:** Mọi worker/job của Wave 2 nhả DB lock giữa `Claim -> Tác động ngoài -> Commit cuối` (ví dụ worker sync lịch ngoài/nhắc việc `M13` hoặc worker xử lý bất đồng bộ có external call ở `M01/M03/M02`) bắt buộc tuân `lease_token` fencing CAS + `http_attempted_at` micro-commit và bảng Reaper 8 nhánh; mọi gửi tin/fetch media ra provider ngoài bắt buộc ủy thác qua `M19` (`C19`).
  2. **`INV-27`:** Bảng `Nhóm A Content-Immutable` / lưu trữ PII tại Wave 2 (`M01.Contacts` & `Identity_Merge_Undo_Snapshots`, `M03.Messages` & `Message_Revisions`, `M02.Activities`, `M13.Appointment_Outcomes` & `Field_Checkin_Evidences` — riêng bảng `Nhóm C` `Identity_Merge_Journal` thuần `Redact-Before-Insert` không chứa PII) tuyệt đối **không dùng khóa 1 lần `privacy_redacted_at IS NULL`**; bắt buộc dùng `SELECT ... FOR UPDATE` trên `Lane 3`, `redacted_deletion_ledger_ids uuid[]`, `pending_erasure_ledger_ids uuid[]`, `privacy_redaction_count`, `active_legal_hold_ids uuid[]`, bảo toàn `content_sha256` gốc và tính `redacted_content_sha256` (`GM-05`, đóng `GAP-M16-07`), truy tìm đa chủ thể qua `erased_subject_refs[]` + `endpoint_hmac_hashes_by_version[]`.
  3. **`INV-28`:** Tách bạch ca `200 OK` vs `409 Conflict` trong mọi bảng kiểm thử `## 6.2`; đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md` và `02-specs/README.md` sau mỗi thay đổi.

### 1.3. Phân loại & Kế thừa GAP Liên quan (Chặn Thiết kế vs Triển khai vs Kích hoạt)

| Nhóm GAP trong [GAPS.md](../GAPS.md) | Phân loại Chặn | Tác động & Quy tắc Xử lý trong Wave 2 |
|---|---|---|
| **`GAP-M16-07`** *(concurrent dual-erasure trên danh mục `Nhóm A Content-Immutable`)* | **Đã đóng (`2026-11-18` — Bước B `GM-05`)** | Đã chuẩn hóa khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn trên `Lane 3` + sổ chờ `pending_erasure_ledger_ids[]` khi gỡ `Legal_Hold` xuyên suốt `M01/M02/M03/M13`, `M23` (`S-T08`) & `ADR-004/005` qua `CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT` *(phần câu chữ `M16` gom ở Bước `20b` theo `GM-06`)*. |
| **`GAP-01`, `GAP-02`, `GAP-04`, `GAP-10`, `GAP-14`, `GAP-18`** | **Chặn Triển khai (Code/DDL/Infra/Upload thật)** | Không chặn soạn đặc tả logic `M01..M13`; giữ `Build = N/A (Docs-Only)` và `Status / Evidence = Not Run`. |
| **`GAP-08`, `GAP-M19-03`, `GAP-M19-04`, `GAP-M20-07`** | **Chặn Triển khai Adapter / Kích hoạt Kênh Live (`O04`, PoC Zalo/Meta/AI)** | Không chặn mô tả đặc tả `M01/M03/M02` hay thiết kế ca kiểm thử mock `Not Run`; mọi luồng gửi kênh/AI giữ cổng `CAPABILITY_VERIFIED` & `M20`/`M23-F09` `Fail-Closed`. |
| **`GAP-03`, `GAP-05`, `GAP-06`, `GAP-07`, `GAP-16`, `GAP-M14-01..06`, `GAP-M19-01/02/05/06`, `GAP-M20-01..10`, `O01`, `O07`, `W-O01..07`** | **Chặn Kích hoạt / Chính sách Vận hành (`Policy_Versions = DRAFT`)** | Wave 2 tiêu thụ cơ chế `Fail-Closed` / `Safe Default` đã công bố (ví dụ `O01` không suy diễn conversion/sizing, `GAP-07`/`W-O03` khóa reminder/SLA theo ca khi thiếu `System_Calendars = ACTIVE`, `GAP-14-02` giữ `CLIENT = AGGREGATE_ONLY`, `GAP-16` giữ UTC); **cấm** tự đặt Safe Default nghiệp vụ mới khi thiếu xác nhận Chủ dự án. |

### 1.4. Kế hoạch Hoàn thành Riêng 4 Module Thuộc Wave 2

1. `M01` — [M01-COMPLETION-PLAN.md](../modules/M01-COMPLETION-PLAN.md) (`CDP & Hồ sơ Khách hàng 360`)
2. `M03` — [M03-COMPLETION-PLAN.md](../modules/M03-COMPLETION-PLAN.md) (`Omnichannel Inbox & Bảo vệ Nội dung`)
3. `M02` — [M02-COMPLETION-PLAN.md](../modules/M02-COMPLETION-PLAN.md) (`Quản trị Lead & Phễu Bán hàng`)
4. `M13` — [M13-COMPLETION-PLAN.md](../modules/M13-COMPLETION-PLAN.md) (`Lịch hẹn & Đặt Tài nguyên`)

---

## 2. Thứ tự Thực thi & Đồ thị Phụ thuộc (`DAG`)

### 2.1. Phân biệt Thứ tự Thực thi Phiên vs Đồ thị Phụ thuộc Thực tế

Thứ tự mở phiên & hoàn thành đặc tả bắt buộc là tuyến tính tuần tự **`M01 → M03 → M02 → M13`**, tuân thủ kỷ luật **"1 module / 1 phiên sạch"** *(chỉ mở module kế tiếp sau khi khép dứt điểm module hiện tại)*. Tuy nhiên, **đồ thị phụ thuộc nghiệp vụ & Public Contract thực tế không phải đường thẳng 1 chiều** (không suy diễn vị trí đứng trước là bao hàm mọi phụ thuộc):

- **`M01`** chỉ phụ thuộc Wave 1 (`C14`, `C19`, `C20`, `C23`, `C24`), nhưng là **gốc cung cấp danh tính & hồ sơ** cho đồng thời `M03`, `M02`, `M13` và nhiều module Wave 3–6 (`M04/05/06/08/09/11/12/18/21`). *(Lưu ý: `M01` & `M03` cùng thuộc `SL02`, cần khóa rõ ranh giới `Channel_Identities` trước Pha 3 `M01` để không đảo chiều phụ thuộc.)*
- **`M03`** phụ thuộc `M01` (`C01`) và Wave 1 (`C19` inbound/outbound, `C14`, `C20`, `C23`, `C24`); đồng thời cung cấp **triage/chuyển nhu cầu từ hội thoại (`M03-F02` $\rightarrow$ `C03`)** cho `M02` (và tương lai `M11` tại Wave 4).
- **`M02`** phụ thuộc trực tiếp vào `M01` (`C01` Contact/Account/Role) và `M03` (`C03` Intake/Conversation Subject Link), cộng Wave 1 (`C14`, `C16` đồng bộ `next_action_at` không trùng bảng `My Work`, `C20`, `C23`, `C24`); cung cấp đầu ra **Lead/Deal/Deal Won (`C02`)** cho `M07/M08` (Wave 3) và ngữ cảnh thương mại cho `M13`.
- **`M13`** có độ trễ mở cuối Wave nhưng giao tiếp **đa chiều** với Wave 1 (`C23-F10 System_Calendars`, `C14-F06/07`, `C16 Task_Links` + `M16-F07 net_available_minutes` + `W-F03 My Work`, `C20`, `C24-F03/05/06`) và Wave 2 (`M01`, `M02-F07`, `M03` nhắc hẹn), đồng thời sẽ phục vụ `M08-F05` ở Wave 3.

```mermaid
flowchart LR
  W1["Wave 1 & 1.5\n(C14, C16, C19, C20, C23, C24)"] --> M01["1. M01\nCDP & Identity (C01)"]
  W1 --> M03["2. M03\nOmnichannel Inbox (C03)"]
  M01 --> M03
  W1 --> M02["3. M02\nLead & Deal (C02)"]
  M01 --> M02
  M03 --> M02
  W1 --> M13["4. M13\nLich hen & Tai nguyen (C13)"]
  M01 --> M13
  M02 --> M13
  M03 --> M13
  M13 -. "Booked slots / CRM_APPOINTMENT" .-> W1C["M16-F07 / W-F03 / M02-F07"]
  M02 -. "C02 Deal Won Handoff" .-> W3["Wave 3 (M07/M08)"]
  M03 -. "C03 Ticket Triage Handoff" .-> W4["Wave 4 (M11)"]
```

| Thứ tự | Module | Kế hoạch Hoàn thành Riêng | Phụ thuộc Đầu vào (`Upstream`) | Đầu ra Trọng tâm (`Module` + `Contract` dự kiến) | Điều kiện Chuyển sang Module Kế tiếp (`Transition Gate`) |
|---:|---|---|---|---|---|
| 1 | `M01` | [M01-COMPLETION-PLAN.md](../modules/M01-COMPLETION-PLAN.md) | `C14`, `C19`, `C20`, `C23`, `C24`, `ADR-001..009` | `M01-CDP-IDENTITY-MERGE.md` + `M01-IDENTITY-PROFILE-EVENTS.md` (`C01`) + CR đồng bộ `M14`/`M20` (nếu có) | Không còn blocker Tầng 1 `Open`; `C01` khóa bề mặt; 0 `[PENDING-BACKSYNC]`; pass 5 lệnh kiểm chứng & cập nhật sổ bàn giao |
| 2 | `M03` | [M03-COMPLETION-PLAN.md](../modules/M03-COMPLETION-PLAN.md) | `C01` (`M01`), `C14`, `C16`, `C19`, `C20`, `C23`, `C24` | `M03-OMNICHANNEL-INBOX.md` + `M03-INBOX-TRIAGE-HANDOFF.md` (`C03`) | Chốt dứt điểm `M03` + `C03` + CR (nếu phát sinh trên `C01`/`C19`/`C14`); `M11` giữ qua cổng typed; 0 `[PENDING-BACKSYNC]`; pass 5 lệnh kiểm chứng |
| 3 | `M02` | [M02-COMPLETION-PLAN.md](../modules/M02-COMPLETION-PLAN.md) | `C01` (`M01`), `C03` (`M03`), `C14`, `C16`, `C20`, `C23`, `C24` | `M02-LEAD-DEAL-PIPELINE.md` + `M02-DEAL-WON-HANDOFF.md` (`C02`) | Chốt dứt điểm `M02` + `C02` (kể cả phần intake từ `M03` & link `M16`); 0 `[PENDING-BACKSYNC]`; pass 5 lệnh kiểm chứng |
| 4 | `M13` | [M13-COMPLETION-PLAN.md](../modules/M13-COMPLETION-PLAN.md) | `C01`, `C02`, `C03`, `C14` (`M14-F07`), `C16` (`M16-F07`/`W-F03`), `C20`, `C23` (`M23-F10`), `C24` | `M13-APPOINTMENTS-RESOURCES.md` + `M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13` — đã chốt tách theo `GM-03`) + `01` CR gom đồng bộ `C14/C20/C23/C24` & `M23/ADR-004/005` | Chốt dứt điểm `M13 + C13` + CR gom Wave 1 tại **Bước B**; đủ điều kiện trình ký `Reviewed` toàn Wave 2 |

---

## 3. Hợp đồng Dùng chung & Quy tắc Xử lý Phụ thuộc Chéo

### 3.1. Danh mục Public Contracts Dự kiến Cần Khóa trong Wave 2

| Module Producer | Tệp Contract (`02-specs/contracts/`) | Consumers Chính | Trạng thái Mục tiêu trong Wave | Phân tích Thiết kế & Đồng bộ Bắt buộc |
|---|---|---|---|---|
| `M01` | `M01-IDENTITY-PROFILE-EVENTS.md` (`C01`) | `M02`, `M03`, `M04`, `M05`, `M06`, `M08`, `M09`, `M11`, `M12`, `M18`, `M20`, `M21`, `M24` | `Reviewed` *(Ký `2026-11-18`)* | Khóa cổng giải quyết/lập hồ sơ tạm (`ResolveOrCreateProvisionalContact` / `Identity`), tra cứu Contact/Account & role scope, sự kiện `ContactMerged`/`ContactUnmerged`/`ContactProfileUpdated`/`AccountRoleChanged`. |
| `M03` | `M03-INBOX-TRIAGE-HANDOFF.md` (`C03`) | `M02`, `M11`, `M04`, `M06`, `M13`, `M16`, `M20`, `M24` | `Reviewed` *(Ký `2026-11-18`)* | Khóa cổng triage phân loại `Lead` (`M02`) & `Ticket` (`M11`), gắn `Conversation_Subject_Links`, đọc/gửi phản hồi qua `M19`, đồng bộ `Channel_Identities` (nếu SSoT thuộc `M03`) và sự kiện chuyển trạng thái/handoff hội thoại. |
| `M02` | `M02-DEAL-WON-HANDOFF.md` (`C02`) | `M07`, `M08`, `M09`, `M10`, `M13`, `M16`, `M18`, `M21`, `M24` | `Reviewed` *(Ký `2026-11-18`)* | Khóa lệnh nhận Lead từ `M03`/`M19`/Form (`IntakeLeadFromChannel`), đồng bộ projection `next_action_at` với `C16`, và sự kiện `DealWonHandedOff` / `DealLost` / `LeadConverted` kèm snapshot B2B/B2C cho Wave 3 (`M07`/`M08`) và `M18`/`M21`. |
| `M13` | **Đã tách theo `GM-03` (`DEC-20261118-WAVE1-2-GRILL-ME`):** `M13-APPOINTMENT-BOOKING-EVENTS.md` (`C13`) | `M16` (`M16-F07`, `W-F03`), `M02` (`M02-F07`), `M03` (link subject), `M08` (`M08-F05`), `M14` (`M14-F06`), `M24` (`M24-F03/F05/F06`) | `Reviewed` *(Ký `2026-11-18`)* | Chủ dự án đã chốt tách `C13` tại `GM-03` thay cho dấu `—` cũ trong [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), đồng thời chốt lịch `Confirmed` tự thỏa `Deals.next_action_at`, `Completed/NoShow` tự sinh `M02.Activities`, reminder `fire-at-due` tại `M13`, kiểm inline hold PG, chặn `409` sức chứa vật lý / cho Manager override nhân sự có lý do, và giữ GPS `M13-F07` ở `P2 OFF` trong `SL03`. |

### 3.2. Chính sách Xử lý Phụ thuộc Chéo, Khóa Bề mặt, CR & Lát cắt (`SL02/SL03`)

1. **Quy tắc Khóa Bề mặt Contract (`Contract Surface Lock`):**
   - Trước khi module sau bước vào Pha 3 (`Author`), mọi Public Contract mà nó tiêu thụ từ module trước trong Wave 2 phải hoàn tất tối thiểu 12 mục mô tả cổng (`§1`), đủ Input/Output JSON Schema + Ví dụ hợp lệ (`§2`), Event Envelope đủ `6` trường chuẩn + Consumer Matrix (`§3`), Error Envelope & Idempotency key; tránh link `> 125` ký tự ở `§3.3` và tránh từ `"Ví dụ"` sát khối JSON Schema ở `§2`.
   - Sau khi `Cxx` đạt `Draft (Surface Frozen)` hoặc `Reviewed`, cấm sửa âm thầm phá vỡ cấu trúc; mọi mở rộng trường/lệnh/sự kiện bắt buộc đi qua cơ chế CR (hoặc OpenSpec CR nếu đã `Reviewed`).
2. **Cách Xử lý Phụ thuộc Tới Module Chưa Đặc tả (`Wave 3–6`):**
   - **Với `M11/M12` (Wave 4 — từ `M03` triage complaint & follow-up):** `M03` định nghĩa Typed Handoff Port / Domain Event chuẩn (`M03.TriageTicketRequested` / `Conversation_Subject_Links` typed target `TICKET`) trong `C03` dựa trên Master `3.12`/`3.13` và `C16` Target Registry; đánh dấu `Pending Consumer Verification at Wave 4 (M11)` — **tuyệt đối không** soạn đặc tả `M11/M12` hay kéo `M11/M12` vào Wave 2.
   - **Với `M07/M08/M09/M10/M15/M18/M21` (Wave 3–5 — từ `M01/M02/M13`):** Xuất Canonical Handover Envelope / Query Port trên `C01`/`C02`/`C13` theo đúng danh mục trường của Master `5.2–5.8` & `5.13`; giữ neo tương thích ngược với `M18` (`M18-F04/F05/F11` hiện ở `LEGACY_EXEMPT_MODULES`) và `M21` (`M21-F02` `Reviewed`) qua event bất đồng bộ trên `M23-F12` (`Lane 2`), không mở rộng phạm vi sửa toàn bộ `M18` trước Wave 5–6.
3. **Quy trình Change Proposal (`CR-*`) & Đồng bộ Ngược (`Backsync`):**
   - Mọi thay đổi trực tiếp trên tài liệu Wave 1/1.5 đã `Reviewed` (như chỉnh sửa FK target `M14.Workspace_Account_Links` ở `SL02`, mở rộng `M14-F06` nếu chọn handover `Contact/Account`, đồng bộ ghi chú `M20` SSoT `Channel_Identities`, hoặc bổ sung slot/projection `M16`/`M24` cho `M13`) bắt buộc thực hiện theo `Luồng B`: tạo `02-specs/changes/CR-YYYYMMDD-<TEN>.md` $\rightarrow$ áp dụng có kiểm soát vào spec & contract nguồn $\rightarrow$ ghi `- [PENDING-BACKSYNC]: ...` tại [PROGRESS.md](../agent/PROGRESS.md) nếu chưa đồng bộ xong trong lượt $\rightarrow$ chạy `--build-registry` + 4 lệnh kiểm chứng $\rightarrow$ **đóng hết `[PENDING-BACKSYNC]` và archive CR trước khi chuyển sang module kế tiếp**.
   - Với contract/spec cùng Wave 2 đang ở `Draft`: nếu module sau phát hiện thiếu trường ở module trước vừa viết xong, thực hiện đồng bộ trực tiếp kèm ghi vết rõ vào `CR-*` hoặc nhật ký phiên và chạy rà lại cả hai module trước khi nâng `Reviewed`.
4. **Điểm chạm Lát cắt (`SL02` & `SL03` — Giữ nguyên Lịch Wave 6):**
   - **`SL02` (`Omnichannel Intake & Inbox tối thiểu` — `M01`, `M03`, `M19`, `M23/M24`):** Bảo đảm `M01` & `M03` đủ đặc tả giao tiếp với `C19` (`Inbound_Events` / `Outbound_Intents`), `C14` (gắn FK `Workspace_Account_Links` lên `M01.Accounts` tại `AGENCY` workspace), `C20` (`SubjectErasure` & suppression), mock PoC test (`Not Run`), và cô lập đa tầng `Tenant/Workspace/Branch`.
   - **`SL03` (`Lead/Deal, Follow-up & Lịch hẹn đơn giản` — `M02`, `M13`, `M18-F11`, `M24`):** Bảo đảm `M02` & `M13` đủ neo Intake `source_id`, `handover_status`, B2B/B2C pipeline, SLA clock theo `M23-F10`, đồng bộ `Tasks` (`C16`) vs `Activities` (`M02`), slot hold/confirm nguyên tử (`M13`), và cockpit `M18-F11` không tự bịa công thức KPI (`O01`).
   - Toàn bộ việc tách tài liệu slice `SL02-*.md` & `SL03-*.md` **giữ nguyên ở Wave 6** theo [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md).

---

## 4. Điều kiện Đóng Wave (`Definition of Done`) & Bảng Quyết định Cần Hỏi

### 4.1. Danh mục Quyết định Tầng 1 Cấp Wave *(Đã chốt trọn bộ tại `DEC-20261118-WAVE1-2-GRILL-ME`)*

| Cổng Module | Nhóm Quyết định Tầng 1 Cần Chốt *(Đối chiếu từ nguồn thật)* | Người Quyết định | Trạng thái & Điều kiện Tiếp tục |
|---|---|---|---|
| **`M01` (`Bước A` xong)** | (1) SSoT bảng `Channel_Identities` (`M01`), (2) Mô hình `owner_user_id` & bàn giao `M14-F06`, (3) Cấu trúc `Unmerge` hậu kiểm + khóa version Merge Preview `409`, (4) Bề mặt `C01`. | Chủ dự án + Privacy Owner | **`Closed (Reviewed)`** — Chủ dự án ký duyệt `2026-11-18` (`OWNER-SIGNOFF-WAVE2-REVIEWED-20261118`) |
| **`M03` (`Bước A` xong)** | Ranh giới router `CRM_NATIVE_SSOT` trên `5` kênh P0 (gỡ `WEB_CHAT`), `episode_no`, `Message_Revisions`, `LINKED_SUBJECT_OWNER`, `C03` sang `M02`/`M11`/`M13` & Safe Default `GM-09A`. | Chủ dự án / CX Lead / Tech Lead | **`Closed (Reviewed)`** — Chủ dự án ký duyệt `2026-11-18` (`OWNER-SIGNOFF-WAVE2-REVIEWED-20261118`) |
| **`M02` (`Bước A` xong)** | `IntakeLeadFromChannel` (`episode_no`), `Lead_Queues` che PII, `Discovery = 0`, `next_action_state`, thu hồi SLA `1`-tx DB, hook `C13` & cổng 2 cấp `FAST_TRACK_APPROVED` (`GM-09B`). | Chủ dự án / Sales Lead | **`Closed (Reviewed)`** — Chủ dự án ký duyệt `2026-11-18` (`OWNER-SIGNOFF-WAVE2-REVIEWED-20261118`) |
| **`M13` (`Bước B` xong)** | Tách `C13`, tự thỏa `Deals.next_action_at` + tự sinh `M02.Activities`, `fire-at-due` hủy `100%` nhắc cũ, kiểm inline hold PG, chặn cứng `409` sức chứa vật lý vs Manager override nhân sự, và khóa `P2 OFF` GPS ở `SL03`. | Chủ dự án / Ops Lead / Delivery Lead | **`Closed (Reviewed)`** — Chủ dự án ký duyệt `2026-11-18` (`OWNER-SIGNOFF-WAVE2-REVIEWED-20261118`) |

### 4.2. Checklist Đóng Wave 2

- [x] `4/4` kế hoạch module ([M01](../modules/M01-COMPLETION-PLAN.md), [M03](../modules/M03-COMPLETION-PLAN.md), [M02](../modules/M02-COMPLETION-PLAN.md), [M13](../modules/M13-COMPLETION-PLAN.md)) hoàn tất **`Reviewed`** đạt chuẩn Nhóm A (đầy đủ `UF-Mxx-*` 2 tầng & `5` chuẩn BA v2) theo `DEC-20261118-WAVE1-2-GRILL-ME`.
- [x] **Cổng Ký duyệt cuối Wave 2:** Chủ dự án đã phê duyệt nâng đồng loạt `4/4` module & contract (`M01/C01`, `M03/C03`, `M02/C02`, `M13/C13`) từ `Draft_Complete / Draft (Surface Frozen)` lên **`Reviewed`** ngày `2026-11-18` (`OWNER-SIGNOFF-WAVE2-REVIEWED-20261118`) *(giữ phân biệt `Reviewed` vs `Ready` và giữ nguyên giai đoạn `Documentation-Only`, `application_tests: "Not Run"`; mọi chỉnh sửa phát sinh sau mốc này trên `4` module/contract Wave 2 phải đi qua `OpenSpec CR-*` theo `Luồng B`)*.
- [x] Các Public Contracts `C01`, `C03`, `C02` và `C13` đã hoàn thiện, nâng trạng thái **`Reviewed`** và cập nhật đầy đủ vào [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).
- [x] Thực hiện Fresh-Context Re-Audit độc lập toàn Wave 2 (`Bước A` + `Bước B`) kiểm tra đồng bộ `M01 ↔ M03 ↔ M02 ↔ M13 ↔ Wave 1 (C14/16/19/20/23/24)`; `0` mục `[PENDING-BACKSYNC]` tồn đọng tại [PROGRESS.md](../agent/PROGRESS.md) và toàn bộ `CR-*` liên quan (`CR-20261117-M02`, `CR-20261118-M03`, `CR-20261118-WAVE2`) đã đóng/archive gọn.
- [x] Toàn bộ `[OPEN-GAP]` Tầng 2 mới của Wave 2 (`GAP-M01-01..04`, `GAP-M03-01..05`, `GAP-M02-01..05`, `GAP-M13-01..03`) đã đăng ký đủ `7` trường vào [GAPS.md](../GAPS.md); **`GAP-M16-07` & `ISS-03` đã chính thức đóng** qua [CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md), còn các GAP mở khác giữ nguyên `Fail-Closed` đúng phạm vi.
- [x] Đã cập nhật đồng bộ [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), lập [WAVE-3-PLAN.md](WAVE-3-PLAN.md) + [M07-COMPLETION-PLAN.md](../modules/M07-COMPLETION-PLAN.md) + [Phiếu hỏi Luồng C Wave 3](../gates/wave3-finance-legal-questionnaire-20261118.md) và pass trọn vẹn `--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py` (duy trì **`Documentation-Only`**, `application_tests: "Not Run"`).
