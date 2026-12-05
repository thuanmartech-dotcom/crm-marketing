# Change Proposal: `CR-20261123-WAVE4-CLOSING-ALIGNMENT`

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261123-WAVE4-CLOSING-ALIGNMENT`
- **Trạng thái:** `Applied` *(Đã phê duyệt & áp dụng đồng bộ `100%` trong Phiên 1 theo `DEC-20261123-WAVE4-GRILL-ME` [`GM4-05`]; `[PENDING-BACKSYNC] = 0`)*
- **Loại thay đổi baseline (nếu có):** `Không` *(Mở rộng & đồng bộ additive non-breaking trên đặc tả Wave 1–3 đã `Reviewed` / `Reviewed (Conditional)`; giữ nguyên `SHA-256` Master `v1.9`)*
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `M` *(Đồng bộ additive bề mặt enum, ma trận consumer, danh mục `Nhóm A Content-Immutable` `INV-27` và gỡ nhãn stub trên `14` tệp Contract/Module Wave 1–3; không sinh bảng mới, không phá vỡ tương thích ngược)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `[PENDING-MASTER-MERGE]` *(Các quy tắc cấp BRD liên quan của Wave 4 đã đăng ký tinh gọn tại `MDQ-18..20` trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md); chi tiết enum/port/consumer thuộc Tầng 2 SRS/Contract)*
- **Phân loại nguồn:** `[BACKWARD-CONTRACT-DRIFT]` + `[PROPOSED-EXTENSION]` *(giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref: DEC-20261123-WAVE4-GRILL-ME`, tuyệt đối không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án (Project Owner)` • `Approved_Scope: GM4-05 — Gói 01 CR Gom Duy Nhất Đóng Sạch Wave 1–3 hậu Wave 4 Audit (5 nhóm additive trên 14 tệp Wave 1–3; khóa cứng 0 chỉnh sửa lên SL01/M16/C16 tới Bước 20b Đầu Wave 6)` • `Decision_Ref: DEC-20261123-WAVE4-GRILL-ME (GM4-05, GM4-02)` • `Approved_At: 2026-11-23`
- **Tài liệu bị ảnh hưởng (`14` tệp Wave 1–3 đã đồng bộ khép kín):**
  - Module (`Reviewed` / `Reviewed (Conditional)`): [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M01-CDP-IDENTITY-MERGE.md](../../modules/M01-CDP-IDENTITY-MERGE.md), [M17-BUDGETS-MEDIA-FUNDING.md](../../modules/M17-BUDGETS-MEDIA-FUNDING.md), [M07-CATALOG-QUOTING.md](../../modules/M07-CATALOG-QUOTING.md), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md)
  - Contract (`Reviewed` / `Reviewed (Conditional)`): [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`C20`), [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`C23`), [M01-IDENTITY-PROFILE-EVENTS.md](../../contracts/M01-IDENTITY-PROFILE-EVENTS.md) (`C01`), [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) (`C14`), [M17-MEDIA-FUNDING-EVENTS.md](../../contracts/M17-MEDIA-FUNDING-EVENTS.md) (`C17`), [M07-QUOTE-COMMITMENT.md](../../contracts/M07-QUOTE-COMMITMENT.md) (`C07`), [M02-DEAL-WON-HANDOFF.md](../../contracts/M02-DEAL-WON-HANDOFF.md) (`C02`), [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`C24`)
  - Ranh giới khóa cứng (`0` chỉnh sửa): **TUYỆT ĐỐI KHÔNG chạm** [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md), [M16-WORK-PROJECTS-TASK-CORE.md](../../modules/M16-WORK-PROJECTS-TASK-CORE.md), [M16-TASK-CORE-COMMANDS.md](../../contracts/M16-TASK-CORE-COMMANDS.md) (`C16`) và [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md).

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

- **Vấn đề phát hiện ([wave4-ba-pm-audit-20261123.md](../../../03-planning/audits/wave4-ba-pm-audit-20261123.md) & [wave4-grill-me-decisions-20261123.md](../../../03-planning/audits/wave4-grill-me-decisions-20261123.md) — `AUD-W4-C01`, `AUD-W4-H01..H03`, `AUD-W4-H09`, `AUD-W4-L01`, `GM4-02`, `GM4-05`):**
  1. **Nhóm 1 (`C20/M20` & `M23/C23`):** `M15.Learning_Items` được nâng lên `Nhóm A Content-Immutable` (`INV-27` trên `Lane 3`) theo `GM4-02` nhưng chưa đăng ký vào danh sách `M20.SubjectErasureExecuted` (`C20`, `M20`) và PG role `privacy_erasure_system_role` (`M23 §6.1` & `S-T08`); `C20#L250` chưa ghi chú miễn `Legal_Hold` độc lập cho `BRIEF_TEMPLATE` & `SURVEY_PROGRAM` khớp `#L289` và `C23#L257`; ma trận consumer `C20` thiếu `M11` tại `M20.EndpointSuppressed`, thiếu `M23, M24` tại `M20.LegalHoldChanged` và thiếu `M11, M15` tại `M20.DataIncidentEscalated` (chặn `--strict-wave4` Rule 4d); `C23 §3.3` thiếu `M11.TicketRemedyProposalStatusChanged` cạnh `M12.RecoveryRemedyProposalUpdated`.
  2. **Nhóm 2 (`C01` & `M01`):** `C01-P01` (`caller_module`) thiếu `M12`; `C01-P05` (`QueryFederatedTimeline360`) thiếu `FEEDBACK_ENTRY | RECOVERY_CASE | CAMPAIGN` trong `item_types` và thiếu `M12 | M15` trong `source_module`; `M01.ContactMerged` & `M01.ContactUnmerged` thiếu consumer `M15` (`Rule 4d`); `C01 §4` chưa đăng ký `3` sự kiện `M11.TicketCreatedOrTriaged`, `M11.TicketResolvedOrReopened`, `M11.TicketClosed` (cùng đồng bộ tương ứng sang `M01`).
  3. **Nhóm 3 (`C14`):** Bước 3 kiểm `target_legal_entity_id` (`C14#L150`) mới liệt kê `'FEEDBACK_ENTRY'` mà thiếu alias `'FEEDBACK'` đã mở ở `#L147-L148`.
  4. **Nhóm 4 (`C17` & `M17`):** Nhánh chiến dịch dịch vụ phi Paid Media (`AGENCY_SERVICE_ECONOMICS` / `media_funding_mode = 'NOT_APPLICABLE'` theo `GM4-02`) cần mở enum `NOT_APPLICABLE` trên `C17-P01`, `C17-P04` (trả no-op an toàn `media_execution_allowed = false`, `0` chèn vào bảng vật lý `Media_Funding_Authorizations`), `M17.MediaFundingStatusChanged` và ghi chú tương ứng tại `M17#L325`; đồng thời `5` sự kiện `C17 §3.2` còn mang nhãn tạm `M15 *(Wave 4 Pending)*`.
  5. **Nhóm 5 (`C07/M07`, `C02`, `C24/M24`):** `C07` và `M07-T24` còn nhãn cũ `Optional Typed Stub — Wave 4` / `Pending Consumer Verification at Wave 4` cho `brief_ref`; `C02` còn gắn `M15` và `M07/M08/M10` trong diện `Pending Verification`; chú thích cấm Bulk của `C24` mới liệt kê `8/12` bảng `M15` (thiếu `BRIEF_TEMPLATE`, `AD_GROUP`, `EXPERIMENT_VARIANT`, `LEARNING_ITEM`) và `M24-F03` chưa nêu tường minh `M15` trong danh sách module cấm Bulk.
