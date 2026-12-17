# Change Proposal — `CR-20261206-STEP21-M21-M22-ALIGNMENT`

> Đề xuất thay đổi `OpenSpec` cho **Wave 6 — Bước 21** trên Baseline **Master v2.0**: đồng bộ additive 10 Public Contracts Wave 1–5 đã khóa (`Reviewed` / `Reviewed (Conditional)`) để đóng sạch toàn bộ `Stub — Pending Wave 6` / `Pending Consumer Verification` với `M21/C21` và `M22/C22`, đồng bộ `GAPS.md` (`P-O01..08`, `H-O01..10`, `GAP-M09-04`, `GAP-M10-04`) và nâng cấp kiểm chứng `05-tools/` đưa cả 3 tập miễn trừ module về rỗng (`0` miễn trừ).

---

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261206-STEP21-M21-M22-ALIGNMENT`
- **Trạng thái:** `Applied` *(đã áp dụng đầy đủ & lưu trữ tại `02-specs/changes/archive/CR-20261206-STEP21-M21-M22-ALIGNMENT.md` ngày `2026-12-06`; `[PENDING-BACKSYNC] = 0`)*
- **Baseline Master tham chiếu:** `v2.0` (`SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448` — **BẤT BIẾN**, không sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md`)
- **Độ phức tạp triển khai ước tính (`Implementation_Complexity`):** `M` *(chỉnh sửa additive có kiểm soát trên 10 Public Contracts đã khóa + tách mới `C21`/`C22` + nâng chuẩn `M21`/`M22` + đồng bộ `GAPS.md` & `05-tools/`)*
- **Cờ đồng bộ ngược Master (`Master_Merge_Flag`):** `NONE (Chi tiết SRS/Kỹ thuật & Đồng bộ Contract Bước 21 — 100% quy tắc BRD đã có sẵn trong Master v2.0 + Phụ lục J MDQ-01..24)`
- **Phân loại nguồn:** `[BACKWARD-CONTRACT-DRIFT]` + `[PROPOSED-EXTENSION]` *(giữ nguyên nhãn `[PROPOSED]` kèm `decision_ref: DEC-20261206-STEP21-CLARIFY-GATE`, không đổi thành `[MASTER]`)*
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án (Project Owner)` • `Approved_Scope: Wave 6 Step 21 — Tách C21/C22 (A1), CR additive trọn gói 10 Contracts + đóng Pending Consumer Verification GAP-M09-04/M10-04 (A2), nâng cấp verify_hrm_integration.py & verify_module_spec.py (A3), đăng ký P-O01..08 & H-O01..10 vào GAPS.md với Status đích Draft_Complete cho M21/C21/M22/C22 (A4)` • `Decision_Ref: DEC-20261206-STEP21-CLARIFY-GATE` • `Approved_At: 2026-12-06`
- **Tài liệu bị ảnh hưởng:**
  - Module nâng chuẩn (đưa khỏi 3 tập miễn trừ):
    - `02-specs/modules/M21-PARTNER-BUSINESS-RESULTS.md`
    - `02-specs/modules/M22-HUMAN-RESOURCES.md`
  - Public Contracts tạo mới (`Draft_Complete`):
    - `02-specs/contracts/M21-PARTNER-RESULTS-EVENTS.md` (`C21`)
    - `02-specs/contracts/M22-HRM-PAYROLL-EVENTS.md` (`C22`)
  - `10` Public Contracts Wave 1–5 đồng bộ **additive-only** (`Reviewed` / `Reviewed (Conditional)`):
    - `02-specs/contracts/M09-ALLOCATION-REFUND-EVENTS.md` (`C09`)
    - `02-specs/contracts/M10-COMMISSION-PAYOUT-ROUTE.md` (`C10`)
    - `02-specs/contracts/M14-PRINCIPAL-ACCESS-DECISION.md` (`C14`)
    - `02-specs/contracts/M15-CAMPAIGN-LAUNCH-EVENTS.md` (`C15`)
    - `02-specs/contracts/M17-MEDIA-FUNDING-EVENTS.md` (`C17`)
    - `02-specs/contracts/M18-METRIC-FACTS-EXPORT.md` (`C18`)
    - `02-specs/contracts/M19-DURABLE-INGEST-OUTBOX.md` (`C19`)
    - `02-specs/contracts/M20-SUPPRESSION-PRIVACY-GATE.md` (`C20`)
    - `02-specs/contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md` (`C23`)
    - `02-specs/contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md` (`C24`)
  - `3` Module Wave 1/5 đồng bộ **additive-only** (`Reviewed` / `Reviewed (Conditional)`):
    - `02-specs/modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md` (`Decision_Ref`, `§3.9` & `S-T07` đồng bộ tên `13` Feature Flags `ENABLE_M21_*` / `ENABLE_M22_*` khớp `C23#L345`, `§6.1` & `S-T08`: bổ sung `9` bảng `Nhóm A Content-Immutable` & `9` bảng `Nhóm C` của `M21/M22` vào danh sách kiểm soát `privacy_erasure_system_role`)
    - `02-specs/modules/M14-ORG-ACCESS-DELEGATION.md` (`Decision_Ref` & `§4.2#L572` `Contract_Workspace_Grants.allowed_relations`: bổ sung `PARTNER_DATA_PROFILE | PARTNER_DATASET | PARTNER_REPORT | PARTNER_EXCEPTION_CASE` khớp `C14#L67`)
    - `02-specs/modules/M18-BI-REPORTING-EXPANSION.md` (`Decision_Ref`, `§1`, `§3.0A`, `§3.3`, `§4.4`: cập nhật đồng bộ `102 -> 109` Subscribed Events từ `23` Public Contracts `C01..C17, C19..C24` gồm `C21`/`C22`)
  - Planning, Registry & Checker Tools:
    - `03-planning/GAPS.md`, `03-planning/modules/M21-COMPLETION-PLAN.md`, `03-planning/modules/M22-COMPLETION-PLAN.md`, `03-planning/waves/WAVE-6-PLAN.md`, `03-planning/DECOMPOSITION-PLAN.md`, `03-planning/agent/active-task.json`, `03-planning/agent/PROGRESS.md`
    - `02-specs/README.md`, `02-specs/CONTRACTS-REGISTRY.md`
    - `05-tools/verify_hrm_integration.py`, `05-tools/verify_module_spec.py`, `05-tools/context_integrity.py`, `05-tools/test_verify_module_spec.py`, `05-tools/test_context_integrity.py`

