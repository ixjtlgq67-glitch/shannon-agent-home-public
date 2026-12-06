import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthFrame } from "@/components/auth-frame";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/actions";

export default function ForgotPage() {
  return (
    <AuthFrame
      title="Reset password"
      lede="Shannon emails a link if this address has an account. The page does not say whether the address is already here."
      alternate={{ href: "/login", label: "Back to sign in" }}
    >
      <ActionForm action={requestPasswordReset} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <SubmitButton pendingLabel="Sending…">Send the reset link</SubmitButton>
      </ActionForm>
    </AuthFrame>
  );
}
