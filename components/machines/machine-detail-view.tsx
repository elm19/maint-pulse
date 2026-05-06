"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleHelp, DatabaseZap, Layers3, Plus, Wrench } from "lucide-react"

import { createClient } from "@/lib/client"
import { SensorChart } from "@/components/charts/sensor-chart"
import { EmptyState } from "@/components/dashboard/empty-state"
import { AddMaintenanceLogForm } from "@/components/forms/add-maintenance-log-form"
import { AddSensorDataForm } from "@/components/forms/add-sensor-data-form"
import { MaintenanceLogTable } from "@/components/machines/maintenance-log-table"
import { PredictionPanel } from "@/components/machines/prediction-panel"
import { MachineStatusBadge } from "@/components/machines/machine-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { getMachineKpis } from "@/lib/kpi-utils"
import type { Machine, MaintenanceLog, PredictiveModel, SensorReading } from "@/lib/types"

type SensorChartMode = "all" | "single"

export function MachineDetailView({
  machine,
  models,
}: {
  machine: Machine
  models: PredictiveModel[]
}) {
  const router = useRouter()
  const [sensorData, setSensorData] = React.useState(machine.sensorData)
  const [maintenanceLogs, setMaintenanceLogs] = React.useState(machine.maintenanceLogs)
  const [showSensorForm, setShowSensorForm] = React.useState(false)
  const [showMaintenanceForm, setShowMaintenanceForm] = React.useState(false)
  const [chartMode, setChartMode] = React.useState<SensorChartMode>("all")
  const [selectedSensorKey, setSelectedSensorKey] = React.useState(machine.sensors[0]?.key ?? "")

  const machineWithLocalState = React.useMemo(
    () => ({
      ...machine,
      sensorData,
      maintenanceLogs,
      lastUpdate: sensorData.length ? sensorData[sensorData.length - 1]?.timestamp ?? machine.lastUpdate : machine.lastUpdate,
    }),
    [machine, maintenanceLogs, sensorData]
  )

  const kpis = getMachineKpis(machineWithLocalState)
  const selectedSensor = machine.sensors.find((sensor) => sensor.key === selectedSensorKey) ?? machine.sensors[0]
  const activeSensorKey = chartMode === "single" ? selectedSensor?.key : undefined

  const onSensorSubmit = async (reading: SensorReading) => {
    const supabase = createClient()
    const payload = machine.sensors.map((sensor) => ({
      machine_id: machine.id,
      sensor_id: sensor.id,
      recorded_at: reading.timestamp,
      value: reading.values[sensor.key],
    }))

    const { error } = await supabase.from("sensor_readings").insert(payload)
    if (error) {
      throw new Error(error.message)
    }

    setSensorData((current) =>
      [...current, reading].sort((a, b) => +new Date(a.timestamp) - +new Date(b.timestamp))
    )
    setShowSensorForm(false)
    router.refresh()
  }

  const onBulkSensorSubmit = async (readings: SensorReading[]) => {
    const supabase = createClient()
    const payload = readings.flatMap((reading) =>
      machine.sensors
        .filter((sensor) => typeof reading.values[sensor.key] === "number")
        .map((sensor) => ({
          machine_id: machine.id,
          sensor_id: sensor.id,
          recorded_at: reading.timestamp,
          value: reading.values[sensor.key],
        }))
    )

    const { error } = await supabase.from("sensor_readings").insert(payload)
    if (error) {
      throw new Error(error.message)
    }

    setSensorData((current) =>
      [...current, ...readings].sort((a, b) => +new Date(a.timestamp) - +new Date(b.timestamp))
    )
    setShowSensorForm(false)
    router.refresh()
  }

  const onMaintenanceSubmit = async (log: MaintenanceLog) => {
    const supabase = createClient()
    const { error } = await supabase.from("maintenance_logs").insert({
      id: log.id,
      machine_id: log.machineId,
      performed_at: log.timestamp,
      type: log.type,
      description: log.description,
      status: log.status,
      downtime_hours: log.downtimeHours,
      technician: log.technician,
    })

    if (error) {
      throw new Error(error.message)
    }

    setMaintenanceLogs((current) =>
      [...current, log].sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    )
    setShowMaintenanceForm(false)
    router.refresh()
  }

  const onBulkMaintenanceSubmit = async (logs: MaintenanceLog[]) => {
    const supabase = createClient()
    const payload = logs.map((log) => ({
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

    setMaintenanceLogs((current) =>
      [...current, ...logs].sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    )
    setShowMaintenanceForm(false)
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="bg-card/80">
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{machine.name}</CardTitle>
                  <MachineStatusBadge status={machine.status} />
                </div>
                <p className="text-sm text-muted-foreground">{machine.code}</p>
                <p className="max-w-3xl whitespace-pre-line text-sm leading-6 text-muted-foreground">{machine.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setShowSensorForm((current) => !current)}>
                  <DatabaseZap className="size-4" />
                  Add sensor data
                </Button>
                <Button onClick={() => setShowMaintenanceForm((current) => !current)}>
                  <Wrench className="size-4" />
                  Add maintenance log
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{machine.location}</Badge>
              {machine.sensors.map((sensor) => (
                <Badge key={sensor.id} variant="outline">
                  {sensor.name}
                </Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {showSensorForm ? (
              <div className="rounded-xl border border-border/70 bg-background/70 p-4">
                <AddSensorDataForm machine={machine} onSubmit={onSensorSubmit} onBulkSubmit={onBulkSensorSubmit} />
              </div>
            ) : null}
            {showMaintenanceForm ? (
              <div className="rounded-xl border border-border/70 bg-background/70 p-4">
                <AddMaintenanceLogForm
                  machineId={machine.id}
                  machineName={machine.name}
                  onSubmit={onMaintenanceSubmit}
                  onBulkSubmit={onBulkMaintenanceSubmit}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader className="py-4">
            <CardTitle className="text-base">KPI snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 pb-4">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="grid min-h-10 grid-cols-[minmax(0,1fr)_auto_1.75rem] items-center gap-3 border-t border-border/70 py-1.5 first:border-t-0"
              >
                <p className="min-w-0 truncate text-sm font-medium">{kpi.label}</p>
                <p className="text-right text-lg font-semibold tabular-nums tracking-tight">{kpi.value}</p>
                {kpi.helpHref ? (
                  <Button asChild variant="ghost" size="icon-xs">
                    <Link href={kpi.helpHref} aria-label={`Learn more about ${kpi.label}`} title={`Learn more about ${kpi.label}`}>
                      <CircleHelp className="size-3.5" />
                    </Link>
                  </Button>
                ) : (
                  <span aria-hidden="true" />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-xl font-semibold">Sensor telemetry</h2>
            <p className="text-sm text-muted-foreground">Adaptive charting based on this machine&apos;s configured sensor set.</p>
          </div>
          {sensorData.length ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex h-8 rounded-lg border border-border bg-background p-0.5">
                <button
                  type="button"
                  onClick={() => setChartMode("all")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors",
                    chartMode === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Layers3 className="size-3.5" />
                  All sensors
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode("single")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors",
                    chartMode === "single" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Single sensor
                </button>
              </div>
              {chartMode === "single" ? (
                <select
                  value={selectedSensor?.key ?? ""}
                  onChange={(event) => setSelectedSensorKey(event.target.value)}
                  className="h-8 rounded-lg border border-border bg-background px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-label="Select sensor to chart"
                >
                  {machine.sensors.map((sensor) => (
                    <option key={sensor.id} value={sensor.key}>
                      {sensor.name}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          ) : null}
        </div>
        {sensorData.length ? (
          <Card className="bg-card/80">
            <CardContent className="py-5">
              <SensorChart machine={machineWithLocalState} sensorKey={activeSensorKey} />
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            title="No sensor data yet"
            description="Telemetry has not been mapped for this machine. You can still stage new sensor values to preview the data entry flow."
            action={
              <Button onClick={() => setShowSensorForm(true)}>
                <Plus className="size-4" />
                Add first sensor reading
              </Button>
            }
          />
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Maintenance logs</h2>
          <p className="text-sm text-muted-foreground">Operational work history with downtime and status tracking.</p>
        </div>
        {maintenanceLogs.length ? (
          <Card className="bg-card/80">
            <CardContent className="py-5">
              <MaintenanceLogTable logs={maintenanceLogs} />
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            title="No maintenance logs recorded"
            description="This machine has no mock intervention history yet. Add a log to preview how the workflow and KPI rollups behave."
            action={
              <Button onClick={() => setShowMaintenanceForm(true)}>
                <Plus className="size-4" />
                Add maintenance log
              </Button>
            }
          />
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Prediction panel</h2>
            <p className="text-sm text-muted-foreground">Switch between available models or jump into configuration when the machine is not ready.</p>
          </div>
          <Button asChild variant="outline">
            <Link href={`/machines/${machine.id}/train`}>Open training setup</Link>
          </Button>
        </div>
        <PredictionPanel machine={machineWithLocalState} models={models} />
      </section>
    </div>
  )
}
