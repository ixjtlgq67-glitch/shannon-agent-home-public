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
        <h1 className="font-serif text-4xl">Ask Shannon</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Ask what Shannon is, or ask about a judgment you accepted. Product answers come from the guide. Register answers cite only what you kept, with the quotation attached. With no model key, the guide still answers.
        </p>
      </div>
      <AskShannon variant="page" initialTurns={turns} />
    </div>
  );
}
