"use client"

import * as React from "react"
import Link from "next/link"
import { Search } from "lucide-react"

import { getMachineKpis, getRelativeUpdate } from "@/lib/kpi-utils"
import type { Machine, MachineStatus } from "@/lib/types"
import { MachineStatusBadge } from "@/components/machines/machine-status-badge"
import { Input } from "@/components/ui/input"

const filters: Array<MachineStatus | "all"> = ["all", "active", "warning", "idle", "offline"]

export function MachineTable({ machines }: { machines: Machine[] }) {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<MachineStatus | "all">("all")

  const filtered = machines.filter((machine) => {
    const matchesQuery =
      machine.name.toLowerCase().includes(query.toLowerCase()) ||
      machine.code.toLowerCase().includes(query.toLowerCase()) ||
      machine.location.toLowerCase().includes(query.toLowerCase())
    const matchesStatus = status === "all" ? true : machine.status === status
    return matchesQuery && matchesStatus
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by name, code, or location" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatus(filter)}
              className={`rounded-lg border px-3 py-2 text-sm capitalize ${status === filter ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"}`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b border-border/70">
              <th className="px-3 py-3 font-medium">Machine</th>
              <th className="px-3 py-3 font-medium">Location</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Sensors</th>
              <th className="px-3 py-3 font-medium">Last update</th>
              <th className="px-3 py-3 font-medium">Availability</th>
              <th className="px-3 py-3 font-medium">Planned ratio</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((machine) => {
              const kpis = getMachineKpis(machine)
              return (
                <tr key={machine.id} className="border-b border-border/50 last:border-b-0 hover:bg-muted/30">
                  <td className="px-3 py-3">
                    <Link href={`/protected/machines/${machine.id}`} className="font-medium text-primary">
                      {machine.name}
                    </Link>
                    <p className="mt-1 text-muted-foreground">{machine.code}</p>
                  </td>
                  <td className="px-3 py-3">{machine.location}</td>
                  <td className="px-3 py-3">
                    <MachineStatusBadge status={machine.status} />
                  </td>
                  <td className="px-3 py-3">{machine.sensors.map((sensor) => sensor.name).join(", ")}</td>
                  <td className="px-3 py-3">{getRelativeUpdate(machine.lastUpdate)}</td>
                  <td className="px-3 py-3">{kpis[0].value}</td>
                  <td className="px-3 py-3">{kpis[4].value}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
