import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Shell } from "@/components/shell";
import { getCurrentUser } from "@/lib/auth";
import { isLiveModels, isSupabaseConfigured, joinOrigin, publicOrigin } from "@/lib/config";
import { listOwnFeedback } from "@/lib/feedback";
import { OPEN_USER_ID } from "@/lib/open";
import { getStore } from "@/lib/store";

export default async function ProductLayout({ children }: { children: ReactNode }) {
  const origin = publicOrigin(await headers());
  const user = await getCurrentUser();
  if (!user) redirect(joinOrigin(origin, "/login?next=/app"));
  const store = await getStore();
  await store.ensureProfile(user);
  const canned = !isLiveModels();
  const localFallback = isSupabaseConfigured() && store.mode === "memory";
  const sample = user.anonymous || user.id === OPEN_USER_ID;
  const modeLabel = sample
    ? "This is a sample library, not an account."
    : localFallback
      ? "Anonymous sign-in did not start, so this sample stays on this machine."
      : store.mode === "supabase"
        ? canned
          ? "This library is private to your account. The panel is canned until OPENAI_API_KEY is set."
          : "This library is private to your account. The panel is using live models."
        : canned
          ? "Demo mode. Canned agents and a local store on this machine."
          : "OpenAI is connected. Accounts are still the local demo store.";
  const feedback = await listOwnFeedback(user.id);
  return (
    <Shell
      user={user}
      modeLabel={modeLabel}
      notice={sample ? "Open a register to keep judgments under your name. This sample is not that register." : null}
      feedback={feedback}
      showSignOut
    >
      {children}
    </Shell>
  );
}
