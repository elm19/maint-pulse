export type MachineStatus = "active" | "warning" | "idle" | "offline"

export type MaintenanceStatus = "solved" | "pending" | "in_progress"

export type MaintenanceType =
  | "inspection"
  | "preventive"
  | "corrective"
  | "calibration"
  | "lubrication"

export type PredictionType =
  | "remaining_useful_life"
  | "failure_prediction"
  | "next_maintenance_date"

export type ModelStatus = "trained" | "training" | "failed" | "draft" | "deployed"

export type SensorDefinition = {
  id: string
  key: string
  name: string
  color: string
}

export type SensorReading = {
  timestamp: string
  values: Record<string, number>
}

export type MaintenanceLog = {
  id: string
  machineId: string
  timestamp: string
  type: MaintenanceType
  description: string
  status: MaintenanceStatus
  downtimeHours: number
  technician: string
}

export type ModelMetric = {
  label: string
  value: string
}

export type TrainingLossPoint = {
  epoch: number
  training: number
  validation: number
}

export type RecentPrediction = {
  id: string
  modelId: string
  machineId: string
  timestamp: string
  summary: string
  confidence: number
}

export type PredictiveModel = {
  id: string
  name: string
  machineId: string
  family: string
  status: ModelStatus
  createdAt: string
  lastTrainedAt: string | null
  datasetName: string
  predictionType: PredictionType
  targetColumn: string
  trainTestSplit: number
  mappedSensors: string[]
  metrics: ModelMetric[]
  recentPredictions: RecentPrediction[]
  trainingLoss: TrainingLossPoint[]
}

export type PredictionPanelState = {
  result: string
  remainingUsefulLifeHours: number | null
  nextMaintenanceDate: string | null
  confidence: number
  lastPredictionDate: string
  status: "healthy" | "observe" | "service_soon"
}

export type Machine = {
  id: string
  name: string
  code: string
  location: string
  status: MachineStatus
  description: string
  sensors: SensorDefinition[]
  sensorData: SensorReading[]
  lastUpdate: string | null
  scheduledHours30d: number
  maintenanceLogs: MaintenanceLog[]
  predictionModelIds: string[]
  selectedModelId: string | null
  latestPrediction: PredictionPanelState | null
}

export type DashboardStat = {
  label: string
  value: string
  helper: string
  helpHref?: string
  fallbackLabel?: string
}

export type KpiSlug =
  | "availability"
  | "mtbf"
  | "mttr"
  | "downtime-hours"
  | "planned-maintenance-ratio"
  | "failure-rate"
  | "telemetry-coverage"

export type KpiDefinition = {
  slug: KpiSlug
  label: string
  shortDescription: string
  whyItMatters: string
  formula: string
  operatorInputs: string[]
  fallbackBehavior: string
  interpretation: string[]
}
