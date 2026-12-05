import { NextResponse } from "next/server";
import { joinOrigin, publicOrigin } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const OTP_TYPES = ["signup", "invite", "magiclink", "recovery", "email_change", "email"] as const;

function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) return null;
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = publicOrigin(request.headers);
  const fail = (message: string) => NextResponse.redirect(joinOrigin(origin, `/login?error=${encodeURIComponent(message)}`));
  let next = safeNext(url.searchParams.get("next"));
  const described = url.searchParams.get("error_description") || url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  if (described && !code && !tokenHash) return fail(described);

  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && (code || tokenHash)) {
    const supabase = await createSupabaseServerClient();
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) return fail(error.message);
    } else if (tokenHash && type) {
      if (!OTP_TYPES.includes(type as (typeof OTP_TYPES)[number])) return fail("That confirmation link is not valid.");
      const { error } = await supabase.auth.verifyOtp({
        type: type as (typeof OTP_TYPES)[number],
        token_hash: tokenHash,
      });
      if (error) return fail(error.message);
      if (type === "recovery" && !next) next = "/reset-password";
    }
  }

  return NextResponse.redirect(joinOrigin(origin, next ?? "/app"));
}
