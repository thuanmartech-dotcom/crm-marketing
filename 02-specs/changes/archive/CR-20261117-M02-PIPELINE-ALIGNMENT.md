# Change Proposal: `CR-20261117-M02-PIPELINE-ALIGNMENT`

- **Mã CR:** `CR-20261117-M02-PIPELINE-ALIGNMENT`
- **Trạng thái:** `Applied & Archived` *(Đã hoàn tất toàn bộ đuôi `C23#L344`, hygiene số đếm `AUD-W1-04`, đồng bộ `5` tệp điều phối `ISS-01` và đóng lưu trữ tại Bước A ngày `2026-11-18` theo `DEC-20261118-WAVE1-2-GRILL-ME` với `[PENDING-BACKSYNC] = 0`)*
- **Ngày đề xuất:** `2026-11-17` • **Ngày đóng & lưu trữ:** `2026-11-18`
- **Dấu vết phê duyệt:** `Approved_By: Chủ dự án` • `Approved_Scope: M02/C02 Additive Alignment across Wave 1/1.5 (C14/M14, C19/M19, C20/M20, C23/M23, C24/M24) & Wave 2 (C01/M01, C03/M03)` • `Decision_Ref: CR-20261117-M02-PIPELINE-ALIGNMENT; DEC-20261118-WAVE1-2-GRILL-ME` • `Approved_At: 2026-11-18`
- **Phạm vi tác động (`Additive Non-Breaking`):**
  - **Tài liệu `Reviewed` Wave 1 & Wave 1.5 (giữ nguyên trạng thái `Reviewed`, cập nhật `Decision_Ref` / `Approved_At` đồng bộ phụ lục `M02`):**
    - `C14` ([M14-PRINCIPAL-ACCESS-DECISION.md](../../contracts/M14-PRINCIPAL-ACCESS-DECISION.md)) & `M14` ([M14-ORG-ACCESS-DELEGATION.md](../../modules/M14-ORG-ACCESS-DELEGATION.md))
    - `C19` ([M19-DURABLE-INGEST-OUTBOX.md](../../contracts/M19-DURABLE-INGEST-OUTBOX.md)) & `M19` ([M19-INTEGRATION-ADAPTERS-OUTBOX.md](../../modules/M19-INTEGRATION-ADAPTERS-OUTBOX.md))
    - `C20` ([M20-SUPPRESSION-PRIVACY-GATE.md](../../contracts/M20-SUPPRESSION-PRIVACY-GATE.md)) & `M20` ([M20-PRIVACY-CONSENT-RETENTION.md](../../modules/M20-PRIVACY-CONSENT-RETENTION.md))
    - `C23` ([M23-PLATFORM-GOVERNANCE-OUTBOX.md](../../contracts/M23-PLATFORM-GOVERNANCE-OUTBOX.md)) & `M23` ([M23-SYSTEM-ADMIN-SECURITY-OPS.md](../../modules/M23-SYSTEM-ADMIN-SECURITY-OPS.md))
    - `C24` ([M24-PRODUCTIVITY-CACHE-QUEUE.md](../../contracts/M24-PRODUCTIVITY-CACHE-QUEUE.md)) & `M24` ([M24-PERFORMANCE-AND-PRODUCTIVITY.md](../../modules/M24-PERFORMANCE-AND-PRODUCTIVITY.md))
  - **Tài liệu Wave 2 `Draft_Complete` / `Draft (Surface Frozen)` (giữ nguyên trạng thái `Draft*`, tuyệt đối KHÔNG tự nâng lên `Reviewed`/`Ready`):**
    - `C01` ([M01-IDENTITY-PROFILE-EVENTS.md](../../contracts/M01-IDENTITY-PROFILE-EVENTS.md)) & `M01` ([M01-CDP-IDENTITY-MERGE.md](../../modules/M01-CDP-IDENTITY-MERGE.md))
    - `C03` ([M03-INBOX-TRIAGE-HANDOFF.md](../../contracts/M03-INBOX-TRIAGE-HANDOFF.md)) & `M03` ([M03-OMNICHANNEL-INBOX.md](../../modules/M03-OMNICHANNEL-INBOX.md))
