import type { Paragraph } from "./types";

const ENTITY: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (whole, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = Number.parseInt(body.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    if (body.startsWith("#")) {
      const code = Number.parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return ENTITY[body] ?? whole;
  });
}

export function collapseSpace(value: string): string {
  return decodeEntities(value)
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function chunkPlain(plain: string): string[] {
  if (plain.length < 40) return plain ? [plain] : [];
  const sentences = plain.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length > 700 && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.slice(0, 40).map((part) => part.slice(0, 4000));
}

export function splitPasted(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  const parts = normalized
    .split(/\n\s*\n/)
    .map((part) => collapseSpace(part))
    .filter((part) => part.length > 0);
  if (parts.length > 1) return parts.slice(0, 40).map((part) => part.slice(0, 4000));
  return chunkPlain(collapseSpace(normalized));
}

export function freezeParagraphs(chunks: string[]): Paragraph[] {
  return chunks
    .map((text) => collapseSpace(text))
    .filter((text) => text.length > 0)
    .slice(0, 40)
    .map((text, index) => ({ id: `p${index + 1}`, text: text.slice(0, 4000) }));
}

export function previewParagraphs(text: string): Paragraph[] {
  return freezeParagraphs(splitPasted(text));
}
