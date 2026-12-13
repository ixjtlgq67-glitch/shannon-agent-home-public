# Session handoffs

## 2026-12-13 — Proposal primary key on a second run
Task: stop `proposals_pkey` when a reader runs Get AI suggestions again and the model repeats `proposal_id`. State: fixed on `cursor/fix-proposal-pkey-8a64`. No migration. No live model call.

Files: `lib/shannon/proposal-ids.ts`, `lib/shannon/pipeline.ts`, `lib/shannon/core.ts`, `lib/shannon/mock-agents.ts`, `lib/store/memory.ts`, `tests/proposal-ids.test.ts`, `tests/validator.test.ts`, `operations/DECISIONS.md`.

Validation: `npm test` 67 passed. `tsc --noEmit` passed. `npm run lint` passed with existing warnings only. `npm run build` passed. `python3 -m shannon_home check` reported 20 agent definitions. `python3 -m shannon_home demo` completed. `python3 -m unittest discover -s tests -v` failed one pre-existing link check because `node_modules` is present (`node_modules/picomatch/README.md`); that check passes in CI, which does not install npm packages. No live model call.

Unresolved: none for this bug. Existing rows are left as stored.

Next owner: Guillermo Ravelo, Signal, for review. Schema owner is not required.

## 2026-12-06 — Confirmation code and matching passwords
Task: password confirmation on sign-up, a 6-digit code beside the existing link, and a sign-up page that names an email which already has an account. State: branch `cursor/p4b-confirm-code-c13f`. No dashboard change was made. No service-role key. No live model call.

Files: `lib/signup-account.ts`, `lib/actions.ts`, `lib/store/memory.ts`, `components/signup-form.tsx`, `components/confirm-code-form.tsx`, `app/signup/page.tsx`, `app/check-email/page.tsx`, `app/forgot-password/page.tsx`, `app/help/page.tsx`, `docs/supabase-email-templates.md`, `tests/p4b.test.ts`.

Validation: `tsc --noEmit` passed. `npm test` 53 passed. ESLint on the touched files reported no warnings. `next build` was not run here because the last attempt on this VM died with SIGBUS.

Next owner: Qi pastes the confirm-signup template. OTP length stays at the Supabase default of 6.

## 2026-12-05 — P4b live-site gaps
Task: make the Next.js app meet the class checklist for sign-up with email confirmation, a visible guide chatbot, help, and feedback. State: implemented on `cursor/p4b-signup-chat-feedback-c13f`. Supabase migration is written and not applied. No live model call was made. No production security test was run.

Files: auth and local store, guide and ask, feedback migration, landing, sign-up, check-email, login, forgot and reset password, help, Ask Shannon, app shell, extension sign-in prompt, `docs/feedback-plan.md`, `docs/shannon-p4a-app.md`.

Validation run here: `npm test` 49 passed. `tsc --noEmit` passed. `python3 -m shannon_home check` reported 20 agent definitions. `python3 -m unittest discover -s tests -v` failed one link check only because `node_modules` is present; the failing path is `node_modules/picomatch/README.md`, and markdown links outside `node_modules` resolve. `next build` and `next dev` hit a SIGBUS in this VM before compilation, so the browser path was not exercised here. No live model call. No production security test.

Unresolved: the owner must turn Confirm email on, set Site URL and redirect URLs, add custom SMTP before outside readers can receive mail, set `SUPABASE_URL` and `SUPABASE_ANON_KEY` on Vercel, and apply `supabase/migrations/20261205190000_feedback.sql`. `OPENAI_API_KEY` stays optional.

Next owner: Guillermo Ravelo for the Supabase and Vercel dashboard steps. Schema change is the feedback table only.

## 2026-10-26 — Public home setup
Task: build the public home from final P3 v4. State: final PDF and its two embedded diagrams preserved; 20 versioned prompts, structured contracts, SDK entry point, offline validation and tests authored. Model calls and a deployed web application are not part of the verification. See README for setup and remaining integration work.

Next owners: Signal integrates auth, storage, budgets and model calls; Surface connects review and first-value UX; Output connects accepted-register retrieval; Ledger adds metered production events. Guillermo accepts the `br-collab` contributor invitation; repository custodian confirms Sneha's and Carlos's usernames later for CODEOWNERS. Last touched areas: `agents/`, `shannon_home/`, `tests/` and `.github/`.

For every future handoff record: date, human owner, task, state, exact last file touched, tests actually run, remaining questions and next step. A token/account handoff is recorded before the next person resumes. Never record credentials or private product data.

Validation: 25 local tests passed; all 20 SDK definitions and all 13 schemas validated; synthetic demo completed without model calls.
