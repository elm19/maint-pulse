"use client"

import * as React from "react"
import Link from "next/link"
import { Clock, Factory, Plus, Wrench } from "lucide-react"

import { AddMaintenanceLogForm } from "@/components/forms/add-maintenance-log-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/client"
import { cn } from "@/lib/utils"
import type { Machine, MaintenanceLog, MaintenanceType } from "@/lib/types"

type MaintenanceLogWithMachine = MaintenanceLog & {
  machineName: string
  machineCode: string
  machineLocation: string
}

const typeStyles: Record<MaintenanceType, string> = {
  inspection: "border-sky-300/60 bg-gradient-to-r from-sky-500/15 via-card to-card",
  preventive: "border-emerald-300/60 bg-gradient-to-r from-emerald-500/15 via-card to-card",
  corrective: "border-rose-300/70 bg-gradient-to-r from-rose-500/15 via-card to-card",
  calibration: "border-violet-300/60 bg-gradient-to-r from-violet-500/15 via-card to-card",
  lubrication: "border-amber-300/70 bg-gradient-to-r from-amber-500/15 via-card to-card",
}

const typeDotStyles: Record<MaintenanceType, string> = {
  inspection: "bg-sky-500",
  preventive: "bg-emerald-500",
  corrective: "bg-rose-500",
  calibration: "bg-violet-500",
  lubrication: "bg-amber-500",
}

const statusVariant = {
  solved: "success",
  pending: "warning",
  in_progress: "info",
} as const

function normalizeLog(log: MaintenanceLog, machine: Machine): MaintenanceLogWithMachine {
  return {
    ...log,
    machineName: machine.name,
    machineCode: machine.code,
    machineLocation: machine.location,
  }
}

export function MaintenanceLogsView({ machines }: { machines: Machine[] }) {
  const [selectedMachineId, setSelectedMachineId] = React.useState(machines[0]?.id ?? "")
  const [logs, setLogs] = React.useState<MaintenanceLogWithMachine[]>(
    machines
      .flatMap((machine) => machine.maintenanceLogs.map((log) => normalizeLog(log, machine)))
      .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
  )
  const [showForm, setShowForm] = React.useState(false)

  const selectedMachine = machines.find((machine) => machine.id === selectedMachineId) ?? machines[0]

  const insertLogs = async (newLogs: MaintenanceLog[]) => {
    const supabase = createClient()
    const payload = newLogs.map((log) => ({
      id: log.id,
      machine_id: log.machineId,
      performed_at: log.timestamp,
      type: log.type,
      description: log.description,
      status: log.status,
      downtime_hours: log.downtimeHours,
      technician: log.technician,
    }))

    const { error } = await supabase.from("maintenance_logs").insert(payload)
    if (error) {
      throw new Error(error.message)
    }

    if (!selectedMachine) return

    setLogs((current) =>
      [...newLogs.map((log) => normalizeLog(log, selectedMachine)), ...current].sort(
        (a, b) => +new Date(b.timestamp) - +new Date(a.timestamp)
      )
    )
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <Card className="bg-card/80">
        <CardHeader className="gap-4 md:flex md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Add maintenance log</CardTitle>
            <p className="text-sm text-muted-foreground">Choose the machine, then record the intervention details.</p>
          </div>
          <Button onClick={() => setShowForm((current) => !current)}>
            <Plus className="size-4" />
            New log
          </Button>
        </CardHeader>
        {showForm ? (
          <CardContent className="space-y-4">
            <div className="max-w-xl space-y-2">
              <label htmlFor="maintenance-machine" className="text-sm font-medium">
                Machine
              </label>
              <select
                id="maintenance-machine"
                value={selectedMachine?.id ?? ""}
                onChange={(event) => setSelectedMachineId(event.target.value)}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              >
                {machines.map((machine) => (
                  <option key={machine.id} value={machine.id}>
                    {machine.name} - {machine.code}
                  </option>
                ))}
              </select>
            </div>
            {selectedMachine ? (
              <div className="rounded-xl border border-border/70 bg-background/70 p-4">
                <AddMaintenanceLogForm
                  machineId={selectedMachine.id}
                  machineName={selectedMachine.name}
                  onSubmit={(log) => insertLogs([log])}
                  onBulkSubmit={insertLogs}
                />
              </div>
            ) : null}
          </CardContent>
        ) : null}
      </Card>

      <section className="space-y-3">
        {logs.map((log) => (
          <article key={log.id} className={cn("rounded-xl border p-4 shadow-sm", typeStyles[log.type])}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("size-2.5 rounded-full", typeDotStyles[log.type])} />
                  <Badge variant="outline" className="capitalize">
                    {log.type.replace("_", " ")}
                  </Badge>
                  <Badge variant={statusVariant[log.status]}>{log.status.replace("_", " ")}</Badge>
                  <span className="text-sm text-muted-foreground">{log.downtimeHours.toFixed(1)} h downtime</span>
                </div>
                <div>
                  <Link href={`/machines/${log.machineId}`} className="inline-flex items-center gap-2 font-semibold text-foreground hover:text-primary">
                    <Factory className="size-4" />
                    {log.machineName}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {log.machineCode} - {log.machineLocation}
                  </p>
                </div>
                <p className="max-w-4xl text-sm leading-6 text-muted-foreground">{log.description}</p>
              </div>
              <div className="shrink-0 space-y-2 text-sm text-muted-foreground lg:text-right">
                <p className="inline-flex items-center gap-2 lg:justify-end">
                  <Clock className="size-4" />
                  {new Date(log.timestamp).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                </p>
                <p className="inline-flex items-center gap-2 lg:justify-end">
                  <Wrench className="size-4" />
                  {log.technician}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
