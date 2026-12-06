import { Agent, run, setDefaultOpenAIClient, setTracingDisabled } from "@openai/agents";
import OpenAI from "openai";
import { isLiveModels, modelName } from "@/lib/config";
import { DEMO_MODEL_ID } from "./pricing";

/**
 * Facts the guide may use, written the way a first-time visitor should hear them.
 * The register chatbot still answers only from accepted judgments.
 */
export const SHANNON_GROUNDING = `Shannon is for someone who saves what they read and later cannot remember why it mattered. It is an AI bookmark. It turns a page into a conclusion you can trust, because every suggestion has to quote the source word for word. The site checks that quote. You accept the suggestion or set it aside. Only what you accept is kept, and it is still there after you leave and come back.

Why judgments, not bookmarks: a bookmark forgets why you saved the page. A search tool is not a record of what you decided. The value shows up later. You ask what you concluded, and Shannon answers from the judgments you accepted, each with its exact quotation, even when those quotations come from many saved articles.

How it works:
1. Save a web page, or paste a passage. The Harbor Line notes are a short sample you can load without bringing your own article. Trying that sample without an account does not create an account.
2. You can highlight the paragraphs you want judged. If you highlight some, each role proposes judgments on those paragraphs. If you highlight none, the roles choose. The suggestion must use the page's own words. The site compares the quote to what you saved and hides a suggestion that does not match. If you highlight more paragraphs than the panel can cover, Shannon says which ones it left.
3. You accept it or set it aside. What you accept is yours to search later. What you set aside is not shown with the things you kept.

To start an account, use your name, email, and a password you type twice. Shannon emails a 6-digit code. Type it on the check-your-email page. The link in that message also works, unless something else opens the link first.

To save the page you are already reading, sign in and follow Help for the browser button. It asks for a save token from Settings. Without that token it asks you to sign in.

Privacy: pages you save and conclusions you accept are visible only on your account. Other people using Shannon cannot see them. A feedback note is also only yours to read in the app. The team can review those notes before a class presentation.

If you are signed in and you ask about a conclusion you accepted, Shannon answers from those only. It does not search the open web, and it does not use things you set aside.

If a question is not covered here, say so and point to the Help page.`;

export type GuideResult = {
  answer: string;
  mode: "canned" | "openai";
  degraded: boolean;
  model_id: string;
  input_tokens: number | null;
  output_tokens: number | null;
  latency_ms: number;
};

const ABOUT =
  "I'm Shannon. I help you turn something you read into a conclusion you can trust.\n\n1. Save a page, or paste a passage.\n2. I suggest a judgment that quotes those words exactly. The site checks the quote, and you accept it or set it aside.\n3. Only what you accept is kept.\n\nNext, load the Harbor Line sample, or open an account if you want it under your name.";

const SAVE =
  "1. Sign in.\n2. On Save, paste a page or load the Harbor Line notes, then choose Save and run the panel.\n3. Read the suggestion. Accept it if the quote is really from that page.";

const PRIVACY =
  "Yes. Pages you save, and the suggestions you accept, stay on your account. Other people using Shannon cannot see them.";

const ACCOUNT =
  "Open an account with your name, email, and a password you type twice. Shannon emails a 6-digit code. Type that code on the check-your-email page. The link in the same message works too, unless something else opens it first.";

const HOW =
  "After you save a page, you can highlight the paragraphs that matter. I suggest a short conclusion that quotes those words exactly, and the site checks the quote. If you highlight nothing, I choose the passages. You accept the suggestion or set it aside. Only what you accept is kept.";

const WHY =
  "A bookmark forgets why you saved the page. A search tool is not a record of what you decided. Weeks later you can ask what you concluded, and I answer from the judgments you accepted, with the exact quotation from each article.";

const HIGHLIGHT =
  "1. Paste a passage, or load the Harbor Line notes.\n2. Click the paragraphs you want judged. Leave them plain if you want the roles to choose.\n3. Run the panel. Each suggestion quotes a paragraph you highlighted. If there are more highlights than the panel can cover, the review screen says which ones were left.";