---

## 2. Lý do thay đổi & Phạm vi (Why & What)

- **Vấn đề phát hiện (từ bước `Analyzed` 1:1 trên `16` Public Contracts & `05-tools/`):**
  1. `M21` và `M22` là `2` module cuối cùng còn nằm trong cả `3` tập miễn trừ (`LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES`) do vẫn giữ định dạng dẫn xuất Master `1.8/1.9` cũ và chưa tách Public Contracts `C21`/`C22`.
  2. Trên `10` Public Contracts Wave 1–5 đã khóa còn tồn tại `19` điểm `Stub — Pending Wave 6` / `Pending Consumer Verification` cùng các khoảng trống enum/cổng: `C09-P08` thiếu `PAYROLL_DISBURSEMENT`; `C09-P06` chưa gọi đích danh `C22-P01`; `C10 §3.2/3.3` giữ Stub cho `hr.payroll.locked.v1`, `hr.salary.settled.v1`, `hr.offboarding.effective.v1`; `C18 §3.3` mới ghi chú ngoài bảng cho `5` event `M21.*` & quỹ lương `M22-F25`; `C20` & `C23` (`Rule 4b`) thiếu `PARTNER_DATASET | PARTNER_REPORT | PARTNER_EXCEPTION_CASE | EMPLOYMENT_CONTRACT | PAYROLL` trong `owner_resource_type`; `C23` `EvaluateApprovalMatrix` / `ApprovalDecisionRecorded` / `AssetScanStatusUpdated` thiếu `M21` và các `action_type` duyệt lương/đối tác; `C14` thiếu `PARTNER_*` ở `PORTAL_CLIENT` Write Port, thiếu `EMPLOYEE | EMPLOYMENT_CONTRACT | ATTENDANCE | LEAVE_REQUEST` ở Bước 3 `legal_entity_id` và dòng `C21`/`C22` ở Offboarding Rollup `M14-F06`; `C15`/`C17` còn giữ nhãn `Pending Consumer Verification` cho `M21`; `C24` thiếu khai báo `CẤM CỨNG` Bulk Action `M22` (`INV-25`), `Lane 3` `task_type` và `Subscribed Events` cho `M21/M22`; `C19` thiếu `M22` ở `SyncCoverageGapReported` & `C19-P07`.
  3. `05-tools/verify_hrm_integration.py` kiểm so khớp nguyên văn `8` mục Master gốc trên `M22`, xung đột với việc nâng chuẩn `M22` sang `MODULE-SPEC.md`; `05-tools/verify_module_spec.py` chưa đọc `wave6_specs` / `wave6_mods`.
  4. `03-planning/GAPS.md` mới tóm tắt văn xuôi `P-O01..08` & `H-O01..10`, chưa có `18` hàng bảng `7` trường.

