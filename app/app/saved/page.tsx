import Link from "next/link";
import { QuotedParagraph } from "@/components/quoted";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCurrentUser } from "@/lib/auth";
import { formatWhen } from "@/lib/format";
import { conclusionPresentation, passageNumber } from "@/lib/shannon/conclusion-heading";
import { roleLabel } from "@/lib/shannon/core";
import { getStore } from "@/lib/store";

export default async function SavedPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { q = "" } = await searchParams;
  const store = await getStore();
  const entries = await store.searchRegister(user.id, q);

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-serif text-4xl">My saved conclusions</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Search a conclusion or the exact quotation. Rejections are not here. They stay private.
        </p>
      </div>
      <form className="grid gap-2" action="/app/saved">
        <Label htmlFor="q">Search my saved conclusions</Label>
        <div className="flex flex-wrap gap-2">
          <Input id="q" name="q" defaultValue={q} placeholder="A phrase from a quotation or a conclusion" className="max-w-xl" />
          <button className="rounded-full bg-seal px-4 text-sm text-seal-ink" type="submit">
            Search
          </button>
        </div>
      </form>
      {entries.length === 0 ? (
        <p className="text-sm text-ink-soft">
          {q.trim()
            ? `Nothing accepted matches “${q.trim()}”.`
            : "Nothing accepted yet. Accept a suggestion and it will be here after you sign out and sign in."}{" "}
          <Link className="underline" href="/app">
            Save a page
          </Link>
        </p>
      ) : (
        <ul className="grid gap-5">
          {entries.map((entry) => {
            const shown = conclusionPresentation(entry.judgment, entry.reasoning);
            return (
              <li key={entry.id} className="rounded-3xl border border-line bg-card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="moss">Accepted</Badge>
                  <Badge>{roleLabel(entry.role_id)}</Badge>
                  {shown.tag ? <Badge>{shown.tag}</Badge> : null}
                  <span className="text-xs text-ink-soft">
                    {entry.source_title} · passage {passageNumber(entry.paragraph_id)}
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-2xl leading-snug">{shown.title}</h2>
                <div className="mt-4">
                  <QuotedParagraph text={entry.quote} quote={entry.quote} />
                </div>
                <p className="mt-3 text-sm text-ink-soft">{entry.reasoning}</p>
                <p className="mt-3 text-xs text-ink-soft">Signed by {entry.human_name} on {formatWhen(entry.decided_at)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
