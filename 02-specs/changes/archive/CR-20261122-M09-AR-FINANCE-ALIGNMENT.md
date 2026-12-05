# Change Proposal: `CR-20261122-M09-AR-FINANCE-ALIGNMENT`

- **Change ID:** `CR-20261122-M09-AR-FINANCE-ALIGNMENT`
- **Loại CR (`Change Type`):** `ADDITIVE-ALIGNMENT` *(Mở rộng đồng bộ Wave 1–2 `Reviewed` cho Module `M09` & Public Contract `C09` theo `BLK-M09-01..05`; không phá vỡ tương thích ngược, không chạm `SL01-INTERNAL-WORK.md`, `M16`/`C16` hay `00-master/`)*
- **Status:** `Applied` *(Đã áp dụng `100%` đồng thời lên `5` cặp Contract + Module Wave 1–2 `Reviewed` với `[PENDING-BACKSYNC] = 0` và lưu trữ tại `02-specs/changes/archive/`)*
- **Created_At:** `2026-11-22`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `M09-Stage1-2-20261119 (BLK-M09-01..05 Option A — 2026-11-19); ADR-002..007; INV-22..28`
- **Baseline Master SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` *(giữ nguyên bất biến `master_unchanged: true`)*

---

## 1. Lý do & Bối cảnh Thay đổi (`Why`)

Trong Chặng 1 & Pha 2 `/grill-me` của Module `M09` (`Nghĩa vụ thu, Nhận tiền, Phân bổ, Hoàn tiền & Đối soát`, `2026-11-19`), Chủ dự án đã phê duyệt `5/5` quyết định kiến trúc `BLK-M09-01..05 = Option A (Recommended)` cho phép ban hành `M09` (`Draft_Complete`) và Public Contract `C09` (`M09-ALLOCATION-REFUND-EVENTS.md` — `Draft (Surface Frozen)`).

Rà soát chéo bề mặt Hợp đồng Wave 1–2 đã `Reviewed` phát hiện `5` điểm cần mở rộng additive-only để `M09` vận hành khép kín đúng `INV-01..28` mà không còn lỗ hổng contract:
1. **`C23/M23`:** `C23 §2.2 EvaluateApprovalMatrixInput.domain_module` chưa có `M09` và chưa đăng ký `7` `action_type` tài chính của `M09`; `C23 §2.1`/`§2.4`/`§3.2` cần bổ sung `aggregate_type`, `owner_resource_type` chứng từ `M09` & consumer `M09`; `M23 §6.1` & `S-T08` cần khóa rõ ranh giới `privacy_erasure_system_role` (`4` trường memo `Nhóm A` tôn trọng lưu trữ kế toán pháp định `CONTRACT_ACCOUNTING` vs loại trừ tuyệt đối `5` bảng sổ cái `Nhóm C`).
2. **`C14/M14`:** `C14 §2.2` cần mở rộng `resource_type` cho các bảng `M09` và bổ sung vào Bước 3 kiểm `legal_entity_id` (`CEO-U10`); `C14 §2.6` cần đăng ký ánh xạ bàn giao 2 pha `C09.RECONCILIATION_CASE_OWNER -> TASK` (`C09-P07`); `C14 §3.2` thêm `M09` vào consumer; `M14 §4.2 Legal_Hold_Scope_Registry` đồng bộ các phạm vi hold mới của `M09`.
3. **`C20/M20`:** `C20 §2.4` đồng bộ `owner_resource_type` `Download Gateway SEC03` cho chứng từ `M09`; `C20 §3.2` bổ sung `M09` vào `SubjectErasureExecuted` (`4` trường memo `Nhóm A` + lưu trữ kế toán pháp định, bảo toàn `100%` số tiền & `5` bảng `Nhóm C`) và `LegalHoldChanged`; `M20 §4.2 Legal_Holds` đồng bộ `target_scope_type`.
4. **`C24/M24`:** `C24 §2.1` ghi tường minh cấm `M09` (`PAYMENT`, `PAYMENT_OBLIGATION`, `PAYMENT_ALLOCATION`, `REFUND_RESERVATION`, `FINANCE_PERIOD`, `OBLIGATION_ADJUSTMENT`) khỏi `Bulk_Command_Batches` (`INV-25`); `C24 §3.3` & `M24` bổ sung `7` sự kiện `M09.*` (nâng tổng lên `65` Subscribed Event Streams), lập chỉ mục `Command_Palette_Index (PAYMENT | PAYMENT_OBLIGATION)` sạch BOPLA, và tôn trọng `dispute_active` / `suppress_automation_on_cutover`.
5. **`C01/M01`:** `C01 §3.3` & `M01` bổ sung `M09` làm consumer của `M01.ContactMerged` / `M01.ContactUnmerged` theo đúng `Master 3.1.2 L444` (giữ nguyên bất biến chủ thể trên chứng từ tài chính đã ghi nhận, chỉ làm mới gợi ý trên `Reconciliation_Cases` đang mở).

---

## 2. Phạm vi Tác động & Ràng buộc Không Đụng chạm (`Impact & Non-Touch`)

| Tệp Bị Tác động (`10` Tệp Wave 1–2 `Reviewed`) | Tóm tắt Thay đổi Additive | Trạng thái Backsync |
| :--- | :--- | :--- |
| [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) | Thêm `M09` & `7` `action_type` vào `§2.2`, thêm `M09` `aggregate_type` (`§2.1`), `owner_resource_type` (`§2.4`) & consumer (`§3.2`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) | Cập nhật `Decision_Ref`, `### 6.1` & `S-T08` (`privacy_erasure_system_role`: thêm `4` bảng `Nhóm A` `M09` gồm `4` memo + `Payments.payer_name_raw` cá nhân sau hết `CONTRACT_ACCOUNTING`, loại trừ `5` bảng `Nhóm C` `M09`) | `Synced (0 PENDING-BACKSYNC)` |
| [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) | Thêm `12` `resource_type` `M09` vào `§2.2` & Bước 3 `legal_entity_id`, thêm dòng rollup `C09.RECONCILIATION_CASE_OWNER -> TASK` (đủ `7` `case_type` gồm `SALES_MATCH_PROPOSAL`) vào `§2.6`, thêm `M09` vào `§3.2`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) | Cập nhật `Decision_Ref` & `§4.2 Legal_Hold_Scope_Registry` thêm `5` phạm vi hold `M09` | `Synced (0 PENDING-BACKSYNC)` |
| [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) | Thêm `7` `owner_resource_type` `M09` vào `§2.4`, thêm `M09` vào `§3.2 SubjectErasureExecuted` (`4` memo `Nhóm A` + `Payments.payer_name_raw` cá nhân sau hết `CONTRACT_ACCOUNTING`) & `LegalHoldChanged`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | Cập nhật `Decision_Ref` & `§4.2 Legal_Holds` thêm `5` phạm vi hold `M09` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) | Bổ sung `M07/M08/M09` vào `Consumers` tiêu đề, cấm tường minh `M09` trong `§2.1` Bulk (`INV-25`), thêm dòng `7` sự kiện `M09.*` vào `§3.3`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | Cập nhật `Decision_Ref`, Manifest (`65` Subscribed Event Streams), `M24-F06` EARS rule 4 & `Command_Palette_Index` (`PAYMENT \| PAYMENT_OBLIGATION`) | `Synced (0 PENDING-BACKSYNC)` |
| [M01-IDENTITY-PROFILE-EVENTS.md](../../contracts/M01-IDENTITY-PROFILE-EVENTS.md) | Thêm `M09` vào `§3.3` (`ContactMerged` & `ContactUnmerged` giữ bất biến chứng từ đã chốt `L444`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M01-CDP-IDENTITY-MERGE.md](../../modules/M01-CDP-IDENTITY-MERGE.md) | Cập nhật `Decision_Ref` & bổ sung liên kết `[C09]` trong Manifest Consumers | `Synced (0 PENDING-BACKSYNC)` |

