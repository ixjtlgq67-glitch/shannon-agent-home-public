import { AskShannon } from "@/components/ask-shannon";
import { PublicHeader } from "@/components/public-header";

export default function AskPage() {
  return (
    <div>
      <PublicHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-4xl">Ask Shannon</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          New here? Ask what Shannon is for, or how to save a page. If you have already kept a suggestion, you can ask about that too.
        </p>
        <div className="mt-8">
          <AskShannon
            variant="page"
            suggestions={["What is Shannon?", "How do I save a page?", "Is my data private?", "How do I sign up?"]}
          />
        </div>
      </main>
    </div>
  );
}
