import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { getCurrentProfile } from "@/lib/profile"

export const metadata: Metadata = {
  title: "Dashboard",
}

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const profile = await getCurrentProfile()

  if (!profile) {
    redirect("/auth/login")
  }

  return <DashboardLayout userEmail={profile.email} username={profile.username}>{children}</DashboardLayout>
}
