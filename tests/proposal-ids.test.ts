import { mkdtempSync } from "fs";
import path from "path";
import { tmpdir } from "os";
import { afterEach, describe, expect, it } from "vitest";
import { captureAndRun, runPanel } from "@/lib/shannon/pipeline";
import { assignStorageProposalIds } from "@/lib/shannon/proposal-ids";
import { SAMPLE_TEXT } from "@/lib/shannon/sample";
import { MemoryStore } from "@/lib/store/memory";
import type { ProposalRecord } from "@/lib/store/types";

function storeAt(name: string) {
  return new MemoryStore(path.join(mkdtempSync(path.join(tmpdir(), name)), "store.json"));
}

function row(userId: string, proposalId: string): ProposalRecord {
  return {
    proposal_id: proposalId,
    user_id: userId,
    source_id: "src",
    source_version: "v1",
    quote: "A stored quotation.",
    paragraph_id: "p1",
    judgment: "A stored judgment.",
    reasoning: "Because the paragraph says so.",
    role_id: "skeptic",
    use_id: null,
    model_id: "synthetic",
    prompt_version: "1.0.0",
    exploration: false,
    run_id: "run_legacy",
    status: "pending",
    drop_reason: null,
    created_at: "2026-12-13T15:51:00.000Z",
  };
}