- **Thay đổi đề xuất (EARS `[PROPOSED, decision_ref: DEC-20261206-STEP21-CLARIFY-GATE]`):**
  1. **Tách `C21` & `C22` (`A1`):**
     - `C21` (`M21-PARTNER-RESULTS-EVENTS.md`) cung cấp `C21-P01 QueryAuthorizedPartnerCoverageAndMode`, `C21-P02 ListAndTransferOpenPartnerOwnership`, và phát hành `5` sự kiện `M21.PartnerDatasetCommitted`, `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked`, `M21.PartnerReportPublished`, `M21.PartnerExceptionOpened` (kèm alias Master `5.21`) qua `M23-F12 Lane 2`.
     - `C22` (`M22-HRM-PAYROLL-EVENTS.md`) cung cấp `C22-P01 CheckPayrollPeriodCloseReadiness`, `C22-P02 ListAndTransferOpenHrApprovals`, bảo toàn nguyên văn `6` sự kiện `hr.employment.changed.v1`, `hr.availability.changed.v1`, `hr.attendance.locked.v1`, `hr.payroll.locked.v1`, `hr.salary.settled.v1`, `hr.offboarding.effective.v1` (không gây Breaking Change lên `C14/C10`) cộng thêm `M22.HrPayrollCostSummaryPublished` cho `M18-F08` P&L Lớp 3 (`k-anonymity >= 5`, cấm dữ liệu lương cá nhân).
  2. **Back-sync additive trọn gói `10` Contracts (`A2`):**
     - `C09`: Khi `M22-F20` khóa kỳ/hạch toán chi lương trên sổ `PAYROLL_DISBURSEMENT`, `C09-P08 AcquireOpenFinancePeriodFence` phải chấp nhận `ledger_kind = PAYROLL_DISBURSEMENT` (`FOR KEY SHARE`), `C09-P06` gọi `C22-P01 CheckPayrollPeriodCloseReadiness` trước khi đóng kỳ và gỡ toàn bộ nhãn `Pending Wave 6`.
     - `C10`: Thay toàn bộ nhãn `Stub — Pending Wave 6` / `Pending Wave 6` sang đối xứng chính thức 2 chiều với `C22` (`hr.payroll.locked.v1`, `hr.salary.settled.v1`, `hr.offboarding.effective.v1` và `4` sự kiện `M10.*`).
     - `C14`: Mở rộng additive `PORTAL_CLIENT` Write Port (`PARTNER_DATA_PROFILE | PARTNER_DATASET | PARTNER_REPORT | PARTNER_EXCEPTION_CASE`), Bước 3 `legal_entity_id` (`EMPLOYEE | EMPLOYMENT_CONTRACT | ATTENDANCE | LEAVE_REQUEST | PAYROLL`), bảng Rollup Offboarding `M14-F06` (`C21-P02`, `C22-P02`), `PermissionVersionBumped` (`M21, M22`), `UserOffboardingLocked`/`WorkHandoverAssigned` (`M21`) và `C14 §3.3` subscribe `M21.PartnerSharingRevoked` + trỏ chính thức `C22` cho `hr.*.v1`.
     - `C15` & `C17`: Gỡ nhãn `Pending Consumer Verification` / `Wave 6 Pending` cho `M21`, trỏ `C21-P01` và subscribe `M21.PartnerDataCoverageChanged`, `M21.PartnerSharingRevoked` (cùng `M21.PartnerDatasetCommitted` tại `C17`).
     - `C18`: Đưa chính thức `5` sự kiện `M21.*` + `M22.HrPayrollCostSummaryPublished` + `hr.attendance.locked.v1` từ ghi chú `#L927` vào bảng `C18 §3.3` và gỡ `Wave 6 Pending` tại `M18.KpiDefinitionOrTargetActivated`.
     - `C19`: Bổ sung `M22` vào `M19.SyncCoverageGapReported` (`BIOMETRIC_DEVICE`) và `C19-P07 CancelStaleDomainOutboundIntents` (`caller_module` gồm `M22` hủy pre-socket trước `http_attempted_at`).
     - `C20` & `C23`: Đồng bộ đối xứng `Rule 4b` cho `owner_resource_type` (`PARTNER_DATASET | PARTNER_REPORT | PARTNER_EXCEPTION_CASE | EMPLOYMENT_CONTRACT | PAYROLL`); thêm `M21` vào `C23` `EvaluateApprovalMatrix`, `ApprovalDecisionRecorded`, `AssetScanStatusUpdated`, cùng `action_type` (`PARTNER_PROFILE_ACTIVATION_OR_MODE_CHANGE | PARTNER_REPORT_CAVEAT_PUBLISH | PARTNER_RECONCILIATION_OVERRIDE | HR_PAYROLL_LOCK_APPROVAL | HR_SALARY_PAYMENT_BATCH_APPROVAL | HR_SALARY_UNKNOWN_OUTCOME_OVERRIDE | HR_ATTENDANCE_REOPEN_APPROVAL | HR_OFFBOARDING_EXCEPTION_APPROVAL`), `aggregate_type`, `flag_key`; thêm tường minh `EMPLOYEE | EMPLOYMENT_CONTRACT | PAYROLL | PARTNER_DATA_PROFILE | PARTNER_DATASET | PARTNER_REPORT | PARTNER_EXCEPTION_CASE` vào `C20` `LegalHoldChanged`, `9` bảng `Nhóm A Content-Immutable` của `M21/M22` vào `SubjectErasureExecuted` (`INV-27`) và `M21, M22` vào `DataIncidentEscalated`.
     - `C24`: Khóa rõ danh sách `CẤM CỨNG` Bulk Action `M22` (`INV-25`), bổ sung `Lane 3` `task_type` (`M21_PARTNER_IMPORT_VALIDATE | M21_PARTNER_API_BACKFILL | M22_HR_IMPORT_VALIDATE | M22_PAYROLL_CALC_BATCH`), bổ sung `M21, M22` vào `QueueBackpressureStateChanged` và `Subscribed Events` `C24 §3.3` cho `M21.*` / `hr.*.v1`.
  3. **Nâng cấp `verify_hrm_integration.py` & `verify_module_spec.py` (`A3`) + `GAPS.md` (`A4`):**
     - `verify_hrm_integration.py` bảo toàn `100%` kiểm tra nguyên văn `8` mục Master trong `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` và chuyển kiểm tra `M22` sang kiểm đầy đủ cấu trúc `MODULE-SPEC` (`SHA-256` Master v2.0, `100%` `135` IDs, `UF-M22-01`, `5` chuẩn BA v2, không `Pass` giả).
     - `verify_module_spec.py` hỗ trợ `wave6_specs` / `wave6_mods` và đưa cả `3` tập `LEGACY_EXEMPT_MODULES`, `PRE_USER_FLOW_MODULES`, `PRE_BA_V2_MODULES` về tập rỗng (`set()`).
     - `GAPS.md` bổ sung `18` dòng `7` trường (`P-O01..08`, `H-O01..10`), bổ sung `2` dòng `SL08` & `SL09–11` tại `## 0`, và đóng nhãn `Pending Consumer Verification` tại `GAP-M09-04` & `GAP-M10-04`.

