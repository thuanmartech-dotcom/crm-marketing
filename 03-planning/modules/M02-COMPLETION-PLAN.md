# M02 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Kế hoạch điều phối thực thi đặc tả cho `M02` theo [MODULE-COMPLETION-PLAN.md](../templates/MODULE-COMPLETION-PLAN.md) và [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md). Đây là **kế hoạch điều phối**, không thay thế [Master v1.9](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và chỉ mở Pha 2–4 sau khi `M01` và `M03` khép dứt điểm theo kỷ luật *"1 module / 1 phiên sạch"*.

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M02` — `Quản trị Lead & Phễu Bán hàng` *(Leads, Deals, Lead_Transitions, Deal_Stage_History, Assignment, Qualification, Activities tách biệt khỏi Tasks/My Work, Next_Action Projection & Deal Won Handoff)*
- **Kế hoạch Wave chủ quản:** [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md) *(Module số `3` trong chuỗi `M01 → M03 → M02 → M13`)*
- **Gói ngữ cảnh Protocol v2:** `C:\Users\SONY\.gemini\antigravity\brain\4fd239fc-4313-4a02-901a-b5cfbbba19e8\scratch\context-M02.md` *(đã tái sinh & kiểm `--verify-packet`: `context_valid: true`, `issues: []` tại Bước A ngày `2026-11-18`; `token_telemetry: UNKNOWN`)*
- **Trạng thái hoàn thành đặc tả:** `Reviewed` *(Đã hoàn tất Pha 0–4, chốt `A1..A5` & `GM-01/03/04/05/07/09A/09B` theo `DEC-20261118-WAVE1-2-GRILL-ME`, đóng & archive [CR-20261117-M02-PIPELINE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md), bổ sung đủ `UF-M02-01..04`, `5` chuẩn BA v2, xóa sạch thẻ `<br/>` trong Mermaid & gỡ miễn trừ checker; Chủ dự án phê duyệt nâng `Reviewed` toàn Wave 2 ngày `2026-11-18`; `application_tests: Not Run`)*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). Tuyệt đối không tự chốt định nghĩa KPI `O01` (`50 khách/tháng` / `lead unique`) hay soạn thay `M07/M08` (Wave 3).

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`18` owned IDs — `requirements.json`):** `BR01`, `FR04`, `FR05`, `FR06`, `M02-F01`, `M02-F02`, `M02-F03`, `M02-F04`, `M02-F05`, `M02-F06`, `M02-F07`, `M02-AC01`, `M02-AC02`, `M02-AC03`, `M02-AC04`, `UC01`, `UC02`, `UC03`.
- **Nhóm `missing_owner` liên quan cần quét truy vết (`28` IDs — `GAP-03`):** `CMO-U01`, `CMO-U02`, `CMO-U03`, `CMO-U04`, `CR01`, `CR03`, `CX-U01`, `INT01`, `INT03`, `INT18`, `O01`, `O04`, `O08`, `OC09`, `OC18`, `RV01`, `RV02`, `RV14`, `RV18`, `U01`, `U03`, `U04`, `U05`, `WF-U01`, `WF-U03`, `WF-U05`, `WF03`, `WF05`.
- **Mục & Dải dòng Master v1.9:**
  - `3.2 Quản trị lead và phễu bán hàng` (`FR04–06`, `ĐẶC TẢ MODULE M02`): `L483–L548`
  - `3.5.2 FR12 Lead scoring & gợi ý hành động`: `L718–L729` *(phối hợp AI ranh giới `M06` không tự sửa state)*
  - `4.1 UC01`, `4.2 UC02`, `4.3 UC03`: `L2079–L2121`
  - `5.2 Bảng Leads`, `5.5 Bảng Deals`, `5.7 Bảng Activities`: `L2554–L2576`, `L2608–L2670`
  - `9.x Nghiệm thu` (`U01..05`, `WF03/05`, `CMO-U01..04`, `RV01/02/14/18`): `L3544–L3797`
- **ADR & Contract đầu vào bắt buộc:** `ADR-001..008`, `ADR-009` (ràng buộc `M16.Tasks` vs `M02.Activities` & projection `next_action_at`), `C14` (`WORKHANDOVER_ASSIGNED` gồm bucket `LEAD` & `DEAL`), `C16` (`CreateLinkedTask`, `TaskCompleted` đồng bộ `next_action_at`), `C19` (intake form/webhook `source_id`), `C20` (consent marketing/gọi & erasure), `C23` (`M23-F10 System_Calendars` cho `U03` SLA ngoài giờ & `M23-F11` Shared Dictionaries Won/Lost/Hold reasons), `C24` (`M24-F03 Bulk` & `M24-F06 My Work`), **`C01` (`M01`)** và **`C03` (`M03`)**.
- **Ngưỡng áp dụng `INV-26..28` cho `M02`:**
  - **`INV-26`:** **Áp dụng phân ranh rõ theo `GM-04` (`DEC-20261118-WAVE1-2-GRILL-ME`):** Worker thu hồi SLA nội bộ trên `Lead_SLA_Trackers` (`M02-F02/F07`) không gọi HTTP ngoài nên gộp về **`1` giao dịch PostgreSQL ACID nguyên tử (`INV-06` + `M23-F12` `Lane 2`)** — gỡ bỏ cơ chế tách 3 pha `http_attempted_at` / `UNKNOWN_OUTCOME` nội bộ; mọi tiếp nhận webhook/gửi tin kênh ngoài bắt buộc ủy thác sang `C19` / `C03` (giữ `lease_token` fencing CAS & bảng Reaper 8 nhánh tại `M19`).
  - **`INV-27`:** **Áp dụng bắt buộc** cho các bảng log/sự kiện bán hàng bất biến có ngoại lệ scrub PII (`Activities`, ghi chú cuộc gọi/thẩm định, `Lead_Transitions` / `Deal_Stage_History` nếu chứa snapshot/ghi chú PII): cấm dùng `privacy_redacted_at IS NULL`; bắt buộc `redacted_deletion_ledger_ids uuid[]`, `privacy_redaction_count`, `active_legal_hold_ids uuid[]`, giữ nguyên hash gốc & tách `redacted_*_sha256` (nếu băm), đồng bộ `M20.SubjectErasureExecuted` (`erased_subject_refs[]`, `endpoint_hmac_hashes_by_version[]`).
  - **`INV-28`:** **Áp dụng bắt buộc**: tách riêng `200 OK` vs `409 Conflict` trong ma trận `## 6.2` (`claim` lead cạnh tranh `FR05`, `convert` idempotent vs sai version, `reopen` / chuyển stage stale `expected_version`) và đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md`.