describe("proposal primary key", () => {
  afterEach(() => {
    delete process.env.SHANNON_TEST_PROPOSAL_IDS;
    delete process.env.OPENAI_API_KEY;
    delete process.env.SUPABASE_URL;
  });

  it("scopes a repeated model id to the run and disambiguates copies inside that run", () => {
    const taken = new Set<string>();
    const first = assignStorageProposalIds(
      "run_a",
      [{ proposal_id: "proposal-1" }, { proposal_id: "proposal-1" }],
      taken,
    );
    const second = assignStorageProposalIds("run_b", [{ proposal_id: "proposal-1" }], taken);
    const collided = assignStorageProposalIds("run_a", [{ proposal_id: "proposal-1_2" }], taken);
    expect(first.map((proposal) => proposal.proposal_id)).toEqual(["run_a_proposal-1", "run_a_proposal-1_2"]);
    expect(second[0].proposal_id).toBe("run_b_proposal-1");
    expect(collided[0].proposal_id).toBe("run_a_proposal-1_2_2");
  });

  it("rejects a repeated (user_id, proposal_id) and lets another reader reuse that id", async () => {
    const store = storeAt("shannon-pk-");
    await expect(store.insertProposals([row("user-a", "proposal-1"), row("user-a", "proposal-1")])).rejects.toThrow(
      /proposals_pkey/,
    );
    expect(await store.listProposals("user-a", "run_legacy")).toHaveLength(0);
    await store.insertProposals([row("user-a", "proposal-1")]);
    await expect(store.insertProposals([row("user-a", "proposal-1")])).rejects.toThrow(/proposals_pkey/);
    await store.insertProposals([row("user-b", "proposal-1")]);
    expect(await store.listProposals("user-b", "run_legacy")).toHaveLength(1);
  });

  it("runs Get AI suggestions again when the model repeats proposal ids, on a new page and the same page", async () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.SUPABASE_URL;
    process.env.SHANNON_TEST_PROPOSAL_IDS = "reuse";
    const store = storeAt("shannon-rerun-");
    const { userId, token } = await store.signUp({
      email: "reader@example.com",
      password: "correct-horse",
      displayName: "Ada Reader",
    });
    await store.confirm(token);

    const first = await captureAndRun({
      user: { id: userId, displayName: "Ada Reader" },
      store,
      title: "First page",
      url: null,
      text: SAMPLE_TEXT,
    });
    expect("runId" in first).toBe(true);
    if (!("runId" in first)) return;
    const firstRows = await store.listProposals(userId, first.runId);
    const firstPending = firstRows.filter((proposal) => proposal.status === "pending");
    expect(firstPending.length).toBeGreaterThan(1);
    expect(new Set(firstPending.map((proposal) => proposal.role_id)).size).toBeGreaterThan(1);
    expect(new Set(firstPending.map((proposal) => proposal.proposal_id)).size).toBe(firstPending.length);
    for (const proposal of firstPending) {
      expect(proposal.proposal_id.startsWith(`${first.runId}_`)).toBe(true);
      expect(proposal.proposal_id).not.toBe("proposal-1");
    }
    const firstIds = firstPending.map((proposal) => proposal.proposal_id);

    await store.insertProposals([
      {
        ...firstPending[0],
        proposal_id: "proposal-1",
        judgment: "A conclusion saved before ids were scoped to the run.",
      },
    ]);

    const second = await captureAndRun({
      user: { id: userId, displayName: "Ada Reader" },
      store,
      title: "Second page",
      url: null,
      text: `${SAMPLE_TEXT}\n\nA later paragraph that makes this a different paste.`,
    });
    expect("runId" in second).toBe(true);
    if (!("runId" in second)) return;
    expect(second.runId).not.toBe(first.runId);
    const secondPending = (await store.listProposals(userId, second.runId)).filter((proposal) => proposal.status === "pending");
    expect(secondPending.length).toBeGreaterThan(1);
    for (const proposal of secondPending) {
      expect(proposal.proposal_id.startsWith(`${second.runId}_`)).toBe(true);
      expect(firstIds).not.toContain(proposal.proposal_id);
    }

    const source = await store.getSource(userId, (await store.getRun(userId, first.runId))!.source_id);
    const samePageRunId = await runPanel({
      userId,
      store,
      source: source!,
    });
    expect(samePageRunId).not.toBe(first.runId);
    const samePagePending = (await store.listProposals(userId, samePageRunId)).filter((proposal) => proposal.status === "pending");
    expect(samePagePending.length).toBeGreaterThan(1);

    const stillFirst = await store.listProposals(userId, first.runId);
    expect(stillFirst.map((proposal) => proposal.proposal_id)).toEqual([...firstIds, "proposal-1"]);

    const legacy = await store.decide({
      userId,
      proposalId: "proposal-1",
      action: "accept",
      reason: "Still mine",
      humanName: "Ada Reader",
    });
    expect(legacy.registerEntry?.proposal_id).toBe("proposal-1");
    expect(legacy.registerEntry?.judgment).toBe("A conclusion saved before ids were scoped to the run.");

    const accepted = await store.decide({
      userId,
      proposalId: secondPending[0].proposal_id,
      action: "accept",
      reason: "Worth keeping",
      humanName: "Ada Reader",
    });
    expect(accepted.registerEntry?.quote).toBe(secondPending[0].quote);
    const rejected = await store.decide({
      userId,
      proposalId: samePagePending[0].proposal_id,
      action: "reject",
      reason: "Not this one",
      humanName: "Ada Reader",
    });
    expect(rejected.registerEntry).toBeNull();

    const register = await store.listRegister(userId);
    expect(register.map((entry) => entry.proposal_id).sort()).toEqual(["proposal-1", secondPending[0].proposal_id].sort());
    const saved = await store.searchRegister(userId, "before ids were scoped");
    expect(saved).toHaveLength(1);
    const audit = await store.listAudit(userId);
    expect(audit.some((entry) => entry.kind === "rejection" && entry.proposal_id === samePagePending[0].proposal_id)).toBe(true);

    const untouched = (await store.listProposals(userId, first.runId)).find((proposal) => proposal.proposal_id === firstIds[1]);
    expect(untouched?.status).toBe("pending");
    const decidedLater = await store.decide({
      userId,
      proposalId: firstIds[1],
      action: "reject",
      reason: "Leave the older suggestion decidable",
      humanName: "Ada Reader",
    });
    expect(decidedLater.status).toBe("rejected");
  });
});
