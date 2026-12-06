# C01 — Hợp đồng Công khai Định danh, Hồ sơ 360 & Sự kiện Hợp nhất (`M01-IDENTITY-PROFILE-EVENTS`)

- **Producer:** `M01` ([M01-CDP-IDENTITY-MERGE.md](../modules/M01-CDP-IDENTITY-MERGE.md))
- **Contract ID:** `C01` | **Schema Version:** `"1.0"`
- **Status:** `Reviewed (v1.0 — Quyết định Tầng 1 BLK-M01-01..04 chốt 2026-11-17; đã chỉnh hậu Fresh-Context Re-Audit & GM-04/05/07 theo DEC-20261118-WAVE1-2-GRILL-ME; Chủ dự án ký nâng Reviewed toàn Wave 2 ngày 2026-11-18; Documentation-Only)`
- **Approved_Scope:** `Wave 2 M01 Public Identity & Profile Events Contract (C01 v1.0; 6 Sync Ports + 6 Published Events; Documentation-Only — application_tests: Not Run)`
- **Approved_By:** `Chủ dự án`
- **Decision_Ref:** `DEC-20261117-M01-CLARIFY-A1-A4; DEC-20261118-WAVE1-2-GRILL-ME; OWNER-SIGNOFF-WAVE2-REVIEWED-20261118; CR-20261122-M09-AR-FINANCE-ALIGNMENT; DEC-20261122-WAVE3-GRILL-ME; CR-20261122-WAVE3-BACKSYNC-CLOSING; CR-20261122-M11-TICKET-SLA-ALIGNMENT; CR-20261122-M12-VOC-RECOVERY-ALIGNMENT; DEC-20261123-WAVE4-GRILL-ME; CR-20261123-WAVE4-CLOSING-ALIGNMENT; CR-20261123-M04-JOURNEY-ALIGNMENT; CR-20261123-M05-REFERRAL-LOYALTY-ALIGNMENT; CR-20261204-M06-AI-COPILOT-ALIGNMENT; CR-20261204-M18-BI-REPORTING-ALIGNMENT; DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`
- **Approved_At:** `2026-11-18` *(đồng bộ additive `M12` VoC/Recovery/CAPA [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md): `2026-11-22`; đồng bộ đóng Wave 4 `M11/M12/M15` `GM4-05`: `2026-11-23`; đồng bộ additive `M18` BI [C18](M18-METRIC-FACTS-EXPORT.md): `2026-12-04`)*
- **Consumers:** `M02`, `M03`, `M04` ([M04](../modules/M04-JOURNEY-AUTOMATION.md) / [C04](M04-JOURNEY-ARBITRATION-EVENTS.md)), `M05` ([M05](../modules/M05-REFERRAL-LOYALTY.md) / [C05](M05-REFERRAL-LOYALTY-EVENTS.md)), `M06` ([M06](../modules/M06-AI-COPILOT-GOVERNED.md) / [C06](M06-AI-COPILOT-PROVENANCE-EVENTS.md)), `M07`, `M08`, `M09`, `M11` ([M11](../modules/M11-TICKETS-SLA-INCIDENTS.md) / [C11](M11-TICKET-SLA-EVENTS.md)), `M12` ([M12](../modules/M12-VOC-CSAT-CX-RECOVERY.md) / [C12](M12-VOC-RECOVERY-CAPA-EVENTS.md)), `M13`, `M14`, `M15` ([M15](../modules/M15-BRIEF-STRATEGY-IMC-LAUNCH.md) / [C15](M15-CAMPAIGN-LAUNCH-EVENTS.md)), `M18` ([M18](../modules/M18-BI-REPORTING-EXPANSION.md) / [C18](M18-METRIC-FACTS-EXPORT.md)), `M19`, `M20`, `M21`, `M24`
- **Baseline:** [CRM_MASTER_BRD_SRS_HOP_NHAT.md](../../00-master/CRM_MASTER_BRD_SRS_HOP_NHAT.md) (`v2.0`, `SHA-256: 519d2a6948941431cba2c2645ed6d8bc32b02c19057dda28c205d48410166448`)
- **Upstream & Invariants Kế thừa:** `C04`, `C05`, `C06`, `C11`, `C12`, `C14`, `C15`, `C16`, `C18`, `C19`, `C20`, `C23`, `C24`; [INVARIANTS.md](../../01-architecture/INVARIANTS.md) (`INV-01..28`); [GLOSSARY.md](../../01-architecture/GLOSSARY.md); [ADR-002](../../01-architecture/decisions/ADR-002-ORG-ISOLATION-RLS-AND-SCOPE-FILTER.md)..[ADR-008](../../01-architecture/decisions/ADR-008-OMNICHANNEL-CONTRACTS-RECEIPTS-AND-CROSS-EVENTS.md).

---

## 1. Thông tin Hợp đồng Tổng thể (`12` Thành phần Chuẩn)

