# Security Specification — Secret Santa Stocking Stuffer Matcher

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every `users/{userId}` document contains email PII and is readable/writable strictly when `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`.
2. **Master Gate Relational Sync**: No `stockings/{stockingId}` document may be created unless the parent `/users/{userId}` document already exists; no `ideas/{ideaId}` document may be created unless the target `/users/{userId}/stockings/{recipientId}` document exists.
3. **Immutable Identity & Temporal Integrity**: `uid`, `ownerUid`, `recipientId`, and `createdAt` are immutable after creation. All `createdAt` (create) and `updatedAt` (create/update) timestamps must equal `request.time`.
4. **No Ghost / Shadow Fields**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`; every `update` uses action-based `affectedKeys().hasOnly(...)` combined with `isValid[Entity](incoming())`.
5. **Bounded Inputs & Validated Types**: All IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), strings have explicit `.size()` bounds, colors match `^#[0-9a-fA-F]{6}$`, `1 <= budgetCap <= 500`, and arrays (`hobbies`, `vibePrompts`) have strict max lengths and element type checks.
6. **Monotonic Public Counter (`/siteStats/visitors`)**: Only the single aggregate `visitors` document (containing strictly `{ count: int, updatedAt: timestamp }` and zero PII) can be `get`-read or monotonically incremented by `+1` (`count == 1` on create, `count == existing().count + 1` on update).

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated User Read/Write**: Read or write `/users/u1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-Tenant User PII Read**: Read `/users/victimUid` as `attackerUid` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: Create `/users/u1` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Create**: Create `/users/u1` with `uid: "otherUser"` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field Injection**: Create `/users/u1` with extra `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **Temporal Tampering**: Create `/users/u1/stockings/s1` with forged past `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
7. **Orphaned Stocking Creation**: Create `/users/u1/stockings/s1` when `/users/u1` does not exist -> `PERMISSION_DENIED`.
8. **Orphaned Idea Creation**: Create `/users/u1/ideas/i1` pointing to non-existent `recipientId: "ghost"` -> `PERMISSION_DENIED`.
9. **Immutable Field Mutation**: Update `/users/u1/ideas/i1` changing `recipientId` or `ownerUid` -> `PERMISSION_DENIED`.
10. **Value Poisoning on Update**: Update `/users/u1` setting `budgetCap: 9999` or `primaryColor: "not-hex"` -> `PERMISSION_DENIED`.
11. **Oversized Array / String DoS**: Create stocking with `hobbies` of size 25 or `name` of 2,000 chars -> `PERMISSION_DENIED`.
12. **Path Variable ID Poisoning**: Create `/users/u1/stockings/bad$id!@#` -> `PERMISSION_DENIED`.
13. **Visitor Counter Manipulation**: Write `/siteStats/visitors` setting `count: 99999` or `count: existing + 5`, listing `/siteStats`, or writing arbitrary doc `/siteStats/other` -> `PERMISSION_DENIED`.
