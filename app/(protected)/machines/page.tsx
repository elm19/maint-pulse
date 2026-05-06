import Link from "next/link"
import { Plus } from "lucide-react"

import { PageHeader } from "@/components/dashboard/page-header"
import { MachineTable } from "@/components/machines/machine-table"
import { Button } from "@/components/ui/button"
import { getAppDataset } from "@/lib/supabase-data"

export const metadata = {
  title: "Fleet machines",
}

export default async function MachinesPage() {
  const { machines } = await getAppDataset()

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Machines"
        title="Fleet machines"
        description="Search, filter, and inspect each asset across telemetry readiness, maintenance activity, and predictive model coverage."
        actions={
          <Button asChild>
            <Link href="/machines/add">
              <Plus className="size-4" />
              Add machine
            </Link>
          </Button>
        }
      />
      <MachineTable machines={machines} />
    </div>
  )
}