| Thành phần | Quy định Hợp đồng Công khai `C01` |
|---|---|
| **Meaning** | `C01` là **Hợp đồng Công khai Định danh Khách hàng, Doanh nghiệp B2B & Sự kiện Hợp nhất (`CDP Core Surface`)**, cung cấp **6 cổng đồng bộ nội bộ** (`ResolveOrCreateProvisionalContact`, `LookupAuthorizedProfileBatch`, `CheckContactAccountRole`, `BindOrVerifyIdentityEvidence`, `QueryFederatedTimeline360`, `RequestIdentityMerge`) và **6 sự kiện miền** phát qua `M23-F12` `Internal_Outbox_Events` (`Lane 2`) để giữ đồng bộ định danh, hợp nhất và hoàn tác hợp nhất xuyên `M02–M24` mà không nhân bản dữ liệu (`INV-04`), không mở rộng consent (`CX-U20`), không tự đổi chủ thể chứng từ đã ký/chốt (`Master 3.1.2 L438/444`), và không trộn `Partner Buyer / Order` của `M21` vào `M01.Contacts` của `AGENCY` (`INV-18`). |
| **Actor/scope** | `principal_id` thuộc `USER | SERVICE_PRINCIPAL | PORTAL_CLIENT` xác thực trong `(tenant_id, workspace_id, workspace_type)` qua `C14.BindDbTransactionContext` (`6` GUC `SET LOCAL`). Dữ liệu `M01` thuộc **`Nhóm A`** (`workspace_id NN`) hoặc **`Nhóm C`** (`Identity_Merge_Journal`, `Rfm_Policy_Runs` chuẩn `Redact-Before-Insert` theo `ADR-004 L36/40`). Cấm tra cứu hoặc hợp nhất xuyên `tenant_id` hay xuyên `workspace_id` (`OC03`); `Accounts` cư trú tại `AGENCY` workspace (`Master 5.1 L2493`); `PORTAL_CLIENT` chỉ đọc/tham chiếu qua bridge `M14.Workspace_Account_Links` / `Contract_Workspace_Grants`. |
| **Preconditions** | Giao dịch gọi cổng mang session/job context hợp lệ từ `C14`; theo `ADR-003`, nếu `client_permission_version > db_permission_version` (dấu hiệu DR rollback) $\rightarrow$ chặn ngay `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED`, còn `client_permission_version < db_permission_version` ở `INTERACTIVE_READ` $\rightarrow$ xóa cache cũ và nạp lại ACL live từ `M14`. Mọi tải/hiển thị tệp đi qua `Download Gateway SEC03` (`M14` + `M20`). Chuẩn hóa endpoint `NFKC` + E.164 (API nền cấm tự đoán quốc gia khi thiếu mã vùng & thiếu `default_country_code` theo `M01-F01`; riêng UI Tạo nhanh & CSV Import Wizard chọn sẵn tường minh `default_country_code = "VN"` theo `GM-04`, `DEC-20261118-WAVE1-2-GRILL-ME`) / lowercase email giữ nguyên dấu chấm `.` & `+suffix` (`Master 3.1.1 L430`), băm đa version bằng `endpoint_lookup_hmac_key` (`endpoint_hashes_by_version[]`, `ADR-007`; ở `SL02` MVP chạy `hmac_key_version = 'v1'` theo `GM-07`). |
| **Input** | Xem 6 cặp Input JSON Schema ở Mục `2.1–2.6` (`ResolveOrCreateProvisionalContactInput`, `LookupAuthorizedProfileBatchInput`, `CheckContactAccountRoleInput`, `BindOrVerifyIdentityEvidenceInput`, `QueryFederatedTimeline360Input`, `RequestIdentityMergeInput`). Cấm tin `tenant_id` hoặc `workspace_id` do client payload tự khai (`INV-01`). |
| **Output** | Xem 6 cặp Output JSON Schema ở Mục `2.1–2.6` (`ResolveOrCreateProvisionalContactOutput`, `LookupAuthorizedProfileBatchOutput`, `CheckContactAccountRoleOutput`, `BindOrVerifyIdentityEvidenceOutput`, `QueryFederatedTimeline360Output`, `RequestIdentityMergeOutput`). Chỉ trả trường được phép theo `M14` field policy; không trả ciphertext nếu thiếu quyền đọc PII. |
| **Errors** | Chuẩn Error Envelope `{code, message, field_errors, correlation_id}`. Mã lỗi bắt buộc: `401 AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED` (chống rollback `client_version > db_version`); `403 AUTH_RBAC_FORBIDDEN`; `404 RESOURCE_NOT_FOUND_OR_DENIED` (non-disclosure `U17`/`OC03`); `409 IDEMPOTENCY_PAYLOAD_CONFLICT`; `409 IDENTITY_CONFLICT_REVIEW_REQUIRED`; `409 CONTACT_VERSION_CONFLICT` (sai `expected_version` / race); **`409 MERGE_PREVIEW_STALE_VERSION`** (lệch `Contacts.row_version` so với `(expected_survivor_version, expected_merged_version)` khi Checker duyệt thực thi `Maker != Checker` — `GM-04`); `422 INVALID_PHONE_MISSING_COUNTRY_CODE` (`FR01`); `422 PARTNER_BUYER_SCOPE_FORBIDDEN` (`INV-18`); `422 PROVIDER_CAPABILITY_UNVERIFIED` (`OC15`); `422 LEGAL_HOLD_OPERATION_BLOCKED` (`INV-08`/`INV-27`); `422 SUBJECT_ALREADY_ERASED_OR_SUPPRESSED`; `422 DUAL_CONTROL_APPROVAL_REQUIRED` (thiếu duyệt `M23-F04`). |
| **Concurrency** | `Contacts`, `Accounts`, `Contact_Points`, `Contact_Account_Roles`, `Channel_Identities`, `Identity_Links`, `Duplicate_Candidates`, `Identity_Merge_Undo_Snapshots`, `Contact_Import_Batches`, `Contact_Rfm_Snapshots` dùng optimistic locking (`row_version = expected_version`). Tạo/giải quyết `Channel_Identities` dùng `UNIQUE (tenant_id, workspace_id, connection_id, provider_subject_id)` (`OC02`); khi hai giao dịch đồng thời promote cùng một `Channel_Identity` hoặc `endpoint_lookup_hash`, khóa theo unique key hoặc row lock hợp lệ để chỉ phát sinh một `Contact` hoặc chuyển về `Duplicate_Candidates` (`M01-AC01`). Với duyệt kép `Maker != Checker` (`M23-F04`), khóa cứng bản xem trước (`proposed_survivor_id`, `field_resolution_map_json`, `expected_survivor_version`, `expected_merged_version`) trên `Duplicate_Candidates` và trả `409 MERGE_PREVIEW_STALE_VERSION` nếu lệch lúc Checker thực thi (`GM-04`). Worker `privacy_erasure_system_role` trên `Lane 3` bắt buộc lấy khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn (nghiêm cấm dùng khóa `privacy_redacted_at IS NULL` — `GM-05`, `INV-27`). |
| **Idempotency** | Mọi command mutate (`ResolveOrCreateProvisionalContact` khi tạo mới/quarantine, `BindOrVerifyIdentityEvidence`, `RequestIdentityMerge`/`Undo`) bắt buộc `idempotency_key` phạm vi `(tenant_id, workspace_id, operation_type, idempotency_key)`: cùng key + canonical body trả kết quả cũ; khác body trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT`. Các cổng đọc (`LookupAuthorizedProfileBatch`, `CheckContactAccountRole`, `QueryFederatedTimeline360`) là read-only deterministic. |
| **Transaction** | Trong `ResolveOrCreateProvisionalContact` (`Master 5.18 L2895`, `RV11`), `caller_module` dùng `CREATE_PROVISIONAL_IF_MISSING` chỉ áp dụng cho promote nghiệp vụ (`M02` Lead, `M03` promote hội thoại, `M11` Ticket, `M12` VoC/Feedback, `M20` Consent); signed read/status/spam từ `M19` không tạo Contact (`M19` chỉ gọi `RECORD_ANONYMOUS_OR_QUARANTINE` để lưu `Channel_Identities(contact_id = null)` nếu cần hoặc không gọi cổng tạo Contact). Tạo `Contacts (PROVISIONAL)` / `Identity_Links` & ghi `M23-F12.Internal_Outbox_Events` (`Lane 2`) chạy trong **cùng 1 DB transaction**. |
| **Compatibility** | `schema_version = "1.0"`. Tiến hóa schema tuân thủ nguyên tắc additive-only; mọi thay đổi sau khi `C01` lên `Reviewed` bắt buộc mở `CR-*` và rà `Backsync` các consumer (`M02–M24`). Trường `endpoint_hashes_by_version[]` và `erased_subject_refs[]` đồng bộ trực tiếp với `C20 v1.1` & `ADR-007`. |
| **Audit/privacy** | Mọi thao tác tạo, liên kết, merge, undo merge, import batch và truy cập nhạy cảm ghi vào `M23.Audit_Logs` (`Nhóm C`, Redact-Before-Insert `NFR11`). `Merge`/`Undo Merge`/`CUTOVER_INFLIGHT` cấm `OR` consent, cấm mặc định `Consent = GRANTED` & giữ nguyên `Endpoint_Suppressions` (`CX-U20`, `U06`, `GM-05`), không lưu vô hạn PII ở `Identity_Merge_Undo_Snapshots` (`Nhóm A`, TTL `GAP-M01-04`), còn `Identity_Merge_Journal` (`Nhóm C`) chỉ giữ UUID tham chiếu phi PII (`Redact-Before-Insert` `ADR-004 L40`). Khi bản ghi đang vướng `cardinality(active_legal_hold_ids) > 0`, ghi nối `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]` để tự động quét xóa bù khi `M20.LegalHoldChanged` đưa số lượng hold về `0` (`GM-05`). |
| **Tests** | Bao phủ đủ `M01-T01..M01-T25`, `M01-AC01..04`, `C01-T01..T08`, `U06`, `OC02`, `OC03`, `OC12`, `CX-U02`, `CX-U20`, `RV11`, `U17`, `INV-26/27/28`; mọi ca thực thi ứng dụng ở trạng thái `Not Run` (`Build = N/A (Docs-Only)`). |

---

## 2. Giao diện Cổng Đồng bộ & JSON Schema (`Synchronous Ports`)

### 2.1. Cổng 1 — `ResolveOrCreateProvisionalContact` (`M01-F01/F02`, `UC18`, `Master 5.18 L2895`, `RV11`, `GM-04`, `GM-05`)

Dùng cho `M03-F01` (tiếp nhận hội thoại cần gắn danh tính hoặc quarantine), `M02-F01` (intake form/lead tạo Contact tạm trong cùng transaction), `M11-F01`, `M12-F01/F05`, và `M20-F02` (promote chủ thể từ event ẩn danh để ghi `Consent_Logs`). `M19` chỉ được phép truyền `intent_mode = RECORD_ANONYMOUS_OR_QUARANTINE` (giữ `contact_id = null`), tuyệt đối không dùng `CREATE_PROVISIONAL_IF_MISSING` cho signed read/status/spam (`RV11`). Khi `caller_module` gọi qua luồng `MANUAL` hoặc `M20` `CONSENT_PROMOTE` mà không gắn phiên kênh, trường `channel_identity` bên dưới cho phép truyền `null` (khối mẫu JSON minh họa cấu trúc object đầy đủ khi có kênh).

- **Quy tắc chuẩn hóa SĐT & mặc định tường minh trên UI (`[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-04`):** Cổng API nền vẫn từ chối **`422 INVALID_PHONE_MISSING_COUNTRY_CODE`** khi SĐT thiếu mã vùng quốc tế (`+...`) và không có `default_country_code` hợp lệ (`Master 3.1.1 L430`); trong khi UI Tạo nhanh (`Quick Create`) và CSV Import Wizard chọn sẵn tường minh `default_country_code = "VN"` (`+84`) để nhân viên gõ `09xx` mượt `1` chạm. Khách mới nhắn tin qua `M03` chưa qua bước Triage khởi tạo ở `lifecycle_stage = "SUBSCRIBER"` (khớp [GLOSSARY.md](../../01-architecture/GLOSSARY.md)), chỉ nâng đơn điệu lên `"LEAD"` / `"CUSTOMER"` khi có sự kiện phễu `M02`.
- **Hỗ trợ chuyển đổi dữ liệu đang chạy sống (`CUTOVER_INFLIGHT` — `[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-05`):** Khi `intake_mode = "CUTOVER_INFLIGHT"`, nếu SĐT/Email nguồn cũ trùng với hồ sơ khác trong cùng `workspace_id`, cổng trả `CONFLICT_CANDIDATE_QUEUED` (`identity_status = "CONFLICT"`) và đẩy `Duplicate_Candidates` cho Data Steward xử lý (không ghi đè mù, không auto-merge); **tuyệt đối cấm mặc định `Consent = GRANTED`** cho dữ liệu cutover/import, đồng thời bắt buộc bật `suppress_automation_on_cutover = true` để khóa bắn Journey/Notification hàng loạt. Nghiêm cấm nạp bản ghi `Partner Buyer / Order` từ `M21` vào `M01.Contacts` của `AGENCY` (`422 PARTNER_BUYER_SCOPE_FORBIDDEN`, `INV-18`).

#### Input Schema (`ResolveOrCreateProvisionalContactInput`)

```json
{
  "ResolveOrCreateProvisionalContactInput": {
    "tenant_id": "uuid (NN — lấy từ C14 context)",
    "workspace_id": "uuid (NN — AGENCY hoặc scope tiếp nhận hợp lệ)",
    "branch_id": "uuid (NN)",
    "legal_entity_id": "uuid (NN)",
    "business_line_id": "uuid (NN)",
    "caller_module": "M02 | M03 | M05 | M11 | M12 | M19 | M20",
    "intent_mode": "RESOLVE_ONLY | CREATE_PROVISIONAL_IF_MISSING | RECORD_ANONYMOUS_OR_QUARANTINE",
    "intake_mode": "LIVE | CUTOVER_INFLIGHT | BACKFILL_HISTORY (optional, default LIVE)",
    "suppress_automation_on_cutover": "boolean (optional, default false; bắt buộc true khi intake_mode = CUTOVER_INFLIGHT)",
    "channel_identity": {
      "connection_id": "uuid",
      "provider": "ZALO_OA | FACEBOOK_PAGE | TIKTOK_BM | TELEGRAM | GMAIL | MS_GRAPH | WEB_FORM | VOIP_SIP | PAYMENT_GW | PANCAKE | ERP_MISA | PMS | BIOMETRIC_DEVICE | PAYROLL_BANK",
      "provider_subject_id": "string",
      "verification_status": "ANONYMOUS_EVENT | QUARANTINED | PROVISIONAL | IDENTITY_VERIFIED",
      "evidence_ref": "uuid | null"
    },
    "endpoint": {
      "channel_type": "PHONE | EMAIL | ZALO_UID | SOCIAL_URL | OTHER",
      "default_country_code": "string | null (char(2) ISO-3166-1, e.g., VN cho +84 khi UI chọn sẵn tường minh; null trên API nền)",
      "raw_input_preserved": "string",
      "raw_normalized_masked": "string",
      "endpoint_encrypted_ref": "string (ciphertext ref)",
      "endpoint_hashes_by_version": [
        {
          "hmac_key_version": "string (ACTIVE + VERIFY_ONLY per ADR-007; SL02 MVP dùng v1)",
          "endpoint_lookup_hash": "string (64 hex HMAC-SHA256)"
        }
      ],
      "is_verified": "boolean",
      "verification_evidence_ref": "uuid | null"
    },
    "provisional_profile": {
      "display_name_hint": "string | null",
      "source_type": "INBOX | WEB_FORM | LEAD_ADS | MANUAL | IMPORT | CONSENT_PROMOTE",
      "source_ref": "string"
    },
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  }
}
```

#### Output Schema (`ResolveOrCreateProvisionalContactOutput`)

```json
{
  "ResolveOrCreateProvisionalContactOutput": {
    "resolution_outcome": "MATCHED_EXISTING | CREATED_PROVISIONAL | QUARANTINED_NO_CONTACT | CONFLICT_CANDIDATE_QUEUED",
    "contact_id": "uuid | null (bắt buộc NULL khi QUARANTINED_NO_CONTACT hoặc CONFLICT_CANDIDATE_QUEUED)",
    "identity_status": "PROVISIONAL | VERIFIED | CONFLICT | NONE",
    "lifecycle_stage": "SUBSCRIBER | LEAD | CUSTOMER | INACTIVE | NONE",
    "channel_identity_id": "uuid | null",
    "contact_point_id": "uuid | null",
    "duplicate_candidate_id": "uuid | null",
    "matched_by": "CHANNEL_IDENTITY | VERIFIED_ENDPOINT_UNIQUE | PROVISIONAL_CREATED | QUARANTINE_RULE | CONFLICT_HOLD",
    "contact_row_version": "integer | null",
    "correlation_id": "uuid"
  }
}
```

#### Example Payload (`2.1`)

```json
{
  "ResolveOrCreateProvisionalContactInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "branch_id": "33333333-3333-4333-8333-333333333333",
    "legal_entity_id": "44444444-4444-4444-8444-444444444444",
    "business_line_id": "55555555-5555-4555-8555-555555555555",
    "caller_module": "M03",
    "intent_mode": "CREATE_PROVISIONAL_IF_MISSING",
    "intake_mode": "LIVE",
    "suppress_automation_on_cutover": false,
    "channel_identity": {
      "connection_id": "66666666-6666-4666-8666-666666666666",
      "provider": "ZALO_OA",
      "provider_subject_id": "zalo_uid_84901234567",
      "verification_status": "PROVISIONAL",
      "evidence_ref": "77777777-7777-4777-8777-777777777777"
    },
    "endpoint": {
      "channel_type": "ZALO_UID",
      "default_country_code": null,
      "raw_input_preserved": "zalo_uid_84901234567",
      "raw_normalized_masked": "zalo_***567",
      "endpoint_encrypted_ref": "enc:v1:abc123",
      "endpoint_hashes_by_version": [
        {
          "hmac_key_version": "v1",
          "endpoint_lookup_hash": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2"
        }
      ],
      "is_verified": false,
      "verification_evidence_ref": null
    },
    "provisional_profile": {
      "display_name_hint": null,
      "source_type": "INBOX",
      "source_ref": "inbound_event_901"
    },
    "idempotency_key": "88888888-8888-4888-8888-888888888888",
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  },
  "ResolveOrCreateProvisionalContactOutput": {
    "resolution_outcome": "CREATED_PROVISIONAL",
    "contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "identity_status": "PROVISIONAL",
    "lifecycle_stage": "SUBSCRIBER",
    "channel_identity_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "contact_point_id": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "duplicate_candidate_id": null,
    "matched_by": "PROVISIONAL_CREATED",
    "contact_row_version": 1,
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  }
}
```

### 2.2. Cổng 2 — `LookupAuthorizedProfileBatch` (`M01-F01/F03`, `C24-F01/F06`, `OC03`)

Dùng cho `M02`, `M03`, **`M05`**, `M06`, `M11`, `M13`, `M18`, `M21`, `M24` tra cứu tóm tắt đã lọc quyền và mask PII của `Contacts` / `Accounts` trong đúng `workspace_id` của phiên. Tự động resolve `MERGED_ALIAS` sang `survivor_id` khi `resolve_merged_aliases = true`, hoặc trả `identity_status = MERGED_ALIAS` khi `resolve_merged_aliases = false`.

- **Tín hiệu chống gian lận tùy chọn (`include_anti_fraud_signals` — `[PROPOSED]`, `decision_ref: DEC-20261205-WAVE5-GRILL-ME; CR-20261205-WAVE5-CLOSING-ALIGNMENT`, `GM5-03`, `AUD-W5-C06`):** Cờ tùy chọn `include_anti_fraud_signals` (mặc định `false`) **CHỈ được cấp cho `M05 SERVICE_PRINCIPAL` hoặc `DATA_STEWARD`**; mọi yêu cầu đặt `include_anti_fraud_signals = true` từ `PORTAL_CLIENT` (hoặc caller ngoài danh sách được phép) bắt buộc từ chối ngay **`403 AUTH_RBAC_FORBIDDEN`**. Khi `include_anti_fraud_signals = true` và caller hợp lệ, `M01` điền bổ sung `contacts[].(primary_account_id, has_shared_hotline, email_domain_normalized)` và `accounts[].tax_code_hash_sha256` trích từ các cột có sẵn (`Contact_Account_Roles.is_primary`, `Contact_Points.is_shared_hotline`, `Accounts.tax_id_lookup_hash`) phục vụ cổng chống gian lận `M05-F02` mà không lộ PII nguyên văn.

#### Input Schema (`LookupAuthorizedProfileBatchInput`)

```json
{
  "LookupAuthorizedProfileBatchInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN — phạm vi đọc của phiên hiện tại)",
    "principal_id": "uuid (NN)",
    "permission_version": "integer (NN — ADR-003: > db_version trả 401; < db_version nạp lại ACL live)",
    "contact_ids": ["uuid"],
    "account_ids": ["uuid"],
    "include_masked_contact_points": "boolean",
    "resolve_merged_aliases": "boolean",
    "include_anti_fraud_signals": "boolean (optional, default false — [PROPOSED] GM5-03: CHỈ cấp cho M05 SERVICE_PRINCIPAL hoặc DATA_STEWARD; trả 403 AUTH_RBAC_FORBIDDEN cho PORTAL_CLIENT)",
    "correlation_id": "uuid (NN)"
  }
}
```

#### Output Schema (`LookupAuthorizedProfileBatchOutput`)

```json
{
  "LookupAuthorizedProfileBatchOutput": {
    "contacts": [
      {
        "requested_contact_id": "uuid",
        "resolved_contact_id": "uuid",
        "was_merged_alias": "boolean",
        "identity_status": "PROVISIONAL | VERIFIED | CONFLICT | MERGED_ALIAS | REDACTED",
        "lifecycle_stage": "SUBSCRIBER | LEAD | CUSTOMER | INACTIVE",
        "display_name": "string (giữ dấu hoặc Provisional label / REDACTED)",
        "primary_phone_masked": "string | null",
        "primary_email_masked": "string | null",
        "account_roles_count": "integer",
        "primary_account_id": "uuid | null (chỉ điền khi include_anti_fraud_signals = true & caller hợp lệ từ Contact_Account_Roles.is_primary = true)",
        "has_shared_hotline": "boolean | null (chỉ điền khi include_anti_fraud_signals = true & caller hợp lệ từ Contact_Points.is_shared_hotline)",
        "email_domain_normalized": "string | null (chỉ điền khi include_anti_fraud_signals = true & caller hợp lệ — domain lowercase của email chính)",
        "has_active_legal_hold": "boolean",
        "row_version": "integer"
      }
    ],
    "accounts": [
      {
        "account_id": "uuid",
        "legal_name": "string",
        "name": "string",
        "tax_country": "string | null (char(2))",
        "tax_scheme": "string | null",
        "tax_verification_status": "UNVERIFIED | VERIFIED | EXEMPT",
        "tax_code_hash_sha256": "string | null (char(64) — chỉ điền khi include_anti_fraud_signals = true & caller hợp lệ từ Accounts.tax_id_lookup_hash)",
        "lifecycle_stage": "TARGET | ACTIVE | INACTIVE | ARCHIVED",
        "account_tier": "string | null",
        "has_active_legal_hold": "boolean",
        "row_version": "integer"
      }
    ],
    "denied_or_missing_ids": ["uuid"],
    "correlation_id": "uuid"
  }
}
```

#### Example Payload (`2.2`)

```json
{
  "LookupAuthorizedProfileBatchInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "principal_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "permission_version": 12,
    "contact_ids": ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"],
    "account_ids": ["eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee"],
    "include_masked_contact_points": true,
    "resolve_merged_aliases": true,
    "include_anti_fraud_signals": false,
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  },
  "LookupAuthorizedProfileBatchOutput": {
    "contacts": [
      {
        "requested_contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        "resolved_contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        "was_merged_alias": false,
        "identity_status": "PROVISIONAL",
        "lifecycle_stage": "LEAD",
        "display_name": "Provisional #A102",
        "primary_phone_masked": "090***567",
        "primary_email_masked": null,
        "account_roles_count": 1,
        "primary_account_id": null,
        "has_shared_hotline": null,
        "email_domain_normalized": null,
        "has_active_legal_hold": false,
        "row_version": 1
      }
    ],
    "accounts": [
      {
        "account_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        "legal_name": "Cong ty TNHH Thuong mai Dich vu ABC",
        "name": "ABC Corp",
        "tax_country": "VN",
        "tax_scheme": "VN_MST",
        "tax_verification_status": "VERIFIED",
        "tax_code_hash_sha256": null,
        "lifecycle_stage": "ACTIVE",
        "account_tier": "SME",
        "has_active_legal_hold": false,
        "row_version": 3
      }
    ],
    "denied_or_missing_ids": ["f0f0f0f0-f0f0-4f0f-8f0f-f0f0f0f0f0f0"],
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  }
}
```

### 2.3. Cổng 3 — `CheckContactAccountRole` (`M01-F03`, `CX-U01`, `CX-U02`, `CMO-U04`, `INT21`)

Dùng cho `M02` (kiểm tra người đại diện hợp lệ trước khi convert Lead $\rightarrow$ Deal B2B), `M07/M08` (ký báo giá/hợp đồng), `M12` (phân biệt `CLIENT_APPROVER` vs `END_USER` cho NPS/CSAT `INT21`), và `M18` (giới hạn credit attribution theo đúng liên kết hợp lệ tại thời điểm phát sinh `CMO-U04`).

#### Input Schema (`CheckContactAccountRoleInput`)

```json
{
  "CheckContactAccountRoleInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "contact_id": "uuid (NN)",
    "account_id": "uuid (NN)",
    "required_roles": ["DECISION_MAKER | FINANCE | CLIENT_APPROVER | END_USER | INFLUENCER | TECHNICAL | BILLING"],
    "as_of_date": "date (ISO-8601 — kiểm hiệu lực lịch sử tại thời điểm giao dịch/sự kiện)",
    "correlation_id": "uuid (NN)"
  }
}
```

#### Output Schema (`CheckContactAccountRoleOutput`)

```json
{
  "CheckContactAccountRoleOutput": {
    "is_valid_link": "boolean",
    "resolved_contact_id": "uuid",
    "matched_roles": [
      {
        "role_id": "uuid",
        "role_code": "DECISION_MAKER | FINANCE | CLIENT_APPROVER | END_USER | INFLUENCER | TECHNICAL | BILLING",
        "is_primary": "boolean",
        "status": "ACTIVE | ENDED | SUSPENDED",
        "valid_from": "date",
        "valid_to": "date | null"
      }
    ],
    "denial_reason": "ROLE_NOT_FOUND | ROLE_ENDED_BEFORE_DATE | ACCOUNT_INACTIVE | WORKSPACE_SCOPE_MISMATCH | NONE",
    "correlation_id": "uuid"
  }
}
```

#### Example Payload (`2.3`)

```json
{
  "CheckContactAccountRoleInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "account_id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    "required_roles": ["CLIENT_APPROVER", "DECISION_MAKER"],
    "as_of_date": "2026-11-17",
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  },
  "CheckContactAccountRoleOutput": {
    "is_valid_link": true,
    "resolved_contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "matched_roles": [
      {
        "role_id": "ffffffff-ffff-4fff-8fff-ffffffffffff",
        "role_code": "CLIENT_APPROVER",
        "is_primary": true,
        "status": "ACTIVE",
        "valid_from": "2026-01-15",
        "valid_to": null
      }
    ],
    "denial_reason": "NONE",
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  }
}
```

### 2.4. Cổng 4 — `BindOrVerifyIdentityEvidence` (`M01-F02`, `UC18`, `FR02`, `FR31`)

Cho phép `M03` hoặc tác vụ xác minh OTP/Zalo/OAuth gắn chứng cứ xác minh cho `Channel_Identity` / `Contact_Point` đang `PROVISIONAL` hoặc `QUARANTINED`, hoặc đẩy sang `Duplicate_Candidates` nếu chứng cứ vừa xác minh trùng một `Contact` khác trong cùng `workspace_id`. Sai `expected_target_version` trả HTTP **`409 CONTACT_VERSION_CONFLICT`** (`INV-28`), không nhét vào JSON `200 OK`.

#### Input Schema (`BindOrVerifyIdentityEvidenceInput`)

```json
{
  "BindOrVerifyIdentityEvidenceInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "actor_id": "uuid (NN)",
    "target_type": "CHANNEL_IDENTITY | CONTACT_POINT",
    "target_id": "uuid (NN)",
    "candidate_contact_id": "uuid (NN)",
    "link_basis": "OAUTH_EXACT | PHONE_OTP | EMAIL_LINK | STEWARD_CONFIRM | IMPORT_MATCH",
    "evidence_ref": "uuid (NN)",
    "expected_target_version": "integer (NN)",
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  }
}
```

#### Output Schema (`BindOrVerifyIdentityEvidenceOutput`)

```json
{
  "BindOrVerifyIdentityEvidenceOutput": {
    "outcome": "LINKED_VERIFIED | QUEUED_FOR_STEWARD_REVIEW",
    "identity_link_id": "uuid | null",
    "duplicate_candidate_id": "uuid | null",
    "contact_id": "uuid | null (NULL khi đẩy Duplicate_Candidates do xung đột nhiều chủ thể)",
    "verification_status": "IDENTITY_VERIFIED | ENDPOINT_VERIFIED | LINK_VERIFIED | REVIEW_REQUIRED",
    "new_target_version": "integer",
    "correlation_id": "uuid"
  }
}
```

#### Example Payload (`2.4`)

```json
{
  "BindOrVerifyIdentityEvidenceInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "actor_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "target_type": "CHANNEL_IDENTITY",
    "target_id": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "candidate_contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "link_basis": "OAUTH_EXACT",
    "evidence_ref": "12121212-1212-4121-8121-121212121212",
    "expected_target_version": 1,
    "idempotency_key": "13131313-1313-4131-8131-131313131313",
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  },
  "BindOrVerifyIdentityEvidenceOutput": {
    "outcome": "LINKED_VERIFIED",
    "identity_link_id": "14141414-1414-4141-8141-141414141414",
    "duplicate_candidate_id": null,
    "contact_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "verification_status": "LINK_VERIFIED",
    "new_target_version": 2,
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  }
}
```

### 2.5. Cổng 5 — `QueryFederatedTimeline360` (`M01-F05`, `M24-F06`, `U17`, `OC03`, `CX-U01`, `SEC03`)

Giao diện truy vấn tổng hợp Timeline 360 trên Contact/Account: đọc chỉ mục con trỏ từ `M24-F06` (`Read_Model_Projections` = `CUSTOMER_360_TIMELINE`), lọc từng item & tệp đính kèm qua `C14.EvaluateAccessDecision` + `C20.EvaluateAssetDownloadPrivacyGate` (`SEC03`), chỉ trả phần hợp lệ theo quyền hiện tại, **tuyệt đối không lưu bản sao dữ liệu nguồn (`INV-04`)** và **không trả `total_hidden_count` gây rò rỉ thông tin bị che (`M01-F05`, `U17`)**.

#### Input Schema (`QueryFederatedTimeline360Input`)

```json
{
  "QueryFederatedTimeline360Input": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "principal_id": "uuid (NN)",
    "permission_version": "integer (NN — ADR-003)",
    "subject_type": "CONTACT | ACCOUNT",
    "subject_id": "uuid (NN)",
    "item_types": ["ACTIVITY | CONVERSATION | LEAD | DEAL | JOURNEY_EVENT | REFERRAL | LOYALTY | ADVOCACY | AI_DRAFT | TICKET | FEEDBACK_ENTRY | RECOVERY_CASE | CAMPAIGN | QUOTE | ORDER | CONTRACT | PAYMENT | CONSENT | TASK | DELIVERABLE | PROJECT | APPOINTMENT | ATTACHMENT | IDENTITY_EVENT"],
    "cursor": "string | null",
    "page_size": "integer (1..50)",
    "correlation_id": "uuid (NN)"
  }
}
```

#### Output Schema (`QueryFederatedTimeline360Output`)

```json
{
  "QueryFederatedTimeline360Output": {
    "resolved_subject_id": "uuid",
    "items": [
      {
        "timeline_entry_id": "uuid",
        "source_module": "M01 | M02 | M03 | M04 | M05 | M06 | M07 | M08 | M09 | M11 | M12 | M13 | M15 | M16 | M20 | M23",
        "source_resource_type": "string",
        "source_resource_id": "uuid",
        "occurred_at": "timestamptz (UTC)",
        "summary_title": "string (masked/redacted theo M14/M20)",
        "attachment_refs": [
          {
            "asset_id": "uuid",
            "asset_version_id": "uuid",
            "download_allowed": "boolean",
            "restriction_code": "NONE | LEGAL_HOLD | SCAN_NOT_CLEAN | ACL_DENIED"
          }
        ]
      }
    ],
    "next_cursor": "string | null",
    "has_more": "boolean",
    "correlation_id": "uuid"
  }
}
```

#### Example Payload (`2.5`)

```json
{
  "QueryFederatedTimeline360Input": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "principal_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "permission_version": 12,
    "subject_type": "CONTACT",
    "subject_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "item_types": ["CONVERSATION", "ACTIVITY", "TASK"],
    "cursor": null,
    "page_size": 20,
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  },
  "QueryFederatedTimeline360Output": {
    "resolved_subject_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "items": [
      {
        "timeline_entry_id": "15151515-1515-4151-8151-151515151515",
        "source_module": "M03",
        "source_resource_type": "CONVERSATION",
        "source_resource_id": "16161616-1616-4161-8161-161616161616",
        "occurred_at": "2026-11-17T04:55:00Z",
        "summary_title": "Trao doi qua Zalo OA",
        "attachment_refs": [
          {
            "asset_id": "17171717-1717-4171-8171-171717171717",
            "asset_version_id": "18181818-1818-4181-8181-181818181818",
            "download_allowed": true,
            "restriction_code": "NONE"
          }
        ]
      }
    ],
    "next_cursor": null,
    "has_more": false,
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  }
}
```

### 2.6. Cổng 6 — `RequestIdentityMerge` (`M01-F04`, `CONTRACT-L2844`, `M23-F04`, `GM-04`)

Giao diện thực thi hoặc trình duyệt kép hợp nhất danh tính giữa hai `Contacts` trong cùng `(tenant_id, workspace_id)` (`[PROPOSED]`, `decision_ref: DEC-20261118-WAVE1-2-GRILL-ME`, `GM-04`):
- Khi cặp hồ sơ chạm ngưỡng duyệt kép `Maker != Checker` (`M23-F04` `CONTACT_MERGE_DUAL_CONTROL`, tối thiểu khi cả hai bên có `Deals`/`Contracts` đang mở ở chế độ `TEAM`, `[OPEN-GAP: GAP-M01-03]`), bước Maker gửi đề nghị sẽ **khóa phiên bản xem trước** ngay trên dòng `Duplicate_Candidates`: lưu cứng `proposed_survivor_id`, `field_resolution_map_json`, `expected_survivor_version`, và `expected_merged_version`.
- Khi `Checker` độc lập duyệt thực thi (`execution_stage = "CHECKER_COMMIT_APPROVED"` hoặc callback `M23.ApprovalDecisionRecorded = APPROVED`), cổng bắt buộc kiểm tra CAS `Contacts.row_version` của cả hai bên khớp đúng `(expected_survivor_version, expected_merged_version)` đã khóa lúc Maker xem trước; nếu một trong hai hồ sơ đã bị sửa lệch version trong lúc chờ duyệt thì từ chối ngay **`409 MERGE_PREVIEW_STALE_VERSION`**, hủy hiệu lực phiếu duyệt cũ nhưng bảo toàn `field_resolution_map_json` làm nháp để Steward tải lại bản mới đối chiếu (`INV-28`).

#### Input Schema (`RequestIdentityMergeInput`)

```json
{
  "RequestIdentityMergeInput": {
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "actor_id": "uuid (NN — Maker Steward hoặc Checker độc lập)",
    "execution_stage": "PROPOSE_OR_EXECUTE | CHECKER_COMMIT_APPROVED",
    "duplicate_candidate_id": "uuid (NN)",
    "proposed_survivor_id": "uuid (NN)",
    "merged_contact_id": "uuid (NN)",
    "field_resolution_map_json": {
      "display_name": "SURVIVOR | MERGED",
      "primary_phone": "SURVIVOR | MERGED",
      "primary_email": "SURVIVOR | MERGED"
    },
    "expected_survivor_version": "integer (NN — khóa phiên bản xem trước của survivor)",
    "expected_merged_version": "integer (NN — khóa phiên bản xem trước của merged_contact)",
    "approval_request_id": "uuid | null (bắt buộc khi CHECKER_COMMIT_APPROVED qua M23-F04)",
    "evidence_ref": "uuid (NN)",
    "decision_note": "string | null",
    "idempotency_key": "uuid (NN)",
    "correlation_id": "uuid (NN)"
  }
}
```

#### Output Schema (`RequestIdentityMergeOutput`)

```json
{
  "RequestIdentityMergeOutput": {
    "merge_outcome": "PENDING_DUAL_CONTROL_APPROVAL | MERGE_EXECUTED",
    "duplicate_candidate_id": "uuid",
    "approval_request_id": "uuid | null",
    "merge_journal_id": "uuid | null (NN khi MERGE_EXECUTED)",
    "survivor_id": "uuid",
    "merged_contact_id": "uuid",
    "locked_survivor_version": "integer",
    "locked_merged_version": "integer",
    "self_approved_in_pilot_mode": "boolean",
    "correlation_id": "uuid"
  }
}
```

#### Example Payload (`2.6`)

```json
{
  "RequestIdentityMergeInput": {
    "tenant_id": "11111111-1111-4111-8111-111111111111",
    "workspace_id": "22222222-2222-4222-8222-222222222222",
    "actor_id": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    "execution_stage": "PROPOSE_OR_EXECUTE",
    "duplicate_candidate_id": "21212121-2121-4212-8212-212121212121",
    "proposed_survivor_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "merged_contact_id": "abababab-abab-4aba-8aba-abababababab",
    "field_resolution_map_json": {
      "display_name": "SURVIVOR",
      "primary_phone": "SURVIVOR",
      "primary_email": "MERGED"
    },
    "expected_survivor_version": 4,
    "expected_merged_version": 2,
    "approval_request_id": null,
    "evidence_ref": "23232323-2323-4232-8232-232323232323",
    "decision_note": "Xac minh cung khach hang qua OTP va hop dong dich vu",
    "idempotency_key": "24242424-2424-4242-8242-242424242424",
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  },
  "RequestIdentityMergeOutput": {
    "merge_outcome": "PENDING_DUAL_CONTROL_APPROVAL",
    "duplicate_candidate_id": "21212121-2121-4212-8212-212121212121",
    "approval_request_id": "25252525-2525-4252-8252-252525252525",
    "merge_journal_id": null,
    "survivor_id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "merged_contact_id": "abababab-abab-4aba-8aba-abababababab",
    "locked_survivor_version": 4,
    "locked_merged_version": 2,
    "self_approved_in_pilot_mode": false,
    "correlation_id": "99999999-9999-4999-8999-999999999999"
  }
}
```

---

## 3. Sự kiện Miền Công khai (`Published Domain Events` qua `M23-F12` `Lane 2`)

### 3.1. Chuẩn Event Envelope (`Master 2.5 L260` + `causation_id`)

```json
{
  "M01EventEnvelope": {
    "event_id": "uuid (NN)",
    "event_type": "M01.ContactCreated | M01.IdentityLinked | M01.ContactProfileUpdated | M01.ContactMerged | M01.ContactUnmerged | M01.AccountRoleChanged",
    "schema_version": "1.0",
    "tenant_id": "uuid (NN)",
    "workspace_id": "uuid (NN)",
    "aggregate_type": "CONTACT | ACCOUNT | CHANNEL_IDENTITY | IDENTITY_MERGE_JOURNAL",
    "aggregate_id": "uuid (NN)",
    "aggregate_version": "integer (bigint)",
    "occurred_at": "timestamptz UTC (NN)",
    "correlation_id": "uuid (NN)",
    "causation_id": "uuid | null",
    "payload": {
      "subject_id": "uuid",
      "action_summary": "string"
    }
  }
}
```

### 3.2. Danh mục Sự kiện & Payload Nghiệp vụ (`6` Events)

| `event_type` | `aggregate_type` | Payload Đặc thù | Ngữ nghĩa Đồng bộ |
|---|---|---|---|
| `M01.ContactCreated` | `CONTACT` | `contact_id`, `identity_status`, `lifecycle_stage`, `source_type`, `initial_channel_identity_id`, `initial_contact_point_id` | Thông báo `M24-F06` cập nhật `Command_Palette_Index` (`CONTACT`) & Timeline index |
| `M01.IdentityLinked` | `CHANNEL_IDENTITY` | `identity_link_id`, `contact_id`, `channel_identity_id`, `contact_point_id`, `link_basis`, `verification_status` | Thông báo `M03` / `M02` / `M24` khi danh tính tạm/quarantine được gắn xác minh vào `Contact` |
| `M01.ContactProfileUpdated` | `CONTACT` | `contact_id`, `changed_fields[]`, `identity_status`, `lifecycle_stage`, `row_version` | Cập nhật projection tìm kiếm `M24-F01/F06`, đánh giá lại điều kiện phân khúc `Audience_Segments` / biến trộn trước gửi tại **`M04`** (`C04`) & hiển thị tóm tắt tại `M02/M03/M11/M13` |
| `M01.ContactMerged` | `IDENTITY_MERGE_JOURNAL` | `merge_journal_id`, `survivor_id`, `merged_contact_id`, `transferred_channel_identity_ids[]`, `transferred_contact_point_ids[]`, `no_consent_expansion`, `preserve_suppressions`, `immutable_signed_docs_locked` | `M02/M03/M04/M05/M06/M07/M08/M09/M11/M12/M13/M14/M15/M18/M19/M21` hợp nhất tham chiếu hiển thị sang `survivor_id` giữ nguyên `origin_contact_id` và **không tự đổi chủ thể chứng từ đã ký/chốt (`Master 3.1.2 L438/444`)**; **`M04`** (`C04`) đóng nhánh `Journey_Instances` trùng của `merged_contact_id` (`EXITED: MERGED_DUPLICATE_CONSOLIDATED`), gọi `C19-P07` hủy intent chờ của nhánh trùng và cấm phép `OR` consent (`CX-U20`); **`M05`** (`C05`) chuyển khoản thưởng chưa `PAID` của cặp trùng `survivor_id` sang `DISPUTED (POST_MERGE_SELF_REFERRAL_DETECTED)` (giữ nguyên khoản `PAID`) và gộp `Loyalty_Accounts` qua `MERGE_OUT / MERGE_IN` cấm phép `OR` consent (`CX-U20`); **`M06`** (`C06`) đồng bộ con trỏ `AI_Drafts`/`AI_Lead_Scores` sang `survivor_id`, giữ bất biến `AI_Call_Transcripts` đã duyệt & áp giao chặt consent (`CX-U20`); `M12` bảo toàn cờ `allow_callback = false` / `callback_refused` & `contact_role_snapshot` lịch sử (`CX-U20`); **`M18`** (`C18`) đồng bộ con trỏ chủ thể hiển thị trên `Touchpoints` / `Outcome_Events` sang `survivor_id` giữ nguyên `origin_contact_id` và giữ bất biến tuyệt đối các `Report_Snapshots` đã `PUBLISHED` (`M18-AC01`); `M20` áp rule giao chặt tuyệt đối không `OR` consent hay xóa suppression (`CX-U20`) |
| `M01.ContactUnmerged` | `IDENTITY_MERGE_JOURNAL` | `merge_journal_id`, `parent_merge_journal_id`, `survivor_id`, `restored_contact_id`, `restored_identity_status`, `restored_channel_identity_ids[]`, `restored_contact_point_ids[]`, `merged_at`, `post_merge_review_status` (`REASSIGN_REVIEW_REQUIRED`), `preserve_suppressions` | Khôi phục liên kết & `identity_status` pre-merge theo `before_refs`/`Identity_Merge_Undo_Snapshots`; `M02/M03/M04/M05/M06/M07/M08/M09/M11/M12/M13/M15/M18` giữ nguyên mọi bản ghi phát sinh `occurred_at >= merged_at` trên `survivor_id` kèm cờ `REASSIGN_REVIEW_REQUIRED` để Steward rà tay (`OC12`, `A3`); **`M04`** (`C04`), **`M05`** (`C05`) & **`M06`** (`C06`) giữ nguyên mọi suppression/revoke và không tự động kích hoạt lại nhánh hành trình/thưởng/nháp đã đóng (`CX-U20`); **`M18`** (`C18`) khôi phục con trỏ pre-merge trên `Touchpoints` / `Outcome_Events` mà không ghi đè các `Report_Snapshots` đã `PUBLISHED` (`M18-AC01`); `M19` đồng bộ `Outbound_Intents.contact_id` (giữ `endpoint_lookup_hash`); `M20` giữ nguyên suppression & revoke (`CX-U20`) |
| `M01.AccountRoleChanged` | `ACCOUNT` | `contact_account_role_id`, `contact_id`, `account_id`, `role_code`, `status`, `valid_from`, `valid_to` | Đồng bộ quyền/vai trò B2B cho `M02`, **`M04`** (`C04` — cập nhật đối tượng nhận thông báo hành trình B2B / `Audience_Segments`), `M07/M08`, `M12` (`CLIENT_APPROVER` / `DECISION_MAKER` ánh xạ sang `APPROVER_SPONSOR`, khác với `END_USER` tại `M12/C12` `INT21`), **`M18`** (`C18` — `CMO-U04`) & `M24` |

### 3.3. Ma trận Consumer (`C01 Events`)

| Sự kiện | Consumers Bắt buộc | Hành động Phản hồi tại Consumer |
|---|---|---|
| `M01.ContactCreated`, `M01.ContactProfileUpdated` | `M24` (`C24`), `M02`, `M03`, **`M04`** (`C04`), `M13` | `M24-F06` lập chỉ mục `Command_Palette_Index` (`CONTACT \| ACCOUNT`) & `Read_Model_Projections` (`CUSTOMER_360_TIMELINE`); `M04` làm mới `Segment_Memberships` khi chạy refresh và kiểm tra gỡ kẹt biến trộn `Provisional` / `NULL`; không đưa raw PII ra log (`NFR11`) |
| `M01.IdentityLinked` | `M03`, `M02`, `M11`, **`M12`** (`C12`), `M20`, `M24` | `M03` gắn `contact_id` lên hội thoại liên quan; `M12` gỡ trạng thái `UNVERIFIED_PROVISIONAL -> VERIFIED` trên `Feedback_Entries` & `Recovery_Cases` (`CX-U12`); `M20` liên kết consent provenance nếu promote từ anonymous `Channel_Identity` (`5.18 L2895`) |
| `M01.ContactMerged` | `M02`, `M03`, **`M04`** (`C04`), **`M05`** (`C05`), **`M06`** (`C06`), `M07`, `M08`, **`M09`**, `M11`, **`M12`** (`C12`), `M13`, `M14`, **`M15`** (`C15`), **`M18`** (`C18`), `M19`, `M20`, `M21`, `M24` | Chuyển con trỏ hiển thị `merged_contact_id -> survivor_id` giữ bất biến `origin_contact_id` và giữ nguyên chủ thể chứng từ đã ký/chốt (`L444` — **`M04` đóng nhánh `Journey_Instances` đang chạy trùng cùng `journey_id` của `merged_contact_id` sang `EXITED (MERGED_DUPLICATE_CONSOLIDATED)`, gọi `C19-P07` hủy intent chờ của nhánh trùng, chuyển nhánh không trùng sang `survivor_id` nhưng cấm phép `OR` consent và bắt buộc recheck `C20-P01` theo `CX-U20`**; **`M05` chuyển khoản thưởng chưa `PAID` của cặp trùng `survivor_id` sang `DISPUTED (POST_MERGE_SELF_REFERRAL_DETECTED)`, giữ bất biến khoản `PAID` và gộp `Loyalty_Accounts` qua `MERGE_OUT / MERGE_IN` cấm phép `OR` consent theo `CX-U20`**; **`M06` đồng bộ con trỏ `AI_Drafts`/`AI_Lead_Scores` sang `survivor_id`, giữ bất biến `AI_Call_Transcripts` đã duyệt & áp giao chặt consent theo `CX-U20`**; `M07`/`M08` giữ bất biến snapshot Quote/Hợp đồng đã chấp thuận/ký và chỉ cập nhật con trỏ bản nháp đang mở; `M09` giữ nguyên bất biến chủ thể trên `Payments`, `Payment_Obligations`, `Payment_Allocations`, `External_Invoice_Records` đã ghi nhận và chỉ làm mới gợi ý trên `Reconciliation_Cases` đang `OPEN`; `M12` bảo toàn `callback_refused` / `allow_callback = false` & `contact_role_snapshot` lịch sử `CX-U20`; `M15` giữ nguyên bất biến snapshot `Strategy_Brief_Revisions`, `IMC_Plans`, `Campaign_Aspect_Approvals` đã duyệt và chỉ đồng bộ con trỏ bản ghi đang mở `C15 §3.3`; **`M18` đồng bộ con trỏ chủ thể hiển thị trên `Touchpoints` / `Outcome_Events` giữ nguyên `origin_contact_id` và giữ bất biến `Report_Snapshots` đã `PUBLISHED` `C18 §3.3`**); `M19` đồng bộ `Outbound_Intents.contact_id` đang xếp hàng; `M14` tham chiếu `Portal_Clients.contact_id`; `M20` cấm `OR` consent & giữ `Endpoint_Suppressions`; `M24-F06` cập nhật `Command_Palette_Index` |
| `M01.ContactUnmerged` | `M02`, `M03`, **`M04`** (`C04`), **`M05`** (`C05`), **`M06`** (`C06`), `M07`, `M08`, **`M09`**, `M11`, **`M12`** (`C12`), `M13`, `M14`, **`M15`** (`C15`), **`M18`** (`C18`), `M19`, `M20`, `M24` | Khôi phục trạng thái pre-merge; giữ bản ghi tạo sau `merged_at` ở `survivor_id` với cờ `REASSIGN_REVIEW_REQUIRED` (`OC12`, gồm `M04`, `M05` & `M06` bảo toàn suppression/revoke không tự hồi sinh nhánh/nháp đã đóng và gắn cờ rà soát các bản ghi tạo sau `merged_at` theo `CX-U20`, `M13.Appointments.reassign_review_required`, `M07`/`M08` giữ nguyên chứng từ đã ký/chấp thuận và đánh dấu rà soát bản nháp tạo sau `merged_at`, `M09` giữ nguyên chứng từ tài chính đã ghi nhận và làm mới gợi ý trên `Reconciliation_Cases` đang `OPEN`, `M12` bảo toàn `callback_refused` / suppression & `contact_role_snapshot` lịch sử theo `CX-U20` trong khi đồng bộ `contact_id` đang mở, `M15` giữ bất biến snapshot đã duyệt và gắn cờ rà soát bản nháp tạo sau `merged_at` `C15 §3.3`, **`M18` khôi phục con trỏ pre-merge trên `Touchpoints` / `Outcome_Events` kèm cờ rà soát bản ghi phát sinh sau `merged_at` và giữ nguyên `Report_Snapshots` đã `PUBLISHED` `C18 §3.3`**); `M19` cập nhật `Outbound_Intents.contact_id`; `M20` giữ suppression & revoke (`CX-U20`); `M24-F06` cập nhật `Read_Model_Projections` |
| `M01.AccountRoleChanged` | `M02`, **`M04`** (`C04`), `M07`, `M08`, `M11`, `M12` (`C12`), `M14`, `M15`, **`M18`** (`C18`), `M24` | Cập nhật `Command_Palette_Index`, đồng bộ vai trò người nhận hành trình B2B / phân khúc tại `M04`, kiểm tra hiệu lực `valid_to` cho attribution `M18` (`CMO-U04`), đánh giá lại thẩm quyền đại diện Account trên Ticket `M11` (`CX-U01`/`CX-U12`) & người duyệt `M15`, tách NPS/CSAT `M12` (`INT21` — giữ `contact_role_snapshot` bất biến trên phản hồi đã ghi) và ngữ cảnh grant `M14` (`CX-U01`) |

---

## 4. Sự kiện Đăng ký Tiêu thụ (`Subscribed Events`)

| Hợp đồng & Sự kiện Đầu vào | Nguồn Phát | Phản hồi Bắt buộc tại `M01` |
|---|---|---|
| `M14.WorkspaceActivated`, `M14.PermissionVersionBumped` (`C14`) | `M14` | Khởi tạo scope `Contacts/Accounts` (`AGENCY` vs `CLIENT` `Workspace_Account_Links`); kiểm tra `ADR-003` chống rollback (`client_version > db_version -> 401`, `client_version < db_version -> invalidate & recheck ACL live`) |
| `M19.InboundEventPersisted` (`C19`) | `M19` | Tiếp nhận tín hiệu intake/identity metadata; **không** tự tạo `Contacts` cho `STATUS_RECEIPT` / spam (`RV11`, có thể lưu `Channel_Identities(contact_id = NULL)`) và chỉ tạo `Contacts (PROVISIONAL)` khi luồng nghiệp vụ gọi `C01 §2.1` |
| `M20.SubjectErasureExecuted` (`C20 v1.1`) | `M20` | Worker `privacy_erasure_system_role` trên `Lane 3` bắt buộc lấy khóa dòng `SELECT ... FOR UPDATE` trong giao dịch ngắn (nghiêm cấm dùng khóa `privacy_redacted_at IS NULL` — `GM-05`, `INV-27`): ẩn danh/xóa PII ngoài `active_legal_hold_ids[]` trên **`Contacts`, `Accounts` (nếu cá nhân hóa), `Contact_Points`, `Contact_Account_Roles.end_reason`, `Channel_Identities`, `Identity_Links`, `Duplicate_Candidates`, `Identity_Merge_Undo_Snapshots` (`Nhóm A`) & `Contact_Import_Batches.summary_json`**; nếu bản ghi đang vướng `cardinality(active_legal_hold_ids) > 0` thì nối `deletion_ledger_id` vào `pending_erasure_ledger_ids uuid[]`. Giữ `Identity_Merge_Journal` (`Nhóm C`) thuần tham chiếu không PII (`Redact-Before-Insert`) |
| `M20.LegalHoldChanged` (`C20 v1.1`) | `M20` | Đồng bộ mảng `active_legal_hold_ids uuid[]` trên `Contacts`, `Accounts`, `Identity_Links`, `Identity_Merge_Undo_Snapshots`; chặn Merge, Undo Merge, Archive hoặc xóa PII khi `cardinality(active_legal_hold_ids) > 0` (`INV-08`, `INV-27`); ngay khi `RELEASED` làm `cardinality(active_legal_hold_ids)` giảm về `0` mà `cardinality(pending_erasure_ledger_ids) > 0` thì tự động quét thực thi xóa bù idempotent (`GM-05`) |
| `M20.EndpointSuppressed` (`C20`) | `M20` | Cập nhật huy hiệu/trạng thái cảnh báo DNC trên UI `Contacts` / `Contact_Points` theo `endpoint_lookup_hash + hmac_key_version` |
| `M23.ApprovalDecisionRecorded` (`C23`) | `M23-F04` | Hoàn tất hoặc từ chối lệnh `Merge` (`action_type = CONTACT_MERGE_DUAL_CONTROL`, `BLK-M01-03`): khi `APPROVED`, kiểm tra CAS khớp `(expected_survivor_version, expected_merged_version)` đã khóa trên `Duplicate_Candidates`; nếu `Contacts.row_version` đã bị sửa lệch thì từ chối **`409 MERGE_PREVIEW_STALE_VERSION`** (`GM-04`) |
| `M23.FeatureFlagUpdated` (`C23`) | `M23-F09` | Đóng/mở cờ `ENABLE_M01_RFM_P1` cho phân nhóm RFM `M01-F06` (ở `SL02` giữ `OFF` theo `GM-07`) |
| `M02.LeadCreated`, `M02.LeadStatusOrHandoverChanged`, `M02.LeadConvertedToDeal`, `M02.DealWonHandedOff`, `M02.ActivityRecorded` (`C02` — *Wave 2 Sync*) | `M02` | Nâng đơn điệu `Contacts.lifecycle_stage` (`SUBSCRIBER -> LEAD -> CUSTOMER`, khớp `GLOSSARY.md`; không hạ cấp ngược chiều nếu đã có hợp đồng/khách hàng) và phản ánh hoạt động bán hàng lên ngữ cảnh `QueryFederatedTimeline360`; tuân thủ `INV-18` tuyệt đối chặn nạp bản ghi `Partner Buyer / Order` từ `M21` vào `M01.Contacts` của `AGENCY` |
| `M08.ContractActivated` (`C08` — *Wave 3 Sync*) | `M08` | Nâng đơn điệu `Contacts.lifecycle_stage -> CUSTOMER` cho `buyer_contact_id` / `signer_contact_id` khi hợp đồng B2B/B2C chuyển sang `ACTIVE` (bao phủ cả trường hợp hợp đồng khung `MSA` quote-free hoặc gia hạn trực tiếp không đi qua `M02.DealWonHandedOff` theo `GM3-06`); không hạ cấp ngược chiều và tuân thủ `INV-18` |
| `M12.FeedbackRecorded` *(cùng `M12.RecoveryCaseCreatedOrTriaged`, `M12.RecoveryCaseVerifiedOrClosed` — `C12` *Wave 4 Sync*)* | `M12` | Đồng bộ tín hiệu phản hồi VoC trên ngữ cảnh `QueryFederatedTimeline360` (`M24-F06`), hỗ trợ `B2C` (`contact_id NN`, `account_id NULL` theo `U05`), nối/xác minh định danh `UNVERIFIED_PROVISIONAL` (`CX-U12`) không tự ghi đè hồ sơ đã xác minh và bảo toàn nghiêm ngặt trạng thái `Consent` / `Endpoint_Suppressions` hiện có (`CX-U20`) |
| `M11.TicketCreatedOrTriaged`, `M11.TicketResolvedOrReopened`, `M11.TicketClosed` (`C11` — *Wave 4 Sync*) | `M11` | Đồng bộ ngữ cảnh Ticket hỗ trợ (`B2B` & `B2C` `U05`) lên chỉ mục con trỏ `QueryFederatedTimeline360` (`M24-F06`, giữ `Zero-Disclosure` cho `UNVERIFIED_PROVISIONAL` `CX-U12`), liên kết/xác minh định danh qua `C01-P01/P04` không tự ghi đè hồ sơ đã xác minh và bảo toàn trạng thái `Consent` / `Endpoint_Suppressions` hiện có (`CX-U20`, `OC17`) |
| `M04.JourneyInstanceEnrolled`, `M04.JourneyInstanceCompletedOrExited` (`C04` — *Wave 5 Sync*) | `M04` | Đồng bộ mốc vào/thoát hành trình chăm sóc tự động (`JOURNEY_EVENT`, `source_module = M04`) lên chỉ mục con trỏ `QueryFederatedTimeline360` (`M24-F06`, sạch BOPLA & ẩn hoàn toàn khỏi `PORTAL_CLIENT`), không tự mở rộng `Consent` hay gỡ `Endpoint_Suppressions` hiện có (`CX-U20`) |
| `M05.ReferralSubmittedOrEligibilityChanged`, `M05.LoyaltyPointsPostedOrReserved`, `M05.AdvocateAttestationUpdatedOrRevoked` (`C05` — *Wave 5 Sync*) | `M05` | Đồng bộ dấu vết giới thiệu (`REFERRAL`), biến động điểm `P2` (`LOYALTY`) và chứng thư Advocate/Case Study `P2` (`ADVOCACY`, `source_module = M05`) lên chỉ mục con trỏ `QueryFederatedTimeline360` (`M24-F06`, tuân thủ `Non-Disclosure` `CX-U12`), chặn nạp dữ liệu sàn `M21` (`INV-18`) và bảo toàn `Consent` / `Endpoint_Suppressions` hiện có (`CX-U20`) |
| `M06.AiDraftLifecycleUpdated` (`C06` — *Wave 5 Sync*) | `M06` | Đồng bộ con trỏ bản nháp AI đã được Reviewer xác nhận áp dụng (`AI_DRAFT`, `source_module = M06`) lên chỉ mục con trỏ `QueryFederatedTimeline360` (`M24-F06`, sạch BOPLA & ẩn hoàn toàn khỏi `PORTAL_CLIENT`, tuyệt đối không chứa transcript/PII thô và không mở rộng `Consent` hay gỡ `Endpoint_Suppressions` hiện có `CX-U20`) |
| `M18.DataQualityIssueLifecycleChanged` (`C18` — *Wave 5 Sync*) | `M18` | Hiển thị read-only huy hiệu cảnh báo chất lượng dữ liệu (`Data_Quality_Issues` gắn `affected_domain_code = 'M01'`, ví dụ thiếu phân loại vai trò mua hoặc nghi vấn trùng lặp chờ Steward xử lý) trên màn hình quản trị `Data Steward` của `M01` mà không tự động sửa/gộp `M01.Contacts` (`INV-05`, `CR-20261204-M18-BI-REPORTING-ALIGNMENT`) |

---

## 5. Danh mục Thực thể SSoT & Bảng Phụ thuộc Cross-Module (`ADR-004`)

| Thực thể Thuộc SSoT `M01` | Nhóm RLS (`ADR-004`) | Lưu ý Khóa & Quan hệ Liên Module |
|---|---|---|
| `M01.Contacts` | `Nhóm A` | `UNIQUE (tenant_id, workspace_id, id)`; `identity_status` tách `lifecycle_stage` (`SUBSCRIBER / LEAD / CUSTOMER / INACTIVE`, `5.3 L2587-2588`); `merged_into_id` self-FK (`<> id`); `pending_erasure_ledger_ids uuid[] NN DEFAULT '{}'` cho xóa bù sau gỡ `Legal_Hold` (`GM-05`); `account_manager_id` chỉ là tham chiếu (`A2`) |
| `M01.Accounts` | `Nhóm A` | Cư trú tại `AGENCY` workspace (`Master 5.1 L2493`); `UNIQUE (tenant_id, workspace_id, id)` cho composite FK từ `M14.Workspace_Account_Links(tenant_id, target_workspace_id, client_account_id)` ở `SL02`; thêm `tax_verification_status` (`UNVERIFIED \| VERIFIED \| EXEMPT`, cho phép `UNVERIFIED` đầu phễu, chặn cứng ở `M08` — `GM-05`) & `pending_erasure_ledger_ids uuid[]`; partial unique `(tenant_id, workspace_id, tax_country, tax_scheme, tax_id_lookup_hash, hmac_key_version)` (`5.4 L2599`) |
| `M01.Contact_Points` | `Nhóm A` | `UNIQUE (tenant_id, workspace_id, id)` cho FK `M20` ở `SL02`; lưu `endpoint_encrypted` + `endpoint_lookup_hash` + `hmac_key_version`; hỗ trợ `is_shared_hotline` |
| `M01.Contact_Account_Roles` | `Nhóm A` | Quan hệ N-N theo `role_code`, `valid_from`, `valid_to`, `end_reason` (scrub theo `SubjectErasureExecuted`); giữ tenure lịch sử (`CX-U02`) |
| `M01.Channel_Identities` | `Nhóm A` | SSoT `M01` (`BLK-M01-01 / A1`); `UNIQUE (tenant_id, workspace_id, id)` cho FK `M20` & `M03` ở `SL02`; `UNIQUE (tenant_id, workspace_id, connection_id, provider_subject_id)`; `contact_id NULL` hợp lệ khi `QUARANTINED`/`ANONYMOUS_EVENT` (`5.16 L2817`) |
| `M01.Identity_Links` | `Nhóm A` | Lưu chứng minh liên kết giữa `Contact`, `Channel_Identity` & `Contact_Point` cùng `origin_contact_id` & `pending_erasure_ledger_ids uuid[]` |
| `M01.Duplicate_Candidates` | `Nhóm A` | Hàng đợi `Data Steward`, lưu khóa phiên bản xem trước duyệt kép (`proposed_survivor_id`, `field_resolution_map_json`, `expected_survivor_version`, `expected_merged_version` — `GM-04`) & hậu kiểm `Undo Merge` (`target_resource_type`, `target_resource_id` cho bản ghi `REASSIGN_REVIEW_REQUIRED` sau merge) |
| `M01.Identity_Merge_Journal` | `Nhóm C` | Sổ bất biến append-only thuần (`ADR-004 L36/40`: `occurred_at`, `received_at`, `correlation_id`, không `updated_at/updated_by/row_version/archived_at/undone_at`); **`Redact-Before-Insert`** chỉ lưu ID tham chiếu & enum phi PII (`UNDO_MERGE` ghi dòng mới trỏ `parent_merge_journal_id`) |
| `M01.Identity_Merge_Undo_Snapshots` | `Nhóm A` | Bảng đồng hành lưu bản sao PII mã hóa tạm để hoàn tác Merge có giới hạn thời hạn (`retention_expires_at`, `GAP-M01-04` chống lưu vô hạn PII `5.16 L2830`); xóa/ẩn danh chuẩn `Nhóm A` qua `M20.SubjectErasureExecuted` ngoài `Legal_Hold` & hỗ trợ `pending_erasure_ledger_ids uuid[]` |
| `M01.Contact_Import_Batches` | `Nhóm A` | Import CSV dry-run/commit (`UC15`) & `CUTOVER_INFLIGHT` (`suppress_automation_on_cutover`, `default_country_code` — `GM-04/05`) với đủ cột `INV-26` (`lease_owner_id`, `lease_token`, `last_attempted_lease_token`, `lease_expires_at`, `pre_commit_attempted_at`, `pre_socket_reclaim_count`, `allow_auto_retry`, `expires_at`) & trạng thái Reaper 8 nhánh |
| `M01.Contact_Rfm_Snapshots` | `Nhóm A` (`P1`) | Nhãn Master `3.1.3` (`Khách mới`, `Giá trị cao`, `Có rủi ro`, `Không hoạt động`, `Unknown`); bảo toàn trả trước năm `M01-AC04`; mặc định `UNKNOWN` (`GAP-M01-01`, tắt qua Feature Flag ở `SL02` theo `GM-07`) |
| `M01.Rfm_Policy_Runs` | `Nhóm C` (`P1`) | Nhật ký chạy tính toán RFM bất biến (`occurred_at`, `received_at`, `correlation_id`; tắt ở `SL02` theo `GM-07`) |

---

## 6. Kiểm chứng Hợp đồng (`Contract Conformance Tests` — `Not Run`)

| Mã Test | Cổng / Sự kiện Kiểm tra | Kịch bản & Oracle Kỳ vọng | Actual | Build | Status / Evidence |
|---|---|---|---|---|---|
| `C01-T01` | `ResolveOrCreateProvisionalContact` | Hai Zalo OA / Page khác nhau (`connection_id` khác) có cùng `provider_subject_id` $\rightarrow$ tạo `2` `Channel_Identities` & `2` Contact riêng biệt (`OC02`) | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T02` | `ResolveOrCreateProvisionalContact` | Replay cùng `idempotency_key` với payload giống trả lại `contact_id` cũ; payload khác trả `409 IDEMPOTENCY_PAYLOAD_CONFLICT`; race cùng key khóa theo unique index (`M01-AC01`) | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T03` | `ResolveOrCreateProvisionalContact` | Signed read/status/spam (`M19.InboundEventPersisted`) KHÔNG gọi `CREATE_PROVISIONAL_IF_MISSING` (`RV11`); nếu lưu `RECORD_ANONYMOUS_OR_QUARANTINE` chỉ ghi `Channel_Identities(contact_id = NULL)` tới khi promote nghiệp vụ (`5.18 L2895`) | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T04` | `LookupAuthorizedProfileBatch` & `QueryFederatedTimeline360` | Hai `CLIENT` workspace dùng cùng email $\rightarrow$ cô lập hoàn toàn `404 RESOURCE_NOT_FOUND_OR_DENIED`; `client_version > db_version` $\rightarrow$ `401`; `client_version < db_version` $\rightarrow$ reload live ACL `M14`; Timeline không lộ count (`OC03`, `U17`); cờ `include_anti_fraud_signals = true` chỉ cấp `primary_account_id`, `has_shared_hotline`, `email_domain_normalized`, `tax_code_hash_sha256` cho `M05 SERVICE_PRINCIPAL` / `DATA_STEWARD` và trả `403 AUTH_RBAC_FORBIDDEN` cho `PORTAL_CLIENT` (`GM5-03`) | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T05` | `M01.ContactMerged` & `M01.ContactUnmerged` | Merge giữ `origin_contact_id`, không đổi chủ chứng từ đã chốt (`L444`), cấm `OR` consent; Undo Merge khôi phục `identity_status` pre-merge (không tự nâng `PROVISIONAL` thành `VERIFIED`), giữ message mới ở `survivor` với `REASSIGN_REVIEW_REQUIRED` (`OC12`, `CX-U20`) | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T06` | `BindOrVerifyIdentityEvidence` | Sai `expected_target_version` trả HTTP `409 CONTACT_VERSION_CONFLICT`; đúng version trả `200 OK` (`INV-28`); hồ sơ đã xóa trả `422 SUBJECT_ALREADY_ERASED_OR_SUPPRESSED`; vướng `Legal_Hold` trả `422 LEGAL_HOLD_OPERATION_BLOCKED` | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T07` | `ResolveOrCreateProvisionalContact` (`GM-04`, `GM-05`, `INV-18`) | Khách mới nhắn tin qua `M03` chưa qua Triage nhận `lifecycle_stage = "SUBSCRIBER"`; UI truyền `default_country_code = "VN"` chuẩn hóa `09xx -> +849xx` trả `200 OK`, trong khi API nền thiếu mã vùng & thiếu `default_country_code` trả `422 INVALID_PHONE_MISSING_COUNTRY_CODE`; `CUTOVER_INFLIGHT` trùng SĐT trả `CONFLICT_CANDIDATE_QUEUED` + `suppress_automation_on_cutover = true`, cấm mặc định `Consent = GRANTED` và chặn `422 PARTNER_BUYER_SCOPE_FORBIDDEN` với bản ghi `M21` | Not Run / No Repo | N/A (Docs-Only) | Not Run |
| `C01-T08` | `RequestIdentityMerge` & `M20.SubjectErasureExecuted / LegalHoldChanged` (`GM-04`, `GM-05`, `INV-27`, `INV-28`) | Duyệt kép `Maker != Checker` (`M23-F04`): khớp `(expected_survivor_version, expected_merged_version)` trên `Duplicate_Candidates` trả `200 OK`; nếu `Contacts.row_version` bị sửa lệch trong lúc chờ Checker thì từ chối **`409 MERGE_PREVIEW_STALE_VERSION`** (`INV-28`). Worker `privacy_erasure_system_role` trên `Lane 3` khóa dòng `SELECT ... FOR UPDATE` và quét xóa bù `pending_erasure_ledger_ids` ngay khi `M20.LegalHoldChanged` đưa hold về `0` | Not Run / No Repo | N/A (Docs-Only) | Not Run |
