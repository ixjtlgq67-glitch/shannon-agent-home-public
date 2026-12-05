import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthFrame } from "@/components/auth-frame";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePassword } from "@/lib/actions";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const params = await searchParams;
  const token = params.token ?? "";
  return (
    <AuthFrame
      title="Choose a new password"
      lede="Use at least 8 characters. Then sign in with it."
      alternate={{ href: "/forgot", label: "The link expired" }}
    >
      <ActionForm action={updatePassword} className="grid gap-4">
        {token ? <input type="hidden" name="token" value={token} /> : null}
        <div className="grid gap-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <SubmitButton pendingLabel="Saving…">Save the password</SubmitButton>
      </ActionForm>
    </AuthFrame>
  );
}
