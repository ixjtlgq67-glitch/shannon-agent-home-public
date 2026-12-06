import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export default function HelpPage() {
  return (
    <div>
      <PublicHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-4xl">How a judgment gets kept</h1>
        <div className="mt-8 grid max-w-prose gap-8 text-base leading-relaxed text-ink-soft">
          <section>
            <h2 className="font-serif text-2xl text-ink">What Shannon is</h2>
            <p className="mt-2">
              Shannon is a register of judgments you accept. You save a page or paste a passage. Role agents propose judgments that quote that source exactly. Server code checks each quotation. Only an acceptance enters the register, and it is still there after you sign out.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Open a register</h2>
            <ol className="mt-2 list-decimal space-y-2 pl-5">
              <li>
                From the landing page, choose <Link className="underline" href="/signup">Open a register</Link>. Add the name that will sign your decisions, an email, and a password of at least 8 characters. Type the password again. The two fields have to match.
              </li>
              <li>
                Check that inbox. On the check-your-email page, type the 6-digit confirmation code. The link in the same message still signs you in, unless a mail scanner opened it first. The code cannot be used up that way.
              </li>
              <li>
                If you do not see the message, use Resend code. In demo mode, with no Supabase project, open the <Link className="underline" href="/inbox">local inbox</Link> and read the code there.
              </li>
              <li>
                If the email already has an account, the sign-up page says so and stays there. Sign in, or reset the password. If that account is still waiting on a code, use Resend code.
              </li>
              <li>
                Sign out from the header when you are done. <Link className="underline" href="/login">Sign in</Link> later with the same email and password. The register is unchanged.
              </li>
              <li>
                If you forget the password, use <Link className="underline" href="/forgot">Forgot the password</Link> on the sign-in page.
              </li>
            </ol>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Highlight what matters</h2>
            <p className="mt-2">
              After you paste a passage, or load the Harbor Line notes, each paragraph is listed. Click one or more. Enter or Space works too. Shannon then asks each role to judge those paragraphs, and the quote has to come from the paragraph you highlighted. Leave them all plain and the roles choose. If you highlight more than the panel can cover, the review screen says which paragraphs it had to leave.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Save a page and run the panel</h2>
            <p className="mt-2">
              On Save, load the Harbor Line notes if you want a fictional example, or paste a passage of your own. Save and run the panel. You should see pending judgments, each glued to a quotation. One fabricated quotation is dropped and recorded in the audit log. It is not shown as pending.
            </p>
            <p className="mt-2">
              The panel is the part that needs a model. A Skeptic always sits. Other roles follow the uses you declared. Each role returns at most two proposals. With an OpenAI key on the server, the panel uses live models. With no key, the proposals are canned, and they still have to pass the same quotation check.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Accept and reject</h2>
            <p className="mt-2">
              Accept writes the judgment, the quotation, and your name into the register. Reject, with an optional one-line reason on the card, stays in the audit log and does not enter the register. Leaving a card alone leaves it pending. A decision cannot be rewritten.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Ask Shannon</h2>
            <p className="mt-2">
              The Ask Shannon button is on every page, and the same conversation is at <Link className="underline" href="/ask">Ask Shannon</Link>. It answers plain questions about this site, including “What is Shannon?”. If you are signed in and you ask about a suggestion you accepted, the answer uses that suggestion and does not search the open web.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Save from the page you are on</h2>
            <p className="mt-2">
              Sign in first. Then install Save to Shannon, or drag the bookmarklet on the{" "}
              <Link className="underline" href="/get-the-button">
                save button page
              </Link>
              . Copy the save token from Settings into the extension. Without a token, and without a signed-in session, the extension asks you to sign in.
            </p>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              <li>On the save button page, download the Chrome extension and unzip it. That copy already has this site’s address.</li>
              <li>Open chrome://extensions or edge://extensions, turn on Developer mode, and choose Load unpacked.</li>
              <li>Paste the save token from Settings. You do not type the address.</li>
              <li>Click the toolbar button, press Ctrl+Shift+S, or right-click the page and choose Save to Shannon.</li>
            </ol>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">The quotation check</h2>
            <p className="mt-2">
              Server code, not a model, checks that the quotation is an exact substring of the frozen paragraph named by the locator. A run is complete when every seated role answered, and incomplete when one timed out or failed. Successful proposals are kept either way. The screen names the role that failed.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Feedback before the presentation</h2>
            <p className="mt-2">
              Before the final presentation the team will ask a few people to use the live site and say what broke. The in-app Feedback button, after you sign in, stores a short note on your account. You can read your own notes. Other readers cannot. The team reads the table from the project database, along with how often proposals are accepted or rejected.
            </p>
            <p className="mt-2">
              Who we will ask: the instructor, classmates who were not on the build, and two or three people outside the course who already save articles for later. We will not buy a panel or add another service.
            </p>
            <p className="mt-2">
              What we will ask: could you open a register and confirm the email without help? After the Harbor Line notes, was there a judgment you would accept? Did the quotation match the source? Could you find Ask Shannon and get an answer to “What is Shannon?”? What was confusing?
            </p>
            <p className="mt-2">
              What we will count: proposals accepted, proposals rejected, proposals left pending, quotations the server dropped, and runs marked incomplete. We will also read whether anyone came back after signing out. We hope to learn whether the quotation check is trusted, whether the confirmation email blocks people, and whether the panel is worth accepting. The written plan is in the repository at docs/feedback-plan.md.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">What is not here yet</h2>
            <p className="mt-2">
              Visual relationship maps, sharing a register, billing, and automatic publishing are deferred. Taste is readable and editable. It is not a learned model.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
