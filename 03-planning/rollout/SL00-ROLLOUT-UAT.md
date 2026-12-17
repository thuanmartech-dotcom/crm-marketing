# SL00 — Kế hoạch Chuyển đổi Vận hành, Nghiệm thu Đời thường (`Day-in-the-Life UAT`) & Quay lui (`Rollout & Business/Ops Rollback`)

> **Chế độ Thực thi:** [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md) — `cutover-and-uat` (theo [cutover-and-uat.md](../../.agents/skills/crm-pm-governance/references/cutover-and-uat.md)).  
> **Ranh giới Tuyệt đối (`Documentation-Only`):** `application_write_scope: null` | `application_tests: Not Run`. Toàn bộ kịch bản UAT và cổng kiểm thử dưới đây hiện ở trạng thái **`Not Run`** (`Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo`) cho tới khi Chủ dự án ký mở khóa [SL00-STAGE-GATE-20261216.md](../gates/SL00-STAGE-GATE-20261216.md) và triển khai mã nguồn thực tế.  
> **Baseline & Truy vết Khóa:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) **`v2.0`** (`SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), mốc Git **`v2.0-step22-slices-signed-off`** (commit `e787fbe`), [SL00-SHARED-KERNEL-FOUNDATION.md](../../02-specs/slices/SL00-SHARED-KERNEL-FOUNDATION.md) (`Reviewed`), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md), [M14](../../02-specs/modules/M14-ORG-ACCESS-DELEGATION.md), [M19](../../02-specs/modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20](../../02-specs/modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../../02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../../02-specs/modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [GAPS.md](../GAPS.md) và [RAID.md](../RAID.md).

---

## 0. Tóm tắt Phạm vi Vận hành `SL00 Core Kernel`

- **Phạm vi triển khai:** **`60` bảng DDL** (`54` `Runtime-Active` + `6` `DDL-Provisioned / Dormant` gồm `M14: 5` & `M20.Placeholder_Vault` khóa cứng `OFF` tới `SL07A`) trên **`1` cụm Managed PostgreSQL `16`** (`>= 16.4`, `4/5` extensions `pgcrypto, btree_gist, pg_trgm, unaccent`; chưa bật `vector`), `5` PG roles (`migration_owner_role` + `4` runtime roles `NOSUPERUSER NOBYPASSRLS`), `5` Connection Pools qua `PgBouncer pool_mode = transaction` (`+ 1` TCP bypass cho `LISTEN/NOTIFY`), Shell 3 **`/ops/*`** và khung cô lập `3` Route Shells (`/app/*`, `/portal/*`, `/ops/*`) + `/ext/*`.
- **Phạm vi khóa `OFF` / đẩy sang lát cắt sau (`RV20`):** `28` bảng nền tảng `Deferred` (`13` bảng `M19` + `5` bảng `M23` [`Assets, Asset_Versions, Shared_Dictionaries, Shared_Templates, Export_Requests`] + `4` bảng `M24` tại `SL02 §4.3`; `2` bảng Bulk `M24` tại `SL03`; `1` bảng Async Export `M24` tại `SL04`; `2` bảng `M14` & `Cold_Archive_Partitions` tại `SL06–SL07/Hardening`), pha **`SL06+ Hardening`** (xoay khóa HMAC đa phiên bản `GAP-M20-03`, tự động hóa `6`-WAL PITR DR `GAP-12`, DLP định lượng `GAP-17`), và toàn bộ nghiệp vụ `SL01–SL11` (ẩn `100%` khỏi DOM & từ chối `403/404/422 CAPABILITY_DISABLED`).

---

## 1. Kịch bản Nghiệm thu Đời thường Ops / Security / Privacy (`Day-in-the-Life UAT`)

Khác với bảng kiểm kỹ thuật đơn lẻ, các kịch bản dưới đây mô phỏng **ngày vận hành thực tế** xuyên các vai trò quản trị nền tảng (`Owner/CEO`, `Org Admin`, `Ops/Security Admin`, `TECH_ADMIN`, `Privacy Owner`, `HR Approver`, `Custodian`, `SRE Lead`), khớp `1:1` với **`SL00-UAT01..03`**, **`SL00-T01..12`** và **`5` cổng CI `Testcontainers` (`ADR-010 §6`)**. Mọi dòng giữ nguyên trạng thái **`Not Run`**.

### 1.1. Ba Kịch bản Nghiệm thu Liên Vai trò Cốt lõi (`SL00-UAT01..03`)

#### Kịch bản `SL00-UAT01` — Buổi sáng Khởi tạo Tổ chức `1` Pháp nhân / `2` Chi nhánh (`GM-08`), Kiểm `6-GUC FORCE RLS` & Nâng Chế độ `SOLO_PILOT -> TEAM`
- **Vai trò tham gia:** `Owner/CEO`, `Org Admin`, `Ops Admin`, `TECH_ADMIN` (trên `/ops/*` và `/app/org`).
- **Chuỗi thao tác đời thường đầu-cuối:**
  1. **08:30 — Khởi tạo & MFA (`M23-F01/02`, `M14-F01`):** `Owner/CEO` đăng nhập lần đầu bắt buộc xác thực `MFA`, khởi tạo cấu trúc tổ chức đúng phán quyết `GM-08` (`O08a`): **`1` Pháp nhân duy nhất** (`multi_legal_entity_mode = false`) và **`2` Chi nhánh** (`HCM`, `HN`, `multi_branch_mode = true`), `1` `AGENCY Workspace`, kèm tài khoản mời (`INVITED`) cho `2` quản lý chi nhánh và `1` `TECH_ADMIN`.
  2. **08:45 — Kiểm dấu `SOLO_PILOT`:** Trong khi chỉ mới có `Owner/CEO`, hệ thống cho phép thực hiện thao tác cấu hình khởi tạo đầu tiên nhưng bắt buộc gắn dấu **`self_approved_in_pilot_mode = true`** trong `M23.Audit_Logs` (`Nhóm C` Monthly `RANGE` Partition) và phát cảnh báo hậu kiểm.
  3. **09:00 — Kiểm cô lập `6-GUC FORCE RLS` & `SEC06`:** `TECH_ADMIN` đăng nhập `/ops/*` để kiểm tra sức khỏe cụm DB, sau đó cố ý nhập trực tiếp URL chứa UUID của bản ghi nghiệp vụ nội bộ, bảng lương, hoặc dữ liệu `Tenant B` / `CLIENT Workspace` (fixture kiểm thử):
     - Mọi truy vấn chạy qua `ScopedDbTransactionRunner` gắn đủ `6` GUC `SET LOCAL` (`tenant_id`, `workspace_id`, `workspace_type`, `principal_id`, `permission_version`, `acting_mode`) dưới `app_runtime_role` (`NOSUPERUSER NOBYPASSRLS`).
     - Hệ thống trả **`403 AUTH_RBAC_FORBIDDEN` (`SEC06`)** với tài nguyên kinh doanh/lương và **`404 RESOURCE_NOT_FOUND_OR_DENIED`** (`0` `hidden_count`, giao diện trung tính Non-Disclosure) với tài nguyên ngoài tenant/workspace; phiên `CLIENT` bị chặn `100%` khỏi mọi bảng `Nhóm B-Governance-Sensitive` (`workspace_id IS NULL`).
  4. **09:30 — Kiểm `5` PG Pools & Chống Rò GUC (`Gate 2`):** `SRE Lead` chạy bài test tải đan xen `200` requests nhiều tài khoản trên `api_pool` bị giới hạn `max = 4` kết nối qua `PgBouncer transaction mode` kèm cố ý throw lỗi giữa giao dịch: `0` phiên sau kế thừa GUC của phiên trước; mọi truy vấn thiếu GUC tự động `Fail-Closed`.
  5. **10:00 — Nâng Chế độ `SOLO_PILOT -> TEAM` (`GM-08`, `INV-22`):** `Owner/CEO` thử bấm nâng lên `TEAM` khi mới chỉ có `2` người duyệt độc lập $\rightarrow$ hệ thống chặn **`422`**. Sau khi hoàn tất rà soát các bản ghi `self_approved_in_pilot_mode = true` và kích hoạt đủ **`>= 3` người phê duyệt độc lập**, lệnh `M14.SetTenantOperatingMode('TEAM')` thành công. Ngay sau đó `Owner/CEO` thử tự duyệt một `Approval_Requests` do chính mình tạo hoặc tự hạ về `SOLO_PILOT` $\rightarrow$ hệ thống chặn cứng **`403 SELF_APPROVAL_FORBIDDEN_IN_TEAM_MODE`** và **giữ nguyên `100%` `Draft`** đang mở trên màn hình.
- **Bằng chứng yêu cầu khi chạy thật:** Log `Audit_Logs` có dấu `self_approved_in_pilot_mode`, log kiểm `403/404`, báo cáo `Gate 1` & `Gate 2` `Testcontainers` trên PG `16` thật. **Trạng thái hiện tại:** `Not Run`.

#### Kịch bản `SL00-UAT02` — Giữa ngày Xử lý `Break-Glass <= 240p`, Quản trị `/ops/*`, Cờ `RV20`, Dual Outbox & Bàn giao `Offboarding` `2` Chế độ
- **Vai trò tham gia:** `Ops/Security Admin`, `Owner/CEO`, `HR Approver`, `Custodian` (trên `/ops/platform`, `/ops/security`, `/ops/config`, `/ops/integrations`).
- **Chuỗi thao tác đời thường đầu-cuối:**
  1. **10:30 — Cấp & Tự thu hồi `Break-Glass` (`M23-F03`, `GM-08`):** Trong chế độ `TEAM`, `Ops Admin` tạo yêu cầu hỗ trợ sự cố khẩn trên `/ops/security`:
     - Thử bỏ trống `incident_ticket_id` hoặc đặt `ttl_minutes = 300` (`> 240p`) $\rightarrow$ chặn `422` (giữ nguyên `Draft`).
     - Thử chọn phạm vi `M22_PAYROLL` khi `hr_payroll_explicitly_approved = false` $\rightarrow$ chặn `403`.
     - Gửi yêu cầu hợp lệ (`ttl_minutes = 120`, đúng `branch_id`/`specific_resource_ids`) $\rightarrow$ `Owner/CEO` duyệt kép `Maker != Checker` $\rightarrow$ `M14.ApplyBreakGlassGrant` cấp quyền tạm thời và ghi `Audit_Logs`. Hết `120` phút, hệ thống tự thu hồi grant, bump `permission_version` và cắt phiên khẩn cấp.
  2. **11:00 — Kiểm `/ops/config`, `/ops/platform` & `RV20`:** `Ops Admin` mở `/ops/config` xác nhận toàn bộ chính sách mở (`GAP-16`, `GAP-17`, ma trận ngưỡng thương mại/tài chính) hiển thị huy hiệu hổ phách **`[Chưa cấu hình chính sách — Fail-Closed]`** (`DRAFT`). Kiểm tra DOM toàn ứng dụng: `100%` menu/tab/nút của `SL01–SL11` (`Feature_Flag_Configs = OFF`) biến mất hoàn toàn; gọi trực tiếp API/Worker trả **`403/404/422 CAPABILITY_DISABLED`**; thử bật `ENABLE_M21_API_READ_P1` thiếu dependency trả **`422 FEATURE_FLAG_DEPENDENCY_UNMET`**. Kiểm tra nhập tiếng Việt (`Telex/VNI`) trong ô cấu hình trên `/ops/*` không bị cướp dấu thành phím tắt và tách riêng ca `200 OK` vs `409 Conflict` (`INV-28`, giữ `100%` `Draft`).
  3. **13:30 — Kiểm Dual Outbox, `3` Làn Queue & `8-Branch Reaper INV-26` (`Gate 3`):** `SRE Lead` theo dõi `/ops/integrations`:
     - Đẩy tải nặng vào `worker_lane3_pool` (`LANE_3`) song song giao dịch `LANE_1`: khi `lane1_oldest_pending_age > 500ms`, `Shared-Kernel PG Queue Engine` tự hạ concurrency của `Lane 3` xuống **`25%`** trong chu kỳ `2s` và phát `M24.QueueBackpressureStateChanged`.
     - Chạy bài kiểm thử tiêm lỗi (`fault-injection`) trên `M19.Outbound_Intents` bằng `ExternalSideEffectLeaseRunner<TDescriptor>` (`3-Phase lease_token CAS`): xác minh đủ **`8/8` nhánh Reaper** — đặc biệt Nhánh `1–4` (`http_attempted_at IS NOT NULL`) khóa cứng **`UNKNOWN_OUTCOME`** (`allow_auto_retry = false`, `reconcile_due_at = now() + 15m`, tuyệt đối không retry mù); Nhánh `5–6` chuyển `EXPIRED_CANCELLED`; Nhánh `7` chuyển `RETRY_WAITING`; Nhánh `8` chuyển `QUEUED`; quá `3` lần reclaim chuyển `FAILED_TERMINAL`. Đồng thời xác minh `Non-Prod Send Guard` chặn `100%` gửi thật ra kênh ngoài.
  4. **14:30 — Bàn giao Nhân sự `2` Chế độ (`M14-F06`):** `HR Approver` & `Org Admin` mở `2` ca `Offboarding_Cases`:
     - **Ca A (`OFFBOARD` — nhân viên nghỉ việc):** Ngay khi kích hoạt, hệ thống phát `M14.UserOffboardingLocked` & `PermissionVersionBumped` qua `M23-F12` (`Lane 2`), cắt `100%` `User_Sessions`, ép xóa PWA offline cache, kiểm `Download Gateway SEC03` trả ngay **`401/403`** kể cả `HTTP Range/Resume`, và bàn giao danh sách hạng mục dở dang sang `Custodian`.
     - **Ca B (`BRANCH_TRANSFER` — chuyển từ HCM sang HN):** Phiên người dùng vẫn `ACTIVE` để làm việc bình thường nhưng toàn bộ `Delegations` cũ tại chi nhánh HCM tự động bị thu hồi sạch.
- **Trạng thái hiện tại:** `Not Run`.

#### Kịch bản `SL00-UAT03` — Cuối ngày Diễn tập `Legal_Hold`, Xóa PII Đa Chủ thể (`INV-27`) & `5-Step SQL DR Startup Fence` (`ADR-007`)
- **Vai trò tham gia:** `Privacy Owner`, `SRE Lead`, `Security Admin`, `Owner/CEO` (trên `/ops/security`, `/ops/integrations` và SQL DR Runbook).
- **Chuỗi thao tác đời thường đầu-cuối:**
  1. **15:30 — `Endpoint_Suppressions`, `hmac_key_version = 'v1'` & `Legal_Hold` (`M20`):** `Privacy Owner` nạp bản ghi chặn gửi (`NFKC` + E.164 / lowercase email) băm bằng `endpoint_lookup_hmac_key` (`hmac_key_version = 'v1'`), kiểm tra đủ `6` bảng có cột `hmac_key_version = 'v1'`, và đặt `Legal_Hold` trên một bản ghi fixture `Nhóm A Content-Immutable` $\rightarrow$ xác minh `M14` cập nhật `active_legal_hold_ids[]` và chặn sửa/xóa (`RESTRICTED_LEGAL_HOLD`).
  2. **16:00 — Xóa PII Đa Chủ thể (`INV-27` — `Gate 4`):**
     - `Privacy Owner` phát lệnh xóa cho Chủ thể A khi bản ghi đang vướng `Legal_Hold` $\rightarrow$ worker `privacy_erasure_system_role` (`privacy_erasure_pool`, `Lane 3`) **không xóa lén**, mà ghi `deletion_ledger_id` vào sổ chờ **`pending_erasure_ledger_ids[]`**.
     - Gỡ `Legal_Hold` (`M20.LegalHoldChanged`) $\rightarrow$ worker tự động quét xóa bù với khóa dòng **`SELECT ... FOR UPDATE`** trong giao dịch ngắn, nối `deletion_ledger_id` của Chủ thể A vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count = 1`, **giữ nguyên bất biến `content_sha256` gốc** và tính `redacted_content_sha256`.
     - Phát tiếp lệnh xóa cho Chủ thể B trên **cùng bản ghi đó** $\rightarrow$ worker tiếp tục scrub thành công (`privacy_redaction_count = 2`, `2` UUID trong `redacted_deletion_ledger_ids[]`), chứng minh không dùng khóa `1` lần `privacy_redacted_at IS NULL`.
     - Thử chạy trực tiếp câu lệnh `UPDATE` / `DELETE` trên `M23.Audit_Logs` (`Nhóm C`) bằng cả `app_runtime_role`, `worker_runtime_role`, `privacy_erasure_system_role` và `TECH_ADMIN` $\rightarrow$ PostgreSQL từ chối quyền ở tầng DB và kích hoạt cảnh báo cứng `M23.Security_Anomaly_Alerts`.
  3. **16:30 — Diễn tập Thảm họa `5-Step SQL DR Startup Fence` (`ADR-007` — `Gate 5`):**
     - `SRE Lead` khôi phục bản snapshot CSDL chụp từ **trước** thời điểm `Offboard`, `Erasure` và `Suppression` trong khi một trình duyệt vẫn đang mở phiên với `client_permission_version` cao hơn bản snapshot, và trong bảng hàng đợi có sẵn intent/outbox/notification tồn đọng.
     - **Bước 1 (`LOCK_ALL`):** Khởi động hệ thống trong cờ khóa bảo trì $\rightarrow$ mọi lưu lượng trả **`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`** (giữ Draft cục bộ), đóng băng `3` làn Queue `M24-F07` + `M16` Schedulers + cắt `User_Sessions`.
     - **Bước 2 (`M14` PITR #6 + Leapfrog `acl_epoch`):** Chạy SQL Runbook đối chiếu `M14.Security_Revocation_Ledger` (PITR #6), nhảy cóc `acl_epoch / permission_version > pre_crash_max_version`, xóa trắng `100%` `M24.Permission_Cache_Versions` và đánh dấu `M24.Internal_Notifications = EXPIRED_DR_SKIPPED`. Kiểm tra trình duyệt phiên cũ gửi request $\rightarrow$ nhận ngay **`401 BLOCK_DR_ROLLBACK_401`** và xóa sạch `100%` `TanStack Query` + PWA cache (**cấm reload cache**).
     - **Bước 3 (`Verify TRƯỚC Replay`):** Dưới `maintenance_compliance_role` (`NOINHERIT NOBYPASSRLS`), chạy `C20.VerifyPostRestoreComplianceGate` kiểm đủ `6` bảng PITR (`Deletion_Ledger`, `Endpoint_Suppressions`, `Consent_Logs`, `Legal_Holds`, `Audit_Logs`, `Security_Revocation_Ledger`) + xác minh khóa `hmac_key_version = 'v1'`. Cố tình thử bật Replay `M23-F12` khi `pending_reapply_count > 0` $\rightarrow$ bị **chặn cứng (`BLOCKED`, giữ `503`)**. Sau khi re-apply sạch `pending_reapply_count == 0`, các intent/outbox vi phạm hoặc quá hạn bị hủy an toàn (`EXPIRED_CANCELLED` / `CANCELLED_BY_DR_GATE` / `EXPIRED_DR_SKIPPED`).
     - **Bước 4 (`Conditional Replay`):** Chỉ sau khi `gate_status = PASSED`, chạy replay `M23-F12` (có dedup) và kiểm `Sync_Checkpoints`.
     - **Bước 5 (`Smoke & Unlock`):** `SRE Lead` và `Privacy Owner` cùng xác nhận Smoke Test (Login MFA, RLS `6-GUC`, Rollback `401`), ghi biên bản vào **`M23.Backup_Drill_Logs` (`Nhóm C`)**, và mở khóa hệ thống.
- **Trạng thái hiện tại:** `Not Run`.

### 1.2. Ma trận Khớp nối `5` Cổng CI `Testcontainers` (`ADR-010 §6`) & Kịch bản UAT `SL00`

| Mã Kịch bản / Test | Cổng CI / Tiêu điểm Kiểm chứng (`Testcontainers PG 16` Thật — Cấm SQLite/`pg-mem`) | Vai trò / Hệ thống Thực thi | Trạng thái Hiện tại |
|---|---|---|---|
| `SL00-T01` | `ADR-010 Gate 1`: Negative RLS (`Tenant A/B`, `AGENCY/CLIENT`, `Branch 1/2`), `Nhóm B-Gov`, `SEC06 TECH_ADMIN`, BOPLA Server DTO | CI + Security | `Not Run` |
| `SL00-T02` | `ADR-010 Gate 2`: `200` requests đan xen trên `pg.Pool max = 4` (`PgBouncer transaction`), `6-GUC SET LOCAL` zero-leak, luật tĩnh `no-raw-pg-pool-query` | CI + Tech Lead | `Not Run` |
| `SL00-T03` | `ADR-010 Gate 3`: Fault-injection `ExternalSideEffectLeaseRunner` `3-Phase CAS` & đủ `8/8` nhánh Reaper `INV-26` (`UNKNOWN_OUTCOME` cấm retry mù) | CI + SRE | `Not Run` |
| `SL00-T04` | `ADR-010 Gate 4`: `INV-27` Multi-Subject Erasure (`privacy_erasure_system_role` `SELECT ... FOR UPDATE`), Dual Hash, `pending_erasure_ledger_ids[]`, cấm `UPDATE/DELETE` `Nhóm C` | CI + Privacy | `Not Run` |
| `SL00-T05` | `ADR-010 Gate 5`: `ADR-007` `5-Step DR Startup Fence` (`503`, `401` rollback, `Verify TRƯỚC Replay`, `hmac_key_version='v1'`, `Backup_Drill_Logs`) | CI + SRE + Privacy | `Not Run` |
| `SL00-T06..T12` | `SOLO_PILOT <-> TEAM (>= 3)`, `Break-Glass <= 240p`, Backpressure `Lane 3 = 25%`, `RV20` Flag `OFF` & `Policy DRAFT`, `200 OK` vs `409` (`INV-28`), `SEC03` Gateway & `Offboarding 2` chế độ, Migration + SQL Policy Linter + `Non-Prod Send Guard` + `Telex/VNI` A11y | CI + QA + Ops | `Not Run` |
| `SL00-UAT01..03` | `3` kịch bản *Day-in-the-Life Ops / Security / Privacy UAT* tại Mục `1.1` trên môi trường Staging đại diện | Owner/CEO, Ops, Privacy, SRE, TECH_ADMIN | `Not Run` |

---

## 2. Kế hoạch Seed & Khởi tạo Dữ liệu Nền (`Clean Bootstrap & In-flight Cutover`)

Tổng hợp nguyên văn kỷ luật từ mục `§6.1` của [M14](../../02-specs/modules/M14-ORG-ACCESS-DELEGATION.md#L752-L756), [M19](../../02-specs/modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md#L751-L757), [M20](../../02-specs/modules/M20-PRIVACY-CONSENT-RETENTION.md#L641-L645), [M23](../../02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md#L713-L717), [M24](../../02-specs/modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md#L625-L628) và [SL00 §5.1](../../02-specs/slices/SL00-SHARED-KERNEL-FOUNDATION.md#L297-L304), chốt rõ **4 câu hỏi chuyển đổi bắt buộc**:

### 2.1. Bốn Chốt Chuyển đổi Nền tảng (`SL00 Bootstrap & Cleansing`)

| Câu hỏi Cutover (`cutover-and-uat.md`) | Quy chuẩn Bắt buộc Áp dụng cho `SL00 Core Kernel` | Chủ Trách nhiệm |
|---|---|---|
| **1. Nguồn dữ liệu cũ (`Legacy Sources`)** | (a) Danh sách nhân sự thực tế `~40–45` người (`ASM-SZ-01`, gồm cả nhân sự đang làm và nhân sự đã nghỉ còn đứng tên hồ sơ/hoa hồng lịch sử `INT15`) từ bảng Excel HR/Admin; (b) Danh sách chặn liên hệ lịch sử (`UNSUBSCRIBE / HARD_BOUNCE / SPAM_COMPLAINT / MANUAL_DNC`) từ Excel/công cụ email cũ; (c) Danh sách vụ việc tranh chấp pháp lý đang mở (`Legal_Holds`) và hồ sơ DSAR / sự cố dữ liệu đang xử lý thủ công (nếu có); (d) Lịch nghỉ lễ công ty & danh mục tiền tệ cơ sở (`VND`). | `Org Admin` + `Privacy Owner` + `Ops Lead` |
| **2. Quy tắc làm sạch trước khi nạp (`Pre-Import Cleansing`)** | (a) **Định danh `M14`:** Khử trùng email/chính tả; nhân sự đang làm nạp ở trạng thái **`INVITED`** (chỉ lên `ACTIVE` sau khi xác minh MFA & gán `Role_Bindings` tường minh — **cấm tự cấp `Admin/Finance/Privacy` hoặc tự tạo `Entity_Team_Grants`**); nhân sự **đã nghỉ việc** nạp trực tiếp ở trạng thái **`OFFBOARDED`** (không có `Role_Bindings`, không đăng nhập được, giữ UUID `created_by` & quyền hoa hồng lịch sử `INT15`); ca đang bàn giao dở nạp trực tiếp `Offboarding_Cases = LOCKED_IN_HANDOVER` (tắt bão notify `M24-F05`). (b) **Tuân thủ `M20`:** Chuẩn hóa `100%` SĐT/Email chặn gửi sang **Unicode `NFKC` + `E.164` / lowercase email** (`ADR-007`) rồi băm bằng **`endpoint_lookup_hmac_key` (`hmac_key_version = 'v1'`)**. | `Data Steward` + `Org Admin` + `Privacy Owner` |
| **3. Điểm cắt dữ liệu & Trình tự Cưỡng chế (`Cutover Cutoff Rule`)** | **Bước 1 (`M14`):** Bootstrap `Tenants` ở `SOLO_PILOT` với đúng **`1` Pháp nhân (`multi_legal_entity_mode = false`) & `2` Chi nhánh (`HCM`, `HN` — `multi_branch_mode = true`)** theo `GM-08` + `1` `AGENCY Workspace` + tài khoản `Owner/CEO` (MFA). **Bước 2 (`M23`):** Khởi tạo `M23.Audit_Logs` phân vùng tháng đầu + tương lai, nạp cấu hình/fixture nền `CURRENCY_ALLOWLIST = ['VND']` *(DDL bảng `Shared_Dictionaries` & `Shared_Templates` dời sang `SL02 §4.3` theo `SL00#L272`)*, nạp mọi chính sách mở (`GAP-16`, `GAP-17`, ngưỡng tài chính) ở **`DRAFT Fail-Closed`**, khóa `100%` cờ ngoài `SL00 = OFF` (`RV20`), **cấm bơm tờ trình phê duyệt lịch sử trước `T_cutover` vào `Internal_Outbox_Events`**, thu hồi `100%` phiên pilot cũ + ép xóa PWA cache (`M23-F02`), bật **`Non-Prod Send Guard`** trên mọi môi trường không phải Production. **Bước 3 (`M20`):** Nạp xong **`100%` `Endpoint_Suppressions` & `Legal_Holds` TRƯỚC khi nạp `Contacts/Leads` hoặc mở kênh ở `SL02`**; khóa cứng **`Consent_State = UNKNOWN`** cho danh bạ cũ thiếu chứng từ đồng ý (cấm điền `GRANTED`); giữ nguyên mốc gốc `received_at / valid_request_received_at / awareness_at` cho DSAR/sự cố đang mở (cấm reset đồng hồ pháp lý `RV16`); cấp phát đồng nhất `hmac_key_version = 'v1'` trên đủ `6` bảng (`5` bảng `M20` + `M19.Outbound_Intents`). **Bước 4 (`M19` & `M24`):** Khóa quy trình 3 pha `Freeze -> Delta Reconcile -> Cutover` trên `M19` (cấm đẩy lệnh gửi dở dang chưa rõ trạng thái từ công cụ cũ vào `Outbound_Intents`), dựng nền `M24` trên `LANE_3` gắn `cutover_origin_mode = 'CUTOVER_INFLIGHT'` tắt `100%` `Internal_Notifications` lịch sử (`EXPIRED_DR_SKIPPED`) và seed `Permission_Cache_Versions` từ `M14`. | `SRE Lead` + `Ops Lead` + `Privacy Owner` |
| **4. Miễn trừ hợp lệ có kiểm soát (`Controlled Legacy Exceptions`)** | (a) Toàn bộ thao tác cấp quyền tự duyệt trong pha khởi tạo `SOLO_PILOT` được phép chạy nhưng **bắt buộc gắn `self_approved_in_pilot_mode = true`** và chỉ được gỡ sau biên bản hậu kiểm của `>= 3` người phê duyệt độc lập khi nâng lên `TEAM` (`GM-08`); (b) Các bảng chính sách chưa có quyết định phòng ban (`Legal_Deadline_Policies`, `Retention_Policies`, `Processing_Records`, `Vendor_Data_Flows`, `Policy_Versions` mở) được phép giữ `DRAFT Fail-Closed` để không kẹt khởi tạo `SL00`, đồng thời chặn tự động tính hạn/tự xóa/chuyển dữ liệu AI cho tới khi duyệt `ACTIVE`; (c) Các bảng `M14`/`M20` giữ logical UUID chưa gắn Physical Cross-Module FK sang `M01/M08/M16` ở `SL00` (gắn `NOT VALID -> VALIDATE CONSTRAINT` ở `SL02`/`SL04`). | `Owner/CEO` + `Tech Lead` + `Privacy Owner` |

### 2.2. Bảng Tham số Seed Chuẩn `SL00` (`GM-08` & `ADR-010`)

| Nhóm Cấu hình Seed | Giá trị Khởi tạo Chuẩn tại `SL00` | Cơ sở Quyết định |
|---|---|---|
| Cơ cấu Pháp nhân / Chi nhánh (`O08a`) | `1` Pháp nhân (`default_legal_entity_id`, `multi_legal_entity_mode = false`) + `2` Chi nhánh (`HCM`, `HN`, `multi_branch_mode = true`) | `GM-08` (`GAP-M14-03` đã đóng) |
| Chế độ Vận hành & An ninh (`GAP-15`) | `operating_mode = 'SOLO_PILOT'`, `team_mode_min_approvers = 3`, `break_glass_max_ttl_minutes = 240`, `Non-Prod Send Guard = ON` | `GM-08` (`GAP-15` đã đóng) |
| Mật mã `HMAC` (`ADR-007`) | `2` khóa KMS tách biệt (`endpoint_lookup_hmac_key` & `deletion_ledger_hmac_key`), đồng bộ **`hmac_key_version = 'v1'`** trên đủ `6` bảng | `ADR-007`, `SL00 §2.1` |
| Bảo vệ `CLIENT` & `AI` (`O06`, `M20-F07`) | `client_workspace_allowed_data_mode = 'AGGREGATE_ONLY'`; `M20.Placeholder_Vault` khóa cứng `OFF / Fail-Closed` tới `SL07A` | `GM-07`, `GAP-M14-02`, `GAP-M20-07` |
| Lịch & Chính sách Mở (`GAP-16`, `GAP-17`) | Lưu UTC, hiển thị `Asia/Ho_Chi_Minh`; `System_Calendars`, `Legal_Deadline_Policies`, `Retention_Policies`, `DLP Rules` giữ **`DRAFT Fail-Closed`** | `INV-14`, `GAP-16`, `GAP-17` |
| Cờ Tính năng (`M23-F09`, `RV20`) | Bật duy nhất lõi `SL00`; **khóa cứng `OFF`** toàn bộ `5` Umbrella Slice Flags (`SL01_INTERNAL_WORK`..`SL05_FINANCE_CORE`) và mọi cờ `SL01–SL11` / `Hardening` | `SL00 §2.3`, `RV20` |

---

## 3. Lộ trình Pilot Nội bộ Kỹ thuật & Tiêu chí Nghiệm thu (`Technical Pilot Cohort`)

Vì `SL00` là lát cắt nền tảng không trực tiếp phục vụ nhân viên kinh doanh/chuyển giao cuối, lộ trình thí điểm chia thành **2 đợt kiểm chứng chặt chẽ** trước khi ký `Done SL00` mở khóa triển khai `SL01`:

1. **Đợt 1 — Staging & `Testcontainers` Verification Cohort (`3–5` ngày làm việc):**
   - **Thành phần:** `Tech Lead / SRE Lead` (`1–2` kỹ sư), `QA / Security Reviewer` (`1`), `Privacy Owner` (`1`), `Owner/CEO` (`1`).
   - **Hoạt động:** Chạy `Clean Install` `0001..0006` dưới `migration_owner_role` + `SQL Policy Linter` + `eslint-plugin-boundaries` + `dependency-cruiser`; thực thi trọn bộ **`5/5` cổng CI `Testcontainers` trên PostgreSQL `16` thật (`SL00-T01..12`)**; chạy diễn tập `SL00-UAT01..03` trên môi trường Staging (bật `Non-Prod Send Guard`).
   - **Tiêu chí vượt Đợt 1:** `0` lỗi lint/boundary/SQL policy, `100%` ca `SL00-T01..12` có log chạy thực đạt chuẩn dưới `4` runtime roles `NOBYPASSRLS`, `0` dòng rò rỉ xuyên tenant/workspace/`TECH_ADMIN`, đo `Principal_Permission_Versions` `< 1ms` trong Shared Buffers và `Lane 3` giảm về `25%` khi `Lane 1 > 500ms`.
2. **Đợt 2 — Production Clean Bootstrap & DR Drill Sign-Off (`2–3` ngày làm việc):**
   - **Thành phần:** `Owner/CEO`, `Ops/Security Admin`, `Privacy Owner`, `SRE Lead`.
   - **Hoạt động:** Khởi tạo môi trường Production sạch `1` Pháp nhân / `2` Chi nhánh ở `SOLO_PILOT` (giữ toàn bộ cờ nghiệp vụ `SL01–SL11 = OFF`), nạp xong `Endpoint_Suppressions` & `Legal_Holds` hiện hữu, thực hiện **01 cuộc diễn tập SQL DR `5` bước thật trên môi trường restore cô lập** từ backup thật của Production và ghi biên bản `M23.Backup_Drill_Logs`.
   - **Tiêu chí thoát (`Done SL00` để mở khóa `SL01`):** Đủ biên bản ký nhận `SL00-UAT01..03` (`Owner/CEO` + `Privacy Owner` + `SRE Lead`), biên bản `Backup_Drill_Logs` có `gate_status = PASSED`, chứng cứ negative-test `100%` cờ `SL01–SL11 = OFF` và có danh sách `Alert Owner` có người trực thực tế.

---

## 4. Kịch bản Quay lui Vận hành/Ops (`Business/Ops Rollback`), Xả An toàn Outbox & SOP 1 Trang

### 4.1. Quy trình Quay lui Không Phá hủy (`Non-Destructive Rollback` — `INV-15`)

Tắt Feature Flag (`M23-F09`) hoặc hạ phiên bản app **không tự hoàn tác dữ liệu đã ghi vào PostgreSQL (`INV-15`)**. Khi phát hiện sự cố nghiêm trọng sau `2–3` ngày vận hành `SL00` (ví dụ: sai cấu hình phân quyền/RLS, lỗi worker vòng lặp, hoặc nghi ngờ rò rỉ phiên), kích hoạt quy trình **5 bước bắt buộc**:

1. **Bước 1 — Khóa Tức thì Bề mặt Ghi & Cắt Phiên (`0–5` phút):**
   - `SRE Lead / Security Admin` bật cờ **`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`** (`ADR-007` Bước 1) để đóng băng tức thì `3` làn Queue `M24-F07` và khóa mọi lệnh đột biến, đồng thời tắt các cờ phụ trợ liên quan trên `M23-F09` (`Feature_Flag_Configs = OFF`).
   - Nếu nghi ngờ rò rỉ quyền/phiên: chạy bump `M14.Principal_Permission_Versions` (`reason = 'SECURITY_INCIDENT'`) để `M23-F02` thu hồi `100%` `User_Sessions` và ép xóa sạch `TanStack Query` + PWA offline cache (`401`).
2. **Bước 2 — Xuất Biên bản Đối soát Giao dịch Quản trị (`Ai chịu trách nhiệm?`):**
   - **`Security Admin`** phối hợp **`Privacy Owner`** trích xuất bảng đối soát Read-Only từ **`M23.Audit_Logs`**, **`M23.Approval_Requests/Decisions`**, **`M14.Offboarding_Cases`** và **`M20.Privacy_Requests/Endpoint_Suppressions`** cho toàn bộ khoảng thời gian từ lúc bật đến lúc đóng khóa (`T_start .. T_lock`), kiểm đếm số thay đổi quyền, yêu cầu Break-Glass và bản ghi tuân thủ đã phát sinh để đối chiếu trước khi mở lại.
3. **Bước 3 — Đóng băng & Xả An toàn Dual Outbox (`Chống Gửi Bù Bất Ngờ`):**
   - **`SRE Lead`** kiểm tra đồng thời `3` hàng đợi: **`M23.Internal_Outbox_Events` (`Lane 2`)**, **`M19.Outbound_Intents` (External)** và **`M24.Internal_Notifications`**:
     - **Bản ghi chưa qua socket / đang chờ (`QUEUED`, `RETRY_WAITING`, `PENDING`):** Nếu đã quá cửa sổ hợp lệ hoặc thuộc sự kiện bị vô hiệu bởi sự cố, chuyển trạng thái an toàn sang **`CANCELLED_BY_DR_GATE`** (`M23-F12`), **`EXPIRED_CANCELLED`** (`M19`) và **`EXPIRED_DR_SKIPPED`** (`M24`) — **tuyệt đối không để nguyên trạng thái `QUEUED` khiến worker xả bù hàng loạt khi bật lại**.
     - **Bản ghi đang dở hoặc đã chạm socket (`DISPATCHING` với `http_attempted_at IS NOT NULL` / `UNKNOWN_OUTCOME`):** Khóa cứng `allow_auto_retry = false`, chuyển `UNKNOWN_OUTCOME` theo `INV-26` và bàn giao danh mục đối soát thủ công cho `Ops Lead` + `Integration Owner` (**cấm retry mù**).
     - **Bản ghi trên `Internal_Dead_Letter_Queue`:** Giữ nguyên để phân tích nguyên nhân gốc; chỉ replay chọn lọc sau khi vá lỗi và xác nhận dedup.
4. **Bước 4 — Tái dựng Phụ trợ & Giữ Nguyên SSoT (`Non-Destructive`):**
   - Xóa trắng và dựng lại **`M24.Permission_Cache_Versions`** và **`M24.Read_Model_Projections`** từ dữ liệu SSoT của `M14/M20/M23` (`INV-03`, `INV-25`).
   - **Ranh giới Cấm Tuyệt đối:** **Nghiêm cấm `DROP`, `TRUNCATE`, `UPDATE` hoặc `DELETE`** đối với mọi bảng `Nhóm C` (`M23.Audit_Logs`, `M23.Approval_Decisions`, `M23.Backup_Drill_Logs`, `M14.Security_Revocation_Ledger`, `M20.Consent_Logs`, `M20.Deletion_Ledger`, `M19.Send_Attempts`) và không được xóa bất kỳ bản ghi nào trong `M20.Endpoint_Suppressions` hay `M20.Legal_Holds`.
5. **Bước 5 — Mở khóa Có Kiểm soát:**
   - Sau khi vá lỗi và chạy lại bộ smoke test (`Login MFA`, `6-GUC RLS`, `Rollback 401`, `M20.VerifyPostRestoreComplianceGate = PASSED`), `SRE Lead` & `Privacy Owner` ghi nhận vào `M23.Backup_Drill_Logs` / `Audit_Logs` rồi mới gỡ `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`.

### 4.2. Đầu mục Tài liệu Hướng dẫn Thao tác Ngắn (`SOP 1 Trang theo Vai trò` — Chuẩn bị Trước Ngày Bật `SL00`)

| Mã SOP | Vai trò Sử dụng | Đầu mục Nội dung Bắt buộc trên Đúng `1` Trang A4 | Chủ Biên soạn |
|---|---|---|---|
| `SOP-SL00-01` | `Owner/CEO` & `Org Admin` | (1) Đăng nhập MFA & kiểm tra `1` Pháp nhân / `2` Chi nhánh (`HCM`, `HN`); (2) Mời nhân sự `INVITED` & gán `Role_Bindings` đúng phạm vi (không cấp nhầm `Admin/Finance`); (3) Checklist hậu kiểm `self_approved_in_pilot_mode = true` và nâng `SOLO_PILOT -> TEAM (>= 3)` ; (4) Cách duyệt/từ chối `Break-Glass <= 240p` trên `/ops/security`. | `Ops Lead` + `Security Admin` |
| `SOP-SL00-02` | `Ops / Security Admin` | (1) Bản đồ `4` màn hình `/ops/platform`, `/ops/security`, `/ops/config`, `/ops/integrations`; (2) Cách nhận diện huy hiệu `DRAFT Fail-Closed` và quy trình bật/tắt `Feature_Flag_Configs` (`RV20`, kiểm Dependency Closure); (3) Mở & theo dõi `Offboarding_Cases` (`OFFBOARD` vs `BRANCH_TRANSFER`) bàn giao `Custodian`; (4) Thao tác xử lý cảnh báo `Security_Anomaly_Alerts`. | `Security Admin` + `Tech Lead` |
| `SOP-SL00-03` | `Privacy Owner` | (1) Trình tự nạp & chuẩn hóa `NFKC/E.164` cho `Endpoint_Suppressions` & `Legal_Holds` (`hmac_key_version = 'v1'`); (2) Xử lý `Privacy_Requests` (DSAR), đặt/gỡ `Legal_Hold` & xác minh `INV-27` xóa PII đa chủ thể (`pending_erasure_ledger_ids[]`); (3) Đọc kết quả `VerifyPostRestoreComplianceGate` (`pending_reapply_count == 0`) trước khi ký mở khóa DR. | `Privacy Owner` |
| `SOP-SL00-04` | `SRE Lead` | (1) Giám sát `5` PG pools, `PgBouncer transaction mode`, `3` làn Queue & đèn báo Backpressure `Lane 3 = 25%`; (2) Xử lý bản ghi `UNKNOWN_OUTCOME` trên `8-Branch Reaper` (cấm retry mù); (3) Checklist thực thi **`5-Step SQL DR Startup Fence`** (`ADR-007`) + xả an toàn Dual Outbox + ghi `Backup_Drill_Logs`; (4) Quy trình kích hoạt `503` khi Business/Ops Rollback. | `SRE Lead` + `Tech Lead` |
