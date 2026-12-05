# M01 — Kế hoạch Hoàn thành Module (`Documentation-Only`)

> Kế hoạch điều phối thực thi đặc tả cho `M01` theo [MODULE-COMPLETION-PLAN.md](../templates/MODULE-COMPLETION-PLAN.md) và [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md). Đây là **kế hoạch điều phối**, không thay thế [Master v1.9](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) và không sao chép lặp lại nội dung chi tiết của [M01-CDP-IDENTITY-MERGE.md](../../02-specs/modules/M01-CDP-IDENTITY-MERGE.md) hay [GAPS.md](../GAPS.md).

---

## 1. Định danh, Trạng thái & Ranh giới

- **Module:** `M01` — `CDP & Hồ sơ Khách hàng 360` *(Contacts, Accounts, Contact_Points, Contact_Account_Roles, Channel_Identities, Identity_Links, Duplicate_Candidates, Identity_Merge_Journal, Identity_Merge_Undo_Snapshots, Contact_Import_Batches, Timeline 360 & RFM)*
- **Kế hoạch Wave chủ quản:** [WAVE-2-PLAN.md](../waves/WAVE-2-PLAN.md) *(Module số `1` trong chuỗi `M01 → M03 → M02 → M13`)*
- **Gói ngữ cảnh Protocol v2:** `C:\Users\SONY\.gemini\antigravity\brain\4fd239fc-4313-4a02-901a-b5cfbbba19e8\scratch\context-M01.md` *(đã tái sinh & kiểm `--verify-packet`: `context_valid: true`, `issues: []` tại Bước A ngày `2026-11-18`)*
- **Trạng thái hoàn thành đặc tả:** `Reviewed` *(Đã hoàn tất Pha 0–4, chốt `BLK-M01-01..05`, đóng & archive `CR-20261117-M01-SL02-ALIGNMENT`, nâng cấp trọn vẹn chuẩn Nhóm A tại Bước A theo `DEC-20261118-WAVE1-2-GRILL-ME` gồm `UF-M01-01..03`, `5` chuẩn BA v2, `GM-04` `VN (+84)` + khóa version Merge Preview `409`, `GM-05` `CUTOVER_INFLIGHT` + khóa dòng `SELECT ... FOR UPDATE` & gỡ miễn trừ checker; Chủ dự án phê duyệt nâng `Reviewed` toàn Wave 2 ngày `2026-11-18`)*
- **Ranh giới giai đoạn:** **`Documentation-Only`** (`application_write_scope: null`, `application_tests: "Not Run"`). Không sinh mã nguồn ứng dụng hay triển khai kênh live.

---

## 2. Phạm vi & Nguồn Truy vết (Con trỏ nguồn)

- **Phạm vi IDs sở hữu (`15` owned IDs — `requirements.json`):** `FR01`, `FR02`, `FR03`, `M01-F01`, `M01-F02`, `M01-F03`, `M01-F04`, `M01-F05`, `M01-F06`, `M01-AC01`, `M01-AC02`, `M01-AC03`, `M01-AC04`, `UC15`, `UC18`.
- **Nhóm `missing_owner` liên quan đã quy vùng truy vết (`19` IDs — `GAP-03`):** `CMO-U04`, `CX-U02`, `CX-U12`, `CX-U17`, `CX-U20`, `INT02`, `INT04`, `INT21`, `INT24`, `OC02`, `OC03`, `OC12`, `OC15`, `OC20`, `OC22`, `RV11`, `U05`, `U06`, `WF-U01` *(cộng `U17`, `RV10`, `CR12`, `O06`, `O01`)*.
- **Mục & Dải dòng Master v1.9:**
  - `3.1 CDP và hồ sơ khách hàng 360 độ` (`FR01–03`, `M01-F01–06`, `M01-AC01–04`): `L418–L482`
  - `3.12.2 FR31 Identity liên kênh` & `Identity resolution quy tắc quyết định`: `L1285–L1297`, `L1428–L1435`
  - `4.15 UC15` & `4.18 UC18`: `L2265–L2282`, `L2303–L2313`
  - `5.1`, `5.3 Contacts`, `5.4 Accounts`, `5.13–5.18` (`Contact_Account_Roles`, `Channel_Identities`, `Identity_Merge_Journal`, `CONTRACT-L2844/2846`, `Contact_Points / Identity_Links`, promote dòng `2895`): `L2493`, `L2577–L2607`, `L2764`, `L2817–L2895`