- **Tác động User Flow (`UF-Mxx-*` theo `user-flow.md`):**
  - `10` Contracts Wave 1–5 chỉ bổ sung additive enum/consumer/port (không sửa đổi hành vi hay bước `Sxx` của các User Flow `UF-M01..M20/M23/M24` đã `Reviewed`).
  - Lập mới hoàn chỉnh User Flow 2 tầng cho `M21` (`UF-M21-01` tổng quan + `UF-M21-02/03` chi tiết) và `M22` (`UF-M22-01` tổng quan + `UF-M22-02/03/04` chi tiết) khớp `100%` 4 chiều: vai trò/Non-Disclosure ↔ EARS ↔ State Machine `3.0B` ↔ `## 6.2` (`P-T01..42`, `H-T01..48`).

- **Không thuộc phạm vi (Non-goals):**
  - Không sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` (`Master v2.0 SHA-256` giữ nguyên bất biến).
  - Không nâng chuẩn `SL08-PARTNER-RESULTS.md` & `SL09-11-HRM.md` (`LEGACY_EXEMPT_SLICES` xử lý tại Bước `22`).
  - Không mở `application_write_scope`, không tạo mã nguồn/SQL migration thực tế, giữ `application_tests: "Not Run"`.

---

## 3. Phân tích tác động (Impact & Breaking Check)

- **Breaking Contract Change?** **Không** (`100%` additive: bảo toàn tên `6` sự kiện `hr.*.v1` trên `C14/C10`, mở rộng enum/consumer và bổ sung cổng mới trên `C21`/`C22`/`C09-P08`).
- **Ảnh hưởng `INVARIANTS.md`:** Củng cố và thực thi 100% `INV-01..28` (đặc biệt `INV-17..21` M21, `6` nguyên tắc HRM, `INV-22..25`, `INV-26` `PAYROLL_DISBURSEMENT` `allow_auto_retry = false`, `INV-27` xóa đa chủ thể `9` bảng Content-Immutable `M21/M22`, `INV-28` tách ca `200 OK` vs `409`).
- **Tác động Test Matrix & GAPS:** Đăng ký đủ `18` dòng `7` trường `P-O01..08` & `H-O01..10`; gỡ `Pending Consumer Verification` tại `GAP-M09-04` & `GAP-M10-04`; chuẩn hóa bảng `## 6.2` `10` cột `Not Run` cho `P-T01..42` & `H-T01..48` cùng `C21-CT*`/`C22-CT*`.
- **Tác động baseline:** `Master v2.0` (`SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`) **không đổi**; chạy `--build-registry` và `build_delivery_inventory.py` sau khi áp dụng để đồng bộ `CONTRACTS-REGISTRY.md`.

