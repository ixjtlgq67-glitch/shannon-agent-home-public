import { mkdtempSync, readFileSync } from "fs";
import path from "path";
import { tmpdir } from "os";
import { describe, expect, it } from "vitest";
import { answerGuide, prefersGuide } from "@/lib/shannon/guide";
import { classifySignUp, confirmationOtpType, friendlyOtpError, passwordsMatch } from "@/lib/signup-account";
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
      expect(result.answer.toLowerCase()).toMatch(/quote/);
      expect(result.answer.toLowerCase()).toMatch(/accept/);
      expect(result.answer.toLowerCase()).not.toMatch(/bookmarklet|locator|password reset/);
      const about = await answerGuide("tell me about yourself");
      expect(about.answer).toContain("1.");
      expect(about.answer.toLowerCase()).not.toMatch(/bookmarklet|locator/);
      const steps = await answerGuide("How do I save a page?");
      expect(steps.answer).toMatch(/^1\./);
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

describe("sign-up account checks", () => {
  it("rejects a password that does not match", () => {
    expect(passwordsMatch("correct-horse", "correct-horse")).toBe(true);
    expect(passwordsMatch("correct-horse", "correct-horses")).toBe(false);
    expect(passwordsMatch("", "")).toBe(false);
  });

  it("treats an empty identities array as an already confirmed account", () => {
    expect(classifySignUp({ identities: [], created_at: new Date().toISOString() })).toBe("confirmed");
    expect(
      classifySignUp({
        identities: [{ provider: "email" }],
        created_at: new Date(Date.now() - 60_000).toISOString(),
      }),
    ).toBe("unconfirmed");
    expect(
      classifySignUp({
        identities: [{ provider: "email" }],
        created_at: new Date().toISOString(),
      }),
    ).toBe("created");
  });

  it("uses the email-change code for a guest and the signup code otherwise", () => {
    expect(confirmationOtpType({ is_anonymous: true })).toBe("email_change");
    expect(confirmationOtpType({ new_email: "ada@example.com" })).toBe("email_change");
    expect(confirmationOtpType({ is_anonymous: false, new_email: "" })).toBe("signup");
    expect(confirmationOtpType(null)).toBe("signup");
  });

  it("names a wrong code and an expired code", () => {
    expect(friendlyOtpError("Token has expired or is invalid")).toMatch(/expired/i);
    expect(friendlyOtpError("Email link is invalid or has expired")).toMatch(/expired/i);
    expect(friendlyOtpError("otp_expired")).toMatch(/expired/i);
  });
});

describe("repeat sign-up", () => {
  it("stays unconfirmed until the code is used, then reports the email as taken", async () => {
    const memory = store();
    const first = await memory.beginSignUp({
      email: "ada@example.com",
      password: "correct-horse",
      displayName: "Ada Reader",
    });
    expect(first.status).toBe("created");
    const again = await memory.beginSignUp({
      email: "ada@example.com",
      password: "correct-horse",
      displayName: "Ada Reader",
    });
    expect(again.status).toBe("unconfirmed");
    const mail = (await memory.mailboxFor(first.userId)).find((item) => item.code);
    expect(mail?.code).toMatch(/^\d{6}$/);
    const session = await memory.confirmCode("ada@example.com", mail!.code!);
    expect(session.userId).toBe(first.userId);
    const taken = await memory.beginSignUp({
      email: "ada@example.com",
      password: "another-horse",
      displayName: "Ada Reader",
    });
    expect(taken.status).toBe("confirmed");
    await expect(memory.confirmCode("ada@example.com", "000000")).rejects.toThrow(/match|confirmed/i);
  });
});

describe("public entry", () => {
  it("sends the landing page to sign-up and keeps help and ask linked", () => {
    const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    const help = readFileSync(new URL("../app/help/page.tsx", import.meta.url), "utf8");
    expect(page).toContain('href="/signup"');
    expect(page).toContain("Create account");
    expect(page).not.toContain("Start saving");
    expect(page).toContain('href="/help"');
    expect(page).toContain('href="/ask"');
    expect(help).toContain("confirmation");
    expect(help).not.toMatch(/Cost per accepted|estimated cost/);
    const shell = readFileSync(new URL("../components/shell.tsx", import.meta.url), "utf8");
    expect(shell).not.toContain("/app/ledger");
    expect(page).not.toMatch(/Cost per accepted|model spend/);
    const ledger = readFileSync(new URL("../app/app/ledger/page.tsx", import.meta.url), "utf8");
    expect(ledger).toContain('redirect("/app")');
    expect(ledger).not.toContain("formatUsd");
    expect(help).toContain("6-digit");
    const signup = readFileSync(new URL("../components/signup-form.tsx", import.meta.url), "utf8");
    expect(signup).toContain("Confirm password");
    expect(signup).toContain("Those passwords do not match.");
    expect(signup).toContain("This email already has a Shannon account.");
    expect(signup).toContain('href="/forgot-password"');
    const template = readFileSync(new URL("../docs/supabase-email-templates.md", import.meta.url), "utf8");
    expect(template).toContain("{{ .Token }}");
    expect(template).toContain("{{ .ConfirmationURL }}");
    expect(template).toContain("Change email address");
    expect(template).toContain("Confirm your Shannon account");
    expect(template).not.toContain("Shannon register");
    expect(help).toContain("Send feedback");
    expect(help).toContain("What is Shannon?");
  });
});
