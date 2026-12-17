# ADR-010 — Physical Engineering Blueprint: Single-Cluster PostgreSQL-First & Stack Pinning

**Status:** `Approved (Wave 6 Step 20b-1 — DEC-20261205-STEP20B1-GRILL-ME; Closes GAP-02 & GAP-18; Rolling-Wave Activated for SL00 Core Kernel Only per DEC-20261216-STAGE-GATE-SL00; SL01 HOLD_IN_DOCS_ONLY; SL02–SL11 Locked)`  
**Phạm vi:** Toàn hệ thống (`SL00–SL11`, `M01–M24`, `C01–C24`; trọng tâm khóa nền tảng vật lý cho `SL00 Shared Kernel`, `M14`, `M19`, `M20`, `M23`, `M24`, `M06`, `M09`, `M13`, `M18`)  
**Truy vết:** [Master v2.0](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`2.7–2.8`, `5.1`, `6.1–6.8`, `7.1–7.9`, `NFR01..12`, `ONFR01..05`), [INVARIANTS.md](../INVARIANTS.md) (`INV-01..28`), [INDEX.md](../INDEX.md), [UX-IA-DESIGN-SYSTEM.md](../UX-IA-DESIGN-SYSTEM.md), [ADR-001](ADR-001-BASELINE-AND-STACK.md), [ADR-002](ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md), [ADR-003](ADR-003-PERMISSION-VERSION-CACHE-AND-MODE-GOVERNANCE.md), [ADR-004](ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-006](ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md), [ADR-007](ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [ADR-008](ADR-008-OMNICHANNEL-CONTRACTS-RECEIPTS-AND-CROSS-EVENTS.md), [ADR-009](ADR-009-M16-WORK-PROJECTS-TASK-CORE-BOUNDARIES.md), [RAID.md](../../03-planning/RAID.md) (`ASM-SZ-01..10`), [GAPS.md](../../03-planning/GAPS.md) (`GAP-02`, `GAP-18`, `GAP-M06-03`), [DEC-20261205-STEP20B1-GRILL-ME](../../03-planning/audits/wave6-step20b1-grill-me-decisions-20261205.md) (`GM6-01..07`)

---

## Context

1. Tại [ADR-001](ADR-001-BASELINE-AND-STACK.md), dự án định hướng `Modular Monolith / PostgreSQL` với stack tham chiếu `TypeScript / React / NestJS / PostgreSQL` (`Master 2.8`), nhưng chủ động giữ mở `GAP-02` (chưa pin phiên bản Runtime/Framework/ORM/Migration) và `GAP-18` (chưa chốt động cơ Read Model/Search/Queue `M24-F01/06/07/08` & chu kỳ Partition/Archiving) cho tới khi hoàn tất đặc tả toàn bộ `24/24` module.
2. Sau khi khép trọn vẹn **`24/24` đặc tả module** và **`24` Public Contracts** (`C01–C24`, đồng bộ `Master v2.0`), toàn bộ ràng buộc kỹ thuật nền tảng đã lộ diện đầy đủ với độ khắt khe cao:
   - **Quy mô thực tế (`ASM-SZ-01..10` tại [RAID.md](../../03-planning/RAID.md)):** Đội phát triển `1–3` kỹ sư kết hợp AI Coding Agent (`Self-build`), phục vụ `~40–45` tài khoản nội bộ trên `2` chi nhánh thuộc **`1` pháp nhân duy nhất** (`multi_branch_mode = true`, `multi_legal_entity_mode = false` theo `GM-08`), `<= 5.000` đơn đối tác/tháng (`M21`), `50` phiên hoạt động đồng thời, đỉnh `50 req/s` (`NFR03`). Tổng thiết kế toàn kho gồm `300` bảng logic chuẩn `ADR-004` cho `22` module Wave 1–5 (**chốt `347` bảng** cho `24/24` module gồm `M21` & `M22` tại `RAID.md` & `INDEX.md`), được kích hoạt phân kỳ theo lát cắt (`Schema-Complete, Runtime-Phased`: `SL00: 60` bảng DDL `0001..0006` đã khóa $\rightarrow$ `SL00–SL03: ~71` bảng $\rightarrow$ `SL00–SL05: ~136–137` bảng $\rightarrow$ `SL06: +6` bảng $\rightarrow$ `SL07A: +19` bảng $\rightarrow$ `SL07B: +3` bảng nâng cao).
   - **Ràng buộc CSDL & Giao dịch không thể thỏa hiệp:** Bộ **`6` biến GUC `SET LOCAL` + `FORCE ROW LEVEL SECURITY`** dưới `5` DB roles `NOBYPASSRLS` (`ADR-002`); trình biên dịch SQL động 6 tầng hội `CompileScopeFilter` (`C14`); `UNIQUE NULLS NOT DISTINCT` (`M09`, `M18`, `M24`); `EXCLUDE USING gist` với `btree_gist` (`M09.Finance_Periods`, `M13.Resource_Bookings`); khóa kỳ `SELECT ... FOR KEY SHARE` trên `4` sổ kỳ độc lập (`M09`); `3` làn Queue `SELECT ... FOR UPDATE SKIP LOCKED` kết hợp CAS Fencing `3` pha + Bảng Quyết định Reaper `8` nhánh (`INV-26`); xóa PII đa chủ thể trên `Lane 3` dưới `privacy_erasure_system_role` giữ nguyên `content_sha256` gốc (`INV-27`); và Hybrid RAG `pg_trgm + pgvector` tại `SL07B` (`M06.AI_Knowledge_Chunks`, `GAP-M06-03`).
3. Phiên `/grill-me` Bước `20b-1` ([DEC-20261205-STEP20B1-GRILL-ME](../../03-planning/audits/wave6-step20b1-grill-me-decisions-20261205.md)) đã phê duyệt trọn bộ `7/7` quyết định (`GM6-01..07 = Phương án A`) để khóa cứng bản thiết kế kỹ thuật vật lý tại `ADR-010` này, chính thức **đóng `GAP-02` và `GAP-18`** trước khi đóng gói `SL00–SL11`.

---

## Đề nghị

1. **Khóa Phiên bản Tech Stack Chính thức & Kiến trúc `Single-Cluster PostgreSQL-First` (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-02, GM6-04, GM6-07` — Đóng `GAP-02`):**
   - Toàn hệ thống xây dựng theo mô hình **Modular Monolith một ngôn ngữ (`TypeScript Strict`) trên `1` cụm Managed PostgreSQL duy nhất**; **tuyệt đối không triển khai** Redis, Kafka, RabbitMQ, Elasticsearch, ClickHouse, Vector DB rời hay Microfrontend trong suốt lộ trình `SL00–SL07B` (`ASM-SZ-05..10`, `Master 2.8#L365`).
   - **Bảng Pin Phiên bản Chuẩn cho Giai đoạn Triển khai (sau khi qua `Stage-Gate GAP-01`):**

| Tầng Kỹ thuật | Công nghệ & Phiên bản Pin Cứng | Lý do Kỹ thuật & Ràng buộc Tương thích |
|---|---|---|
| **Runtime & Ngôn ngữ** | `Node.js 22 LTS` (`>= 22.12.0`) + `TypeScript 5.7+` (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`) | Thống nhất `1` ngôn ngữ xuyên Web/API/Worker/Migrations/Tests (`ADR-001`), tối ưu cho đội `1–3` kỹ sư + AI Coding Agent. |
| **Backend HTTP & DI** | `NestJS 11.x` chạy trên `@nestjs/platform-fastify` (`Fastify 5.x`) + `Zod 3.24+` | Giữ cấu trúc Module/DI rõ ràng cho `24` module nghiệp vụ, đạt thông lượng cao và ngân sách `Webhook ACK p95 <= 1s` (`ONFR02`), `API p95 <= 800ms` (`NFR01`). |
| **Frontend & UI System** | `React 19.x` + `Vite 6.x` + `Tailwind CSS v4` + `shadcn/ui` (`Radix UI`) + `TanStack Router` + `TanStack Query v5` + `React Hook Form` | SPA tách cứng `3` Route Shell (`/app/*`, `/portal/*`, `/ops/*`) + `/ext/*` theo [UX-IA-DESIGN-SYSTEM.md](../UX-IA-DESIGN-SYSTEM.md); mã nguồn component nằm trực tiếp trong `packages/ui` để AI Coding Agent kiểm soát `100%` DOM/A11y (`NFR10`). |
| **CSDL Giao dịch, Queue, Search, BI & Vector** | `Managed PostgreSQL 16` (`>= 16.4`, tương thích tiến `PostgreSQL 17`) | Hỗ trợ gốc `UNIQUE NULLS NOT DISTINCT` (PG 15+), `FORCE ROW LEVEL SECURITY`, `SKIP LOCKED`, `FOR KEY SHARE`, `EXCLUDE USING gist` và `pgvector >= 0.8.0` (`iterative_scan`). |
| **Data Access & SQL Builder** | `Kysely 0.27+` (Type-Safe SQL Query Builder) + `pg 8.13+` (`node-postgres`) | Sinh SQL tường minh `1:1` không qua engine ngầm, kết hợp hoàn hảo với `SET LOCAL` 6-GUC, `CompileScopeFilter` 6 tầng, `SKIP LOCKED`, `FOR KEY SHARE` và `EXCLUDE USING gist`. |
| **SQL Migration & Codegen** | `node-pg-migrate 7.x` (SQL-first forward-only) + `kysely-codegen` + Custom SQL Policy Linter | Bảo toàn tuyệt đối `INV-15` (migration đã chạy bất biến), kiểm chứng tĩnh `FORCE RLS` và `4` nhóm bảng `ADR-004` ngay trong CI. |
| **Object Storage & Antivirus** | S3-Compatible Private Storage (`AWS S3` / `Cloudflare R2` / `MinIO` nội bộ) + `ClamAV` daemon worker | Bucket `100%` private (`block public access`), **cấm trả raw presigned URL cho tệp nhạy cảm**; mọi luồng tải đi qua `Download Gateway SEC03` sau khi `scan_status = 'CLEAN'` (`ADR-006`). |
| **Secret Vault / KMS** | Cloud KMS (`AWS KMS` / `GCP KMS`) hoặc `HashiCorp Vault` (Envelope Encryption) | Lưu tách biệt OAuth/Webhook secrets (`ADR-005`) và `2` khóa `endpoint_lookup_hmac_key` vs `deletion_ledger_hmac_key` kèm đa phiên bản `ACTIVE + VERIFY_ONLY` (`ADR-007`). |
| **Observability** | `OpenTelemetry SDK` + `Pino 9.x` Structured JSON Logger (kèm PII/Secret Redactor) | Truyền `correlation_id` xuyên HTTP $\rightarrow$ Outbox $\rightarrow$ Worker (`NFR11`); cấm ghi plaintext SĐT/Email/CCCD/Token/Prompt thô ra log. |
| **Testing Harness** | `Vitest 2.x/3.x` + `@testcontainers/postgresql` + `Playwright 1.49+` | Chạy kiểm thử tích hợp trên PostgreSQL `16` thật có đủ `5` extensions & `5` roles `NOBYPASSRLS` (tuyệt đối cấm mock bằng SQLite/`pg-mem`). |

2. **Tầng Data Access, Cô lập Connection Pool & Thực thi `6-GUC SET LOCAL + FORCE RLS` Không Rò Rỉ (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-04`, `ADR-002`, `ADR-003`, `INV-13`):**
   - **Năm (`5`) PostgreSQL Roles chuẩn (tuyệt đối `NOSUPERUSER`, `NOBYPASSRLS` trên mọi role runtime):**
     1. `migration_owner_role`: chỉ dùng trong pipeline CI/CD deploy chạy DDL và định nghĩa RLS policy; ứng dụng runtime không giữ thông tin xác thực của role này.
     2. `app_runtime_role` (`NOSUPERUSER NOBYPASSRLS`): phục vụ lưu lượng HTTP API đồng bộ (`apps/api`).
     3. `worker_runtime_role` (`NOSUPERUSER NOBYPASSRLS`): phục vụ các worker nền `M19 / M23 / M24` (`apps/worker`), bị tước quyền `UPDATE/DELETE` trên mọi bảng `Nhóm C`.
     4. `privacy_erasure_system_role` (`NOSUPERUSER NOBYPASSRLS`): chỉ cấp riêng cho worker xóa PII đa chủ thể trên `Lane 3` (`INV-27`), có quyền `UPDATE` có kiểm soát (qua cột/trigger guard) trên các cột văn bản cho phép scrub của bảng `Nhóm A Content-Immutable` và bị tước hoàn toàn quyền ghi trên `Nhóm C Append-Only`.
     5. `maintenance_compliance_role` (`NOINHERIT NOSUPERUSER NOBYPASSRLS`): chỉ kích hoạt trong quy trình `DR Startup Fence` (`MAINTENANCE_COMPLIANCE_LOCK`) để chạy `M20.VerifyPostRestoreComplianceGate` fan-out từng `(tenant_id, workspace_id)` dưới `BindDbTransactionContext(workspace_type = 'SYSTEM', acting_mode = 'SYSTEM_WORKER')` (`ADR-007`).
   - **Mẫu Bắt buộc `ScopedDbTransactionRunner` (Chống `100%` rò GUC qua Connection Pool):**
     - Mọi truy vấn đọc/ghi nghiệp vụ bắt buộc đi qua `ScopedDbTransactionRunner.run(ctx, async (trx) => { ... })` lưu ngữ cảnh trong `AsyncLocalStorage`:
       ```sql
       BEGIN;
       SELECT
         set_config('app.current_tenant_id', $1, true),
         set_config('app.current_workspace_id', COALESCE($2, ''), true),
         set_config('app.current_workspace_type', $3, true),
         set_config('app.current_principal_id', $4, true),
         set_config('app.current_permission_version', $5::text, true),
         set_config('app.current_acting_mode', $6, true);
       -- Thực thi truy vấn Kysely + Entity-Mapped CompileScopeFilter (6 tầng AND)
       COMMIT; -- hoặc ROLLBACK khi lỗi; tham số is_local = true tự động xóa sạch cả 6 GUC ngay khi kết thúc Tx
       ```
     - Luật tĩnh ESLint (`no-raw-pg-pool-query`) chặn biên dịch nếu bất kỳ module `m01..m24` nào nhập trực tiếp `pg.Pool` hoặc chạy truy vấn ngoài `ScopedDbTransactionRunner`, ngoại trừ đúng **2 cổng `SECURITY DEFINER` (`SET search_path = pg_catalog, public`)** đã khóa tại `ADR-002`: (a) `ResolveConnectionScopeByWebhookEndpoint` (chỉ đọc `Channel_Connections` để bootstrap GUC cho webhook) và (b) `PORTAL_CLIENT` Write Port (xác minh `actor_id == app.current_principal_id` + `Contract_Workspace_Grants` trước khi ghi có kiểm soát).
   - **Cô lập Vật lý `5` Connection Pools & Quy tắc `PgBouncer Transaction Mode`:**
     - Khởi tạo tách biệt các `pg.Pool` có trần kết nối riêng để `Lane 3` không bao giờ làm cạn kết nối của `API` và `Lane 1` (`ADR-005`):
       - `api_pool` (`app_runtime_role`, ví dụ `max = 20`, `statement_timeout = 5000ms` cho truy vấn thường / `READ ONLY + SET LOCAL statement_timeout = '5000ms'` cho `M18.Adhoc_Report_Queries`).
       - `worker_lane1_pool` (`worker_runtime_role`, `max = 10` — ưu tiên Webhook `ONFR02`, Inbox `M03`, Tiền `M09`, SLA `M11`, Revoke `M23-F02`).
       - `worker_lane2_pool` (`worker_runtime_role`, `max = 8` — `M23-F12 Internal_Outbox_Events`, `M24-F06` Read-Model sync, `M16` events).
       - `worker_lane3_pool` (`worker_runtime_role`, `max = 6` — Backfill, `SEC04` Remote Fetch, Bulk `M04`, Export `M24-F08`, AI `M06`, BI `M18`, Import `M21/M22`).
       - `privacy_erasure_pool` (`privacy_erasure_system_role`, `max = 2` — chuyên trách `INV-27` trên `Lane 3`).
     - Khi triển khai qua `PgBouncer` của Managed PostgreSQL: bắt buộc cấu hình **`pool_mode = transaction`**, cấm tuyệt đối dùng lệnh `SET` cấp session (chỉ dùng `SET LOCAL` / `set_config(..., true)` trong khối `BEGIN..COMMIT`), tắt named prepared statements nếu phiên bản PgBouncer < 1.21, và mở `1` kết nối TCP trực tiếp (bypass PgBouncer) chỉ dành riêng cho kênh đánh thức `LISTEN/NOTIFY` của Queue Engine.
   - **Khóa Đồng thời Chuẩn Hoá trên PG (`M09` & `M13`):**
     - Mọi lệnh hạch toán thường trên `M09` (và `M10/M05/M17` qua `C09-P08 AcquireOpenFinancePeriodFence`) chỉ lấy **`SELECT ... FOR KEY SHARE`** trên `M09.Finance_Periods` theo đúng thứ tự khóa chuẩn (`Finance_Periods UUID ASC -> Payments -> Payment_Obligations -> Payment_Allocations -> Refund_Reservations`); duy nhất lệnh `CLOSE_PERIOD` lấy `SELECT ... FOR UPDATE` và `ROLLBACK` nhả khóa ngay nếu còn vướng điều kiện tiên quyết (`GM3-04`).

3. **Cấu trúc Monorepo, Luật Khóa Import Graph (`M01–M24`), Chuẩn SQL Migration `Nhóm A/B/C` & Đồng bộ `lease_owner_id` (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-05`, `ADR-004`, `INV-15`):**
   - **Cây thư mục chuẩn Monorepo (`pnpm` workspaces + `Turborepo` — *chỉ khởi tạo sau khi qua cổng `Stage-Gate GAP-01`*):**
     ```text
     crm-monorepo/
     ├── apps/
     │   ├── api/                 # NestJS 11 + Fastify 5 HTTP API & Download Gateway SEC03
     │   │   └── src/modules/     # m01..m24 (mỗi module tách public-ports/ vs internal/)
     │   ├── worker/              # 3-Lane PG Worker Pools + 8-Branch Reaper + Privacy Erasure
     │   └── web/                 # React 19 + Vite 6 (/app/* AGENCY, /portal/* CLIENT, /ops/*, /ext/*)
     ├── packages/
     │   ├── contracts/           # DTOs, Zod schemas, Port interfaces & Domain Event payloads (C01..C24)
     │   ├── shared-kernel/       # ScopedDbTransactionRunner (6-GUC), CompileScopeFilter, PG Queue/Reaper, INV-27 helper
     │   ├── policy/              # Safe AST Evaluators (M04 Segment, M18 KPI/Adhoc, M23 Approval/Policy_Versions)
     │   ├── ui/                  # Design System shadcn/ui + Tailwind v4, Split-View, Error/BOPLA primitives
     │   └── db-migrations/       # Forward-only numbered SQL migrations + SQL Policy Linter + Kysely types
     └── turbo.json
     ```
   - **Khóa Cứng Đồ thị Phụ thuộc (`Import Graph Enforcement` bằng `eslint-plugin-boundaries` + `dependency-cruiser`):**
     ```mermaid
     flowchart TD
       Apps["apps/api & apps/worker (Composition Root)"] --> Mods["modules/m01..m24 (Domain Modules)"]
       Web["apps/web (3 Route Shells)"] --> UI["packages/ui"]
       Web --> Contracts["packages/contracts (C01..C24 DTOs & Schemas)"]
       Mods --> Contracts
       Mods --> Policy["packages/policy"]
       Mods --> Kernel["packages/shared-kernel (6-GUC Runner, Outbox, Queue)"]
       Kernel --> DBTypes["packages/db-migrations (Generated Kysely Row Types)"]
     ```
     - **Ba luật cấm vi phạm trong CI (`0` warning allowed):** (1) Module `mXX` **tuyệt đối cấm** `import` bất kỳ file nào trong `modules/mYY/internal/**` hoặc truy vấn trực tiếp bảng SQL thuộc sở hữu của `mYY`; mọi giao tiếp liên module bắt buộc đi qua Port interface đăng ký tại `packages/contracts` (`C01..C24`) hoặc phát sự kiện qua `M23-F12 Internal_Outbox_Events` trong cùng DB transaction (`INV-06`); (2) `apps/web` và `packages/ui` cấm import `packages/shared-kernel` hoặc `packages/db-migrations`; (3) Domain logic bên trong `m01..m24` cấm gọi trực tiếp SDK nhà cung cấp ngoài (Zalo, Meta, Google, OpenAI/Anthropic, S3) — mọi kết nối ngoài phải đi qua `C19` (`M19`) và cổng kiểm duyệt `C20` (`M20`).
   - **Chuẩn SQL Migration Forward-Only & Kiểm định Tự động `4` Nhóm Bảng `ADR-004` (`INV-13`, `INV-15`):**
     - Mỗi tệp migration `NNNN_<slice>_<module>_<desc>.sql` chạy dưới `migration_owner_role` theo quy tắc `Expand -> Migrate -> Contract` (cấm sửa tệp migration đã merge `INV-15`).
     - Trình **SQL Migration Policy Linter** trong CI tự động từ chối PR nếu bất kỳ bảng mới nào thiếu:
       1. `ALTER TABLE <tbl> ENABLE ROW LEVEL SECURITY;` + `ALTER TABLE <tbl> FORCE ROW LEVEL SECURITY;` kèm policy kiểm `nullif(current_setting('app.current_tenant_id', true), '')::uuid` (Fail-Closed khi rỗng).
       2. Đúng bộ cột cơ sở của `1` trong `4` nhóm `ADR-004`:
          - **`Nhóm A` (`Scoped Business Entity`):** `12` cột chuẩn (`id`, `tenant_id`, `workspace_id NOT NULL`, `branch_id`, `legal_entity_id`, `business_line_id`, `created_at`, `updated_at`, `created_by`, `updated_by`, `row_version bigint NOT NULL DEFAULT 1`, `archived_at`) + `UNIQUE (tenant_id, workspace_id, id)` phục vụ Composite FK (`INV-13`).
          - **`Nhóm B-Catalog`:** `12` cột chuẩn với `workspace_id uuid NULL` + `UNIQUE (tenant_id, id)`; RLS cho phép đọc `workspace_id IS NULL` trong cùng `tenant_id` ở cả `AGENCY` và `CLIENT`.
          - **`Nhóm B-Governance-Sensitive` & `Nhóm B-Agency-Catalog` (`M07.Service_Catalog_*`):** `12` cột chuẩn với `workspace_id uuid NULL` + `UNIQUE (tenant_id, id)`; **RLS khóa cứng `current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')`**, chặn tuyệt đối `CLIENT` (`PORTAL_CLIENT`) đọc các dòng `workspace_id IS NULL` (`OC03`).
          - **`Nhóm C` (`Append-Only Immutable Ledger / Event`):** Gồm `id`, `tenant_id`, `workspace_id`, `branch_id`, `legal_entity_id`, `business_line_id`, `created_at`, `created_by`, `occurred_at`, `received_at`, `correlation_id` — **cấm có `updated_at`, `updated_by`, `row_version`, `archived_at`**, bắt buộc gắn `REVOKE UPDATE, DELETE ON <tbl> FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;` và áp `Redact-Before-Insert`.
       3. Kiểu tiền tệ `numeric(18,2)` kèm `CHECK` chặn `'NaN'::numeric`, `'Infinity'::numeric`, `'-Infinity'::numeric` và kiểm `amount % 1 = 0` khi `currency_code = 'VND'`; mảng `active_legal_hold_ids uuid[] NOT NULL DEFAULT '{}'` cho các thực thể chịu `Legal_Hold`.
   - **Quy chuẩn Đồng bộ Vật lý cho `lease_owner_id` (`WorkerLeaseIdentity` — `GM6-05`):**
     - Khi mỗi tiến trình worker khởi động, `Shared Kernel` cấp một định danh phiên duy nhất **`worker_instance_id` chuẩn `UUIDv7` (`uuid`)**.
     - Với các bảng khai báo cột `lease_owner_id uuid NULL` (`M19.Outbound_Intents` theo `ADR-005#L30`/`C19#L204`, `M01.Contact_Import_Batches`, `M03.Inbox_Backfill_Reconcile_Jobs`), tầng ghi truyền trực tiếp kiểu `uuid`; với các bảng khai báo `lease_owner_id varchar(80) NULL` (`M23.Internal_Outbox_Events`, `M24.Internal_Notifications`, `M09.Bank_Statement_Import_Batches`) hoặc `varchar(120) NULL` (`M06.AI_Inference_Jobs`), `Shared Kernel` tuần tự hóa `worker_instance_id::text` (chuỗi UUID chuẩn `36` ký tự), đảm bảo đồng bộ `100%` ngữ nghĩa fencing mà không cần sửa đổi lén các đặc tả Wave 1–5 đã khóa.

4. **Động cơ Hàng đợi `3` Làn trên PostgreSQL, Reaper `8` Nhánh (`INV-26`), Xóa PII Đa Chủ thể (`INV-27`) & Chuỗi Cổng Bảo mật `SEC03 / SEC04 / C20.EvaluateVendorAndAiTransfer (C20-P02) / DR Fence` (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-06, GM6-07` — Đóng phần Queue/Cache của `GAP-18`):**
   - **`Shared-Kernel PG Queue Engine` (`M24-F07`, không dùng `pg-boss` / `BullMQ` rời):**
     - Cài đặt trực tiếp trên các bảng hàng đợi chuẩn `ADR-004` dưới `FORCE RLS` bằng `SELECT ... FOR UPDATE SKIP LOCKED` kết hợp thông báo đánh thức `LISTEN/NOTIFY` trên `1` kết nối trực tiếp (kèm bộ đếm thời gian poll dự phòng có jitter `250ms–1000ms` để không mất việc nếu rớt gói `NOTIFY`).
     - **Cô lập cứng `3` Làn & Backpressure Tự động:** `Lane 1 (REALTIME_CRITICAL)` chạy trên `worker_lane1_pool`; `Lane 2 (STANDARD_INTERACTIVE)` xử lý `M23-F12.Internal_Outbox_Events` trên `worker_lane2_pool`; `Lane 3 (HEAVY_BATCH_BACKFILL)` chạy trên `worker_lane3_pool`. Bộ điều phối đo `lane1_oldest_pending_age` mỗi `2` giây: khi vượt `500ms`, hệ thống tự động hạ mức đồng thời (`concurrency`) của `Lane 3` xuống **`25%`** cho tới khi `Lane 1` xả về dưới ngưỡng.
   - **Thư viện Dùng chung `INV-26` (`ExternalSideEffectLeaseRunner<TDescriptor>` — `3-Phase lease_token CAS` & `8-Branch Reaper`):**
     - Mọi worker nhả khóa DB trước khi thực thi tác động ngoài (`M19.Outbound_Intents` kể cả `M18.Platform_Export_Intents` ủy quyền qua `C19.EnqueueOutboundIntent` [`C19-P02`], `M06.AI_Inference_Jobs`, `M09.Bank_Statement_Import_Batches`, `M01.Contact_Import_Batches`, `M03.Inbox_Backfill_Reconcile_Jobs`) bắt buộc gọi chung `ExternalSideEffectLeaseRunner<TDescriptor>` trong `packages/shared-kernel` nhận cấu hình ánh xạ cột theo từng bảng (`statusColumn`: `status | job_status | batch_status`, `activeLeaseState`: `'DISPATCHING' | 'COMMITTING' | 'PROCESSING' | 'RUNNING'`, `attemptStampColumn`: `http_attempted_at | pre_commit_attempted_at`, và `extraPreCommitGuardSql` như `cancel_requested_at IS NULL` cho `M06.AI_Inference_Jobs`):
       1. **Pha 1 (Claim):** CAS chuyển `<statusColumn> = <activeLeaseState>`, gán `lease_owner_id`, sinh mới `lease_token`, đặt `lease_expires_at`, tăng `row_version + 1` và đóng DB Tx.
       2. **Pha 2 (Pre-Socket / Pre-Commit Micro-Commit CAS):** Ngay trước khi mở socket mạng / bước commit ngoài, mở Tx cực ngắn chạy `UPDATE ... SET <attemptStampColumn> = now(), last_attempted_lease_token = lease_token, row_version = row_version + 1 WHERE id = $1 AND <statusColumn> = <activeLeaseState> AND lease_owner_id = $2 AND lease_token = $3 AND lease_expires_at > now() [AND <extraPreCommitGuardSql>]`; đóng hoàn toàn DB Tx trước khi phát HTTP (`INV-06`) và hủy ngay lập tức nếu `affected_rows == 0`.
       3. **Pha 3 (Result Commit & Late Merge):** Ghi kết quả khớp `lease_token` và `<statusColumn> = <activeLeaseState>` (hoặc hợp nhất có điều kiện từ `UNKNOWN_OUTCOME` khi `last_attempted_lease_token` nhận phản hồi `2xx` có `provider_message_id` về muộn).
       4. **Reaper `8` Nhánh Dùng Chung:** Quét `<statusColumn> = <activeLeaseState> AND now() > lease_expires_at`: Nhánh `1–4` (`<attemptStampColumn> IS NOT NULL`) $\rightarrow$ khóa cứng `UNKNOWN_OUTCOME`, `allow_auto_retry = false`, `reconcile_due_at = now() + 15m` (**cấm retry mù**); Nhánh `5–6` (`<attemptStampColumn> IS NULL` & hết `expires_at`) $\rightarrow$ `EXPIRED_CANCELLED`; Nhánh `7` (`IS NULL`, còn hạn, `allow_auto_retry = true`) $\rightarrow$ `RETRY_WAITING` (`pre_socket_reclaim_count + 1`, quá `3` lần $\rightarrow$ `FAILED_TERMINAL`); Nhánh `8` (`IS NULL`, còn hạn, `allow_auto_retry = false`) $\rightarrow$ `QUEUED` (quá `3` lần $\rightarrow$ `FAILED_TERMINAL`).
   - **Thư viện Dùng chung `INV-27` (`Multi-Subject PII Scrubbing Runner` trên `Lane 3`):**
     - Thực thi độc quyền dưới `privacy_erasure_system_role` qua `privacy_erasure_pool` theo mô hình giao dịch ngắn từng lô nhỏ: lấy khóa dòng **`SELECT ... FOR UPDATE`** trên các bảng `Nhóm A Content-Immutable` với điều kiện `cardinality(active_legal_hold_ids) = 0 AND NOT (redacted_deletion_ledger_ids @> ARRAY[$deletion_ledger_id]::uuid[])` (**tuyệt đối cấm dùng khóa 1 lần và tuyệt đối cấm dùng điều kiện `privacy_redacted_at IS NULL`**).
     - Sau khi che PII, runner nối `deletion_ledger_id` vào `redacted_deletion_ledger_ids[]`, tăng `privacy_redaction_count + 1`, cập nhật `privacy_redacted_at = now()`, tính lại **`redacted_content_sha256`** và **bảo toàn bất biến `content_sha256` gốc** (trên `M06.AI_Drafts` scrub đồng thời cả `draft_payload_jsonb` lẫn `reviewed_payload_jsonb`). Nếu bản ghi đang vướng `Legal_Hold` hoặc kỳ lưu trữ kế toán/hợp đồng bắt buộc, runner ghi nhận vào `pending_erasure_ledger_ids[]` để tự động quét bù ngay khi gỡ hold.
   - **Thực thi Vật lý Chuỗi Bảo mật `SEC03`, `SEC04`, `C20.EvaluateVendorAndAiTransfer` (`C20-P02`) & `DR Startup Fence`:**
     - **`Download Gateway SEC03` (`apps/api`):** Mọi yêu cầu `GET` và `HTTP Range/Resume` bắt buộc stream qua proxy API thực thi đủ `3` bước (`M14.EvaluateAccessDecision` live ACL `GUARDED_EXECUTION` trên cả `ASSET` lẫn `owner_resource` trả `401/403` tức thì $\rightarrow$ `C20.EvaluateAssetDownloadPrivacyGate` kiểm `scan_status == 'CLEAN'` [trả `422 ASSET_NOT_CLEAN` / `ASSET_QUARANTINED_OR_INFECTED` nếu vi phạm], `Deletion_Ledger`, `Legal_Hold`, `6.8` HR gate $\rightarrow$ `C23.RegisterAssetAndDownloadGateway` [`M23-F07`] gắn `Cache-Control: no-store, no-cache, must-revalidate, private`, `Content-Security-Policy: sandbox`, `X-Content-Type-Options: nosniff`, watermark và ghi `Audit_Logs`).
     - **`Zero-Trust Remote Fetch SEC04` (`C19.ExecuteSafeRemoteFetch` tại `Lane 3`):** Chạy qua HTTP client gắn custom `lookup` DNS-pinning giải nén IPv4-mapped IPv6 và chặn toàn bộ dải private/loopback/link-local/CGNAT/metadata (`169.254.169.254`, `::ffff:0:0/96`, `fc00::/7`, `fe80::/10`...), `follow_redirects = false` mặc định, kiểm magic bytes thực tế (cấm `svg/html/xhtml`) và đẩy sang ClamAV trước khi mở đọc.
     - **`AI Data Gateway` (`C20.EvaluateVendorAndAiTransfer` [`C20-P02`] & `C20.DetokenizePlaceholderVault` [`C20-P02B`]):** Bọc cứng mọi lời gọi LLM/STT ngoài của `M06` trên `Lane 3`; quét DLP server-side chặn `CCCD/BANK/HRM_PAYROLL`, mã hóa PII tạm vào `Placeholder_Vault` gắn `actor_id`, rào `untrusted_data_fenced = true`, tước `100%` Markdown ảnh/link ngoài allowlist (`CVE-2025-32711`), và chặn `VENDOR_TRANSFER_POLICY_BLOCKED` nếu thiếu `Vendor_Data_Flows (ZDR) = APPROVED` (`training_opt_out != ZDR`) hoặc hồ sơ `TIA 60 ngày` theo **Luật `91/2025/QH15` & Nghị định `356/2025/NĐ-CP`**.
     - **`DR Startup Fence` 5 bước (`ADR-007`, `GM5-06`):** Cờ khóa khởi động toàn cục trả mã chuẩn **`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`** cho mọi lưu lượng ngoài cho tới khi đối soát xong `6` bảng PITR/WAL, nhảy cóc `acl_epoch / permission_version`, và `M20.VerifyPostRestoreComplianceGate` đạt `pending_reapply_count == 0 && hmac_keys_verified == true` trước khi replay `M23-F12`.

5. **Bộ `5` PostgreSQL Extensions, Thông số Chỉ mục `pgvector HNSW` cho `SL07B` (`GAP-M06-03`) & Chiến lược Partitioning / Cold Archiving `Nhóm C` (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-06` — Đóng `GAP-18`):**
   - **Khóa Bộ `5` PostgreSQL Extensions Chuẩn trên Cụm Managed PostgreSQL `16+`:**
     1. `pgcrypto`: băm SHA-256 phụ trợ & tiện ích mật mã cấp DB (`SL00+`).
     2. `btree_gist`: ràng buộc loại trừ chống chồng lấn thời gian `EXCLUDE USING gist` cho `M13.Resource_Bookings` (`SL03+`) và `M09.Finance_Periods` (`SL05+`).
     3. `pg_trgm` + 4. `unaccent`: tìm kiếm mờ & tìm kiếm tiếng Việt có/không dấu tốc độ cao trên `M01.Contacts/Accounts` và `M24.Command_Palette_Index` (`SL01–SL02+`) qua hàm `IMMUTABLE` chuẩn hóa `unaccent(lower(...))` gắn chỉ mục `GIN (... gin_trgm_ops)`.
     5. `vector` (`pgvector >= 0.8.0`): giữ tắt ở `SL00–SL07A`, chỉ kích hoạt tại **`SL07B`** dưới cờ `ENABLE_M06_RAG_KNOWLEDGE_P1` cho bảng `M06.AI_Knowledge_Chunks`.
   - **Read Model & Permission Cache PG-First (`M24-F06`, Đóng phần Cache/Search của `GAP-18`):**
     - `Read_Model_Projections` (`CUSTOMER_360_TIMELINE`, `INBOX_CONVERSATION_QUEUE`, `TODAY_SALES_QUEUE`, `MY_WORK_SUMMARY`...) lưu trực tiếp bằng bảng PostgreSQL có chỉ mục keyset cursor `(tenant_id, workspace_id, sort_key DESC, id DESC)` (`cursor_limit = 50`).
     - `M14.Principal_Permission_Versions` (`< 200` dòng ở quy mô `ASM-SZ-01..05`, nằm gọn trong **`1` trang `8 KB` Shared Buffers** của PostgreSQL) đóng vai trò nguồn kiểm tra `permission_version` tức thì dưới `< 0.2ms` mà không cần cụm Redis rời; cổng `C24.QueryOrInvalidatePermissionCache` (`Cổng 3` trong `C24`) vẫn giữ nguyên hợp đồng để có thể cắm adapter phụ trợ về sau nếu vượt quy mô `> 500` nhân sự đồng thời.
   - **Thông số Chỉ mục Vật lý `pgvector HNSW` cho `M06.AI_Knowledge_Chunks` tại `SL07B` (Đóng phần chỉ mục vật lý của `GAP-M06-03`):**
     - Trong migration vật lý `SL07B`, cột `embedding_vector` được định kiểu tường minh cố định chiều `vector(1024)` chuẩn hóa L2 (hoặc dùng `halfvec(D)` / partial expression cast khớp `embedding_dimension` chuẩn đã khóa trong `AI_Prompt_And_Model_Configs` vì `pgvector HNSW` yêu cầu chiều cố định `<= 2000` trên kiểu `vector`), đánh chỉ mục **`HNSW`** thay vì `IVFFlat` (do `HNSW` không cần bước train tâm cụm lại khi dữ liệu tăng dần và giữ recall cao trên tập vài chục nghìn chunk của Agency):
       ```sql
       CREATE INDEX CONCURRENTLY idx_ai_knowledge_chunks_hnsw
         ON ai_knowledge_chunks USING hnsw (embedding_vector vector_cosine_ops)
         WITH (m = 16, ef_construction = 64)
         WHERE is_active = true AND archived_at IS NULL;
       ```
     - Khi truy vấn Hybrid RAG (`C06-P06` tại `SL07B`), `ScopedDbTransactionRunner` đặt **`SET LOCAL hnsw.ef_search = 60`** và **`SET LOCAL hnsw.iterative_scan = 'relaxed_order'`** (`pgvector >= 0.8.0`) để đảm bảo khi `FORCE RLS` + `C14.CompileScopeFilter (AI_RETRIEVE)` lọc hẹp theo `workspace_id` / quyền người gọi thì chỉ mục HNSW vẫn tự động duyệt tiếp đồ thị cho đủ `top_k` kết quả hợp lệ, kết hợp Reciprocal Rank Fusion (`RRF`) với `chunk_tsvector` / `pg_trgm` và hậu kiểm sống `C14.EvaluateAccessDecision`.
   - **Chiến lược Declarative Monthly `RANGE` Partitioning & Chu kỳ Cold Archiving cho Bảng `Nhóm C` Lá (`GAP-18`, `M18#L765`):**
     - **Chỉ áp dụng Declarative Partitioning vật lý theo tháng (`monthly` trên `occurred_at` hoặc `received_at`) cho `6` bảng `Nhóm C Append-Only` lá (không có bảng con trỏ Foreign Key vào) có lưu lượng lớn:** `M23.Audit_Logs`, `M18.Metric_Facts`, `M19.Message_Status_Events`, `M19.Email_Delivery_Events`, `M06.AI_Usage_And_Quota_Ledger` và `M06.AI_Evaluations_And_Guard_Events`. Trên các bảng `Nhóm C` lá này, cột khóa phân vùng bất biến của sự kiện gốc (`occurred_at` / `received_at` không đổi khi retry) được đưa vào cả `PRIMARY KEY (tenant_id, <partition_col>, id)` lẫn chỉ mục `UNIQUE` khử trùng vật lý (`Metric_Facts`, `Message_Status_Events`, `Email_Delivery_Events`).
     - **Bảo vệ `100%` Khóa `UNIQUE` & Composite FK (`INV-13`):** **Tuyệt đối không partition các bảng `Nhóm A / Nhóm B`** (trong đó `M19.Inbound_Events` là bảng `Nhóm A` giữ bảng thường và giải phóng dung lượng bằng worker gán `raw_payload_encrypted = NULL` theo `raw_payload_purge_at` dưới `M20.Retention_Policies = ACTIVE`, bảo toàn khóa khử trùng trên `M19.Inbound_Event_Dedup_Keys` theo `GAP-M19-08`) và **không partition các bảng `Nhóm C` có bảng con trỏ Composite FK xuyên tháng như `M18.Touchpoints`** (giữ bảng thường có chỉ mục B-Tree để bảo toàn `UNIQUE (tenant_id, workspace_id, id)` cho FK từ `M18.Attribution_Credits`).
     - **Chu kỳ Lưu trữ Nóng – Lạnh (`Lifecycle Archiving` — kích hoạt ở pha `SL06+ Hardening`):**
       - **Hot Tier trên PostgreSQL:** Giữ trực tuyến tối thiểu **`24` tháng** cho các phân vùng sổ cái nghiệp vụ/kiểm toán/BI (`Audit_Logs`, `Metric_Facts`, `AI_Usage_And_Quota_Ledger`, `AI_Evaluations_And_Guard_Events`; riêng `Touchpoints` giữ trực tuyến toàn cửa sổ Attribution) và theo đúng cấu hình `M20.Retention_Policies = ACTIVE` (khung đề xuất `30–180` ngày tại `Master 6.4` / `GAP-M20-02`, mặc định `Fail-Closed` không tự xóa khi `DRAFT`) cho `Message_Status_Events`, `Email_Delivery_Events` và payload thô của `Inbound_Events`.
       - **Cold Archive Tier (`M24-F08 Cold_Archive_Partitions`):** Các phân vùng tháng của `6` bảng `Nhóm C` lá đã vượt ngưỡng Hot được `DETACH PARTITION CONCURRENTLY`, xuất thành gói `Parquet / JSONL.zst` bất biến mã hóa bằng KMS kèm manifest `SHA-256` lưu trên Private Object Storage. Worker Archiving **bắt buộc chặn cứng (`Fail-Closed`)** không được detach/drop phân vùng nếu còn bất kỳ bản ghi liên quan nào đang vướng `cardinality(active_legal_hold_ids) > 0` hoặc còn tồn đọng đối soát `M20.Deletion_Ledger`.

6. **Khung Kiểm thử Tích hợp `Testcontainers` & `5` Cổng Kiểm chứng CI Bắt buộc Trước Khi Mở Khóa Code (`[PROPOSED]` `DEC-20261205-STEP20B1-GRILL-ME` / `GM6-07`, `INV-16`, `INV-28`):**
   - Khi Chủ dự án ký mở `Stage-Gate` chuyển sang giai đoạn viết mã cho từng Slice, pipeline CI bắt buộc khởi chạy container **`PostgreSQL 16` thật qua `@testcontainers/postgresql`** (cài sẵn `pgcrypto`, `btree_gist`, `pg_trgm`, `unaccent`, `pgvector >= 0.8.0`, chạy toàn bộ SQL migrations dưới `migration_owner_role` và mở kết nối test dưới đúng `app_runtime_role` / `worker_runtime_role` / `privacy_erasure_system_role`). **Nghiêm cấm** dùng SQLite hoặc `pg-mem` làm bằng chứng pass kiểm thử tích hợp.
   - **Năm (`5`) Cổng Kiểm thử Tự động Bắt buộc (`Currently Not Run — Documentation-Only`):**
     1. **Gate 1 — Negative RLS, Cross-Workspace & BOPLA Leak Suite (`NFR07`, `U17`):** Tự động sinh cặp `Tenant A/B`, `AGENCY` vs `CLIENT` (`PORTAL_CLIENT`), `Branch 1/2` và vai trò không có `FINANCIAL_COST_READ` chứng minh `0` dòng rò rỉ, `0` lộ `hidden_count`, trả đúng `404 RESOURCE_NOT_FOUND_OR_DENIED` và cắt sạch trường giá vốn/biên lợi nhuận tại Server DTO.
     2. **Gate 2 — Connection Pool `6-GUC` Zero-Leak Fuzzing (`RV15`):** Bắn đồng thời `200` requests đan xen nhiều `principal_id / workspace_id` + các request cố tình throw lỗi giữa transaction trên một `pg.Pool` giới hạn `max = 4` kết nối, chứng minh `100%` truy vấn sau không bao giờ nhìn thấy GUC của request trước và truy vấn thiếu GUC tự động Fail-Closed.
     3. **Gate 3 — `INV-26` Fault-Injection & `8-Branch Reaper` Matrix:** Dựng bài test treo giả lập worker sau Pha 1 (trước `http_attempted_at`) và sau Pha 2 (sau `http_attempted_at`) để Worker B / Reaper thu hồi lease, xác minh đủ `8/8` nhánh Reaper, chặn gửi trùng pre-socket và khóa cứng `UNKNOWN_OUTCOME` không retry mù.
     4. **Gate 4 — `INV-27` Multi-Subject Erasure, Dual Hash & Legal Hold Sweep:** Kiểm chứng xóa chủ thể A rồi tiếp tục xóa chủ thể B trên cùng `1` bản ghi `Nhóm A Content-Immutable` (`Task_Submissions`, `Messages`, `AI_Drafts`, `Report_Snapshots`), giữ nguyên `content_sha256` gốc, cập nhật `redacted_content_sha256`, chặn xóa khi có `active_legal_hold_ids[]` và tự quét bù `pending_erasure_ledger_ids[]` khi gỡ hold; đồng thời chứng minh lệnh `UPDATE/DELETE` trên bảng `Nhóm C` bị PostgreSQL từ chối quyền.
     5. **Gate 5 — `ADR-007` `5-Step DR Startup Fence`, `SEC03` & Rollback `401` (`INT26`, `INV-28`):** Giả lập khôi phục DB có `client_permission_version > db_version` trả tức thì `401`, chặn `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE` khi `pending_reapply_count > 0`, kiểm tra `SEC03` chặn tải tức thì (`401/403`) ngay sau khi revoke quyền (kể cả `HTTP Range`), và tách riêng ca test `200 OK` khỏi ca `409 Conflict` (`INV-28`) kèm bộ Playwright E2E trên `6` màn hình lõi ở cấu hình mạng `Fast 4G` (`NFR02`).

---

## So sánh

- **Phương án Đã Chọn (`Single-Cluster PG-First` + `Kysely ScopedDbTransactionRunner` + `Shared-Kernel SKIP LOCKED` + `HNSW` + `Monthly Partition Nhóm C` + `Testcontainers`):**
  - *Ưu điểm:* Khớp hoàn hảo với quy mô `~40–45` nhân sự nội bộ và đội `1–3` kỹ sư + AI Coding Agent; loại bỏ hoàn toàn độ trễ/lỗi đồng bộ phân tán giữa PG với Redis/Kafka/ES/VectorDB rời; bảo vệ tuyệt đối `6-GUC FORCE RLS`, `INV-26`, `INV-27` và `100%` khóa `UNIQUE (tenant_id, workspace_id, id)` của `24/24` đặc tả đã duyệt.
  - *Chi phí đánh đổi:* Đòi hỏi kỷ luật viết SQL có chỉ mục chuẩn qua `Kysely` và bắt buộc chạy Docker cho `Testcontainers` trong CI.
- **Phương án Bị Loại bỏ 1 (Dựng cụm Polyglot sớm: Redis + BullMQ/Kafka + ClickHouse + Vector DB rời + Partition toàn bộ `300+` bảng):**
  - *Nhược điểm chí mạng:* Gây đội chi phí vận hành và bề mặt lỗi đồng bộ quyền `permission_version` / xóa PII `INV-27` xuyên nhiều kho lưu trữ (`RSK-03`, `RSK-06`); việc partition toàn bộ bảng `Nhóm A` sẽ phá vỡ ràng buộc `UNIQUE (tenant_id, workspace_id, id)` và Composite FK trên `24` module đã khóa.
- **Phương án Bị Loại bỏ 2 (Dùng ORM sinh truy vấn ngầm trên `1` Pool chung + giả lập test bằng SQLite/`pg-mem`):**
  - *Nhược điểm chí mạng:* Nguy cơ rò biến GUC giữa các request chung kết nối nếu thiếu wrapper `SET LOCAL`, khó biểu diễn `CompileScopeFilter` 6 tầng / `FOR KEY SHARE` / `EXCLUDE USING gist`, và tạo cảm giác an toàn giả khi `pg-mem` bỏ qua `FORCE RLS` (`INV-16`).

---

## Hệ quả và điều kiện thay đổi

1. **Đóng chính thức `GAP-02` và `GAP-18` (cùng phần thông số chỉ mục vật lý `pgvector` của `GAP-M06-03`) trong [GAPS.md](../../03-planning/GAPS.md):** Toàn bộ quyết định lựa chọn ngôn ngữ, phiên bản runtime/framework/DB, ORM/Query Builder, cấu trúc Monorepo, động cơ Read-Model/Search/Queue `M24` và chu kỳ Partition/Archiving `Nhóm C` đã được khóa đầy đủ, kế thừa và hoàn thiện phần hoãn lại của [ADR-001](ADR-001-BASELINE-AND-STACK.md).
2. **Bảo toàn Ranh giới `Documentation-Only` (`GAP-01`):** Việc phê duyệt `ADR-010` **không tự động mở quyền sinh mã nguồn ứng dụng** (`application_write_scope` giữ `null`, mọi kiểm thử ứng dụng giữ trạng thái `Not Run`). Mã nguồn thực tế chỉ được khởi tạo cuốn chiếu từng lát cắt (`SL00` $\rightarrow$ `SL01` $\rightarrow$ ...) sau khi hoàn tất Wave 6 Bước `20b-2..22` và có biên bản ký mở cổng `Stage-Gate` của Chủ dự án.
3. **Điều kiện xét duyệt lại (`Re-evaluation Triggers`):** Chỉ xem xét cắm thêm adapter Redis hoặc tách Read-Replica PostgreSQL khi lưu lượng thực tế đo được vượt gấp `3x` giả định `ASM-SZ-01..10` (ví dụ `> 200` nhân sự đồng thời hoặc độ trễ `p95` của `Principal_Permission_Versions` / `Read_Model_Projections` vượt ngưỡng `NFR01/NFR02` sau khi đã tối ưu chỉ mục), và mọi thay đổi phải đi qua ADR/CR mới.
