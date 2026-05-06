import Link from "next/link"
import { ArrowRight, CircleHelp, Cpu, MapPin, Waves } from "lucide-react"

import { getMachineKpis, getRelativeUpdate } from "@/lib/kpi-utils"
import type { Machine } from "@/lib/types"
import { MachineStatusBadge } from "@/components/machines/machine-status-badge"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function MachineCard({ machine }: { machine: Machine }) {
  const kpis = getMachineKpis(machine).slice(0, 2)

  return (
    <Card className="h-full bg-card/80">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{machine.name}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{machine.code}</p>
          </div>
          <MachineStatusBadge status={machine.status} />
        </div>
        <div className="flex flex-wrap gap-2">
          {machine.sensors.map((sensor) => (
            <Badge key={sensor.id} variant="outline">
              {sensor.name}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-primary" />
            <span>{machine.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Waves className="size-4 text-primary" />
            <span>{getRelativeUpdate(machine.lastUpdate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu className="size-4 text-primary" />
            <span>{machine.sensorData.length ? `${machine.sensorData.length} telemetry points` : "No telemetry yet"}</span>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-lg border border-border/70 bg-background/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{kpi.label}</p>
                {kpi.helpHref ? (
                  <Link
                    href={kpi.helpHref}
                    aria-label={`Learn more about ${kpi.label}`}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <CircleHelp className="size-3.5" />
                  </Link>
                ) : null}
              </div>
              <p className="mt-2 text-xl font-semibold">{kpi.value}</p>
            </div>
          ))}
        </div>
        <Link
          href={`/protected/machines/${machine.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          View machine
          <ArrowRight className="size-4" />
        </Link>
      </CardContent>
    </Card>
  )
}
