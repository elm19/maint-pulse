import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, BrainCircuit } from "lucide-react"

import { MachineDetailView } from "@/components/machines/machine-detail-view"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { getMachineFromSupabase } from "@/lib/supabase-data"

export async function generateMetadata(props: PageProps<"/machines/[machineId]">): Promise<Metadata> {
  const { machineId } = await props.params
  const { machine } = await getMachineFromSupabase(machineId)

  return {
    title: machine?.name ?? "Machine not found",
  }
}

export default async function MachineDetailPage(props: PageProps<"/machines/[machineId]">) {
  const { machineId } = await props.params
  const { machine, models } = await getMachineFromSupabase(machineId)

  if (!machine) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Machine detail"
        title={machine.name}
        description="Inspect machine metadata, telemetry, maintenance history, KPIs, and predictive maintenance output from one place."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/machines">
                <ArrowLeft className="size-4" />
                Back to machines
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/machines/${machine.id}/train`}>
                <BrainCircuit className="size-4" />
                Configure model
              </Link>
            </Button>
          </>
        }
      />
      <MachineDetailView machine={machine} models={models} />
    </div>
  )
}
