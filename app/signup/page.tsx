import { AuthFrame } from "@/components/auth-frame";
import { SignUpForm } from "@/components/signup-form";
import { isSupabaseConfigured } from "@/lib/config";

export default function SignUpPage() {
  const demo = !isSupabaseConfigured();
  return (
    <AuthFrame
      title="Create account"
      lede="Type your password twice. Shannon emails a 6-digit code. Type the code on the next page. The link in the email also works, unless something else opens it first."
      alternate={{ href: "/login", label: "Sign in" }}
    >
      <SignUpForm demo={demo} />
    </AuthFrame>
  );
}
