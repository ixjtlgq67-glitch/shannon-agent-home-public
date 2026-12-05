import { mkdtempSync, readFileSync } from "fs";
import path from "path";
import { tmpdir } from "os";
import { describe, expect, it } from "vitest";
import { answerGuide, prefersGuide } from "@/lib/shannon/guide";
import { MemoryStore } from "@/lib/store/memory";

function store() {
  return new MemoryStore(path.join(mkdtempSync(path.join(tmpdir(), "shannon-p4b-")), "store.json"));
}

describe("platform guide", () => {
  it("answers what Shannon is without a model key", async () => {
    const previous = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    try {
      const result = await answerGuide("what is Shannon?");
      expect(result.mode).toBe("canned");
      expect(result.degraded).toBe(false);
      expect(result.answer.toLowerCase()).toMatch(/register/);
      expect(result.answer.toLowerCase()).toMatch(/quot/);
    } finally {
      if (previous === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = previous;
    }
  });

  it("keeps register questions on the register once something is accepted", () => {
    expect(prefersGuide("what is Shannon?", 3)).toBe(true);
    expect(prefersGuide("what did I accept about time", 2)).toBe(false);
    expect(prefersGuide("what did I accept about time", 0)).toBe(true);
  });
});

describe("local confirmation", () => {
  it("blocks sign-in until the inbox link is opened", async () => {
    const memory = store();
    const { userId } = await memory.beginSignUp({
      email: "ada@example.com",
      password: "correct-horse",
      displayName: "Ada Reader",
    });
    await expect(memory.login("ada@example.com", "correct-horse")).rejects.toThrow(/confirm/i);
    const mail = await memory.mailboxFor(userId);
    expect(mail[0]?.kind).toBe("confirm");
    await memory.confirm(mail[0].token);
    const session = await memory.login("ada@example.com", "correct-horse");
    expect(session.userId).toBe(userId);
  });

  it("resets a password from a one-time inbox note", async () => {
    const memory = store();
    await memory.beginSignUp({
      email: "ada@example.com",
      password: "correct-horse",
      displayName: "Ada Reader",
    });
    const userId = await memory.requestPasswordReset("ada@example.com");
    const mail = (await memory.mailboxFor(userId!)).find((item) => item.kind === "reset");
    expect(mail?.token).toBeTruthy();
    await memory.completePasswordReset(mail!.token, "new-password-1");
    await expect(memory.completePasswordReset(mail!.token, "another-password")).rejects.toThrow(/not valid/i);
    const session = await memory.login("ada@example.com", "new-password-1");
    expect(session.userId).toBe(userId);
  });

  it("stores a feedback note for that reader only", async () => {
    const memory = store();
    const ada = await memory.signUp({ email: "ada@example.com", password: "correct-horse", displayName: "Ada Reader" });
    const bea = await memory.signUp({ email: "bea@example.com", password: "correct-horse", displayName: "Bea Reader" });
    await memory.addFeedback({ userId: ada.userId, body: "The panel was clear.", page: "/app" });
    expect(await memory.listFeedback(ada.userId)).toHaveLength(1);
    expect(await memory.listFeedback(bea.userId)).toHaveLength(0);
  });
});

describe("feedback migration", () => {
  it("enables row level security and limits insert and select to the owner", () => {
    const sql = readFileSync(new URL("../supabase/migrations/20261205190000_feedback.sql", import.meta.url), "utf8");
    expect(sql).toMatch(/alter table public\.feedback enable row level security/);
    expect(sql).toMatch(/create policy feedback_select/);
    expect(sql).toMatch(/create policy feedback_insert/);
    expect(sql).toMatch(/user_id = auth\.uid\(\)/);
    expect(sql).toMatch(/grant select, insert on table public\.feedback to authenticated/);
    expect(sql).toMatch(/revoke all on table public\.feedback from anon/);
    expect(sql).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(sql).not.toMatch(/for update/i);
    expect(sql).not.toMatch(/for delete/i);
  });
});

describe("public entry", () => {
  it("sends the landing page to sign-up and keeps help and ask linked", () => {
    const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    const help = readFileSync(new URL("../app/help/page.tsx", import.meta.url), "utf8");
    expect(page).toContain('href="/signup"');
    expect(page).toContain("Open a register");
    expect(page).not.toContain("Start saving");
    expect(page).toContain('href="/help"');
    expect(page).toContain('href="/ask"');
    expect(help).toContain("confirmation");
    expect(help).toMatch(/Feedback/);
    expect(help).toContain("What is Shannon?");
  });
});
