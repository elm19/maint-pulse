import { PageHeader } from "@/components/dashboard/page-header"
import { MaintenanceLogsView } from "@/components/maintenance/maintenance-logs-view"
import { getAppDataset } from "@/lib/supabase-data"

export const metadata = {
  title: "Maintenance logs",
}

export default async function MaintenancePage() {
  const { machines } = await getAppDataset()

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Maintenance"
        title="Maintenance logs"
        description="Review fleet-wide interventions, downtime, technicians, and maintenance status across every machine."
      />
      <MaintenanceLogsView machines={machines} />
    </div>
  )
}
