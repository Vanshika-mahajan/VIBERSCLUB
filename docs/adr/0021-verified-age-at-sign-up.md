# ADR-0021: Verified age at sign-up, and age groups on events

- **Status:** Proposed
- **Date:** 2026-12-12
- **Deciders:** ARPIT (asked for both on 2026-12-12; the vendor choice still needs their OK)

## Context
ADR-0012 makes Vibers Club 18+ with a self-typed date of birth. On 2026-12-12 ARPIT asked that every Viber's age be authenticated at sign-up, and that hosts can choose who an event is for by age: 18–30, 30–40, 40–50, 50–60, 60–70, 70–80, 80–90, a custom range, or open to everyone. A typed birth date can't back either promise. Our audience is Indian and foreign (including Iran), so one method won't cover everyone. Under DPDP, data of anyone under 18 needs verifiable parental consent, which we avoid by not letting them in.

## Options considered
1. Self-declared birth date (ADR-0012 as is): free, no friction; can't be trusted for age-limited events.
2. DigiLocker directly as an authorised partner: official and free per call, but onboarding as a requester takes paperwork and time.
3. DigiLocker through a KYC aggregator (for example Cashfree Secure ID, IDfy, Didit): official Aadhaar or other DigiLocker documents, consent screen run by DigiLocker, a few rupees a check, live in days. Indian residents only.
4. Passport or ID scan with a selfie liveness check from an ID vendor (for example Didit, IDfy, Veriff): works for foreign visitors; costs more per check.

## Decision
Proposed: options 3 and 4 behind one `AgeCheck` service in the API. Indian residents use DigiLocker (Aadhaar shares only the date of birth); visitors from abroad use passport or ID plus selfie. The vendor calls back our webhook; we store only `birth_date`, `method`, `vendor_ref` and `verified_at` on the profile, never the document, photo or Aadhaar number. Sign-up does not finish until the check passes; a result under 18 closes the account and keeps no data beyond what the vendor needs.

Events get an optional `age_min`/`age_max` (whole years, both included). Preset bands share edge ages as ARPIT wrote them, so an edge age counts in the band that starts there (18–30 = 18 to 29; 30–40 = 30 to 39; 80–90 keeps 90). Custom ranges are 18 to 99. RSVP checks the verified age on the server.

## Consequences
- The website demo already has the UI: Your vibe, Your trip has the age check; Host an event has "Who's it for?"; Events has an Age filter; age-limited events ask for the check before Join (`lib/demo/ages.ts`, `features/trust/AgeCheck.tsx`).
- Costs a few rupees per Indian sign-up and more for foreign ones; pick the vendor on live prices at sign-up.
- A second vendor means two webhooks to test. Vendor outages block sign-ups, so show a clear retry screen.
- Supersedes ADR-0012's "users confirm date of birth" once accepted.

## Revisit when
DigiLocker partner onboarding becomes simple enough to drop the aggregator, or a single vendor covers both Indian and foreign IDs at a good price.
