import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cookieOptions, sessionCookieName } from "@/lib/auth";
import { joinOrigin, publicOrigin } from "@/lib/config";
import { OPEN_SESSION_ID } from "@/lib/open";
import { getMemoryStore } from "@/lib/store/memory";
import { anonymousAuthEnabled } from "@/lib/supabase/availability";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasLocalSessionToKeep, isRouterPrefetch } from "@/lib/try-entry";

const FAILED = "shannon_anon_failed";

function away(request: Request, path: string) {
  return NextResponse.redirect(joinOrigin(publicOrigin(request.headers), path));
}

async function enter(request: Request) {
  const jar = await cookies();
  if (await anonymousAuthEnabled()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data: existing } = await supabase.auth.getUser();
      if (existing.user) {
        return away(request, "/app");
      }
      const { data, error } = await supabase.auth.signInAnonymously();
      if (!error && data.session) {
        jar.delete(FAILED);
        return away(request, "/app");
      }
    } catch {
      /* fall through to the local library */
    }
  }
  if (hasLocalSessionToKeep(jar.get(sessionCookieName())?.value, OPEN_SESSION_ID)) {
    return away(request, "/app");
  }
  await getMemoryStore().openLocalSession();
  jar.set(sessionCookieName(), OPEN_SESSION_ID, cookieOptions(60 * 60 * 24 * 365));
  jar.set(FAILED, "1", { ...cookieOptions(60), httpOnly: true });
  return away(request, "/app");
}

export async function GET(request: Request) {
  if (isRouterPrefetch(request.headers)) {
    return new NextResponse(null, { status: 204 });
  }
  return enter(request);
}

export async function POST(request: Request) {
  return enter(request);
}
