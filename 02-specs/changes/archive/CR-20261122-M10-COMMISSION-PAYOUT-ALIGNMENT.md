# Change Proposal: `CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT`

- **Change ID:** `CR-20261122-M10-COMMISSION-PAYOUT-ALIGNMENT`
- **Loại CR (`Change Type`):** `ADDITIVE-ALIGNMENT` *(Mở rộng đồng bộ Wave 1–2 `Reviewed` cho Module `M10` & Public Contract `C10` theo `BLK-M10-01..05`; không phá vỡ tương thích ngược, không chạm `SL01-INTERNAL-WORK.md`, `M16`/`C16` hay `00-master/`)*
- **Status:** `Applied` *(Đã áp dụng `100%` đồng thời lên `5` cặp Contract + Module Wave 1–2 `Reviewed` với `[PENDING-BACKSYNC] = 0` và lưu trữ tại `02-specs/changes/archive/`)*
- **Created_At:** `2026-11-22`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `M10-Stage1-2-20261122 (BLK-M10-01..05 Option A — 2026-11-22); ADR-002..005; ADR-009; INV-22..28`
- **Baseline Master SHA-256:** `b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c` *(giữ nguyên bất biến `master_unchanged: true`)*

---

## 1. Lý do & Bối cảnh Thay đổi (`Why`)

Trong Chặng 1 & Pha 2 `/grill-me` của Module `M10` (`Hoa hồng, Quyền hưởng & Tuyến Chi trả`, `2026-11-22`), Chủ dự án đã phê duyệt `5/5` quyết định kiến trúc `BLK-M10-01..05 = Option A (Recommended)` cho phép ban hành `M10` (`Draft_Complete`) và Public Contract `C10` (`M10-COMMISSION-PAYOUT-ROUTE.md` — `Draft (Surface Frozen)`).

Rà soát chéo bề mặt Hợp đồng Wave 1–2 đã `Reviewed` phát hiện `5` cặp Contract + Module cần mở rộng additive-only để `M10` vận hành khép kín đúng `INV-01..28`:
1. **`C14/M14`:** `C14 §2.2` cần mở rộng `10` `resource_type` chi tiết của `M10` (`COMMISSION_POLICY_SNAPSHOT | COMMISSION_POOL | COMMISSION_POOL_SHARE | COMMISSION_ENTRY | COMMISSION_STATUS_EVENT | COMMISSION_ADJUSTMENT | COMMISSION_PAYOUT_BATCH | COMMISSION_PAYOUT_RESERVATION | PAYOUT_SETTLEMENT_EVENT | COMMISSION_DISPUTE`) và bổ sung vào Bước 3 kiểm `legal_entity_id` (`CEO-U10`); `C14 §2.6` cần đăng ký ánh xạ bàn giao 2 pha `C10.COMMISSION_DISPUTE_OWNER -> TASK` (`C10-P07`) đồng thời khóa bất biến `Commission_Pool_Shares` lịch sử (`M10-AC03`/`OC18`); `C14 §3.2` thêm `M10` vào consumer; `M14 §4.2 Legal_Hold_Scope_Registry` đồng bộ `4` phạm vi hold của `M10`.
2. **`C23/M23`:** `C23 §2.1`/`§2.2`/`§2.4`/`§3.2` cần bổ sung `7` `aggregate_type`, `6` `action_type` phê duyệt mới của `M10` (bên cạnh `COMMISSION_ADJUSTMENT` đã có), `4` `owner_resource_type` cho `Assets` / `Download Gateway SEC03`, và consumer `M10` (`ApprovalDecisionRecorded` & `AssetScanStatusUpdated` cho chứng từ UNC/dispute `CLEAN`); `M23 §6.1` & `S-T08` cần khóa rõ ranh giới `privacy_erasure_system_role` (`2` bảng `Nhóm A` `M10.Commission_Disputes` & `M10.Payout_Batches` tôn trọng lưu trữ kế toán–thuế TNCN–lao động vs loại trừ tuyệt đối `4` bảng `Nhóm C` `M10`).
3. **`C20/M20`:** `C20 §2.4` đồng bộ `4` `owner_resource_type` `Download Gateway SEC03`; `C20 §3.2` bổ sung `M10` vào `SubjectErasureExecuted` (`2` bảng `Nhóm A` + bảo toàn `100%` số tiền/thuế TNCN/quyền hưởng lịch sử & `4` bảng `Nhóm C`) và `LegalHoldChanged`; `M20` Manifest & `§4.2 Legal_Holds` đồng bộ `4` phạm vi hold và consumer `M10`.
4. **`C24/M24`:** `C24` bổ sung `M10` vào `Consumers`, cấm tường minh toàn bộ `10` `resource_type` của `M10` khỏi `Bulk_Command_Batches` (`INV-25`), và bổ sung dòng `7` sự kiện `M10.*` vào `C24 §3.3` với BOPLA nghiêm ngặt (ẩn số tiền hoa hồng khỏi tiêu đề push & search subtitle, chặn cứng `PORTAL_CLIENT` `CEO-U17`); `M24` đồng bộ tổng `72` Subscribed Event Streams, `M24-F06` EARS rule 4 & `Command_Palette_Index` (`COMMISSION_PAYOUT_BATCH | COMMISSION_DISPUTE`).
5. **`C19/M19`:** `C19` & `M19` bổ sung `M10` vào `Consumers`, ví dụ `source_domain_ref` (`m10_payout`), ví dụ `source_resource_type` (`COMMISSION_PAYOUT_BATCH | COMMISSION_PAYOUT_RESERVATION`), và ghi rõ `M19.OutboundDispatchResulted` cho nhánh `P1` chi ngân hàng trực tiếp (`ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF` ở `SL05`, `allow_auto_retry = false`, `risk_class = 'PAYMENT_EXECUTION'`, `UNKNOWN_OUTCOME` khóa vĩnh viễn `Commission_Payout_Reservations` theo `INV-26`).

