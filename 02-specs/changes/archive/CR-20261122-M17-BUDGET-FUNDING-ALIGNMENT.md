# Change Proposal: `CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT` (`CR-W3-M17-CONTRACT-GOVERNANCE-SYNC`)

- **Change ID:** `CR-20261122-M17-BUDGET-FUNDING-ALIGNMENT` (Alias: `CR-W3-M17-CONTRACT-GOVERNANCE-SYNC`)
- **Loại CR (`Change Type`):** `ADDITIVE-ALIGNMENT` *(Mở rộng đồng bộ Wave 1–2 `Reviewed` cho Module `M17` & Public Contract `C17` theo `BLK-M17-01..05`; không phá vỡ tương thích ngược, không chạm `SL01-INTERNAL-WORK.md`, `M16`/`C16` hay `00-master/`)*
- **Status:** `Applied` *(Đã áp dụng `100%` đồng thời lên `4` cặp Contract + Module Wave 1–2 `Reviewed` với `[PENDING-BACKSYNC] = 0` và lưu trữ tại `02-specs/changes/archive/`)*
- **Created_At:** `2026-11-22`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `M17-Stage1-2-20261122 (BLK-M17-01..05 Option A — 2026-11-22); ADR-002..006; ADR-009; INV-15; INV-22..28`
- **Baseline Master SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` *(giữ nguyên bất biến `master_unchanged: true`)*

---

## 1. Lý do & Bối cảnh Thay đổi (`Why`)

Trong Chặng 1 & Pha 2 `/grill-me` của Module `M17` (`Ngân sách, Quỹ Media & Kiểm soát Chi tiêu`, `2026-11-22`), Chủ dự án đã phê duyệt `5/5` quyết định kiến trúc `BLK-M17-01..05 = Option A (Recommended)` cho phép ban hành `M17` (`Draft_Complete`) và Public Contract `C17` ([M17-MEDIA-FUNDING-EVENTS.md](../../contracts/M17-MEDIA-FUNDING-EVENTS.md) — `Draft (Surface Frozen)`).

Rà soát chéo bề mặt Hợp đồng Wave 1–2 đã `Reviewed` xác định `4` cặp Contract + Module (`8` tệp `Reviewed`) cần mở rộng additive-only để `M17` vận hành khép kín đúng `INV-01..28`:
1. **`C14/M14`:** `C14 §2.2` cần mở rộng `10` `resource_type` chi tiết của `M17` (`BUDGET | BUDGET_REVISION | BUDGET_LINE | COST_COMMITMENT | COST_ACTUAL_ENTRY | BUDGET_ADJUSTMENT | MEDIA_FUNDING_AUTHORIZATION | MEDIA_FUNDING_LEDGER_ENTRY | HEALTH_EVALUATION | BUDGET_LIFECYCLE_EVENT`) và bổ sung vào Bước 3 kiểm `legal_entity_id` (`CEO-U10`); `C14 §2.6` cần đăng ký ánh xạ bàn giao 2 pha `C17.BUDGET_AND_HEALTH_OWNER -> TASK` (`C17-P07`); `C14 §3.2` thêm `M17` vào consumer `PermissionVersionBumped`; `M14 §4.2 Legal_Hold_Scope_Registry` đồng bộ `4` phạm vi hold của `M17` (`BUDGET | BUDGET_REVISION | COST_COMMITMENT | MEDIA_FUNDING_AUTHORIZATION`).
2. **`C23/M23`:** `C23 §2.1`/`§2.2`/`§2.4`/`§3.2` cần bổ sung `10` `aggregate_type`, `5` `action_type` phê duyệt mới của `M17` (`BUDGET_INITIAL_APPROVAL | BUDGET_REVISION_APPROVAL | COST_COMMITMENT_OVERRIDE | MEDIA_FUNDING_AUTHORIZATION_APPROVAL | MEDIA_CREDIT_CAP_APPROVAL` bên cạnh `BUDGET_OVERRUN` đã có), `5` `owner_resource_type` cho `Assets` / `Download Gateway SEC03`, và consumer `M17` (`ApprovalDecisionRecorded` & `AssetScanStatusUpdated` cho hóa đơn chi phí/ảnh bằng chứng tắt Ads `CLEAN`); `M23 §6.1` & `S-T08` cần khóa rõ ranh giới `privacy_erasure_system_role` (`1` bảng `Nhóm A Content-Immutable` `M17.Budget_Revisions.notes_redacted` vs loại trừ tuyệt đối `4` bảng `Nhóm C` `M17`).
3. **`C20/M20`:** `C20 §2.4` đồng bộ `5` `owner_resource_type` `Download Gateway SEC03`; `C20 §3.2` bổ sung `M17` vào `SubjectErasureExecuted` (`M17.Budget_Revisions.notes_redacted` + bảo toàn `100%` số tiền ngân sách & `4` bảng `Nhóm C`) và `LegalHoldChanged`; `M20` Manifest & `§4.2 Legal_Holds` đồng bộ `4` phạm vi hold và consumer `M17`.
4. **`C24/M24`:** `C24` bổ sung `M17` vào `Consumers`, cấm tường minh toàn bộ `10` `resource_type` của `M17` khỏi `Bulk_Command_Batches` (`INV-25`), và bổ sung dòng `8` sự kiện `M17.*` vào `C24 §3.3` với BOPLA nghiêm ngặt (ẩn `cost_rate_snapshot_json`, `standard_cost_rate`, biên lợi nhuận gộp nội bộ và các dòng `AGENCY_SERVICE_ECONOMICS` / `AGENCY_ACQUISITION_COST` khỏi `PORTAL_CLIENT` `INV-15`, `CEO-U17`); `M24` đồng bộ tổng `80` Subscribed Event Streams, `M24-F06` EARS rule 4 & `Command_Palette_Index` (`BUDGET | MEDIA_FUNDING_AUTHORIZATION`).

---

## 2. Phạm vi Tác động & Ràng buộc Không Đụng chạm (`Impact & Non-Touch`)

| Tệp Bị Tác động (`8` Tệp Wave 1–2 `Reviewed`) | Tóm tắt Thay đổi Additive | Trạng thái Backsync |
| :--- | :--- | :--- |
| [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) | Thêm `9` `resource_type` mới của `M17` (cùng `BUDGET`) vào `§2.2` & Bước 3 `legal_entity_id`, thêm dòng rollup `C17.BUDGET_AND_HEALTH_OWNER -> TASK` vào `§2.6`, thêm `M17` vào `§3.2`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) | Cập nhật `Decision_Ref` & `§4.2 Legal_Hold_Scope_Registry` thêm `4` phạm vi hold `M17` (`BUDGET \| BUDGET_REVISION \| COST_COMMITMENT \| MEDIA_FUNDING_AUTHORIZATION`) | `Synced (0 PENDING-BACKSYNC)` |
| [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) | Thêm `10` `aggregate_type` (`§2.1`), `5` `action_type` mới bên cạnh `BUDGET_OVERRUN` (`§2.2`), `5` `owner_resource_type` vào cả `RegisterAssetVersionInput` & `DownloadGatewayStep3Input` (`§2.4`) & consumer `M17` (`§3.2`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) | Cập nhật `Decision_Ref`, `### 6.1` & `S-T08` (`privacy_erasure_system_role`: thêm `M17.Budget_Revisions.notes_redacted` sau hết lưu trữ kế toán & `Legal_Hold`, loại trừ tuyệt đối `4` bảng `Nhóm C` `M17`) | `Synced (0 PENDING-BACKSYNC)` |
| [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) | Thêm `M17` vào `Consumers`, thêm `5` `owner_resource_type` `M17` vào `§2.4`, thêm `M17` vào `§3.2 SubjectErasureExecuted` & `LegalHoldChanged`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | Cập nhật `Decision_Ref`, Manifest & `§4.2 Legal_Holds` thêm `4` phạm vi hold & consumer `M17` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) | Thêm `M17` vào `Consumers`, cấm tường minh `M17` trong `§2.1` Bulk (`INV-25`), thêm dòng `8` sự kiện `M17.*` sạch BOPLA vào `§3.3`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | Cập nhật `Decision_Ref`, Manifest & `§4.4` (`80` Subscribed Event Streams), `M24-F06` EARS rule 4 & `Command_Palette_Index` (`BUDGET \| MEDIA_FUNDING_AUTHORIZATION`) | `Synced (0 PENDING-BACKSYNC)` |