---

## 3. Đầu ra Đã Hoàn thành *(Bước A — `2026-11-18`)*

- [x] **Đặc tả Module:** [M02-LEAD-DEAL-PIPELINE.md](../../02-specs/modules/M02-LEAD-DEAL-PIPELINE.md) (đủ `6` mục chuẩn, `13` bảng `ADR-004`, `9` cột trace cho `18/18` owned + `28` `missing_owner`, `7` chức năng `M02-F01..F07` đủ `6` phần con, User Flow 2 tầng `UF-M02-01..04`, `5` chuẩn BA v2, `10` cột test matrix `Not Run`).
- [x] **Public Contract:** [M02-DEAL-WON-HANDOFF.md](../../02-specs/contracts/M02-DEAL-WON-HANDOFF.md) (`C02` — `Reviewed`: `6` cổng đồng bộ gồm `IntakeLeadFromChannel` có `episode_no` & `CUTOVER_INFLIGHT`, `ClaimOrReassignLead`, `ConvertLeadToDeal`, `QueryAuthorizedPipelineContext`, `ListOpenPipelineItemsForPrincipal`, `TransferPipelineOwnership` + `8` Published Events qua `M23-F12` `Lane 2` gồm `DealWonHandedOff` 2 cấp `FAST_TRACK_APPROVED`).
- [x] **Change Proposal Đã Đóng & Lưu trữ:** [CR-20261117-M02-PIPELINE-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md) (`Applied & Archived` — hoàn tất `C23#L344` + đồng bộ `C14/M14`, `C19/M19`, `C20/M20`, `C23/M23`, `C24/M24`, `C01/M01`, `C03/M03`; `0` `[PENDING-BACKSYNC]`).
- [x] **Đồng bộ Kho & Đăng ký:** [GAPS.md](../GAPS.md) (`O01` giữ Fail-Closed + `GAP-M02-01..05` cập nhật Safe Default `GM-09A/09B`), [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding`) | Sinh mới & `--verify-packet` `context-M02.md` sau khi khóa `C01` & `C03` | `Completed` | Phiên 17–18/11/2026 |
| 2 | Pha 2 (`Clarify`) | Chốt quyết định `A1..A5` (`17/11`) & chốt dứt điểm `GM-01/03/04/05/07/09A/09B` tại `/grill-me` (`18/11`) | `Completed` | `DEC-20261118-WAVE1-2-GRILL-ME` |
| 3 | Pha 3 (`Author`) | Hoàn thiện `M02-LEAD-DEAL-PIPELINE.md`, `C02`, `UF-M02-01..04`, `5` chuẩn BA v2 & `GAP-M02-01..05` | `Completed` | Gỡ miễn trừ `PRE_USER_FLOW_MODULES` & `PRE_BA_V2_MODULES` |
| 4 | Pha 4 (`Analyze & Verify`) | Fresh-Context Re-Audit cụm Wave 2, đóng/archive `CR-20261117-M02-PIPELINE-ALIGNMENT`, chạy `--build-registry` + `4` lệnh `05-tools/` | `Completed` | Đóng `ISS-01` & vá checker quét `wave2_specs` |
| 5 | Kết phiên (`Handoff`) | Đồng bộ `5` tệp điều phối & được Chủ dự án phê duyệt nâng `Reviewed` toàn Wave 2 ngày `2026-11-18` | `Completed` | Đạt `Reviewed` toàn Wave 2 (`Documentation-Only`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

- **Ranh giới KPI & Module tương lai:** Giữ `O01` (`50 khách/tháng` & `lead unique`) và `O07` (attribution `M18`) nguyên trạng `Fail-Closed` (chỉ đếm thô, tách riêng `CUTOVER_INFLIGHT` khỏi mẫu số tháng Go-Live). Phụ thuộc downstream sang `M07` (Quote) và `M08` (Contract/Onboarding) mô tả bằng Canonical Handoff Envelope trên `C02`, **không** kéo `M07/M08` sang Wave 2.

| ID Chặn | Vấn đề / Quyết định | Phân loại (`Decision` / `Dependency`) | Người Trả lời / Nguồn Chốt | Kết quả Giải quyết | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M02-01` | **Phụ thuộc đầu vào `M01` (`C01`) & `M03` (`C03`):** Khép giao diện `episode_no`, `conversation_version + assignment_version` (`C03-P05`) & `LINKED_SUBJECT_OWNER` (`C03-P03`). | `Dependency` | Chủ dự án (`GM-01`) | Đã cập nhật đồng bộ trên `C03/M03` và `C02/M02` (`DEC-20261118-WAVE1-2-GRILL-ME`). | `Closed` |
| `BLK-M02-02` | **Ranh giới `Convert Lead -> Deal`, `Deal Won -> Handoff` & Snapshot `C02`:** Multi-deal theo `conversion_key`, `Discovery = 0` (`Proposal > 0`), cổng 2 cấp `FAST_TRACK_APPROVED` (PDF `CLEAN` + `Sales Manager` / `CEO`) & `Reopen Won` có duyệt kép trước Hợp đồng `M08`. | `Decision` | Chủ dự án (`A1..A3`, `GM-04`, `GM-09B`) | Đã khóa trong `M02`, `C02` & `GAP-M02-05`. | `Closed` |
| `BLK-M02-03` | **Quy tắc Chia Lead (`M02-F02`), `M24-F03` Bulk & `MQL Handover` (`M02-F03`):** Che SĐT ở `Lead_Queues` trước `Claim`, SLA chạm Lead `60p` + tối đa `2` vòng thu hồi (`1` giao dịch DB nguyên tử), tách `handover_status`, và guard Bulk trên `C24`. | `Decision` | Chủ dự án (`A4..A5`, `GM-04`, `GM-09A`) | Đã khóa trong `M02`, `C02`, `C24` & `GAP-M02-01`. | `Closed` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

Module `M02` chỉ hoàn thành khi đạt đủ:
1. Bao phủ `100%` (`18/18`) owned IDs và nhóm `missing_owner` thuộc `M02` (`GAP-03`); tách sạch `M02.Activities` (lịch sử đã làm) với `M16.Tasks` (`My Work`) + giữ `O01` Fail-Closed.
2. Không còn điểm chặn Tầng 1 `Open` trong `Blocking Register`; `C02` khóa bề mặt chuẩn bị neo cho `M07/M08` (Wave 3) và `M13` (`M02-F07`); mọi CR đồng bộ ngược vào `C01`/`C03`/`C16`/`M23-F11` (nếu có) đã đóng sạch.
3. Vượt qua `--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py` với `application_tests: "Not Run"`.
