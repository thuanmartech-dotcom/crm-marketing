# Change Proposal: `CR-20261122-WAVE3-BACKSYNC-CLOSING`

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261122-WAVE3-BACKSYNC-CLOSING`
- **Trạng thái:** `Applied` *(Đã phê duyệt & áp dụng đồng bộ `100%` trong Phiên 1 theo `DEC-20261122-WAVE3-GRILL-ME` [`GM3-06`]; `[PENDING-BACKSYNC] = 0`)*
- **Loại thay đổi baseline (nếu có):** `Không` *(Mở rộng & đồng bộ additive non-breaking trên đặc tả Wave 1–2 `Reviewed`; giữ nguyên `SHA-256` Master `v1.9`)*
- **Baseline Master tham chiếu:** `v1.9` (`SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `M` *(Đồng bộ additive bề mặt enum, ma trận consumer và chú giải bất biến trên `10` cụm Contract/Module Wave 1–2 đã `Reviewed`; không sinh bảng mới, không phá vỡ tương thích ngược)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `[PENDING-MASTER-MERGE]` *(Các quy tắc cấp BRD liên quan đã đăng ký gọn tại `MDQ-13..17` trong [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md); chi tiết enum/port thuộc Tầng 2 SRS/Contract)*
- **Phân loại nguồn:** `[BACKWARD-CONTRACT-DRIFT]` + `[PROPOSED-EXTENSION]` *(giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref: DEC-20261122-WAVE3-GRILL-ME`, tuyệt đối không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án` • `Approved_Scope: GM3-06 — Gói 01 CR Gom Đóng Sạch Wave 1–2 Reviewed hậu Wave 3 Audit (6 cụm additive; khóa cứng SL01-INTERNAL-WORK.md & M16 Simple Mode tới Bước 20b)` • `Decision_Ref: DEC-20261122-WAVE3-GRILL-ME (GM3-06, GM3-02)` • `Approved_At: 2026-11-22`
- **Tài liệu bị ảnh hưởng (`16` tệp đã đồng bộ khép kín):**
  - Module (`Reviewed`): [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md), [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md), [M01-CDP-IDENTITY-MERGE.md](../../modules/M01-CDP-IDENTITY-MERGE.md), [M02-LEAD-DEAL-PIPELINE.md](../../modules/M02-LEAD-DEAL-PIPELINE.md)
  - Contract (`Reviewed`): [M16-TASK-CORE-COMMANDS.md](../../contracts/M16-TASK-CORE-COMMANDS.md) (`C16` — đúng `4` hạng mục additive thuần hợp đồng), [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) (`C14`), [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) (`C23`), [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) (`C20`), [M19-DURABLE-INGEST-OUTBOX.md](../../contracts/M19-DURABLE-INGEST-OUTBOX.md) (`C19`), [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) (`C24`), [M03-INBOX-TRIAGE-HANDOFF.md](../../contracts/M03-INBOX-TRIAGE-HANDOFF.md) (`C03`), [M01-IDENTITY-PROFILE-EVENTS.md](../../contracts/M01-IDENTITY-PROFILE-EVENTS.md) (`C01`), [M02-DEAL-WON-HANDOFF.md](../../contracts/M02-DEAL-WON-HANDOFF.md) (`C02`), [M13-APPOINTMENT-BOOKING-EVENTS.md](../../contracts/M13-APPOINTMENT-BOOKING-EVENTS.md) (`C13`)
  - Slice / Planning: [GAPS.md](../../../03-planning/GAPS.md), [RAID.md](../../../03-planning/RAID.md), [MASTER-DELTA-QUEUE.md](../../../03-planning/MASTER-DELTA-QUEUE.md), [PROGRESS.md](../../../03-planning/agent/PROGRESS.md) *(TUYỆT ĐỐI KHÔNG chạm [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md) và [M16-WORK-PROJECTS-TASK-CORE.md](../../modules/M16-WORK-PROJECTS-TASK-CORE.md))*

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

- **Vấn đề phát hiện ([wave3-ba-pm-audit-20261122.md](../../../03-planning/audits/wave3-ba-pm-audit-20261122.md) — `AUD-W3-C10`, `AUD-W3-C01`, `AUD-W3-H01..H04`, `AUD-W3-H17`, `AUD-W3-M01`, `AUD-W3-M03`):**
  1. `C16` thiếu `source_module = M17` và `typed_links.target_resource_type = MEDIA_FUNDING_AUTHORIZATION` cho luồng Kill-Switch `INT16`, thiếu consumer `M17` trên `M16.TaskCompleted` / `M16.DeliverableAccepted`, và trường `InitializeProjectFromHandoffInput.client_account_id` chưa mở nullable kèm `client_contact_id` cho giao dịch B2C `U05` không tạo Account giả (`GM3-02`).
  2. `C14` thiếu một số `resource_type` `M07/M08` tại Step 3 kiểm `legal_entity_id`, thiếu `M07` ở `PermissionVersionBumped`, thiếu `M09/M10` ở `M14#L347` (`WorkHandoverAssigned`), chú giải `LegalHoldChanged` chưa liệt kê đủ scope Wave 3, bảng ánh xạ Offboarding `C14 §2.6` còn lệch tiền tố `source_subtype` và gán dư `Media_Funding_Authorizations` (vốn không có `owner_principal_id`).
  3. `C23` thiếu `SERVICE_CATALOG_ITEM` (và `TICKET` ở `RegisterAssetVersionInput`) so với `C20` trên `SEC03`, trong khi `SERVICE_CATALOG_ITEM` không đặt `Legal_Hold` độc lập; `C20` thiếu `M07` ở danh sách Consumers đầu tệp & đồng bộ `MESSAGE | CALL_SESSION` ở `SEC03`; `M20#L29` thiếu tóm tắt `7` scope `M08` + `5` scope `M09`; `M23` thiếu `M09` ở danh mục `Approval_Requests` domains và thiếu `M07.Quote_Lifecycle_Events` ở `S-T08`.
  4. `C19` ghi nhầm mã ca kiểm thử `H-T34` thay vì `H-T38 + BR-H16` cho `UNKNOWN_OUTCOME` và thiếu liệt kê consumer `M07/M08` trên `M19.OutboundDispatchResulted`.
  5. `M24` thiếu `M07` ở danh sách miền cấm Bulk `INV-25`; `C24` ghi nhầm `PORTFOLIO_BOARD` thay vì `PORTFOLIO_LOAD`, `H-T34` thay vì `H-T38 + BR-H16`, và `INV-15` thay vì `INV-02`.
  6. `C03` còn sót `QUOTE` ở Response `subject_type` / số cột FK `Business_Subjects` (`8` cột) và consumer `M07` trên `MessageReceived` / `MessageDeliveryOrReadRecorded`; `C01` thiếu `M07/M08` ở `ContactMerged`/`ContactUnmerged` và thiếu đăng ký `M08.ContractActivated` để nâng `Contacts.lifecycle_stage -> CUSTOMER`; `C02` thiếu `M08` ở `DealLostOrReopened` và cần khớp đường gia hạn `M08 -> M07 Quote -> M08`; `C13` thiếu `M08` ở `AppointmentConfirmed`.
- **Thay đổi đề xuất (Chuẩn EARS `[PROPOSED]`, `decision_ref: DEC-20261122-WAVE3-GRILL-ME`):**
  1. `[PROPOSED]` **Khi** `M17` khởi tạo Task Kill-Switch dừng chi tiêu Media (`INT16`) hoặc `M08` bàn giao dự án `CLIENT_DELIVERY` cho khách hàng B2C (`U05`), **hệ thống `C16` phải** chấp nhận `source_module = 'M17'`, `target_resource_type = 'MEDIA_FUNDING_AUTHORIZATION'`, phát `M16.TaskCompleted` / `M16.DeliverableAccepted` tới `M17`, và cho phép `client_account_id IS NULL` miễn thỏa `client_account_id IS NOT NULL OR client_contact_id IS NOT NULL`.
  2. `[PROPOSED]` **Khi** `M14` đánh giá quyền `EvaluateAccessDecision` (Step 3 `legal_entity_id`), biên dịch scope `Nhóm B-Agency-Catalog` hoặc điều phối Offboarding 2 pha (`PHASE_1_CUSTODIAN_LOCK | PHASE_2_CONFIRMED_HANDOVER`), **hệ thống `C14/M14` phải** kiểm khớp pháp nhân trên toàn bộ thực thể thương mại `M07/M08`, dùng thống nhất mã `source_subtype` không tiền tố `Cxx.` (`QUOTE_OWNER`, `CONTRACT_OWNER`, `RENEWAL_OWNER`, `HANDOFF_OR_BLOCKER_OWNER`, `PROMISE_OWNER`, `RECONCILIATION_CASE_OWNER`, `COMMISSION_DISPUTE_OWNER`, `BUDGET_AND_HEALTH_OWNER` chỉ trên `Budgets`), và phát đủ sự kiện tới `M07/M09/M10`.
  3. `[PROPOSED]` **Khi** tải tệp mẫu SOW của `SERVICE_CATALOG_ITEM` qua `Download Gateway SEC03`, **hệ thống `C20/C23` phải** kiểm `Asset_Versions.scan_status == 'CLEAN'` mà không áp `Legal_Hold` độc lập lên danh mục dịch vụ, đồng thời giữ đối xứng `100%` tập `owner_resource_type`, danh mục `Approval_Requests` (`M09`) và danh sách sổ bất biến `Nhóm C` tại `M23 S-T08`.
  4. `[PROPOSED]` **Khi** đồng bộ sự kiện liên module trên `C19`, `C24/M24`, `C03`, `C01/M01`, `C02/M02`, `C13`, **hệ thống phải** dùng đúng mã projection `PORTFOLIO_LOAD`, mã bất biến `INV-02` / `INV-25` (bao gồm `M07`), mã truy vết `H-T38 + BR-H16`, và khép kín đối xứng 2 chiều Producer ↔ Consumer với `M07/M08/M09/M10/M17`.
- **Tác động User Flow (`UF-Mxx-*`):** Không thay đổi cấu trúc bước `Sxx` hay sơ đồ User Flow của các module Wave 1–2 đã `Reviewed` (chỉ mở rộng additive danh mục enum/consumer phục vụ các bước bàn giao từ `UF-M07..M17`).
- **Không thuộc phạm vi (Non-goals):**
  - **Tuyệt đối KHÔNG sửa** [SL01-INTERNAL-WORK.md](../../slices/SL01-INTERNAL-WORK.md) và [M16-WORK-PROJECTS-TASK-CORE.md](../../modules/M16-WORK-PROJECTS-TASK-CORE.md) (bảo lưu `M16 Simple Mode` tới đúng Bước `20b` đầu Wave 6).
  - **Tuyệt đối KHÔNG sửa** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`SHA-256` bất biến tới hết Wave 5 / đầu Wave 6 theo `GM3-10`).

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** `Không` — `100%` thay đổi là mở rộng additive trên enum, trường tùy chọn (`client_contact_id`), điều kiện nới lỏng tương thích ngược cho B2C (`client_account_id` giữ non-null cho mọi hợp đồng B2B hiện hữu), ma trận consumer và hiệu đính nhãn tham chiếu.
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố trực tiếp `INV-02` (BOPLA `C24`), `INV-05` (`C16 -> M17`), `INV-23` (`C14` `legal_entity_id`), `INV-24` (`SEC03` `C20/C23`), `INV-25` (`M24` Bulk Guard mở rộng `M07`), `INV-26` (`C19` `H-T38 + BR-H16`), `INV-27` (`M23 S-T08`).
- **Tác động Test Matrix & GAPS:** Cập nhật `S-T08` trong `M23` bổ sung `M07.Quote_Lifecycle_Events`; đồng bộ trạng thái `GAPS.md` (`Fail-Closed trên Policy DRAFT; Chặn Triển khai/Kích hoạt = Có`) theo `GM3-01/08/09`; mọi test ứng dụng giữ nguyên **`Not Run`**.
- **Tác động baseline:** Giữ nguyên `Master v1.9` (`b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`); tái sinh `CONTRACTS-REGISTRY.md` và `delivery-inventory.json` sau khi áp dụng.

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã có quyết định phê duyệt chính thức từ Chủ dự án tại `DEC-20261122-WAVE3-GRILL-ME` (`GM3-06 = Option A`).
- [x] Đã cập nhật đồng bộ toàn bộ `16` tệp `02-specs/contracts/` & `02-specs/modules/` thuộc `6` cụm Wave 1–2 (gắn `CR-20261122-WAVE3-BACKSYNC-CLOSING` vào `Decision_Ref`, đạt `[PENDING-BACKSYNC] = 0`).
- [x] Đã cập nhật `03-planning/GAPS.md`, `03-planning/RAID.md`, `03-planning/MASTER-DELTA-QUEUE.md` và `03-planning/agent/PROGRESS.md`.
- [x] Đã chạy đạt đủ `5` lệnh kiểm chứng toàn kho (`--build-registry` + `4` lệnh kiểm chứng, `application_tests: Not Run`).
- [x] Đã chuyển CR sang `02-specs/changes/archive/CR-20261122-WAVE3-BACKSYNC-CLOSING.md` (`Status: Applied`).
