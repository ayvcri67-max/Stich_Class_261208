# Security Specification — 이음 학습 상담 (Eum Study Counseling)

## 1. Data Invariants

1. **Profile Ownership & PII Isolation**: A `UserProfile` document at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`. No blanket `list` is allowed on `/users`.
2. **Identity Integrity**: `UserProfile.uid` must equal `userId` and `request.auth.uid`, and is immutable after creation.
3. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time` on update.
4. **Chat Message Ownership & Parent Gate**: A `ChatMessage` at `/users/{userId}/messages/{messageId}` requires the parent `/users/{userId}` document to exist (`exists(...)`), `userId == request.auth.uid`, and `incoming().userId == request.auth.uid`.
5. **Immutable Messages**: Chat messages are append-only history records (`update` is denied; `delete` is permitted only by the owning user for account deletion or clearing history).
6. **Strict Schema & Bounds**: All IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), `name` is `1..100` chars, `email` is `<= 254` chars, `learningGoal` is `<= 300` chars, `role` is `'user'` or `'assistant'`, and `content` is `1..8000` chars.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Profile Read**: Unauthenticated client requests `get /users/user123` -> `PERMISSION_DENIED`.
2. **Cross-User PII Snooping**: Authenticated `userA` requests `get /users/userB` -> `PERMISSION_DENIED`.
3. **Blanket Users List Scrape**: Authenticated `userA` requests `list /users` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: Authenticated user with `email_verified: false` tries `create /users/userA` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Profile**: Authenticated `userA` creates `/users/userA` with `uid: "userB"` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Profile**: Authenticated `userA` creates `/users/userA` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Forged Timestamp on Profile**: Authenticated `userA` creates `/users/userA` with client-supplied `createdAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: Authenticated `userA` updates `/users/userA` changing `uid` or `createdAt` -> `PERMISSION_DENIED`.
9. **Oversized String Poisoning (DoW)**: Authenticated `userA` updates `/users/userA` with `learningGoal` of 5,000 chars -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Authenticated `userA` writes `/users/userA/messages/bad$id_with_slashes_or_huge_length` -> `PERMISSION_DENIED`.
11. **Orphaned / Cross-User Message Write**: Authenticated `userA` creates `/users/userB/messages/msg1` or creates a message when `/users/userA` does not exist -> `PERMISSION_DENIED`.
12. **Cross-User Message List / Invalid Role**: Authenticated `userA` lists `/users/userB/messages` or creates a message with `role: "system"` -> `PERMISSION_DENIED`.
