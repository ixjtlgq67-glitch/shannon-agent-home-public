"use client";

import { useMemo, useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/actions";
import { SAMPLE_TEXT, SAMPLE_TITLE } from "@/lib/shannon/sample";
import { previewParagraphs } from "@/lib/shannon/split-paragraphs";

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
  const [selected, setSelected] = useState<string[]>([]);
  const paragraphs = useMemo(() => previewParagraphs(text), [text]);
  const live = selected.filter((id) => paragraphs.some((paragraph) => paragraph.id === id));

  function loadSample() {
    setTitle(SAMPLE_TITLE);
    setText(SAMPLE_TEXT);
    setUrl("");
    setSelected([]);
  }

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <div className="grid gap-6">
      {empty ? (
        <div className="grid gap-3">
          <p className="text-ink-soft">Nothing has been frozen yet. Load the Harbor Line notes, highlight the paragraphs you care about, then run the panel.</p>
          <button type="button" className="inline-flex min-h-11 w-fit items-center rounded-full bg-seal px-4 text-sm text-seal-ink" onClick={loadSample}>
            Load the Harbor Line notes
          </button>
        </div>
      ) : null}
      <ActionForm action={action} className="grid gap-4">
        <p className="text-sm text-ink-soft">
          {empty
            ? "Or paste a passage. Highlight paragraphs if you want the panel to judge those. Leave them plain and the roles choose."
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
          <Textarea
            id="text"
            name="text"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setSelected([]);
            }}
            placeholder="Paste the paragraphs you actually want judged."
          />
        </div>
        {paragraphs.length ? (
          <fieldset className="grid gap-2">
            <legend className="text-sm text-ink">Highlight what matters</legend>
            <p className="text-sm text-ink-soft">Click a paragraph to include it. Leave them all plain and the roles choose which sentences to judge.</p>
            <ul className="grid gap-2">
              {paragraphs.map((paragraph) => {
                const on = live.includes(paragraph.id);
                return (
                  <li key={paragraph.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(paragraph.id)}
                      className={`w-full rounded-2xl border px-4 py-3 text-left ${on ? "border-ink bg-mark" : "border-line bg-paper"}`}
                    >
                      <span className="text-xs text-ink-soft">Paragraph {paragraph.id}</span>
                      <span className="mt-1 block font-quote text-lg leading-snug">{paragraph.text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {live.map((id) => (
              <input key={id} type="hidden" name="paragraph" value={id} />
            ))}
          </fieldset>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <SubmitButton pendingLabel="Freezing the source…">Save and run the panel</SubmitButton>
          {empty ? null : (
            <button type="button" className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm" onClick={loadSample}>
              Load the Harbor Line notes
            </button>
          )}
        </div>
      </ActionForm>
    </div>
  );
}
