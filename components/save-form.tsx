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
          <p className="text-ink-soft">No page saved yet. Try a sample, highlight the passages you care about, then get AI suggestions.</p>
          <button type="button" className="inline-flex min-h-11 w-fit items-center rounded-full bg-seal px-4 text-sm text-seal-ink" onClick={loadSample}>
            Try a sample
          </button>
        </div>
      ) : null}
      <ActionForm action={action} className="grid gap-4">
        <p className="text-sm text-ink-soft">
          {empty
            ? "Or paste your own text. Highlight passages if you want suggestions about those. Leave them plain and the reviewers choose."
            : "Paste a web address. If the site will not give up its text, paste the words and Shannon keeps the link."}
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
            <legend className="text-sm text-ink">Highlight passages</legend>
            <p className="text-sm text-ink-soft">Click a passage to include it. Leave them all plain and the AI reviewers choose which sentences to use.</p>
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
                      <span className="text-xs text-ink-soft">Passage {paragraph.id.replace(/^p/, "")}</span>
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
          <SubmitButton pendingLabel="Getting suggestions…">Get AI suggestions</SubmitButton>
          {empty ? null : (
            <button type="button" className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm" onClick={loadSample}>
              Try a sample
            </button>
          )}
        </div>
      </ActionForm>
    </div>
  );
}