- **Ranh giới Bảo vệ Không Chạm (`Non-Touch Verified`):**
  - Không chỉnh sửa `02-specs/slices/SL01-INTERNAL-WORK.md`, `M16` / `C16` *(khóa `Simple Mode` tới Bước `20b` Đầu Wave 6 theo `GM-06`)*.
  - Không chỉnh sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` *(đăng ký bổ sung cấp BRD qua `MDQ-15` tại `03-planning/MASTER-DELTA-QUEUE.md`)*.
  - *(Ghi chú: đồng bộ nhẹ giữa `C08 Draft` và `C09 Draft` được thực hiện trực tiếp trong phạm vi `Draft` của Wave 3 theo `BLK-M09-01`, không thuộc phạm vi khóa `Reviewed` của CR này.)*

---

## 3. Tiêu chí Kiểm chứng & Đóng CR (`Verification & Closure`)

- [x] `10/10` tệp Contract & Module Wave 1–2 `Reviewed` đã được đồng bộ 2 chiều, đạt **`[PENDING-BACKSYNC] = 0`**.
- [x] Không phá vỡ cấu trúc JSON Schema, không thêm `updated_at`/`row_version` vào bảng `Nhóm C`, không vi phạm `INV-27`.
- [x] Toàn bộ `5` lệnh kiểm chứng kho (`build_module_context.py --build-registry`, `build_delivery_inventory.py`, `verify_delivery_plan.py`, `verify_hrm_integration.py`, `verify_module_spec.py`) vượt qua với `master_unchanged: true`, `application_tests: "Not Run"`.
