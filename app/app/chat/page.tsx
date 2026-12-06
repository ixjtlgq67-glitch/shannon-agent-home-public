import { AskShannon } from "@/components/ask-shannon";
import { getCurrentUser } from "@/lib/auth";
import { getStore } from "@/lib/store";

export default async function ChatPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const store = await getStore();
  const turns = await store.listChat(user.id);

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-serif text-4xl">Ask a question</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Ask what Shannon does, or ask about a conclusion you accepted. Answers about your pages quote what you kept.
        </p>
      </div>
      <AskShannon variant="page" initialTurns={turns} />
    </div>
  );
}
