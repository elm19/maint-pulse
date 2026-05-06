import { AuthShell } from "@/components/auth/auth-shell"
import { ForgotPasswordForm } from "@/components/forgot-password-form"

export const metadata = {
  title: "Recover account access",
}

export default function Page() {
  return (
    <AuthShell
      title="Recover account access"
      description="Send a reset link and get back into the maintenance workspace."
    >
      <div className="w-full">
        <ForgotPasswordForm />
      </div>
    </AuthShell>
  )
}
