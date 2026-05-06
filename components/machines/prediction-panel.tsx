"use client"

import * as React from "react"
import Link from "next/link"
import { Bot, BrainCircuit, CalendarClock, Gauge, Sparkles } from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Machine, PredictiveModel } from "@/lib/types"

const toneByStatus = {
  healthy: "success",
  observe: "warning",
  service_soon: "danger",
} as const

export function PredictionPanel({
  machine,
  models,
}: {
  machine: Machine
  models: PredictiveModel[]
}) {
  const [selectedModelId, setSelectedModelId] = React.useState(machine.selectedModelId ?? models[0]?.id ?? "")
  const selectedModel = models.find((model) => model.id === selectedModelId) ?? null

  if (!models.length || !selectedModel || !machine.latestPrediction) {
    return (
      <EmptyState
        title="No predictive model configured yet"
        description="This machine is ready for sensor mapping and training setup. Once a model is configured, its predictions and confidence will appear here."
        icon={<Bot className="size-5 text-primary" />}
        action={
          <Button asChild>
            <Link href={`/protected/machines/${machine.id}/train`}>Configure Model</Link>
          </Button>
        }
      />
    )
  }

  return (
    <Card className="bg-card/80">
      <CardHeader className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Predictive maintenance</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Model-backed health forecast and service estimate.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {models.map((model) => (
              <Button
                key={model.id}
                variant={model.id === selectedModelId ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedModelId(model.id)}
              >
                {model.family}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-xl border border-border/70 bg-background/70 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Selected model</p>
                <h3 className="mt-1 text-xl font-semibold">{selectedModel.name}</h3>
              </div>
              <Badge variant={toneByStatus[machine.latestPrediction.status]}>{machine.latestPrediction.result}</Badge>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border/70 bg-card p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Sparkles className="size-4 text-primary" />
                  <span className="text-sm">Confidence</span>
                </div>
                <p className="mt-3 text-2xl font-semibold">{Math.round(machine.latestPrediction.confidence * 100)}%</p>
              </div>
              <div className="rounded-lg border border-border/70 bg-card p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Gauge className="size-4 text-primary" />
                  <span className="text-sm">Remaining useful life</span>
                </div>
                <p className="mt-3 text-2xl font-semibold">
                  {machine.latestPrediction.remainingUsefulLifeHours
                    ? `${machine.latestPrediction.remainingUsefulLifeHours} h`
                    : "N/A"}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-card p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarClock className="size-4 text-primary" />
                  <span className="text-sm">Next maintenance estimate</span>
                </div>
                <p className="mt-3 text-lg font-semibold">
                  {machine.latestPrediction.nextMaintenanceDate
                    ? new Date(machine.latestPrediction.nextMaintenanceDate).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                    : "Not available"}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-card p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <BrainCircuit className="size-4 text-primary" />
                  <span className="text-sm">Model status</span>
                </div>
                <p className="mt-3 text-lg font-semibold capitalize">{selectedModel.status}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/70 p-5">
            <p className="text-sm text-muted-foreground">Last prediction</p>
            <p className="mt-2 text-lg font-semibold">
              {new Date(machine.latestPrediction.lastPredictionDate).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
            </p>
            <div className="mt-5 space-y-3">
              {selectedModel.metrics.slice(0, 3).map((metric) => (
                <div key={metric.label} className="flex items-center justify-between rounded-lg border border-border/70 bg-card p-3">
                  <span className="text-sm text-muted-foreground">{metric.label}</span>
                  <span className="text-sm font-semibold">{metric.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href={`/protected/machines/${machine.id}/train`}>Configure Model</Link>
              </Button>
              <Button asChild>
                <Link href={`/protected/models/${selectedModel.id}`}>View Model</Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
