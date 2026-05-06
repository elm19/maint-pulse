import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getModelFamilyByName } from "@/lib/model-families"
import type { PredictiveModel } from "@/lib/types"

const modelStatusVariant = {
  deployed: "success",
  trained: "info",
  training: "warning",
  draft: "outline",
  failed: "danger",
} as const

export function ModelCard({
  model,
  machineName,
}: {
  model: PredictiveModel
  machineName: string
}) {
  const family = getModelFamilyByName(model.family)

  return (
    <Card className="h-full bg-card/80">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{model.name}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{machineName}</p>
          </div>
          <Badge variant={modelStatusVariant[model.status]}>{model.status}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {family ? (
            <Link href={`/ai-lab/families/${family.id}`}>
              <Badge variant="outline">{family.shortName}</Badge>
            </Link>
          ) : (
            <Badge variant="outline">{model.family}</Badge>
          )}
          <Badge variant="outline">{model.predictionType.replaceAll("_", " ")}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Dataset</p>
            <p className="mt-1 text-foreground">{model.datasetName}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Last trained</p>
            <p className="mt-1 text-foreground">
              {model.lastTrainedAt
                ? new Date(model.lastTrainedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                : "Not trained yet"}
            </p>
          </div>
        </div>
        <Link href={`/models/${model.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-primary">
          View model
          <ArrowRight className="size-4" />
        </Link>
      </CardContent>
    </Card>
  )
}
