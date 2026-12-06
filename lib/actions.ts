"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isSupabaseConfigured, joinOrigin, publicOrigin } from "@/lib/config";
import { cookieOptions, getCurrentUser, pendingCookieName, sessionCookieName, signupEmailCookieName } from "@/lib/auth";
import { isAuthUserId } from "@/lib/feedback";
import { buildAnswer } from "@/lib/shannon/ask";
import { captureAndRun, runPanel } from "@/lib/shannon/pipeline";
import { OPEN_SESSION_ID } from "@/lib/open";
import { getMemoryStore } from "@/lib/store/memory";
import { getStore } from "@/lib/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DeclaredUse } from "@/lib/shannon/types";
import { classifySignUp, confirmationOtpType, friendlyOtpError, normalizeSignupCode, passwordsMatch } from "@/lib/signup-account";

export type FormState = { error: string; ok?: string; code?: "exists" | "unconfirmed" | "mismatch" };

async function go(path: string): Promise<never> {
  redirect(joinOrigin(publicOrigin(await headers()), path));
}

async function verifiedUser() {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in before you continue." as const, user: null };
  return { error: "", user };
}

async function rememberSignupEmail(email: string) {
  const jar = await cookies();
  jar.set(signupEmailCookieName(), email.trim(), cookieOptions(60 * 60));
}

function passwordGate(password: string, confirm: string): FormState | null {
  if (!passwordsMatch(password, confirm)) return { error: "Those passwords do not match.", code: "mismatch" };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  return null;
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const displayName = String(formData.get("name") ?? "");
  const mismatch = passwordGate(password, confirm);
  if (mismatch) return mismatch;
  let nextPath = "/check-email";
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const origin = publicOrigin(await headers());
      const existing = await supabase.auth.getUser();
      if (existing.data.user?.is_anonymous) {
        const { data, error } = await supabase.auth.updateUser(
          {
            email: email.trim(),
            password,
            data: { display_name: displayName.trim() },
          },
          { emailRedirectTo: `${origin}/auth/callback` },
        );
        if (error) {
          if (/already registered|already exists|already been registered/i.test(error.message)) return { error: "", code: "exists" };
          return { error: error.message };
        }
        await rememberSignupEmail(email);
        nextPath = data.user?.email_confirmed_at ? "/app" : "/check-email";
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${origin}/auth/callback`,
            data: { display_name: displayName.trim() },
          },
        });
        if (error) return { error: error.message };
        const account = classifySignUp(data.user);
        if (account === "confirmed") return { error: "", code: "exists" };
        await rememberSignupEmail(email);
        if (account === "unconfirmed") return { error: "", code: "unconfirmed" };
        nextPath = data.session ? "/app" : "/check-email";
      }
    } else {
      if (displayName.trim().length < 2) return { error: "Add your name. It is stored with the conclusions you accept." };
      const started = await getMemoryStore().beginSignUp({ email, password, displayName });
      if (started.status === "confirmed") return { error: "", code: "exists" };
      await rememberSignupEmail(email);
      if (started.status === "unconfirmed") return { error: "", code: "unconfirmed" };
      const jar = await cookies();
      jar.set(pendingCookieName(), started.userId, cookieOptions(60 * 60));
      jar.delete(sessionCookieName());
      nextPath = "/check-email";
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not open a register." };
  }
  return go(nextPath);
}

export async function verifySignupCode(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const code = normalizeSignupCode(String(formData.get("code") ?? ""));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter the email you used to create the account." };
  if (!/^\d{6}$/.test(code)) return { error: "Enter the 6-digit code from the email." };
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data: { user } } = await supabase.auth.getUser();
      const type = confirmationOtpType(user);
      const checked = await supabase.auth.verifyOtp({ email, token: code, type });
      if (checked.error) {
        const fallback = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
        if (fallback.error) return { error: friendlyOtpError(checked.error.message) };
      } else if (type === "email_change") {
        await supabase.auth.refreshSession();
      }
    } else {
      const { sessionId } = await getMemoryStore().confirmCode(email, code);
      const jar = await cookies();
      jar.set(sessionCookieName(), sessionId, cookieOptions(60 * 60 * 24 * 14));
      jar.delete(pendingCookieName());
    }
  } catch (error) {
    return { error: error instanceof Error ? friendlyOtpError(error.message) : "That code could not be checked. Resend the code and try again." };
  }
  return go("/app");
}

export async function resendConfirmation(): Promise<void> {
  const jar = await cookies();
  const email = jar.get(signupEmailCookieName())?.value ?? "";
  if (!email) return go("/signup");
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const origin = publicOrigin(await headers());
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.auth.resend({
      type: confirmationOtpType(user),
      email,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
  } else {
    await getMemoryStore().resendConfirmCode(email);
  }
  return go("/check-email?sent=again");
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter the email on the account." };
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const origin = publicOrigin(await headers());
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/callback?next=/reset-password`,
      });
      if (error) return { error: error.message };
    } else {
      const userId = await getMemoryStore().requestPasswordReset(email);
      if (userId) {
        const jar = await cookies();
        jar.set(pendingCookieName(), userId, cookieOptions(60 * 60));
      }
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not send a reset note." };
  }
  return go("/check-email?flow=reset");
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const token = String(formData.get("token") ?? "");
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  try {
    if (token) {
      await getMemoryStore().completePasswordReset(token, password);
    } else if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) return { error: "That link has expired. Request a new one from the sign-in page." };
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return { error: error.message };
      await supabase.auth.signOut();
    } else {
      return { error: "That link has expired. Request a new one from the sign-in page." };
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not set that password." };
  }
  return go(`/login?notice=${encodeURIComponent("Password updated. Sign in with the new one.")}`);
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) return { error: error.message };
    } else {
      const { sessionId } = await getMemoryStore().login(email, password);
      const jar = await cookies();
      jar.set(sessionCookieName(), sessionId, cookieOptions(60 * 60 * 24 * 14));
      jar.delete(pendingCookieName());
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not sign in." };
  }
  const next = String(formData.get("next") ?? "");
  return go(next.startsWith("/") && !next.startsWith("//") ? next : "/app");
}

