import { BrainCircuit } from "lucide-react"

import { ModelCard } from "@/components/models/model-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { getAppDataset } from "@/lib/supabase-data"

export const metadata = {
  title: "Model registry",
}

export default async function AiLabPage() {
  const { machines, models } = await getAppDataset()

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="AI Lab"
        title="Model registry"
        description="Browse all trained, training, failed, draft, and deployed predictive maintenance models across the fleet."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {models.map((model) => (
          <ModelCard
            key={model.id}
            model={model}
            machineName={machines.find((machine) => machine.id === model.machineId)?.name ?? "Unknown machine"}
          />
        ))}
      </div>
      <div className="rounded-xl border border-border/70 bg-card/80 p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl border border-primary/20 bg-primary/10 p-3 text-primary">
            <BrainCircuit className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Current scope</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              The model registry now reads from Supabase. Training itself is still a mocked UX flow, but the same pages are ready to sit on top of real jobs and experiment tracking later.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
