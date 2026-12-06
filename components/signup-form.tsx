"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useActionState } from "react";
import { resendConfirmation, signUp, type FormState } from "@/lib/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/action-form";

export function SignUpForm({ demo }: { demo: boolean }) {
  const [state, action] = useActionState(signUp, { error: "" } satisfies FormState);
  const [mismatch, setMismatch] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");
    if (password !== confirm) {
      event.preventDefault();
      setMismatch("Those passwords do not match.");
      return;
    }
    setMismatch("");
  }

  const shownMismatch = mismatch || (state.code === "mismatch" ? state.error : "");

  return (
    <>
      <form action={action} onSubmit={onSubmit} className="grid gap-4">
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
        <div className="grid gap-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            aria-invalid={shownMismatch ? true : undefined}
            aria-describedby={shownMismatch ? "confirm-error" : undefined}
          />
          {shownMismatch ? (
            <p id="confirm-error" role="alert" className="text-sm text-seal">
              {shownMismatch}
            </p>
          ) : null}
        </div>
        {state.code === "exists" ? (
          <p role="alert" className="text-sm text-seal">
            This email already has a Shannon account. <Link className="underline" href="/login">Sign in</Link>, or{" "}
            <Link className="underline" href="/forgot-password">reset your password</Link>.
          </p>
        ) : null}
        {state.error && state.code !== "mismatch" && state.code !== "exists" ? (
          <p role="alert" className="text-sm text-seal">
            {state.error}
          </p>
        ) : null}
        <SubmitButton pendingLabel="Sending the note…">Create the register</SubmitButton>
      </form>
      {state.code === "unconfirmed" ? (
        <form action={resendConfirmation} className="mt-4 grid gap-3">
          <p role="status" className="text-sm">
            This email is waiting for a confirmation code. Resend the code, then type it on the next screen. A second account was not opened.{" "}
            <Link className="underline" href="/check-email">
              I already have a code
            </Link>
            .
          </p>
          <button type="submit" className="inline-flex min-h-11 w-fit items-center rounded-full border border-line bg-card px-4 text-sm">
            Resend code
          </button>
        </form>
      ) : null}
      <p className="mt-4 text-sm text-ink-soft">
        {demo
          ? "No mail server is configured here. The confirmation code and link stay in the local inbox."
          : "Type the 6-digit code from the email, or open the link. The code still works if a mail scanner opens the link first."}{" "}
        <Link className="underline" href="/help">
          How verification works
        </Link>
      </p>
    </>
  );
}