export async function signOut() {
  const jar = await cookies();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const sid = jar.get(sessionCookieName())?.value;
  if (sid && sid !== OPEN_SESSION_ID) await getMemoryStore().logout(sid);
  jar.delete(sessionCookieName());
  jar.delete("shannon_anon_failed");
  return go("/");
}

export async function saveSource(_prev: FormState, formData: FormData): Promise<FormState> {
  const gate = await verifiedUser();
  if (!gate.user) return { error: gate.error };
  const store = await getStore();
  await store.ensureProfile(gate.user);
  let runId = "";
  try {
    const highlightedParagraphIds = formData
      .getAll("paragraph")
      .map((value) => String(value))
      .filter((id) => /^p\d+$/.test(id));
    const result = await captureAndRun({
      user: gate.user,
      store,
      title: String(formData.get("title") ?? ""),
      url: String(formData.get("url") ?? "").trim() || null,
      text: String(formData.get("text") ?? ""),
      highlightedParagraphIds,
      preferSuppliedText: highlightedParagraphIds.length > 0,
    });
    if ("error" in result) return { error: result.error };
    runId = result.runId;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "The panel did not finish." };
  }
  revalidatePath("/app");
  return go(`/app/review/${runId}`);
}

export async function removeBookmark(formData: FormData): Promise<void> {
  const gate = await verifiedUser();
  if (!gate.user) return go("/login");
  const sourceId = String(formData.get("source_id") ?? "");
  const store = await getStore();
  try {
    await store.deleteSource(gate.user.id, sourceId);
  } catch (error) {
    return go(`/app?error=${encodeURIComponent(error instanceof Error ? error.message : "Could not remove that site.")}`);
  }
  revalidatePath("/app");
  return go("/app");
}

