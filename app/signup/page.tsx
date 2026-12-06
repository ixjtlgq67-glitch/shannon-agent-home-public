import { AuthFrame } from "@/components/auth-frame";
import { SignUpForm } from "@/components/signup-form";
import { isSupabaseConfigured } from "@/lib/config";

export default function SignUpPage() {
  const demo = !isSupabaseConfigured();
  return (
    <AuthFrame
      title="Open a register in your name"
      lede="Choose a password and type it again. Shannon then emails a 6-digit code. The link in that message still works, and the code works even if something else opens the link first."
      alternate={{ href: "/login", label: "I already have a register" }}
    >
      <SignUpForm demo={demo} />
    </AuthFrame>
  );
}
