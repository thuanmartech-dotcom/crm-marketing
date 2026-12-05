# Change Proposal: `CR-20261117-M01-SL02-ALIGNMENT` — Đồng bộ Hướng FK `M14.Workspace_Account_Links`, SSoT `Channel_Identities` & Các Cổng/Sự kiện Tương tác Trực tiếp cho `M01` (`SL02`)

## 1. Thông tin đề xuất

- **Mã đề xuất:** `CR-20261117-M01-SL02-ALIGNMENT`
- **Trạng thái:** `Applied & Archived` *(đã áp dụng đầy đủ vào `M14/C14`, `M20/C20`, `M19/C19`, `M23/C23`, `C24`, `M01/C01` & `CONTRACTS-REGISTRY.md`, và lưu trữ vào `02-specs/changes/archive/`)*
- **Baseline Master tham chiếu:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v1.9`, `SHA-256: b6a3279f328e96e1e97d845e209be7a326516a0dba5e3a033d88e1f2162e421c`)
- **Phân loại nguồn:** `[PROPOSED-EXTENSION]` *(đồng bộ additive các điểm chạm trực tiếp của Wave 1 với `M01`, giữ nguyên nhãn `[PROPOSED]` & không sửa Master v1.9)*
- **Dấu vết phê duyệt (`Approval Trace`):**
  - `Approved_By:` Chủ dự án *(Ủy quyền xử lý CR trực tiếp liên quan để khép module `M01` theo đề bài Wave 2 + xác nhận `A1..A4` ngày `2026-11-17`)*
  - `Approved_Scope:` (1) Sửa lỗi định hướng cột Composite FK `Workspace_Account_Links -> M01.Accounts` tại `M14` L598 sang `target_workspace_id` (`AGENCY` workspace theo `Master 5.1 L2493` & `M14 L201/459`) và đồng bộ `Portal_Clients.contact_id` `SL02`; (2) Bổ sung additive `M01` sub-resource types (`CHANNEL_IDENTITY`..`RFM_POLICY_RUN`), `M01` Consumer trong `C14` & đối xứng `C14 §3.3` (`M01.ContactMerged/Unmerged/AccountRoleChanged`); (3) Cập nhật SSoT `Channel_Identities` về `M01` tại `M20` L30 & L492 theo quyết định `A1`, thêm `MERGE_UNDO_SNAPSHOT` ở `Retention_Policies` (`GAP-M01-04`), thêm `M01` + `CONTACT \| ACCOUNT` vào `M20.LegalHoldChanged` tại `M20` & `C20`, và đồng bộ `C20 §3.3` (`M01.IdentityLinked/ContactMerged/Unmerged`); (4) Cập nhật hygiene đồng bộ `Outbound_Intents.contact_id` & `RV11` ở `M19`/`C19` cùng `C19 §3.3` (`M01.ContactMerged/Unmerged`) và chuẩn hóa enum `provider` giữa `C01`–`C19`; (5) Bổ sung `M01` + `CONTACT_MERGE_DUAL_CONTROL` vào `C23.EvaluateApprovalMatrix` & `M23.ApprovalDecisionRecorded` (vẫn giữ nguyên `M23 §6.1`/`S-T08` do `M01.Identity_Merge_Journal` thuần phi-PII `Redact-Before-Insert`); (6) Đăng ký `6` sự kiện `M01.*` vào `C24 §3.3` và đồng bộ `M24` (`L19`, `L36`, `L280`) cho `Command_Palette_Index` & `CUSTOMER_360_TIMELINE`.
  - `Decision_Ref:` `CR-20261117-M01-SL02-ALIGNMENT; WAVE2-M01-CLARIFY-A1..A4`
  - `Approved_At:` `2026-11-17`
- **Tài liệu ảnh hưởng:**
  - [M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md), [M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md)
  - [M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md), [M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md)
  - [M19-INTEGRATION-ADAPTERS-OUTBOX.md](../../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md), [M19-DURABLE-INGEST-OUTBOX.md](../../contracts/M19-DURABLE-INGEST-OUTBOX.md)
  - [M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md), [M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)
  - [M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)
  - [M01-CDP-IDENTITY-MERGE.md](../../modules/M01-CDP-IDENTITY-MERGE.md), [M01-IDENTITY-PROFILE-EVENTS.md](../../contracts/M01-IDENTITY-PROFILE-EVENTS.md)
  - [CONTRACTS-REGISTRY.md](../../CONTRACTS-REGISTRY.md), [PROGRESS.md](../../../03-planning/agent/PROGRESS.md)

---

## 2. Mâu thuẫn, Bổ sung & Kiểm chứng

1. **Lỗi định hướng cột Composite FK tại `M14` (`BLK-M01-05`):** Sửa `M14` L598 sang `(tenant_id, target_workspace_id, client_account_id) -> M01.Accounts(tenant_id, workspace_id, id)` và làm rõ liên kết `Portal_Clients.contact_id` qua `SL02`.
2. **SSoT `Channel_Identities` & Privacy/Hold (`BLK-M01-01 / A1`):** Cập nhật `M20` L30 & L492 về `M01`; giữ `Identity_Merge_Journal (Nhóm C)` thuần `Redact-Before-Insert` (không chạm `M23 §6.1` hay `GAP-M16-07`); mở `M20.Retention_Policies (MERGE_UNDO_SNAPSHOT)` (`GAP-M01-04`) và đồng bộ `M20.LegalHoldChanged` cho `M01`.
3. **Đồng bộ Additive các Cổng Wave 1 & Wave 1.5 (`Fresh-Context Re-Audit`):** Bổ sung `M01` vào `C14` `resource_type`/Events/`§3.3`, `C19/M19` `RV11`/`Outbound_Intents` hygiene/`C19 §3.3` & chuẩn hóa enum `provider` `C01`–`C19`, `C20 §3.3` (`M01.IdentityLinked/ContactMerged/Unmerged`), `C23/M23` `EvaluateApprovalMatrix` (`CONTACT_MERGE_DUAL_CONTROL`), và `C24 §3.3` + `M24` (`L19`, `L36`, `L280` tiêu thụ `6` sự kiện `M01.*` cho `Command_Palette_Index` & `CUSTOMER_360_TIMELINE`).

---

## 3. Tiêu chí Nghiệm thu (`Acceptance Criteria`)

- [x] `M14` L598 hướng FK đúng về `target_workspace_id` (`AGENCY`) và `C14` đồng bộ `resource_type`/Consumer `M01`.
- [x] `M20`/`C20` ghi nhận SSoT `Channel_Identities = M01`, thêm `MERGE_UNDO_SNAPSHOT` & `LegalHoldChanged` cho `M01`.
- [x] `M23`/`C23`, `M19`/`C19` & `C24` đồng bộ additive cho `M01` mà không phá vỡ bất biến Wave 1/1.5 (`GAP-M16-07` & `M23 S-T08` giữ nguyên).
- [x] Pass `--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py` với `0 [PENDING-BACKSYNC]`, test ứng dụng giữ `Not Run`, CR chuyển sang `Applied & Archived`.
