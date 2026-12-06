import { ActionForm, SubmitButton } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveDeclaredUse } from "@/lib/actions";
import { getCurrentUser } from "@/lib/auth";
import { getStore } from "@/lib/store";

export default async function UsesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const store = await getStore();
  const uses = await store.listUses(user.id);
  const register = await store.listRegister(user.id);

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="font-serif text-4xl">What reviewers look for</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          AI reviewers read a page from the angles you write here. The Skeptic always pushes back and does not use this page. The Historian waits until you have accepted a conclusion. Edit the words. Nothing is trained on you.
        </p>
      </div>
      <ul className="grid gap-4">
        {uses.map((use) => {
          const kept = register.filter((entry) => entry.use_id === use.use_id);
          const suggestion = kept.length
            ? `You have accepted ${kept.length} for this. Latest conclusion: ${kept[0].judgment}`
            : "No accepted conclusion for this yet.";
          return (
            <li key={use.use_id} className="rounded-3xl border border-line bg-card p-5">
              <ActionForm action={saveDeclaredUse} className="grid gap-3">
                <input type="hidden" name="use_id" value={use.use_id} />
                <input type="hidden" name="mode" value="edit" />
                <h2 className="font-serif text-2xl capitalize">{use.use_id}</h2>
                <div className="grid gap-2">
                  <Label htmlFor={`desc-${use.use_id}`}>What to look for</Label>
                  <Textarea id={`desc-${use.use_id}`} name="description" defaultValue={use.description} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={`taste-${use.use_id}`}>What to prefer</Label>
                  <Textarea id={`taste-${use.use_id}`} name="taste_profile" defaultValue={use.taste_profile} placeholder="Prefer concrete limits over sweeping claims." />
                </div>
                <p className="text-sm text-ink-soft">From your decisions: {suggestion}</p>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="enabled" defaultChecked={use.enabled} />
                  Include this when suggesting conclusions
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="requires_history" defaultChecked={use.requires_history} />
                  Use only after I have accepted a conclusion
                </label>
                <div>
                  <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
                </div>
              </ActionForm>
            </li>
          );
        })}
      </ul>
      <section className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-serif text-2xl">Add what to look for</h2>
        <ActionForm action={saveDeclaredUse} className="mt-4 grid gap-3">
          <input type="hidden" name="mode" value="add" />
          <div className="grid gap-2">
            <Label htmlFor="new-id">Short name</Label>
            <Input id="new-id" name="use_id" placeholder="teaching" required pattern="[a-z][a-z0-9-]{1,32}" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-desc">What to look for</Label>
            <Textarea id="new-desc" name="description" required placeholder="Prepare a session about human oversight." />
          </div>
          <input type="hidden" name="taste_profile" value="" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="enabled" defaultChecked />
            Include this when suggesting conclusions
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="requires_history" />
            Use only after I have accepted a conclusion
          </label>
          <div>
            <SubmitButton pendingLabel="Adding…">Add</SubmitButton>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