---

## 4. Kế hoạch áp dụng (`Apply` Checklist)

- [x] Đã chốt đủ `4` quyết định Blocking (`A1..A4`) từ Chủ dự án (`DEC-20261206-STEP21-CLARIFY-GATE`, `2026-12-06`).
- [x] Đã nâng chuẩn `M21-PARTNER-BUSINESS-RESULTS.md` & `M22-HUMAN-RESOURCES.md` và tạo mới `M21-PARTNER-RESULTS-EVENTS.md` (`C21`) & `M22-HRM-PAYROLL-EVENTS.md` (`C22`) với `Status: Draft_Complete`.
- [x] Đã áp dụng additive-only lên `10` Contracts (`C09, C10, C14, C15, C17, C18, C19, C20, C23, C24`) + `3` Modules (`M23` §3.9/S-T07/§6.1/S-T08, `M14` §4.2#L572, `M18` 109 sub events / 23 contracts) kèm gắn `CR-20261206-STEP21-M21-M22-ALIGNMENT` vào lịch sử thay đổi/Manifest (`[PENDING-BACKSYNC] = 0`).
- [x] Đã cập nhật `03-planning/GAPS.md` (`P-O01..08`, `H-O01..10`, `SL08/SL09-11` ở `## 0`, đóng `Pending Consumer Verification` ở `GAP-M09-04`/`GAP-M10-04`) và `05-tools/` (`verify_hrm_integration.py`, `verify_module_spec.py` với `0` miễn trừ module, `context_integrity.py`, `test_verify_module_spec.py`, `test_context_integrity.py`).
- [x] Đã chạy Fresh-Context Re-Audit độc lập (`Model: inherit`, `@auditor-step21` -> `scratch/reaudit-step21-m21-m22.md`) đạt **`VERDICT: GO`** (`0 CRITICAL | 0 HIGH | 0 MEDIUM | 0 LOW`, `15/15` phát hiện R1 đóng sạch, `0` hồi quy) và vượt `100%` bộ kiểm chứng toàn kho (`--build-registry` + `4` lệnh `05-tools/` + `44/44` unit tests), giữ `application_tests: Not Run` và `Master v2.0 SHA-256` bất biến.
- [x] Đã chuyển file này sang `02-specs/changes/archive/CR-20261206-STEP21-M21-M22-ALIGNMENT.md` và đồng bộ `02-specs/README.md`, `DECOMPOSITION-PLAN.md`, `WAVE-6-PLAN.md`, `active-task.json`, `PROGRESS.md`.
