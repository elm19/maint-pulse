import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { TrainingLossChart } from "@/components/charts/training-loss-chart"
import { PageHeader } from "@/components/dashboard/page-header"
import { ModelMetricsCard } from "@/components/models/model-metrics-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getModelFamilyByName } from "@/lib/model-families"
import { getModelFromSupabase } from "@/lib/supabase-data"

export async function generateMetadata(props: PageProps<"/models/[modelId]">): Promise<Metadata> {
  const { modelId } = await props.params
  const { model } = await getModelFromSupabase(modelId)

  return {
    title: model?.name ?? "Model not found",
  }
}

export default async function ModelDetailPage(props: PageProps<"/models/[modelId]">) {
  const { modelId } = await props.params
  const { model, machine } = await getModelFromSupabase(modelId)

  if (!model) {
    notFound()
  }

  const family = getModelFamilyByName(model.family)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Model detail"
        title={model.name}
        description="Inspect model lineage, training configuration, metrics, and recent predictive output."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/ai-lab">Back to AI Lab</Link>
            </Button>
            {machine ? (
              <Button asChild>
                <Link href={`/machines/${machine.id}`}>Open machine</Link>
              </Button>
            ) : null}
          </>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {model.metrics.map((metric) => (
          <ModelMetricsCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Associated machine</p>
              <p className="mt-2 text-lg font-semibold">{machine?.name ?? "Unknown machine"}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Base model family</p>
              {family ? (
                <Link href={`/ai-lab/families/${family.id}`} className="mt-2 inline-flex text-lg font-semibold text-primary">
                  {family.name}
                </Link>
              ) : (
                <p className="mt-2 text-lg font-semibold">{model.family}</p>
              )}
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Status</p>
              <div className="mt-2">
                <Badge variant="outline">{model.status}</Badge>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Prediction type</p>
              <p className="mt-2 text-lg font-semibold">{model.predictionType.replaceAll("_", " ")}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Dataset</p>
              <p className="mt-2 text-lg font-semibold">{model.datasetName}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Train/test split</p>
              <p className="mt-2 text-lg font-semibold">{model.trainTestSplit}% / {100 - model.trainTestSplit}%</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4 md:col-span-2">
              <p className="text-sm text-muted-foreground">Mapped sensors</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {model.mappedSensors.map((sensor) => (
                  <Badge key={sensor} variant="outline">
                    {sensor}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Training vs validation loss</CardTitle>
          </CardHeader>
          <CardContent>
            {model.trainingLoss.length ? (
              <TrainingLossChart data={model.trainingLoss} />
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-sm text-muted-foreground">
                Loss history will appear once this model completes a training run.
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Recent predictions</h2>
          <p className="text-sm text-muted-foreground">Latest mock results generated by this model.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {model.recentPredictions.length ? (
            model.recentPredictions.map((prediction) => (
              <Card key={prediction.id} className="bg-card/80">
                <CardContent className="space-y-3 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Badge variant="info">{Math.round(prediction.confidence * 100)}% confidence</Badge>
                    <span className="text-sm text-muted-foreground">
                      {new Date(prediction.timestamp).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{prediction.summary}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="bg-card/80">
              <CardContent className="py-8 text-sm text-muted-foreground">
                No predictions have been recorded for this model yet.
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  )
}
