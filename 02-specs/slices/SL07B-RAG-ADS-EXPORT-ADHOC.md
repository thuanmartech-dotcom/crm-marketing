# SL07B — Hybrid RAG Tri thức Nội bộ (`pgvector HNSW`), Xuất Chuyển đổi Closed-Loop Ads & Truy vấn Ad-hoc AST An toàn (`RAG -> Closed-Loop Ads Export -> Ad-hoc AST & Cold Archiving`)

> **Tuyên bố Trạng thái (`Documentation-Only`):** Đặc tả lát cắt triển khai `SL07B` thuộc `Wave 6 — Bước 22 (Đợt 22B)` (`Status: Reviewed (Conditional)`), truy vết trực tiếp về [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (**`Master v2.0`**, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`), đồng bộ `1:1` với các đặc tả đã khóa `Reviewed` / `Reviewed (Conditional)`: [M06](../modules/M06-AI-COPILOT-GOVERNED.md), [M18](../modules/M18-BI-REPORTING-EXPANSION.md), [M15](../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md), [M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [M14](../modules/M14-ORG-ACCESS-DELEGATION.md), [M01](../modules/M01-CDP-IDENTITY-MERGE.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md) và [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md). **Phạm vi ghi ứng dụng:** `application_write_scope: null` (chưa sinh mã nguồn, SQL migration hay chạy kiểm thử phần mềm); toàn bộ ca kiểm thử hiện ở trạng thái **`application_tests: Not Run`**.

---

## 1. Manifest

| Hạng mục | Giá trị Chuẩn hóa (`Wave 6 Bước 22 — Đợt 22B`) |
|---|---|
| **Slice ID & Tên** | `SL07B` — Hybrid RAG Tri thức Nội bộ (`pgvector HNSW`), Xuất Chuyển đổi Closed-Loop Ads & Truy vấn Ad-hoc AST An toàn (`RAG -> Closed-Loop Ads Export -> Ad-hoc AST & Cold Archiving`) |
| **Baseline** | [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`) |
| **Status** | `Reviewed (Conditional)` |
| **Approved_Scope** | `Wave 6 Step 22 SL07B Hybrid RAG pgvector HNSW, Closed-Loop Ads Export & Safe AST Ad-hoc (+3 Wave 5 Tables on Single-Cluster PG 16 + Cold Archiving; PoC GAP-M18-03 & TIA 60d GAP-M20-07 Fail-Closed pending Luong C v5)` |
| **Approved_By** | `Chủ dự án (Project Owner)` |
| **Decision_Ref** | `DEC-20261216-WAVE6-STEP22-GRILL-ME (GM6-22-01..05); OWNER-SIGNOFF-WAVE6-STEP22-SLICES-20261216; DEC-20261205-WAVE5-GRILL-ME (GM5-04/05/08)` |
| **Approved_At** | `2026-12-16` |
| **Decision_Basis** | `DEC-20261123-WAVE4-GRILL-ME` (`GM4-01..07`), `DEC-20261123-M04/M05-GRILL-ME`, `DEC-20261204-M06/M18-GRILL-ME`, `DEC-20261205-WAVE5-GRILL-ME` (`GM5-01..09`), `DEC-20261205-STEP20B1-GRILL-ME` (`ADR-010`, `UX-IA-DESIGN-SYSTEM`), `DEC-20261206-WAVE6-STEP21-GRILL-ME` (`GM6-21-05`, `GM6-21-06`, `GM6-21-07`) |
| **Phụ thuộc Lát cắt Trước** | [SL00–SL05](SL05-FINANCE-COMMISSION-BUDGET-PL.md), `SL06` (`SL06-WORK-EXTENSION-AUTOMATION-CORE.md`: hạ tầng `M24-F08 Cold_Archive_Partitions` từ `SL06+ Hardening`), và bắt buộc đạt `Exit` tại [SL07A-GROWTH-AI-PILOT.md](SL07A-GROWTH-AI-PILOT.md) (`M06` Pilot + `M20.Placeholder_Vault` runtime + `M15.Learning_Items` sạch dưới `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` + `M18.Attribution_Credits` & `Report_Schedules`) |
| **Module Chủ quản & Phối hợp** | **Chủ quản trực tiếp Wave 5:** [M06](../modules/M06-AI-COPILOT-GOVERNED.md) (`+1 -> 9/10`), [M18](../modules/M18-BI-REPORTING-EXPANSION.md) (`+2 -> 11/11`). **Phối hợp bắt buộc:** [M15](../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md) (`Learning_Items` đầu vào RAG), [M14](../modules/M14-ORG-ACCESS-DELEGATION.md) (`C14.CompileScopeFilter AI_RETRIEVE` & live `EvaluateAccessDecision`), [M01](../modules/M01-CDP-IDENTITY-MERGE.md) (`C01-P03`), [M20](../modules/M20-PRIVACY-CONSENT-RETENTION.md) (`C20-P01 MARKETING_PROMO`, `C20-P02`, `TIA 60 ngày`), [M19](../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) (`C19-P02`, `C19-P07`, `META_CAPI \| GOOGLE_ADS`), [M23](../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) (`M23-F07/08`, `C23-P05 EXPORT_BUNDLE`, `SEC03`), [M24](../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) (`M24-F07 Lane 3`, `M24-F08 Cold_Archive_Partitions`) |
| **Public Contracts & ADRs** | [C06](../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md), [C18](../contracts/M18-METRIC-FACTS-EXPORT.md), [C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md), [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md), [C14](../contracts/M14-PRINCIPAL-ACCESS-DECISION.md), [C01](../contracts/M01-IDENTITY-PROFILE-EVENTS.md), [C15](../contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md), [C05](../contracts/M05-REFERRAL-LOYALTY-EVENTS.md) *(tùy chọn chỉ khi mở `P2` Advocacy)*, [C23](../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md), [C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md); [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..28`), [ADR-004](../../01-architecture/decisions/ADR-004-SHARED-PLATFORM-TABLES-AND-BASE-SCHEMA.md), [ADR-005](../../01-architecture/decisions/ADR-005-DUAL-OUTBOX-3LANE-ISOLATION-AND-VAULT.md), [ADR-006](../../01-architecture/decisions/ADR-006-DOWNLOAD-GATEWAY-REMOTE-FETCH-AND-AI-GATEWAY.md), [ADR-007](../../01-architecture/decisions/ADR-007-PRIVACY-CANONICAL-HASH-LEGAL-HOLD-AND-DR-FENCE.md), [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md), [UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md) |
| **Quy mô Bảng PG-First** | **`+3` bảng nâng cao Wave 5 (`RAID ASM-SZ-10`, `GM5-08`)** (`M06: +1 AI_Knowledge_Chunks` -> `9/10`; `M18: +2 Platform_Export_Intents, Adhoc_Report_Queries` -> `11/11`) vận hành trên **`1` cụm Managed PostgreSQL `16` duy nhất** (**bật lần đầu extension `pgvector >= 0.8.0`**, **`0` Vector DB rời / `0` ClickHouse rời**); hoàn tất **`300` bảng Wave 1–5 (`291` active/gated tới `SL07B` + `9` `P2 OFF`)**, sẵn sàng bàn giao cho [SL08](SL08-PARTNER-RESULTS.md) (`+12 M21`) & [SL09–11](SL09-11-HRM.md) (`+35 M22`) = **`347` bảng** |
| **Capability Flags** | **Mở khóa tại `SL07B` (sau đủ tiền điều kiện):** `ENABLE_M06_RAG_KNOWLEDGE_P1` *(đòi `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` & kho `Learning_Items` sạch)*, `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1` *(đòi `O07 = ACTIVE`, PoC `GAP-M18-03` & `TIA 60 ngày` `GAP-M20-07`)*, `ENABLE_M18_ADHOC_QUERY_BUILDER_P1` *(AST JSONB, mở khóa `Report_Schedules.adhoc_query_id`)*. **Tiếp tục khóa cứng `P2 OFF` (`RV20`):** `ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2 = OFF`, `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2 = OFF`, `ENABLE_M18_CH_EXPORT_SHADOW_P2 = OFF`, cùng `6` cờ `P2 OFF` còn lại (`M05` Loyalty/Advocacy, `M14` Scorecard, `M13` GPS, `M11` Remedy, `M16` OKR) |
| **Tuyên bố Kiểm chứng** | `Documentation-Only` (`application_write_scope: null`, `Build: N/A (Docs-Only)`, `Actual: Not Run / No Repo`, `application_tests: Not Run`) |

---

## 2. Phạm vi, Ranh giới SSoT & Feature Flag Closure

### 2.1. Giá trị Nghiệp vụ & Ranh giới Sở hữu (`SSoT`)

1. **Giá trị Kinh doanh (`SL07B` — Khép kín Năng lực Nâng cao Wave 5 trên `Single-Cluster PG 16`, `0` Vector DB / ClickHouse Rời):**
   - Tách toàn bộ `3` năng lực có rủi ro kỹ thuật/pháp lý cao khỏi [SL07A](SL07A-GROWTH-AI-PILOT.md) (`GM5-08`) để vận hành an toàn sau khi đã có dữ liệu sạch và PoC thực tế: (1) **Hybrid RAG nội bộ (`M06.AI_Knowledge_Chunks`)** chạy trực tiếp trên PostgreSQL `pgvector >= 0.8.0` (`HNSW` + RRF `chunk_tsvector`/`pg_trgm`) lọc quyền sống `2` lớp không cần Vector DB rời; (2) **Xuất chuyển đổi Closed-Loop Ads (`M18.Platform_Export_Intents`)** sang `META_CAPI` / `GOOGLE_ADS` qua cổng đồng thuận kép `MARKETING_PROMO` + `TIA 60 ngày` + hủy pre-socket `C19-P07`; và (3) **Trình dựng Truy vấn Ad-hoc AST an toàn (`M18.Adhoc_Report_Queries`)** chạy trên `api_pool READ ONLY` (`5000ms`), nối liền `Report_Schedules.adhoc_query_id` qua chuỗi `INV-24` và chốt vận hành `M24-F08 Cold_Archive_Partitions` cho toàn bộ `6` bảng `Nhóm C` lá theo [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md).
2. **Các Ranh giới SSoT Tuyệt đối Đã Khóa (`ADR-010`, `GM5-04/05/06/08`, `INV-18/24/25/26/27`):**
   - **Hybrid RAG `M06.AI_Knowledge_Chunks` (`+1` -> `9/10`, `ADR-010`):**
     - Chỉ bật extension **`pgvector >= 0.8.0`** lần đầu tại `SL07B` dưới cờ **`ENABLE_M06_RAG_KNOWLEDGE_P1`**, với điều kiện tiền đề bắt buộc **`ENABLE_M15_LEARNING_LIBRARY_P1 = ON`** và đã có nguồn tri thức `M15.Learning_Items` sạch từ [SL07A](SL07A-GROWTH-AI-PILOT.md) (riêng chứng thư Case Study từ `C05-P01` chỉ tiêu thụ tùy chọn khi mở `ENABLE_M05_ADVOCATE_REVIEWS_P2 = ON`, `0` phụ thuộc cứng `P2`).
     - Cấu hình vật lý khóa cứng theo [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md): cột `embedding_vector` kiểu cố định **`vector(1024)`** chuẩn hóa L2 (hoặc **`halfvec(D) <= 2000`**); chỉ mục bán phần:
       `CREATE INDEX CONCURRENTLY idx_ai_knowledge_chunks_hnsw ON ai_knowledge_chunks USING hnsw (embedding_vector vector_cosine_ops) WITH (m = 16, ef_construction = 64) WHERE is_active = true AND archived_at IS NULL;`
       và mỗi truy vấn `C06-P06` bắt buộc đặt **`SET LOCAL hnsw.ef_search = 60`** + **`SET LOCAL hnsw.iterative_scan = 'relaxed_order'`** kết hợp RRF (`chunk_tsvector` / `pg_trgm`).
     - **Lọc quyền sống `2` lớp (`Retrieval-Time ACL`) & Grounding:** Tiền lọc SQL bằng `FORCE RLS` (`6-GUC`) + **`C14.CompileScopeFilter (AI_RETRIEVE)`**, sau đó hậu kiểm sống từng tài nguyên gốc qua **`C14.EvaluateAccessDecision`** (chống rò chunk cũ khi người dùng vừa bị hạ quyền). Câu trả lời RAG bắt buộc gắn **`citations[]`** (trỏ đúng `source_version_sha256` & `excerpt_anchor`); thiếu nguồn hợp quyền trả cứng **`INSUFFICIENT_GROUNDING_SOURCES`** (cấm bịa nguồn). **Cấm lập chỉ mục `100%` `M22` HRM (`403`) và giá vốn/biên lợi nhuận `BOPLA`**. **Chặn cứng `PORTAL_CLIENT -> 404`**.
     - **Vòng đời Xóa & Thu hồi (`GM5-06`, không dùng `deleted_at` thừa):** Khi tài liệu gốc bị thay thế hoặc thu hồi quyền (`M05` revoke / `M15` supersede), đặt ngay `is_active = false, archived_at = now()`; khi nhận **`M20.SubjectErasureExecuted`**, nếu `cardinality(active_legal_hold_ids) = 0` thì thực thi **`DELETE` vật lý** các chunk mang chủ thể bị xóa trên `Lane 3` (nếu vướng `Legal_Hold` thì tắt `is_active = false` và xếp `pending_erasure_ledger_ids[]` để xóa vật lý ngay khi gỡ Hold).
   - **Closed-Loop Ads Export `M18.Platform_Export_Intents` (`+1` -> `10/11`, `GM5-05/08`):**
     - Chỉ kích hoạt dưới **`ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1 = ON`** sau khi vượt qua `3` cổng: `O07 = ACTIVE`, PoC adapter Meta/Google (`GAP-M18-03`) và hồ sơ **`TIA 60 ngày` + `ZDR`** (`GAP-M20-07`, Luật `91/2025/QH15 & NĐ 356/2025/NĐ-CP`).
     - **Chuỗi kiểm soát xuất bắt buộc `4` lớp:** `C18-P06 (ENQUEUE_OUTCOME_EXPORT)` $\rightarrow$ kiểm `dataset_binding.workspace_id == outcome.workspace_id` (`INT18`, lệch trả **`422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH`**) & kiểm vai trò qua `C01-P03` $\rightarrow$ **`C20-P01 EvaluateOutboundCompliance`** khóa cứng **`message_category = 'MARKETING_PROMO'`** (không bao giờ được miễn `Consent_State`) + **`C20-P02 EvaluateVendorAndAiTransfer (feature_code = 'M18_CLOSED_LOOP_ADS_EXPORT')`** $\rightarrow$ **`C19-P02 EnqueueOutboundIntent (source_domain_ref = 'm18_closed_loop_conversion')`** sang `META_CAPI | GOOGLE_ADS` thừa kế fencing **`INV-26`** CAS `3` pha + 8-Branch Reaper (sinh `dedup_event_id` tất định chống đếm đôi Pixel `E05`).
     - **Tách rạch ngữ nghĩa & Hủy Pre-Socket:** Tách cứng **`DEAL_WON != CASH_COLLECTED`** (Deal Won chưa thu tiền cấm phát nhãn `PAID` / `PURCHASE_COLLECTED`) và **`PROVIDER_ACCEPTED != MATCHED_ATTRIBUTED`** (`HTTP 200` của Meta/Google chưa đồng nghĩa khớp quảng cáo); hoàn tiền trên nền tảng không hỗ trợ hồi tố đánh dấu `MANUAL_RECONCILE_REQUIRED`; khi nhận `M20.EndpointSuppressed`, `M20.SubjectErasureExecuted` hoặc `M20.DataIncidentEscalated`, gọi ngay **`C19-P07 CancelStaleDomainOutboundIntents (caller_module = 'M18', platform_export_intent_id)`** hủy pre-socket (`http_attempted_at IS NULL`) chuyển trạng thái sang **`CANCELLED_BY_PRIVACY_OR_INCIDENT`**.
   - **Ad-hoc AST Query Builder `M18.Adhoc_Report_Queries` (`+1` -> `11/11`, `GM5-05/08`, `ADR-010`):**
     - `AGENCY`-Only (`PORTAL_CLIENT -> 404`), kích hoạt dưới **`ENABLE_M18_ADHOC_QUERY_BUILDER_P1 = ON`**.
     - Tách cứng cổng đột biến **`C18-P07 (SAVE_OR_ARCHIVE_ADHOC_QUERY)`** ở chế độ `GUARDED_EXECUTION` khỏi cổng truy vấn thuần chỉ đọc **`C18-P04 (ADHOC_AST_EXECUTION)`**. Chỉ nhận **`query_ast_json`** biên dịch an toàn qua `M18.KPI_Definitions` + `C14.CompileScopeFilter`, **từ chối `100%` raw SQL (`422 RAW_SQL_EXPRESSION_FORBIDDEN`)**, cấm ghép lệch grain `M21` với `M02` (`INV-18`) và cấm `SUM` trên chỉ số `NON_ADDITIVE_SNAPSHOT` (`422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE`).
     - Thực thi bắt buộc trên **`api_pool` ở chế độ `READ ONLY` + `SET LOCAL statement_timeout = '5000ms'`** (`ADR-010`, quá hạn trả `504` / ngắt an toàn không khóa bảng vận hành). Đồng thời **mở khóa cột `Report_Schedules.adhoc_query_id`** cho phép lập lịch xuất truy vấn Ad-hoc đã lưu đi qua chuỗi **`INV-24`** (`M23-F07 -> M24-F08 -> C23-P05 EXPORT_BUNDLE -> SEC03`). Giữ khóa cứng `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2 = OFF` & `ENABLE_M18_CH_EXPORT_SHADOW_P2 = OFF`.
   - **Vận hành `Cold_Archive_Partitions` (`M24-F08` — Nối từ `SL06+ Hardening`, `ADR-010`):**
     - Nối toàn bộ **`6` bảng `Nhóm C` lá Monthly `RANGE` Partition** (`M23.Audit_Logs`, `M18.Metric_Facts`, `M19.Message_Status_Events`, `M19.Email_Delivery_Events`, và **`2` bảng AI `M06` từ `SL07A`**: `M06.AI_Usage_And_Quota_Ledger`, `M06.AI_Evaluations_And_Guard_Events`) vào lịch **`DETACH PARTITION CONCURRENTLY`** của `M24-F08` (`Cold_Archive_Partitions`) sau khi vượt hạn Hot Tier (`>= 24` tháng cho `4` bảng kiểm toán/BI/AI; `30–180` ngày `M20.Retention_Policies = ACTIVE` cho `2` bảng Delivery Events), xuất `Parquet / JSONL.zst` mã hóa KMS + manifest `SHA-256`, **chặn cứng `Fail-Closed`** nếu còn `cardinality(active_legal_hold_ids) > 0` hoặc tồn đọng `M20.Deletion_Ledger`.

### 2.2. Ma trận Chức năng & Mã ID Master (`In-Scope / Deferred / Gated`)

| Module | `In-Scope SL07B` (Chức năng & Mã Master v2.0 kích hoạt) | `Gated tại SL07B` (Policy `DRAFT` `Fail-Closed` / Điều kiện Mở cờ) | `Deferred` (`SL08 / SL09–11 / P2 OFF`) |
|---|---|---|---|
| **`M06`** (`+1 -> 9/10`) | `M06-F05` Hybrid RAG Tri thức Nội bộ (`FR12`, `FR13`, `3.5`, `5.19`, `8.3`, `9.12`, `Phụ lục J`): `AI_Knowledge_Chunks`, bật `pgvector >= 0.8.0` (`HNSW m=16, ef_construction=64, ef_search=60, iterative_scan='relaxed_order'`), RRF `chunk_tsvector`/`pg_trgm`, `C06-P06 ExecuteScopedRagRetrieval`, lọc quyền sống `2` lớp (`FORCE RLS` + `C14`), bắt buộc `citations[]` / `INSUFFICIENT_GROUNDING_SOURCES`, xóa PII = `DELETE` vật lý. | `ENABLE_M06_RAG_KNOWLEDGE_P1` đòi `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` + đủ bài học sạch `M15.Learning_Items` (`GAP-M06-03`) & ngân sách token `ACTIVE` (`GAP-M06-01`); chặn cứng `M22` HRM (`403`), `BOPLA` & `PORTAL_CLIENT` (`404`) (`[OPEN-GAP: GAP-M06-01, GAP-M06-03, GAP-M15-03, GAP-M20-06, GAP-M20-07]`). | **`P2 OFF` (`1` bảng):** `AI_Model_Backtest_Runs` (`ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2 = OFF`). |
| **`M18`** (`+2 -> 11/11`) | `M18-F07` Closed-Loop Ads Export (`Platform_Export_Intents`, `C18-P06 ENQUEUE_OUTCOME_EXPORT`, `META_CAPI \| GOOGLE_ADS`, `C20-P01 MARKETING_PROMO` + `C20-P02` + `C19-P02/P07`, `dedup_event_id`, `CANCELLED_BY_PRIVACY_OR_INCIDENT`) & `M18-F09` Safe AST Ad-hoc Query Builder (`Adhoc_Report_Queries`, `C18-P07 SAVE_OR_ARCHIVE_ADHOC_QUERY`, `C18-P04 ADHOC_AST_EXECUTION` trên `api_pool READ ONLY 5000ms`, mở khóa `Report_Schedules.adhoc_query_id` qua `INV-24`) (`3.11`, `4.16`, `5.13`, `5.18`, `8.5`, `Phụ lục J`). | `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1` đòi `O07 = ACTIVE`, PoC `GAP-M18-03` & `TIA 60 ngày` `GAP-M20-07`; `ENABLE_M18_ADHOC_QUERY_BUILDER_P1` giữ `AGENCY`-Only, cấm raw SQL & cấm trộn grain `M21/M02` (`[OPEN-GAP: O07, GAP-M18-02, GAP-M18-03, GAP-M20-07]`). | **`P2 OFF` (`0` bảng mới):** `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2 = OFF`, `ENABLE_M18_CH_EXPORT_SHADOW_P2 = OFF`. |
| **`M24-F08` & Hạ tầng Nối tiếp** | Vận hành `Cold_Archive_Partitions` (dựng DDL ở `SL06+ Hardening`, `Phụ lục J`, `ADR-010`) cho trọn bộ `6` bảng `Nhóm C` lá (gồm `2` bảng AI Monthly Partition từ `SL07A`), đối soát chốt `300` bảng Wave 1–5 chuẩn bị bàn giao cho `SL08` & `SL09–11`. | `M20.Retention_Policies = ACTIVE` (`GAP-M20-02`), chặn `DETACH PARTITION CONCURRENTLY` nếu còn `Legal_Hold` hoặc tồn đọng `Deletion_Ledger` (`[OPEN-GAP: GAP-M20-02, GAP-12, GAP-17]`). | **`SL08` (`+12` bảng):** `M21` + `M05 PORTAL_CLIENT` + `M15 PORTAL_CLIENT_DIRECT`. **`SL09–11` (`+35` bảng):** `M22` `HR-A/B/C`. **`P2 OFF` (`9` bảng Wave 1–5)**. |

### 2.3. Feature Flag Closure, `Safe Default` & Chính sách `Fail-Closed`

1. **Đóng kín `100%` cờ `P2 OFF` & Cô lập Cờ `SL07B` (`RV20`, `M23-F09`):**
   - Ba cờ của `SL07B` (`ENABLE_M06_RAG_KNOWLEDGE_P1`, `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1`, `ENABLE_M18_ADHOC_QUERY_BUILDER_P1`) vận hành hoàn toàn độc lập: có thể bật `ADHOC_QUERY_BUILDER_P1` nội bộ PG trong khi vẫn khóa `CLOSED_LOOP_ADS_EXPORT_P1 = OFF` nếu chưa xong PoC Meta/Google (`GAP-M18-03`) hay `TIA 60 ngày` (`GAP-M20-07`). Khi cờ nào `OFF`, mọi endpoint liên quan trả **`422 AI_CAPABILITY_DISABLED`** / **`422 CAPABILITY_DISABLED`** và ẩn `100%` trên DOM.
   - Cấm tuyệt đối mở bất kỳ cờ `P2` nào (`ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2`, `ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2`, `ENABLE_M18_CH_EXPORT_SHADOW_P2`, `ENABLE_M05_LOYALTY_POINTS_P2`, `ENABLE_M05_ADVOCATE_REVIEWS_P2`, `ENABLE_M14_SCORECARD_P2`, `ENABLE_M13_GPS_CHECKIN_P2`, `ENABLE_M11_REMEDY_LEDGER_SL07`, `M16_GOALS_OKR_P2`) tại `SL07B`.
2. **Rào chắn `Fail-Closed` Trọng yếu tại `SL07B`:**
   - **Không có nguồn hợp quyền = Không suy diễn (`M06-F05`):** Nếu sau lọc `2` lớp (`FORCE RLS` + `C14.CompileScopeFilter` + live `C14.EvaluateAccessDecision`) có `0` chunk đạt ngưỡng liên quan, `C06-P06` trả `INSUFFICIENT_GROUNDING_SOURCES` (`0` bịa nguồn, `0` tiết lộ số lượng chunk bị ẩn `hidden_count`).
   - **Không có `MARKETING_PROMO` Consent & `TIA 60 ngày` = Không đẩy Conversion (`M18-F07`):** Mọi ý định xuất sang `META_CAPI | GOOGLE_ADS` mà Contact thiếu đồng thuận `MARKETING_PROMO` trên `C20-P01` hoặc thiếu hồ sơ `TIA 60 ngày` trên `C20-P02` bị chặn cứng **`422 PRIVACY_TRANSFER_DENIED`**; sai `workspace_id` dataset bị chặn **`422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH`** (`INT18`).
   - **An toàn Tài nguyên DB cho Ad-hoc (`ADR-010`):** `C18-P04 (ADHOC_AST_EXECUTION)` chỉ chạy trên `api_pool READ ONLY` kèm **`SET LOCAL statement_timeout = '5000ms'`**; cấm tuyệt đối `M24-F03` Bulk Action trên `M06` & `M18` (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`).

---

## 3. Luồng Nghiệp vụ End-to-End, Hành trình Người dùng & Tích hợp Liên Module

### 3.1. Sơ đồ Hành trình Người dùng End-to-End (`UF-SL07B-01`)

Sơ đồ dưới đây mô tả `3` dòng chảy nâng cao của `SL07B` (`Hybrid RAG pgvector HNSW`, `Closed-Loop Ads Export`, `Safe AST Ad-hoc Builder -> Scheduled INV-24`) cùng nhánh đối soát `Cold_Archive_Partitions` và đầy đủ rào chặn `401/403/404/409/422/503` bảo toàn `Draft`.

```mermaid
flowchart TD
  subgraph SG_RAG["Luong 1: SALES / AM / AI_OWNER — Hybrid RAG pgvector HNSW M06 (/app/pipeline, /app/inbox)"]
    R1(["Tien dieu kien SL07A: M15.Learning_Items sach (ENABLE_M15_LEARNING_LIBRARY_P1 = ON) -> Nap chunk vao AI_Knowledge_Chunks (cam M22 & BOPLA)"])
    R2["C06-P06: SET LOCAL hnsw.ef_search=60 & iterative_scan=relaxed_order + RRF chunk_tsvector/pg_trgm + FORCE RLS & C14.CompileScopeFilter (AI_RETRIEVE)"]
    R3{"Hau kiem song C14.EvaluateAccessDecision & co >=1 chunk hop quyen?"}
    R4["Tra ket qua RAG kem citations[] + source_version_sha256 -> Vao AI_Drafts duyet don le 7 yeu to TOCTOU (SL07A)"]
    R5["Tra INSUFFICIENT_GROUNDING_SOURCES (0 bia nguon, 0 hidden_count)"]
    R6["Nhan M20.SubjectErasureExecuted -> DELETE vat ly AI_Knowledge_Chunks ngoai Legal_Hold (hoac is_active=false + pending_erasure)"]
  end

  subgraph SG_ADS["Luong 2: MARKETING / BI — Closed-Loop Ads Export M18-F07 (/app/reports)"]
    D1["Outcome_Events (tach cung DEAL_WON != CASH_COLLECTED) -> C18-P06 kiem dataset_binding workspace_id (INT18) & C01-P03"]
    D2["Cong kep M20: C20-P01 (khoa MARKETING_PROMO) + C20-P02 (M18_CLOSED_LOOP_ADS_EXPORT, TIA 60 ngay GAP-M20-07)"]
    D3["Platform_Export_Intents (dedup_event_id E05) -> C19-P02 (m18_closed_loop_conversion) -> META_CAPI | GOOGLE_ADS (INV-26 CAS 3 pha)"]
    D4{"Ket qua ngoai / Su kien rut quyen M20?"}
    D5["PROVIDER_ACCEPTED (tach cung != MATCHED_ATTRIBUTED) hoac MANUAL_RECONCILE_REQUIRED khi refund hoi to"]
    D6["M20 Suppression/Erasure/Incident -> Goi C19-P07 (caller_module=M18) huy pre-socket -> CANCELLED_BY_PRIVACY_OR_INCIDENT"]
  end

  subgraph SG_ADHOC["Luong 3: BI_ANALYST / OPS — Safe AST Ad-hoc M18-F09 & Cold Archiving M24-F08 (/app/reports, /ops/*)"]
    Q1["C18-P07 SAVE_OR_ARCHIVE_ADHOC_QUERY (GUARDED_EXECUTION, AST JSONB cam raw SQL & cam tron grain M21/M02) -> Adhoc_Report_Queries"]
    Q2["C18-P04 ADHOC_AST_EXECUTION tren api_pool READ ONLY + SET LOCAL statement_timeout=5000ms (ADR-010)"]
    Q3["Mo khoa Report_Schedules.adhoc_query_id -> Chuoi INV-24 (M23-F07 -> M24-F08 -> C23-P05 EXPORT_BUNDLE -> SEC03)"]
    Q4(["M24-F08 Cold_Archive_Partitions: DETACH PARTITION CONCURRENTLY 6 bang Nhom C la (gom 2 bang AI M06) -> KMS Parquet/JSONL.zst + SHA-256"])
  end

  subgraph SG_ERR["Ngoai le Fail-Closed, Non-Disclosure & Bao toan Draft"]
    E1[["Chan 401/403/404: 401 DR Epoch / 403 M22 HRM, Bulk M06-M18 / 404 PORTAL_CLIENT -> Xoa cache (401) hoac Giu 100% Draft"]]
    E2[["Chan 409/422/503: 409 Stale/Conflict / 422 RAW_SQL_EXPRESSION_FORBIDDEN, INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE, CROSS_WORKSPACE_DATASET_BINDING_MISMATCH, PRIVACY_TRANSFER_DENIED, CAPABILITY_DISABLED / 503 DR Lock -> Giu Draft"]]
  end

  R1 --> R2
  R2 --> R3
  R3 -->|"Co nguon hop quyen"| R4
  R3 -->|"0 nguon hop quyen"| R5
  R2 -->|"PORTAL_CLIENT 404 / M22 403 / Co OFF 422"| E1
  R1 -. "Erasure / Revoke" .-> R6

  D1 -->|"Lech workspace INT18 / O07 DRAFT 422"| E2
  D1 --> D2
  D2 -->|"Thieu MARKETING_PROMO / TIA 422"| E2
  D2 --> D3
  D3 --> D4
  D4 -->|"Accepted / Refund"| D5
  D4 -->|"M20 Suppression/Erasure/Incident"| D6
  D4 -->|"UNKNOWN_OUTCOME INV-26"| E2

  Q1 -->|"Raw SQL / Sai grain 422 / Stale 409"| E2
  Q1 --> Q2
  Q2 --> Q3
  Q3 --> Q4
  Q4 -->|"Con Legal_Hold hoac Deletion_Ledger -> Fail-Closed"| E2
```

> *Trạng thái hiển thị sơ đồ (`user-flow.md`): **Chưa kiểm tra bản render** (giai đoạn `Documentation-Only`).*

### 3.2. Bảng Khớp nối `Handoff Out <-> Trigger In` & Truy vết User Flow (`5` Cột)

#### A. Bảng Khớp nối Liên Module (`Handoff Out <-> Trigger In`)

| Điểm Bàn giao Ra (`Handoff Out`) | Tín hiệu / Contract Truyền tải | Điểm Tiếp nhận (`Trigger In`) & Vai trò Xử lý | Kiểm soát `BOPLA` / Bảo toàn `Draft` & Người Gỡ kẹt |
|---|---|---|---|
| `M15.Learning_Items` (`SL07A`) sang `M06` RAG (`SL07B`) | `M15.LearningItemSanitizedAndPublished` *(và tùy chọn `C05-P01` khi bật `P2`)* -> Worker `Lane 3` tạo embedding `vector(1024)` / `halfvec` nạp `M06.AI_Knowledge_Chunks` | `M06` `C06-P06` Hybrid RAG (`SALES_REP`, `AM`, `PM` trên `/app/pipeline`, `/app/inbox`) | Cấm lập chỉ mục `M22` HRM (`403`) & giá vốn `BOPLA`; `PORTAL_CLIENT -> 404`; khi nhận `SubjectErasureExecuted` chạy `DELETE` vật lý ngoài `Legal_Hold`; gỡ kẹt: `AI Owner / Privacy Owner`. |
| `M18.Outcome_Events` sang `M20` & `M19` (`META_CAPI / GOOGLE_ADS`) | `C18-P06 (ENQUEUE_OUTCOME_EXPORT)` -> `C01-P03` -> **`C20-P01 (message_category = 'MARKETING_PROMO')`** + **`C20-P02 (feature_code = 'M18_CLOSED_LOOP_ADS_EXPORT')`** -> **`C19-P02 (source_domain_ref = 'm18_closed_loop_conversion')`** | `M19.Outbound_Intents` (`INV-26` CAS `3` pha), `M15` hiển thị độ phủ (`MARKETING_LEAD`, `BI_ANALYST`, `OPS_ADMIN`) | Khóa `workspace_id` của `dataset_binding` (`INT18`, lệch `422`); tách cứng `DEAL_WON != CASH_COLLECTED` & `PROVIDER_ACCEPTED != MATCHED_ATTRIBUTED`; `M20` sự kiện privacy gọi ngay `C19-P07 (caller_module = 'M18')` hủy pre-socket; gỡ kẹt: `Marketing Ops / Privacy Owner`. |
| `M18.Adhoc_Report_Queries` sang `M18.Report_Schedules` & `INV-24` | `C18-P07 (SAVE_OR_ARCHIVE_ADHOC_QUERY)` -> `C18-P04 (ADHOC_AST_EXECUTION)` trên `api_pool READ ONLY (5000ms)` -> mở khóa `Report_Schedules.adhoc_query_id` -> `M23-F07 -> M24-F08 -> C23-P05 EXPORT_BUNDLE -> SEC03` | `BI_ANALYST`, `CFO`, `CMO` (`/app/reports`) | `AGENCY`-Only (`PORTAL_CLIENT -> 404`); cấm `100%` raw SQL (`422`), cấm ghép lệch grain `M21/M02` (`INV-18`), cấm Bulk `M24-F03` (`403`); lỗi `409/422` bảo toàn `100%` `Draft` AST; gỡ kẹt: `BI Lead / DB Lead`. |
| `6` Bảng `Nhóm C` Lá sang `M24-F08 Cold_Archive_Partitions` | `M23.Audit_Logs`, `M18.Metric_Facts`, `M19.Message_Status_Events`, `M19.Email_Delivery_Events`, `M06.AI_Usage_And_Quota_Ledger`, `M06.AI_Evaluations_And_Guard_Events` -> `DETACH PARTITION CONCURRENTLY` | `OPS_ADMIN`, `PRIVACY_OWNER`, `SRE` (`/ops/*`) | Kiểm bắt buộc `cardinality(active_legal_hold_ids) = 0` & không tồn đọng `M20.Deletion_Ledger` trước khi detach; xuất KMS `Parquet / JSONL.zst` + manifest `SHA-256`; gỡ kẹt: `SRE / Privacy Owner`. |

#### B. Bảng Truy vết User Flow (`5` Cột Khớp Mã Test tại Mục `6`)

| Flow / Bước | Vai trò & Bề mặt | Chức năng / Rule / Contract | Nhãn nguồn & `decision_ref` | Ca nghiệm thu (`## 6`) |
|---|---|---|---|---|
| `UF-SL07B-01 / R1–R5, E1` | `SALES_REP`, `AM`, `AI_OWNER` (`/app/pipeline`, `/app/inbox`) | `M06-F05`, `FR12`, `FR13`, `C06-P06`, `pgvector >= 0.8.0 HNSW`, `C14.CompileScopeFilter (AI_RETRIEVE)`, live `C14.EvaluateAccessDecision`, `citations[]` | `[MASTER]` (`3.5`, `5.19`, `8.3`, `9.12`) + `[PROPOSED]` (`GM5-04`, `GM5-08`, `ADR-010`) + `[OPEN-GAP: GAP-M06-01, GAP-M06-03, GAP-M15-03]` | `SL07B-T01`, `SL07B-T02`, `SL07B-T03`, `M06-T01`, `M06-T02`, `M06-T08`, `M06-T09`, `M06-T12`, `C06-CT01`, `C06-CT02`, `C06-CT09`, `C06-CT10`, `C06-CT13`, `SL07B-UAT01` |
| `UF-SL07B-01 / R6, E1` | `PRIVACY_OWNER`, `SYSTEM_WORKER` (`/ops/*`, `Lane 3`) | `M06-F05`, `M20.SubjectErasureExecuted`, `DELETE` vật lý `AI_Knowledge_Chunks` ngoài `Legal_Hold`, `is_active = false, archived_at = now()` | `[MASTER]` (`3.5`, `5.19`) + `[PROPOSED]` (`GM5-04`, `GM5-06`, `ADR-007`) + `[OPEN-GAP: GAP-M20-02, GAP-M20-06]` | `SL07B-T04`, `M06-T16`, `M06-T17`, `C06-CT15`, `SL07B-UAT01` |
| `UF-SL07B-01 / D1–D6, E2` | `MARKETING_LEAD`, `BI_ANALYST`, `PRIVACY_OWNER` (`/app/reports`, `/ops/*`) | `M18-F07`, `C18-P06`, `C01-P03`, `C20-P01 (MARKETING_PROMO)`, `C20-P02 (M18_CLOSED_LOOP_ADS_EXPORT)`, `C19-P02`, `C19-P07 (caller_module = 'M18')`, `INV-26` | `[MASTER]` (`3.11`, `5.13`, `5.18`, `Phụ lục J`) + `[PROPOSED]` (`GM5-05`, `GM5-08`) + `[OPEN-GAP: O07, GAP-M18-03, GAP-M20-07]` | `SL07B-T05`, `SL07B-T06`, `SL07B-T07`, `M18-T14`, `M18-T15`, `C18-CT15`, `SL07B-UAT02` |
| `UF-SL07B-01 / Q1–Q3, E1–E2` | `BI_ANALYST`, `CFO`, `CMO` (`/app/reports`) | `M18-F09`, `M18-F10`, `C18-P07 (SAVE_OR_ARCHIVE_ADHOC_QUERY)`, `C18-P04 (ADHOC_AST_EXECUTION READ ONLY 5000ms)`, `INV-18`, `INV-24`, `C23-P05 EXPORT_BUNDLE` | `[MASTER]` (`3.11`, `4.16`, `8.5`, `Phụ lục J`) + `[PROPOSED]` (`GM5-05`, `GM5-08`, `ADR-010`) + `[OPEN-GAP: GAP-M18-02, GAP-M18-03, GAP-17]` | `SL07B-T08`, `SL07B-T09`, `SL07B-T10`, `M18-T10`, `M18-T11`, `C18-CT11`, `C18-CT12`, `C18-CT18A`, `C18-CT18B`, `SL07B-UAT03` |
| `UF-SL07B-01 / Q4, E2` | `OPS_ADMIN`, `SRE`, `PRIVACY_OWNER` (`/ops/*`) | `M24-F08`, `Cold_Archive_Partitions`, `DETACH PARTITION CONCURRENTLY`, `6` bảng `Nhóm C` lá (`ADR-010`), `DR 5-step Fence` (`ADR-007`) | `[MASTER]` (`Phụ lục J`) + `[PROPOSED]` (`ADR-010`, `GM5-06`, `GM6-21-05`) + `[OPEN-GAP: GAP-12, GAP-M20-02]` | `SL07B-T11`, `SL07B-T12`, `PF-T08`, `PF-T11`, `SL07B-UAT03` |

### 3.3. Sơ đồ Trình tự Giao dịch (`C06-P06 Hybrid RAG pgvector HNSW + 2-Layer ACL` & `C18-P06 Closed-Loop Ads + C19-P07 Cancel`)

```mermaid
sequenceDiagram
  actor User as SALES_REP / BI_ANALYST
  participant API as API M06 / M18
  participant PG as PostgreSQL 16 (pgvector >=0.8 + 6-GUC RLS)
  participant M20 as M20 (C20-P01 / C20-P02)
  participant M19 as M19 Outbox (C19-P02 / C19-P07)

  User->>API: POST C06-P06 ExecuteScopedRagRetrieval (expected_permission_version)
  API->>PG: BEGIN READ ONLY + 6-GUC -> SET LOCAL hnsw.ef_search=60 & iterative_scan=relaxed_order
  API->>PG: Pre-filter FORCE RLS + C14.CompileScopeFilter(AI_RETRIEVE) + RRF (HNSW cosine + chunk_tsvector/pg_trgm)
  PG-->>API: Ung vien chunks (0 du lieu M22 / 0 BOPLA)
  API->>PG: Live post-check C14.EvaluateAccessDecision tung source_resource_id
  alt Con >=1 chunk hop quyen
    API-->>User: 200 OK + citations[] & source_version_sha256
  else 0 chunk hop quyen
    API-->>User: 200 OK + INSUFFICIENT_GROUNDING_SOURCES (0 hidden_count)
  end

  User->>API: POST C18-P06 ENQUEUE_OUTCOME_EXPORT (CASH_COLLECTED -> META_CAPI)
  API->>PG: BEGIN + 6-GUC -> Kiem dataset_binding workspace_id (INT18) & C01-P03
  API->>M20: C20-P01 (message_category=MARKETING_PROMO) + C20-P02 (M18_CLOSED_LOOP_ADS_EXPORT, TIA 60 ngay)
  M20-->>API: ALLOWED
  API->>M19: C19-P02 (source_domain_ref=m18_closed_loop_conversion, dedup_event_id) + INSERT Platform_Export_Intents -> COMMIT (200 OK)
  Note over M20,M19: Neu khach rut consent / Erasure truoc khi mo socket (http_attempted_at IS NULL)
  M20->>API: M20.EndpointSuppressed / SubjectErasureExecuted
  API->>M19: C19-P07 (caller_module=M18, platform_export_intent_id) -> CANCELLED_BY_PRIVACY_OR_INCIDENT
```

---

## 4. Hợp đồng Công khai, Dữ liệu Tối thiểu PG-First & Trật tự Migration

### 4.1. Public Ports & Domain Events Active tại `SL07B`

| Hợp đồng | Ports Mở mới / Mở rộng tại `SL07B` (Cổng/Nhánh `P2` giữ `OFF`) | Published Events Mở mới (`M23-F12 Lane 2`) | Ghi chú Đồng bộ & Khóa Concurrency |
|---|---|---|---|
| **[C06](../contracts/M06-AI-COPILOT-PROVENANCE-EVENTS.md)** | Kế thừa `C06-P01..P05, P07..P08` từ `SL07A`; **mở mới tại `SL07B`:** **`C06-P06` `ExecuteScopedRagRetrieval`** (`ENABLE_M06_RAG_KNOWLEDGE_P1 = ON`, đòi `ENABLE_M15_LEARNING_LIBRARY_P1 = ON`). Giữ `AI_Model_Backtest_Runs` (`P2 OFF`) trả `422 PREDICTIVE_CAPABILITY_DISABLED_P2`. | Kế thừa `6` sự kiện `M06.*` từ `SL07A` (ghi nhận trạng thái thiếu nguồn hợp quyền `INSUFFICIENT_GROUNDING_SOURCES` và các sự kiện chặn truy xuất/injection trái phép trên `M06.PromptInjectionOrToolDenialDetected` & `M06.AiInferenceJobStatusChanged` theo `C06#L632`). | `SET LOCAL hnsw.ef_search = 60` + `iterative_scan = 'relaxed_order'`; lọc quyền `2` lớp (`FORCE RLS` + `C14.CompileScopeFilter` + live `C14.EvaluateAccessDecision`); `DELETE` vật lý khi Erasure ngoài `Legal_Hold`. |
| **[C18](../contracts/M18-METRIC-FACTS-EXPORT.md)** | Kế thừa toàn bộ cổng `SL03–SL07A`; **mở mới tại `SL07B`:** **`C18-P06` nhánh `ENQUEUE_OUTCOME_EXPORT`** (`META_CAPI \| GOOGLE_ADS`), **`C18-P07` nhánh `SAVE_OR_ARCHIVE_ADHOC_QUERY`** (`GUARDED_EXECUTION` + mở khóa `Report_Schedules.adhoc_query_id`), và **`C18-P04` nhánh `ADHOC_AST_EXECUTION`** (thuần RO trên `api_pool READ ONLY 5000ms`). Giữ `P2 OFF` (`MULTITOUCH_ATTRIBUTION_P2`, `CH_EXPORT_SHADOW_P2`). | **Mở mới:** **`M18.ClosedLoopConversionExportStatusChanged`** (hoàn tất đủ `6/6` Published Events của `C18`). | `C18-P06` bắt buộc qua `C20-P01 (MARKETING_PROMO)` + `C20-P02` + `C19-P02` (`INV-26`) + hủy pre-socket `C19-P07 (caller_module = 'M18')`; `C18-P04` khóa `READ ONLY + 5000ms` (`ADR-010`). |
| **[C19](../contracts/M19-DURABLE-INGEST-OUTBOX.md) & [C20](../contracts/M20-SUPPRESSION-PRIVACY-GATE.md)** | Kích hoạt đầy đủ kênh `META_CAPI \| GOOGLE_ADS` trên `C19-P02 (m18_closed_loop_conversion)` & nhánh `platform_export_intent_id` trên `C19-P07 (caller_module = 'M18')`; kích hoạt nhánh `M18_CLOSED_LOOP_ADS_EXPORT` trên `C20-P01 (MARKETING_PROMO)` & `C20-P02`. | Kế thừa `M19.OutboundDispatchResulted`, `M20.EndpointSuppressed`, `M20.SubjectErasureExecuted`, `M20.DataIncidentEscalated`. | Mọi sự kiện `M20` cắt ngay intent pre-socket (`http_attempted_at IS NULL`), còn sau `http_attempted_at` tuân thủ Reaper `8` nhánh (`INV-26`). |
| **[C24](../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`M24-F08`)** | Vận hành đầy đủ `M24-F08` (`Cold_Archive_Partitions` từ `SL06+ Hardening`) và `M24-F08 Async_Export_Jobs` cho cả `Report_Schedules.adhoc_query_id` qua `C23-P05 EXPORT_BUNDLE -> SEC03`. | `M24.AsyncExportJobCompleted`, `M24.QueueBackpressureStateChanged`. | Cấm tuyệt đối `M24-F03` Bulk Action trên `M06` & `M18` (`403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`). |

### 4.2. Ma trận Bảng Vật lý `ADR-004` & Đối soát Số học Toàn kho `300 -> 347` Bảng với `RAID.md`

#### A. `+3` Bảng Nâng cao Wave 5 Mở mới tại `SL07B` (`0` Vector DB / ClickHouse Rời)

| Module | Tổng Schema-Complete | Mở mới tại `SL07B` | Danh sách Đầy đủ Bảng Mở mới tại `SL07B` (kèm Nhóm `ADR-004` & Ràng buộc Vật lý `ADR-010`) | Bảng Giữ Khóa `P2 OFF` |
|---|---:|---:|---|---|
| **`M06`** | `10` | **`+1`** *(lũy kế `9/10`)* | 1. **`AI_Knowledge_Chunks`** (`Nhóm A`, bật `pgvector >= 0.8.0`, cột `embedding_vector vector(1024)` hoặc `halfvec(D) <= 2000`, chỉ mục `idx_ai_knowledge_chunks_hnsw` `m=16, ef_construction=64` `WHERE is_active = true AND archived_at IS NULL`, truy vấn `ef_search=60` + `iterative_scan='relaxed_order'` + RRF `chunk_tsvector`/`pg_trgm`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]`, `DELETE` vật lý ngoài `Legal_Hold`, không có `deleted_at` thừa). | **`1` bảng `P2 OFF`:** `AI_Model_Backtest_Runs` (`ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2 = OFF`). |
| **`M18`** | `11` | **`+2`** *(lũy kế `11/11`)* | 1. **`Platform_Export_Intents`** (`Nhóm A`, `META_CAPI \| GOOGLE_ADS`, `dataset_binding_id`, `dedup_event_id`, `status` gồm `CANCELLED_BY_PRIVACY_OR_INCIDENT`, `MANUAL_RECONCILE_REQUIRED`, ủy quyền `C19-P02` `INV-26` + `C19-P07`); 2. **`Adhoc_Report_Queries`** (`Nhóm A`, `AGENCY`-Only, `query_ast_json` cấm `100%` raw SQL, chạy `api_pool READ ONLY 5000ms`, nối mở khóa `Report_Schedules.adhoc_query_id`). | `0` bảng (`M18` đạt `11/11` bảng; `2` cờ `P2` `MULTITOUCH_ATTRIBUTION_P2` & `CH_EXPORT_SHADOW_P2` giữ `OFF`). |
| **Tổng `SL07B`** | **`21`** *(2 module)* | **`+3` bảng** | Khớp `1:1` mốc `SL07B (Wave 5): +3 bảng` của [RAID.md](../../03-planning/RAID.md) `ASM-SZ-10` & `GM5-08` trên **`1` cụm Managed PG `16` duy nhất**. | Nối vận hành **`M24.Cold_Archive_Partitions`** (`0` DDL mới — dựng ở `SL06+ Hardening`) cho trọn bộ `6` bảng `Nhóm C` lá `ADR-010`. |

#### B. Bảng Đối soát Số học Toàn kho `2` Cột (`SL00 -> SL07B = 300` Wave 1–5 & Bàn giao `SL08 / SL09–11 = 347` Bảng)

| Lát cắt / Pha Triển khai | Cột 1: Mốc Quy hoạch `RAID ASM-SZ-10` | Cột 2: Tổng Hợp Bảng Vật lý Thực tế Toàn Kho (`24/24` Module — Chống Cộng Trùng) |
|---|---|---|
| **`SL00 -> SL05`** | `~136–137` bảng quy hoạch Wave *(chưa đếm riêng mở rộng nội bộ `M16-SL04` & `M08-SL05`)* | **`224` bảng DDL** (`SL00`: `60` [`54` Active + `6` Dormant gồm `M20.Placeholder_Vault`]; `SL01`: `8`; `SL02`: `46` [`22` nền tảng + `24` `M01/M03`]; `SL03`: `27` [`2` `M24` + `12` `M02` + `7` `M13` + `6` `M18`]; `SL04`: `53` [`1` `M24` + `9` `M07` gồm optional + `10` `M08` + `8` `M15` + `8` `M11` + `5` `M12` + `12` `M16`]; `SL05`: `30` [`11` `M09` + `9` `M10` + `7` `M17` + `2` `M08` + `1` `M18`]). |
| **`SL06` (+ `SL05b / Hardening`)** | `+6` bảng Wave 5 (`M04: 6/8`) -> `~142–143` | **`+27` bảng `SL06`** (`6` `M04` + `8` `M16` + `1` `M14` + `4` `M08` + `3` `M17` + `1` `M24 Cold_Archive_Partitions` + `3` `M09 SL05b` + `1` `M10 SL05b`) -> lũy kế **`251` bảng**. |
| **`SL07A`** ([SL07A](SL07A-GROWTH-AI-PILOT.md)) | **`+19` bảng Wave 5** (`M04:+2, M05:+7, M06:+8, M18:+2`) | **`+19` Wave 5** + **`+15` Deferred Wave 1–4** (`14` cốt lõi [`M11:1, M12:3, M15:4, M16:3, M01:2, M02:1`] + `1` `M09` async `Lane 3`) + **`+3` bảng `M03` gated PoC** (`Call_Sessions`, `Agent_Channel_Capacity_States`, `Inbox_Backfill_Reconcile_Jobs`) = **`+37` DDL** (cộng mở runtime `M20.Placeholder_Vault` `0` DDL mới) -> lũy kế **`288` bảng**. |
| **`SL07B` (Hiện hành)** | **`+3` bảng Wave 5** (`M06:+1, M18:+2`) | **`+3` bảng nâng cao Wave 5** (`AI_Knowledge_Chunks`, `Platform_Export_Intents`, `Adhoc_Report_Queries`) -> lũy kế **`291` bảng active/feature-gated tới hết `SL07B`**. |
| **`P2 OFF` (Wave 1–5)** | `5` bảng Wave 5 (`M05:4, M06:1`) | **`9` bảng `P2 OFF` toàn kho Wave 1–5** (`M05:4`, `M06:1`, `M14:1`, `M13:1`, `M11:1`, `M16:1`) -> **Khớp tuyệt đối `291 + 9 = 300` bảng (`22` module Wave 1–5)**. |
| **Bàn giao Wave 6 (`SL08` & `SL09–11`)** | `SL08: +12 M21` & `SL09–11: +35 M22` | [SL08-PARTNER-RESULTS.md](SL08-PARTNER-RESULTS.md) (`+12` bảng `M21` + gom `M05 PORTAL_CLIENT` & `M15 PORTAL_CLIENT_DIRECT`) + [SL09-11-HRM.md](SL09-11-HRM.md) (`+35` bảng `M22`: `23 + 1 + 11`) -> **Tổng toàn kho `300 + 12 + 35 = 347` bảng (`24/24` module, khớp `100%` `RAID ASM-SZ-10`)**. |

### 4.3. Trật tự Migration (`Expand -> Migrate -> Contract`), Màn hình `UX-IA` & Observability

1. **Trật tự Migration PG-First (`migration_owner_role`, `node-pg-migrate` + SQL Policy Linter `ADR-010`):**
   - **Bước 1 — Bật Extension `pgvector >= 0.8.0` & Dựng `M06.AI_Knowledge_Chunks`:** Chạy `CREATE EXTENSION IF NOT EXISTS vector;` (kiểm tra phiên bản `>= 0.8.0` hỗ trợ `hnsw.iterative_scan`); tạo bảng `M06.AI_Knowledge_Chunks` (`Nhóm A`, `FORCE RLS`, cột `embedding_vector vector(1024)` / `halfvec`, cột `chunk_tsvector tsvector`, `is_active`, `archived_at`, `active_legal_hold_ids[]`, `pending_erasure_ledger_ids[]` — không tạo cột `deleted_at`), rồi tạo chỉ mục không khóa ghi:
     `CREATE INDEX CONCURRENTLY idx_ai_knowledge_chunks_hnsw ON ai_knowledge_chunks USING hnsw (embedding_vector vector_cosine_ops) WITH (m = 16, ef_construction = 64) WHERE is_active = true AND archived_at IS NULL;`
     và chỉ mục GIN trên `chunk_tsvector` / `pg_trgm`.
   - **Bước 2 — Dựng `M18.Platform_Export_Intents` & `M18.Adhoc_Report_Queries`:** Tạo `Platform_Export_Intents` (kèm `UNIQUE (tenant_id, workspace_id, dedup_event_id)` chống đếm đôi Pixel `E05` & Composite FK `INV-13` sang `Outcome_Events`); tạo `Adhoc_Report_Queries` (`Nhóm A`, `AGENCY`-Only `FORCE RLS`).
   - **Bước 3 — Mở rộng `Report_Schedules.adhoc_query_id` & Nối `Cold_Archive_Partitions`:** Gỡ ràng buộc `CHECK (adhoc_query_id IS NULL)` của `SL07A` sang Composite FK tùy chọn trỏ `M18.Adhoc_Report_Queries(tenant_id, workspace_id, id)`; đăng ký đầy đủ `6` bảng `Nhóm C` lá (`Audit_Logs`, `Metric_Facts`, `Message_Status_Events`, `Email_Delivery_Events`, `AI_Usage_And_Quota_Ledger`, `AI_Evaluations_And_Guard_Events`) vào bảng điều phối `M24.Cold_Archive_Partitions` (`DETACH PARTITION CONCURRENTLY`, giữ Hot Tier tối thiểu `24` tháng cho `4` bảng kiểm toán/BI/AI).
2. **Màn hình Lõi `UX-IA` mở rộng tại `SL07B` ([UX-IA-DESIGN-SYSTEM.md](../../01-architecture/UX-IA-DESIGN-SYSTEM.md)):**
   - **Shell 1 `/app/*` (`AGENCY`):** Bổ sung thẻ `Citations & Grounding Sources` trong `AI Copilot Drawer` (`/app/pipeline`, `/app/inbox` — hiển thị rõ `INSUFFICIENT_GROUNDING_SOURCES` khi thiếu nguồn); tại `/app/reports` mở tab **`Closed-Loop Ads Export Console`** (`M18-F07` — tách cột `DEAL_WON` vs `CASH_COLLECTED` và cột `PROVIDER_ACCEPTED` vs `MATCHED_ATTRIBUTED`, hàng đợi đỏ `MANUAL_RECONCILE_REQUIRED`) và tab **`Safe AST Ad-hoc Builder`** (`M18-F09` — bộ chọn Metric/Dimension trực quan không có ô nhập SQL, nút `Save Query` gọi `C18-P07` và gắn vào `Report_Schedules`).
   - **Shell 2 `/portal/*` (`CLIENT`):** Tiếp tục chặn cứng **`404`** toàn bộ `M06` RAG, `M18-F07` Ads Export và `M18-F09` Ad-hoc Builder (ẩn `100%` khỏi DOM).
   - **Shell 3 `/ops/*` (`SYSTEM`):** Bổ sung bảng giám sát chỉ mục `pgvector HNSW`, tiến độ `Cold_Archive_Partitions` (`DETACH` + manifest `SHA-256` + khóa `Legal_Hold`), và tỷ lệ `C19-P07` hủy pre-socket cho `M18`.
3. **Observability & Cảnh báo Khẩn (`NFR11` sạch PII):**
   - `m06_rag_query_latency_ms` (`p95`), `m06_rag_insufficient_grounding_total`, `m06_rag_erasure_physical_delete_total`, `m18_ads_export_privacy_denied_total`, `m18_ads_export_cancelled_pre_socket_total`, `m18_ads_export_unknown_outcome_count`, `m18_adhoc_query_timeout_5000ms_total`, `m24_cold_archive_detach_blocked_by_hold_total`.

---

## 5. Chuyển đổi Vận hành (Cutover), Kịch bản Day-in-the-Life UAT & Quay lui Nghiệp vụ (Business Rollback)

### 5.1. Kế hoạch Nạp Chỉ mục RAG, PoC Meta/Google & Kiểm chứng Ad-hoc Dry-Run

1. **Nạp Chỉ mục Ban đầu `AI_Knowledge_Chunks` (`Lane 3`):** Chạy job backfill `M06` trên `worker_lane3_pool` (tôn trọng Backpressure hạ concurrency xuống `25%` khi `Lane 1 > 500ms`, `ADR-010`) để chunk hóa và sinh embedding cho kho bài học sạch `M15.Learning_Items` đã tích lũy từ [SL07A](SL07A-GROWTH-AI-PILOT.md). Áp bộ lọc danh sách cấm tuyệt đối `0` bản ghi từ `M22` HRM và `0` bảng giá vốn/biên lợi nhuận `BOPLA` trước khi mở cờ `ENABLE_M06_RAG_KNOWLEDGE_P1 = ON`.
2. **Cổng PoC `GAP-M18-03` & `TIA 60 ngày` (`GAP-M20-07`) cho `Platform_Export_Intents`:** Trước khi bật `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1 = ON`, bắt buộc chạy thử trên tài khoản sandbox của `META_CAPI` và `GOOGLE_ADS` xác minh (a) hash chuẩn hóa PII theo chuẩn provider, (b) `dedup_event_id` khớp Pixel (`E05`), (c) tách đúng sự kiện `DEAL_WON` vs `CASH_COLLECTED`, và (d) Pháp chế ký duyệt hồ sơ `TIA 60 ngày` bổ sung phạm vi `M18_CLOSED_LOOP_ADS_EXPORT`.
3. **Kiểm tải `api_pool READ ONLY (5000ms)` cho `Adhoc_Report_Queries`:** Chạy shadow test `20` mẫu truy vấn AST phức tạp nhất trong bộ KPI `M18` trên bản sao dữ liệu staging xác nhận không vượt `5000ms` và không ảnh hưởng `p95` giao dịch `api_pool` của Inbox/Pipeline.

### 5.2. Kịch bản Nghiệm thu Liên phòng ban (`Day-in-the-Life Business UAT` — `SL07B-UAT01..03`)

1. **`SL07B-UAT01` — Hybrid RAG `pgvector HNSW` Lọc Quyền `2` Lớp, Thu hồi Quyền Tức thì & Xóa Vật lý PII (`Sales -> AI Owner -> Privacy`):**
   - *Diễn biến:* `Sales A` (thuộc Workspace chi nhánh 1) và `Sales B` (không có quyền truy cập dự án X) cùng đặt câu hỏi nghiệp vụ vào `C06-P06`. Kiểm chứng PostgreSQL thực thi `SET LOCAL hnsw.ef_search = 60` + `iterative_scan = 'relaxed_order'` + RRF `chunk_tsvector`: `Sales A` nhận câu trả lời kèm `citations[]` trỏ đúng `M15.Learning_Items` & `source_version_sha256`; `Sales B` nhận `INSUFFICIENT_GROUNDING_SOURCES` (`0` `hidden_count`, `0` rò dữ liệu). Tiếp theo thu hồi quyền `Sales A` trên dự án X (tăng `permission_version`) -> truy vấn lại lập tức bị hậu kiểm sống `C14.EvaluateAccessDecision` chặn. Cuối cùng kích hoạt `M20.SubjectErasureExecuted` trên một chủ thể có mặt trong chunk (không có `Legal_Hold`) -> xác minh bản ghi bị **`DELETE` vật lý** khỏi `AI_Knowledge_Chunks` (`0` còn trong kết quả HNSW).
   - *Tiêu chí ký nhận:* `0` rò tri thức chéo quyền; `0` nguồn `M22`/BOPLA trong chỉ mục; `0` câu trả lời không có `citations[]`.
2. **`SL07B-UAT02` — Xuất Closed-Loop Ads `META_CAPI / GOOGLE_ADS`: Khóa `MARKETING_PROMO`, Chặn Lệch Workspace & Hủy Pre-Socket `C19-P07` (`Marketing -> BI -> Privacy`):**
   - *Diễn biến:* Thử xếp hàng `Platform_Export_Intents` với `dataset_binding` của Workspace khác -> bị chặn `422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH`. Thử đẩy một Deal `Won` chưa thu tiền với nhãn `PAID` -> bị chặn vì tách cứng `DEAL_WON != CASH_COLLECTED`. Xếp hàng hợp lệ một khoản `CASH_COLLECTED` cho Contact có consent `MARKETING_PROMO` -> qua `C20-P01` + `C20-P02` sang `C19-P02` (`dedup_event_id` tất định); ngay trước khi worker mở socket (`http_attempted_at IS NULL`), khách rút đồng thuận phát `M20.EndpointSuppressed` -> kiểm chứng `M18` gọi ngay `C19-P07 (caller_module = 'M18')` hủy pre-socket và chuyển `Platform_Export_Intents` sang `CANCELLED_BY_PRIVACY_OR_INCIDENT`. Với ca đã gửi thành công `HTTP 200`, UI hiển thị rõ `PROVIDER_ACCEPTED` tách biệt khỏi `MATCHED_ATTRIBUTED`; ca hoàn tiền trên kênh không hỗ trợ hồi tố đánh dấu `MANUAL_RECONCILE_REQUIRED`.
   - *Tiêu chí ký nhận:* `0` gửi dữ liệu khi thiếu `MARKETING_PROMO` hoặc `TIA`; `0` rò dataset chéo workspace; `100%` hủy pre-socket kịp thời.
3. **`SL07B-UAT03` — Safe AST Ad-hoc Query Builder (`READ ONLY 5000ms`), Lịch Xuất `INV-24` & `Cold_Archive_Partitions` (`BI Analyst -> CFO -> SRE -> Privacy`):**
   - *Diễn biến:* `BI Analyst` tạo truy vấn Ad-hoc hợp lệ qua `C18-P07 (SAVE_OR_ARCHIVE_ADHOC_QUERY)` và chạy `C18-P04 (ADHOC_AST_EXECUTION)` xác nhận thực thi trên `api_pool READ ONLY (5000ms)`. Thử chèn chuỗi SQL thô `"; DROP TABLE ..."` -> bị chặn `422 RAW_SQL_EXPRESSION_FORBIDDEN`; thử ghép grain `M21` với `M02` hoặc `SUM` `Retainer MRR` (`NON_ADDITIVE_SNAPSHOT`) -> bị chặn `422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE` (giữ `100%` `Draft`). Gắn `adhoc_query_id` vào `Report_Schedules` -> xuất file đi đúng chuỗi `INV-24` (`M23-F07 -> M24-F08 -> C23-P05 EXPORT_BUNDLE -> SEC03`). Ở phía vận hành, `SRE` chạy thử `M24-F08 Cold_Archive_Partitions` trên phân vùng tháng cũ của `M06.AI_Usage_And_Quota_Ledger`: khi còn `Legal_Hold` bị chặn `Fail-Closed`; sau khi sạch Hold & `Deletion_Ledger`, chạy `DETACH PARTITION CONCURRENTLY` xuất `Parquet / JSONL.zst` mã hóa KMS kèm manifest `SHA-256`.
   - *Tiêu chí ký nhận:* `0` raw SQL; `0` treo DB quá `5000ms`; `0` detach phân vùng khi còn `Legal_Hold`; hoàn tất đối soát `300` bảng Wave 1–5 sẵn sàng bàn giao `SL08`.

### 5.3. Kế hoạch Quay lui Nghiệp vụ Phi Hủy Dữ liệu (`Business Rollback` & `DR Startup Fence`)

1. **Tắt Độc lập Từng Cờ `SL07B` không Ảnh hưởng `SL07A` (`INV-15`, `ADR-004`):** Khi cần quay lui, hạ riêng từng cờ trong `3` cờ của `SL07B` (`ENABLE_M06_RAG_KNOWLEDGE_P1 = OFF`, `ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1 = OFF`, `ENABLE_M18_ADHOC_QUERY_BUILDER_P1 = OFF`) qua `M23-F09` — toàn bộ `SL07A` (`RULE_V1`, Pilot STT/Draft, Attribution, `Report_Schedules` chuẩn `adhoc_query_id = NULL`) tiếp tục vận hành bình thường. Khi tắt `CLOSED_LOOP_ADS_EXPORT_P1`, gọi ngay `C19-P07 (caller_module = 'M18')` hủy toàn bộ `Platform_Export_Intents` đang chờ pre-socket (`http_attempted_at IS NULL`); **tuyệt đối không `DROP` hay sửa ngược các phân vùng `Nhóm C` đã archive**.
2. **Hàng rào `Post-Restore DR Startup Fence` `5` Bước (`ADR-007`, `INT26`, `GM5-06`):** Sau mọi PITR restore, thực thi tuần tự đủ `5` bước bắt buộc: (1) Giữ cứng `MAINTENANCE_COMPLIANCE_LOCK = true` (`503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`), đóng băng toàn bộ `3` làn Queue (job index RAG, Ads export `M19`, `Cold_Archive_Partitions`), Schedulers và Sessions; (2) Chạy `M14` Security Reconciliation (`PITR #6`) & nhảy cóc `acl_epoch` (ép phiên client nhận `401` xóa sạch cache); (3) Chạy `M20.VerifyPostRestoreComplianceGate` để **(a) `DELETE` vật lý lại toàn bộ `AI_Knowledge_Chunks` chứa chủ thể trong `Deletion_Ledger` (ngoài `Legal_Hold`)** chống hồi sinh PII sau restore, và **(b) gọi `C19-P07 (caller_module = 'M18')` hủy pre-socket mọi `Platform_Export_Intents` thuộc chủ thể đã rút consent trong cửa sổ `RPO`**; (4) Chỉ mở replay `M23-F12` khi `pending_reapply_count == 0` và xác nhận `0` phân vùng lạnh đang treo detach; (5) Ghi `M23.Backup_Drill_Logs` trước khi gỡ khóa.

---

## 6. Test Applicability Matrix & Kịch bản Kiểm chứng (`Not Run`)

> **Tuyên bố Trạng thái Trung thực (`Documentation-Only`, `INV-16`, `INV-28`):** Chưa có mã nguồn ứng dụng hay test runner chạy thật; toàn bộ bảng dưới đây giữ **`Build = N/A (Docs-Only)`**, **`Actual = Not Run / No Repo`** và **`Status / Evidence = Not Run`**. Mọi kịch bản tranh chấp tách bạch rõ ca `200 OK` khỏi ca xung đột `409 Conflict`.

### 6.1. Ma trận Ánh xạ Kiểm thử Kế thừa Từ `M06`, `M18` & `M24-F08`

| Nhóm / Module | Phạm vi Mã Test Kế thừa (Đúng Namespace Nguồn) | Tóm tắt Trọng tâm Kiểm chứng trong `SL07B` | Build / Actual | Status / Evidence |
|---|---|---|---|---|
| **`M06` + `C06`** (RAG `SL07B` — `M06-F05`) | `M06-T01` *(nhánh RAG)*, `M06-T02`, `M06-T08`, `M06-T09`, `M06-T12`, `M06-T16` *(Erasure `R6`)*, `M06-T17` *(DR)*, `M06-T18..M06-T20`; `C06-CT01` *(nhánh RAG)*, `C06-CT02`, `C06-CT09`, `C06-CT10`, `C06-CT13`, `C06-CT15` *(Erasure `R6`)*, `C06-CT16..C06-CT18` | `AI_Knowledge_Chunks` `pgvector >= 0.8.0 HNSW` (`m=16, ef_construction=64, ef_search=60, iterative_scan='relaxed_order'`), RRF `chunk_tsvector`/`pg_trgm`, lọc quyền sống `2` lớp `C14`, `citations[]` / `INSUFFICIENT_GROUNDING_SOURCES`, cấm `M22`/BOPLA/`PORTAL_CLIENT`, `DELETE` vật lý ngoài `Legal_Hold` & DR Restore | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **`M18` + `C18`** (Ads Export & Ad-hoc) | `M18-T10`, `M18-T11` *(nhánh `adhoc_query_id != NULL`)*, `M18-T14`, `M18-T15`, `M18-T19`, `M18-T20`; `C18-CT11`, `C18-CT12`, `C18-CT15`, `C18-CT18A`, `C18-CT18B` | `Platform_Export_Intents` (`META_CAPI \| GOOGLE_ADS`, `INT18` workspace lock, `C20-P01 MARKETING_PROMO` + `C20-P02`, `C19-P02` `INV-26` + `C19-P07` `CANCELLED_BY_PRIVACY_OR_INCIDENT`, `DEAL_WON != CASH_COLLECTED`, `PROVIDER_ACCEPTED != MATCHED_ATTRIBUTED`); `Adhoc_Report_Queries` (`C18-P07` vs `C18-P04 READ ONLY 5000ms`, AST cấm raw SQL & lệch grain `INV-18`, nối `Report_Schedules` qua `INV-24`) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| **`M24-F08` & Hạ tầng** | `PF-T08`, `PF-T11`, `S-T08`, `M14-AC01..03` | `Cold_Archive_Partitions` (`DETACH PARTITION CONCURRENTLY` cho `6` bảng `Nhóm C` lá gồm `2` bảng AI `M06`), chặn `Fail-Closed` khi còn `Legal_Hold` / `Deletion_Ledger`, cấm Bulk `M24-F03` trên `M06`/`M18`, `DR 5-step Fence` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |

### 6.2. Ma trận Ca Kiểm chứng Dẫn xuất Tích hợp Lát cắt (`SL07B-T01..T12` & `SL07B-UAT01..03` — `INV-26/27/28`)

| Mã Test | Mục tiêu & Kịch bản Tích hợp Liên Module (`SL07B`) | Kết quả Kỳ vọng Bắt buộc (Tách `200 OK` vs `409/403/422` theo `INV-28`) | Build / Actual | Status / Evidence |
|---|---|---|---|---|
| `SL07B-T01` | `M06` Extension `pgvector >= 0.8.0 HNSW` & Tiền điều kiện `M15.Learning_Items`: (A) Bật `ENABLE_M06_RAG_KNOWLEDGE_P1` khi `ENABLE_M15_LEARNING_LIBRARY_P1 = OFF`; (B) Khi đủ `M15.Learning_Items` sạch, chạy `C06-P06` với `SET LOCAL hnsw.ef_search = 60` + `iterative_scan = 'relaxed_order'` + RRF `chunk_tsvector`/`pg_trgm` | (A) Bị chặn `422 AI_CAPABILITY_DISABLED` (thiếu nguồn `M15`); (B) `200 OK` dùng đúng chỉ mục bán phần `idx_ai_knowledge_chunks_hnsw (m=16, ef_construction=64)` và trả đủ `citations[]` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T02` | `M06` Lọc Quyền Sống `2` Lớp (`FORCE RLS` + `C14`) & `INSUFFICIENT_GROUNDING_SOURCES`: (A) Người dùng hết quyền sau khi tăng `permission_version` truy vấn chunk dự án cũ; (B) Người dùng có `0` chunk hợp quyền; (C) `PORTAL_CLIENT` gọi `C06-P06` | (A) Hậu kiểm sống `C14.EvaluateAccessDecision` loại sạch chunk đã thu hồi; (B) Trả `INSUFFICIENT_GROUNDING_SOURCES` (`0` `hidden_count`, `0` bịa nguồn); (C) Trả cứng **`404 RESOURCE_NOT_FOUND_OR_DENIED`** | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T03` | `M06` Cấm Lập Chỉ mục `M22` HRM & Giá vốn `BOPLA`: Đẩy sự kiện chứa hồ sơ lương/nghỉ phép `M22` hoặc `cost_rate_snapshot_json` (`BOPLA`) vào pipeline chunking `AI_Knowledge_Chunks` | Bị chặn cứng **`403 AI_TOOL_ACTION_FORBIDDEN` / `422 PROHIBITED_DATA_CLASS_INCLUDED`**, `0` hàng ghi vào `AI_Knowledge_Chunks`, ghi vết vào `AI_Evaluations_And_Guard_Events` (`Nhóm C`) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T04` | `M06` Xóa Vật lý PII & Thu hồi trên `AI_Knowledge_Chunks` (`GM5-06`, `ADR-007`): (A) Nhận `M20.SubjectErasureExecuted` khi `cardinality(active_legal_hold_ids) = 0`; (B) Khi còn `Legal_Hold`, sau đó gỡ Hold; (C) Tài liệu gốc bị supersede/revoke | (A) Chạy **`DELETE` vật lý** trên `Lane 3`, `0` hàng còn tồn tại trong HNSW; (B) Đặt ngay `is_active = false, archived_at = now()` & xếp `pending_erasure_ledger_ids[]`, tự `DELETE` vật lý khi gỡ Hold; (C) Đặt `is_active = false, archived_at = now()` (không có cột `deleted_at`) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T05` | `M18-F07` Cổng `INT18` Workspace Binding & `C20-P01 (MARKETING_PROMO)` / `C20-P02 (TIA 60 ngày)`: (A) Gọi `C18-P06 (ENQUEUE_OUTCOME_EXPORT)` với `dataset_binding` lệch `workspace_id`; (B) Contact thiếu consent `MARKETING_PROMO` hoặc thiếu `TIA 60 ngày` (`GAP-M20-07`); (C) Đủ điều kiện đẩy `META_CAPI / GOOGLE_ADS` | (A) Chặn `422 CROSS_WORKSPACE_DATASET_BINDING_MISMATCH`; (B) Chặn `422 PRIVACY_TRANSFER_DENIED` / `422 VENDOR_TRANSFER_POLICY_BLOCKED`; (C) `200 OK` tạo `Platform_Export_Intents` kèm `dedup_event_id` tất định & ghi `C19-P02 (m18_closed_loop_conversion)` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T06` | `M18-F07` Hủy Pre-Socket `C19-P07`, Tách `DEAL_WON != CASH_COLLECTED` & `INV-26` `UNKNOWN_OUTCOME`: (A) Nhận `M20.EndpointSuppressed / SubjectErasureExecuted / DataIncidentEscalated` khi `http_attempted_at IS NULL`; (B) Deal `Won` chưa thu tiền đòi xuất nhãn `PAID`; (C) Worker mất kết nối sau `http_attempted_at IS NOT NULL` & hoàn tiền không hỗ trợ hồi tố | (A) Gọi `C19-P07 (caller_module = 'M18')` hủy pre-socket chuyển **`CANCELLED_BY_PRIVACY_OR_INCIDENT`**; (B) Chặn cứng `422` tách `DEAL_WON != CASH_COLLECTED`; (C) Reaper giữ **`UNKNOWN_OUTCOME`** (cấm retry mù `INV-26`), `PROVIDER_ACCEPTED` tách khỏi `MATCHED_ATTRIBUTED`, refund đánh dấu `MANUAL_RECONCILE_REQUIRED` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T07` | `M18-F07` Idempotency & Tranh chấp Phiên bản (`INV-28`): (A) Gọi lặp `C18-P06` cùng `(idempotency_key, request_hash)`; (B) Gọi cùng `idempotency_key` nhưng đổi `dataset_binding_id` / `request_hash` | (A) Trả **`200 OK`** (`idempotent_replay = true`, `0` phát trùng `dedup_event_id`); (B) Trả **`409 IDEMPOTENCY_PAYLOAD_CONFLICT`** (giữ `Draft`) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T08` | `M18-F09` Tách `C18-P07` vs `C18-P04`, Cấm Raw SQL & Lệch Grain (`INV-18`): (A) Lưu AST hợp lệ qua `C18-P07 (SAVE_OR_ARCHIVE_ADHOC_QUERY)` và thực thi qua `C18-P04 (ADHOC_AST_EXECUTION)`; (B) Gửi biểu thức raw SQL hoặc trộn grain `M21` với `M02` / `SUM` `NON_ADDITIVE_SNAPSHOT`; (C) `PORTAL_CLIENT` gọi `C18-P04/P07` | (A) `200 OK` đúng chuẩn `KPI_Definitions`; (B) Chặn `422 RAW_SQL_EXPRESSION_FORBIDDEN` & `422 INCOMPATIBLE_METRIC_GRAIN_OR_SCOPE` (giữ `Draft`); (C) Trả cứng **`404 RESOURCE_NOT_FOUND_OR_DENIED`** | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T09` | `M18-F09` Cô lập `api_pool READ ONLY (5000ms)` (`ADR-010`) & Tranh chấp `expected_row_version` (`INV-28`): (A) Thực thi truy vấn AST vượt `5000ms` hoặc thử thực hiện lệnh ghi qua kết nối `C18-P04`; (B) Lưu cập nhật `Adhoc_Report_Queries` đúng `expected_row_version` vs lệnh song song lệch version | (A) PostgreSQL ngắt an toàn đúng `5000ms` và từ chối mọi thao tác ghi trên phiên `READ ONLY`; (B) Lệnh 1 đạt **`200 OK`**, lệnh 2 trả **`409 STALE_ROW_VERSION`** (giữ `100%` `Draft` AST) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T10` | `M18-F10` Mở khóa `Report_Schedules.adhoc_query_id` qua Chuỗi `INV-24`: Gắn `adhoc_query_id` đã lưu vào `Report_Schedules`, thực thi kỳ chạy có công thức `=HYPERLINK(...)` và số âm `-5000000` | Chặn tự duyệt `403` (`TEAM`), trung hòa CSV/Unicode formula giữ nguyên số âm `Decimal`, đi đúng chuỗi `M23-F07 -> M24-F08 -> C23-P05 (EXPORT_BUNDLE) -> SEC03` (`0` raw S3 URL) | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T11` | `M24-F08` `Cold_Archive_Partitions` cho `6` Bảng `Nhóm C` Lá (`ADR-010`): (A) Chạy `DETACH PARTITION CONCURRENTLY` trên phân vùng tháng cũ của `M06.AI_Usage_And_Quota_Ledger` & `M18.Metric_Facts` khi còn `Legal_Hold` / `Deletion_Ledger`; (B) Khi sạch Hold & `Retention_Policies = ACTIVE` | (A) Chặn cứng **`Fail-Closed`** (`0` detach); (B) `DETACH PARTITION CONCURRENTLY` không chặn ghi phân vùng tháng hiện hành, xuất `Parquet / JSONL.zst` mã hóa KMS kèm manifest `SHA-256` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-T12` | `Feature Flag Closure` (`RV20`), Cấm Bulk `M24-F03` (`INV-25`) & `DR 5-step Fence` (`ADR-007`): (A) Gọi `AI_Model_Backtest_Runs`, `MULTITOUCH_ATTRIBUTION_P2`, `CH_EXPORT_SHADOW_P2` và gửi Bulk `M24-F03` vào `M06/M18`; (B) Phục hồi DB hậu DR dưới `MAINTENANCE_COMPLIANCE_LOCK` | (A) Toàn bộ `P2 OFF` trả `422`, Bulk trả `403 BULK_ACTION_FORBIDDEN_FOR_SENSITIVE_DOMAIN`; (B) Khóa `503 MAINTENANCE_COMPLIANCE_LOCK_ACTIVE`, `M20` Verify Restore xóa vật lý lại các chunk PII trên `AI_Knowledge_Chunks` và gọi `C19-P07` hủy pre-socket các export đã rút consent trong cửa sổ `RPO` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-UAT01` | Day-in-the-Life UAT #1: Hybrid RAG `pgvector HNSW` lọc quyền sống `2` lớp, `INSUFFICIENT_GROUNDING_SOURCES` & `DELETE` vật lý PII | `0` rò tri thức chéo quyền, `0` nguồn `M22`/BOPLA, `0` hồi sinh chunk sau Erasure | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-UAT02` | Day-in-the-Life UAT #2: Closed-Loop Ads Export `META_CAPI / GOOGLE_ADS` khóa `MARKETING_PROMO`, `INT18` & hủy pre-socket `C19-P07` | `0` gửi thiếu consent/TIA, tách rạch `DEAL_WON != CASH_COLLECTED` & `ACCEPTED != MATCHED` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |
| `SL07B-UAT03` | Day-in-the-Life UAT #3: Safe AST Ad-hoc `READ ONLY (5000ms)` $\rightarrow$ `Report_Schedules.adhoc_query_id` `INV-24` $\rightarrow$ `Cold_Archive_Partitions` | `0` raw SQL, `0` quá tải DB, `0` detach khi còn Hold, chốt `300` bảng Wave 1–5 sẵn sàng `SL08` | `N/A (Docs-Only)` / `Not Run / No Repo` | `Not Run` |

---

## 7. Danh sách Gate Sẵn sàng (`Ready / Exit Criteria`) & Blocking Gaps

### 7.1. Tiêu chí Sẵn sàng Chuyển Sang Code (`Stage-Gate SL07B Entry`) & Nghiệm thu (`Exit`)

1. **Đã khóa về mặt Thiết kế (`Design Blocker = 0`):** Toàn bộ đặc tả `M06/C06`, `M18/C18`, `M19/C19`, `M20/C20`, `M24/C24` đã khóa `Reviewed` / `Reviewed (Conditional)`; cấu hình vật lý **`pgvector >= 0.8.0 HNSW` (`m=16, ef_construction=64, ef_search=60, iterative_scan='relaxed_order'`)**, **`api_pool READ ONLY (5000ms)`** và **`6` bảng `Nhóm C` Monthly `RANGE` Partition + `Cold_Archive_Partitions`** đã đóng dứt điểm tại [ADR-010](../../01-architecture/decisions/ADR-010-PHYSICAL-ENGINEERING-BLUEPRINT.md).
2. **Điều kiện Mở khóa Triển khai & Go-Live `SL07B`:**
   - Đạt `Exit` toàn phần tại [SL07A-GROWTH-AI-PILOT.md](SL07A-GROWTH-AI-PILOT.md) (đặc biệt `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` kèm kho bài học sạch `M15.Learning_Items`, `M20.Placeholder_Vault` ổn định, và `M24.Cold_Archive_Partitions` sẵn sàng từ `SL06+ Hardening`).
   - Có phê duyệt chuyển khỏi `Documentation-Only` (`[OPEN-GAP: GAP-01]`), DDL vật lý + kiểm thử ứng dụng (`[OPEN-GAP: GAP-04, GAP-10]`), hoàn tất PoC Meta CAPI / Google Ads (`[OPEN-GAP: GAP-M18-03]`), chốt `O07 = ACTIVE` (`[OPEN-GAP: O07]`) và hồ sơ **`TIA 60 ngày` + `ZDR`** (`[OPEN-GAP: GAP-M20-07]`).
   - Vượt `100%` bài kiểm thử `SL07B-T01..T12`, `SL07B-UAT01..03`, xác nhận đối soát tròn **`300` bảng Wave 1–5 (`291` active/gated + `9` `P2 OFF`)** và diễn tập `Business Rollback` + `DR Startup Fence` (gồm xóa vật lý lại `AI_Knowledge_Chunks` và hủy pre-socket `C19-P07`) trước khi chuyển giao sang [SL08](SL08-PARTNER-RESULTS.md) & [SL09–11](SL09-11-HRM.md).

### 7.2. Bảng Blocking Gaps Đang Mở của `SL07B` (Khớp `1:1` [GAPS.md](../../03-planning/GAPS.md) & [Phiếu hỏi Luồng C v5](../../03-planning/gates/wave3-finance-legal-questionnaire-20261118.md))

| Nhóm Miền | Mã `[OPEN-GAP]` Đăng ký tại `GAPS.md` | Tham số / Chính sách Còn mở & Hành vi `Fail-Closed / Safe Default` tại `SL07B` | Mức Chặn & Người Quyết định |
|---|---|---|---|
| **Nền tảng & Chuyển giai đoạn** | `[OPEN-GAP: GAP-01, GAP-04, GAP-10, GAP-12, GAP-17]` | Phê duyệt chuyển khỏi `Documentation-Only` (`GAP-01`), chốt DDL vật lý & bộ test (`GAP-04`, `GAP-10`), ngân sách/`RPO/RTO` DR CRM lõi (`GAP-12`), ngưỡng cảnh báo DLP khi xuất truy vấn Ad-hoc (`GAP-17`). | Chặn Code/Go-Live — Chủ dự án + Tech Lead + Security |
| **RAG `M06` & Nguồn Bài học `M15`** | `[OPEN-GAP: GAP-M06-01, GAP-M06-03, GAP-M15-03]` | Ngân sách embedding/token & Circuit Breaker (`GAP-M06-01`), đủ kho bài học sạch `M15.Learning_Items` dưới `ENABLE_M15_LEARNING_LIBRARY_P1 = ON` (cấu hình HNSW vật lý đã đóng tại `ADR-010`, giữ `AI_Model_Backtest_Runs` `P2 OFF` — `GAP-M06-03`, `GAP-M15-03`). | Chặn bật `ENABLE_M06_RAG_KNOWLEDGE_P1` — AI Owner + CMO + Delivery Lead |
| **Closed-Loop Ads Export & Ad-hoc `M18`** | `[OPEN-GAP: O07, GAP-M18-02, GAP-M18-03]` | Chính sách attribution & cửa sổ quy đổi (`O07` — khóa `422 ATTRIBUTION_POLICY_DRAFT_FAIL_CLOSED`), `k-anonymity >= 5` HR trên mọi truy vấn Ad-hoc (`GAP-M18-02`), hoàn tất PoC adapter `META_CAPI / GOOGLE_ADS` và giữ khóa `ENABLE_M18_CH_EXPORT_SHADOW_P2 = OFF` (`GAP-M18-03`). | `Luồng C v5` + PoC (Chặn `SL07B` Ads Export) — CMO + BI Lead + Integration Owner |
| **Chuyển dữ liệu Xuyên biên giới & Lưu trữ `M20`** | `[OPEN-GAP: GAP-M20-02, GAP-M20-06, GAP-M20-07]` | Chính sách `Retention_Policies = ACTIVE` cho vòng đời `Cold_Archive_Partitions` (`GAP-M20-02` — chặn `DETACH` khi còn `DRAFT`/Hold), TTL `Placeholder_Vault <= 24h` (`GAP-M20-06`), allowlist `ZDR` & hồ sơ **`TIA 60 ngày`** theo **`Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP`** cho cả LLM/Embedding lẫn `M18_CLOSED_LOOP_ADS_EXPORT` (`GAP-M20-07` — chặn `VENDOR_TRANSFER_POLICY_BLOCKED`). | `Luồng C v5` (Chặn AI RAG / Ads Export ngoài VN & Auto-Archive) — Pháp chế + Privacy Owner + AI Owner |