const EXTENSION =
  "1. Sign in.\n2. Open Get the save button and copy the save token from Settings into the browser button.\n3. On the page you are reading, choose Save to Shannon.";

const FEEDBACK =
  "After you sign in, Feedback in the library takes a short note about what to change. Only you can read that note in the app.";

const MINE =
  "I can answer from conclusions you have accepted, once you have accepted one. Save a page, accept a suggestion, and ask again.";

const FALLBACK = "I can tell you what Shannon is for, how to save a page, and how a suggestion gets kept. The Help page has the longer walk-through.";

export function cannedGuide(question: string): string {
  const q = question.toLowerCase();
  if (/tell me about yourself|who are you|what are you|what is this|what's this|what(?:'s| is) shannon|who is shannon|what does shannon/.test(q) || q.trim() === "shannon") {
    return ABOUT;
  }
  if (/highlight/.test(q)) return HIGHLIGHT;
  if (/private|privacy|my data|who can see/.test(q)) return PRIVACY;
  if (/how do i save|save a page|save the page|extension|bookmark|save token|save button/.test(q)) {
    return /extension|bookmark|save token|save button/.test(q) ? EXTENSION : SAVE;
  }
  if (/sign ?out|log ?out/.test(q)) {
    return "Sign out is in the header, next to your name. Come back later with the same email. What you accepted is still there.";
  }
  if (/sign ?up|sign ?in|password|confirm|verification|inbox|email/.test(q)) return ACCOUNT;
  if (/\bwhy\b/.test(q)) return WHY;
  if (/how does (it|this|shannon) work|suggestion|judgment|quot/.test(q)) return HOW;
  if (/feedback|survey/.test(q)) return FEEDBACK;
  if (/\b(i|my|me)\b/.test(q) && /\b(accept|kept|saved)\b/.test(q)) return MINE;
  if (/^help\b|how do i|how does/.test(q)) return FALLBACK;
  return FALLBACK;
}

/** Platform questions stay on the guide. Questions about the reader's own accepted judgments use the register. */
export function prefersGuide(question: string, registerCount: number): boolean {
  const q = question.toLowerCase();
  const aboutMine = /\b(i|my|me)\b/.test(q) && /\b(accept|register|judgment|quote|saved|kept)\b/.test(q);
  if (aboutMine && registerCount > 0) return false;
  if (registerCount === 0) return true;
  return /shannon|who are you|what are you|about yourself|what is this|what's this|sign ?up|sign ?in|sign ?out|log ?out|password|confirm|email|help|extension|bookmark|feedback|private|privacy|how do|how does|suggestion|quotation|quote|cost|harbor|highlight|\bwhy\b/.test(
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
      instructions: `You are Shannon, talking with someone who just arrived. Sound like a friendly product guide, not a manual.

Answer only the question they asked. Two to four short sentences by default. Warm and plain. Do not list features they did not ask about.
Do not say register, frozen, locator, panel, Skeptic, audit log, or prompt. Say account, saved page, quote, suggestion, and kept.
Do not invent behavior. Use only the facts below. If the facts do not cover it, say so and point them to Help.
Do not say a model verified a quote. The site checks the quote. English only.

When they ask who you are or what this is: one sentence on the purpose, then how it works in three short steps, then one next step (the Harbor Line sample, or opening an account).
When they ask how to do something: short numbered steps, then stop.

Examples:
Q: Tell me about yourself.
A: I'm Shannon. I help you turn something you read into a conclusion you can trust. You save a page, I suggest a judgment that quotes it word for word, and you decide whether to keep it. Only what you accept stays. If you want to see it, load the Harbor Line sample, or open an account.
Q: How do I save a page?
A: 1. Sign in. 2. On Save, paste the page or load the Harbor Line notes, then choose Save and run the panel. 3. Read the suggestion and accept it if the quote is really from that page.
Q: Is my data private?
A: Yes. Pages you save and suggestions you accept stay on your account. Other people using Shannon cannot see them.

Facts:
${SHANNON_GROUNDING}`,
      model: modelName(),
      tools: [],
      modelSettings: { maxTokens: 220, store: false },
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
