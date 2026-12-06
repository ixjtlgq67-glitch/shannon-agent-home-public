const TAGS: Record<string, string> = {
  counterjudgment: "Counterpoint",
  counterjudgement: "Counterpoint",
  counter: "Counterpoint",
  counterpoint: "Counterpoint",
  challenge: "Counterpoint",
  objection: "Counterpoint",
  dissent: "Counterpoint",
  support: "In support",
  supporting: "In support",
};

const KIND = /^(counterjudgment|counterjudgement|counter-judgment|counterpoint|counter|challenge|objection|dissent|support|supporting)\b\s*[:\-–—]?\s*(.*)$/i;

function words(value: string): string[] {
  return value.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
}

function tagFor(label: string): string {
  const key = label.toLowerCase().replace(/[^a-z]/g, "");
  return TAGS[key] ?? "Counterpoint";
}

function usableSentence(value: string): string | null {
  const text = value.replace(/\s+/g, " ").trim();
  if (words(text).length >= 4) return text;
  return null;
}

/** Turn a model label such as "counterjudgment" into a tag plus a sentence. */
export function conclusionPresentation(judgment: string, reasoning: string): { title: string; tag: string | null } {
  const trimmed = judgment.replace(/\s+/g, " ").trim();
  const match = trimmed.match(KIND);
  if (!match) return { title: trimmed, tag: null };
  const rest = (match[2] ?? "").trim();
  const tag = tagFor(match[1]);
  if (words(rest).length >= 4) return { title: rest, tag };
  if (!rest) {
    return {
      title: usableSentence(reasoning) ?? "This passage does not support a broader claim than its own words.",
      tag,
    };
  }
  return { title: usableSentence(reasoning) ?? rest, tag };
}

export function passageNumber(paragraphId: string): string {
  return paragraphId.replace(/^p/, "");
}

export function highlightMissSummary(paragraphId: string): string {
  return `No suggestion passed the quote check for Passage ${passageNumber(paragraphId)}. Try again.`;
}
