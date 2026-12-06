# M24 — Lớp Tăng Hiệu năng Hệ thống & Hiệu suất Người dùng

Đặc tả chi tiết cấp Module & Chức năng (`Per-Module & Per-Function Spec`) cho **M24** (`[PROPOSED]` Mở rộng Nền tảng từ Master `v1.9` — chuẩn hóa theo `CR-20261116-WAVE1-5-HARDENING`), dẫn xuất từ [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v1.9`). Tài liệu thuộc giai đoạn `Documentation-Only`; chưa có mã nguồn ứng dụng, chưa chạy benchmark/migration DB và mọi ca kiểm thử đều ở trạng thái `Not Run`.

---

## 1. Manifest

- **Baseline nguồn:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md), Phiên bản `1.9`, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`.
- **Mục nguồn trong Master v1.9:**
  - Chương `3`: `3.3` (`Omnichannel Inbox`), `3.10` (`Work Management`), `3.14` (`Task Core W-F03/04/05`)
  - Chương `5`: `5.1` (`11 cột gốc + legal_entity_id` thành **12 cột chuẩn `Nhóm A`**, `L2487–2553`), `5.14` (`Index & RLS ngoài SQL: search, cache, storage, vector`, `L2796`)
  - Chương `6`: `6.1` (`Deny-wins`, cache/index có `permission_version` & `revoke propagation`, `L3106`), `6.2` (`Export backend`, thoát công thức CSV, che dữ liệu autocomplete/notification/log, `Download Gateway`, `L3118–3122`), `6.4` (`Retention & Legal Hold`, `L3176–3181`), `6.6` (`Bảo mật thông báo công việc & recheck deep-link`, `L3196–3225`), `6.8` (`Ẩn tuyệt đối dữ liệu HR/lương`, `L3243–3260`)
  - Chương `7`: `7.1` (**`NFR01`**, **`NFR02`**, **`NFR03`**, **`NFR04`**, **`NFR05`**, **`NFR06`**, **`NFR07`**, **`NFR09`**, **`NFR10`**, **`NFR11`**, **`NFR12`**, `L3265–3283`), `7.2` (`Circuit breaker & Bulkhead`, `L3288`), `7.4` (`Tìm kiếm tiếng Việt có/không dấu, mask SĐT, PWA`, `L3298`), `7.6` (`ONFR01–04`, `L3310–3316`), `7.7` (`Profile 50 concurrent users, 100.000 tasks, 1M events, p95 <= 1s, nhắc hạn <= 60s, deep-link recheck ACL`, `L3321–3339`), `7.8` (`P-NFR06` CSV neutralize `=,+,-,@` & tab/control leading)
  - Chương `9`: `U16`, `U17`, `U21`, `U24`, `INT23`, `INT26`, `CEO-U18`, `SL01-T05`.
- **Status:** `Reviewed; CR-20261116-SKILL-TEMPLATE-ALIGN` *(Bản nâng chuẩn Wave 1.5 theo [CR-20261116-WAVE1-5-HARDENING](../changes/archive/CR-20261116-WAVE1-5-HARDENING.md) — đủ 6 phần `MODULE-SPEC.md`, EARS, `12` bảng tách rời `1 bảng = 1 dòng` gồm đủ `10` bảng chuẩn hóa + `2` bảng `F08`, hợp đồng `C24`, User Flow 2 tầng `UF-M24-01..03` & `5` chuẩn BA v2 theo `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`; `GAP-02` & `GAP-18` đã đóng tại `ADR-010` theo `DEC-20261205-STEP20B1-GRILL-ME`; mọi ca kiểm thử ở trạng thái `Not Run`)*
- **Approved_Scope:** `Wave 1.5 M24 Performance, Bulk Actions, Internal Notifications, Cache & 3-Lane Queue (M24-F01..08, C24)`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `CR-20261116-WAVE1-5-HARDENING; CR-20261116-SKILL-TEMPLATE-ALIGN; CR-20261117-M01-SL02-ALIGNMENT; CR-20261117-M03-INBOX-ALIGNMENT; CR-20261117-M02-PIPELINE-ALIGNMENT; DEC-20261118-WAVE1-2-GRILL-ME; CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT; CR-20261118-M07-COMMERCIAL-ALIGNMENT; CR-20261119-M08-CONTRACT-START-ALIGNMENT; CR-20261122-M09-AR-FINANCE-ALIGNMENT; CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT; CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT; DEC-20261122-WAVE3-GRILL-ME; CR-20261122-WAVE3-BACKSYNC-CLOSING; CR-20261122-M15-CAMPAIGN-ALIGNMENT; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261205-WAVE5-REAUDIT-HOTFIX; DEC-20261205-STEP20B1-GRILL-ME; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`
- **Approved_At:** `2026-11-16` *(đồng bộ consumer `M01.*` `SL02`, `M03.*` & `M02.*`: `2026-11-17`; bổ sung `M13` `APPOINTMENT` Bulk Guard & `5` events `M13.*`: `2026-11-18`; đồng bộ `M12` Bulk Guard & `9` events `M12.*`: `2026-11-22`; đồng bộ đóng Wave 4 `M15` Bulk Guard `GM4-05`: `2026-11-23`; đồng bộ đóng Wave 5: `2026-12-05`; nâng chuẩn UF & BA v2 Chặng 20b-2: `2026-12-06`)*
- **Implementation_Complexity:** `L` *(12 bảng cốt lõi cho Command Palette, Split-View, Bulk Actions, Internal Notifications, Read Model / Permission Cache, 3-Lane Queue Isolation & Async Export/Cold Archive. **Phương án cắt gọn `MVP Thin-Slice` theo `ADR-010` (`Single-Cluster PG-First`):** `SL00–SL01` chỉ bật `Permission_Cache_Versions` trên PG Shared Buffers, `Internal_Notifications` (`M24-F05`), `Queue_Lane_Configs` (`3` làn PG `SKIP LOCKED`) và `Read_Model_Projections` cơ bản cho `My Work`; `SL02–SL05` mở dần `Command_Palette_Index` (`pg_trgm + unaccent`), `Split_View_Configs`, `Quick_Reply_Presets` và `Bulk_Command_Batches` có Dry-Run; `SL06–SL07` mở đầy đủ `Async_Export_Jobs` và `Cold_Archive_Partitions` cho `6` bảng `Nhóm C` lá)*
- **Change Proposals liên quan:** [CR-20261116-WAVE1-5-HARDENING](../changes/archive/CR-20261116-WAVE1-5-HARDENING.md), [CR-20261117-M01-SL02-ALIGNMENT.md](../changes/archive/CR-20261117-M01-SL02-ALIGNMENT.md), [CR-20261117-M03-INBOX-ALIGNMENT.md](../changes/archive/CR-20261117-M03-INBOX-ALIGNMENT.md), [CR-20261117-M02-PIPELINE-ALIGNMENT.md](../changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md), [CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md](../changes/archive/CR-20261118-WAVE2-M13-AND-ERASURE-ALIGNMENT.md), `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`.
- **Domain Owner & Vai trò chịu trách nhiệm:**
  - **Accountable Business Role:** Product UX Lead (năng suất thao tác `M24-F01..05`, `NFR09`, `U24`).
  - **Technical Owner & Reviewer:** Tech Lead / Platform Architect & SRE Lead (Read Model, `Permission_Cache_Versions`, cô lập 3 làn Queue `M24-F07`, Async Export & Archiving `M24-F08`, `NFR01–07`).
- **Ranh giới *Single Source of Truth* (`INV-02`, `INV-03`, `INV-04`, `INV-05`, `INV-06`, `INV-23..25`, `ADR-003..007`):**
  - **`M24` sở hữu độc quyền (`12 Bảng Tách rời` — `10` bảng cốt lõi + `2` bảng `F08`):** `Command_Palette_Index`, `Split_View_Configs`, `Bulk_Command_Batches`, `Bulk_Command_Items`, `Quick_Reply_Presets`, `Notification_Preferences_Digest`, **`Internal_Notifications`** *(thay thế tên ma `notification_intents`)*, `Permission_Cache_Versions`, `Read_Model_Projections`, `Queue_Lane_Configs`, `Async_Export_Jobs`, `Cold_Archive_Partitions`.
  - **`M24` KHÔNG sở hữu quyền hay dữ liệu nghiệp vụ gốc (`INV-03`, `INV-04`, `INV-25`, `ADR-003`):**
    - `Permission_Cache_Versions` chỉ là **bản chiếu Read-Model** từ SSoT **`M14.Principal_Permission_Versions`** (vận hành thuần `PG-First` trên `1` trang `8 KB` PG Shared Buffers / in-process cache theo `ADR-010`, chỉ cắm adapter Redis hậu kỳ nếu vượt ngưỡng `> 3x` tại `ADR-010#L185`), cập nhật đơn điệu theo `MAX(permission_version)` để miễn nhiễm out-of-order; khi lớp đệm bị `INVALIDATED` / không khả dụng, `M24-F06` fallback thẳng về Primary DB `M14` (`INV-25`); mọi tác vụ `GUARDED_EXECUTION` (`M24-F03` Bulk, `M24-F08` Export, `M19` Worker, `Download Gateway SEC03`) kiểm trực tiếp Primary DB `M14` (`409 AUTH_PERMISSION_VERSION_STALE` / `401/403`).
    - `Read_Model_Projections` và `Command_Palette_Index` chỉ là projection chỉ đọc, **cấm biến thành nguồn ghi nghiệp vụ (`INV-03`)** và luôn mang `source_event_version` + `last_refreshed_at`.
  - **`M24` vs `M23` (Export 2 lớp, Lịch/Mẫu, Outbox & DR Fence — `INV-23`, `INV-24`):**
    - `M24-F04` (`Quick_Reply_Presets`) lấy nguồn mẫu từ `M23-F11.Shared_Templates`; chỉ đổ nội dung nháp vào composer, gửi thật vẫn qua `M20-F03` & `M19-F03`.
    - `M24-F05` (`Internal_Notifications`) nhận event từ `M23-F12.Internal_Outbox_Events` (`Lane 2`), tôn trọng `M23-F10.System_Calendars.quiet_hours`, dùng lease dedup `SL01-T05`, ẩn tuyệt đối PII chat & lương `M22`, và recheck ACL `M14` khi mở deep-link.
    - `M24-F08` (**Async Export**) chỉ chạy nền sau khi `M23-F07` duyệt `Export_Requests` (2 lớp + Watermark), đăng ký tệp vào `M23.Assets`/`Asset_Versions` (`EXPORT_BUNDLE`), và phát qua **`Download Gateway SEC03`** (`INV-24`, `ADR-006`).
    - Khi **`DR Startup Fence`** (`M23-F12`, `ADR-007`), `M24` khóa toàn bộ 3 làn Queue, **xóa trắng 100% `Permission_Cache_Versions` + in-process cache** *(và mọi adapter cache ngoài tùy chọn nếu bật theo `ADR-010#L185`)*, và **đánh dấu hết hạn (`EXPIRED_DR_SKIPPED`) toàn bộ `Internal_Notifications` cũ trước `T_restore`**.
  - **`M24` vs `M20` (Erasure & Multi-`Legal_Hold`):** `M24` tiêu thụ `M20.SubjectErasureExecuted` (`erased_subject_refs[]`) để scrub `Command_Palette_Index`, `Read_Model_Projections`, `Notification_Preferences_Digest`, `Internal_Notifications` & `Cold_Archive_Partitions`; `M24-F08` Archiving/Purge kiểm tra cứng mảng `active_legal_hold_ids uuid[]` (không xóa khi có Hold) và đối soát qua `M20.VerifyPostRestoreComplianceGate`.
- **Public Contracts cung cấp (`02-specs/contracts/`):**
  - [M24-PRODUCTIVITY-CACHE-QUEUE.md](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`C24` — `ExecuteDryRunAndCommitBulkCommand`, `EnqueueInternalNotificationDispatch`, `QueryOrInvalidatePermissionCache`, `EnqueueQueueLaneTask`, 3 Published Events & 131 Subscribed Event Streams gồm đủ sự kiện `M01`, `M02`, `M03`, `M04`, `M05`, `M06`, `M07`, `M08`, `M09`, `M10`, `M11`, `M12`, `M13`, `M14`, `M15`, `M16`, `M17`, `M18`, `M20`, `M23`).
- **Core vs Industry-Pack Boundary:** `M24-F05/06/07` là **Platform Core (`P0`, `SL00–SL02+`)**; `M24-F01/02/03/04` mở dần từ `SL01–SL06` (`P0/P1`); `M24-F08` (`Async Export & Cold Archiving`) kích hoạt đầy đủ từ `SL04–SL07` (`P1`).
- **Read first:** [INVARIANTS.md](../../01-architecture/INVARIANTS.md), [INDEX.md](../../01-architecture/INDEX.md), [M24-PRODUCTIVITY-CACHE-QUEUE.md](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](M23-SYSTEM-ADMIN-SECURITY-OPS.md).
- **Read on demand:** [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md) .. [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md), [M14-PRINCIPAL-ACCESS-DECISION.md](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [M16-TASK-CORE-COMMANDS.md](../contracts/M16-TASK-CORE-COMMANDS.md), [M20-SUPPRESSION-PRIVACY-GATE.md](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [M12-VOC-RECOVERY-CAPA-EVENTS.md](../contracts/M12-VOC-RECOVERY-CAPA-EVENTS.md), [M12-VOC-CSAT-CX-RECOVERY.md](M12-VOC-CSAT-CX-RECOVERY.md), [GAPS.md](../../03-planning/GAPS.md).
- **Allowed write paths (Giai đoạn hiện tại):** Chỉ cập nhật tài liệu trong `02-specs/` (`Documentation-Only`); chưa mở `application_write_scope`.

---

## 2. Requirement trace

### 2.1. Danh mục 8 Chức năng Đề xuất Sở hữu bởi `M24` (`M24-F01..08`)

| ID nguồn | Source anchor/line | Ý nghĩa | Owner/consumer | Hành vi / Contract | Priority | Applicability | Test | Evidence |
|---|---|---|---|---|---|---|---|---|
| `M24-F01` | Master `7.1 NFR09`, `7.4` (`L3298`), `U24` + `[PROPOSED]` | `Command Palette (Ctrl+K)` & Phím tắt tác vụ nhanh (`<= 3` thao tác, tìm tiếng Việt có/không dấu, lọc ACL/che PII) | Owner: `M24` / Consumers: `M01–M22` | `### 3.1 M24-F01` | `P0/P1` | Từ `SL01–SL03` | `PF-T01`, `NFR09`, `U24` | Not Run |
| `M24-F02` | Master `3.3`, `3.10`, `3.14`, `7.1 NFR02` + `[PROPOSED]` | `Split-View Workspace` đa khung (`Inbox + 360 + Task/Deal`), kiểm ACL từng panel (`INV-02`) & tối ưu tải 4G (`NFR02 <= 2s`) | Owner: `M24` / Consumers: `M01/02/03/11/16` | `### 3.2 M24-F02` | `P1` | Từ `SL02–SL04` | `PF-T02`, `NFR02` | Not Run |
| `M24-F03` | Master `6.1/6.2`, `INV-09`, `INV-25` + `[PROPOSED]` | `Bulk Actions` có `Dry-run Preview`, `expected_version`, `GUARDED_EXECUTION`, `Audit_Logs`; cấm tuyệt đối cho Tài chính/Hợp đồng/Erasure | Owner: `M24` / Consumers: `M02/03/11/12/13/16` | `### 3.3 M24-F03`, `C24` | `P1` | Từ `SL03–SL06` | `PF-T03`, `INT23` | Not Run |
| `M24-F04` | Master `3.3`, `M03-F04`, `M20`, `M23-F11` + `[PROPOSED]` | Thư viện `Quick Replies / Macro` đa kênh (`Quick_Reply_Presets`); chỉ chèn nháp, gửi vẫn qua `M20-F03` & `M19-F03` | Owner: `M24` / Consumers: `M03`, `M11` | `### 3.4 M24-F04` | `P0/P1` | Từ `SL02–SL04` | `PF-T04` | Not Run |
| `M24-F05` | Master `6.6`, `6.8`, `7.7` (`L3328, 3338`), `SL01-T05` + `[PROPOSED]` | `Smart Notification Center` (`Internal_Notifications`), `Digest` & `Quiet Hours` (`M23-F10`), lease dedup `SL01-T05`, ẩn PII chat/lương, recheck ACL | Owner: `M24` / Consumers: `M01–M23` | `### 3.5 M24-F05`, `C24` | `P0` | Từ `SL01–SL06` | `PF-T05`, `SL01-T05` | Not Run |
| `M24-F06` | Master `6.1`, `7.1 NFR01–03`, `INV-03/04/06/25` + `[PROPOSED]` | `Read Model Projections` (`source_event_version`) & `Permission_Cache_Versions` (`PG-First` `ADR-010`, đơn điệu `MAX()`, fallback Primary DB khi cache `INVALIDATED`/không khả dụng, tiêu thụ đủ sự kiện `M16`) | Owner: `M24` / Consumers: `M01–M23` | `### 3.6 M24-F06`, `C24` | `P0` | Từ `SL00–SL07` | `PF-T06`, `NFR01`, `NFR02` | Not Run |
| `M24-F07` | Master `7.2` (`L3288`), `7.6`, `7.8`, `ADR-005` + `[PROPOSED]` | `Queue Priority Isolation` (`LANE_1..3`), Backpressure & Circuit Breaker (`GAP-18`) bảo vệ luồng Live Webhook & Tiền | Owner: `M24` / Consumers: `M16/18/19/21/22/23` | `### 3.7 M24-F07`, `C24` | `P0` | Từ `SL00–SL07` | `PF-T07`, `NFR03`, `ONFR02` | Not Run |
| `M24-F08` | Master `6.2`, `6.4`, `7.8 P-NFR06`, `INV-24` + `[PROPOSED]` | `Unified Async Export` (sau `M23-F07` qua `SEC03`, thoát CSV) & `Lifecycle Archiving/Partitioning` (tôn trọng `active_legal_hold_ids`, scrub `SubjectErasureExecuted`) | Owner: `M24` / Consumers: `M18/19/20/23` | `### 3.8 M24-F08` | `P1` | Từ `SL04–SL07` | `PF-T08`, `U21`, `CEO-U18` | Not Run |

### 2.2. Truy vết Yêu cầu Master v1.9, NFR Hiệu năng & Liên Module (`NFR01–12`, `ONFR*`, `7.7`, `GAP-18`)

| ID / Mục nguồn | Source anchor/line | Ý nghĩa trong ngữ cảnh `M24` | Vai trò của `M24` | Hành vi / Contract | Priority | Applicability | Test | Evidence |
|---|---|---|---|---|---|---|---|---|
| `NFR01` | Master `7.1` (`L3271`) | `P95 API nội bộ đọc/ghi <= 800 ms` trên dữ liệu `100.000 contacts` và `1 triệu activities` (loại thời gian API ngoài báo riêng) | `Performance & Read-Model Enabler` (`M24-F06`) | `### 3.1–3.8`, `C24` | `P0` | Benchmark trước mở rộng (`SL02+`) | `PF-T06`, `NFR01` | Not Run |
| `NFR02` | Master `7.1` (`L3272`) | **`P95 mở danh sách Lead <= 2 giây trên mạng 4G mô phỏng`**; ghi rõ thiết bị, RTT, bandwidth | `Frontend Bundle & Read-Model Optimizer` (`M24-F02/06`) | `### 3.2/3.6`, `Mục 5.2` | `P0` | Benchmark `SL02/SL03+` | `PF-T02`, `PF-T06`, `NFR02` | Not Run |
| `NFR03` | Master `7.1` (`L3273`) | `50 phiên hoạt động`, `10 req/s` duy trì `30 phút`, burst `50 req/s` trong `5 phút`; lỗi nội bộ `< 1%`, không mất ghi | `3-Lane Queue & Backpressure Owner` (`M24-F07`) | `### 3.7 M24-F07`, `C24 §2.4` | `P0` | Load profile mục tiêu (`SL00+`) | `PF-T07`, `NFR03` | Not Run |
| `NFR04`, `ONFR01..04` | Master `7.1` (`L3274`), `7.6` (`L3312–3315`) | Webhook ACK `p95 <= 2s` (`ONFR02 <= 1s` nội bộ), Inbox hiển thị `<= 5s`, backlog bình thường `< 60s`, chịu burst `50 event/s` `60s` | `Lane 1 Isolation & Projection Enabler` (`M24-F06/07`) | `### 3.7 M24-F07`, `C24 §2.4` | `P0` | Từ `SL02` | `PF-T07`, `ONFR01..04` | Not Run |
| `NFR06`, `U21`, `INT26`, `CEO-U18`, `INT23` | Master `7.1` (`L3276`), `9.5` (`L3564`), `9.10` (`L3645, 3648`), `9.12` (`L3705`) | DR Restore xóa trắng 100% `Permission_Cache_Versions` + hủy `Internal_Notifications` quá khứ trước `T_restore`; `Async Export` & `Bulk` kiểm `GUARDED_EXECUTION` chống revoke ngầm | `Cache Reset & Guarded Execution Enforcer` (`ADR-003/007`) | `### 3.1–3.8`, `C24` | `P0` | Từ `SL00+` | `PF-T08`, `U21`, `INT23` | Not Run |
| `NFR07` | Master `7.1` (`L3277`) | `0` truy cập chéo tenant/workspace trên Search (`Command_Palette_Index`), Cache, Read Model, Notification & Async Export | `Zero Cross-Tenant Leak Enforcer` (`M14` + `M24`) | `### 3.1–3.8`, `C24` | `P0` | Mọi release (`SL00+`) | `PF-T01..08`, `U17` | Not Run |
| `NFR09` & `U24` | Master `7.1` (`L3279`), `9.5` (`L3568`) | Tạo `Next Action`, ghi kết quả gọi, mở khách từ task trong `<= 3 thao tác điều hướng`; `>= 90%` pilot hoàn thành không trợ giúp | `UX Productivity Owner` (`M24-F01/02/04`) | `### 3.1 M24-F01`, `Mục 5.1` | `P0` | Từ `SL01–SL03` | `PF-T01`, `U24` | Not Run |
| `NFR10` & `NFR11` | Master `7.1` (`L3280–3281`) | `NFR10`: Thao tác bàn phím đầy đủ trên Command Palette/Split-View/Notification, WCAG AA; `NFR11`: Correlation & cấm PII/secret trong log/push | `UI A11y & Notification Redaction Owner` (`M24-F01..05`) | `### 3.1–3.8`, `C24` | `P0` | Mọi release (`SL00+`) | `PF-T01`, `PF-T05` | Not Run |
| `P-NFR06` & `NFR12` | Master `7.8` (`L3349`), `7.1` (`L3282`) | CSV export neutralize `=,+,-,@` và tab/control leading theo context mà không làm hỏng số âm hợp lệ; hỗ trợ export nền quy mô lớn | `Async Export Sanitizer` (`M24-F08`) | `### 3.8 M24-F08`, `Mục 5.2` | `P0/P1` | Khi bật Export (`SL04+`) | `PF-T08`, `P-NFR06` | Not Run |
| `7.7` (`Task Core NFR`) & `SL01-T05` | Master `7.7` (`L3323–3339`), [SL01](../slices/SL01-INTERNAL-WORK.md) (`L163`) | Profile `50` user, `100k` task, `1M` event; Board `p95 <= 1s`, reminder `p95 <= 60s`; lease dedup `SL01-T05`; tiêu thụ đủ sự kiện `M16` | `Task Projection & Notification Delivery` (`M24-F05/06`) | `### 3.1–3.8`, `C24` | `P0` | Từ `SL01+` | `PF-T05`, `PF-T06`, `SL01-T05` | Not Run |
| `GAP-18` *(Đã đóng tại `ADR-010`)* | [GAPS.md](../../03-planning/GAPS.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) | Đã chốt công nghệ Read Model/Search (`pg_trgm + unaccent`), Permission Cache (`PG Shared Buffers`), Queue (`PG SKIP LOCKED + LISTEN/NOTIFY` 3 làn) & Partitioning `6` bảng `Nhóm C` lá (Hot `24` tháng -> Cold Archive) tại `ADR-010` (`DEC-20261205-STEP20B1-GRILL-ME`) | `Platform Architecture Resolved Parameter` (`4.3`) | `Mục 4.3`, `ADR-010` | `P0/P1` | Đã chốt trước Stage-Gate (`GAP-01`) | `PF-T07`, `PF-T11` | Not Run |

---

## 3. Hành vi

### 3.0A. Tổng quan Cơ chế Hoạt động & Hành trình Người dùng của Module `M24` (`Executive & Business Walkthrough`)

#### 3.0A.1. Kiến trúc Luồng Xử lý & Cổng Nền tảng

Nếu `M23` là "Bộ khung An toàn & Cấu hình Nền tảng", thì **`M24` là "Động cơ Tăng tốc Thao tác Người dùng & Cô lập Tải Hệ thống"**, giải quyết bài toán hai mặt trong vận hành CRM thực tế: nhân viên xử lý việc hằng ngày dưới `3` thao tác (`NFR09`), còn hệ thống vẫn mượt mà ở `4G <= 2s` (`NFR02`) ngay cả khi chạy chiến dịch hoặc xuất dữ liệu nặng (`ADR-005`, `ADR-010`):

1. **Nhóm I — Hiệu suất Thao tác Người dùng (`M24-F01..05`):**
   - **`Ctrl+K` Command Palette (`M24-F01`)** tìm kiếm tiếng Việt có/không dấu qua `Command_Palette_Index` (luôn lọc `M14.CompileScopeFilter` để không lộ số lượng hay PII ngoài quyền).
   - **`Split-View Workspace` (`M24-F02`)** ghép Inbox + Hồ sơ 360 + Task/Deal trên 1 màn hình nhưng mỗi panel kiểm quyền độc lập (`INV-02`).
   - **`Bulk Actions` (`M24-F03`)** luôn đi qua **Dry-run Preview** + `expected_version` + `GUARDED_EXECUTION`, và bị **khóa cứng** khỏi mọi nghiệp vụ tài chính, ký hợp đồng hay xóa dữ liệu cá nhân (`INV-25`).
   - **`Quick Replies / Macro` (`M24-F04`)** đọc mẫu phiên bản từ `M23-F11` điền nháp nhanh, giữ nguyên cổng gửi `M20-F03` & `M19-F03`.
   - **`Smart Notification Center` (`M24-F05`)** dùng bảng **`Internal_Notifications`** với lease dedup `SL01-T05`, ẩn PII chat/lương, tôn trọng `Quiet Hours` (`M23-F10`), và luôn ép recheck ACL `M14` khi mở deep-link.
2. **Nhóm II — Hiệu năng Hệ thống & Tối ưu Tải (`M24-F06..08`):**
   - **`Read Model & Permission Cache` (`M24-F06`):** Duy trì `Read_Model_Projections` (`source_event_version`) và bản chiếu `Permission_Cache_Versions` (chỉ giữ `MAX(permission_version)`, fallback về Primary DB `M14` khi cache không sẵn sàng `INV-25`, chạy gọn trên `1` trang `8 KB` PG Shared Buffers theo `ADR-010`).
   - **`Queue Priority Isolation` (`M24-F07`):** Cô lập **3 làn (`LANE_1`, `LANE_2`, `LANE_3`)** cùng backpressure/circuit breaker (`ADR-010` đóng `GAP-18`) bảo vệ tuyệt đối luồng webhook live và thanh toán.
   - **`Unified Async Export & Cold Archiving` (`M24-F08`):** Chạy xuất báo cáo nền sau `M23-F07` qua `Download Gateway SEC03`, phân vùng dữ liệu lạnh `Cold_Archive_Partitions` tôn trọng `active_legal_hold_ids[]` và scrub sạch khi nhận `M20.SubjectErasureExecuted`.

```mermaid
flowchart LR
    subgraph UX["NHÓM I — NĂNG SUẤT NGƯỜI DÙNG (M24-F01..05)"]
        F01["M24-F01: Ctrl+K Command Palette (ACL + Không dấu)"]
        F02["M24-F02: Split-View Multi-Pane (ACL Độc lập từng Panel)"]
        F03["M24-F03: Bulk Actions (Dry-Run + CAS + Cấm Tài chính/PII)"]
        F04["M24-F04: Quick Replies (Chèn nháp -> Cổng M20/M19)"]
        F05["M24-F05: Internal_Notifications (SL01-T05 Lease + Quiet Hours + Deep-Link ACL)"]
    end

    subgraph Scale["NHÓM II — HIỆU NĂNG & CÔ LẬP TẢI (M24-F06..08)"]
        F06["M24-F06: Read_Model_Projections & Permission_Cache_Versions (MAX version + Fallback Primary DB)"]
        F07["M24-F07: 3-Lane Queue Isolation (Lane 1 Live / Lane 2 Internal / Lane 3 Heavy Batch)"]
        F08["M24-F08: Async Export (SEC03) & Cold Archiving (Legal_Hold + Erasure Scrub)"]
    end

    F01 --> F06
    F02 --> F06
    F03 -->|"Lane 2/3 + M14 Guarded"| F07
    F05 -->|"Từ M23-F12 Outbox"| F07
    F08 -->|"LANE_3 + M23-F07 -> SEC03"| F07
```

#### 3.0A.2. Hành trình Người dùng Tổng quan (Tầng 1 — `UF-M24-01`) & Bảng Truy vết

Sơ đồ Tầng 1 dưới đây mô tả hành trình đầu-cuối của nhân sự tác nghiệp (`/app/*`), quản lý/vận hành (`/ops/*`) và hệ thống nền `M24` (bổ sung qua `CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT`, khớp `UX-IA-DESIGN-SYSTEM.md` & `ADR-010`). Các nhánh có `>= 3` ngoại lệ phức tạp được tách chi tiết sang **`UF-M24-02`** (tại `### 3.3 M24-F03`) và **`UF-M24-03`** (tại `### 3.5 M24-F05`).

```mermaid
flowchart TD
    subgraph SG_USER["Vai trò: Nhân sự Tác nghiệp — Sales / CSKH / Delivery (/app/* AGENCY)"]
        S00(["Bắt đầu: Đăng nhập phiên ACTIVE trên /app/*"])
        S01["S01: Bấm Ctrl+K gõ tìm không dấu hoặc mở Split-View 3 khung [MASTER/PROPOSED]"]
        S02["S02: Chọn lệnh nhanh <= 3 bước hoặc chèn Quick Reply /macro vào nháp [PROPOSED]"]
        S05["S05: Mở Thông báo / Click deep-link hoặc Tải file Async Export qua SEC03 [PROPOSED]"]
    end

    subgraph SG_MGR["Vai trò: Manager / Team Lead / SRE Ops (/app/* & /ops/*)"]
        S03["S03: Chọn danh sách kích hoạt Bulk Actions DRY_RUN -> COMMIT (Xem chi tiết UF-M24-02 tại §3.3)"]
        S07["S07: Giám sát 3 Làn Queue / Backpressure & Khởi chạy Export sau duyệt M23-F07 (Xem UF-M24-03 tại §3.5)"]
    end

    subgraph SG_SYS["Hệ thống M24 + C14 / C20 / C23 / C24"]
        G01{"G01: M14.CompileScopeFilter & Permission_Cache_Versions (Fallback Primary DB nếu miss/rollback 401)"}
        S04["S04: Trả kết quả đã lọc BOPLA, ẩn 100% PERSONAL/ngoài scope & gắn last_refreshed_at (FRESH/LAG_SYNCING)"]
        B01[["B01: 401 Cắt phiên DR Rollback hoặc 403/404 Non-Disclosure (Giữ Draft nháp nếu 409; Panel thiếu quyền ẩn riêng)"]]
        W01{{"W01: Bất đồng bộ Khúc 1 — Nhận sự kiện M23-F12 vào LANE_2/LANE_3 (SL01-T05 Lease + Quiet Hours)"}}
        S06["S06: Bất đồng bộ Khúc 2 — Chiếu Read_Model_Projections đơn điệu, phát Internal_Notifications không PII & hoàn tất Export SEC03"]
        S99(["Kết thúc: Tác vụ hoàn tất an toàn, 0 rò rỉ ACL/PII"])
    end

    S00 --> S01
    S01 --> G01
    G01 -- "401/403/404 hoặc panel thiếu grant" --> B01
    G01 -- "Hợp lệ (che SĐT, 0 count ngoài quyền)" --> S04
    S04 --> S02
    S02 -. "Gửi thật qua M03/M16 -> C20/C19 -> M23-F12" .-> W01
    S04 --> S03
    S03 -. "C24.ExecuteDryRunAndCommitBulkCommand" .-> W01
    S07 -. "C24.EnqueueQueueLaneTask (LANE_1/2/3)" .-> W01
    W01 --> S06
    S06 --> S05
    S05 --> G01
    S06 --> S99
```

| Flow / Bước | Vai trò & Bề mặt | `M24-Fyy` / UC / Rule / Contract | Nhãn nguồn & `decision_ref` | Ca nghiệm thu |
|---|---|---|---|---|
| `UF-M24-01 / S01, S04` | Nhân sự Tác nghiệp (`/app/* AGENCY`) & Hệ thống `M24` | `M24-F01` (`Ctrl+K`, `Command_Palette_Index`), `M24-F02` (`Split_View_Configs` ACL từng panel), `C14.CompileScopeFilter`, `NFR02/NFR09` | `[MASTER]` + `[PROPOSED (CR-20261116-WAVE1-5-HARDENING; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT)]` | `PF-T01`, `PF-T02`, `NFR09`, `U24` |
| `UF-M24-01 / S02` | Nhân sự Tác nghiệp (`/app/*` Inbox/Ticket) | `M24-F04` (`Quick_Reply_Presets` chỉ chèn nháp, lọc `M14 field_policy`, gửi vẫn qua `M20-F03` & `M19-F03`) | `[PROPOSED (CR-20261116-WAVE1-5-HARDENING; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT)]` | `PF-T04` |
| `UF-M24-01 / G01, B01` | Hệ thống `M24-F06` & `C14` | `M24-F06` (`C24.QueryOrInvalidatePermissionCache`, `MAX(permission_version)`, `401 BLOCK_DR_ROLLBACK_401`, fallback Primary DB `M14`, `last_refreshed_at`) | `[PROPOSED (ADR-003; ADR-010; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT)]` | `PF-T06`, `PF-T10`, `NFR01`, `U17` |
| `UF-M24-01 / S03` & `UF-M24-02` | Manager / Team Lead / Ops Admin (`/app/*`) | `M24-F03` (`C24.ExecuteDryRunAndCommitBulkCommand`, `DRY_RUN -> COMMIT`, khóa `11` miền nhạy cảm `403`, `GUARDED_EXECUTION 409`, `PARTIAL_COMPLETED`) | `[PROPOSED (INV-25; CR-20261205-WAVE5-CLOSING-ALIGNMENT; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT)]` | `PF-T03`, `INT23`, `CEO-U18` |
| `UF-M24-01 / W01, S05, S06` & `UF-M24-03` | Hệ thống `M24-F05/06` & User (`/app/*`) | `M24-F05` (`C24.EnqueueInternalNotificationDispatch`, `SL01-T05` lease dedup, `Quiet Hours`, ẩn PII, deep-link recheck ACL, DR `EXPIRED_DR_SKIPPED`); `M24-F06` *(Chạy nền — chiếu 131 streams & 10 events `M16` tại S06)* | `[MASTER]` + `[PROPOSED (SL01-T05; CR-20261116-WAVE1-5-HARDENING; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT)]` | `PF-T05`, `SL01-T05`, `PF-T09`, `PF-T10` |
| `UF-M24-01 / S07, W01, S06` & `UF-M24-03` | SRE / Ops Admin (`/ops/*`) & Worker `LANE_3` | `M24-F07` *(Chạy nền — cô lập 3 làn `C24.EnqueueQueueLaneTask`, bóp `LANE_3` khi `LANE_1 > 500ms`, Circuit Breaker tại W01)*; `M24-F08` (`Async_Export_Jobs` sau `M23-F07` qua `SEC03`, CSV `P-NFR06`, `Cold_Archive_Partitions` khóa `active_legal_hold_ids[]` & scrub `M20.SubjectErasureExecuted`) | `[MASTER]` + `[PROPOSED (ADR-005; ADR-010; CR-20261206-STEP20B-M16-SL01-W1-ALIGNMENT)]` | `PF-T07`, `PF-T08`, `PF-T11`, `NFR03`, `ONFR02`, `P-NFR06`, `U21` |

---

### 3.0B. Mô hình Máy trạng thái Cốt lõi (`Core State Machines`)

#### A. Vòng đời Lệnh Hàng loạt (`Bulk_Command_Batches.status` — `M24-F03`)

```mermaid
stateDiagram-v2
    [*] --> DRY_RUN_READY : ExecuteBulkCommand(DRY_RUN) (Quet eligible vs blocked, CHUA ghi domain)
    [*] --> REJECTED_FORBIDDEN_DOMAIN : Phat hien hanh dong Tai chinh / Hop dong / Xoa PII (INV-25)
    DRY_RUN_READY --> COMMITTING : ExecuteBulkCommand(COMMIT + GUARDED_EXECUTION + Idempotency-Key)
    COMMITTING --> COMPLETED : 100% items SUCCEEDED
    COMMITTING --> PARTIAL_COMPLETED : Co item CONFLICT_409 hoac FORBIDDEN_403 (Khong last-write-wins)
    COMMITTING --> FAILED : Loi permission_version stale toan cuc (409)
```

#### B. Vòng đời Thông báo Nội bộ (`Internal_Notifications.status` — `M24-F05`, `SL01-T05`)

```mermaid
stateDiagram-v2
    [*] --> PENDING : Nhan event tu M23-F12 (dedup_key duy nhat)
    PENDING --> DEFERRED_QUIET_HOURS : Dang trong Quiet Hours M23-F10 (chi ap cho ACTIONABLE/DIGEST)
    DEFERRED_QUIET_HOURS --> PENDING : Ket thuc Quiet Hours
    PENDING --> BLOCKED_ACL : Nguoi nhan inactive hoac bi revoke/offboard truoc khi claim lease
    DEFERRED_QUIET_HOURS --> BLOCKED_ACL : Nguoi nhan bi revoke/offboard trong luc cho het Quiet Hours
    PENDING --> LEASED : Worker chiem lease (lease_owner_id, lease_expires_at)
    LEASED --> PENDING : Worker crash & het lease_expires_at (Retry khong trung SL01-T05)
    LEASED --> DISPATCHED : Day In-app/Push (da an PII chat/luong)
    LEASED --> BLOCKED_ACL : Nguoi nhan bi revoke/offboard truoc khi phat
    LEASED --> FAILED : Loi phat sink vinh vien / vuot max retries
    DISPATCHED --> READ : User mo & recheck M14 ACL ALLOW
    PENDING --> EXPIRED_DR_SKIPPED : DR Startup Fence danh dau het han truoc T_restore
    DEFERRED_QUIET_HOURS --> EXPIRED_DR_SKIPPED : DR Startup Fence danh dau het han truoc T_restore
    LEASED --> EXPIRED_DR_SKIPPED : DR Startup Fence danh dau het han truoc T_restore
```

#### C. Vòng đời Mạch Bảo vệ Làn Hàng đợi (`Queue_Lane_Configs.circuit_breaker_state` — `M24-F07`, `GAP-18`)

```mermaid
stateDiagram-v2
    [*] --> CLOSED : Binh thuong (Lane 1/2/3 hoat dong du cong suat)
    CLOSED --> OPEN : Lane 1 pending age vuot nguong hoac downstream timeout lien tiep (Mo backpressure/cat Lane 3)
    OPEN --> HALF_OPEN : Het cua so cooldown (Thu nghiem luong nho)
    HALF_OPEN --> CLOSED : Probe thanh cong, Lane 1 on dinh
    HALF_OPEN --> OPEN : Tiep tuc nghen / loi
```

---

### 3.1. `M24-F01` — `Command Palette (Ctrl+K)` & Phím tắt Tác vụ Nhanh (`NFR09`, `U24`)

- **Mục tiêu & Phạm vi:** Giúp người dùng tìm nhanh đối tượng (`Contact`, `Lead`, `Deal`, `Ticket`, `Task`, `Contract`) bằng tiếng Việt có/không dấu và thực thi các tác vụ phổ biến (`Tạo Next Action`, `Ghi kết quả gọi`, `Mở khách từ Task`) trong **tối đa `3` thao tác điều hướng (`NFR09`, `U24`)**, đồng thời khóa tuyệt đối rò rỉ dữ liệu ngoài quyền qua autocomplete/count (`6.2`, `NFR07`).
- **Tác nhân & Kích hoạt:** Mọi người dùng `ACTIVE` bấm `Ctrl+K` / `Cmd+K` hoặc dùng phím tắt trên giao diện web/PWA (`GET /productivity/v1/command-search`).
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - Phiên `ACTIVE` qua `M14.EvaluateAccessDecision(INTERACTIVE_READ)`; `query_text` (`>= 1` ký tự), `entity_types[]`, `limit` (`<= 20`), `correlation_id`.
  - Mọi truy vấn vào `Command_Palette_Index` bắt buộc nối ghép điều kiện `M14.CompileScopeFilter` trước phân trang/đếm (`INV-02`).
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Tìm kiếm Có/Không dấu & Mask PII (`7.4 L3298`):** Nhân viên gõ `"nguyen van a"` hoặc `"0909"` vào `Ctrl+K`. Backend chuẩn hóa chuỗi không dấu tiếng Việt, chạy query trên `Command_Palette_Index` đã gắn `M14.CompileScopeFilter`: các bản ghi `PERSONAL` hoặc thuộc chi nhánh/workspace khác bị loại bỏ 100% ở DB (**không trả `total_count` của tập ngoài quyền**), SĐT hiển thị dạng che (`0909***123` theo `field_policy` của `M14`).
  2. **Thực thi Nhanh $\le 3$ Thao tác (`NFR09`, `U24`) — Ví dụ Thực tế:** Khi đang xem một `Task` nhắc gọi khách (`M16`), nhân viên chỉ cần: (1) bấm phím tắt `C` / mở `Ctrl+K` $\rightarrow$ chọn *"Ghi kết quả cuộc gọi & tạo Next Action"*, (2) nhập tóm tắt + chọn hạn mới, (3) bấm `Enter` lưu $\rightarrow$ hoàn tất trong đúng `2–3` thao tác mà không phải nhảy qua 5 màn hình rời rạc.
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[MASTER]` + `[PROPOSED]` **Ubiquitous (`7.1 NFR09`, `7.4 L3298`, `U24`):** `M24-F01` phải hỗ trợ tìm kiếm tiếng Việt có dấu và không dấu qua `Command_Palette_Index` và cho phép hoàn thành các thao tác tạo Next Action, ghi kết quả cuộc gọi, mở hồ sơ khách hàng từ Task trong tối đa `3` thao tác điều hướng.
  2. `[MASTER]` + `[PROPOSED]` **Unwanted/Error (`6.2 L3118`, `NFR07`, `W-T36`, `INV-02`):** Mọi kết quả autocomplete, snippet và bộ đếm trả về từ `M24-F01` bắt buộc áp dụng `M14.CompileScopeFilter` và `field_policy` trước khi phản hồi; cấm tuyệt đối hiển thị `title`, SĐT thô hay số lượng bản ghi mà người gọi không có quyền truy cập.
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - `Command_Palette_Index` cập nhật bất đồng bộ qua `M23-F12` và bị scrub ngay khi nhận `M20.SubjectErasureExecuted` (`erased_subject_refs[]`).

---

### 3.2. `M24-F02` — `Split-View Workspace` Đa khung & Tối ưu Mở Danh sách `4G` (`NFR02`)

- **Mục tiêu & Phạm vi:** Hiển thị đồng thời 3 khung làm việc trên một màn hình (`Hàng đợi trái` $\rightarrow$ `Khung xử lý Inbox/Task giữa` $\rightarrow$ `Hồ sơ 360 + Deal/Ticket/Task liên quan bên phải`) lưu cấu hình cá nhân trong `Split_View_Configs`, áp kiểm quyền độc lập từng panel (`INV-02`), và tối ưu gói dữ liệu + cursor pagination để đạt **`NFR02` (`P95 mở danh sách Lead <= 2 giây trên mạng 4G mô phỏng`)**.
- **Tác nhân & Kích hoạt:** Agent CSKH (`M03`), Sales (`M02`), Delivery/Ops (`M16`) mở màn hình Split-View (`GET/PUT /productivity/v1/split-view-configs`).
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - Phiên `ACTIVE`; `workspace_id`, `layout_code` (`INBOX_360 | LEAD_DEAL_360 | TASK_CONTEXT_360`), `panel_preferences_json`, `expected_version`.
  - Mỗi panel truy xuất qua endpoint riêng biệt của domain tương ứng kèm `M14.EvaluateAccessDecision` / `CompileScopeFilter`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Kiểm Quyền Độc lập Từng Panel (`INV-02`, `6.1`):** Agent CSKH mở được hội thoại Zalo ở khung giữa (`M03`), nhưng khi khung phải tải khối Hợp đồng/Công nợ (`M08/M09`) hoặc bảng lương (`M22`), API của panel đó kiểm `M14` riêng: nếu thiếu grant, **chỉ panel tương ứng hiển thị trạng thái `Permission Denied`**, tuyệt đối không lấy quyền đọc hội thoại làm vé thông hành mở dữ liệu tài chính.
  2. **Tối ưu Truy vấn Đạt `NFR02` Trên Mạng `4G` Mô phỏng (`7.1 L3272`):** Danh sách bên trái đọc từ `Read_Model_Projections` với cursor pagination cố định (`50` dòng + tie-break `id`), trường payload tối giản (không đính kèm toàn bộ timeline/attachments nặng), nén HTTP (`Brotli/Gzip`), và prefetch có kiểm soát — bảo đảm mục tiêu thiết kế **`p95 <= 2 giây`** trên cấu hình `4G` mô phỏng được ghi rõ thiết bị, RTT và bandwidth (`4.3` & `6.2`).
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[PROPOSED]` **Ubiquitous (`INV-02`, `6.1`, `M24-F02`):** `M24-F02` phải tách biệt lời gọi tải dữ liệu và kiểm quyền `M14` cho từng panel trong `Split_View_Configs`; quyền mở hội thoại/task ở khung giữa tuyệt đối không được tự mở dữ liệu hợp đồng, tài chính hay lương ở khung bên phải.
  2. `[MASTER]` **Ubiquitous (`7.1 NFR02`):** Danh sách khởi tạo và chuyển trang trong `Split-View` / List View phải dùng Read Model tối giản trường + phân trang cursor cố định để hướng tới ngưỡng mục tiêu kiểm tải `p95 <= 2 giây` trên mạng `4G` mô phỏng (có khai báo rõ hồ sơ thiết bị, RTT và bandwidth).
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - Lưu `Split_View_Configs` dùng `expected_version`; thay đổi layout không tác động dữ liệu nghiệp vụ gốc.

---

### 3.3. `M24-F03` — `Bulk Actions` Có `Dry-run`, `expected_version` & Khóa Miền Nhạy cảm (`INV-25`)

- **Mục tiêu & Phạm vi:** Cho phép người dùng thao tác hàng loạt an toàn (`gán owner`, `gắn/gỡ thẻ`, `đổi hạn`, `snooze`, `đóng tác vụ không liên quan tiền`, `MIGRATE_JOURNEY_VERSION` trên `JOURNEY_INSTANCE` có kiểm soát) thông qua quy trình bắt buộc **`DRY_RUN -> COMMIT`**, kiểm tra `GUARDED_EXECUTION` + `expected_row_version` trên từng item, ghi `Bulk_Command_Batches` & `Bulk_Command_Items`, và **cấm tuyệt đối dùng Bulk Action cho duyệt tài chính, ký hợp đồng, `ACTIVATE_VERSION` trên `JOURNEY_VERSION` hay xóa PII (`INV-25`)**.
- **Tác nhân & Kích hoạt:** `Sales Manager`, `Team Lead`, `Ops Admin` gọi `C24.ExecuteDryRunAndCommitBulkCommand`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `mode` (`DRY_RUN | COMMIT`), `expected_permission_version` (`NN` cho `GUARDED_EXECUTION`), `domain_module` (`M02 | M03 | M04 | M11 | M12 | M13 | M16`), `command_type` (thuộc allowlist an toàn gồm `ASSIGN_OWNER | ADD_TAG | REMOVE_TAG | CHANGE_DUE_DATE | CLOSE_NON_FINANCIAL | SNOOZE_TASK | MIGRATE_JOURNEY_VERSION`), `items[]` (mỗi phần tử bắt buộc có `resource_type`, `resource_id`, `expected_row_version`), `reason` (`NN`), `Idempotency-Key`.
  - Bắt buộc đã chạy `DRY_RUN` tạo `dry_run_batch_id` hợp lệ trước khi gọi `COMMIT`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Chặn Cứng Miền Nhạy cảm (`INV-25`):** Ngay đầu hàm, nếu caller cố truyền `APPROVE_PAYMENT`, `PAYOUT_COMMISSION`, `SIGN_CONTRACT`, `APPROVE_PAYROLL`, `ERASE_PII`, nhắm vào `M05/M06/M07/M08/M09/M10/M15/M17/M18/M20/M22` (bao gồm toàn bộ `11/11` bảng giới thiệu/thưởng/lô chi/liên kết lô chi/tranh chấp/sổ điểm/Advocate của `M05` theo `BLK-M05-05` & `GM5-03`, toàn bộ `10/10` bảng AI Draft/Transcript/Inference/Score/RAG/Policy của `M06` cấm bulk auto-approve/apply/send theo `BLK-M06-04`, toàn bộ `12/12` thực thể chiến dịch/Brief/Launch Gate/Learning của `M15` theo `WF-U04`, và toàn bộ `11/11` bảng KPI/Fact/Snapshot/Attribution/Export/DQ/Schedule của `M18` theo `BLK-M18-04`), hoặc gửi lệnh Bulk `M02` cho `Convert Lead -> Deal`, `Deal Won`, `Deal Lost`, `Reopen`, **`CLOSE_NON_FINANCIAL` trên `DEAL`**, hoặc **`SNOOZE_TASK` trên `M02`**, hệ thống từ chối ngay **`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`** (hoặc `422` khi sai cặp `resource_type`/`command_type` của `SNOOZE_TASK`). Riêng `M02` chỉ mở `ASSIGN_OWNER`, `ADD_TAG`, `REMOVE_TAG`, `CLOSE_NON_FINANCIAL` (`LEAD`: `Nurture/Dormant/Disqualified` + `reason_code`), và `CHANGE_DUE_DATE` (nếu Lead/Deal đã có Task CRM đang mở thì cập nhật qua `M16`; nếu chưa có Task mở thì tạo follow-up chuẩn qua `M16.CreateTaskByBusinessKey` thay vì ghi trực tiếp `M02`). Riêng `M04` (`INV-25`, `Master L635, L637`, `[PROPOSED, decision_ref: DEC-20261205-WAVE5-GRILL-ME]`) chỉ cho phép `ASSIGN_OWNER | ADD_TAG | REMOVE_TAG` trên `JOURNEY | AUDIENCE_SEGMENT` và `ADD_TAG | REMOVE_TAG | CLOSE_NON_FINANCIAL | MIGRATE_JOURNEY_VERSION` trên `JOURNEY_INSTANCE` (dùng cho bulk pause/cancel và di trú phiên bản có Dry-Run preview khi `DRAINING`); **cấm cứng** bulk `ACTIVATE_VERSION` lên `JOURNEY_VERSION` và cấm bypass suppression / send-frequency cap. Riêng `M13` (`resource_type = 'APPOINTMENT'`, `GM-03`) chỉ mở `ASSIGN_OWNER`, `ADD_TAG`, `REMOVE_TAG`, và `CLOSE_NON_FINANCIAL` (hủy lịch kèm `reason_code`); cấm tuyệt đối Bulk override sức chứa vật lý hoặc Bulk tạo kết quả `COMPLETED / NO_SHOW` giả (`403/422`). Riêng `M12` (`INV-25`) chỉ cho phép duy nhất `ADD_TAG | REMOVE_TAG` trên `FEEDBACK_ENTRY` và **cấm cứng** bulk cho `SURVEY_*`, `RECOVERY_*`, `CAPA_*`, `VOC_*` để bảo vệ phê duyệt tài chính và đóng xác minh trung thực (`403/422`).
  2. **Bước 1 — `DRY_RUN` Preview:** Quét danh sách `items[]`, kiểm `M14` quyền trên từng bản ghi và điều kiện state machine nguồn (ví dụ Task đã `DONE` không đổi owner) $\rightarrow$ trả báo cáo chính xác bao nhiêu dòng `PREVIEW_ELIGIBLE` và bao nhiêu dòng `PREVIEW_BLOCKED` (kèm `error_code` từng dòng) mà chưa sửa DB.
  3. **Bước 2 — `COMMIT` Theo Chunk & `GUARDED_EXECUTION`:** Khi bấm `COMMIT`, `M24-F03` kiểm `M14.EvaluateAccessDecision(GUARDED_EXECUTION, expected_permission_version)` (nếu quyền vừa bị thu hồi $\rightarrow$ `409 AUTH_PERMISSION_VERSION_STALE` dừng toàn bộ batch `CEO-U18`). Các dòng hợp lệ chạy theo chunk nhỏ qua command chuẩn của module nguồn kèm `expected_row_version`: dòng nào vừa bị người khác sửa trước đó sẽ trả riêng `CONFLICT_409` trên `Bulk_Command_Items` (tuyệt đối không last-write-wins), toàn bộ lô ghi 1 dấu vết kiểm toán vào `M23-F06.Audit_Logs`.
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[MASTER]` + `[PROPOSED]` **Unwanted/Error (`6.1/6.2`, `INV-25`, `WF-U04`, `BLK-M05-05`, `BLK-M06-04`, `BLK-M18-04`):** `M24-F03` phải từ chối ngay với mã `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` mọi lệnh Bulk tác động tới phê duyệt tài chính/chi tiền/hoa hồng/giới thiệu & sổ điểm (`M05/M09/M10/M17/M22`), duyệt/áp dụng/gửi bản nháp AI (`M06`), ký/duyệt báo giá & hợp đồng (`M07/M08`), phê duyệt chiến dịch/bật quảng cáo/xuất bản bài học (`M15`), quản trị KPI/P&L Snapshot/Attribution/Closed-Loop Export/Data Quality (`M18`), hoặc xóa dữ liệu cá nhân (`M20`).
  2. `[MASTER]` + `[PROPOSED]` **Precondition (`INV-09`, `INV-25`, `CEO-U18`):** Mọi lệnh `COMMIT` của `M24-F03` bắt buộc phải qua bước `DRY_RUN` trước (`422 DRY_RUN_REQUIRED` nếu thiếu `dry_run_batch_id`), chạy kiểm quyền `M14.EvaluateAccessDecision(execution_mode = 'GUARDED_EXECUTION')` với `expected_permission_version`, và kiểm `expected_row_version` trên từng `Bulk_Command_Items`.
  3. `[PROPOSED]` **Ubiquitous (`6.2`, `NFR11`):** Mọi giao dịch `COMMIT` thành công hoặc thất bại từng phần phải lưu vết từng dòng trong `Bulk_Command_Items` và ghi `M23-F06.Audit_Logs` kèm `actor_id`, `reason`, `correlation_id`.
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - Chống trùng batch bằng `UNIQUE (tenant_id, workspace_id, actor_id, idempotency_key)`; chạy batch lớn trên `LANE_2`/`LANE_3` (`M24-F07`) và phát `M24.BulkCommandBatchCompleted`.

#### Luồng chi tiết Tầng 2 (`UF-M24-02` — `Bulk Actions` `DRY_RUN -> COMMIT`, Khóa 11 Miền Nhạy cảm & Xử lý `PARTIAL_COMPLETED`)

```mermaid
flowchart TD
    subgraph SG_MGR_B["Vai trò: Manager / Team Lead / Ops Admin (/app/*)"]
        B00(["Bắt đầu: Chọn lô đối tượng & nhập lý do Bulk"])
        B01["B01: Gọi ExecuteDryRunAndCommitBulkCommand (mode = DRY_RUN)"]
        B02["B02: Xem bảng Preview Eligible vs Blocked và bấm Xác nhận COMMIT"]
        B07["B07: Xem danh sách dòng CONFLICT_409/FORBIDDEN_403 & tải lại phiên bản mới để xử lý lẻ"]
    end

    subgraph SG_SYS_B["Hệ thống M24-F03 + M14 GUARDED_EXECUTION + Domain Nguồn"]
        G10{"G10: Kiểm tra Domain/Command trong Allowlist? (Cấm 11 miền Tài chính/HĐ/AI/BI/PII)"}
        E10[["E10: 403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN (Giữ nguyên bộ lọc; dừng ngay)"]]
        G11{"G11: Đã có dry_run_batch_id hợp lệ & khớp expected_permission_version (Primary DB M14)?"}
        E11[["E11: 422 DRY_RUN_REQUIRED hoặc 409 AUTH_PERMISSION_VERSION_STALE (Giữ nguyên lý do nhập; Manager tải lại quyền)"]]
        W10{{"W10: Bất đồng bộ Khúc 1 — Xử lý từng chunk qua command chuẩn nguồn với expected_row_version"}}
        G12{"G12: Kết quả từng dòng Bulk_Command_Items?"}
        S10["S10: COMPLETED — 100% SUCCEEDED, ghi M23-F06 Audit_Logs & phát M24.BulkCommandBatchCompleted"]
        S11["S11: PARTIAL_COMPLETED — Lưu dòng SUCCEEDED, giữ nguyên bản ghi CONFLICT_409/FORBIDDEN_403 (cấm LWW)"]
        B99(["Kết thúc: Lưu vết đầy đủ trên Bulk_Command_Batches & Audit_Logs"])
    end

    B00 --> B01
    B01 --> G10
    G10 -- "Vi phạm miền cấm INV-25" --> E10
    G10 -- "Hợp lệ" --> B02
    B02 --> G11
    G11 -- "Thiếu DRY_RUN hoặc bị revoke quyền" --> E11
    G11 -- "Đạt GUARDED_EXECUTION" --> W10
    W10 --> G12
    G12 -- "100% thành công" --> S10
    G12 -- "Có dòng lệch version / mất ACL" --> S11
    S11 --> B07
    S10 --> B99
    B07 --> B99
```

---

### 3.4. `M24-F04` — Thư viện `Quick Replies / Macro` Đa kênh (`Quick_Reply_Presets`)

- **Mục tiêu & Phạm vi:** Tăng tốc soạn thảo phản hồi trên Omnichannel Inbox (`M03`) và Ticket (`M11`) thông qua các mẫu phản hồi nhanh (`Quick_Reply_Presets`) gắn với phiên bản mẫu chuẩn tại `M23-F11.Shared_Templates`, tự điền biến ngữ cảnh hợp lệ mà không bao giờ bỏ qua cổng kiểm duyệt gửi tin `M20-F03` và năng lực kênh `M19-F03`.
- **Tác nhân & Kích hoạt:** `Agent CSKH`, `Sales`, `Team Lead` tạo/dùng preset (`GET /productivity/v1/quick-replies`, gõ phím tắt `/macro`).
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - Phiên `ACTIVE` trong `workspace_id`; `preset_code`, `shortcut_key`, `channel_scope` (`ALL | EMAIL | SMS | ZALO | FACEBOOK | TIKTOK | TELEGRAM`), `shared_template_version_id` (tùy chọn trỏ `M23-F11.Shared_Templates`), `body_template`, `expected_version`.
  - Biến ngữ cảnh (`{{contact_name}}`, `{{ticket_code}}`, `{{appointment_time}}`) chỉ nạp từ các trường actor được phép đọc qua `M14 field_policy`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Chèn Nháp Có Lọc Quyền Biến:** Agent gõ `/hen` trong khung trả lời Ticket. `M24-F04` nạp `Quick_Reply_Presets` (khớp `channel_scope`), kiểm `M14` để chắc chắn không tự điền trường nhạy cảm bị `masked/forbidden` vào nội dung nháp, rồi đổ văn bản vào ô soạn thảo để nhân sự rà soát.
  2. **Không Gửi Tắt Bỏ Qua Cổng Pháp lý:** Nút **Gửi** trên UI/API vẫn chạy nguyên luồng chuẩn `M03-F04` $\rightarrow$ `M20-F03.EvaluateOutboundCompliance` (kiểm Consent & Suppression) $\rightarrow$ `M19-F03/F05` (kiểm `Connection_Capabilities` & cửa sổ 24h/ZBS).
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[PROPOSED]` **Ubiquitous (`3.3`, `M03-F04`, `M20-F03`):** `M24-F04` chỉ được phép chèn nội dung mẫu `Quick_Reply_Presets` vào khung soạn thảo nháp (`composer draft`) sau khi kiểm `M14 field_policy` cho các biến ngữ cảnh; **nghiêm cấm tự động gửi thông điệp bỏ qua `M20.EvaluateOutboundCompliance` hoặc `M19.Connection_Capabilities`**.
  2. `[PROPOSED]` **Ubiquitous (`M23-F11`):** Mọi `Quick_Reply_Presets` kế thừa mẫu chuẩn hệ thống phải gắn chặt `shared_template_version_id` để thay đổi mẫu gốc không âm thầm biến đổi mẫu đã phát hành.
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - `UNIQUE (tenant_id, workspace_id, preset_code)`; cập nhật dùng CAS `expected_version`.

---

### 3.5. `M24-F05` — `Smart Notification Center`, `Digest` & `Quiet Hours` (`Internal_Notifications`, `SL01-T05`)

- **Mục tiêu & Phạm vi:** Tiếp nhận sự kiện nội bộ từ `M23-F12.Internal_Outbox_Events` (`Lane 2`) để phân phối thông báo đa mức ưu tiên (`URGENT | ACTIONABLE | DIGEST`) qua bảng **`Internal_Notifications`** *(thay thế tên ma `notification_intents`)*, bảo đảm chống trùng tuyệt đối khi worker crash (`SL01-T05` lease dedup), **ẩn tuyệt đối PII chat/lương (`6.6`, `6.8`)**, tôn trọng lịch `Quiet Hours` (`M23-F10`), và **recheck ACL `M14` khi người dùng bấm deep-link (`7.7 L3338`)**.
- **Tác nhân & Kích hoạt:** `M23-F12` Outbox Worker gọi `C24.EnqueueInternalNotificationDispatch`; Notification Worker quét `Internal_Notifications`; Người dùng đọc/cấu hình `Notification_Preferences_Digest`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Notification_Preferences_Digest`: `user_id`, `channel_preferences_json`, `digest_frequency` (`REALTIME | HOURLY | DAILY_SUMMARY`), `respect_m23_calendar_id`.
  - `Internal_Notifications`: `notification_id` (`id` PK), `recipient_id`, `source_event_id`, `priority_tier` (`URGENT | ACTIONABLE | DIGEST`), `title_redacted`, `deep_link_ref`, `lease_owner_id`, `lease_expires_at`, `dedup_key`, `status`, `expires_at`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Lease Dedup Chống Trùng Khi Crash (`SL01-T05`):** Khi `M23-F12` giao sự kiện `M16.TaskCreated` hoặc `M23.BreakGlassApproved`, `M24-F05` chèn vào `Internal_Notifications` với **`UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key)`** (chống trùng tuyệt đối ngay cả khi `workspace_id IS NULL` thuộc `Nhóm B-Gov`). Worker phát push lấy job bằng `FOR UPDATE SKIP LOCKED`, gán `lease_owner_id` và `lease_expires_at` (`60s`). Nếu worker sập sau khi đẩy sang sink hỗ trợ dedup nhưng trước lúc ghi DB `DISPATCHED`, hết lease worker khác nhận lại nhưng truyền nguyên `notification_id` / `dedup_key` nên người dùng không bao giờ nhận thông báo lặp (`SL01-T05`).
  2. **Ẩn Tuyệt đối PII Chat & Dữ liệu Lương (`6.6`, `6.8`, `NFR11`):** Tiêu đề push/email ngoài chỉ ghi thông tin trung tính kiểu *"Bạn được giao xử lý Ticket #TK-209"* hoặc *"Có 1 phiếu phê duyệt mới"* — **cấm đưa nội dung tin nhắn khách hàng, SĐT/CCCD, tên task `PERSONAL` (`W-T36`), số tiền lương hay lý do nghỉ phép `M22` vào payload thông báo**.
  3. **Tôn trọng `Quiet Hours` & Recheck ACL Khi Mở Deep-Link (`7.7 L3338`, `M23-F10`):** Các tin `ACTIONABLE` / `DIGEST` rơi vào khung `Quiet Hours` của `M23-F10.System_Calendars` được hoãn tới `next_shift_start_utc` (`DEFERRED_QUIET_HOURS`). Khi người dùng bấm deep-link từ email/push để mở hồ sơ, màn hình đích bắt buộc xác thực lại session và gọi `M14.EvaluateAccessDecision`: nếu quyền đã bị thu hồi trước lúc bấm $\rightarrow$ từ chối `403/404` ngay (`W-T07`).
  4. **DR Restore Notification Expiry:** Khi chạy **Bước 2 `DR Startup Fence`**, thực thi `time-only expiry` đánh dấu `EXPIRED_DR_SKIPPED` các `Internal_Notifications` quá hạn thời gian tạo trước `T_restore`; sau đó tại **Bước 3 (`M20.VerifyPostRestoreComplianceGate` TRƯỚC khi replay `M23-F12`)**, hủy nốt toàn bộ thông báo dính xóa dữ liệu, rút consent hoặc `Legal_Hold` (`EXPIRED_DR_SKIPPED`) để tuyệt đối không xả bão hay rò thông báo sau hồi phục.
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[MASTER]` + `[PROPOSED]` **Ubiquitous (`SL01-T05`, `ADR-005`, `CR-20261116-WAVE1-5-HARDENING`):** `M24-F05` phải sử dụng bảng `Internal_Notifications` (`notification_id`, `recipient_id`, `lease_owner_id`, `lease_expires_at`, `dedup_key`, `status`) thay cho tên cũ `notification_intents`, bảo đảm **`UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key)`** (chống trùng kể cả khi `workspace_id IS NULL`) và cơ chế lease để khởi động lại/retry sau crash không gửi trùng thông báo.
  2. `[MASTER]` **Unwanted/Error (`6.6`, `6.8`, `NFR11`, `W-T36`):** Mọi payload `Internal_Notifications` (đặc biệt qua email/push ngoài) bị cấm tuyệt đối chứa nội dung PII chat nhạy cảm, SĐT/CCCD, tiêu đề task `PERSONAL`, mức lương hoặc lý do nghỉ phép cá nhân `M22`; đồng thời luôn ẩn nội dung nếu recipient đã mất quyền trước lúc phát.
  3. `[MASTER]` + `[PROPOSED]` **Event-Driven (`7.7 L3338`, `M23-F10`, `INV-02`):** `M24-F05` phải hoãn các thông báo `ACTIONABLE` và `DIGEST` rơi vào `Quiet Hours` theo `M23-F10.System_Calendars`, và bắt buộc recheck phiên + quyền hiện hành qua `M14.EvaluateAccessDecision` mỗi khi người dùng mở liên kết sâu (`deep_link_ref`).
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - Chống trùng cứng qua `dedup_key`; `Notification_Preferences_Digest` hỗ trợ scrub khi nhận `M20.SubjectErasureExecuted` hoặc xóa khi offboard.

#### Luồng chi tiết Tầng 2 (`UF-M24-03` — `Smart Notification`, `Quiet Hours`, Deep-Link ACL, Backpressure 3 Làn & `Async Export SEC03`)

```mermaid
flowchart TD
    subgraph SG_OPS_C["Vai trò: User (/app/*) & SRE / Ops Lead (/ops/*)"]
        C00(["Bắt đầu: Sự kiện M23-F12 hoặc Export_Requests APPROVED từ M23-F07"])
        C05["C05: User bấm deep-link Thông báo hoặc tải tệp Export qua Download Gateway SEC03"]
        C06["C06: SRE/Ops theo dõi M24.QueueBackpressureStateChanged & điều phối cửa sổ chạy LANE_3"]
    end

    subgraph SG_SYS_C["Hệ thống M24-F05 / M24-F07 / M24-F08 + M14 / M20 / M23"]
        G20{"G20: Kiểm tra PII payload & Quiet Hours M23-F10 / Trạng thái DR Startup Fence?"}
        E20[["E20: 422 NOTIFICATION_PII_REDACTION_VIOLATION hoặc EXPIRED_DR_SKIPPED (Không phát tin rác/rò PII)"]]
        W20{{"W20: Khúc 1 — Hoãn DEFERRED_QUIET_HOURS (trừ URGENT) hoặc Lease SL01-T05 trên LANE_2"}}
        G21{"G21: LANE_1 oldest_pending_age > 500ms hoặc Provider lỗi liên tiếp?"}
        S20["S20: Hạ LANE_3 về 25% (429 THROTTLED_DEFERRED) / Mở Circuit Breaker (503) bảo vệ LANE_1"]
        W21{{"W21: LANE_3 chạy Async_Export_Jobs (GUARDED_EXECUTION + CSV P-NFR06) -> Đăng ký M23.Assets"}}
        G22{"G22: Recheck M14 ACL + M20 Privacy/Hold khi mở deep-link hoặc tải SEC03?"}
        E21[["E21: 403/404 BLOCKED_ACL hoặc 409 BLOCKED_STALE_PERMISSION (Hủy job/chặn tải; Privacy/Admin kiểm tra)"]]
        S21["S21: Khúc 2 — Hiển thị màn hình đích an toàn hoặc tải gói Export có Watermark (no-store)"]
        C99(["Kết thúc: Thông báo/Export hoàn tất an toàn & bảo toàn Hold trên Cold_Archive_Partitions"])
    end

    C00 --> G20
    G20 -- "Dính PII hoặc DR trước T_restore" --> E20
    G20 -- "Sạch PII" --> W20
    C00 --> G21
    G21 -- "Nghẽn LANE_1 / Circuit OPEN" --> S20
    S20 -. "M24.QueueBackpressureStateChanged" .-> C06
    G21 -- "LANE_1 ổn định" --> W21
    W20 --> C05
    W21 -. "M24.AsyncExportJobCompleted" .-> C05
    C05 --> G22
    G22 -- "Bị revoke / Hold / Erasure" --> E21
    G22 -- "Hợp lệ" --> S21
    S21 --> C99
```

---

### 3.6. `M24-F06` — `Read Model Projections` & `Permission-Aware Cache` (`Permission_Cache_Versions`, `M16` Events)

- **Mục tiêu & Phạm vi:** Duy trì các bảng chiếu đọc tối ưu (`Read_Model_Projections`: `Customer 360 Timeline`, `Team Board Kanban Counts`, `My Work Summary`, `BI Widgets M18`, `Portfolio Load`) cập nhật bất đồng bộ có thứ tự bằng `source_event_version`, và vận hành lớp đệm phiên bản quyền **`Permission_Cache_Versions`** phản chiếu từ SSoT `M14.Principal_Permission_Versions` (`ADR-003`, `INV-25`).
- **Tác nhân & Kích hoạt:** `M23-F12` Outbox Worker tiêu thụ sự kiện từ `M14`, `M16`, `M19`, `M20`, `M23`; các màn hình đọc & API gọi `C24.QueryOrInvalidatePermissionCache` và đọc `Read_Model_Projections`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Permission_Cache_Versions`: `(tenant_id, principal_type, principal_id)`, `permission_version`, `acl_epoch`, `cache_status`.
  - `Read_Model_Projections`: `(tenant_id, workspace_id, projection_name, entity_type, entity_id)`, `source_event_version` (`bigint NN`), `payload_json`, `last_refreshed_at`, `active_legal_hold_ids uuid[]`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Xử lý `M14.PermissionVersionBumped (principal_type)` Lệch Thứ tự (`MAX(permission_version)`):** Giả sử hai sự kiện `M14.PermissionVersionBumped` cho cùng `(USER, user_A)` bị giao lệch thứ tự: event `v12` tới trước, `v10` tới sau. Câu lệnh cập nhật `Permission_Cache_Versions` luôn dùng điều kiện **`WHERE :incoming_version > permission_version`** (hoặc `GREATEST(permission_version, :incoming_version)`): giữ nguyên **`MAX = 12`**, bỏ qua `v10` để **tuyệt đối không bao giờ thụt lùi version làm hồi sinh quyền cũ**.
  2. **Fallback Về Primary DB `M14` Khi Cache `INVALIDATED` / Không Khả dụng & Kiểm Rollback `401` (`INV-25`, `ADR-003`, `ADR-010`):** Theo kiến trúc `Single-Cluster PG-First` (`ADR-010`), `Permission_Cache_Versions` (`< 200` dòng) vận hành trực tiếp trên PG Shared Buffers kết hợp in-process cache *(không triển khai Redis ở cấu hình chuẩn; chỉ cắm adapter Redis hậu kỳ khi vượt ngưỡng `> 3x` tại `ADR-010#L185`)*. Nếu lớp cache (`Permission_Cache_Versions`, in-process cache hoặc adapter ngoài tùy chọn) bị `INVALIDATED` / miss / lỗi kết nối khi đọc (`INTERACTIVE_READ`), `M24-F06` không trả lỗi mù hay cho phép đọc vượt quyền bằng cache cũ: lập tức trả mã tương thích hợp đồng `C24` `cache_status = 'REDIS_UNAVAILABLE_DB_FALLBACK'`, `requires_primary_db_reload = true` để gọi thẳng Primary DB **`M14.Principal_Permission_Versions`** đánh giá quyền thực tại. Riêng với luồng kiểm rollback DR **`client_permission_version > db_version -> BLOCK_DR_ROLLBACK_401`**, hệ thống **KHÔNG chỉ đọc bảng cache `M24.Permission_Cache_Versions`** (vốn có thể trống sau DR wipe hoặc trễ đồng bộ), mà bắt buộc nhận `authoritative_db_version` từ **`M14.Principal_Permission_Versions` (Primary DB)** — hoặc đọc fallback trực tiếp Primary DB `M14` khi cache miss / sau DR wipe — mới quyết định trả `BLOCK_DR_ROLLBACK_401` (`requires_session_revoke_401 = true`, cắt phiên `M23-F02`). Mọi tác vụ `GUARDED_EXECUTION` (`M24-F03`, `M24-F08`, `M19`, `SEC03`) luôn bỏ qua cache, đọc thẳng Primary DB `M14`.
  3. **DR Restore Wipe 100% Cache (`CR-20261116-WAVE1-5-HARDENING` Nhánh #3, `ADR-010`):** Trong Bước 2 `DR Startup Fence` (`M23-F12`), `M24-F06` xóa sạch 100% bản ghi `Permission_Cache_Versions` và flush toàn bộ in-process cache *(cùng namespace adapter cache ngoài nếu được kích hoạt hậu kỳ theo `ADR-010#L185`)* để buộc mọi request sau khi mở lại nạp trực tiếp phiên bản đã `leapfrog` từ Primary DB `M14`.
  4. **Tiêu thụ Đầy đủ `10` Sự kiện `M16` (`C16`, `INV-05`):**
     - Nhóm Task Core (`4`): `M16.TaskCreated`, `M16.TaskDeadlineOrAssignmentChanged`, `M16.TaskLifecycleOrStageChanged` *(gồm chuyển trạng thái `REOPEN` tương ứng `Task_Events.TaskReopened`)*, `M16.TaskCompleted` (`My Work` / `Team Board` — tôn trọng `INV-05` không đổi trạng thái Deliverable/Ticket/Paid).
     - Nhóm Project, Deliverable & Client-Wait (`6`): `M16.ProjectInitialized`, `M16.DeliverablePublishedForReview` *(tên sự kiện chuẩn trong `C16` / `ADR-009` khi Deliverable sẵn sàng review `CLIENT_REVIEW`)*, `M16.DeliverableReworkRequested`, `M16.DeliverableRevisionBatchOpened`, `M16.DeliverableAccepted`, `M16.ClientWaitIntervalRecorded`.
     - Mọi bản ghi `Read_Model_Projections` kiểm **`incoming_event_version > source_event_version`** chống ghi đè ngược và hiển thị `last_refreshed_at` (`không dán nhãn Realtime`).
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[PROPOSED]` **Ubiquitous (`ADR-003`, `INV-25`, `CR-20261116-WAVE1-5-HARDENING`):** `Permission_Cache_Versions` (`principal_type`, `principal_id`, `permission_version`) chỉ là bản chiếu đọc của `M14.Principal_Permission_Versions`; khi nhận `M14.PermissionVersionBumped` (kể cả đến lệch thứ tự), `M24-F06` chỉ cập nhật đơn điệu theo `MAX(permission_version)` (`WHERE incoming > current`).
  2. `[PROPOSED]` **Unwanted/Error (`INV-25`, `ADR-003`, `ADR-010`):** Khi lớp đệm `Permission_Cache_Versions` / in-process cache *(hoặc adapter cache ngoài tùy chọn tại `ADR-010#L185`)* bị `INVALIDATED`, miss hoặc không khả dụng, `M24-F06` phải fallback ngay về Primary DB `M14` cho luồng `INTERACTIVE_READ` (giữ nguyên mã tương thích `C24` `REDIS_UNAVAILABLE_DB_FALLBACK`); luồng kiểm rollback `client_permission_version > db_version -> BLOCK_DR_ROLLBACK_401` bắt buộc đối chiếu `authoritative_db_version` từ Primary DB `M14.Principal_Permission_Versions` (đọc thẳng Primary DB `M14` khi cache miss/sau DR wipe); mọi luồng `GUARDED_EXECUTION` bị cấm tin vào cache.
  3. `[PROPOSED]` **State-Driven (`ADR-007`, `CR-20261116-WAVE1-5-HARDENING`):** Khi thực thi `DR Startup Fence`, `M24-F06` bắt buộc xóa trắng `100%` dữ liệu `Permission_Cache_Versions` và cache bộ nhớ trước khi hệ thống tiếp nhận request trở lại.
  4. `[MASTER]` + `[PROPOSED]` **Event-Driven (`INV-03`, `INV-04`, `INV-05`, `C16`, `C01`, `C03`, `C02`, `C04`, `C05`, `C06`, `C13`, `C07`, `C08`, `C09`, `C10`, `C11`, `C12`, `C15`, `C17`, `C18`):** `M24-F06` phải tiêu thụ đầy đủ **`10` sự kiện `M16`** (`TaskCreated`, `TaskDeadlineOrAssignmentChanged`, `TaskLifecycleOrStageChanged` [gồm `REOPEN` / `TaskReopened`], `TaskCompleted`, `ProjectInitialized`, `DeliverablePublishedForReview`, `DeliverableReworkRequested`, `DeliverableRevisionBatchOpened`, `DeliverableAccepted`, `ClientWaitIntervalRecorded`), **`6` sự kiện `M01`** (`M01.ContactCreated`, `M01.IdentityLinked`, `M01.ContactProfileUpdated`, `M01.ContactMerged`, `M01.ContactUnmerged`, `M01.AccountRoleChanged`), **`6` sự kiện `M03`** (`M03.MessageReceived`, `M03.ConversationTriaged`, `M03.ConversationAssigned`, `M03.MessageDeliveryOrReadRecorded`, `M03.ResponseTargetCompleted`, `M03.ResponseTargetBreached`), **`8` sự kiện `M02`** (`M02.LeadCreated`, `M02.LeadAssignedOrClaimed`, `M02.LeadStatusOrHandoverChanged`, `M02.LeadConvertedToDeal`, `M02.DealStageOrHoldChanged`, `M02.DealWonHandedOff`, `M02.DealLostOrReopened`, `M02.ActivityRecorded`), **`6` sự kiện `M04`** (`M04.JourneyVersionLifecycleChanged`, `M04.JourneyInstanceEnrolled`, `M04.JourneyStepExecutedOrHeld`, `M04.FrequencyArbitrationRecorded`, `M04.JourneyInstanceCompletedOrExited`, `M04.AudienceSegmentRefreshed`), **`6` sự kiện `M05`** (`M05.ReferralSubmittedOrEligibilityChanged`, `M05.ReferralAttributionLockedOrAmended`, `M05.ReferralRewardPostedOrReversed`, `M05.ReferralPayoutBatchStatusChanged`, `M05.LoyaltyPointsPostedOrReserved`, `M05.AdvocateAttestationUpdatedOrRevoked`), **`6` sự kiện `M06`** (`M06.AiInferenceJobStatusChanged`, `M06.AiDraftLifecycleUpdated`, `M06.AiLeadScoreComputedOrOverridden`, `M06.AiModelConfigLifecycleChanged`, `M06.PromptInjectionOrToolDenialDetected`, `M06.QuotaOrCircuitBreakerTripped`), **`5` sự kiện `M13`** (`M13.AppointmentTentativeOrHoldCreated`, `M13.AppointmentConfirmed`, `M13.AppointmentRescheduledOrCancelled`, `M13.AppointmentOutcomeRecorded`, `M13.ResourceHoldExpiredOrReleased`), **`6` sự kiện `M07`** (`M07.QuoteRevisionApproved`, `M07.QuoteSentToCustomer`, `M07.QuoteAccepted`, `M07.QuoteSuperseded`, `M07.QuoteExpiredOrRejected`, `M07.QuoteLostOrVoided`), **`8` sự kiện `M08`** (`M08.ContractLinkedToDeal`, `M08.ContractActivated`, `M08.OrderScheduleCommitted`, `M08.DeliveryHandoffUpdated`, `M08.StartAuthorizationUpdated`, `M08.NoticeDeadlineApproaching`, `M08.TerminationSettlementApproved`, `M08.ContractCancelledOrTerminated`), **`7` sự kiện `M09`** (`M09.ObligationCreatedOrAdjusted`, `M09.PaymentConfirmed`, `M09.DepositOrPaymentAllocated`, `M09.AllocationCommittedOrReversed`, `M09.InvoiceAllocationLinked`, `M09.RefundReservedOrConfirmed`, `M09.FinancePeriodClosed`), **`7` sự kiện `M10`** (`M10.PolicySnapshotAndPoolLocked`, `M10.CommissionEntryPostedOrReversed`, `M10.CommissionStatusTransitioned`, `M10.CommissionPayoutReservedOrReleased`, `M10.CommissionPayoutSettled`, `M10.CommissionAdjustmentPosted`, `M10.CommissionDisputeOrClawbackCaseUpdated`), **`10` sự kiện `M11`** (`M11.TicketCreatedOrTriaged`, `M11.TicketSlaClockCompletedOrBreached`, `M11.TicketUpdatePromiseScheduledOrMissed`, `M11.TicketResolutionRouteDispatched`, `M11.TicketRemedyProposalStatusChanged`, `M11.TicketResolvedOrReopened`, `M11.TicketClosed`, `M11.MajorIncidentOrEscalationUpdated`, `M11.SecurityOrPrivacyIncidentEscalated`, `M11.TicketEscalatedToRecovery`), **`9` sự kiện `M12`** (`M12.FeedbackRecorded`, `M12.SurveyInvitationLifecycleUpdated`, `M12.VocMetricSnapshotComputed`, `M12.QualityGateEvidenceEvaluated`, `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryCallbackRefusalRecorded`, `M12.RecoveryRemedyProposalUpdated`, `M12.RecoveryCaseVerifiedOrClosed`, `M12.CapaActionUpdatedOrLessonPublished`), **`8` sự kiện `M15`** (`M15.StrategyBriefApproved`, `M15.ImcPlanApprovedOrSuperseded`, `M15.CampaignAspectApprovalUpdated`, `M15.CampaignLaunchGateEvaluated`, `M15.CampaignLifecycleTransitioned`, `M15.CampaignDailySpendRecorded`, `M15.ExperimentConcludedOrStopped`, `M15.LearningItemSanitizedAndPublished`), **`8` sự kiện `M17`** (`M17.BudgetRevisionApproved`, `M17.BudgetAdjustedOrReallocated`, `M17.CostCommitmentReservedOrReleased`, `M17.ActualCostRecordedOrReversed`, `M17.BudgetPacingOrOverrunAlertRaised`, `M17.MediaFundingStatusChanged`, `M17.CampaignProjectHealthUpdated`, `M17.BudgetClosedOrFrozen`), và **`6` sự kiện `M18`** (`M18.KpiDefinitionOrTargetActivated`, `M18.ReportSnapshotPublishedOrRestated`, `M18.AccountCompositeHealthAggregated`, `M18.DataQualityIssueLifecycleChanged`, `M18.ClosedLoopConversionExportStatusChanged`, `M18.ScheduledReportDeliveryExecuted`) để cập nhật `Read_Model_Projections` (`Command_Palette_Index` `CONTACT \| ACCOUNT \| CONVERSATION \| LEAD \| DEAL \| JOURNEY \| AUDIENCE_SEGMENT \| REFERRAL \| REFERRAL_PAYOUT_BATCH \| REFERRAL_DISPUTE \| ADVOCATE_REVIEW_ATTESTATION \| AI_DRAFT \| QUOTE \| CONTRACT \| ORDER \| PAYMENT \| PAYMENT_OBLIGATION \| COMMISSION_PAYOUT_BATCH \| COMMISSION_DISPUTE \| TICKET \| MAJOR_INCIDENT \| FEEDBACK_ENTRY \| RECOVERY_CASE \| CAPA_ACTION \| STRATEGY_BRIEF \| IMC_PLAN \| CAMPAIGN \| LEARNING_ITEM \| BUDGET \| MEDIA_FUNDING_AUTHORIZATION \| KPI_DEFINITION \| REPORT_SNAPSHOT \| DATA_QUALITY_ISSUE \| APPOINTMENT`, `INBOX_CONVERSATION_QUEUE \| LEAD_PIPELINE_BOARD \| DEAL_PIPELINE_BOARD \| TODAY_SALES_QUEUE \| MY_WORK_SUMMARY \| CUSTOMER_360_TIMELINE \| PORTFOLIO_LOAD \| M18_EXEC_KPI_CARDS \| M18_PNL_CONSOLIDATED_SUMMARY \| M18_DATA_QUALITY_COCKPIT`, Work/Project read models — chỉ chiếu `AI_DRAFT`, `KPI_DEFINITION`, `DATA_QUALITY_ISSUE` và P&L nội bộ thuộc `AGENCY`, chặn cứng `PORTAL_CLIENT`, che `cost/margin`, `cost_rate_snapshot_json`, số TK ngân hàng, số tiền hoa hồng/thưởng giới thiệu, transcript/nháp AI thô, `INTERNAL_NOTE`, `CAPA_ACTION` nội bộ & dữ liệu `UNVERIFIED_PROVISIONAL` / khách khác BOPLA) theo điều kiện đơn điệu `source_event_version`, luôn hiển thị `last_refreshed_at` và không biến projection thành nguồn ghi.
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - Cập nhật projection bằng `INSERT ... ON CONFLICT ... DO UPDATE WHERE EXCLUDED.source_event_version > Read_Model_Projections.source_event_version`; luôn áp `M14.CompileScopeFilter` khi đọc projection.

---

### 3.7. `M24-F07` — `Queue Priority Isolation` (3 Làn Cô lập) & `Backpressure / Circuit Breaker` (`GAP-18`)

- **Mục tiêu & Phạm vi:** Thực thi mô hình **Bulkhead 3 làn hàng đợi độc lập (`ADR-005`, `7.2 L3288`, `7.6`, `7.8`)** qua cấu hình `Queue_Lane_Configs` (`GAP-18`), ngăn tuyệt đối tác vụ nặng (`Backfill 30 ngày`, `Remote Fetch theo giới hạn remote_fetch_max_bytes cấu hình động từ M23.Policy_Versions [Safe Default GAP-M19-02]`, `Bulk Campaign`, `BI/P&L`, `Async Export`) làm nghẽn hoặc chết đói luồng Webhook Live (`ONFR02 <= 1s`) hay giao dịch tài chính `M09`.
- **Tác nhân & Kích hoạt:** Mọi module đẩy job nền qua `C24.EnqueueQueueLaneTask`; Queue Supervisor & SRE Lead cấu hình `Queue_Lane_Configs`.
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Queue_Lane_Configs`: `lane_code` (`LANE_1_REALTIME_CRITICAL | LANE_2_STANDARD_INTERACTIVE | LANE_3_HEAVY_BATCH_BACKFILL`), `worker_pool_id` (tách rời connection pool & worker process), `max_concurrency`, `backpressure_lag_threshold_ms`, `circuit_breaker_state`, `rate_limit_per_min`, `policy_version_id` *(đã chốt chuẩn PG Queue `SKIP LOCKED + LISTEN/NOTIFY` & `5` pools tách rời tại `ADR-010`, đóng `GAP-18`)*.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Phân bổ Đúng Làn (`ADR-005`):**
     - **`LANE_1_REALTIME_CRITICAL`:** `M19-F04` Live Webhook Ingest (`ONFR02 p95 <= 1s`), trả lời trực tiếp Agent Inbox (`M03`, `ONFR01 <= 5s`), ghi nhận giao dịch tiền `M09`, đồng hồ SLA `M11`, thu hồi phiên/quyền khẩn cấp `M23-F02`/`M14`.
     - **`LANE_2_STANDARD_INTERACTIVE`:** `M23-F12.Internal_Outbox_Events`, thông báo/nhắc việc `M24-F05` (`7.7 <= 60s`), cập nhật `Command_Palette_Index` / `Read_Model_Projections` (`M24-F06`), giao nhận Task `SL01`, gửi transactional đơn lẻ.
     - **`LANE_3_HEAVY_BATCH_BACKFILL`:** `M19-F06` Backfill nhiều ngày, `M19-F08` Replay & Remote Fetch (`giới hạn remote_fetch_max_bytes cấu hình động từ M23.Policy_Versions [Safe Default GAP-M19-02]` theo `ADR-006`), gửi chiến dịch hàng loạt & tác vụ nền `M04` (`M04_SEGMENT_REFRESH`, `M04_QUIET_HOURS_DISPATCH`), tác vụ quét hết hạn điểm `M05` (`M05_LOYALTY_EXPIRY_SWEEP`, `[PROPOSED, decision_ref: DEC-20261205-WAVE5-GRILL-ME]`), Import Excel lớn (`M21/M22`), AI Co-Pilot (`M06`), tổng hợp BI/P&L (`M18`), **`M24-F08` Async Export & Cold Archiving**.
  2. **Backpressure & Circuit Breaker (`7.2 L3288`, `GAP-18`) — Ví dụ Thực tế:** Lúc 10:00, Marketing chạy chiến dịch 50.000 tin (`LANE_3`) đồng thời `M19-F06` chạy backfill 30 ngày khiến DB CPU đạt 75% và `oldest_pending_age` của `LANE_1` chạm ngưỡng `500ms`. Queue Supervisor kích hoạt backpressure: tự động giảm `max_concurrency` của `LANE_3` xuống `25%` (`THROTTLED_DEFERRED`) và mở Circuit Breaker (`OPEN`) nếu provider AI/đối tác ngoài chậm liên tiếp, giúp `LANE_1` giữ vững `ACK p95 <= 1s` (`ONFR02`) và `LANE_2` không rơi mất sự kiện nội bộ.
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[MASTER]` + `[PROPOSED]` **Ubiquitous (`7.2 L3288`, `7.8`, `ADR-005`, `GAP-18`):** `M24-F07` phải tách biệt hoàn toàn worker pool và DB connection pool cho 3 làn `LANE_1_REALTIME_CRITICAL`, `LANE_2_STANDARD_INTERACTIVE` và `LANE_3_HEAVY_BATCH_BACKFILL`; nghiêm cấm `LANE_3` dùng chung pool tài nguyên với `LANE_1`.
  2. `[MASTER]` + `[PROPOSED]` **State-Driven (`7.2 L3288`, `ONFR02`, `GAP-18`):** Khi `oldest_pending_age` của `LANE_1` vượt ngưỡng cấu hình hoặc tỷ lệ lỗi/timeout nhà cung cấp ngoài vượt ngưỡng mạch, `M24-F07` phải kích hoạt tự động cơ chế backpressure làm chậm/xếp lại `LANE_3` (`THROTTLED_DEFERRED`) và chuyển `circuit_breaker_state = 'OPEN'` kèm phát `M24.QueueBackpressureStateChanged` tới `M23-F12`.
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - Tách queue storage/topic theo `lane_code`; `UNIQUE (tenant_id, lane_code, idempotency_key)`.

---

### 3.8. `M24-F08` — `Unified Async Export` & `Lifecycle Archiving/Partitioning` (`Legal_Hold`, `SubjectErasureExecuted`)

- **Mục tiêu & Phạm vi:** Thực thi mọi tác vụ kết xuất dữ liệu lớn chạy nền (`Async_Export_Jobs`) sau khi được `M23-F07` phê duyệt 2 lớp, bảo vệ tính đúng quyền (`GUARDED_EXECUTION` `CEO-U18`), chống tiêm công thức CSV (`P-NFR06`), đẩy kết quả qua `Download Gateway SEC03` (`INV-24`), đồng thời quản trị phân vùng thời gian và chuyển kho lạnh (`Cold_Archive_Partitions`) tuân thủ tuyệt đối mảng **`active_legal_hold_ids[]`** và sự kiện xóa **`M20.SubjectErasureExecuted` (`erased_subject_refs[]`)**.
- **Tác nhân & Kích hoạt:** `M23-F07` kích hoạt job sau khi `Export_Requests.status = 'APPROVED'`; Archiving/Purge Scheduler định kỳ (`LANE_3`); `M20` Events (`SubjectErasureExecuted`, `LegalHoldChanged`, `VerifyPostRestoreComplianceGate`).
- **Tiền điều kiện & Đầu vào bắt buộc:**
  - `Async_Export_Jobs`: `export_request_id` (`M23.Export_Requests.status == 'APPROVED'`), `actor_id`, `expected_permission_version` (`NN` cho `GUARDED_EXECUTION`), `export_format`, `dataset_scope`.
  - `Cold_Archive_Partitions`: `source_table` (`Activities | Inbound_Events | Audit_Logs | Task_Events | ...`), `partition_range_start`, `partition_range_end`, `retention_policy_id` (bắt buộc `M20.Retention_Policies.status == 'ACTIVE'` — `GAP-M20-02`), `active_legal_hold_ids uuid[]`.
- **Mô tả Nghiệp vụ & Cơ chế Hoạt động Từng bước (`Step-by-Step Operational Flow`):**
  1. **Async Export An toàn (`INV-24`, `CEO-U18`, `P-NFR06`):** Worker trên `LANE_3` nhận `Export_Requests`. Trước khi truy vấn dữ liệu và trước mỗi chunk lớn, worker gọi `M14.EvaluateAccessDecision` + `M14.CompileScopeFilter` ở chế độ **`GUARDED_EXECUTION` với `expected_permission_version`**. Nếu quyền của người yêu cầu vừa bị thu hồi giữa chừng $\rightarrow$ hủy job ngay với `409 AUTH_PERMISSION_VERSION_STALE` (`CEO-U18`, `INT23`). Khi ghi CSV/XLSX, trung hòa các ký tự đầu dòng nguy hiểm cả ASCII (`=`, `+`, `-`, `@`, `\t`, `\r`) lẫn Unicode full-width (`＝`, `＋`, `－`, `＠` — `E07`) theo ngữ cảnh (`P-NFR06` — **không làm biến dạng số âm hợp lệ** trong cột số học!), rồi đăng ký `Assets` + `Asset_Versions` tại `M23-F07` để phát qua **`Download Gateway SEC03`**.
  2. **Archiving / Purge Tôn trọng `active_legal_hold_ids[]` (`6.4`, `ADR-007`):** Dữ liệu cũ (như `Inbound_Events` / raw payload 30 ngày `GAP-M19-08`, `Activities`, `Audit_Logs`) được tách phân vùng theo thời gian sang tầng lưu trữ lạnh (`Cold_Archive_Partitions`). Worker `Purge` chỉ chạy trên miền đã có `M20.Retention_Policies = 'ACTIVE'` và **bắt buộc bỏ qua / cô lập mọi bản ghi hoặc phân vùng có `cardinality(active_legal_hold_ids) > 0`**.
  3. **Scrub Đồng bộ Khi Nhận `M20.SubjectErasureExecuted` (`erased_subject_refs[]`):** Khi nhận sự kiện xóa chủ thể từ `M20`, `M24-F08` & `M24-F06` đồng loạt scrub toàn bộ dữ liệu định danh khớp `erased_subject_refs[]` / `subject_hmac_sha256` nằm tại:
     - `Command_Palette_Index`
     - `Read_Model_Projections`
     - `Notification_Preferences_Digest` & `Internal_Notifications`
     - **`Cold_Archive_Partitions`** *(chuyển thành `REDACTED-SUBJECT-#...` hoặc tái đóng gói phân vùng lạnh loại bỏ PII nếu không vướng `active_legal_hold_ids`)*!
     Cơ chế đối soát lại sau Restore bảo đảm qua `M20.VerifyPostRestoreComplianceGate` (`ADR-007`).
- **Quy tắc Hành vi (Chuẩn EARS):**
  1. `[MASTER]` + `[PROPOSED]` **Precondition (`6.2 L3118`, `INV-24`, `CEO-U18`, `INT23`):** `M24-F08` chỉ được phép thực thi `Async_Export_Jobs` cho các `Export_Requests` đã được `M23-F07` duyệt (`APPROVED`), bắt buộc chạy `M14.EvaluateAccessDecision` & `CompileScopeFilter` chế độ `GUARDED_EXECUTION` với `expected_permission_version` (hủy ngay `409` nếu bị thu hồi), và chỉ trả tệp qua `M23.Assets` + `Download Gateway SEC03`.
  2. `[MASTER]` **Ubiquitous (`7.8 P-NFR06`, `6.2 L3118`):** Khi kết xuất tệp CSV/bảng tính, `M24-F08` phải thoát/trung hòa tiền tố công thức nguy hiểm cả ASCII (`=`, `+`, `-`, `@`, tab/control leading) lẫn Unicode full-width (`＝`, `＋`, `－`, `＠`) theo đúng ngữ cảnh mà không làm sai lệch số âm hợp lệ trong dữ liệu số học.
  3. `[MASTER]` + `[PROPOSED]` **Unwanted/Error (`6.4`, `ADR-007`, `CR-20261116-WAVE1-5-HARDENING` Nhánh #4):** Tiến trình Archiving và Purge của `M24-F08` bị cấm tuyệt đối xóa bất kỳ phân vùng hoặc bản ghi nào có `active_legal_hold_ids` khác rỗng hoặc thuộc miền `M20.Retention_Policies` chưa duyệt `ACTIVE`.
  4. `[MASTER]` + `[PROPOSED]` **Event-Driven (`6.3/6.4`, `M20.SubjectErasureExecuted`, `CR-20261116-WAVE1-5-HARDENING`):** Khi nhận `M20.SubjectErasureExecuted` (`erased_subject_refs[]`), `M24-F08` và `M24-F06` phải thực hiện scrub/ẩn danh sạch PII tương ứng trên `Command_Palette_Index`, `Read_Model_Projections`, `Notification_Preferences_Digest`, `Internal_Notifications` và `Cold_Archive_Partitions` (ngoại trừ phần đang giữ `active_legal_hold_ids`).
- **Xử lý Đồng thời, Idempotency & Side Effects:**
  - `Async_Export_Jobs` chạy ở `LANE_3` có `UNIQUE (tenant_id, workspace_id, export_request_id)`; phát `M24.AsyncExportJobCompleted` về `M23-F07` & `M24-F05`; ghi `Audit_Logs` (`M23-F06`).

---

## 4. Data/API

### 4.1. Sơ đồ ERD Logic Đã Tách Bảng Độc lập (`Unbundled Logical ERD — Rule 3 / GAP-04`, `ADR-004`)

```mermaid
erDiagram
    Command_Palette_Index }o--|| Permission_Cache_Versions : filters_via_m14_acl
    Split_View_Configs }o--|| Permission_Cache_Versions : checks_panel_acl
    Bulk_Command_Batches ||--o{ Bulk_Command_Items : tracks_per_item_cas
    Quick_Reply_Presets }o--o| Notification_Preferences_Digest : shares_workspace_scope
    Notification_Preferences_Digest ||--o{ Internal_Notifications : configures_digest_quiet_hours
    Queue_Lane_Configs ||--o{ Internal_Notifications : isolates_lane2_dispatch
    Queue_Lane_Configs ||--o{ Read_Model_Projections : isolates_projection_workers
    Queue_Lane_Configs ||--o{ Async_Export_Jobs : isolates_lane3_export
    Async_Export_Jobs }o--o| Cold_Archive_Partitions : exports_or_archives
    Read_Model_Projections }o--|| Permission_Cache_Versions : validates_interactive_read
```

---

### 4.2. Từ điển Bảng & Cột Logic (`Unbundled Table Dictionary — 1 Bảng = 1 Dòng`, `ADR-004`)

> **Quy ước Kế thừa 4 Biến thể Cột Chuẩn (`ADR-004`, Master `5.1 L2495–2506`, `CR-20261116-WAVE1-5-HARDENING` Nhánh #2):**
> - **`Nhóm A` (`Scoped Business Entity` — Đủ 12 cột chuẩn `5.1`):** `id uuid PK NN`, `tenant_id uuid NN`, `workspace_id uuid NN`, `branch_id uuid NULL`, `legal_entity_id uuid NULL`, `business_line_id uuid NULL`, `created_at timestamptz NN DEFAULT now()`, `updated_at timestamptz NN DEFAULT now()`, `created_by uuid NN`, `updated_by uuid NN`, `row_version bigint NN DEFAULT 1 CHECK (row_version > 0)`, `archived_at timestamptz NULL`, kèm `UNIQUE (tenant_id, workspace_id, id)` cho composite FK.
> - **`Nhóm B-Catalog` (`Tenant Catalog Entity` — `5.1 L2491`):** `id uuid PK NN`, `tenant_id uuid NN`, `workspace_id uuid NULL`, `branch_id uuid NULL`, `legal_entity_id uuid NULL`, `business_line_id uuid NULL`, `created_at`, `updated_at`, `created_by`, `updated_by`, `row_version`, `archived_at` + `UNIQUE (tenant_id, id)`.
> - **`Nhóm B-Gov` (`Tenant Governance-Sensitive Entity` — `5.1 L2491` + Tách Nhánh #2):** Cùng bộ 12 cột như `Nhóm B-Catalog` (`workspace_id uuid NULL`), nhưng `FORCE RLS` & `M14` giới hạn truy cập chặt theo `recipient_id` / `SRE` / `System Worker` / `Privacy Owner`.
> - **`Nhóm C` (`Append-Only Immutable Ledger / Event`):** Không áp dụng tại `M24` (toàn bộ audit bất biến của `M24` ghi sang `M23.Audit_Logs` `Nhóm C`).
> - **Đính chính tên bảng (`CR-20261116-WAVE1-5-HARDENING`):** Sử dụng tên chuẩn **`Internal_Notifications`** (`notification_id`, `recipient_id`, `lease_owner_id`, `lease_expires_at`, `dedup_key`, `status`), thay thế hoàn toàn tên ma `notification_intents`.

#### Danh mục 12 Bảng Độc lập của `M24` (`10` bảng cốt lõi + `2` bảng `F08`, `1 bảng = 1 dòng`)

| # | Tên bảng độc lập (`M24`) | Nguồn truy vết Master & Tag | Các cột chuyên biệt & Kiểu dữ liệu | Nhóm kế thừa, Ràng buộc & Quy tắc toàn vẹn (`Constraints & Indexes`) |
|---|---|---|---|---|
| 1 | `Command_Palette_Index` | `[MASTER]` `7.1 NFR09`, `7.4 L3298` + `[PROPOSED]` (`M24-F01`) | `entity_type varchar(40) NN` (`CONTACT \| LEAD \| DEAL \| JOURNEY \| AUDIENCE_SEGMENT \| REFERRAL \| REFERRAL_PAYOUT_BATCH \| REFERRAL_DISPUTE \| ADVOCATE_REVIEW_ATTESTATION \| AI_DRAFT \| QUOTE \| CONTRACT \| ORDER \| PAYMENT \| PAYMENT_OBLIGATION \| COMMISSION_PAYOUT_BATCH \| COMMISSION_DISPUTE \| STRATEGY_BRIEF \| IMC_PLAN \| CAMPAIGN \| LEARNING_ITEM \| BUDGET \| MEDIA_FUNDING_AUTHORIZATION \| KPI_DEFINITION \| REPORT_SNAPSHOT \| DATA_QUALITY_ISSUE \| TICKET \| MAJOR_INCIDENT \| FEEDBACK_ENTRY \| RECOVERY_CASE \| CAPA_ACTION \| TASK \| ACCOUNT \| CONVERSATION \| APPOINTMENT`), `entity_id uuid NN`, `title_normalized text NN`, `search_tokens_ascii text NN`, `subtitle_masked varchar(255) NULL`, `owner_id uuid NULL`, `visibility_scope varchar(20) NN DEFAULT 'WORKSPACE'`, `account_id uuid NULL`, `subject_hmac_sha256 char(64) NULL`, `active_legal_hold_ids uuid[] NN DEFAULT '{}'`, `source_event_version bigint NN` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, entity_type, entity_id)`. Hỗ trợ tìm tiếng Việt có/không dấu; luôn nối `M14.CompileScopeFilter` trước phân trang/count; scrub ngay khi nhận `M20.SubjectErasureExecuted` (`erased_subject_refs[]`). |
| 2 | `Split_View_Configs` | `[MASTER]` `3.3`, `3.10`, `3.14` + `[PROPOSED]` (`M24-F02`) | `user_id uuid NN`, `layout_code varchar(40) NN` (`INBOX_360 \| LEAD_DEAL_360 \| TASK_CONTEXT_360`), `left_pane_filters_json jsonb NN DEFAULT '{}'`, `right_pane_widgets_json jsonb NN DEFAULT '[]'`, `independent_panel_acl_enforced boolean NN DEFAULT true`, `is_default boolean NN DEFAULT false` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, user_id, layout_code)`. Bắt buộc kiểm quyền `M14` độc lập trên từng panel (`INV-02`). |
| 3 | `Bulk_Command_Batches` | `[MASTER]` `6.1/6.2`, `INV-09/25` + `[PROPOSED]` (`M24-F03`; `CR-20261205-WAVE5-CLOSING-ALIGNMENT`) | `actor_id uuid NN`, `domain_module varchar(16) NN` (`M02 \| M03 \| M04 \| M11 \| M12 \| M13 \| M16`), `command_type varchar(50) NN`, `expected_permission_version bigint NN`, `dry_run_summary_json jsonb NN`, `total_items int NN CHECK (total_items >= 0)`, `eligible_count int NN DEFAULT 0`, `blocked_count int NN DEFAULT 0`, `succeeded_count int NN DEFAULT 0`, `conflict_count int NN DEFAULT 0`, `status varchar(30) NN` (`DRY_RUN_READY \| COMMITTING \| COMPLETED \| PARTIAL_COMPLETED \| REJECTED_FORBIDDEN_DOMAIN \| FAILED`), `reason text NN`, `idempotency_key uuid NN` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, actor_id, idempotency_key)`. Cấm tuyệt đối dùng cho duyệt tài chính/hợp đồng/xóa PII, khóa cứng `M04` mở `MIGRATE_JOURNEY_VERSION` trên `JOURNEY_INSTANCE` (cấm cứng bulk `ACTIVATE_VERSION` lên `JOURNEY_VERSION` hoặc bypass suppression theo `Master L635, L637`), khóa cứng `M05` cấm toàn bộ bulk (`BLK-M05-05`), khóa cứng `M06` cấm toàn bộ bulk duyệt/áp dụng/gửi bản nháp AI (`BLK-M06-04`), khóa cứng `M18` cấm toàn bộ bulk trên `11/11` bảng KPI/Fact/Snapshot/Attribution/Export/DQ/Schedule (`BLK-M18-04`), & khóa cứng `M12` chỉ mở `ADD_TAG \| REMOVE_TAG` trên `FEEDBACK_ENTRY` (`INV-25`); kiểm `GUARDED_EXECUTION` với `M14` (`CEO-U18`). |
| 4 | `Bulk_Command_Items` | `[PROPOSED]` (`M24-F03`, `INV-09/25`) | `batch_id uuid FK NN`, `target_resource_type varchar(40) NN`, `target_resource_id uuid NN`, `expected_row_version bigint NN`, `item_status varchar(25) NN` (`PREVIEW_ELIGIBLE \| PREVIEW_BLOCKED \| SUCCEEDED \| CONFLICT_409 \| FORBIDDEN_403 \| FAILED`), `error_code varchar(60) NULL`, `processed_at timestamptz NULL` | **`Nhóm A` (`workspace_id NN`).** Composite FK `(tenant_id, workspace_id, batch_id)` $\rightarrow$ `Bulk_Command_Batches`. `UNIQUE (tenant_id, workspace_id, batch_id, target_resource_type, target_resource_id)`. Tách dòng khỏi `Bulk_Command_Batches` (`Rule 3 / GAP-04`). |
| 5 | `Quick_Reply_Presets` | `[MASTER]` `3.3`, `M03-F04` + `[PROPOSED]` (`M24-F04`) | `preset_code varchar(50) NN`, `title varchar(120) NN`, `shortcut_key varchar(30) NULL`, `channel_scope varchar(20) NN` (`ALL \| EMAIL \| SMS \| ZALO \| FACEBOOK \| TIKTOK \| TELEGRAM`), `shared_template_version_id uuid NULL` (ref `M23-F11`), `body_template text NN`, `variable_keys jsonb NN DEFAULT '[]'`, `owner_user_id uuid NULL`, `is_shared_workspace boolean NN DEFAULT true` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, preset_code)`. Chỉ chèn vào khung nháp, gửi vẫn qua `M20-F03` & `M19-F03`. |
| 6 | `Notification_Preferences_Digest` | `[MASTER]` `6.6`, `7.7` + `[PROPOSED]` (`M24-F05`) | `user_id uuid NN`, `channel_preferences_json jsonb NN` (`in_app`, `web_push`, `email_digest`), `digest_frequency varchar(20) NN DEFAULT 'HOURLY'` (`REALTIME \| HOURLY \| DAILY_SUMMARY`), `respect_m23_calendar_id uuid NULL`, `quiet_hours_override_allowed boolean NN DEFAULT false`, `subject_hmac_sha256 char(64) NULL` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, user_id)`. Scrub/vô hiệu khi nhận `M20.SubjectErasureExecuted` hoặc `M14.UserOffboardingLocked (OFFBOARD)`. |
| 7 | `Internal_Notifications` | `[MASTER]` `6.6`, `6.8`, `7.7`, `SL01-T05` + `[PROPOSED]` (`M24-F05`) | `id (notification_id) uuid PK NN`, `recipient_id uuid NN`, `source_module varchar(16) NN`, `source_event_id uuid NN`, `source_resource_type varchar(40) NN`, `source_resource_id uuid NN`, `priority_tier varchar(16) NN` (`URGENT \| ACTIONABLE \| DIGEST`), `title_redacted varchar(180) NN`, `deep_link_ref text NN`, `lease_owner_id varchar(80) NULL`, `lease_expires_at timestamptz NULL`, `dedup_key varchar(255) NN`, `status varchar(25) NN DEFAULT 'PENDING'` (`PENDING \| DEFERRED_QUIET_HOURS \| LEASED \| DISPATCHED \| READ \| BLOCKED_ACL \| EXPIRED_DR_SKIPPED \| FAILED`), `retry_count int NN DEFAULT 0`, `next_attempt_at timestamptz NN DEFAULT now()`, `expires_at timestamptz NN`, `read_at timestamptz NULL` | **`Nhóm B-Gov` (`workspace_id uuid NULL` — khớp `C24`, hỗ trợ cả thông báo cấp Workspace lẫn thông báo vận hành cấp Tenant).** Thay thế tên ma `notification_intents`. **`UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key)`** (`SL01-T05` chống trùng tuyệt đối kể cả khi `workspace_id IS NULL` & khi worker crash). `INDEX (status, next_attempt_at, lease_expires_at)`. RLS ép `recipient_id = current_principal_id` (hoặc `worker_runtime_role`). Trạng thái `BLOCKED_ACL` ánh xạ thống nhất với `BLOCKED_RECIPIENT_INACTIVE` ở `C24`. Ẩn tuyệt đối PII chat/lương (`6.6/6.8`); đánh dấu `EXPIRED_DR_SKIPPED` cho các bản ghi trước `T_restore` khi DR; recheck ACL `M14` khi click `deep_link_ref`. |
| 8 | `Permission_Cache_Versions` | `[PROPOSED]` (`ADR-003`, `ADR-010`, `INV-25`, `M24-F06`) | `principal_type varchar(30) NN` (`USER \| SERVICE_PRINCIPAL \| PORTAL_CLIENT`), `principal_id uuid NN`, `permission_version bigint NN`, `acl_epoch bigint NN DEFAULT 1`, `cache_status varchar(20) NN DEFAULT 'VALID'` (`VALID \| INVALIDATED`), `synced_at timestamptz NN` | **`Nhóm B-Gov` (`workspace_id NULL` vì cache định danh cấp Tenant).** `UNIQUE (tenant_id, principal_type, principal_id)`. Bản chiếu đọc `PG-First` (`ADR-010` Shared Buffers / in-process cache) từ `M14.Principal_Permission_Versions`: cập nhật đơn điệu chỉ giữ `MAX(permission_version)`; khi `INVALIDATED` / miss / adapter cache lỗi fallback Primary DB `M14`; xóa trắng 100% khi DR Restore. |
| 9 | `Read_Model_Projections` | `[MASTER]` `7.1 NFR01–02`, `INV-03/04` + `[PROPOSED]` (`M24-F06`) | `projection_name varchar(60) NN` (`CUSTOMER_360_TIMELINE \| INBOX_CONVERSATION_QUEUE \| LEAD_PIPELINE_BOARD \| DEAL_PIPELINE_BOARD \| TODAY_SALES_QUEUE \| TEAM_BOARD_COUNTS \| MY_WORK_SUMMARY \| LEAD_LIST_VIEW \| BI_KPI_WIDGET \| PORTFOLIO_LOAD \| M18_EXEC_KPI_CARDS \| M18_PNL_CONSOLIDATED_SUMMARY \| M18_DATA_QUALITY_COCKPIT`), `entity_type varchar(40) NN`, `entity_id uuid NN`, `source_event_version bigint NN`, `payload_json jsonb NN`, `subject_hmac_sha256 char(64) NULL`, `active_legal_hold_ids uuid[] NN DEFAULT '{}'`, `last_refreshed_at timestamptz NN` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, projection_name, entity_type, entity_id)`. Cập nhật đơn điệu `WHERE incoming_event_version > source_event_version`; cấm làm nguồn ghi (`INV-03`); scrub theo `M20.SubjectErasureExecuted` (`erased_subject_refs[]`). |
| 10 | `Queue_Lane_Configs` | `[MASTER]` `7.2`, `7.6`, `7.8` + `[PROPOSED]` (`ADR-005`, `GAP-18`, `M24-F07`) | `lane_code varchar(35) NN` (`LANE_1_REALTIME_CRITICAL \| LANE_2_STANDARD_INTERACTIVE \| LANE_3_HEAVY_BATCH_BACKFILL`), `worker_pool_id varchar(60) NN`, `max_concurrency int NN CHECK (max_concurrency > 0)`, `backpressure_lag_threshold_ms int NN CHECK (backpressure_lag_threshold_ms > 0)`, `circuit_breaker_state varchar(16) NN DEFAULT 'CLOSED'` (`CLOSED \| OPEN \| HALF_OPEN`), `rate_limit_per_min int NN CHECK (rate_limit_per_min > 0)`, `throttle_ratio numeric(4,2) NN DEFAULT 1.00`, `policy_version_id uuid NULL` | **`Nhóm B-Gov`.** `UNIQUE (tenant_id, lane_code)`. Cô lập 3 làn bảo vệ `LANE_1` (Webhook/Tiền) khỏi bão `LANE_3` (Backfill/Export/AI) theo `GAP-18`. |
| 11 | `Async_Export_Jobs` | `[MASTER]` `6.2 L3118`, `7.8 P-NFR06` + `[PROPOSED]` (`INV-24`, `M24-F08`) | `export_request_id uuid NN` (ref `M23.Export_Requests`), `actor_id uuid NN`, `expected_permission_version bigint NN`, `export_format varchar(20) NN` (`CSV \| XLSX \| JSON_PORTABILITY`), `row_count int NN DEFAULT 0`, `csv_formula_neutralized boolean NN DEFAULT true`, `asset_id uuid NULL`, `asset_version_id uuid NULL`, `status varchar(30) NN` (`QUEUED \| PROCESSING \| READY \| BLOCKED_STALE_PERMISSION \| FAILED`), `started_at timestamptz NULL`, `completed_at timestamptz NULL` | **`Nhóm A` (`workspace_id NN`).** `UNIQUE (tenant_id, workspace_id, export_request_id)`. Chạy trên `LANE_3` sau `M23-F07` duyệt 2 lớp; kiểm `GUARDED_EXECUTION` chống revoke ngầm (`CEO-U18`); phát kết quả qua `Download Gateway SEC03` (`INV-24`). |
| 12 | `Cold_Archive_Partitions` | `[MASTER]` `6.4`, `7.3` + `[PROPOSED]` (`ADR-007`, `M24-F08`) | `source_table varchar(60) NN`, `partition_key varchar(40) NN`, `partition_range_start timestamptz NN`, `partition_range_end timestamptz NN`, `retention_policy_id uuid NULL` (`M20.Retention_Policies ACTIVE`), `active_legal_hold_ids uuid[] NN DEFAULT '{}'`, `storage_object_key text NN`, `content_sha256 char(64) NN`, `record_count bigint NN CHECK (record_count >= 0)`, `erasure_scrubbed_at timestamptz NULL`, `status varchar(25) NN` (`ACTIVE_ARCHIVE \| HELD_LEGAL_LOCK \| SCRUBBED_REPACKED \| PURGED`) | **`Nhóm B-Gov` (`workspace_id NULL` cho phép partition cấp Tenant hoặc Workspace).** `UNIQUE (tenant_id, source_table, partition_key)`. `CHECK (partition_range_end > partition_range_start)`. Cấm `PURGED` khi `cardinality(active_legal_hold_ids) > 0`; tiêu thụ `M20.SubjectErasureExecuted` để scrub PII trong phân vùng lạnh. |

---

### 4.3. Bảng Tham số Cấu hình & Chính sách (`Policy/Config Parameters — Safe Default / Fail-Closed` theo `Rule 4` & `INV-14`)

| Mã tham số / GAP | Tên biến cấu hình trong `M23.Policy_Versions` / `Queue_Lane_Configs` | Kiểu dữ liệu | Giá trị Mặc định An toàn (`Safe Default / Fail-Closed`) khi chưa cấu hình `[PROPOSED]` | Vai trò Phê duyệt (`Active`) |
|---|---|---|---|---|
| `GAP-18` *(Đã đóng tại `ADR-010`)* / `M24-F07` | `queue_lane_isolation_and_backpressure_policy` | `jsonb` (`lane_concurrency`, `lane1_lag_threshold_ms`, `circuit_error_threshold`) | Đã khóa chuẩn tại `ADR-010` (`DEC-20261205-STEP20B1-GRILL-ME`): tách cứng `5` PG pools (`api_pool`, `worker_lane1/2/3_pool`, `privacy_erasure_pool`) + PG `SKIP LOCKED`; khi `lane1_oldest_pending_age > 500ms` tự động hạ `LANE_3` về `25%` hoặc `THROTTLED_DEFERRED`. | `Tech Lead` + `SRE Lead` |
| `GAP-18` *(Đã đóng tại `ADR-010`)* / `M24-F08` | `cold_archiving_partition_cycle_days` | `int` (Hot `24` tháng theo `ADR-010` cho `6` bảng `Nhóm C` lá; purge theo `M20.Retention_Policies`) | Không tự động purge phân vùng lạnh khi `M20.Retention_Policies` chưa `ACTIVE` (`[OPEN-GAP: GAP-M20-02]`) hoặc còn `active_legal_hold_ids` khác rỗng (`Fail-Closed`). | `Tech Lead` + `Privacy Owner` |
| `NFR02` / `M24-F02/06` | `nfr02_4g_benchmark_profile` | `jsonb` (`device_profile`, `rtt_ms`, `bandwidth_kbps`, `page_size`) | Hồ sơ kiểm tải đề xuất cho `NFR02`: thiết bị mid-tier mobile / desktop browser throttle `Fast 4G` (`RTT = 150ms`, `Downlink = 1.6–4 Mbps`, `Uplink = 750 Kbps`, `cursor_limit = 50`), mục tiêu `p95 <= 2000ms` (chưa đo thực tế). | `Tech Lead` + `QA Lead` |
| `M24-F03` / `INV-25` | `bulk_command_max_batch_size` & `chunk_size` | `int` (`max_items = 1000`, `chunk_size = 100`) | Chặn `COMMIT` nếu thiếu `DRY_RUN` hoặc chứa hành động tài chính/hợp đồng/xóa PII; chia chunk nhỏ để tránh lock DB kéo dài (`INV-06`). | `Tech Lead` + `Ops Lead` |
| `M24-F05` / `SL01-T05` | `notification_lease_ttl_seconds` & `digest_flush_cron` | `int` (`lease_ttl = 60s`, `hourly / daily`) | Áp dụng lease tối thiểu `60s` + `dedup_key`; hoãn thông báo ngoài `Quiet Hours` của `M23-F10` (trừ mức `URGENT` bảo mật/SLA S1). | `Product UX Lead` + `Ops Lead` |

---

### 4.4. Hợp đồng API Nội bộ & Liên Module (`Commands, Queries & Public Contracts`)

- **Public Cross-Module Contract:** [M24-PRODUCTIVITY-CACHE-QUEUE.md](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`C24` — `ExecuteDryRunAndCommitBulkCommand`, `EnqueueInternalNotificationDispatch`, `QueryOrInvalidatePermissionCache`, `EnqueueQueueLaneTask`, 3 Published Events & 131 Subscribed Event Streams).
- **Chuẩn Error Envelope Thống nhất:** `{ "code": "string", "message": "string", "field_errors": [{"field": "string", "reason": "string"}], "correlation_id": "uuid" }` (non-disclosure `404` khi ngoài scope `U17`).

| Command / Query Endpoint (`/productivity/v1`) | Actor được phép | Kiểm tra Tiền điều kiện, `CAS` & Guard | Kết quả Thành công & Mã lỗi chính |
|---|---|---|---|
| `GET /productivity/v1/command-search` (`M24-F01`) | Mọi User `ACTIVE` | `M14.CompileScopeFilter` (`INTERACTIVE_READ`) + `field_policy` (mask SĐT, ẩn count ngoài quyền), chuẩn hóa không dấu tiếng Việt | `200 OK` (tối đa `20` item/nhóm) |
| `GET/PUT /productivity/v1/split-view-configs` (`M24-F02`) | Mọi User `ACTIVE` | `M14` (`INTERACTIVE_READ`), `expected_version` khi lưu; dữ liệu từng panel gọi endpoint nguồn kiểm ACL độc lập | `200 OK`; `409 CONFLICT_VERSION` |
| `POST /productivity/v1/bulk-commands/dry-run` & `POST .../commit` (`M24-F03`) | `Manager`, `Team Lead`, `Ops Admin` | Chặn tài chính/hợp đồng/`M06` AI Draft/`M07` duyệt báo giá/`M18` KPI-BI/erasure (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`); `COMMIT` yêu cầu `dry_run_batch_id`, `GUARDED_EXECUTION`, `expected_row_version[]`, `Idempotency-Key` | `200/202` + `M24.BulkCommandBatchCompleted`; `422 DRY_RUN_REQUIRED`; `409 AUTH_PERMISSION_VERSION_STALE` |
| `GET/POST /productivity/v1/quick-replies` (`M24-F04`) | `Agent`, `Sales`, `Team Lead` | `M14` (`INTERACTIVE_READ` / `UPDATE`), `expected_version`; kiểm `field_policy` khi điền biến; không bỏ qua `M20-F03`/`M19-F03` khi gửi | `200/201`; `409 CONFLICT_VERSION` |
| `GET /productivity/v1/notifications`, `POST .../{id}/read`, `PUT /productivity/v1/notifications/preferences` (`M24-F05`) | Mọi User `ACTIVE` (chỉ bản thân) | `Internal_Notifications` chỉ trả `recipient_id == principal_id`; mở `deep_link_ref` ép recheck `M14.EvaluateAccessDecision` | `200 OK`; `403/404` khi mở deep-link đã bị thu hồi quyền |
| `GET /productivity/v1/projections/{name}`, `Internal: QueryOrInvalidatePermissionCache` (`M24-F06`) | All Modules / Internal Cache | `M14.CompileScopeFilter`; cập nhật cache `PG-First` (`ADR-010`) giữ `MAX(permission_version)` & fallback Primary DB `M14` khi cache `INVALIDATED`/không khả dụng; trả `last_refreshed_at` | `200 OK` (`REDIS_UNAVAILABLE_DB_FALLBACK` — mã tương thích `C24` khi fallback Primary DB) |
| `GET /productivity/v1/queue-lanes`, `Internal: EnqueueQueueLaneTask` (`M24-F07`) | `SRE/Ops`, Internal Services | Tách 3 làn `LANE_1..3` (gồm `AI_CALL_TRANSCRIBE \| AI_SUMMARY_OR_DRAFT \| AI_RAG_REINDEX \| AI_LEAD_SCORE_EVAL` của `M06`, `M04_SEGMENT_REFRESH \| M04_QUIET_HOURS_DISPATCH` của `M04`, và `M05_LOYALTY_EXPIRY_SWEEP` của `M05` tại `LANE_3`); tự động throttle `LANE_3` & phát `M24.QueueBackpressureStateChanged` sang `M04/M05/M06/M18` khi `LANE_1` trễ hoặc circuit breaker mở (`GAP-18`) | `200/202`; `429 QUEUE_LANE_BACKPRESSURE_THROTTLED` / `503 QUEUE_CIRCUIT_OPEN` |
| `GET /productivity/v1/async-jobs/{id}`, `Internal: RunAsyncExport / RunArchivePurge` (`M24-F08`) | Requester (`READ`), `M24` Worker (`LANE_3`) | Yêu cầu `M23.Export_Requests = APPROVED`; kiểm `GUARDED_EXECUTION` (`expected_permission_version`); thoát CSV `P-NFR06`; archival chặn khi `active_legal_hold_ids <> '{}'` | `200/202` + `M23.Assets` + `SEC03` Gateway ref; `409 AUTH_PERMISSION_VERSION_STALE` |

---

### 4.5. Ma trận Phân quyền Nghiệp vụ & Che Trường Nhạy cảm (`Role × Action × Scope × Field Masking` — `INV-02`, `INV-24`, `INV-25`)

| Vai trò Nghiệp vụ | Hành động / Command | Phạm vi Dữ liệu (Scope) | Trường Che (`Field Masking`) & Non-Disclosure | Điều kiện Duyệt kép / Ngoại lệ (`M23`) |
|---|---|---|---|---|
| **Nhân sự Tác nghiệp (`Sales / CSKH / Delivery` — `AGENCY`)** | `Command Palette` (`M24-F01`), `Split-View` (`M24-F02`), `Quick Replies` (`M24-F04`), xem/đọc `Internal_Notifications` (`M24-F05`) | Chỉ hồ sơ trong `workspace_id` được `M14.CompileScopeFilter` cấp quyền; `Internal_Notifications` khóa cứng `recipient_id == principal_id` | Che SĐT (`0909***123`) & ẩn `100%` task `PERSONAL` / bản ghi ngoài scope (kể cả `total_count`); từng panel `Split-View` che riêng khối Tài chính/Hợp đồng/Lương nếu thiếu grant; `Internal_Notifications` ẩn `100%` nội dung chat PII & lương `M22`; `Quick_Reply_Presets` không tự điền biến bị `M14 forbidden` | Không được gọi `Bulk Actions` trừ khi có quyền quản lý; bấm `deep_link_ref` luôn recheck `M14.EvaluateAccessDecision` (`403/404`) |
| **Manager / Team Lead (`AGENCY`)** | Toàn bộ quyền nhân sự + `ExecuteDryRunAndCommitBulkCommand` (`M24-F03`) + cấu hình `Quick_Reply_Presets` dùng chung | Chỉ đối tượng thuộc team/branch/workspace trong allowlist `M02/M03/M04/M11/M12/M13/M16` | Che `100%` task `PERSONAL` của cấp dưới (`W-T36`), ẩn giá vốn/lương `M22`, ẩn `cost/margin` & số TK ngân hàng trong `Read_Model_Projections` nếu thiếu `FINANCIAL_COST_READ` | Bắt buộc `DRY_RUN -> COMMIT` + `GUARDED_EXECUTION` (`409` nếu stale); **cấm cứng `403`** đối với `11` miền nhạy cảm (`M05/06/07/08/09/10/15/17/18/20/22`) và `DEAL` / `JOURNEY_VERSION` (`INV-25`) |
| **Ops Admin / SRE Lead (`/ops/*`)** | Quản trị `Queue_Lane_Configs` (`M24-F07`), giám sát lag `Read_Model_Projections` & `Cold_Archive_Partitions` (`M24-F08`) | Cấp Tenant (`Nhóm B-Gov`) cho cấu hình làn queue & phân vùng lưu trữ; **cấm** đọc nội dung kinh doanh/PII thô (`SEC06`) | Ẩn `payload_json` nghiệp vụ, ẩn nội dung `Internal_Notifications` của user khác, ẩn tệp `Async_Export_Jobs` chưa cấp quyền | Điều chỉnh `Cold_Archive_Partitions` purge đòi `M20.Retention_Policies = ACTIVE` và `cardinality(active_legal_hold_ids) = 0`; xem dữ liệu nghiệp vụ cần `Break-Glass` (`M23-F03`) |
| **Requester Export (`AGENCY`) & `M24` Worker (`SERVICE_PRINCIPAL`)** | Chạy nền `Async_Export_Jobs` (`LANE_3`), truy vấn `QueryOrInvalidatePermissionCache` (`M24-F06`), nhận `EnqueueInternalNotificationDispatch` (`M24-F05`) | Chỉ tập dữ liệu khớp `M23.Export_Requests = APPROVED` & `M14.CompileScopeFilter` của chính Requester | Tệp xuất chạy trung hòa CSV (`P-NFR06`) và chỉ trả qua `Download Gateway SEC03` (`Cache-Control: no-store` + Watermark); không bao giờ trả URL S3 thô | Bắt buộc `M23-F07` duyệt 2 lớp (`Maker != Checker` ở `TEAM`) trước khi xếp hàng `LANE_3`; hủy ngay `409 BLOCKED_STALE_PERMISSION` nếu quyền bị thu hồi giữa chừng (`CEO-U18`) |
| **Khách hàng (`PORTAL_CLIENT` — `/portal/* CLIENT`)** | Chỉ nhận thông báo cổng `CLIENT` hợp lệ (`DeliverablePublishedForReview`) & xem Read Model `CLIENT` tối giản | Cô lập tuyệt đối `client_workspace_id` + `M14.Contract_Workspace_Grants` đang hiệu lực | Chặn `100%` `Command_Palette_Index` nội bộ (`AI_DRAFT`, `KPI_DEFINITION`, `DATA_QUALITY_ISSUE`, P&L, `CAPA_ACTION`, `INTERNAL_NOTE`), chặn `100%` `Bulk Actions`, `Split-View` Agency & `/ops/*` (`403/404` Non-Disclosure) | Không có ngoại lệ nâng quyền; mọi tệp tải đi qua `Download Gateway SEC03` kiểm `grant_valid_until` & `CLEAN` |

---

## 5. UI/operations

### 5.1. Danh mục Màn hình, 4 Trạng thái Chuẩn, Accessibility & Metric Freshness

1. **`Command Palette (Ctrl+K)` & Phím tắt (`M24-F01`):**
   - **4 Trạng thái UI:** `Empty` (gợi ý các lệnh nhanh hay dùng theo vai trò khi chưa gõ); `Loading` (skeleton nhanh `< 150ms`); `Error` (thông báo fallback mở tìm kiếm danh sách chuẩn kèm `correlation_id`); `Permission Denied` (im lặng ẩn các kết quả ngoài quyền, không hiện số lượng bị ẩn `NFR07`).
2. **`Split-View Workspace` Đa khung (`M24-F02`):**
   - **4 Trạng thái UI:** `Empty` (*"Hàng đợi hiện trống"*); `Loading` (skeleton độc lập từng panel theo `NFR02`); `Error` (lỗi ở panel 360 không làm sập panel hội thoại giữa); `Permission Denied` (panel hợp đồng/công nợ/lương hiển thị *"Không có quyền xem khối này"* độc lập với hội thoại `INV-02`).
3. **Hộp thoại `Bulk Actions` (`M24-F03`) & Trình chọn `Quick Replies` (`M24-F04`):**
   - **4 Trạng thái UI:** Bắt buộc màn hình `Dry-Run Summary` hiển thị rõ `Sẵn sàng (X)` vs `Bị chặn (Y + lý do)`; `Loading` thanh tiến trình chunk theo `batch_id`; `Error` (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN` hoặc liệt kê các dòng `CONFLICT_409` để tải lại); `Permission Denied` (ẩn nút Bulk với vai trò không được phép).
4. **`Smart Notification Center` (`M24-F05`) & Theo dõi `Async Jobs` (`M24-F08`):**
   - **4 Trạng thái UI:** `Empty` (*"Không có thông báo mới"*); `Loading` (skeleton card thông báo/tiến trình export); `Error` (khi bấm deep-link bị thu hồi quyền hiển thị `403/404` an toàn, không lộ nội dung cũ); `Permission Denied` (chỉ người tạo `Export_Request` đã duyệt mới thấy nút tải qua `Download Gateway SEC03`).
- **Accessibility (`NFR10`):** `Ctrl+K` điều hướng hoàn toàn bằng phím mũi tên/`Enter`/`Escape` kèm `aria-activedescendant`; `Split-View` có skip-links chuyển vùng (`F6` / Landmark); badge trạng thái thông báo/export gắn đủ nhãn chữ + icon + `aria-live="polite"`, đạt WCAG `AA`.
- **Metric Freshness (`Độ tươi dữ liệu`):**
  - `Permission_Cache_Versions`: Đồng bộ `<= 1 giây` sau `M14.PermissionVersionBumped`; `0ms` stale tại `GUARDED_EXECUTION` hoặc khi cache không khả dụng fallback Primary DB `M14`.
  - `Read_Model_Projections`: Bắt buộc gắn timestamp `last_refreshed_at` và trạng thái độ trễ (`FRESH | LAG_SYNCING`), **không được dán nhãn `"Realtime"`** cho bảng chiếu bất đồng bộ (`Master 8.1`).

---

### 5.2. Vận hành, Giám sát, Hồ sơ Benchmark `NFR02`, Lưu trữ & DR Reset

- **Metrics & Cảnh báo Vận hành (`Alerts` — `NFR11`):**
  - `m24_api_latency_ms` (`p95 <= 800ms` mục tiêu `NFR01`) & `m24_4g_list_open_latency_ms` (`p95 <= 2000ms` mục tiêu `NFR02`).
  - `m24_queue_oldest_pending_age_ms` (tách `LANE_1`, `LANE_2`, `LANE_3`) & `m24_lane3_backpressure_activations_total` (`ADR-010`, đóng `GAP-18`).
  - `m24_permission_cache_miss_or_redis_fallback_total` & `m24_permission_cache_out_of_order_ignored_total`: Giám sát tần suất fallback Primary DB `M14` khi lớp đệm `PG-First` (`Permission_Cache_Versions` / in-process cache hoặc adapter ngoài tùy chọn theo `ADR-010#L185`) bị `INVALIDATED`/miss và số lần chặn out-of-order.
  - `m24_internal_notification_dispatch_lag_ms` (`p95 <= 60s` `7.7 L3328`) & `m24_internal_notification_dedup_hits_total`.
  - `m24_async_export_stale_permission_aborted_total` (`CEO-U18`).
- **Hồ sơ Benchmark `NFR01 / NFR02 / NFR03 / 7.7` (Kế hoạch — Chưa đo do `Documentation-Only`):**
  - **`NFR01`:** `100.000 contacts`, `1.000.000 activities`, API đọc/ghi nội bộ `p95 <= 800ms`.
  - **`NFR02`:** Danh sách Lead trên mạng `4G` mô phỏng (`RTT = 150ms`, `Bandwidth Down 1.6–4 Mbps / Up 750 Kbps`, thiết bị mobile/desktop mid-tier), `p95 <= 2 giây`.
  - **`NFR03` / `7.7`:** `50` phiên đồng thời, `10 req/s` (`30p`), burst `50 req/s` (`5p`), `100.000` tasks, `1.000.000` task events, lỗi nội bộ `< 1%`.
- **DR Reset & Lưu trữ (`ADR-007`, `ADR-010`, `CR-20261116-WAVE1-5-HARDENING`):**
  - Trong **Bước 2 `DR Startup Fence` (`M23-F12` + `M14`)**: xóa trắng **100% `Permission_Cache_Versions` + in-process cache** *(cùng adapter cache ngoài tùy chọn nếu bật tại `ADR-010#L185`)*, thực thi `time-only expiry` (`EXPIRED_DR_SKIPPED`) các `Internal_Notifications` quá hạn thời gian; tiếp đó tại **Bước 3 (`M20.VerifyPostRestoreComplianceGate` TRƯỚC khi replay `M23-F12`)**: hủy mọi `Internal_Notifications` còn lại vi phạm erasure/suppression/consent/hold (`EXPIRED_DR_SKIPPED`).
  - Mọi phân vùng lạnh `Cold_Archive_Partitions` kiểm cứng `active_legal_hold_ids` và qua cổng `M20.VerifyPostRestoreComplianceGate`.
- **Phân định Trách nhiệm khi Tích hợp Lỗi (`Integration Failure Ownership`):**
  - **Lớp đệm `M24-F06` bị `INVALIDATED` / miss / lỗi đồng bộ (`PG-First` `ADR-010`):** `M24-F06` tự động fallback sang Primary DB `M14` (`INV-25`, bảo toàn an ninh 100%, chỉ tăng tải đọc DB tạm thời); SRE Lead kiểm tra `M23-F12` outbox lag và làm ấm lại `Permission_Cache_Versions` *(hoặc khôi phục adapter Redis tùy chọn nếu hệ thống đã kích hoạt ngưỡng `> 3x` theo `ADR-010#L185`)*.
  - **Projection `Read_Model_Projections` trễ hoặc lỗi deserialization sự kiện `M16`:** Đẩy vào `M23-F12.Internal_Dead_Letter_Queue`, hiển thị `last_refreshed_at` cũ trên UI (không giả dữ liệu xanh); đội `M24` + `M16` sửa upcaster và replay từ DLQ.
  - **Nghẽn `LANE_3` (`M19` Backfill / `M24-F08` Export / `M18` BI):** `M24-F07` tự bóp tải `LANE_3` để bảo vệ `LANE_1` (`M19-F04` / `M09`); Owner của job nặng điều chỉnh cửa sổ chạy thấp điểm.

---

### 5.3. Kiểm toán Ma sát Nhập liệu & Chống quay về Excel (`Progressive Disclosure` — `UX-IA-DESIGN-SYSTEM.md`)

- **Thao tác `<= 3` bước (`NFR09`, `U24`):** `Ctrl+K` / `Cmd+K` (`M24-F01`) và phím tắt an toàn bộ gõ `Telex/VNI` (`F6` chuyển panel `Split-View`, `Alt+C` ghi cuộc gọi, `Alt+N` tạo ghi chú, `/macro` chèn `Quick_Reply_Presets` — cấm phím đơn toàn cục) cho phép hoàn tất tác vụ lặp hằng ngày mà không nhảy qua nhiều trang.
- **Bảo toàn ngữ cảnh & chống sốc lô hàng loạt (`M24-F03`):** Hộp thoại `Bulk Actions` ẩn cấu hình nâng cao sau bước chọn lệnh, hiển thị bảng `Dry-Run Summary` rõ `Eligible` vs `Blocked`, và khi gặp `409` / `PARTIAL_COMPLETED` giữ nguyên bộ lọc + lý do đã nhập để Manager chỉ tải lại các dòng xung đột thay vì tải Excel sửa thủ công.
- **Cô lập lỗi trên `Split-View` (`M24-F02`):** Tải lazy từng panel theo `NFR02 (4G <= 2s)`; lỗi hoặc `Permission Denied` ở 1 panel không xóa nháp đang gõ ở panel trung tâm.

---

### 5.4. Danh mục Biểu mẫu, Chứng từ & Mẫu Tin nhắn Xuất bản (`Templates & Merge Variables`)

- **`Quick_Reply_Presets` (`M24-F04` — kế thừa `M23-F11.Shared_Templates`):** Hỗ trợ các biến ngữ cảnh được kiểm lọc qua `M14 field_policy` (`{{contact_name}}`, `{{ticket_code}}`, `{{appointment_time}}`, `{{owner_name}}`, `{{portal_review_link}}`); **cấm** tự điền biến rỗng/tạm (`422 TEMPLATE_VARIABLE_PROVISIONAL_BLOCKED`) hoặc trường `forbidden/masked` và chỉ chèn vào khung nháp.
- **Mẫu Thông báo Nội bộ & Digest (`M24-F05` — `Internal_Notifications`):** Mẫu tiêu đề trung tính `title_redacted` (`{{event_label}}`, `{{resource_code}}`, `{{actor_display_name}}`, `{{due_relative_label}}`) + `deep_link_ref`; **cấm tuyệt đối** biến chứa nội dung chat PII, SĐT/CCCD, tiêu đề task `PERSONAL` hay số tiền lương `M22`.
- **Gói Kết xuất Dữ liệu (`M24-F08` — `Async_Export_Jobs`):** Xuất `CSV / XLSX / JSON_PORTABILITY` gắn metadata (`exported_by`, `exported_at_utc`, `filter_summary`, `watermark_hash`), tự động thoát công thức CSV (`P-NFR06` ASCII + full-width, giữ số âm hợp lệ) và phân phối duy nhất qua `Download Gateway SEC03`.

---

## 6. Migration và gate

### 6.1. Chiến lược Migration (`SL00 -> SL07`), PG Roles, Constraint Debt & Feature Flag Closure

1. **Tách Bạch PostgreSQL Roles & `FORCE ROW LEVEL SECURITY` (`INV-13`, `ADR-002/004/005`):**
   - Toàn bộ 12 bảng của `M24` cài đặt `ENABLE/FORCE ROW LEVEL SECURITY` dùng **`6` GUC `SET LOCAL`** (bổ sung `app.current_workspace_type` theo `C14` & `ADR-002`) qua `M14.BindDbTransactionContext` dưới `app_runtime_role` và `worker_runtime_role` (không `BYPASSRLS`).
   - Dữ liệu `Command_Palette_Index`, `Read_Model_Projections`, và mọi khóa đệm in-process / cache key *(gồm adapter cache ngoài tùy chọn tại `ADR-010#L185`)* luôn gắn tiền tố `(tenant_id, workspace_id)` để bảo đảm `NFR07` (`5.14 L2796`: RLS SQL không tự bảo vệ kho search/cache).
2. **Lộ trình Triển khai theo Slice (`SL00 -> SL07`):**
   - **`SL00–SL02` (Lõi Scale & Cache):** `Permission_Cache_Versions`, `Queue_Lane_Configs` (`LANE_1..3`), `Read_Model_Projections` cơ bản (`Lead`, `Inbox`, `My Work`), `Internal_Notifications` (`M24-F05`), `Quick_Reply_Presets` (`M24-F04`).
   - **`SL01–SL04`:** `Command_Palette_Index` (`M24-F01`), `Split_View_Configs` (`M24-F02`), bổ sung đầy đủ projection cho `10` sự kiện `M16` (`TaskCreated`..`ClientWaitIntervalRecorded`).
   - **`SL03–SL07`:** `Bulk_Command_Batches` & `Bulk_Command_Items` (`M24-F03`), `Async_Export_Jobs` & `Cold_Archive_Partitions` (`M24-F08`).
3. **Upgrade Path (`Expand -> Migrate -> Contract` — `INV-15`):**
   - Nếu tồn tại schema nháp cũ dùng tên `notification_intents`, `Bulk_Job_Batches`, `Quick_Reply_Templates`, hoặc `Priority_Queue_Pools`, bước *Expand* tạo 12 bảng chuẩn mới (bao gồm `Internal_Notifications` & tách `Bulk_Command_Batches`/`Bulk_Command_Items`), *Migrate* đối soát chuyển dữ liệu chưa hết hạn (giữ nguyên `dedup_key`), sau đó *Contract* gỡ bảng tạm cũ.
4. **Constraint Debt & Feature Flag Closure (`GAP-02` & `GAP-18` Đã đóng tại `ADR-010`, `RV20`):**
   - Công nghệ vận hành đã được khóa cứng tại [ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) (`DEC-20261205-STEP20B1-GRILL-ME` — đóng `GAP-02` & `GAP-18`): `Single-Cluster PostgreSQL 16` (`pg_trgm + unaccent` cho `Command_Palette_Index`, PG Shared Buffers cho `Permission_Cache_Versions`, `Shared-Kernel PG Queue Engine` `SKIP LOCKED + LISTEN/NOTIFY` cho `3` làn + `5` connection pools tách rời, và Declarative Monthly `RANGE` Partitioning Hot `24` tháng cho `6` bảng `Nhóm C` lá). Tắt cờ tại `M23-F09` đóng đồng bộ cả giao diện lẫn API/Worker tương ứng (`RV20`).
- **Quy tắc Chuyển đổi Dữ liệu Đang Chạy Sống (`In-flight Business Cutover & Legacy Cleansing`):**
  - **Khởi tạo Read Model & Index (`CUTOVER_INFLIGHT`):** Khi nạp dữ liệu đang chạy sống từ Excel/CRM cũ ở từng lát cắt (`SL01 -> SL07`), toàn bộ quá trình dựng ban đầu `Command_Palette_Index` và `Read_Model_Projections` bắt buộc chạy trên **`LANE_3_HEAVY_BATCH_BACKFILL`** sau khi bảng nguồn đã commit, gắn cờ `cutover_origin_mode = 'CUTOVER_INFLIGHT'` để **tắt `100%` việc sinh `Internal_Notifications` lịch sử (`EXPIRED_DR_SKIPPED`)**, tránh xả bão thông báo giả cho nhân sự ngày Go-Live.
  - **Khóa Thứ tự Kích hoạt An toàn:** Chỉ mở `Bulk Actions` (`M24-F03`) và `Async_Export_Jobs` (`M24-F08`) **sau khi** `M14.Principal_Permission_Versions` đã seed đồng bộ sang `Permission_Cache_Versions`, `M20.Endpoint_Suppressions` & `Legal_Holds` đã nạp xong, và `M23.System_Calendars` đã kích hoạt `ACTIVE`; cấm chạy Bulk Clean-up dữ liệu cũ trên các miền nhạy cảm (`INV-25`) hoặc bỏ qua `DRY_RUN`.
  - **Quay lui Không Mất Dữ liệu Nguồn:** Vì `M24` chỉ giữ projection/cache/queue phụ trợ (`INV-03`, `INV-25`), khi xảy ra sự cố cutover có thể tái tạo toàn bộ `Read_Model_Projections` và `Command_Palette_Index` từ SSoT nguồn và xóa sạch `Permission_Cache_Versions` mà tuyệt đối không `DROP` dữ liệu nghiệp vụ gốc hay nhật ký `Bulk_Command_Batches` đã commit.

---

### 6.2. Ma trận Kiểm thử & Cổng Nghiệm thu (`10-Column Test Applicability Matrix`)

> **Tuyên bố Trạng thái Trung thực (`INV-16`, `AGENTS.md`):** Tài liệu đang ở giai đoạn `Documentation-Only`, chưa có mã nguồn ứng dụng, chưa triển khai stack thật hay chạy benchmark. Mọi hàng dưới đây có `Build = N/A (Docs-Only)`, `Actual = Not Run / No Repo` và `Status / Evidence = Not Run`.

| Mã Test | Severity | Yêu cầu / Chức năng | Kịch bản kiểm thử & Tiêu chí Đậu (`Expected Outcome`) | Fixture | Cấp độ / Slice kích hoạt | Applicability | Build | Actual | Status / Evidence |
|---|---|---|---|---|---|---|---|---|---|
| `PF-T01` / `NFR09` / `U24` / `U17` | Critical | `M24-F01`, `NFR07`, `NFR09`, `U24` | User gõ `Ctrl+K` tìm tiếng Việt có/không dấu qua `Command_Palette_Index` $\rightarrow$ Ẩn 100% task `PERSONAL`/hồ sơ khác workspace (kể cả count), che SĐT theo `M14`; hoàn tất `Next Action` / `Call Result` trong `<= 3` thao tác (`>= 90%` pilot đạt) | `Fixture-M24-CMD-01` | API + UI + A11y (`SL01–03+`) | Áp dụng từ `SL01` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T02` / `NFR02` | Blocker | `M24-F02`, **`NFR02`**, `INV-02` | Mở danh sách Lead & `Split-View` trên mạng `4G` mô phỏng (`RTT 150ms`, `Downlink 1.6 Mbps`, `device profile` ghi rõ) $\rightarrow$ **`p95 <= 2 giây`**; panel Hợp đồng/Lương kiểm ACL độc lập trả `Permission Denied` khi thiếu grant | `Fixture-M24-4G-02` | Load + Security UI (`SL02–04+`) | Áp dụng từ `SL02` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T03` / `INT23` / `CEO-U18` | Blocker | `M24-F03`, `INV-09`, `INV-25`, `CEO-U18` | Chạy Bulk `COMMIT` chưa có `DRY_RUN` (`422`), Bulk duyệt tài chính/ký hợp đồng/xóa PII (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`), hoặc quyền bị thu hồi trước commit (`409`); dòng conflict version giữ nguyên `CONFLICT_409` không ghi đè | `Fixture-M24-BULK-03` | API + Concurrency (`SL03–06+`) | Áp dụng khi bật Bulk | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T04` | High | `M24-F04`, `M20-F03`, `M19-F03` | Chèn `Quick_Reply_Presets` (tham chiếu `M23-F11.Shared_Templates`) tới khách đang nằm trong `M20.Endpoint_Suppressions` hoặc trường bị `M14 forbidden` $\rightarrow$ Không điền trường cấm và vẫn bị `M20-F03` chặn lúc gửi | `Fixture-M24-QR-04` | Integration (`SL02–04+`) | Áp dụng từ `SL02` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T05` / `SL01-T05` | Blocker | `M24-F05`, `SL01-T05`, `6.6`, `6.8`, `7.7` | Worker `Internal_Notifications` crash sau dispatch trước DB commit $\rightarrow$ Hết lease worker khác nhận lại không gửi trùng (`dedup_key`); payload ẩn PII chat/lương; tôn trọng `Quiet Hours`; user bị revoke click deep-link bị chặn `403/404` | `Fixture-M24-NTF-05` | Fault Injection + Security (`SL01+`) | Áp dụng mọi bản từ `SL01` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T06` / `NFR01` / `NFR02` | Blocker | `M24-F06`, `ADR-003`, `ADR-010`, `INV-25`, `NFR01` | Nhận `M14.PermissionVersionBumped` lệch thứ tự (`v12` rồi `v10`) $\rightarrow$ `Permission_Cache_Versions` giữ `MAX = 12`; kiểm rollback `client_permission_version > authoritative_db_version` đọc từ Primary DB `M14.Principal_Permission_Versions` (kể cả sau DR wipe/cache miss) trả `401 BLOCK_DR_ROLLBACK_401`; khi `Permission_Cache_Versions` / in-process cache bị `INVALIDATED` hoặc DR wipe (hoặc adapter Redis hậu kỳ theo `ADR-010#L185` mất kết nối) $\rightarrow$ `INTERACTIVE_READ` fallback thẳng Primary DB `M14` (`REDIS_UNAVAILABLE_DB_FALLBACK`), `GUARDED_EXECUTION` vẫn fail-closed; `NFR01 p95 <= 800ms` (`100k contacts / 1M activities`) | `Fixture-M24-CACHE-06` | Fault Injection + Load (`SL00+`) | Áp dụng mọi bản | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T07` / `NFR03` / `ONFR01..04` | Blocker | `M24-F07`, `NFR03`, `ONFR02`, `ADR-005`, `GAP-18` | Xả tải bão `LANE_3` (`M19` Backfill + `M24-F08` Export + `M18` BI) đồng thời với burst `50 req/s` (`NFR03`) $\rightarrow$ Backpressure/Circuit Breaker bóp `LANE_3`, bảo đảm `LANE_1` Webhook Live giữ `ACK p95 <= 1s` (`ONFR02`) và lỗi nội bộ `< 1%` | `Fixture-M24-LANE-07` | Chaos + Load (`SL00–07`) | Áp dụng mọi bản | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T08` / `P-NFR06` / `U21` / `CEO-U18` | Blocker | `M24-F08`, `INV-24`, `P-NFR06`, `CEO-U18`, `INT23` | `Async_Export_Jobs` kiểm `GUARDED_EXECUTION` bị `409` khi user vừa bị revoke; CSV chứa `=CMD(...)` được escape nhưng số âm `-1500.00` giữ nguyên; tệp chỉ tải qua `Download Gateway SEC03` sau duyệt `M23-F07` | `Fixture-M24-EXP-08` | Security + Integration (`SL04–07`) | Áp dụng khi bật Export | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T09` | Blocker | `M24-F05/06`, `M16` Events, `INV-05` | Phát đủ **`10` sự kiện `M16`** (`TaskCreated`, `TaskDeadlineOrAssignmentChanged`, `TaskLifecycleOrStageChanged` [gồm `REOPEN`/`TaskReopened`], `TaskCompleted`, `ProjectInitialized`, `DeliverablePublishedForReview`, `DeliverableReworkRequested`, `DeliverableRevisionBatchOpened`, `DeliverableAccepted`, `ClientWaitIntervalRecorded`) kể cả lệch thứ tự $\rightarrow$ `Read_Model_Projections` giữ `source_event_version` cao nhất và `TaskCompleted` không đổi trạng thái `Deliverable/Ticket/Paid` | `Fixture-M24-M16-09` | Cross-Module (`SL01/SL04+`) | Áp dụng từ `SL01` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T10` | Blocker | `M24-F06/08`, `U21`, `INT26`, `ADR-007` | Sau DR Restore snapshot cũ: kiểm chứng `Permission_Cache_Versions` bị xóa trắng `100%` và toàn bộ `Internal_Notifications` trước `T_restore` chuyển `EXPIRED_DR_SKIPPED` (0 bão thông báo quá khứ) | `Fixture-M24-DR-10` | DR Drill Integration (`SL00+`) | Áp dụng mọi bản | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
| `PF-T11` | Critical | `M24-F08`, `M20.SubjectErasureExecuted`, Multi-`Legal_Hold` | Job `Cold_Archive_Partitions` purge gặp bản ghi có `active_legal_hold_ids <> '{}'` $\rightarrow$ Giữ nguyên, cấm xóa; nhận `M20.SubjectErasureExecuted` (`erased_subject_refs[]`) $\rightarrow$ Scrub sạch PII ở `Command_Palette_Index`, `Read_Model_Projections`, `Notification_Preferences_Digest`, `Internal_Notifications` và phân vùng lạnh không vướng hold | `Fixture-M24-ERS-11` | Cross-Module Privacy (`SL04–07`) | Áp dụng từ `SL04` | `N/A (Docs-Only)` | `Not Run / No Repo` | `Not Run` |