- **Ranh giới Bảo vệ Không Chạm (`Non-Touch Verified`):**
  - Không chỉnh sửa `02-specs/slices/SL01-INTERNAL-WORK.md`, `M16` / `C16` *(khóa `Simple Mode` tới Bước `20b` Đầu Wave 6 theo `GM-06`)*.
  - Không chỉnh sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` *(đăng ký bổ sung cấp BRD qua `MDQ-17` tại `03-planning/MASTER-DELTA-QUEUE.md`)*.
  - *(Ghi chú: đồng bộ nhẹ giữa `C08 Draft`, `C09 Draft` và `C17 Draft` cho `C09-P08` & `C17-P06 QueryBudgetPeriodCloseReadiness` được thực hiện trực tiếp trong phạm vi `Draft` của Wave 3 theo `BLK-M17-01/03`, không thuộc phạm vi khóa `Reviewed` của CR này.)*

---

## 3. Tiêu chí Kiểm chứng & Đóng CR (`Verification & Closure`)

- [x] `8/8` tệp Contract & Module Wave 1–2 `Reviewed` đã được đồng bộ 2 chiều, đạt **`[PENDING-BACKSYNC] = 0`**.
- [x] Không phá vỡ cấu trúc JSON Schema, không thêm `updated_at`/`row_version` vào bảng `Nhóm C`, không vi phạm `INV-27`.
- [x] Toàn bộ `5` lệnh kiểm chứng kho (`build_module_context.py --build-registry`, `build_delivery_inventory.py`, `verify_delivery_plan.py`, `verify_hrm_integration.py`, `verify_module_spec.py`) vượt qua với `master_unchanged: true`, `application_tests: "Not Run"`.
