import { cache } from "react"

import { createClient } from "@/lib/server"
import type {
  Machine,
  MaintenanceLog,
  ModelMetric,
  PredictionPanelState,
  PredictiveModel,
  RecentPrediction,
  SensorDefinition,
  SensorReading,
  TrainingLossPoint,
} from "@/lib/types"

type MachineRow = {
  id: string
  name: string
  code: string
  location: string
  status: Machine["status"]
  description: string | null
  last_update: string | null
  scheduled_hours_30d: number
  selected_model_id: string | null
}

type SensorRow = {
  id: string
  machine_id: string
  sensor_key: string
  name: string
  color: string | null
}

type SensorReadingRow = {
  machine_id: string
  sensor_id: string
  recorded_at: string
  value: number
}

type MaintenanceLogRow = {
  id: string
  machine_id: string
  performed_at: string
  type: MaintenanceLog["type"]
  description: string
  status: MaintenanceLog["status"]
  downtime_hours: number
  technician: string | null
}

type PredictiveModelRow = {
  id: string
  machine_id: string
  name: string
  family: string
  status: PredictiveModel["status"]
  dataset_name: string | null
  prediction_type: PredictiveModel["predictionType"]
  target_column: string | null
  train_test_split: number | null
  created_at: string
  last_trained_at: string | null
}

type ModelMetricRow = {
  model_id: string
  label: string
  value: string
}

type TrainingLossPointRow = {
  model_id: string
  epoch: number
  training: number
  validation: number
}

type PredictionRow = {
  id: string
  model_id: string
  machine_id: string
  predicted_at: string
  summary: string
  confidence: number
}

type ModelSensorMappingRow = {
  model_id: string
  sensor_key: string
}

type MachinePredictionSnapshotRow = {
  machine_id: string
  model_id: string | null
  result: string
  remaining_useful_life_hours: number | null
  next_maintenance_date: string | null
  confidence: number
  last_prediction_date: string
  status: PredictionPanelState["status"]
  is_latest: boolean
}

export type AppDataset = {
  machines: Machine[]
  models: PredictiveModel[]
  recentMaintenance: MaintenanceLog[]
  recentPredictions: RecentPrediction[]
}

function groupBy<T>(items: T[], getKey: (item: T) => string) {
  return items.reduce<Record<string, T[]>>((accumulator, item) => {
    const key = getKey(item)
    accumulator[key] ??= []
    accumulator[key].push(item)
    return accumulator
  }, {})
}

