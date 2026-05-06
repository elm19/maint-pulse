import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/sign-up-form"

export const metadata = {
  title: "Create workspace",
}

export default function Page() {
  return (
    <AuthShell
      title="Create your operations workspace"
      description="Keep the existing auth flow, just with a more polished control-room feel."
    >
      <div className="w-full">
        <SignUpForm />
      </div>
    </AuthShell>
  )
}
