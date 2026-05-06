import { Badge } from "@/components/ui/badge"
import type { MachineStatus } from "@/lib/types"

const statusConfig = {
  active: { label: "Active", variant: "success" as const },
  warning: { label: "Warning", variant: "warning" as const },
  idle: { label: "Idle", variant: "outline" as const },
  offline: { label: "Offline", variant: "danger" as const },
}

export function MachineStatusBadge({ status }: { status: MachineStatus }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
