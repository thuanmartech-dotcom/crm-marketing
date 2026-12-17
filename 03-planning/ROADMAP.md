# Lộ trình theo lát cắt và exit gate

Đề xuất, chưa là ngân sách/lịch được duyệt. Master v2.0 (hợp nhất `MDQ-01..24` tại Phụ lục J) vẫn giữ scope P0 toàn CRM; SL01 chỉ là bước triển khai kiểm chứng. Không dùng các mã S01 trong nguồn làm slice ID.

## Cập nhật ưu tiên18/10/2026 — M21

Lead B2C công ty chưa chuyển đổi vẫn ưu tiên intake/routing/follow-up. Đơn đối tác không đưa vào phễu công ty. Sau foundation, SL08 NONE/SUMMARY/FILE có thể làm sớm cùng kế hoạch nghiệp vụ; API_READ chỉ sau quyền/PoC. Số SL08 là ID ổn định, không là cam kết thứ tự. SL01 là nền task/review và exception, không cần hoàn tất toàn bộ Work trước báo cáo đối tác; không hoãn Work P0 rồi tuyên bố hoàn tất scope. Retail OMS/inventory không chuyển thành P0 chỉ vì đối tác có nhiều đơn.

## So sánh hai pilot

| Tiêu chí | Giao việc nội bộ → review → Done | Intake/inbox → assigned task |
|---|---|---|
| Giá trị | Kiểm trách nhiệm, quyền và chất lượng đầu ra | Kiểm chống bỏ sót yêu cầu khách |
| Phụ thuộc | M14/M16/M20 + outbox tối thiểu | Thêm M01/M03/M19, source mapping và tài khoản kênh |
| Khả năng chạy ban đầu | Fixture nội bộ, không provider | Mock chạy được; live cần capability/account verified |
| Rủi ro phát hiện | Double claim, stale review, private leak, retry notification | Identity sai, ACK mất dữ liệu, event replay, gửi trùng |
| Giới hạn | Chưa chứng minh CRM từ lead đến cash | Nhiều quyết định provider và send policy hơn |
| Đề nghị | SL01 trước vì Task Core vừa hợp nhất và thiếu account live | SL02 ngay sau nền; không đợi finance hoàn chỉnh |

Chọn SL01 là quyết định thiết kế đề xuất dựa trên dữ kiện còn thiếu, không khẳng định người dùng ưu tiên nội bộ hơn bán hàng. Nếu chủ dự án cung cấp kênh và ưu tiên inbox, đảo SL01/SL02 sau khi giữ foundation và controls; không phải thiết kế lại các module.

## Các mốc

