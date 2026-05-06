import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/dashboard/page-header"
import { TrainingWizard } from "@/components/forms/training-wizard"
import { getMachineFromSupabase } from "@/lib/supabase-data"

export async function generateMetadata(props: PageProps<"/machines/[machineId]/train">): Promise<Metadata> {
  const { machineId } = await props.params
  const { machine } = await getMachineFromSupabase(machineId)

  return {
    title: machine ? `Training setup for ${machine.name}` : "Training setup",
  }
}

export default async function MachineTrainingPage(props: PageProps<"/machines/[machineId]/train">) {
  const { machineId } = await props.params
  const { machine } = await getMachineFromSupabase(machineId)

  if (!machine) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Model training"
        title={`Training setup for ${machine.name}`}
        description="Step through dataset preparation, sensor mapping, model family selection, and mocked training results."
      />
      <TrainingWizard machine={machine} />
    </div>
  )
}
