"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Citation = { id: string; quote: string; judgment: string };

type ViewTurn = {
  id: string;
  role: "user" | "shannon";
  text: string;
  citations?: Citation[];
  gaps?: string[];
};

export function AskShannon({
  variant,
  initialTurns = [],
  suggestions = [],
}: {
  variant: "float" | "page";
  initialTurns?: ViewTurn[];
  suggestions?: string[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(variant === "page");
  const [turns, setTurns] = useState<ViewTurn[]>(initialTurns);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const titleId = useId();
  const fieldId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (variant === "float" && open) panelRef.current?.querySelector("textarea")?.focus();
  }, [open, variant]);

  useEffect(() => {
    if (!open || variant !== "float") return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, variant]);

  if (variant === "float" && (pathname === "/ask" || pathname === "/app/chat")) return null;

  async function send(text: string) {
    const questionText = text.trim();
    if (questionText.length < 3 || pending) return;
    setError("");
    setPending(true);
    setQuestion("");
    const asked: ViewTurn = { id: `local_${Date.now()}`, role: "user", text: questionText };
    setTurns((current) => [...current, asked]);
    try {
      const response = await fetch("/api/guide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: questionText }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        answer?: string;
        citations?: Citation[];
        gaps?: string[];
        error?: string;
      };
      if (!response.ok || !body.answer) {
        setError(body.error || "Shannon could not answer that. Try again in a moment.");
        return;
      }
      setTurns((current) => [
        ...current,
        { id: `local_${Date.now()}_a`, role: "shannon", text: body.answer || "", citations: body.citations, gaps: body.gaps },
      ]);
    } catch {
      setError("Shannon could not answer that. Check the connection and try again.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(question);
  }

  const conversation = (
    <div className="grid gap-4">
      {turns.length === 0 ? (
        <>
          <p className="text-sm text-ink-soft">Ask what Shannon does, or how to save a page.</p>
          {suggestions.length ? (
            <ul className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm"
                    onClick={() => void send(suggestion)}
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <ol className="grid max-h-[50vh] gap-3 overflow-y-auto">
          {turns.map((turn) => (
            <li
              key={turn.id}
              className={
                turn.role === "user"
                  ? "ml-auto max-w-[36rem] rounded-2xl bg-ink px-4 py-3 text-paper"
                  : "max-w-[40rem] rounded-2xl border border-line bg-card px-4 py-3"
              }
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{turn.text}</p>
              {turn.citations?.length ? (
                <ul className="mt-3 grid gap-2">
                  {turn.citations.map((citation) => (
                    <li key={citation.id} className="rounded-xl bg-paper px-3 py-2 text-xs text-ink">
                      <Link className="underline" href={`/app/register?q=${encodeURIComponent(citation.quote.slice(0, 80))}`}>
                        {citation.judgment}
                      </Link>
                      <span className="mt-1 block font-quote text-sm">“{citation.quote}”</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {turn.gaps?.length ? <p className="mt-2 text-xs text-ink-soft">{turn.gaps.join(" ")}</p> : null}
            </li>
          ))}
        </ol>
      )}
      <form onSubmit={onSubmit} className="grid gap-3">
        <Label htmlFor={fieldId}>Question</Label>
        <Textarea
          id={fieldId}
          name="question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="What is Shannon?"
          required
          minLength={3}
          rows={3}
        />
        {error ? (
          <p role="alert" className="text-sm text-seal">
            {error}
          </p>
        ) : null}
        <div>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center rounded-full bg-seal px-4 text-sm text-seal-ink disabled:opacity-60"
          >
            {pending ? "Reading…" : "Ask a question"}
          </button>
        </div>
      </form>
    </div>
  );

  if (variant === "page") return conversation;

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3">
      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-labelledby={titleId}
          className="w-[min(100vw-2rem,24rem)] rounded-3xl border border-line bg-paper p-4"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <h2 id={titleId} className="font-serif text-2xl">
              Ask a question
            </h2>
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-ink-soft hover:bg-paper-2"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
            >
              Close
            </button>
          </div>
          {conversation}
        </div>
      ) : null}
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex min-h-11 items-center rounded-full bg-seal px-5 text-sm text-seal-ink"
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        Ask a question
      </button>
    </div>
  );
}
