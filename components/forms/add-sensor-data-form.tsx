"use client"

import * as React from "react"

import { useToast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Machine, SensorReading } from "@/lib/types"

export function AddSensorDataForm({
  machine,
  onSubmit,
  onBulkSubmit,
}: {
  machine: Machine
  onSubmit: (reading: SensorReading) => Promise<void>
  onBulkSubmit: (readings: SensorReading[]) => Promise<void>
}) {
  const { toast } = useToast()
  const [mode, setMode] = React.useState<"manual" | "json">("manual")
  const [timestamp, setTimestamp] = React.useState("2026-05-05T12:30")
  const [values, setValues] = React.useState<Record<string, string>>(
    Object.fromEntries(machine.sensors.map((sensor) => [sensor.key, ""]))
  )
  const [jsonPayload, setJsonPayload] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const sensorJsonExample = React.useMemo(
    () =>
      JSON.stringify(
        {
          machineId: machine.id,
          entries: [
            {
              timestamp: "2026-05-06T08:00:00Z",
              values: Object.fromEntries(machine.sensors.map((sensor, index) => [sensor.key, index + 1])),
            },
          ],
        },
        null,
        2
      ),
    [machine.id, machine.sensors]
  )

  const readJsonFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setJsonPayload(await file.text())
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (mode === "json") {
      await submitJson()
      return
    }

    const reading: SensorReading = {
      timestamp: new Date(timestamp).toISOString(),
      values: Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, Number.parseFloat(value || "0")])
      ),
    }
    setIsSubmitting(true)
    try {
      await onSubmit(reading)
      toast({
        title: "Sensor reading added",
        description: `Telemetry was saved for ${machine.name}.`,
      })
      setValues(Object.fromEntries(machine.sensors.map((sensor) => [sensor.key, ""])))
    } catch (error) {
      toast({
        title: "Could not save sensor reading",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        tone: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitJson = async () => {
    setIsSubmitting(true)
    try {
      const parsed = JSON.parse(jsonPayload) as {
        entries?: Array<{ timestamp: string; values: Record<string, number> }>
      }

      if (!Array.isArray(parsed.entries) || parsed.entries.length === 0) {
        throw new Error("JSON must include a non-empty entries array.")
      }

      const normalized = parsed.entries.map((entry) => {
        if (!entry.timestamp || typeof entry.values !== "object" || !entry.values) {
          throw new Error("Each entry must include timestamp and values.")
        }

        const allowedKeys = new Set(machine.sensors.map((sensor) => sensor.key))
        const filteredValues = Object.fromEntries(
          Object.entries(entry.values)
            .filter(([key, value]) => allowedKeys.has(key) && Number.isFinite(Number(value)))
            .map(([key, value]) => [key, Number(value)])
        )

        if (!Object.keys(filteredValues).length) {
          throw new Error("Each sensor entry must include at least one recognized sensor key.")
        }

        return {
          timestamp: new Date(entry.timestamp).toISOString(),
          values: filteredValues,
        }
      })

      await onBulkSubmit(normalized)
      toast({
        title: "Sensor batch imported",
        description: `${normalized.length} timestamped reading sets were saved for ${machine.name}.`,
      })
      setJsonPayload("")
    } catch (error) {
      toast({
        title: "Could not import sensor JSON",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        tone: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={mode === "manual" ? "default" : "outline"} size="sm" onClick={() => setMode("manual")}>
          Single entry
        </Button>
        <Button type="button" variant={mode === "json" ? "default" : "outline"} size="sm" onClick={() => setMode("json")}>
          JSON import
        </Button>
      </div>

      {mode === "manual" ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="timestamp">Timestamp</Label>
            <Input id="timestamp" type="datetime-local" value={timestamp} onChange={(event) => setTimestamp(event.target.value)} required />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {machine.sensors.map((sensor) => (
              <div key={sensor.id} className="space-y-2">
                <Label htmlFor={sensor.key}>{sensor.name}</Label>
                <Input
                  id={sensor.key}
                  inputMode="decimal"
                  value={values[sensor.key]}
                  onChange={(event) => setValues((current) => ({ ...current, [sensor.key]: event.target.value }))}
                  placeholder="0.0"
                  required
                />
              </div>
            ))}
          </div>
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Add sensor data"}
          </Button>
        </>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sensor-json-file">JSON file</Label>
            <Input id="sensor-json-file" type="file" accept=".json,application/json" onChange={readJsonFile} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sensor-json-payload">JSON payload</Label>
            <Textarea
              id="sensor-json-payload"
              value={jsonPayload}
              onChange={(event) => setJsonPayload(event.target.value)}
              className="min-h-56 font-mono text-xs"
              placeholder={sensorJsonExample}
            />
          </div>
          <div className="rounded-xl border border-dashed border-border/70 bg-background/70 p-4">
            <p className="text-sm font-medium">Recommended structure</p>
            <pre className="mt-3 overflow-x-auto text-xs text-muted-foreground">{sensorJsonExample}</pre>
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Importing..." : "Import sensor JSON"}
          </Button>
        </div>
      )}
    </form>
  )
}
