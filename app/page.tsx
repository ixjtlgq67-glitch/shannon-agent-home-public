import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <div>
      <PublicHeader />
      <main id="main">
        <section className="mx-auto grid max-w-5xl items-end gap-10 px-4 pb-16 pt-6 md:grid-cols-[1.15fr_0.85fr] md:pt-12">
          <div>
            <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">The problem was never saving the link.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              You get a conclusion you chose, tied to the exact words on the page. Only what you accept is kept, and you can ask for it back later.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="inline-flex min-h-11 items-center rounded-full bg-seal px-5 text-seal-ink">
                Create account
              </Link>
              <Link href="#specimen" className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-5">
                See an example
              </Link>
            </div>
            <p className="mt-4 max-w-xl text-sm text-ink-soft">
              Confirm the email first, then save a page. You can also{" "}
              <Link className="underline" href="/try" prefetch={false}>
                try the sample without an account
              </Link>
              . That sample is not saved to your account.
            </p>
          </div>
          <article id="specimen" className="rounded-3xl border border-line bg-card p-6">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="brass">Pending</Badge>
              <span className="text-sm text-ink-soft">Skeptic, paragraph 3</span>
            </div>
            <p className="mt-4 font-quote text-2xl leading-snug">
              <mark>The study did not check whether those extra hours made anyone better at work.</mark>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Do not treat this as proof that more sleep makes people better at their jobs. The sentence only says the study did not check that.
            </p>
            <p className="mt-5 text-xs text-ink-soft">An example, not one of your saved conclusions. A conclusion appears in My saved conclusions only after you accept it.</p>
          </article>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-16">
          <h2 className="font-serif text-3xl">Why save conclusions, not bookmarks?</h2>
          <p className="mt-3 max-w-2xl text-ink-soft">A conclusion is a short takeaway you choose to keep, next to the exact words it came from.</p>
          <ul className="mt-6 max-w-2xl list-disc space-y-3 pl-5 text-ink-soft">
            <li>A bookmark forgets why you saved it.</li>
            <li>A search tool is not a record of what you decided.</li>
            <li>The value shows up later, when you ask a question and the answer comes from conclusions you accepted, each with its exact quotation.</li>
          </ul>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-soft">
            Weeks later you ask, “What did I conclude about sleep and memory?” Shannon answers from the conclusions you accepted, and it quotes the passages across the articles you saved.
          </p>
        </section>

        <div className="rule" />

        <section className="bg-ink text-paper">
          <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-3xl">The quote has to match the page.</h2>
              <p className="mt-4 max-w-prose leading-relaxed text-paper">
                Every suggestion has to quote the saved page word for word. The site checks that quote and hides anything that does not match, before you see it.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-3xl">Only what you accept stays.</h2>
              <p className="mt-4 max-w-prose leading-relaxed text-paper">
                You accept a suggestion, or you reject it. A rejection does not appear with the conclusions you kept.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="font-serif text-3xl">What to do</h2>
          <ol className="mt-6 max-w-2xl list-decimal space-y-3 pl-5 text-ink-soft">
            <li>Create an account and confirm the email.</li>
            <li>Save a page, or try a sample, highlight passages if you want, then get AI suggestions.</li>
            <li>Accept one conclusion. Reject another if you want. A rejection is not kept.</li>
            <li>Sign out, sign in, and search My saved conclusions for the quotation.</li>
          </ol>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link className="underline" href="/help">
              Help
            </Link>
            <Link className="underline" href="/ask">
              Ask a question
            </Link>
          </p>
        </section>
      </main>

      <footer className="border-t border-line px-4 py-8 text-sm text-ink-soft">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-3">
          <p>Team Shannon · Carlos del Rosario, Qi Liu, Guillermo Ravelo, Sneha Sudharsan, Tianyao Zhu</p>
          <p>
            <Link className="underline" href="/help">
              Help
            </Link>
            {" · "}
            Contracts from the{" "}
            <a className="underline" href="https://github.com/ixjtlgq67-glitch/shannon-agent-home-public">
              public agent home
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}