- **ADR & Contract đầu vào bắt buộc:** [ADR-001](../../01-architecture/decisions/ADR-001-BASELINE-AND-STACK.md)..[ADR-008](../../01-architecture/decisions/ADR-008-OMNICHANNEL-CONTRACTS-RECEIPTS-AND-CROSS-EVENTS.md); Contracts: `C14`, `C16`, `C19`, `C20`, `C23`, `C24`.
- **Ngưỡng áp dụng `INV-26..28` cho `M01`:**
  - **`INV-26`:** Áp dụng đầy đủ trên `Contact_Import_Batches` (`UC15`) với 3-pha `Claim -> Micro-Commit (pre_commit_attempted_at) -> Result Commit`, `lease_owner_id`, `lease_token`, `last_attempted_lease_token`, `pre_socket_reclaim_count` (`> 3 -> FAILED_TERMINAL`), và đầy đủ trạng thái Reaper 8 nhánh.
  - **`INV-27`:** `Identity_Merge_Journal` (`Nhóm C`) áp dụng **`Redact-Before-Insert` (`ADR-004 L40`)** chỉ lưu UUID tham chiếu & enum phi PII (không mở `UPDATE` trái `M23 §6.1` / `S-T08`), còn bản sao PII mã hóa tạm lưu ở bảng `Nhóm A` `Identity_Merge_Undo_Snapshots` (`retention_expires_at`, `[OPEN-GAP: GAP-M01-04]`) và xóa/ẩn danh chuẩn `Nhóm A` khi nhận `M20.SubjectErasureExecuted` ngoài `Legal_Hold` (cùng `Contacts`, `Accounts`, `Contact_Points`, `Channel_Identities`, `Identity_Links`, `Duplicate_Candidates`, `Contact_Account_Roles.end_reason`, `Contact_Import_Batches.summary_json`). `GAP-M16-07` (`M16.Task_Submissions`) không chặn `M01`.
  - **`INV-28`:** Áp dụng toàn phần (tách `200 OK` vs `409 Conflict` trong `## 6.2`, đồng bộ 3 chiều `active-task.json`, `DECOMPOSITION-PLAN.md`, `02-specs/README.md`).

---

## 3. Đầu ra Cần Hoàn thành

- [x] **Đặc tả Module:** [M01-CDP-IDENTITY-MERGE.md](../../02-specs/modules/M01-CDP-IDENTITY-MERGE.md) (đủ `6` mục chuẩn, `### 3.0A/3.0B`, `### 4.1–4.4`, `12` bảng tách `ADR-004`, `9` cột trace cho `15` owned + `19` `missing_owner` + `5` boundary IDs, `6` chức năng EARS có rule/test back-links, `10` cột test matrix `Not Run`).
- [x] **Public Contract (`C01`):** [M01-IDENTITY-PROFILE-EVENTS.md](../../02-specs/contracts/M01-IDENTITY-PROFILE-EVENTS.md) (`Reviewed` — `6` cổng đồng bộ gồm `RequestIdentityMerge` + `6` Published Events qua `M23-F12` `Lane 2` + `12` mục chuẩn + JSON Schema & Examples chuẩn).
- [x] **Change Proposal Đã Đóng & Lưu trữ:** [CR-20261117-M01-SL02-ALIGNMENT.md](../../02-specs/changes/archive/CR-20261117-M01-SL02-ALIGNMENT.md) (`Applied & Archived` — đồng bộ `M14`/`C14` FK `target_workspace_id` & `resource_type`, `M20`/`C20` SSoT `Channel_Identities` & `LegalHoldChanged`, `M19`/`C19`, `M23`/`C23` `CONTACT_MERGE_DUAL_CONTROL`, và `C24 §3.3`).
- [x] **Đồng bộ Kho & Đăng ký:** [GAPS.md](../GAPS.md) (`GAP-M01-01..04` đủ `7` trường), [02-specs/README.md](../../02-specs/README.md), [DECOMPOSITION-PLAN.md](../DECOMPOSITION-PLAN.md), [active-task.json](../agent/active-task.json), [PROGRESS.md](../agent/PROGRESS.md), [CONTRACTS-REGISTRY.md](../../02-specs/CONTRACTS-REGISTRY.md).

---

## 4. Trình tự Xử lý & Tiến trình Từng Pha

