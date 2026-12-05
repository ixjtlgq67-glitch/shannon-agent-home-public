import { isSupabaseConfigured } from "@/lib/config";
import { getMemoryStore } from "@/lib/store/memory";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FeedbackNote = { id: string; body: string; created_at: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isAuthUserId(id: string): boolean {
  return UUID.test(id);
}

export async function listOwnFeedback(userId: string): Promise<FeedbackNote[]> {
  try {
    if (isSupabaseConfigured() && isAuthUserId(userId)) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("feedback")
        .select("id, body, created_at")
        .order("created_at", { ascending: false })
        .limit(8);
      if (error || !data) return [];
      return data as FeedbackNote[];
    }
    return getMemoryStore().listFeedback(userId);
  } catch {
    return [];
  }
}
