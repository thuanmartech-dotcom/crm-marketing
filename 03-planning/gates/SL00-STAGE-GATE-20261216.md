# Biên bản Thẩm định `Stage-Gate` — Lát cắt `SL00` (`Shared Kernel & Foundation`)

> **Chế độ Thực thi:** [crm-pm-governance](../../.agents/skills/crm-pm-governance/SKILL.md) — `stage-gate` (theo [stage-gate.md](../../.agents/skills/crm-pm-governance/references/stage-gate.md)).  
> **Trạng thái Phê duyệt (`Rolling-Wave Stage-Gate SL00`):** Tại thời điểm ban hành ban đầu (`2026-12-16`, mốc Git `v2.0-sl00-sl01-stage-gate-ready`), `application_write_scope` giữ `null`. **Ngày `2026-12-16`, Chủ dự án (`Project Owner`) đã chính thức ký duyệt `DEC-20261216-STAGE-GATE-SL00` (`GO_FOR_SCOPED_IMPLEMENTATION` cho duy nhất `SL00 Core Kernel` kèm đủ `3` điều kiện tại `§4.1` và xác nhận `GAP-16 DRAFT Fail-Closed`)**, mở khóa `application_write_scope` giới hạn đúng whitelist `§4.3` trong [active-task.json](../agent/active-task.json) (giữ khóa `100%` `SL01–SL11` ở `Documentation-Only` và `0` bytes sửa lên `00-master/` & `02-specs/`).  
> **Căn cứ Đối chiếu Khóa:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) **`v2.0`** (`4.994` dòng, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), mốc Git **`v2.0-step22-slices-signed-off`** (commit `e787fbe`), [SL00-SHARED-KERNEL-FOUNDATION.md](../../02-specs/slices/SL00-SHARED-KERNEL-FOUNDATION.md) (`Reviewed`), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md), [SL00-ROLLOUT-UAT.md](../rollout/SL00-ROLLOUT-UAT.md), [GAPS.md](../GAPS.md), [RAID.md](../RAID.md), [02-specs/README.md](../../02-specs/README.md) và [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 1. Thông tin Lát cắt & Phạm vi Xin Mở khóa (`SL00 Core Kernel`)

| Hạng mục | Chi tiết Phạm vi Đề nghị Mở khóa Coding Cuốn chiếu |
|---|---|
| **Mã & Tên Lát cắt** | **`SL00`** — Shared Kernel & Foundation (`Lõi Hạ tầng, Phân quyền, Tuân thủ & Vận hành Nền tảng`) |
| **Mốc Đặc tả Đầu vào** | Git tag `v2.0-step22-slices-signed-off` (`e787fbe`), `Master v2.0`, `DEC-20261216-WAVE6-STEP22-GRILL-ME` (`GM6-22-01..05`) |
| **Module & Contract `In-Scope`** | `5` Module nền (`Reviewed`): [M14](../../02-specs/modules/M14-ORG-ACCESS-DELEGATION.md), [M19](../../02-specs/modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) *(khung Core/Reaper)*, [M20](../../02-specs/modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../../02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../../02-specs/modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) *(F06/F07 + DR-guard)* và `5` Public Contracts (`Reviewed`): [C14](../../02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C19](../../02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md), [C20](../../02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C23](../../02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../../02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) |
| **Ngăn xếp & Monorepo Được phép Tạo (`ADR-010`)** | Khởi tạo `crm-monorepo/` (`pnpm` + `Turborepo`): `apps/api` (`NestJS 11 + Fastify 5 + Zod 3.24+`), `apps/worker`, `apps/web` (`React 19 + Vite 6 + Tailwind v4 + shadcn/ui + TanStack Router/Query v5` — chỉ dựng **Shell 3 `/ops/*`** + khung cô lập `3` Route Shells `/app/*`, `/portal/*`, `/ops/*` + `/ext/*` + `packages/ui` + `Telex/VNI Safe Keybindings` + Global Error/Flag Contract), `packages/contracts` (`C14/19/20/23/24`), `packages/shared-kernel` (`ScopedDbTransactionRunner` `6-GUC`, `CompileScopeFilter`, `Shared-Kernel PG Queue Engine` `SKIP LOCKED`, `ExternalSideEffectLeaseRunner` `INV-26`, `INV-27` Runner), `packages/policy` (khung `M23`), `packages/db-migrations` (`node-pg-migrate 7.x` + `kysely-codegen` + Custom SQL Policy Linter) và bộ `5` cổng CI `Vitest + @testcontainers/postgresql` (PostgreSQL `16` thật) |
| **CSDL & `60` Bảng DDL `SL00 Core Kernel` (`0001..0006`)** | **`1` cụm Managed PostgreSQL `16`** (`>= 16.4`), **`4/5` extensions** (`pgcrypto`, `btree_gist`, `pg_trgm`, `unaccent`; **KHÔNG cài/bật `vector`**), **`5` PG roles** (`migration_owner_role` + `4` runtime roles `NOSUPERUSER NOBYPASSRLS`), **`5` Connection Pools** (`PgBouncer transaction mode` + `1` TCP bypass `LISTEN/NOTIFY`), và **đúng `60` bảng DDL** (`54` `Runtime-Active`: `M14: 21`, `M19: 3` [`Channel_Connections`, `Outbound_Intents`, `Send_Attempts`], `M20: 11`, `M23: 15` [gồm `Audit_Logs` Monthly `RANGE` Partition], `M24: 4` [`Permission_Cache_Versions`, `Queue_Lane_Configs`, `Read_Model_Projections`, `Internal_Notifications`] + `6` `DDL-Provisioned / Dormant`: `M14: 5` [`Brands`, `Business_Units`, `Workspace_Account_Links`, `Contract_Workspace_Grants`, `Portal_Clients`] & `M20: 1` [`Placeholder_Vault` khóa cứng `OFF` tới `SL07A`]) |
| **Phạm vi Giữ `Feature Flag OFF / Deferred` (`OUT_OF_SCOPE`)** | (1) **`28` bảng nền tảng `Deferred`** bàn giao tường minh sang `SL02–SL07B / Hardening` (`13` bảng `M19` live, `5` bảng `M23` [`Assets, Asset_Versions, Shared_Dictionaries, Shared_Templates, Export_Requests`], `8` bảng `M24` [UX/Bulk/Async Export/`Cold_Archive_Partitions`], `2` bảng `M14` [`Capacity_Cost_Snapshots`, `Scorecard_Reviews`]); (2) Toàn bộ pha **`SL06+ Hardening`** (xoay khóa HMAC đa phiên bản `v1 -> v2` `GAP-M20-03`, tự động hóa `6`-WAL PITR DR `GAP-12`, `Cold_Archive_Partitions`, Egress Proxy rời, DLP định lượng `GAP-17`); (3) Toàn bộ mã nguồn nghiệp vụ và DDL của **`SL01–SL11`** (`M01–M13, M15–M18, M21–M22`), giữ **`100%` cờ `RV20 = OFF`** (ẩn DOM & trả `403/404/422 CAPABILITY_DISABLED`) |

---

## 2. Kết quả Kiểm tra `4` Chốt Thẩm định (`4-Pillar Slice Readiness`)

### 2.1. Bảng Tổng hợp Kết quả `4` Chốt (`SL00 Core Kernel`)

| Chốt Thẩm định | Trạng thái Đánh giá | Tóm tắt Căn cứ Kiểm chứng |
|---|---|---|
| **Chốt 1 — Khóa Đặc tả & Hợp đồng Liên Module** | **`Đạt điều kiện`** | `SL00`, `5/5` module (`M14, M19, M20, M23, M24`) và `5/5` Public Contracts (`C14, C19, C20, C23, C24`) đều ở trạng thái **`Reviewed`**; `ADR-001..010` & `UX-IA-DESIGN-SYSTEM.md` đã phê duyệt; `0` `[PENDING-BACKSYNC]`; `0` miễn trừ toàn kho; vượt `5/5` lệnh kiểm chứng tài liệu `05-tools/` + `46/46` unit tests checker tài liệu `05-tools/` (`application_tests = Not Run`). |
| **Chốt 2 — Sạch Điểm Chặn Thiết kế & Triển khai (`Zero Blocking GAPs`)** | **`Đạt điều kiện (Có điều kiện Sub-Gate PR #1)`** | **`0` Design Blocker** (`GAP-02`, `GAP-15`, `GAP-18`, `GAP-M14-03` đã đóng sạch). Trên đường găng `SL00` ([GAPS.md §0](../GAPS.md#L11)), chỉ còn **`GAP-01`** (chính lệnh ký mở khóa của Biên bản này), kèm **`2` ràng buộc kiểm soát thực thi ngay sau ký**: (1) **`GAP-04`** (duyệt Physical DDL `.sql` `60` bảng + OpenAPI `C14/19/20/23/24` tại **Cổng PR #1** trước khi chạy migration, vì pha `Documentation-Only` cấm sinh file `.sql`), và (2) **`GAP-16`** (xác nhận giữ `M23.System_Calendars` ở chế độ **`DRAFT Fail-Closed`** lưu UTC/`Asia/Ho_Chi_Minh` cho `SL00` vì `Shared_Dictionaries/Templates` đã dời DDL sang `SL02 §4.3`). Toàn bộ các GAP còn lại đều nằm ngoài phạm vi `SL00 Core Kernel` (`Deferred`) hoặc chỉ `Chặn kích hoạt` với `Fail-Closed` đầy đủ (chi tiết tại `§2.2`). |
| **Chốt 3 — Sẵn sàng Dữ liệu Đầu kỳ, UAT & Quay lui Vận hành** | **`Đạt điều kiện`** | Đã ban hành đầy đủ [SL00-ROLLOUT-UAT.md](../rollout/SL00-ROLLOUT-UAT.md) gồm đủ `4` hạng mục theo `cutover-and-uat.md`: Day-in-the-Life Ops/Security/Privacy UAT (`SL00-UAT01..03` + `5` cổng CI `SL00-T01..12`), chiến lược Clean Bootstrap `1` pháp nhân / `2` chi nhánh (`GM-08`), lộ trình Technical Pilot Cohort `2` đợt, và kế hoạch Business/Ops Rollback + xả an toàn Dual Outbox + `4` đầu mục SOP `1` trang. Mọi kiểm thử ứng dụng giữ trạng thái **`Not Run`**. |
| **Chốt 4 — Khóa Ngân sách Tải & Rủi ro Đối tác Ngoài** | **`Đạt điều kiện`** | Khóa kiến trúc `Single-Cluster PostgreSQL-First` cho quy mô `~40–45` tài khoản / `2` chi nhánh / `1` pháp nhân / đỉnh `50 req/s` (`ASM-SZ-01..10`, `RSK-03` & `RSK-06` ở trạng thái `Mitigated_In_Spec` trong [RAID.md](../RAID.md)). `SL00` có **`0` phụ thuộc đối tác ngoài live** (`DEP-01` & `DEP-02` không chặn `SL00 Core Kernel`; `Non-Prod Send Guard` khóa `100%` gửi ngoài). |

### 2.2. Đối chiếu Chi tiết Từng Mã GAP Liên quan `SL00` (Chốt 2)

| Mã GAP (`GAPS.md`) | Chặn Thiết kế? | Chặn Triển khai? | Chặn Kích hoạt? | Phân loại Đối với Phạm vi `SL00 Core Kernel` | Cách Xử lý / Cơ chế `Fail-Closed` |
|---|---|---|---|---|---|
| `GAP-02`, `GAP-15`, `GAP-18`, `GAP-M14-03` | `Không` | `Không` | `Không` | **Đã đóng** (`GM-08` & `ADR-010`) | Đã chốt stack `ADR-010`, `1` pháp nhân / `2` chi nhánh, `TEAM >= 3` approvers, `Break-Glass <= 240p`, PG-First `3`-lane Queue & Monthly Partition `Nhóm C`. |
| **`GAP-01`** | `Không` | **`Có`** | `Có` | **Đối tượng Quyết định của Biên bản này** | Mở khóa riêng phạm vi `SL00 Core Kernel` khi Chủ dự án ký mục `§4.2`; mọi lát cắt khác giữ khóa. |
| **`GAP-04`** | `Không` | **`Có`** | `Có` | **Sub-Gate PR #1 (Ngay sau khi mở code `SL00`)** | Pha `Documentation-Only` cấm sinh file `.sql`; ngay sau khi mở `SL00`, PR #1 phải trình DB Lead + Tech Lead duyệt đủ `0001..0006` Physical DDL + SQL Policy Linter (`0` lỗi) trước khi deploy migration. |
| **`GAP-16`** | `Không` | **`Có`** *(lịch/danh mục)* | `Có` | **Xác nhận `DRAFT Fail-Closed` cho `SL00`** | Tại `SL00`, `Shared_Dictionaries`/`Shared_Templates` dời DDL sang `SL02 §4.3`; bảng `System_Calendars` seed `DRAFT Fail-Closed` (lưu UTC, hiển thị `Asia/Ho_Chi_Minh`, không áp lịch ca/`Quiet Hours` khi chưa `ACTIVE`). Chủ dự án xác nhận điều kiện này ngay trong hộp ký. |
| **`GAP-10`** | `Không` | **`Có`** *(Merge/Release)* | `Có` | **Exit Gate `Done SL00` (Hậu triển khai)** | Không chặn bắt đầu khởi tạo repo `SL00`; bắt buộc đóng bằng bằng chứng chạy thật `5/5` cổng CI `Testcontainers` (`SL00-T01..12`) trước khi tuyên bố `Done SL00`. |
| `GAP-06`, `GAP-M14-02`, `GAP-M14-04` | `Không` | `Có` *(PII Client / Bank)* | `Có` | **Ngoài phạm vi `SL00 Core Kernel`** (`SL04/05/08/11`) | `SL00` khóa cứng `CLIENT = AGGREGATE_ONLY`, chưa nạp dữ liệu khách thật hay tài khoản ngân hàng kinh doanh (`M09/M22` chưa triển khai). |
| `GAP-M20-01`, `GAP-M20-02`, `GAP-M20-03`, `GAP-M20-07` | `Không` | `Có` *(Auto/HMAC/AI)* | `Có` | **Ngoài phạm vi `SL00 Core Kernel`** (`SL06+/Hardening/SL07`) | Giữ `Legal_Deadline_Policies`, `Retention_Policies`, `Vendor_Data_Flows = DRAFT Fail-Closed`; dùng đồng nhất `hmac_key_version = 'v1'`; `Placeholder_Vault` khóa cứng `OFF`. |
| `GAP-08`, `GAP-M19-03`, `GAP-M19-04`, `GAP-M19-08`, `GAP-M19-10` | `Không` | `Có` *(Live Adapters)* | `Có` | **Ngoài phạm vi `SL00 Core Kernel`** (`SL02+/SL06+`) | `SL00` chỉ dựng khung `3` bảng mock/reaper; `100%` kênh live Zalo/Meta/non-messaging khóa `OFF / UNVERIFIED_UNTIL_POC` chờ xác minh tài khoản & capability `GAP-08`. |
| `GAP-12`, `GAP-17`, `GAP-M14-01/05/06`, `GAP-M19-01/02/05..07/09/11`, `GAP-M20-04..06/08..10` | `Không` | `Không` | `Có` | **Activation Blocker / Tuning (Được phép giữ mở)** | Đều có `Safe Default [PROPOSED]` / `Fail-Closed` đặc tả đầy đủ tại `SL00 §7.1` & `GAPS.md`; không chặn triển khai mã nguồn `SL00 Core Kernel`. |

---

## 3. Phân tích Rủi ro Mở khóa Sớm (`Rework Risk`)

- **Đánh giá Tổng thể `Rework Risk` của `SL00`:** **`Rất thấp (Near-Zero Schema Rework)`**.
- **Căn cứ Kiểm chứng Zero-Rework Schema:**
  1. **Đã khóa `100%` Kiến trúc Toàn Hệ thống Trước Khi Code:** Khác với kịch bản mở khóa sớm khi các Wave sau chưa viết spec, tại mốc `v2.0-step22-slices-signed-off` (`e787fbe`), toàn bộ **`24/24` module (`347` bảng logic chuẩn `ADR-004`), `24/24` Public Contracts (`C01–C24`) và `11/11` tệp Slice (`SL00–SL11`)** đã hoàn tất chuẩn hóa chéo và khóa phê duyệt trên `Master v2.0` (`0` miễn trừ toàn kho). Toàn bộ hợp đồng tiêu thụ từ Wave `2–6` (`M01..M18, M21, M22`) gọi vào `C14, C19, C20, C23, C24` đã được đồng bộ 2 chiều qua các CR đã archive (`[PENDING-BACKSYNC] = 0`).
  2. **Cô lập Phụ thuộc Vòng DDL (`Expand -> Migrate -> Contract`):** Các bảng cầu nối `M14.Workspace_Account_Links`, `M14.Contract_Workspace_Grants` và các cột tham chiếu của `M20` sang `M01/M03/M19` chủ động giữ logical UUID tại `SL00` và chỉ gắn Physical Composite FK (`NOT VALID -> VALIDATE CONSTRAINT`) ở `SL02`/`SL04` — loại bỏ hoàn toàn nguy cơ phải đập đi xây lại migration `0001..0006`.
  3. **Khóa Cứng Điểm Nhạy Cảm Kỹ thuật Ngay từ Ngày Đầu (`ADR-010`):**
     - Kiểu cột `lease_owner_id` (`uuid` trên `M19.Outbound_Intents` vs `varchar(80)` trên `M23.Internal_Outbox_Events`/`M24.Internal_Notifications`) đã chuẩn hóa 1 lớp chuyển đổi `WorkerLeaseIdentity (UUIDv7)` trong `packages/shared-kernel`.
     - `M23.Audit_Logs` cài đặt ngay Declarative Monthly `RANGE` Partitioning (`PRIMARY KEY (tenant_id, occurred_at, id)`) từ migration `0003` tránh phải cắt bảng online khi dữ liệu lớn.
     - `PgBouncer pool_mode = transaction` + `1` TCP bypass riêng cho `LISTEN/NOTIFY` và `ScopedDbTransactionRunner` (`no-raw-pg-pool-query`) được kiểm chứng bắt buộc ở `Gate 2 Testcontainers`.
  4. **Rủi ro CÒN LẠI Cần Kiểm Soát Trong Quá Trình Code `SL00`:** Rủi ro duy nhất còn lại là **độ lệch giữa DDL vật lý tay viết với quy chuẩn `ADR-004`** (ví dụ thiếu `FORCE RLS`, thiếu `CHECK NaN/Infinity`, hoặc bỏ sót `REVOKE UPDATE, DELETE` trên `Nhóm C`) — rủi ro này được triệt tiêu bằng **Cổng PR #1 (`GAP-04`)** kết hợp **Custom SQL Migration Policy Linter** trong CI (`SL00-T12`).

---

## 4. Kết luận Khuyến nghị của PM & Hộp Chữ ký Phê duyệt Chủ dự án

### 4.1. Khuyến nghị Chính thức của PM / PMO

> **KHUYẾN NGHỊ PM:** **`GO_FOR_SCOPED_IMPLEMENTATION`** *(Mở khóa Cuốn chiếu Có Phạm vi cho Duy nhất **`SL00 Core Kernel`**)*
>
> **Với `3` điều kiện ràng buộc kiểm soát thực thi ngay sau khi Chủ dự án ký:**
> 1. **Cổng PR #1 (`GAP-04` Physical DDL & OpenAPI Review):** Trước khi áp dụng bất kỳ migration nào lên Staging/Prod, PR khởi tạo `0001..0006` (`60` bảng `SL00 Core Kernel`) và schema `packages/contracts` (`C14/19/20/23/24`) bắt buộc đạt `0` lỗi Custom SQL Policy Linter, `0` lỗi `eslint-plugin-boundaries`/`dependency-cruiser` và được DB Lead + Tech Lead duyệt.
> 2. **Xác nhận `System_Calendars = DRAFT Fail-Closed` (`GAP-16`):** Giữ `M23.System_Calendars` ở chế độ `DRAFT Fail-Closed` (lưu UTC, hiển thị `Asia/Ho_Chi_Minh`) suốt pha `SL00` (hoặc Chủ dự án ban hành bộ lịch hành chính/ngày lễ chuẩn VN để nạp `ACTIVE` trước khi chạy Pilot `SL01`).
> 3. **Khóa cứng Ranh giới Cuốn chiếu:** Tuyệt đối giữ `OFF` mọi cờ `SL01–SL11`, không sinh code nghiệp vụ `SL01` (`M16`) cho tới khi `SL00` đạt đủ **`Exit Gate Done SL00`** (`SL00-T01..12` trên `Testcontainers PG 16` thật + `SL00-UAT01..03` + diễn tập `Backup_Drill_Logs` có `SRE Lead` & `Privacy Owner` ký nhận).

### 4.2. Hộp Chữ ký Phê duyệt của Chủ dự án (`Project Owner Sign-Off`)

| Hạng mục Phê duyệt | Lựa chọn / Xác nhận của Chủ dự án |
|---|---|
| **Quyết định Stage-Gate `SL00`** | `[x]` **PHÊ DUYỆT `GO_FOR_SCOPED_IMPLEMENTATION` (`SL00 Core Kernel`)** kèm đủ `3` điều kiện tại `§4.1` *(Khuyến nghị PM)*<br>`[ ]` **GIỮ `HOLD_IN_DOCS_ONLY`** *(Ghi rõ điều kiện bổ sung bên dưới)* |
| **Xác nhận `GAP-16` cho `SL00`** | `[x]` Đồng ý chạy `M23.System_Calendars` ở chế độ `DRAFT Fail-Closed` (UTC / `Asia/Ho_Chi_Minh`) tại `SL00`<br>`[ ]` Yêu cầu chốt trước bộ lịch hành chính & ngày lễ VN `ACTIVE` trước khi mở code `SL00` *(lưu ý: nếu chọn ô này, lệnh mở `application_write_scope` của `SL00` tự động giữ chờ tới khi nạp xong lịch `ACTIVE`)* |
| **Mã Quyết định (`decision_ref`)** | `DEC-20261216-STAGE-GATE-SL00` |
| **Người Phê duyệt & Ngày ký** | Chủ dự án (`Project Owner`): **Chủ dự án (Project Owner)** • Ngày: `2026-12-16` |
| **Ghi chú / Điều kiện Bổ sung** | Mở khóa cuốn chiếu Rolling-Wave duy nhất cho **`SL00 Core Kernel`** theo đúng whitelist `§4.3` (Chặng 1 hoàn tất `Sub-Gate PR #1`: `GAP-04` Physical DDL `60` bảng `0001..0006` + SQL Policy Linter + `packages/contracts` `C14/19/20/23/24` + `ScopedDbTransactionRunner` `6-GUC`, kiểm chứng trung thực `INV-16`). Khóa cứng `SL01–SL11` ở `Documentation-Only` tới `Exit Gate Done SL00`; bảo toàn `0` bytes sửa trên `Master v2.0` & `02-specs/`. |

### 4.3. Hướng dẫn Chính xác Mở `application_write_scope` Giới hạn Cho `SL00` (**CHỈ THỰC HIỆN SAU KHI CHỦ DỰ ÁN KÝ**)

> **Cảnh báo:** Trong phiên hiện tại, KHÔNG thực hiện bất kỳ bước nào dưới đây. Chỉ khi có quyết định ký duyệt `DEC-YYYYMMDD-STAGE-GATE-SL00` của Chủ dự án, phiên triển khai kế tiếp mới thực hiện theo đúng thứ tự `4` bước:

1. **Cập nhật [03-planning/agent/active-task.json](../agent/active-task.json):**
   - Thay `"application_write_scope": null` bằng danh sách giới hạn nghiêm ngặt chỉ trong phạm vi `SL00 Core Kernel` (đủ cấu hình workspace, build, test harness `5` CI Gates & khung route-guard stub cho `3` Route Shells + `/ext/*`, nhưng khóa tuyệt đối code nghiệp vụ `SL01–SL11`):
     ```json
     "stage_gate_decision_ref": "DEC-YYYYMMDD-STAGE-GATE-SL00",
     "application_write_scope": [
       "crm-monorepo/package.json",
       "crm-monorepo/pnpm-workspace.yaml",
       "crm-monorepo/pnpm-lock.yaml",
       "crm-monorepo/turbo.json",
       "crm-monorepo/tsconfig*.json",
       "crm-monorepo/eslint.config.*",
       "crm-monorepo/.dependency-cruiser.*",
       "crm-monorepo/vitest.config.*",
       "crm-monorepo/docker-compose*.yml",
       "crm-monorepo/packages/shared-kernel/**",
       "crm-monorepo/packages/contracts/{package.json,tsconfig*.json,vitest.config.*,src/index.ts,test/**}",
       "crm-monorepo/packages/contracts/src/{common,c14,c19,c20,c23,c24}/**",
       "crm-monorepo/packages/policy/{package.json,tsconfig*.json,vitest.config.*,src/index.ts,test/**}",
       "crm-monorepo/packages/policy/src/m23/**",
       "crm-monorepo/packages/ui/**",
       "crm-monorepo/packages/db-migrations/{package.json,tsconfig*.json,vitest.config.*,scripts/**,src/**,test/**}",
       "crm-monorepo/packages/db-migrations/migrations/000[1-6]_sl00_*.sql",
       "crm-monorepo/apps/api/{package.json,tsconfig*.json,nest-cli.json,vitest.config.*,test/**}",
       "crm-monorepo/apps/api/src/{app.module.ts,main.ts,common/**}",
       "crm-monorepo/apps/api/src/modules/{m14,m19,m20,m23,m24}/**",
       "crm-monorepo/apps/worker/**",
       "crm-monorepo/apps/web/{package.json,tsconfig*.json,vite.config.*,index.html,playwright.config.*,tests/**}",
       "crm-monorepo/apps/web/src/{app,lib,shells/ops,shells/guards}/**",
       "crm-monorepo/apps/web/src/shells/{app,portal,ext}/**"
     ]
     ```
     *(Lưu ý: ở phạm vi `SL00`, `crm-monorepo/apps/web/src/shells/{app,portal,ext}/**` **chỉ được chứa khung route-guard & cache-isolation stub trả `404 / CAPABILITY_DISABLED`** theo `ADR-010` & `UX-IA-DESIGN-SYSTEM.md`, tuyệt đối cấm đặt trang/component nghiệp vụ `SL01–SL11` tại đây.)*
   - Cập nhật `"migration_scope"` thành `"Scoped SL00 Core Kernel only (60 DDL tables 0001..0006; PR #1 DDL review required per GAP-04)"`.
2. **Cập nhật Ngoại lệ Cuốn chiếu trên [AGENTS.md](../../AGENTS.md) (`§1.1`) & [05-tools/verify_module_spec.py](../../05-tools/verify_module_spec.py) (`#L735-L736`):**
   - Bổ sung ghi chú chuyển pha cuốn chiếu `Rolling-Wave Coding (SL00 Only)` tại `AGENTS.md §1.1` (vẫn khóa cấm tạo code `SL01–SL11` và cấm sửa `00-master/` / `02-specs/` ngoài `CR-*`).
   - Lưu ý kỹ thuật quan trọng: `05-tools/verify_module_spec.py#L735-L736` hiện kiểm cứng `application_write_scope is None` cho pha `Documentation-Only`. Sau khi Chủ dự án ký, cần nâng cấp có kiểm soát kiểm tra này (kèm unit test tương ứng trong `test_verify_module_spec.py`) để chấp nhận `application_write_scope` dạng danh sách whitelist hợp lệ **chỉ khi** đi kèm `stage_gate_decision_ref` trỏ tới biên bản đã ký tại `03-planning/gates/`.
3. **Cập nhật [03-planning/GAPS.md](../GAPS.md):** Ghi nhận `GAP-01` chuyển sang `Partially_Authorized (SL00 Core Kernel Only — DEC-YYYYMMDD-STAGE-GATE-SL00)` (giữ mở đối với `SL01–SL11`).
4. **Chạy Cổng PR #1 (`GAP-04`) & `5` Cổng CI `Testcontainers` (`SL00-T01..12`):** Không merge hay triển khai Staging khi chưa vượt đủ `5/5` CI Gates trên PostgreSQL `16` thật và lưu bằng chứng chạy thực (cấm dùng SQLite/`pg-mem`).