| Slice | Kết quả sử dụng | Dữ liệu/migration chính cần thiết kế | Mock/flag | Gate |
|---|---|---|---|---|
| SL00 | Login/scope/grants/audit; repo chạy và kiểm được (**`SL00 Core Kernel`** tách khỏi pha **`Hardening`** theo `ADR-010`) | Tenants/Workspaces/principal/membership/grants/audit/outbox + `6-GUC FORCE RLS` + `3` pool `SKIP LOCKED` + `hmac_key_version='v1'` | Dữ liệu giả 2 tenant, 2 workspace; tách xoay khóa HMAC đa phiên bản / 6-WAL tự động / Cold Archive sang `Hardening` | Runtime roles, fail-closed, CI, clean install/upgrade |
| SL01 | Giao/nhận việc (`Simple Mode / Quick Task`), My Work, nộp, `WithdrawSubmission`, `REASSIGN_REVIEWER` và duyệt | Đúng `8` bảng `M16` (`Task_Comments` text-only; hoãn `Task_Board_Stages` sang `SL06`) + `M23-F12` + `M24-F05` | Notification sink; live external off | CAS/idempotency/revoke/private/review (`W-T01..40` + `SL01-T01..13`) và UAT flow |
| SL02 | Một nguồn tạo request/task, một kênh nhận/trả lời được phép (đúng `5` kênh gốc `Master 2.7`) | Connection/events/identity/thread/message/source links/intent/attempt (`M01: 9`, `M03: 11` bảng active) | Mock đầy đủ trước; real adapter enable riêng sau PoC `GAP-M19-03/04` | Durable ACK, source dedup, unknown outcome, account proof |
| SL03 | Lead/deal, follow-up, lịch đơn giản & nền BI cốt lõi (`M18 F01–04, F11`) | Lead/deal/stage/activities (`M02: 11`), booking (`M13: 7`), `M18 (+6)` — lũy kế `~71` bảng active `PG-First` | Không Calendar Sync `P1`/GPS `P2`; `CUTOVER_INFLIGHT` & `FAST_TRACK_APPROVED` | UC01–03, scope, handoff, next action |
| SL04 | Quote/SOW (`Fast-Path 0%`)→contract→delivery→campaign (`Fast-Path Aspect`)→ticket/VoC | `M07 (7–8)`, `M08 (10)`, `M15 (8)`, `M11 (8)`, `M12 (5)`, `M16`, `M23-F04/07` | Policy thiếu giữ pending `Fail-Closed`; `O08b` `is_24x7_authorized = false`; `1-tap WallClock S3`; không fake paid | UC05/06/08/09; client authority/version, recovery |
| SL05 | Receipt thủ công (`<= 200k` phí NH)→allocation→reconcile; hoa hồng, ngân sách Media 5-tuple & Snapshot BI | `M09 (11)` (`4` sổ kỳ `FOR KEY SHARE`), `M10 (9)`, `M17 (7)`, `M18 (+1 Report_Snapshots)` — lũy kế `~136–137` bảng active | Bank/ERP fake fixtures, live off; `Optimization_Envelope = 0% Fail-Closed` | Replay tiền, rounding, period close, refund concurrency |
| SL06 | Hoàn thiện Work P0 (`W-F01–09`, `Task_Board_Stages`) và automation cơ bản (`M04 Fast-Path` Task-only `C16`), cùng `SL06+ Hardening` (`Cold_Archive_Partitions`) & tùy chọn `SL05b` | `M04 (+6` bảng active, cắt route `C03-P03`), `M16 (+8 -> 28/32)`, `M14.Capacity_Cost_Snapshots (+1)`, `M08 (+4)`, `M17 (+3)`, `M24.Cold_Archive_Partitions (+1)` & `M09+3/M10+1` (`SL05b`) — [SL06](../02-specs/slices/SL06-WORK-EXTENSION-AUTOMATION-CORE.md) (`~142–143` bảng active `RAID`) | `M05 = 0`, `M06 = 0`; timer gửi ngoài chỉ Active khi lịch/cap/policy đủ; `SL05b` giữ cờ riêng | W-F01–09 đủ phạm vi, graph race, restart scheduler |
| SL07A | Mở rộng Pilot Mỏng (`+19` bảng Wave 5 `GM5-08` + `15` bảng Deferred W1–4 + `3 M03` gated PoC + mở runtime `M20.Placeholder_Vault`): `M04 Segments`, `M05 Referral AGENCY-Only`, `M06 Rule Scoring PG + STT/Draft`, `M18 Attribution & Schedules`, `M12` Survey, `M11` Major Incidents & `M15` Learning Library | `M04 (+2)`, `M05 (+7 AGENCY-Only)`, `M06 (+8)`, `M18 (+2)`, `M11 (+1)`, `M12 (+3)`, `M15 (+4)`, `M16 (+3 P1)`, `M01/02/09 (+4)`, `M03 (+3` gated PoC`)` trên `1` cụm PostgreSQL (`ADR-010`) — [SL07A](../02-specs/slices/SL07A-GROWTH-AI-PILOT.md) | Per-capability flags; `ENABLE_M06_RULE_SCORING_P1` tách khỏi LLM/TIA; `P2 OFF` (`9` bảng Wave 1–5 = `5` Wave 5 + `4` Wave 1–4) | Dependency closure + owner + budget + `Luồng C v5` + tests áp dụng |
| SL07B | Mở rộng Nâng cao (`+3` bảng Wave 5 — `GM5-08`): `M06 Hybrid RAG pgvector HNSW`, `M18 Closed-Loop Ads (CAPI/Google Ads)` & `Ad-hoc AST Builder` | `M06 (+1 AI_Knowledge_Chunks)`, `M18 (+2 Platform_Export_Intents & Adhoc_Report_Queries)` + nối `Cold_Archive_Partitions` — [SL07B](../02-specs/slices/SL07B-RAG-ADS-EXPORT-ADHOC.md) | Khóa `OFF` ở `SL07A`; đòi `M15.Learning_Items` sạch, PoC `GAP-M18-03` & `TIA 60 ngày` `GAP-M20-07` | PoC Ads/TIA đạt chuẩn + `pgvector HNSW` `ADR-010` + tests áp dụng |
| SL08 | Đối tác `MVP Thin-Slice P0` (`NONE/SUMMARY/FILE CSV`) vẫn quản dịch vụ và báo cáo đúng giới hạn (`M21`); gom `M05 PORTAL_CLIENT` & `M15 PORTAL_CLIENT_DIRECT` | `12` bảng `M21` (`ADR-004` + `3` `INV-27` + `3` `Nhóm C`), `C21`, scoped grants — [SL08](../02-specs/slices/SL08-PARTNER-RESULTS.md) | `XLSX/API_READ/Order Drill-down/Auto-Exception = OFF` mặc định (`GM6-21-02`); fixture sạch | `P-T01..42`, `C21-CT01..08`, source overlap/correction/ACL/restore; `P-O01..08` |