- **Thay đổi đề xuất (Chuẩn EARS `[PROPOSED]`, `decision_ref: DEC-20261123-WAVE4-GRILL-ME`):**
  1. `[PROPOSED]` **Khi** thực thi xóa dữ liệu chủ thể (`M20.SubjectErasureExecuted`), đồng bộ `Legal_Hold` (`M20.LegalHoldChanged`), chặn điểm liên hệ (`M20.EndpointSuppressed`), leo thang sự cố dữ liệu (`M20.DataIncidentEscalated`) hoặc phê duyệt đề xuất khắc phục Ticket (`M11.TicketRemedyProposalStatusChanged`), **hệ thống `C20/M20` và `M23/C23` phải** áp cơ chế scrub đa chủ thể `SELECT ... FOR UPDATE` trên `Lane 3` (`INV-27`) cho cả `M15.Learning_Items`, miễn `Legal_Hold` độc lập cho `BRIEF_TEMPLATE` & `SURVEY_PROGRAM` (giữ nguyên đối xứng tập token `Rule 4b`), và khép kín `100%` ma trận consumer 2 chiều cho `M11, M12, M15, M23, M24`.
  2. `[PROPOSED]` **Khi** `M12` giải quyết/tạo Contact tạm qua `C01-P01`, truy vấn `QueryFederatedTimeline360` (`C01-P05`) hoặc phát sinh sự kiện `M01.ContactMerged`/`Unmerged` và `M11.Ticket*`, **hệ thống `C01/M01` phải** chấp nhận `caller_module = 'M12'`, hỗ trợ `FEEDBACK_ENTRY | RECOVERY_CASE | CAMPAIGN` (`source_module` thêm `M12 | M15`), thông báo `M15` khi Merge/Unmerge và tiêu thụ đồng bộ `3` sự kiện `M11.*` (cùng `M08.ContractActivated`) tại cả `C01` lẫn `M01`.
  3. `[PROPOSED]` **Khi** `M14.EvaluateAccessDecision` kiểm tra phạm vi pháp nhân ở Bước 3 (`C14#L150`), **hệ thống `C14` phải** bao phủ cả `'FEEDBACK'` lẫn `'FEEDBACK_ENTRY'` đồng bộ với Bước 3 cầu nối Workspace.
  4. `[PROPOSED]` **Khi** đánh giá cổng tài trợ Media trên `C17-P01 / C17-P04` cho gói dịch vụ phi Paid Media (`funding_mode = 'NOT_APPLICABLE'`), **hệ thống `C17/M17` phải** trả kết quả no-op an toàn (`media_funding_auth_id = null`, `status = 'NOT_APPLICABLE'`, `media_execution_allowed = false`, `0` ghi vào bảng vật lý `Media_Funding_Authorizations`) và nâng `5` nhãn consumer `M15` tại `C17 §3.2` lên `M15 (C15)`.
  5. `[PROPOSED]` **Khi** tham chiếu `brief_ref` trên `C07/M07`, đối soát consumer trên `C02` hoặc chặn lệnh hàng loạt trên `C24/M24`, **hệ thống phải** công nhận `brief_ref` là `Optional Typed Ref (2-Way Synced with C15-P01)`, chỉ giữ `M04/M05/M06/M18` ở diện chờ kiểm chứng Wave 5 trên `C02`, và chặn cứng `M15` cùng đủ `12/12` thực thể SSoT `M15` khỏi `Bulk Action` (`INV-25`, `WF-U04`).
