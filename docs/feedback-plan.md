# Feedback plan before the final presentation

Shannon is live at https://shannon-agent-home-public.vercel.app. This note is the plan for learning from real use before the class presentation. The same account is summarized on the public Help page so a visitor can read it without opening the repository.

## Who we will ask

A small group, recruited by the team, not a paid panel.

- The instructor.
- Classmates who did not build the app.
- Two or three people outside the course who already save articles to come back to later. The reader we have in mind is someone drafting from sources they trust, short on time.

We will send the public address, ask them to use their own email, and stay nearby for the first session in case confirmation mail fails. Supabase’s default mailer only delivers to organization members, so outside readers need the custom SMTP the owner sets up. If that is not ready, we will sit with them and use addresses the project can actually mail.

## What we will ask them to do

1. Open a register from the landing page and confirm the email.
2. Load the Harbor Line notes, or paste a short passage they are willing to share, and run the panel.
3. Accept one judgment and reject one, with a line about why.
4. Sign out, sign back in, and find the accepted judgment.
5. Ask Shannon “What is Shannon?” and one question about the judgment they accepted.
6. Send one note from Feedback about what was confusing.

We will ask, in their words: could you confirm the email without help? Was there a judgment you would actually accept? Did the quotation match the source? Could you find the chatbot? What should change before the presentation?

## What we will count

No new analytics service. The figures are already in the product database, scoped to each reader by row-level security. The team reads them from the Supabase SQL editor, which can see every row. The app itself only lets a reader insert and select their own feedback.

- Proposals accepted, rejected, and left pending.
- Quotations the server dropped, from the audit log.
- Runs marked incomplete, and which role failed.
- Whether a reader has an accepted judgment after they have signed out and back in.
- The feedback notes, grouped by theme (confirmation, the panel, the quotation, the chatbot, the save button).

Accept rate is accepted proposals divided by accepted plus rejected. Pending cards are not a rejection. A dropped quotation is not an acceptance. If nobody has accepted anything, cost per accepted judgment stays unavailable. It is not zero.

## What we hope to learn

Whether a new reader can finish sign-up, confirmation, one acceptance, and a return visit without a teammate driving. Whether they trust the quotation because it is the source’s words. Whether the confirmation email blocks people who would otherwise accept a judgment. Whether Ask Shannon is findable and answers a basic question about the product when the register is still empty. Whether the notes point to one change worth making before the presentation, or to something that should stay deferred.

## What we will not do

We will not fine-tune a model on these notes. We will not publish the notes, the quotations, or the email addresses. Feedback rows stay in private Postgres. The migration is `supabase/migrations/20261205190000_feedback.sql`. The owner applies it. The app does not use a service-role key.
