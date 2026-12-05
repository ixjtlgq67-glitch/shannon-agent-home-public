"use client";

import { usePathname, useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useState } from "react";
import { submitFeedback, type FormState } from "@/lib/actions";
import type { FeedbackNote } from "@/lib/feedback";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function FeedbackWidget({ notes }: { notes: FeedbackNote[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(submitFeedback, { error: "" } satisfies FormState);
  const titleId = useId();
  const fieldId = useId();

  useEffect(() => {
    if (state.ok) {
      setOpen(true);
      router.refresh();
    }
  }, [state.ok, router]);

  return (
    <div className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-3">
      {open ? (
        <div role="dialog" aria-labelledby={titleId} className="w-[min(100vw-2rem,24rem)] rounded-3xl border border-line bg-paper p-4">
          <div className="mb-3 flex items-start justify-between gap-3">
            <h2 id={titleId} className="font-serif text-2xl">
              Feedback
            </h2>
            <button type="button" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-ink-soft hover:bg-paper-2" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <p className="text-sm text-ink-soft">What should change before the presentation? The note stays on your account.</p>
          <form action={action} className="mt-3 grid gap-3">
            <input type="hidden" name="page" value={pathname} />
            <Label htmlFor={fieldId}>Note</Label>
            <Textarea id={fieldId} name="body" required minLength={4} maxLength={2000} placeholder="The confirmation email never arrived." />
            {state.error ? (
              <p role="alert" className="text-sm text-seal">
                {state.error}
              </p>
            ) : null}
            {state.ok ? (
              <p role="status" className="text-sm text-moss">
                {state.ok}
              </p>
            ) : null}
            <div>
              <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center rounded-full bg-seal px-4 text-sm text-seal-ink disabled:opacity-60">
                {pending ? "Saving…" : "Send the note"}
              </button>
            </div>
          </form>
          {notes.length ? (
            <ul className="mt-4 grid gap-2">
              {notes.map((note) => (
                <li key={note.id} className="rounded-xl border border-line bg-card px-3 py-2 text-sm">
                  {note.body}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">No notes yet.</p>
          )}
        </div>
      ) : null}
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Feedback
      </button>
    </div>
  );
}