| Bước | Pha | Mục tiêu & Hành động | Trạng thái | Ghi chú / Phiên |
|---|---|---|---|---|
| 1 | Pha 0–1 (`Grounding`) | Sinh/verify `context-M01.md` + đọc Master, ADRs & Contracts Wave 1 | `Completed` | Phiên 17/11/2026 (`Wave 2 Init + M01`) |
| 2 | Pha 2 (`Clarify`) | Rà checklist + domain lenses; chốt `4` quyết định Tầng 1 `BLK-M01-01..04` qua `ask_question` (`A1..A4`) | `Completed` | Chủ dự án xác nhận phương án `A1..A4` |
| 3 | Pha 3 (`Author`) | Verify lại packet; soạn `M01-CDP-IDENTITY-MERGE.md`, `C01`, `GAP-M01-01..04` & `CR-20261117-M01-SL02-ALIGNMENT` | `Completed` | Mở rộng CR đồng bộ cả `C14/M14`, `C19/M19`, `C20/M20`, `C23/M23`, `C24` |
| 4 | Pha 4 (`Analyze & Verify`) | Chạy Fresh-Context Re-Audit bằng `research` subagent; vá sạch toàn bộ `CRITICAL`/`HIGH`/`MEDIUM`; archive CR (`0` `[PENDING-BACKSYNC]`); chạy `--build-registry` + `4` lệnh `05-tools/` | `Completed` | Xác nhận `M01-AC04` chuẩn Master `L479` & pure `Nhóm C` `INV-27` |
| 5 | Kết phiên (`Handoff`) | Đồng bộ sổ bàn giao, hoàn tất Wave 2 & được Chủ dự án ký nâng `Reviewed` ngày `2026-11-18` | `Completed` | Đạt `Reviewed` toàn Wave 2 (`Documentation-Only`; `application_tests: Not Run`) |

---

## 5. Kỷ luật Chạy Liên tục & Điểm Phải Dừng Chờ (`Blocking Register`)

| ID Chặn | Vấn đề / Quyết định | Phân loại | Nguồn Chốt | Kết quả Giải quyết | Trạng thái |
|---|---|---|---|---|---|
| `BLK-M01-01` | SSoT bảng `Channel_Identities` (`Master 5.16 L2817` vs `M20 L492`) | `Decision` | Chủ dự án (`A1`) | `M01` sở hữu SSoT `Channel_Identities`; đã cập nhật `M20` L30 & L492 qua `CR-20261117-M01-SL02-ALIGNMENT`; `FR31` giữ `M03` tiêu thụ `C01`. | `Closed` |
| `BLK-M01-02` | Mô hình `owner_user_id` & `13` bucket offboarding `C14` / `M24-F03` | `Decision` | Chủ dự án (`A2`) | Không đưa `CONTACT`/`ACCOUNT` vào `13` bucket `C14` hay `M24-F03` Bulk; quyền theo `Workspace` + `Entity_Team_Grants` + owner `Lead/Deal/Conversation`. | `Closed` |
| `BLK-M01-03` | Quy tắc Merge/Undo (`OC12`) & duyệt kép khi dính open `Deals/Contracts` | `Decision` | Chủ dự án (`A3`) | Undo khôi phục `identity_status` pre-merge, giữ bản ghi sau `merged_at` ở `survivor` + `REASSIGN_REVIEW_REQUIRED`; `Maker != Checker` (`M23-F04`) khi `TEAM` mode có open `Deals/Contracts` hai bên; chặn `Legal_Hold`/`REDACTED`. | `Closed` |
| `BLK-M01-04` | Bề mặt `C01` & cơ chế `Timeline 360` (`M01-F05`) | `Decision` | Chủ dự án (`A4` & `GM-04`) | `C01` gồm `6` Synchronous Ports (thêm `RequestIdentityMerge` khóa version preview `409`) + `6` Events `Lane 2` (`M23-F12`); `Timeline 360` truy vấn federated qua `M24-F06` lọc live ACL `M14` & `SEC03`, không cache riêng hay leak count. | `Closed` |
| `BLK-M01-05` | Hướng FK `M14.Workspace_Account_Links` ở `SL02` (`M14 L598`) | `Dependency` | `CR-20261117-M01-SL02-ALIGNMENT` | Đã sửa `M14 L598` sang `target_workspace_id` (`AGENCY`) và đóng/archive CR sạch. | `Closed` |

---

## 6. Điều kiện Hoàn thành & Kiểm chứng Bắt buộc

1. Bao phủ `100%` (`15/15`) owned IDs và `19/19` `missing_owner` liên quan (`GAP-03`); truy vết khép kín sang `M01-F01..06` / `C01` / `## 6.2` (`Not Run`).
2. Toàn bộ `BLK-M01-01..05` đã `Closed`; `CR-20261117-M01-SL02-ALIGNMENT` đã áp dụng & lưu trữ tại `02-specs/changes/archive/`; `0` `[PENDING-BACKSYNC]`; `GAP-M01-01..04` đã đăng ký đủ `7` trường vào [GAPS.md](../GAPS.md).
3. `M01` và `C01` đạt **`Reviewed`** (`OWNER-SIGNOFF-WAVE2-REVIEWED-20261118`), vượt qua đủ `--build-registry` + `build_delivery_inventory.py` + `verify_delivery_plan.py` + `verify_hrm_integration.py` + `verify_module_spec.py` với `application_tests: "Not Run"` trong giai đoạn **`Documentation-Only`**.
