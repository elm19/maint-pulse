import { AuthShell } from "@/components/auth/auth-shell"
import { LoginForm } from "@/components/login-form"

export const metadata = {
  title: "Sign in",
}

export default function Page() {
  return (
    <AuthShell
      title="Sign in to your workspace"
      description="Access fleet health, maintenance workflows, and model operations from one industrial dashboard."
    >
      <div className="w-full">
        <LoginForm />
      </div>
    </AuthShell>
  )
}
