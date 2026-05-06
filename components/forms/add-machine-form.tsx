"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus, X } from "lucide-react"

import { createClient } from "@/lib/client"
import { useToast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const sensorSuggestions = ["Temperature 1", "Temperature 2", "Vibration velocity", "Pressure", "Current", "Humidity"]

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function AddMachineForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [name, setName] = React.useState("")
  const [code, setCode] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [sensors, setSensors] = React.useState<string[]>(["Temperature 1", "Vibration velocity"])

  const updateSensor = (index: number, value: string) => {
    setSensors((current) => current.map((sensor, sensorIndex) => (sensorIndex === index ? value : sensor)))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const supabase = createClient()
    const machineId = slugify(name) || crypto.randomUUID()

    const sensorPayload = sensors
      .map((sensorName, index) => {
        const sensorKey = slugify(sensorName).replace(/-([a-z0-9])/g, (_, group: string) => group.toUpperCase())
        return {
          id: `${machineId}-sensor-${index + 1}`,
          machine_id: machineId,
          sensor_key: sensorKey || `sensor${index + 1}`,
          name: sensorName,
          color: ["#f59e0b", "#38bdf8", "#34d399", "#a78bfa", "#f97316", "#14b8a6"][index % 6],
        }
      })
      .filter((sensor) => sensor.name.trim().length > 0)

    const { error: machineError } = await supabase.from("machines").insert({
      id: machineId,
      name,
      code,
      location,
      description,
      status: "idle",
      scheduled_hours_30d: 0,
      selected_model_id: null,
      last_update: null,
    })

    if (machineError) {
      toast({
        title: "Could not create machine",
        description: machineError.message,
        tone: "error",
      })
      return
    }

    if (sensorPayload.length) {
      const { error: sensorError } = await supabase.from("machine_sensors").insert(sensorPayload)
      if (sensorError) {
        toast({
          title: "Machine created, but sensors failed",
          description: sensorError.message,
          tone: "error",
        })
        return
      }
    }

    toast({
      title: "Machine created successfully",
      description: `${name} is now stored in Supabase.`,
    })
    router.push(`/protected/machines/${machineId}`)
    router.refresh()
  }

  return (
    <Card className="bg-card/80">
      <CardHeader>
        <CardTitle>Add machine</CardTitle>
        <p className="text-sm text-muted-foreground">
          Create a machine record in Supabase with markdown-friendly notes and dynamic sensor naming.
        </p>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={submit}>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="machine-name">Machine name</Label>
              <Input id="machine-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Compressor E" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="machine-code">Machine code</Label>
              <Input id="machine-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="CMP-E-02" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="machine-description">Description</Label>
            <Textarea
              id="machine-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={"Supports Markdown-like notes\n\n- Duty cycle\n- Recent interventions\n- Safety context"}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="machine-location">Location</Label>
            <Input id="machine-location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Kano Plant / Utility Room" required />
          </div>
          <div className="space-y-4">
            <div>
              <Label>Sensors list</Label>
              <p className="mt-1 text-sm text-muted-foreground">Add the sensor names available on this machine. Units and limits can come later.</p>
            </div>
            <div className="space-y-3">
              {sensors.map((sensor, index) => (
                <div key={`${sensor}-${index}`} className="flex gap-3">
                  <Input value={sensor} onChange={(event) => updateSensor(index, event.target.value)} />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setSensors((current) => current.filter((_, sensorIndex) => sensorIndex !== index))}
                    aria-label="Remove sensor"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {sensorSuggestions.map((sensor) => (
                <Button key={sensor} type="button" variant="outline" size="sm" onClick={() => setSensors((current) => [...current, sensor])}>
                  <Plus className="size-4" />
                  {sensor}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Create machine</Button>
            <Button type="button" variant="outline" onClick={() => router.push("/protected/machines")}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
