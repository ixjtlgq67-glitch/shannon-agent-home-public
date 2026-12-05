import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthFrame } from "@/components/auth-frame";
import { signUp } from "@/lib/actions";
import { isSupabaseConfigured } from "@/lib/config";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const demo = !isSupabaseConfigured();
  return (
    <AuthFrame
      title="Open a register in your name"
      lede="Shannon sends a confirmation link. Open it, and the library is yours. The judgments you accept stay after you sign out."
      alternate={{ href: "/login", label: "I already have a register" }}
    >
      {params.error ? (
        <p role="alert" className="mb-4 text-sm text-seal">
          {params.error}
        </p>
      ) : null}
      <ActionForm action={signUp} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="name">Name that will sign decisions</Label>
          <Input id="name" name="name" autoComplete="name" required minLength={2} placeholder="Qi Liu" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <SubmitButton pendingLabel="Sending the note…">Create the register</SubmitButton>
      </ActionForm>
      <p className="mt-4 text-sm text-ink-soft">
        {demo
          ? "No mail server is configured here. The confirmation note stays in the local inbox."
          : "Open the confirmation email before this account can sign in. The link brings you back to this site."}{" "}
        <Link className="underline" href="/help">
          How verification works
        </Link>
      </p>
    </AuthFrame>
  );
}
