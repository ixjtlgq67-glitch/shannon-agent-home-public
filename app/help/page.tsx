import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export default function HelpPage() {
  return (
    <div>
      <PublicHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-4xl">Help</h1>
        <p className="mt-3 text-ink-soft">
          A conclusion is a short takeaway you choose to keep, next to the exact words it came from. My saved conclusions is the list of those takeaways.
        </p>
        <div className="mt-8 grid max-w-prose gap-8 text-base leading-relaxed text-ink-soft">
          <section>
            <h2 className="font-serif text-2xl text-ink">Create account</h2>
            <ol className="mt-2 list-decimal space-y-2 pl-5">
              <li>
                Choose <Link className="underline" href="/signup">Create account</Link>. Add your name, email, and a password of at least 8 characters. Type the password again. The two fields have to match.
              </li>
              <li>
                Check your email. Type the 6-digit confirmation code on the next page. The link in the same message also signs you in, unless a mail scanner opened it first. The code cannot be used up that way.
              </li>
              <li>
                If you do not see the message, check your spam or junk folder. School email like Columbia often filters it there. Then choose Resend code. In demo mode, with no email service, open the <Link className="underline" href="/inbox">local inbox</Link> and read the code there.
              </li>
              <li>If the email already has an account, the sign-up page says so. Sign in, or reset the password. If the account is still waiting on a code, use Resend code.</li>
              <li>
                Choose Sign out in the header when you are done. <Link className="underline" href="/login">Sign in</Link> later with the same email and password. My saved conclusions is unchanged.
              </li>
              <li>
                If you forget the password, use <Link className="underline" href="/forgot">Reset password</Link> on the sign-in page.
              </li>
            </ol>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Highlight passages</h2>
            <p className="mt-2">
              After you paste text, or choose Try a sample, each passage is listed. Click one or more. Enter or Space works too. Get AI suggestions then asks the reviewers to use those passages, and the quote has to come from a passage you highlighted. Leave them all plain and the reviewers choose. If you highlight more than they can cover, the next screen says which passages were left out.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Save a page</h2>
            <p className="mt-2">
              On Save a page, choose Try a sample, or paste your own text. Then choose Get AI suggestions. You should see suggestions, each glued to a quotation. A quotation that does not match the page is dropped and is not shown.
            </p>
            <p className="mt-2">
              The suggestions come from AI reviewers. The Skeptic pushes back on a sentence. The others follow what you asked them to look for. Each reviewer returns at most two suggestions.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Accept and Reject</h2>
            <p className="mt-2">
              Accept saves the conclusion, the quotation, and your name in My saved conclusions. Reject, with an optional one-line reason on the card, stays private and is not listed there. Leaving a card alone leaves it waiting. A decision cannot be rewritten.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Ask a question</h2>
            <p className="mt-2">
              The Ask a question button is on every page, and the same page is at <Link className="underline" href="/ask">Ask a question</Link>. It answers plain questions about this site, including “What is Shannon?”. If you are signed in and you ask about a conclusion you accepted, the answer uses that conclusion and does not search the open web.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Chrome extension: save from any page</h2>
            <p className="mt-2">
              Sign in first. Then install the extension, or drag the bookmark on the{" "}
              <Link className="underline" href="/get-the-button">
                extension page
              </Link>
              . Copy the extension token into the extension. Without a token, and without a signed-in session, the extension asks you to sign in.
            </p>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              <li>On the extension page, download the Chrome extension and unzip it. That copy already has this site’s address.</li>
              <li>Open chrome://extensions or edge://extensions, turn on Developer mode, and choose Load unpacked.</li>
              <li>Paste the extension token. You do not type the address.</li>
              <li>Click the toolbar button, press Ctrl+Shift+S, or right-click the page and choose Save to Shannon.</li>
            </ol>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">The quote check</h2>
            <p className="mt-2">
              The site, not the AI, checks that the quotation is copied exactly from the saved passage. If every reviewer answered, the screen says so. If one did not finish, the screen names that reviewer and keeps the suggestions that did arrive.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-ink">Send feedback</h2>
            <p className="mt-2">
              Before the final presentation the team will ask a few people to use the live site and say what was confusing. After you sign in, Send feedback stores a short note on your account. You can read your own notes. Other readers cannot. The team reads the notes, along with how often suggestions are accepted or rejected.
            </p>
            <p className="mt-2">
              Who we will ask: the instructor, classmates who did not build the app, and two or three people outside the course who already save articles for later.
            </p>
            <p className="mt-2">
              What we will ask: could you create an account and confirm the email without help? After the sample article, was there a conclusion you would accept? Did the quotation match the page? Could you find Ask a question and get an answer to “What is Shannon?”? What was confusing?
            </p>
            <p className="mt-2">
              What we will count: suggestions accepted, suggestions rejected, suggestions left waiting, quotations the site dropped, and runs where a reviewer did not finish. We will also see whether anyone came back after signing out. The written plan is in the repository at docs/feedback-plan.md.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
