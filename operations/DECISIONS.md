# Dated decision log

## 2026-10-26 — Final v4 specification is the baseline
Evidence: `docs/P3-Team-Shannon-v4.pdf`, supplied as the final assignment by Qi Liu. Its three prose pages and fourth diagram page supersede the older private starter. Product roles are user-configured; the old fixed role roster is not copied.

## 2026-10-26 — New public agent home
Qi requested a new public repository so everyone can read it. The public home contains this assignment, reusable instructions, contracts, synthetic tests and project records. Private article text, user histories, credentials and production logs remain outside GitHub. The previous private repository is retained separately.

## 2026-10-26 — Implementation choices for this reference home
These are implementation choices, not additional claims approved in the assignment: Python SDK adapter; one definition per named role; separate build and product Conductors; structured output models; synthetic offline demonstration. The SDK entry point has no mutation tools and does not deploy the product. Build agents return artifacts/patches for an authorized development host to apply.

## 2026-10-26 — Resolve the prototype panel bound conservatively
The final spec says user-defined roles plus Skeptic, and at most eight proposals from four roles. This implementation counts Skeptic among those four: up to three declared-use roles plus Skeptic, two proposals each. Concept is a separate metadata call. Confirm this interpretation with the team if expanding scope.

## 2026-12-06 — Spend stays off the reader’s screen
The ledger page, its nav link, and the cost sentences on the landing page and Help are removed. `/app/ledger` and `/ledger` redirect to `/app`. Cost events, budgets, and the price table stay in server code and in Postgres. Readers are not shown tokens or dollars.

## 2026-12-13 — Stored proposal ids are scoped to the run
`proposals`, `decisions`, and `register_entries` are unique on `(user_id, proposal_id)`. Live models repeat `proposal_id` values such as `proposal-1` on the next run, and more than one role in a single run often emits that same id. A second "Get AI suggestions" then failed with `duplicate key value violates unique constraint "proposals_pkey"`. When two roles reused an id, the cross-batch check also dropped the whole panel before insert.

Choice: new rows store `${runId}_${modelProposalId}`, with `_2`, `_3`, … when that id is already used in the same run. The strict batch checker still rejects a duplicate id. The product path keeps a later match and lets storage assign the unique id. Accept and reject read the stored id. Rows already saved keep the id they were stored with. No migration.

## 2026-12-06 — Confirmation code beside the link
Columbia’s mail scanner opens confirmation links. The check-your-email page now accepts the 6-digit `{{ .Token }}` from the confirm-signup template, and `/auth/callback` still accepts the link. A repeated sign-up for a confirmed address stays on the sign-up page. An unconfirmed address offers Resend code and does not pretend a new account was opened. The two password fields must match before the request is sent. The template text lives in `docs/supabase-email-templates.md` because this session cannot edit the Supabase dashboard.

## 2026-12-05 — P4b sign-up, guide, and feedback
The class checklist requires email confirmation, a return visit that still shows accepted judgments, a chatbot that can answer what Shannon is, help, and a feedback plan. This changes the P4a runbook, which told the owner to turn Confirm email off and to enter through anonymous try.

Choice: the landing action is Open a register. `/try` stays as an optional sample that is labeled as not the register. App routes require a session. With Supabase configured, that session is the Supabase user (including an anonymous sample if someone explicitly opens `/try`). With Supabase unset, sign-up writes a local confirmation note and sign-in waits for that link. The register chatbot is unchanged and still answers only from accepted judgments. A separate guide answers platform questions from a fixed grounding text and falls back to canned sentences when `OPENAI_API_KEY` is unset. Feedback is a new table, owner-only insert and select, applied by the schema owner. It is not applied from this session.

## 2026-10-26 — Bootstrap reviewer routing
Qi confirmed Guillermo's GitHub username as `br-collab` and asked to add Sneha and Carlos later. CODEOWNERS includes Guillermo on Signal/platform paths, pending his acceptance of the contributor invitation. Surface and Output temporarily route to the repository custodian; their pod usernames and the designated database schema owner are pending confirmation. Main protection permits administrator bypass during this bootstrap period. No unverified teammate account is granted access.
