import { AuthShell } from "@/components/auth/auth-shell"
import { UpdatePasswordForm } from "@/components/update-password-form"

export default function Page() {
  return (
    <AuthShell
      title="Set a new password"
      description="Finish the recovery flow and return to the dashboard."
    >
      <div className="w-full">
        <UpdatePasswordForm />
      </div>
    </AuthShell>
  )
}