---

## 2. Phạm vi Tác động & Ràng buộc Không Đụng chạm (`Impact & Non-Touch`)

| Tệp Bị Tác động (`10` Tệp Wave 1–2 `Reviewed`) | Tóm tắt Thay đổi Additive | Trạng thái Backsync |
| :--- | :--- | :--- |
| [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md) | Thêm `8` `resource_type` `M10` vào `§2.2` & Bước 3 `legal_entity_id`, thêm dòng rollup `C10.COMMISSION_DISPUTE_OWNER -> TASK` (bảo toàn quyền hưởng lịch sử `M10-AC03`/`OC18`) vào `§2.6`, thêm `M10` vào `§3.2`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md) | Cập nhật `Decision_Ref` & `§4.2 Legal_Hold_Scope_Registry` thêm `4` phạm vi hold `M10` (`COMMISSION_ENTRY \| COMMISSION_ADJUSTMENT \| COMMISSION_PAYOUT_BATCH \| COMMISSION_DISPUTE`) | `Synced (0 PENDING-BACKSYNC)` |
| [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md) | Thêm `7` `aggregate_type` (`§2.1`), `6` `action_type` mới bên cạnh `COMMISSION_ADJUSTMENT` (`§2.2`), `4` `owner_resource_type` (`§2.4`) & consumer `M10` (`§3.2`), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md) | Cập nhật `Decision_Ref`, `### 6.1` & `S-T08` (`privacy_erasure_system_role`: thêm `M10.Commission_Disputes.description/resolution_notes` & `M10.Payout_Batches.notes` sau hết lưu trữ kế toán–lao động & `Legal_Hold`, loại trừ tuyệt đối `4` bảng `Nhóm C` `M10`) | `Synced (0 PENDING-BACKSYNC)` |
| [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md) | Thêm `M10` vào `Consumers`, thêm `4` `owner_resource_type` `M10` vào `§2.4`, thêm `M10` vào `§3.2 SubjectErasureExecuted` & `LegalHoldChanged`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md) | Cập nhật `Decision_Ref`, Manifest & `§4.2 Legal_Holds` thêm `4` phạm vi hold & consumer `M10` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md) | Thêm `M10` vào `Consumers`, cấm tường minh `M10` trong `§2.1` Bulk (`INV-25`), thêm dòng `7` sự kiện `M10.*` sạch BOPLA vào `§3.3`, cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md) | Cập nhật `Decision_Ref`, Manifest & `§4.4` (`72` Subscribed Event Streams), `M24-F06` EARS rule 4 & `Command_Palette_Index` (`COMMISSION_PAYOUT_BATCH \| COMMISSION_DISPUTE`) | `Synced (0 PENDING-BACKSYNC)` |
| [M19-DURABLE-INGEST-OUTBOX.md](../../contracts/M19-DURABLE-INGEST-OUTBOX.md) | Thêm `M10` (`P1` OFF ở `SL05`) vào `Consumers`, `m10_payout` vào `source_domain_ref`, bổ sung `M10` vào `M19.OutboundDispatchResulted` (`allow_auto_retry = false`, `UNKNOWN_OUTCOME` khóa vĩnh viễn), cập nhật `Decision_Ref` | `Synced (0 PENDING-BACKSYNC)` |
| [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md) | Cập nhật `Decision_Ref` & ghi rõ `M10` (`ENABLE_M10_DIRECT_PAYOUT_BANK_P1 = OFF` ở `SL05`, `allow_auto_retry = false`) trong Manifest ranh giới | `Synced (0 PENDING-BACKSYNC)` |

- **Ranh giới Bảo vệ Không Chạm (`Non-Touch Verified`):**
  - Không chỉnh sửa `02-specs/slices/SL01-INTERNAL-WORK.md`, `M16` / `C16` *(khóa `Simple Mode` tới Bước `20b` Đầu Wave 6 theo `GM-06`)*.
  - Không chỉnh sửa `00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md` *(đăng ký bổ sung cấp BRD qua `MDQ-16` tại `03-planning/MASTER-DELTA-QUEUE.md`)*.
  - *(Ghi chú: đồng bộ nhẹ giữa `C09 Draft` và `C10 Draft` cho `C09-P08 AcquireOpenCommissionPeriodFence` & `C10-P06 QueryCommissionPeriodCloseReadiness` được thực hiện trực tiếp trong phạm vi `Draft` của Wave 3 theo `BLK-M10-01`, không thuộc phạm vi khóa `Reviewed` của CR này.)*

---

## 3. Tiêu chí Kiểm chứng & Đóng CR (`Verification & Closure`)

- [x] `10/10` tệp Contract & Module Wave 1–2 `Reviewed` đã được đồng bộ 2 chiều, đạt **`[PENDING-BACKSYNC] = 0`**.
- [x] Không phá vỡ cấu trúc JSON Schema, không thêm `updated_at`/`row_version` vào bảng `Nhóm C`, không vi phạm `INV-27`.
- [x] Toàn bộ `5` lệnh kiểm chứng kho (`build_module_context.py --build-registry`, `build_delivery_inventory.py`, `verify_delivery_plan.py`, `verify_hrm_integration.py`, `verify_module_spec.py`) vượt qua với `master_unchanged: true`, `application_tests: "Not Run"`.
