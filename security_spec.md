# Firestore Security Specification — Uttambhagya Jewellers LLP

## Data Invariants
1. Only the document `/settings/metalRates` is publicly readable via `get`; collection `list` is denied.
2. Only the console-created password-provider owner account (`yashsamdadia5@yahoo.com`, `sign_in_provider == 'password'`) or a UID present in `/admins/{uid}` may create or update `/settings/metalRates`. (Public self-signup should remain disabled in Firebase Console.)
3. Every rate field (`gold24kPer10g`, `gold22kPer10g`, `gold18kPer10g`, `silverPer1kg`, `silverPer10g`) must be `null` or a number strictly `> 0 && <= 10000000`.
4. `updatedLabel` is a string `<= 60` chars; `note` is a string `<= 200` chars; `updatedByUid` must equal `request.auth.uid`; `updatedAt` must equal `request.time`.
5. No extra shadow fields are allowed on create or update (`keys().hasOnly` + `affectedKeys().hasOnly`).
6. `/admins/{userId}` forbids all client writes and list queries.
7. Deletes are forbidden on `/settings/metalRates`.

## Dirty Dozen Adversarial Payloads (all MUST be denied)
1. Unauthenticated write to `/settings/metalRates`.
2. Non-owner signed-in user attempting to update `/settings/metalRates`.
3. OAuth/third-party provider claiming `email == 'yashsamdadia5@yahoo.com'` without `sign_in_provider == 'password'`.
4. Shadow/ghost field injection: adding `isAdmin: true` on `/settings/metalRates`.
5. Identity spoofing: setting `updatedByUid` to another user's UID.
6. Client timestamp spoofing: sending a client Date instead of `serverTimestamp()`.
7. Value poisoning: setting `gold22kPer10g: "free"` or `-100` or `999999999999`.
8. String overflow: setting `note` to a 500-character string or `updatedLabel` to 100 chars.
9. Document ID poisoning: writing to `/settings/evil$id` or `/settings/otherDoc`.
10. Deleting `/settings/metalRates` even as owner.
11. Self-assigning owner privilege by creating `/admins/{myUid}`.
12. Scraping `/settings` or `/admins` via collection `list`.
