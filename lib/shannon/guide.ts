import { Agent, run, setDefaultOpenAIClient, setTracingDisabled } from "@openai/agents";
import OpenAI from "openai";
import { isLiveModels, modelName } from "@/lib/config";
import { DEMO_MODEL_ID } from "./pricing";

/**
 * Product facts the guide may use. This is not the register chatbot.
 * The register chatbot still answers only from accepted judgments.
 */
export const SHANNON_GROUNDING = `Shannon is a register of judgments a person has accepted. Each judgment is tied to an exact quotation from a source that person saved.

You save a page or paste a passage. Shannon freezes the text into paragraphs with stable locators. A small panel of role agents proposes judgments. Each proposal has to quote the frozen source exactly. Server code, not a model, checks that quotation. A mismatch is dropped and written to the audit log. You do not see it as a pending judgment.

You accept or reject each pending judgment. Only an acceptance enters the register. A rejection stays in the audit log and does not enter the register. The register is still there after you sign out and sign back in.

To start, open a register with your name, email, and a password of at least 8 characters. Shannon sends a confirmation email. Open the link, which returns you to this site, and you are signed in. You can sign out from the header and sign back in. A forgotten password can be reset from the sign-in page.

The panel is the part that needs a model. A standing Skeptic always sits. Other roles follow uses you declare. Each role returns at most two proposals, and the panel seats at most four roles. With OPENAI_API_KEY set on the server, the panel uses live models. With no key, the panel uses canned proposals that still have to pass the same quotation check.

Ask Shannon answers questions about the product from this guide. If you are signed in and you ask about judgments you accepted, the answer comes only from your register. It does not search the open web, and it does not see rejections or other people.

Help is a page linked from the header. It walks through sign-up, saving a page, accepting a judgment, the save button, and coming back later. Feedback is a short note you can send from inside the library after you sign in. You can read your own notes. Other readers cannot.

The Chrome or Edge extension saves the page you are reading. Sign in, copy the save token from Settings, and paste it into the extension. If the extension has no token and no signed-in session, it asks you to sign in. A bookmarklet on the same page does the same job.

A sample called the Harbor Line notes is synthetic. You can load it to see a pending panel without bringing your own article. Trying that sample without an account does not create your register.`;

export type GuideResult = {
  answer: string;
  mode: "canned" | "openai";
  degraded: boolean;
  model_id: string;
  input_tokens: number | null;
  output_tokens: number | null;
  latency_ms: number;
};

const WHAT_IS =
  "Shannon is a register of judgments you have accepted. You save a page or paste a passage. Role agents propose judgments that quote that source exactly. Server code checks each quotation against the frozen paragraph. Only an acceptance enters the register, and it is still there after you sign out.";

const ACCOUNT =
  "Open a register with your name, email, and a password. Shannon sends a confirmation email. Open the link to enter the library, then sign out and sign back in whenever you need the judgments you accepted. If you forget the password, use the reset link on the sign-in page. In demo mode, with no Supabase project, the confirmation note is in the local inbox instead of a real mailbox.";

const PANEL =
  "The panel proposes judgments after you save a source. A Skeptic always sits, and your declared uses fill the other seats, at most four roles and two proposals each. Every quotation has to match the frozen paragraph exactly. The server drops a mismatch before you see it. Live models run when OPENAI_API_KEY is set. With no key, canned proposals still go through that same check.";

const ASK =
  "Ask Shannon can answer what this product does, using a short guide. When you are signed in and you ask about a judgment you accepted, the answer cites that register entry and does not look at the open web. If the model is unavailable, you still get the guide answer.";

const EXTENSION =
  "To save the page you are on, sign in and open Get the save button or Settings. Copy the save token into the Chrome or Edge extension. The extension asks you to sign in when it has no token. You can also drag the bookmarklet onto the bookmarks bar.";

const FEEDBACK =
  "After you sign in, Feedback in the library takes a short note about what to change. The note is stored for your account only. The team reads those notes, plus accept and reject counts, before the final presentation. The Help page describes who will be asked and what the team hopes to learn.";

const MINE =
  "Questions about judgments you accepted are answered from your register, and only after you have accepted one. Save a source, accept a proposal, and ask again. Until then, Shannon can still explain the product from the guide.";

export function cannedGuide(question: string): string {
  const q = question.toLowerCase();
  if (/what(?:'s| is) shannon|who is shannon|what does shannon/.test(q) || q.trim() === "shannon") return WHAT_IS;
  if (/sign ?up|sign ?in|sign ?out|log ?in|log ?out|password|confirm|verification|inbox|email/.test(q)) return ACCOUNT;
  if (/panel|skeptic|role|quot|openai|canned|model|judgment/.test(q)) return PANEL;
  if (/extension|bookmark|save token|save button/.test(q)) return EXTENSION;
  if (/feedback|survey|presentation/.test(q)) return FEEDBACK;
  if (/\b(i|my|me)\b/.test(q) && /\b(accept|register|kept|saved)\b/.test(q)) return MINE;
  if (/help|how do i|how does|ask shannon|chat/.test(q)) return ASK;
  return `${WHAT_IS} The Help page walks through sign-up, the panel, and how to find a judgment you kept.`;
}

/** Platform questions stay on the guide. Questions about the reader's own accepted judgments use the register. */
export function prefersGuide(question: string, registerCount: number): boolean {
  const q = question.toLowerCase();
  const aboutMine = /\b(i|my|me)\b/.test(q) && /\b(accept|register|judgment|quote|saved|kept)\b/.test(q);
  if (aboutMine && registerCount > 0) return false;
  if (registerCount === 0) return true;
  return /shannon|sign ?up|sign ?in|sign ?out|log ?in|password|confirm|email|help|extension|bookmark|feedback|how do|how does|panel|skeptic|quotation|quote|canned|openai|cost/.test(
    q,
  );
}

export async function answerGuide(question: string): Promise<GuideResult> {
  const canned: GuideResult = {
    answer: cannedGuide(question),
    mode: "canned",
    degraded: false,
    model_id: DEMO_MODEL_ID,
    input_tokens: 420,
    output_tokens: 160,
    latency_ms: 12,
  };
  if (!isLiveModels()) return canned;
  const started = Date.now();
  try {
    setTracingDisabled(true);
    setDefaultOpenAIClient(new OpenAI({ apiKey: process.env.OPENAI_API_KEY, maxRetries: 0 }));
    const agent = new Agent({
      name: "Shannon guide",
      instructions: `Answer the reader's question using only the grounding text. If the grounding does not contain the answer, say so and point them to the Help page. Do not invent product behavior. Do not say a model verified a quotation. English only. Plain sentences.\n\nGrounding:\n${SHANNON_GROUNDING}`,
      model: modelName(),
      tools: [],
      modelSettings: { maxTokens: 400, store: false },
    });
    const result = await run(agent, question.slice(0, 1000), { maxTurns: 1 });
    const text = typeof result.finalOutput === "string" ? result.finalOutput.trim() : "";
    if (!text) return { ...canned, degraded: true };
    const usage = result.runContext?.usage;
    return {
      answer: text,
      mode: "openai",
      degraded: false,
      model_id: modelName(),
      input_tokens: usage && Number.isFinite(usage.inputTokens) ? usage.inputTokens : null,
      output_tokens: usage && Number.isFinite(usage.outputTokens) ? usage.outputTokens : null,
      latency_ms: Date.now() - started,
    };
  } catch {
    return { ...canned, degraded: true };
  }
}
