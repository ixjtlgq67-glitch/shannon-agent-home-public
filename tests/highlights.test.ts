import { mkdtempSync } from "fs";
import path from "path";
import { tmpdir } from "os";
import { afterEach, describe, expect, it } from "vitest";
import { assignHighlights } from "@/lib/shannon/core";
import { captureAndRun } from "@/lib/shannon/pipeline";
import { SAMPLE_TEXT, SAMPLE_TITLE } from "@/lib/shannon/sample";
import { MemoryStore } from "@/lib/store/memory";

function store() {
  return new MemoryStore(path.join(mkdtempSync(path.join(tmpdir(), "shannon-hl-")), "store.json"));
}

describe("highlight assignment", () => {
  it("covers two paragraphs per seated role and names the rest", () => {
    const plan = assignHighlights(["p1", "p2", "p3", "p4", "p5"], ["skeptic", "use:practitioner"]);
    expect(plan.covered).toEqual(["p1", "p2", "p3", "p4"]);
    expect(plan.uncovered).toEqual(["p5"]);
    expect(plan.byRole.skeptic).toEqual(["p1", "p3"]);
    expect(plan.byRole["use:practitioner"]).toEqual(["p2", "p4"]);
  });
});

describe("highlight pass-through", () => {
  const previousBudget = process.env.SHANNON_ITEM_CALL_BUDGET;

  afterEach(() => {
    if (previousBudget === undefined) delete process.env.SHANNON_ITEM_CALL_BUDGET;
    else process.env.SHANNON_ITEM_CALL_BUDGET = previousBudget;
    delete process.env.OPENAI_API_KEY;
  });

  it("lets roles choose paragraphs when nothing is highlighted", async () => {
    delete process.env.OPENAI_API_KEY;
    const memory = store();
    const signed = await memory.signUp({ email: "ada@example.com", password: "correct-horse", displayName: "Ada Reader" });
    const captured = await captureAndRun({
      user: { id: signed.userId, displayName: "Ada Reader" },
      store: memory,
      title: SAMPLE_TITLE,
      url: null,
      text: SAMPLE_TEXT,
    });
    expect("runId" in captured).toBe(true);
    if (!("runId" in captured)) return;
    const proposals = await memory.listProposals(signed.userId, captured.runId);
    const pending = proposals.filter((proposal) => proposal.status === "pending");
    expect(new Set(pending.map((proposal) => proposal.paragraph_id)).size).toBeGreaterThan(1);
    const audit = await memory.listAudit(signed.userId);
    expect(audit.some((entry) => entry.summary.startsWith("You highlighted"))).toBe(false);
  });

  it("keeps proposals on the highlighted paragraph and says when the budget cannot cover the rest", async () => {
    delete process.env.OPENAI_API_KEY;
    process.env.SHANNON_ITEM_CALL_BUDGET = "3";
    const memory = store();
    const signed = await memory.signUp({ email: "ada@example.com", password: "correct-horse", displayName: "Ada Reader" });
    const captured = await captureAndRun({
      user: { id: signed.userId, displayName: "Ada Reader" },
      store: memory,
      title: SAMPLE_TITLE,
      url: null,
      text: SAMPLE_TEXT,
      highlightedParagraphIds: ["p1", "p2", "p3"],
    });
    expect("runId" in captured).toBe(true);
    if (!("runId" in captured)) return;
    const proposals = await memory.listProposals(signed.userId, captured.runId);
    const pending = proposals.filter((proposal) => proposal.status === "pending");
    expect(pending.length).toBeGreaterThan(0);
    expect(pending.every((proposal) => proposal.paragraph_id === "p1" || proposal.paragraph_id === "p2")).toBe(true);
    const audit = await memory.listAudit(signed.userId);
    const note = audit.find((entry) => entry.summary.startsWith("You highlighted"));
    expect(note?.summary).toMatch(/could not cover p3/);
  });
});
