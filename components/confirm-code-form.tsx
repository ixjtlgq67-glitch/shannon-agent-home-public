"use client";

import { useActionState } from "react";
import { verifySignupCode, type FormState } from "@/lib/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/action-form";

export function ConfirmCodeForm({ email }: { email: string }) {
  const [state, action] = useActionState(verifySignupCode, { error: "" } satisfies FormState);
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={email} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="code">Confirmation code</Label>
        <Input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          minLength={6}
          maxLength={6}
          pattern="[0-9]{6}"
          placeholder="000000"
          aria-describedby={state.error ? "code-error" : undefined}
        />
        {state.error ? (
          <p id="code-error" role="alert" className="text-sm text-seal">
            {state.error}
          </p>
        ) : null}
      </div>
      <SubmitButton pendingLabel="Checking the code…">Confirm with the code</SubmitButton>
    </form>
  );
}
