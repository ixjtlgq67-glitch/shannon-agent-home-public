import Link from "next/link";
import { notFound } from "next/navigation";
import { DecisionForm } from "@/components/decision-form";
import { QuotedParagraph } from "@/components/quoted";
import { Badge } from "@/components/ui/badge";
import { decideProposal, retryPassage } from "@/lib/actions";
import { getCurrentUser } from "@/lib/auth";
import { conclusionPresentation, passageNumber } from "@/lib/shannon/conclusion-heading";
import { roleLabel } from "@/lib/shannon/core";
import { getStore } from "@/lib/store";

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ runId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { runId } = await params;
  const query = await searchParams;
  const store = await getStore();
  const run = await store.getRun(user.id, runId);
  if (!run) notFound();
  const source = await store.getSource(user.id, run.source_id);
  if (!source) notFound();
  const proposals = await store.listProposals(user.id, runId);
  const concepts = await store.listConcepts(user.id, runId);
  const audit = (await store.listAudit(user.id)).filter((entry) => entry.run_id === runId);
  const pending = proposals.filter((proposal) => proposal.status === "pending");
  const decided = proposals.filter((proposal) => proposal.status === "accepted" || proposal.status === "rejected");
  const paragraphs = new Map(source.paragraphs.map((paragraph) => [paragraph.id, paragraph.text]));
  const highlightNote = audit.find((entry) => entry.kind === "budget" && entry.summary.startsWith("You highlighted"));
  const highlighted = new Set(highlightNote ? [...highlightNote.summary.matchAll(/\bp\d+\b/g)].map((match) => match[0]) : []);
  const budgetNote = highlightNote?.summary.includes("could not cover") ? highlightNote.summary : "";

  return (
    <div className="grid gap-8">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-4xl">{source.title}</h1>
          <Badge variant={run.status === "complete" ? "moss" : "brass"}>{run.status === "complete" ? "All reviewers answered" : "Some reviewers did not finish"}</Badge>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-ink-soft">
          {source.origin === "url" && source.url ? source.url : "Pasted text."} AI reviewers:{" "}
          {run.planned_roles.map(roleLabel).join(", ") || "none"}.
          {run.skipped_roles.length ? ` Not asked this time: ${run.skipped_roles.map(roleLabel).join(", ")}.` : ""}
          {source.excerpted ? " Shannon kept the opening passages of a longer page." : ""}
          {run.failed_roles.length ? ` Did not finish: ${run.failed_roles.map((role) => roleLabel(role.role_id)).join(", ")}.` : ""}
        </p>
      </div>

      {query.saved === "accepted" ? (
        <p className="rounded-2xl border border-line bg-card px-4 py-3 text-sm" role="status">
          Accepted. It is in My saved conclusions, with the quotation. <Link className="underline" href="/app/saved">Search it</Link>.
        </p>
      ) : null}
      {query.saved === "rejected" ? (
        <p className="rounded-2xl border border-line bg-card px-4 py-3 text-sm" role="status">
          Rejected. It is not in My saved conclusions.
        </p>
      ) : null}
      {budgetNote ? (
        <p className="rounded-2xl border border-line bg-card px-4 py-3 text-sm" role="status">
          {budgetNote}
        </p>
      ) : null}

      {audit
        .filter((entry) => entry.summary.startsWith("No suggestion passed the quote check for Passage"))
        .map((entry) => {
          const paragraphId = entry.summary.match(/Passage (\d+)/)?.[1];
          const id = paragraphId ? `p${paragraphId}` : "";
          return (
            <div key={entry.id} className="rounded-2xl border border-line bg-card px-4 py-3 text-sm" role="status">
              <p>{entry.summary}</p>
              {id ? (
                <form action={retryPassage} className="mt-3">
                  <input type="hidden" name="source_id" value={source.source_id} />
                  <input type="hidden" name="paragraph" value={id} />
                  <button type="submit" className="inline-flex min-h-11 items-center rounded-full bg-seal px-4 text-sm text-seal-ink">
                    Try again
                  </button>
                </form>
              ) : null}
            </div>
          );
        })}

      {pending.length === 0 ? (
        <p className="text-sm text-ink-soft">
          {proposals.length === 0
            ? "No suggestion matched the saved page. If a reviewer did not finish, the ones that did are still listed when they exist."
            : "Nothing is still waiting on this page."}
        </p>
      ) : (
        <ul className="grid gap-5">
          {pending.map((proposal) => (
            <li key={proposal.proposal_id} className="rounded-3xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brass">Pending</Badge>
                <Badge>{roleLabel(proposal.role_id)}</Badge>
                {proposal.exploration ? <Badge variant="seal">Extra suggestion</Badge> : null}
                <span className="text-xs text-ink-soft">Passage {passageNumber(proposal.paragraph_id)}</span>
                {highlighted.has(proposal.paragraph_id) ? <span className="text-xs text-ink-soft">You highlighted this</span> : null}
              </div>
              <SuggestionTitle judgment={proposal.judgment} reasoning={proposal.reasoning} />
              <div className="mt-4 rounded-2xl bg-paper px-4 py-3">
                <QuotedParagraph text={paragraphs.get(proposal.paragraph_id) ?? proposal.quote} quote={proposal.quote} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{proposal.reasoning}</p>
              <DecisionForm action={decideProposal} proposalId={proposal.proposal_id} />
            </li>
          ))}
        </ul>
      )}

      {audit.some((entry) => entry.kind === "quote_dropped") ? (
        <p className="text-sm text-ink-soft">
          {audit.filter((entry) => entry.kind === "quote_dropped").length} suggestion
          {audit.filter((entry) => entry.kind === "quote_dropped").length === 1 ? "" : "s"} hidden because the quotation did not match the saved page. The bad text is not shown.
        </p>
      ) : null}

      {concepts.length ? (
        <section>
          <h2 className="font-serif text-2xl">Concepts</h2>
          <p className="mt-1 text-sm text-ink-soft">Labels only. They are not conclusions and they are not in My saved conclusions.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {concepts.map((concept) => (
              <li key={concept.id} className="rounded-full border border-line px-3 py-1 text-sm" title={concept.reason}>
                {concept.name}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {decided.length ? (
        <section>
          <h2 className="font-serif text-2xl">Already decided</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {decided.map((proposal) => (
              <li key={proposal.proposal_id} className="rounded-xl border border-line px-3 py-2">
                <span className="text-ink-soft">{proposal.status === "accepted" ? "Accepted" : "Rejected"}</span> · {roleLabel(proposal.role_id)} · {conclusionPresentation(proposal.judgment, proposal.reasoning).title}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <details className="rounded-2xl border border-line bg-card p-4">
        <summary className="cursor-pointer font-medium">Passages</summary>
        <ol className="mt-4 grid gap-4">
          {source.paragraphs.map((paragraph) => (
            <li key={paragraph.id}>
              <p className="text-xs text-ink-soft">Passage {passageNumber(paragraph.id)}</p>
              <p className="mt-1 font-quote text-lg leading-relaxed">{paragraph.text}</p>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

function SuggestionTitle({ judgment, reasoning }: { judgment: string; reasoning: string }) {
  const shown = conclusionPresentation(judgment, reasoning);
  return (
    <>
      {shown.tag ? <p className="mt-3 text-xs text-ink-soft">{shown.tag}</p> : null}
      <h2 className="mt-2 font-serif text-2xl leading-snug">{shown.title}</h2>
    </>
  );
}