SL06 cần hoàn tất các phần W-F01–09 chưa có trong SL01 trước tuyên bố đạt Work P0. Basic audit/metrics, quyền và retention có từ SL00/01, không đợi SL07. Những bảng ở roadmap là logical dependency, chưa phê duyệt SQL migration.

## Gate nhất quán

- Checkpoint: lưu tiến độ và phần chưa đạt; không gắn nhãn release-ready.
- Merge: lint/typecheck khi stack hỗ trợ, boundary, unit/integration thay đổi, migration và regression bị ảnh hưởng.
- Enable: physical schema/contract, policy, actor/owner, capability và test profile đủ; không có lối vòng qua API/job/flag.
- Release: controls tiền/quyền/consent/SLA tương ứng đạt; UAT, backup/restore, runbook, alert owner và bằng chứng môi trường đại diện.

Status test: Pass/Fail/Not Run/Blocked/Not Applicable. Capability có thể Deferred; test N/A cần applicability false có evidence. Spec chưa có code thì mọi test ở trạng thái Not Run, không ghi Pass vì đã có expected result.

## Bổ sung Hợp nhất Master v2.0 (`M18+`, `M23`, `M24` — `Phụ lục J`) theo Lát cắt `SL00–SL07B`

Các hạng mục dưới đây đã hợp nhất chính thức vào `Master v2.0` (`CR-20261206-MASTER-V2-SYNC`), **không thay đổi tên hay thứ tự mã `SL00–SL11`**:

| Slice | Hạng mục bổ sung hợp nhất | Mục tiêu đồng bộ |
|---|---|---|
| `SL00` | `M23-F01/02/05/06/09/10/12` + `M24-F06/07` nền (`Shared Kernel`) | Khóa MFA/Session, Pilot↔Team Maker–Checker, Immutable Audit, Feature Flags, Lịch chuẩn/Quiet Hours, Outbox/DLQ nội bộ, Permission Cache & 3 làn Queue |
| `SL01–SL03` | `M23-F03/11` + `M24-F01/02/04/05` + `M18-F11` (nền) | Break-glass TTL sang `M14`, Danh mục/Mẫu dùng chung, `Ctrl+K`, Split-View, Quick Replies, Smart Digest, Data Quality Cockpit |
| `SL04–SL06` | `M23-F04/07` + `M24-F03/08` + `M18-F06/F08/F11` | Approval Matrix cho Quote/Budget/Commission, Export 2 lớp & Watermark, Bulk Actions dry-run, Async Export Pipeline, P&L nền |
| `SL07A / SL07B` | `M18-F05/F07/F09/F10` + `M23-F08` + `M24-F08` (`Hardening` Archiving) | `SL07A`: Attribution, Scheduled Delivery, DLP cảnh báo; `SL07B`: Closed-Loop Ads, Safe AST Ad-hoc Builder, `pgvector HNSW` RAG & Lifecycle Archiving/Partitioning |

## Bổ sung HRM — CR-HRM-20261018

| Slice | Kết quả | Gate |
|---|---|---|
| SL09 / HR-A | Hồ sơ/hợp đồng/phép/công cơ bản/tự phục vụ/nhận-nghỉ việc và chuyển Excel | Policy, quyền, dữ liệu đối soát, UAT-A và restore/cutover |
| SL10 / HR-B | Ca nâng cao, sửa công/OT, thiết bị nếu có | UAT-B/ca đêm/offline/dedupe; không có thiết bị vẫn dùng file |
| SL11 / HR-C | INTERNAL hoặc EXTERNAL payroll, commission route, phiếu và chi có duyệt | Hai kỳ đối chiếu, UAT-C, maker/checker; bank API gate riêng |

Đọc [đặc tả slice](../02-specs/slices/SL09-11-HRM.md). Đây là thứ tự trong miền HR; chưa cam kết ngân sách/ngày phát hành và không tự thay ưu tiên pilot M21. Ước lượng lại chi phí theo Master A.9 trước cam kết rollout.
