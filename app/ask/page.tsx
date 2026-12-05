import { AskShannon } from "@/components/ask-shannon";
import { PublicHeader } from "@/components/public-header";

export default function AskPage() {
  return (
    <div>
      <PublicHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-4xl">Ask Shannon</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Ask what Shannon is, how a register works, or how to save a page. Answers come from a short guide about this site. Signed-in questions about judgments you accepted use your register instead, and those turns are kept.
        </p>
        <div className="mt-8">
          <AskShannon variant="page" />
        </div>
      </main>
    </div>
  );
}