export const getAppDataset = cache(async function getAppDataset(): Promise<AppDataset> {
  const supabase = await createClient()

  const [
    machinesResult,
    sensorsResult,
    readingsResult,
    maintenanceResult,
    modelsResult,
    metricsResult,
    trainingLossResult,
    predictionsResult,
    mappingsResult,
    snapshotsResult,
  ] = await Promise.all([
    supabase.from("machines").select("id, name, code, location, status, description, last_update, scheduled_hours_30d, selected_model_id").order("name"),
    supabase.from("machine_sensors").select("id, machine_id, sensor_key, name, color").order("name"),
    supabase.from("sensor_readings").select("machine_id, sensor_id, recorded_at, value").order("recorded_at"),
    supabase.from("maintenance_logs").select("id, machine_id, performed_at, type, description, status, downtime_hours, technician").order("performed_at", { ascending: false }),
    supabase.from("predictive_models").select("id, machine_id, name, family, status, dataset_name, prediction_type, target_column, train_test_split, created_at, last_trained_at").order("created_at", { ascending: false }),
    supabase.from("model_metrics").select("model_id, label, value"),
    supabase.from("training_loss_points").select("model_id, epoch, training, validation").order("epoch"),
    supabase.from("model_predictions").select("id, model_id, machine_id, predicted_at, summary, confidence").order("predicted_at", { ascending: false }),
    supabase.from("predictive_model_sensor_mappings").select("model_id, sensor_key"),
    supabase.from("machine_prediction_snapshots").select("machine_id, model_id, result, remaining_useful_life_hours, next_maintenance_date, confidence, last_prediction_date, status, is_latest").eq("is_latest", true),
  ])

  const errors = [
    machinesResult.error,
    sensorsResult.error,
    readingsResult.error,
    maintenanceResult.error,
    modelsResult.error,
    metricsResult.error,
    trainingLossResult.error,
    predictionsResult.error,
    mappingsResult.error,
    snapshotsResult.error,
  ].filter(Boolean)

  if (errors.length) {
    throw new Error(errors.map((error) => error?.message).join(" | "))
  }

  const machineRows = (machinesResult.data ?? []) as MachineRow[]
  const sensorRows = (sensorsResult.data ?? []) as SensorRow[]
  const readingRows = (readingsResult.data ?? []) as SensorReadingRow[]
  const maintenanceRows = (maintenanceResult.data ?? []) as MaintenanceLogRow[]
  const modelRows = (modelsResult.data ?? []) as PredictiveModelRow[]
  const metricRows = (metricsResult.data ?? []) as ModelMetricRow[]
  const trainingLossRows = (trainingLossResult.data ?? []) as TrainingLossPointRow[]
  const predictionRows = (predictionsResult.data ?? []) as PredictionRow[]
  const mappingRows = (mappingsResult.data ?? []) as ModelSensorMappingRow[]
  const snapshotRows = (snapshotsResult.data ?? []) as MachinePredictionSnapshotRow[]

  const sensorsByMachine = groupBy(sensorRows, (sensor) => sensor.machine_id)
  const maintenanceByMachine = groupBy(maintenanceRows, (log) => log.machine_id)
  const modelsByMachine = groupBy(modelRows, (model) => model.machine_id)
  const metricsByModel = groupBy(metricRows, (metric) => metric.model_id)
  const lossByModel = groupBy(trainingLossRows, (point) => point.model_id)
  const predictionsByModel = groupBy(predictionRows, (prediction) => prediction.model_id)
  const mappingsByModel = groupBy(mappingRows, (mapping) => mapping.model_id)
  const snapshotByMachine = new Map(snapshotRows.map((snapshot) => [snapshot.machine_id, snapshot]))
  const sensorById = new Map(sensorRows.map((sensor) => [sensor.id, sensor]))

  const readingsByMachineAndTime = readingRows.reduce<Record<string, Map<string, SensorReading>>>(
    (accumulator, reading) => {
      accumulator[reading.machine_id] ??= new Map<string, SensorReading>()
      const sensor = sensorById.get(reading.sensor_id)
      if (!sensor) return accumulator

      const machineMap = accumulator[reading.machine_id]
      const readingEntry = machineMap.get(reading.recorded_at) ?? {
        timestamp: reading.recorded_at,
        values: {},
      }

      readingEntry.values[sensor.sensor_key] = Number(reading.value)
      machineMap.set(reading.recorded_at, readingEntry)
      return accumulator
    },
    {}
  )

  const models: PredictiveModel[] = modelRows.map((row) => ({
    id: row.id,
    name: row.name,
    machineId: row.machine_id,
    family: row.family,
    status: row.status,
    createdAt: row.created_at,
    lastTrainedAt: row.last_trained_at,
    datasetName: row.dataset_name ?? "Dataset not specified",
    predictionType: row.prediction_type,
    targetColumn: row.target_column ?? "",
    trainTestSplit: row.train_test_split ?? 0,
    mappedSensors: (mappingsByModel[row.id] ?? []).map((mapping) => mapping.sensor_key),
    metrics: (metricsByModel[row.id] ?? []).map<ModelMetric>((metric) => ({
      label: metric.label,
      value: metric.value,
    })),
    recentPredictions: (predictionsByModel[row.id] ?? []).map<RecentPrediction>((prediction) => ({
      id: prediction.id,
      modelId: prediction.model_id,
      machineId: prediction.machine_id,
      timestamp: prediction.predicted_at,
      summary: prediction.summary,
      confidence: Number(prediction.confidence),
    })),
    trainingLoss: (lossByModel[row.id] ?? []).map<TrainingLossPoint>((point) => ({
      epoch: point.epoch,
      training: Number(point.training),
      validation: Number(point.validation),
    })),
  }))

  const machines: Machine[] = machineRows.map((row) => ({
    id: row.id,
    name: row.name,
    code: row.code,
    location: row.location,
    status: row.status,
    description: row.description ?? "",
    sensors: (sensorsByMachine[row.id] ?? []).map<SensorDefinition>((sensor) => ({
      id: sensor.id,
      key: sensor.sensor_key,
      name: sensor.name,
      color: sensor.color ?? "#94a3b8",
    })),
    sensorData: Array.from(readingsByMachineAndTime[row.id]?.values() ?? []).sort(
      (a, b) => +new Date(a.timestamp) - +new Date(b.timestamp)
    ),
    lastUpdate: row.last_update,
    scheduledHours30d: Number(row.scheduled_hours_30d ?? 0),
    maintenanceLogs: (maintenanceByMachine[row.id] ?? []).map<MaintenanceLog>((log) => ({
      id: log.id,
      machineId: log.machine_id,
      timestamp: log.performed_at,
      type: log.type,
      description: log.description,
      status: log.status,
      downtimeHours: Number(log.downtime_hours),
      technician: log.technician ?? "Not assigned",
    })),
    predictionModelIds: (modelsByMachine[row.id] ?? []).map((model) => model.id),
    selectedModelId: row.selected_model_id,
    latestPrediction: snapshotByMachine.get(row.id)
      ? {
          result: snapshotByMachine.get(row.id)!.result,
          remainingUsefulLifeHours: snapshotByMachine.get(row.id)!.remaining_useful_life_hours,
          nextMaintenanceDate: snapshotByMachine.get(row.id)!.next_maintenance_date,
          confidence: Number(snapshotByMachine.get(row.id)!.confidence),
          lastPredictionDate: snapshotByMachine.get(row.id)!.last_prediction_date,
          status: snapshotByMachine.get(row.id)!.status,
        }
      : null,
  }))

  const recentMaintenance = [...machines]
    .flatMap((machine) => machine.maintenanceLogs)
    .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    .slice(0, 5)

  const recentPredictions = [...models]
    .flatMap((model) => model.recentPredictions)
    .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    .slice(0, 5)

  return {
    machines,
    models,
    recentMaintenance,
    recentPredictions,
  }
})

export async function getMachineFromSupabase(machineId: string) {
  const dataset = await getAppDataset()
  return {
    machine: dataset.machines.find((machine) => machine.id === machineId) ?? null,
    models: dataset.models.filter((model) => model.machineId === machineId),
  }
}

export async function getModelFromSupabase(modelId: string) {
  const dataset = await getAppDataset()
  const model = dataset.models.find((entry) => entry.id === modelId) ?? null
  const machine = model ? dataset.machines.find((entry) => entry.id === model.machineId) ?? null : null
  return { model, machine }
}
