import Link from "next/link"
import { ArrowRight, Cpu } from "lucide-react"

import { PageHeader } from "@/components/dashboard/page-header"
import { TrainedModelList } from "@/components/models/trained-model-list"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { modelFamilies } from "@/lib/model-families"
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
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Model families</h2>
          <p className="text-sm text-muted-foreground">
            Reusable architectures for remaining useful life prediction. Each family can be trained per machine with that machine&apos;s sensors and window size.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modelFamilies.map((family) => (
            <Card key={family.id} className="h-full bg-card/80">
              <CardHeader className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-xl border border-primary/20 bg-primary/10 p-3 text-primary">
                    <Cpu className="size-5" />
                  </div>
                  <Badge variant="outline">{family.category}</Badge>
                </div>
                <div>
                  <CardTitle>{family.name}</CardTitle>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{family.summary}</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">RUL</Badge>
                  <Badge variant="outline">confidence</Badge>
                  <Badge variant="outline">{family.windowing.includes("fixed") ? "fixed window" : "window features"}</Badge>
                </div>
                <Link href={`/ai-lab/families/${family.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                  Open architecture
                  <ArrowRight className="size-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Trained machine models</h2>
          <p className="text-sm text-muted-foreground">
            Final trained instances attached to machines. These use one of the families above, plus a machine-specific sensor set, dataset, and configuration.
          </p>
        </div>
        <TrainedModelList models={models} machines={machines} />
      </section>
    </div>
  )
}
