import { redirect } from "next/navigation";

export default async function RegisterRedirect({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  redirect(q.trim() ? `/app/saved?q=${encodeURIComponent(q)}` : "/app/saved");
}
