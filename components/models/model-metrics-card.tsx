import { Card, CardContent } from "@/components/ui/card"
import type { ModelMetric } from "@/lib/types"

export function ModelMetricsCard({ metric }: { metric: ModelMetric }) {
  return (
    <Card className="bg-card/80">
      <CardContent className="space-y-2 py-5">
        <p className="text-sm text-muted-foreground">{metric.label}</p>
        <p className="text-2xl font-semibold tracking-tight">{metric.value}</p>
      </CardContent>
    </Card>
  )
}
