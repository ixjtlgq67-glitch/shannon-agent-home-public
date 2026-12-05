"use client";

import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/actions";
import { SAMPLE_TEXT, SAMPLE_TITLE } from "@/lib/shannon/sample";

export function SaveForm({
  action,
  empty = false,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  empty?: boolean;
}) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  return (
    <div className="grid gap-6">
      {empty ? (
        <div className="grid gap-3">
          <p className="text-ink-soft">Nothing has been frozen yet. Load the Harbor Line notes to see a pending panel, or paste a passage of your own.</p>
          <ActionForm action={action}>
            <input type="hidden" name="title" value={SAMPLE_TITLE} />
            <input type="hidden" name="text" value={SAMPLE_TEXT} />
            <SubmitButton pendingLabel="Freezing the source…">Load the Harbor Line notes</SubmitButton>
          </ActionForm>
        </div>
      ) : null}
      <ActionForm action={action} className="grid gap-4">
        <p className="text-sm text-ink-soft">
          {empty
            ? "Or paste a passage. The panel proposes judgments that quote it. You accept or reject them on the next screen."
            : "Save a page address. If the site will not give up its text, paste the passage and Shannon keeps the link."}
        </p>
        <div className="grid gap-2">
          <Label htmlFor="title">Title you will search for later</Label>
          <Input id="title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Optional if the page has a title" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="url">URL</Label>
          <Input id="url" name="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com/essay" inputMode="url" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="text">Passage</Label>
          <Textarea id="text" name="text" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste the paragraphs you actually want judged." />
        </div>
        <div className="flex flex-wrap gap-3">
          <SubmitButton pendingLabel="Freezing the source…">Save and run the panel</SubmitButton>
          {empty ? null : (
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm"
              onClick={() => {
                setTitle(SAMPLE_TITLE);
                setText(SAMPLE_TEXT);
                setUrl("");
              }}
            >
              Load the Harbor Line notes
            </button>
          )}
        </div>
      </ActionForm>
    </div>
  );
}
