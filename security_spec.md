# Security Specification — Neon Sri Lanka Store

## 1. Data Invariants
1. Public catalog entries in `/apps/{appId}` are readable by anyone (`get`, `list`), never containing user PII.
2. Only a verified administrator (`request.auth.token.email == "vidushanawood@gmail.com" && request.auth.token.email_verified == true` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`) may create, update, or delete `/apps/{appId}`.
3. Document IDs must match `^[a-zA-Z0-9_\\-]+$` and stay within 128 characters.
4. `downloadUrl` must use an `http://` or `https://` scheme and stay within 2048 characters.
5. `iconUrl` is optional; when provided, it must be empty, an `http://` / `https://` URL, or a safe `data:image/` URI strictly bounded at `<= 250000` characters to protect Firestore document size limits.
6. `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on creation and updates.
7. `/admins/{adminUid}` can only be read by the matching authenticated user (`request.auth.uid == adminUid`) and cannot be written from client SDKs.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated `create` on `/apps/evil-1` -> DENIED.
2. Normal Google user (`alice@gmail.com`, verified) `create` on `/apps/evil-2` -> DENIED.
3. Spoofed admin email (`vidushanawood@gmail.com`, `email_verified: false`) `create` on `/apps/evil-3` -> DENIED.
4. Shadow field injection (`isAdmin: true`) during admin `create` -> DENIED by `hasOnly`.
5. XSS `javascript:alert(1)` inside `downloadUrl` -> DENIED by regex check.
6. Oversized `iconUrl` (`> 250000` chars) -> DENIED by size limit.
7. Invalid category enum (`"Malware"`) -> DENIED by enum allowlist.
8. Forged `authorUid` not matching `request.auth.uid` on `create` -> DENIED.
9. Client-forged `createdAt` timestamp not equal to `request.time` -> DENIED.
10. Overwriting immutable `createdAt` on `update` -> DENIED.
11. Poisoned document ID (`"../../../etc/passwd"` or 1500-char string) -> DENIED by `isValidId`.
12. Privilege escalation: normal user writing to `/admins/{theirUid}` -> DENIED.
