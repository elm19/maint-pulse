"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, CalendarClock, Database, Factory, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { getModelFamilyByName, modelFamilies } from "@/lib/model-families"
import type { Machine, ModelStatus, PredictiveModel } from "@/lib/types"

const modelStatusVariant = {
  deployed: "success",
  trained: "info",
  training: "warning",
  draft: "outline",
  failed: "danger",
} as const

const statusFilters: Array<ModelStatus | "all"> = ["all", "deployed", "trained", "training", "draft", "failed"]

export function TrainedModelList({
  models,
  machines,
}: {
  models: PredictiveModel[]
  machines: Machine[]
}) {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<ModelStatus | "all">("all")
  const [familyId, setFamilyId] = React.useState("all")
  const [machineId, setMachineId] = React.useState("all")

  const machineById = React.useMemo(() => new Map(machines.map((machine) => [machine.id, machine])), [machines])

  const filtered = models.filter((model) => {
    const machine = machineById.get(model.machineId)
    const family = getModelFamilyByName(model.family)
    const normalizedQuery = query.toLowerCase()
    const matchesQuery =
      model.name.toLowerCase().includes(normalizedQuery) ||
      model.datasetName.toLowerCase().includes(normalizedQuery) ||
      model.family.toLowerCase().includes(normalizedQuery) ||
      (machine?.name.toLowerCase().includes(normalizedQuery) ?? false) ||
      (machine?.code.toLowerCase().includes(normalizedQuery) ?? false)
    const matchesStatus = status === "all" || model.status === status
    const matchesFamily = familyId === "all" || family?.id === familyId
    const matchesMachine = machineId === "all" || model.machineId === machineId

    return matchesQuery && matchesStatus && matchesFamily && matchesMachine
  })

  return (
    <div className="space-y-4">
      <div className="grid gap-3 xl:grid-cols-[minmax(16rem,1fr)_auto_auto_auto] xl:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search models, machines, datasets, or families"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select
          value={familyId}
          onChange={(event) => setFamilyId(event.target.value)}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          aria-label="Filter by model family"
        >
          <option value="all">All families</option>
          {modelFamilies.map((family) => (
            <option key={family.id} value={family.id}>
              {family.shortName}
            </option>
          ))}
        </select>
        <select
          value={machineId}
          onChange={(event) => setMachineId(event.target.value)}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          aria-label="Filter by machine"
        >
          <option value="all">All machines</option>
          {machines.map((machine) => (
            <option key={machine.id} value={machine.id}>
              {machine.name}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatus(filter)}
              className={`rounded-lg border px-3 py-1.5 text-sm capitalize ${
                status === filter ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"
              }`}
            >
              {filter.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((model) => {
          const machine = machineById.get(model.machineId)
          const family = getModelFamilyByName(model.family)

          return (
            <article key={model.id} className="rounded-xl border border-border/70 bg-card/80 p-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/models/${model.id}`} className="text-lg font-semibold text-foreground hover:text-primary">
                      {model.name}
                    </Link>
                    <Badge variant={modelStatusVariant[model.status]}>{model.status}</Badge>
                    <Badge variant="outline">{model.predictionType.replaceAll("_", " ")}</Badge>
                  </div>
                  <div className="grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
                    <div className="inline-flex min-w-0 items-center gap-2">
                      <Factory className="size-4 shrink-0" />
                      <span className="truncate">{machine ? `${machine.name} (${machine.code})` : "Unknown machine"}</span>
                    </div>
                    <div className="inline-flex min-w-0 items-center gap-2">
                      <Database className="size-4 shrink-0" />
                      <span className="truncate">{model.datasetName}</span>
                    </div>
                    <div className="inline-flex min-w-0 items-center gap-2">
                      <CalendarClock className="size-4 shrink-0" />
                      <span className="truncate">
                        {model.lastTrainedAt
                          ? new Date(model.lastTrainedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                          : "Not trained yet"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {family ? (
                      <Link href={`/ai-lab/families/${family.id}`}>
                        <Badge variant="outline">{family.name}</Badge>
                      </Link>
                    ) : (
                      <Badge variant="outline">{model.family}</Badge>
                    )}
                    {model.mappedSensors.slice(0, 4).map((sensor) => (
                      <Badge key={sensor} variant="outline">
                        {sensor}
                      </Badge>
                    ))}
                    {model.mappedSensors.length > 4 ? (
                      <Badge variant="outline">+{model.mappedSensors.length - 4} sensors</Badge>
                    ) : null}
                  </div>
                </div>
                <Link href={`/models/${model.id}`} className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-primary">
                  View model
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 bg-card/70 p-8 text-center text-sm text-muted-foreground">
          No trained models match the current filters.
        </div>
      ) : null}
    </div>
  )
}