export async function decideProposal(_prev: FormState, formData: FormData): Promise<FormState> {
  const gate = await verifiedUser();
  if (!gate.user) return { error: gate.error };
  const proposalId = String(formData.get("proposal_id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (decision !== "accept" && decision !== "reject") return { error: "Choose accept or reject." };
  const reason = String(formData.get("reason") ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  const store = await getStore();
  let runId = "";
  let status: "accepted" | "rejected" = "accepted";
  try {
    const result = await store.decide({
      userId: gate.user.id,
      proposalId,
      action: decision,
      reason,
      humanName: gate.user.displayName,
    });
    runId = result.runId;
    status = result.status;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not record that decision." };
  }
  revalidatePath("/app/saved");
  revalidatePath(`/app/review/${runId}`);
  return go(`/app/review/${runId}?saved=${status}`);
}

export async function retryPassage(formData: FormData): Promise<void> {
  const gate = await verifiedUser();
  if (!gate.user) return go("/login");
  const sourceId = String(formData.get("source_id") ?? "");
  const paragraphId = String(formData.get("paragraph") ?? "");
  if (!/^p\d+$/.test(paragraphId)) return go("/app");
  const store = await getStore();
  const source = await store.getSource(gate.user.id, sourceId);
  if (!source) return go("/app");
  let runId = "";
  try {
    runId = await runPanel({
      userId: gate.user.id,
      store,
      source,
      highlightedParagraphIds: [paragraphId],
    });
  } catch {
    return go("/app");
  }
  revalidatePath("/app");
  return go(`/app/review/${runId}`);
}

export async function saveDeclaredUse(_prev: FormState, formData: FormData): Promise<FormState> {
  const gate = await verifiedUser();
  if (!gate.user) return { error: gate.error };
  const use: DeclaredUse = {
    use_id: String(formData.get("use_id") ?? ""),
    description: String(formData.get("description") ?? "").slice(0, 400),
    taste_profile: String(formData.get("taste_profile") ?? "").slice(0, 600),
    enabled: formData.get("enabled") === "on",
    requires_history: formData.get("requires_history") === "on",
  };
  if (!use.description.trim()) return { error: "Describe what this use is for." };
  try {
    const store = await getStore();
    if (formData.get("mode") === "add") await store.addUse(gate.user.id, use);
    else await store.saveUse(gate.user.id, use);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save that use." };
  }
  revalidatePath("/app/uses");
  return go("/app/uses");
}

export async function askRegister(_prev: FormState, formData: FormData): Promise<FormState> {
  const question = String(formData.get("question") ?? "").trim().slice(0, 1000);
  if (question.length < 3) return { error: "Ask a full question." };
  try {
    await buildAnswer(question);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Shannon could not answer that." };
  }
  revalidatePath("/app/chat");
  return go("/app/chat");
}

export async function submitFeedback(_prev: FormState, formData: FormData): Promise<FormState> {
  const gate = await verifiedUser();
  if (!gate.user) return { error: gate.error };
  const body = String(formData.get("body") ?? "").replace(/\s+/g, " ").trim().slice(0, 2000);
  const page = String(formData.get("page") ?? "").slice(0, 200);
  if (body.length < 4) return { error: "Write a sentence about what to change." };
  try {
    if (isSupabaseConfigured() && isAuthUserId(gate.user.id)) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.from("feedback").insert({
        user_id: gate.user.id,
        body,
        page,
      });
      if (error) {
        if (/relation|schema cache|does not exist/i.test(error.message)) {
          return { error: "Feedback is not stored yet. The project owner still needs to apply the feedback migration." };
        }
        return { error: error.message };
      }
    } else {
      await getMemoryStore().addFeedback({ userId: gate.user.id, body, page });
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save that note." };
  }
  revalidatePath("/app", "layout");
  return { error: "", ok: "Saved. Only you can read this note here." };
}