- **Tác động User Flow (`UF-Mxx-*`):** Không làm thay đổi sơ đồ hành trình người dùng hay mã bước `Sxx` của các module Wave 1–3 đã duyệt (chỉ đồng bộ additive enum, consumer matrix và danh mục bảng bất biến phục vụ giao điểm từ `UF-M15`, `UF-M11`, `UF-M12`).
- **Không thuộc phạm vi (Non-goals):**
  - **Tuyệt đối KHÔNG sửa** [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md), [M16-WORK-PROJECTS-TASK-CORE.md](../../modules/M16-WORK-PROJECTS-TASK-CORE.md) và [M16-TASK-CORE-COMMANDS.md](../../contracts/M16-TASK-CORE-COMMANDS.md) (`Simple Mode` giữ khóa tới Bước `20b` Đầu Wave 6).
  - **Tuyệt đối KHÔNG sửa** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`SHA-256` giữ bất biến qua hết Wave 5 theo `GM4-08`).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** `Không` — `100%` thay đổi là mở rộng additive trên enum (`NOT_APPLICABLE`, `M12`, `M15`, `FEEDBACK`, `FEEDBACK_ENTRY | RECOVERY_CASE | CAMPAIGN`), nullable output (`media_funding_auth_id: "uuid?"` khi `NOT_APPLICABLE`), ma trận consumer/subscribed events và hiệu đính nhãn tham chiếu.
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố trực tiếp `INV-02` & `INV-23` (`C14` `FEEDBACK` legal entity), `INV-03` (`C17` no-op không sinh dòng giả trên `Media_Funding_Authorizations`), `INV-24` (`SEC03` `C20/C23` giữ nguyên đối xứng `Rule 4b`), `INV-25` (`C24/M24` khóa đủ `12/12` thực thể `M15`), và `INV-27` (`C20/M20/M23` bổ sung `M15.Learning_Items` vào `Nhóm A Content-Immutable`).
- **Tác động Test Matrix & GAPS:** Cập nhật mô tả danh mục bảng `INV-27` tại `S-T08` (`M23 §6.2`) và nhãn `Optional Typed Ref` tại `M07-T24` (`M07 §6.2`); mọi ca kiểm thử ứng dụng giữ nguyên **`Not Run`**.
- **Tác động baseline:** Giữ nguyên `Master v1.9` (`b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`); Coordinator tái sinh `CONTRACTS-REGISTRY.md` và chạy bộ kiểm chứng toàn kho cuối sóng.

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã có quyết định phê duyệt chính thức từ Chủ dự án tại `DEC-20261123-WAVE4-GRILL-ME` (`GM4-05 = Phương án A`).
- [x] Đã cập nhật đồng bộ toàn bộ `14` tệp `02-specs/contracts/` & `02-specs/modules/` thuộc Wave 1–3 (gắn `DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT` vào `Decision_Ref`, đạt `[PENDING-BACKSYNC] = 0`).
- [x] Đã chạy `verify_module_spec.py --file` đạt `0` lỗi trên toàn bộ `14` tệp đã sửa + tệp CR archive (`application_tests: Not Run`).
- [x] Đã chuyển CR sang `02-specs/changes/archive/CR-20261123-WAVE4-CLOSING-ALIGNMENT.md` (`Status: Applied`).
