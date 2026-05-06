import Link from "next/link"
import { ArrowRight, Plus, Wrench } from "lucide-react"

import { getDashboardStats, getFleetKpis } from "@/lib/kpi-utils"
import type { Machine, PredictiveModel, RecentPrediction } from "@/lib/types"
import { KPIStatCard } from "@/components/dashboard/kpi-stat-card"
import { MachineCard } from "@/components/machines/machine-card"
import { MachineStatusBadge } from "@/components/machines/machine-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/dashboard/page-header"
import type { MaintenanceLog } from "@/lib/types"

export function DashboardOverview({
  userEmail,
  machines,
  models,
  recentMaintenance,
  recentPredictions,
}: {
  userEmail: string
  machines: Machine[]
  models: PredictiveModel[]
  recentMaintenance: MaintenanceLog[]
  recentPredictions: RecentPrediction[]
}) {
  const stats = getDashboardStats(machines)
  const kpis = getFleetKpis(machines)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Industrial predictive maintenance dashboard"
        description={`Welcome back, ${userEmail}. Your fleet data is flowing through telemetry, maintenance history, KPI rollups, and model records from Supabase.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/machines">
                <Wrench className="size-4" />
                Review machines
              </Link>
            </Button>
            <Button asChild>
              <Link href="/machines/add">
                <Plus className="size-4" />
                Add new machine
              </Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <KPIStatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {kpis.map((stat) => (
          <KPIStatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="bg-card/80">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Recent maintenance activity</CardTitle>
              <Link href="/maintenance" className="text-sm font-medium text-primary">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentMaintenance.map((log) => {
              const machine = machines.find((item) => item.id === log.machineId)
              return (
                <div key={log.id} className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background/70 p-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{machine?.name}</p>
                      <Badge variant="outline">{log.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{log.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(log.timestamp).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })} by {log.technician}
                    </p>
                  </div>
                  <MachineStatusBadge status={machine?.status ?? "idle"} />
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Recent predictions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentPredictions.map((prediction) => {
              const machine = machines.find((item) => item.id === prediction.machineId)
              const model = models.find((item) => item.id === prediction.modelId)
              return (
                <div key={prediction.id} className="rounded-xl border border-border/70 bg-background/70 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{machine?.name}</p>
                    <Badge variant="info">{Math.round(prediction.confidence * 100)}% confidence</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{prediction.summary}</p>
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">{model?.family}</span>
                    <span className="text-muted-foreground">
                      {new Date(prediction.timestamp).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Fleet machines</h2>
            <p className="text-sm text-muted-foreground">Live machine records with telemetry, maintenance history, and predictive model coverage.</p>
          </div>
          <Link href="/machines" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            View all machines
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {machines.map((machine) => (
            <MachineCard key={machine.id} machine={machine} />
          ))}
        </div>
      </section>
    </div>
  )
}
