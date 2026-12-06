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
                Open a register
              </Link>
              <Link href="#specimen" className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-5">
                See a judgment
              </Link>
            </div>
            <p className="mt-4 max-w-xl text-sm text-ink-soft">
              Confirmation email first, then the library. You can also{" "}
              <Link className="underline" href="/try">
                try the sample without an account
              </Link>
              . That sample is not your register.
            </p>
          </div>
          <article id="specimen" className="rounded-3xl border border-line bg-card p-6">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="brass">Pending</Badge>
              <span className="text-sm text-ink-soft">Skeptic, paragraph p2</span>
            </div>
            <p className="mt-4 font-quote text-2xl leading-snug">
              <mark>The imaginary pilot has not measured time savings.</mark>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Do not treat this as evidence that the workshop saved anyone time. The sentence says the measurement was not done.
            </p>
            <p className="mt-5 text-xs text-ink-soft">A specimen, not your register. Your judgments appear only after you accept them.</p>
          </article>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-16">
          <h2 className="font-serif text-3xl">Why keep judgments, not bookmarks?</h2>
          <ul className="mt-6 max-w-2xl list-disc space-y-3 pl-5 text-ink-soft">
            <li>A bookmark forgets why you saved it.</li>
            <li>A search tool is not a record of what you decided.</li>
            <li>The value shows up later, when you ask a question and the answer comes from judgments you accepted, each with its exact quotation.</li>
          </ul>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-soft">
            Weeks later you ask, “What did I conclude about time savings?” Shannon answers from the judgments you accepted, and it quotes the passages across the articles you saved.
          </p>
        </section>

        <div className="rule" />

        <section className="bg-ink text-paper">
          <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-3xl">The check is not a model.</h2>
              <p className="mt-4 max-w-prose leading-relaxed text-paper">
                Every proposal has to name a paragraph and quote it verbatim. Ordinary server code compares that quotation to the frozen text and drops anything that does not match, before you see it.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-3xl">Only what you accept stays.</h2>
              <p className="mt-4 max-w-prose leading-relaxed text-paper">
                A suggestion is a proposal. You accept it, or you set it aside. What you set aside does not appear with the conclusions you kept.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="font-serif text-3xl">From a page to a kept judgment</h2>
          <ol className="mt-6 max-w-2xl list-decimal space-y-3 pl-5 text-ink-soft">
            <li>Open a register and confirm the email.</li>
            <li>Save a source, or load the Harbor Line notes, and run the panel.</li>
            <li>Accept one judgment. Reject another if you want. The rejection stays in the audit log.</li>
            <li>Sign out, sign back in, and search the register for the quotation.</li>
          </ol>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link className="underline" href="/help">
              Read how a judgment gets kept
            </Link>
            <Link className="underline" href="/ask">
              Ask Shannon what this is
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
