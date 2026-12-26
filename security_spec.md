# Security Specification & Threat Model — Smart Vocabulary

## 1. Access Control Model (Single-User Personal Application)
- **Authentication**: Firebase Authentication with Google Sign-In (`email_verified == true`).
- **Owner Isolation**: Strictly limited to the authorized owner UID (`request.auth.uid`) AND verified owner email (`abuyasser918@gmail.com`). No public reads, no multi-user sharing, no anonymous writes.
- **API Key & Gemini Isolation**: Gemini API calls run exclusively on the Node.js Express server (`/api/gemini/*`) verifying the Firebase ID token (`Authorization: Bearer <token>`) and verified email claim. `GEMINI_API_KEY` never leaves the server.

## 2. Data Invariants
1. **Owner Identity**: Every document in all 11 Arabic collections (including `تقدم القواعد`) must carry `معرف_المستخدم == request.auth.uid`, immutable after creation.
2. **Word Deduplication & Referential Integrity**: A `المعاني` document cannot exist without a valid parent `الكلمات` document owned by the user (`exists()`). A `ارتباطات الكلمات` link cannot exist without valid `الكلمات` and target `المجلدات` or `الموضوعات` documents.
3. **HTTPS-Only Image URLs**: `رابط_الصورة` in `المعاني` must be either `""` or start with `https://`, blocking `javascript:`, `data:`, and `http:` schemes.
4. **Server Timestamp Integrity**: Audit timestamps (`تاريخ_الإنشاء`, `تاريخ_التحديث`, `تاريخ_الربط`, `تاريخ_المراجعة`) must equal `request.time`.
5. **Immutable Audit & Review Logs**: `سجل المراجعات` entries cannot be updated after creation; `تاريخ_الإنشاء` and entity IDs are immutable on updates.
6. **Strict Schema Keys**: All writes enforce `hasAll()` + `hasOnly()` on creation and `affectedKeys().hasOnly()` on updates to block shadow fields and privilege escalation.

## 3. "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/الكلمات/{id}` -> Denied (`request.auth == null`).
2. Authenticated non-owner email (`attacker@example.com`) reading `/المجلدات/{id}` -> Denied (`email != authorized`).
3. Unverified email token (`email_verified == false`) attempting write -> Denied.
4. Cross-UID spoofing: creating `/المجلدات/fld_1` with `معرف_المستخدم: "other_uid"` -> Denied.
5. Shadow field injection: creating `/الكلمات/wrd_1` with extra field `isAdmin: true` -> Denied (`hasOnly`).
6. Oversized document ID (>160 chars or invalid chars) -> Denied (`isValidId`).
7. XSS/Scheme injection in `رابط_الصورة`: `"javascript:alert(1)"` or `"data:image/png;base64,..."` -> Denied (`https://` regex).
8. Fake client timestamp: `تاريخ_الإنشاء` set to past/future client date instead of `serverTimestamp()` -> Denied (`request.time`).
9. Orphaned meaning: creating `/المعاني/mng_1` referencing non-existent `معرف_الكلمة` -> Denied (`exists()`).
10. Orphaned link: creating `/ارتباطات الكلمات/lnk_1` referencing non-existent folder/topic -> Denied (`exists()`).
11. Mutating immutable field: updating `/الكلمات/wrd_1` changing `تاريخ_الإنشاء` or `معرف_المستخدم` -> Denied.
12. Mutating immutable review log: updating `/سجل المراجعات/rev_1` -> Denied (`allow update: if false`).
