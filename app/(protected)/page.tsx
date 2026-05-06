import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { getAppDataset } from "@/lib/supabase-data"
import { createClient } from "@/lib/server"

export const metadata = {
  title: "Dashboard",
}

export default async function ProtectedPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const dataset = await getAppDataset()

  return (
    <DashboardOverview
      userEmail={data?.claims?.email ?? "operator@pulsemaint.ai"}
      machines={dataset.machines}
      models={dataset.models}
      recentMaintenance={dataset.recentMaintenance}
      recentPredictions={dataset.recentPredictions}
    />
  )
}
