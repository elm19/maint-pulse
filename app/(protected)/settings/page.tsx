import { PageHeader } from "@/components/dashboard/page-header"
import { SettingsView } from "@/components/settings/settings-view"
import { getCurrentProfile } from "@/lib/profile"
import { redirect } from "next/navigation"

export const metadata = {
  title: "Profile and workspace settings",
}

export default async function SettingsPage() {
  const profile = await getCurrentProfile()

  if (!profile) {
    redirect("/auth/login")
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Settings"
        title="Profile and workspace settings"
        description="Manage your profile, notification preferences, theme behavior, and account status from one place."
      />
      <SettingsView profile={profile} />
    </div>
  )
}