- **Quyết định nền:** Kết quả Pha 2 Clarify (`A1..A5`, `2026-11-17`) + kết quả Re-Audit Độc lập (`C-01..C-05`, `H-01..H-07`, `M-01..M-05`, `L-01..L-02`) + Quyết định `/grill-me` `DEC-20261118-WAVE1-2-GRILL-ME` (`GM-01`, `AUD-W1-04`), `AGENTS.md` Mục `3.3`, `INV-04`, `INV-05`, `INV-25`, `INV-26`, `INV-27`, `INV-28`.

---

## 1. Bối cảnh & Lý do Thay đổi

Trong quá trình đặc tả `M02` (`Quản trị Lead & Phễu Bán hàng`), đóng băng hợp đồng `C02` và kiểm toán độc lập Fresh-Context Re-Audit, xác định `7` nhóm đồng bộ cộng thêm (`additive non-breaking`) áp dụng để thông mạch 2 chiều giữa `M02/C02` với các hợp đồng `Reviewed` Wave 1/1.5 và hai hợp đồng Wave 2 tiền nhiệm (`C01`, `C03`):

1. **`M03` / `C03` (`C-01` & `GM-01` Khép giao diện Inbox Triage $\leftrightarrow$ Lead/Deal):** Bổ sung đủ trường khởi tạo Lead (`branch_id`, `legal_entity_id`, `business_line_id`, `contact_id`, `demand_summary`, `sla_episode_id`, `due_at`, `episode_no`) vào `M03.ConversationTriaged`, bổ sung (`branch_id`, `legal_entity_id`, `business_line_id`, `conversation_version`, `assignment_version`, `current_episode_no`, `active_sla_episodes[]`) vào `C03.QueryAuthorizedConversationContext`, mở `send_authority_mode = LINKED_SUBJECT_OWNER` trên `C03.SendScopedMessageFromDomain`, bổ sung `M02` vào consumer của `M03.ConversationAssigned` và đăng ký `M02.LeadCreated` / `M02.LeadConvertedToDeal` vào `C03 §3.3`.
2. **`M01` / `C01` (`H-05` Đồng bộ Consumer Event):** Đăng ký tiêu thụ `M02.LeadCreated`, `M02.LeadStatusOrHandoverChanged`, `M02.LeadConvertedToDeal`, `M02.DealWonHandedOff` và `M02.ActivityRecorded` tại `C01 §4` và `M01` để nâng đơn điệu `Contacts.lifecycle_stage` (`SUBSCRIBER -> LEAD -> CUSTOMER`) và cập nhật `Timeline 360`.
3. **`M14` / `C14` (`C-02`, `H-05` Scope, Legal Hold & Offboarding):** Mở rộng `EvaluateAccessDecisionInput.resource_type` (`ACTIVITY | LEAD_QUEUE | PIPELINE`), mở rộng `M14.Legal_Hold_Scope_Registry.target_scope_type` (`LEAD | DEAL | ACTIVITY`), bổ sung `M02` vào `M14.PermissionVersionBumped` consumers (`C14 §3.2`), và ghi rõ ánh xạ `C02.ListOpenPipelineItemsForPrincipal` / `C02.TransferPipelineOwnership` trong bảng 13 bucket (`C14 §2.6`).
4. **`M19` / `C19` (`InboundEventPersisted`):** Thêm `M02` làm consumer chính thức cho `event_type = LEAD_FORM` qua `Connector_Mappings (LEAD_FORM_MAP)` sang `C02.IntakeLeadFromChannel` (`source_mode = BACKFILL` không bật SLA/nurture `OC09`).
5. **`M20` / `C20` (`C-02`, `C-04` Legal Hold & Erasure):** Thêm `LEAD | DEAL | ACTIVITY` vào `EvaluateAssetDownloadPrivacyGateInput.owner_resource_type`, `C20/M20.Legal_Holds.target_scope_type`, thêm `M02` vào consumer của `M20.LegalHoldChanged`, và làm rõ xử lý `INV-27` đa chủ thể cho `M02.Activities`, `Leads`, `Deals` trên `M20.SubjectErasureExecuted` (giữ `GAP-M16-07` chờ Bước B khi cập nhật `ADR-004/005` & `M23`).
6. **`M23` / `C23` (`C-02`, `C-04`, `M-03`, `AUD-W1-04` Approval Matrix, Asset Gateway, Dictionaries & `privacy_erasure_system_role`):** Thêm `M02` vào `Consumers` của `M23-F04`, `EvaluateApprovalMatrixInput.domain_module` (`DEAL_WON_REOPEN_CORRECTION | DEAL_WON_FAST_TRACK`) và `M23.AssetScanStatusUpdated` (`C23#L344`); thêm `LEAD | DEAL | ACTIVITY` vào `RegisterAssetAndDownloadGateway`; thêm `DISQUALIFY_REASON | NURTURE_REASON | HANDOVER_REJECT_REASON` vào `M23.Shared_Dictionaries`; mở rộng phạm vi `privacy_erasure_system_role` tại `M23 §6.1` bao phủ `M02.Activities` và `M03.Messages`/`Message_Revisions` ngoài `Legal_Hold` theo `INV-27`.
7. **`M24` / `C24` (`C-02`, `M-04` Bulk Guardrails & `39` Subscribed Events):** Thêm optional `target_status`, `reason_code` vào `ExecuteDryRunAndCommitBulkCommandInput.command_params`; thêm ma trận guard `(domain_module = M02)` cấm `CLOSE_NON_FINANCIAL` trên `DEAL`, cấm `SNOOZE_TASK` trên `M02`, và cấm `Convert`/`Won`/`Lost`/`Reopen`/`Erasure` (`INV-25`); thêm `8` sự kiện `C02` (`M02.*`) nâng tổng Subscribed Events lên **`39`** trên `M24` và `C24 §3.3`.

