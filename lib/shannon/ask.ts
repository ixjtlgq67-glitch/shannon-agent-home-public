import { randomBytes } from "crypto";
import { getCurrentUser } from "@/lib/auth";
import { modelName } from "@/lib/config";
import { getStore } from "@/lib/store";
import { answerFromRegister } from "./chat";
import { answerGuide, prefersGuide } from "./guide";
import { estimateCostUsd, priceVersionFor } from "./pricing";

export type AskReply = {
  answer: string;
  citations: Array<{ id: string; quote: string; judgment: string }>;
  gaps: string[];
  mode: "canned" | "openai";
};

/** Answer a platform question from the guide, or a register question from accepted judgments. */
export async function buildAnswer(question: string): Promise<AskReply> {
  const cleaned = question.trim().slice(0, 1000);
  const user = await getCurrentUser();
  const store = user ? await getStore() : null;
  const entries = user && store ? await store.listRegister(user.id) : [];
  const useGuide = !user || prefersGuide(cleaned, entries.length);

  if (useGuide) {
    const guide = await answerGuide(cleaned);
    const gaps = guide.degraded ? ["The model was unavailable. This answer is from the Shannon guide."] : [];
    if (user && store) {
      const now = new Date().toISOString();
      await store.addChat({
        id: `chat_${randomBytes(6).toString("hex")}`,
        user_id: user.id,
        role: "user",
        text: cleaned,
        citations: [],
        gaps: [],
        created_at: now,
      });
      await store.addChat({
        id: `chat_${randomBytes(6).toString("hex")}`,
        user_id: user.id,
        role: "shannon",
        text: guide.answer,
        citations: [],
        gaps,
        created_at: new Date().toISOString(),
      });
      await store.insertCosts([
        {
          id: `cost_${randomBytes(6).toString("hex")}`,
          user_id: user.id,
          run_id: null,
          agent_id: "guide",
          model_id: guide.model_id,
          prompt_version: "guide-1",
          status: "ok",
          input_tokens: guide.input_tokens,
          output_tokens: guide.output_tokens,
          estimated_cost_usd: estimateCostUsd(guide.model_id, guide.input_tokens, guide.output_tokens),
          price_version: priceVersionFor(guide.model_id),
          latency_ms: guide.latency_ms,
          retry_of: null,
          created_at: new Date().toISOString(),
        },
      ]);
    }
    return { answer: guide.answer, citations: [], gaps, mode: guide.mode };
  }

  const answer = await answerFromRegister({
    userId: user!.id,
    question: cleaned,
    entries: entries.map((entry) => ({ ...entry, status: "accepted" as const })),
  });
  const text = [answer.title, ...answer.statements.map((statement) => statement.text)].filter(Boolean).join("\n\n");
  if (user && store) {
    const now = new Date().toISOString();
    await store.addChat({
      id: `chat_${randomBytes(6).toString("hex")}`,
      user_id: user.id,
      role: "user",
      text: cleaned,
      citations: [],
      gaps: [],
      created_at: now,
    });
    await store.addChat({
      id: `chat_${randomBytes(6).toString("hex")}`,
      user_id: user.id,
      role: "shannon",
      text,
      citations: answer.citations,
      gaps: answer.gaps,
      created_at: new Date().toISOString(),
    });
    await store.insertCosts([
      {
        id: `cost_${randomBytes(6).toString("hex")}`,
        user_id: user.id,
        run_id: null,
        agent_id: "chatbot",
        model_id: answer.model_id,
        prompt_version: answer.prompt_version,
        status: answer.input_tokens === null && answer.model_id === "unavailable" ? "error" : "ok",
        input_tokens: answer.input_tokens,
        output_tokens: answer.output_tokens,
        estimated_cost_usd: answer.estimated_cost_usd,
        price_version: answer.price_version,
        latency_ms: answer.latency_ms,
        retry_of: null,
        created_at: new Date().toISOString(),
      },
    ]);
  }
  return {
    answer: text || "The register does not have an answer for that.",
    citations: answer.citations,
    gaps: answer.gaps,
    mode: answer.model_id === modelName() ? "openai" : "canned",
  };
}