---

## 2. Ma trận Thay đổi Đã Áp dụng (`[PENDING-BACKSYNC] = 0`)

| Đích Sửa | Vị trí | Nội dung Đồng bộ | Trạng thái Đích |
|---|---|---|---|
| `C01` & `M01` | `C01 §4`, `M01 §1/§3/§4.4` | Tiêu thụ `5` sự kiện `M02.*` nâng đơn điệu `SUBSCRIBER -> LEAD -> CUSTOMER` | `Draft_Complete` / `Draft (Surface Frozen)` |
| `C03` & `M03` | `C03 §2.1..2.5, §3.2..3.3`, `M03` | `episode_no`, `conversation_version + assignment_version`, `LINKED_SUBJECT_OWNER`, `M02` consumers | `Draft_Complete` / `Draft (Surface Frozen)` |
| `C14` & `M14` | `C14 §1, §2.6, §3.2`; `M14 §1, §4.4` | `ACTIVITY \| LEAD_QUEUE \| PIPELINE`; `LEAD \| DEAL \| ACTIVITY`; bảng 13 bucket `C02`; hygiene link CR & `7` Subscribed Streams | `Reviewed` |
| `C19` & `M19` | `C19 §1, §3.2`; `M19 §1, §3` | `M02` consumer cho `M19.InboundEventPersisted` (`LEAD_FORM` via `LEAD_FORM_MAP`) | `Reviewed` |
| `C20` & `M20` | `C20 §1, §2.4, §3.2`; `M20 §1, §3, §4` | `LEAD \| DEAL \| ACTIVITY` trên `SEC03` & `Legal_Holds`; `M02` trên `LegalHoldChanged` & `SubjectErasureExecuted`; hygiene `3` Subscribed Streams | `Reviewed` |
| `C23` & `M23` | `C23 §1, §2, §3.2 L343–344`; `M23 §1, §3.4, §4.2, §6.1` | `M02` + `DEAL_WON_REOPEN_CORRECTION \| DEAL_WON_FAST_TRACK`; `M02` trong `AssetScanStatusUpdated`; 3 dict lead reasons; `privacy_erasure_system_role` | `Reviewed` |
| `C24` & `M24` | `C24 §1 L31, §2.1, §3.3`; `M24 §1, §3, §4` | Validation matrix Bulk `M02`; `8` `M02.*` events -> `39 Subscribed Event Streams`; hygiene `PF-T01..PF-T11` & link CR | `Reviewed` |

---

## 3. Kết quả Kiểm chứng Đóng CR

1. Toàn bộ tệp sửa (`M02`, `C02`, và `14` tệp đồng bộ Wave 1/1.5 + Wave 2) đạt `"passed": true` trên `verify_module_spec.py` (`application_tests: "Not Run"`).
2. Đã đồng bộ đủ `5` tệp điều phối (`active-task.json`, `02-specs/README.md`, `DECOMPOSITION-PLAN.md`, `WAVE-2-PLAN.md`, `M02-COMPLETION-PLAN.md`) đóng `ISS-01` và lưu trữ CR tại `02-specs/changes/archive/CR-20261117-M02-PIPELINE-ALIGNMENT.md`.
