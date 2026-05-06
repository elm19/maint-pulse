import type {
  Machine,
  MaintenanceLog,
  PredictiveModel,
  RecentPrediction,
  SensorDefinition,
} from "@/lib/types"

const compressorSensors: SensorDefinition[] = [
  { id: "temp-main", key: "temperature", name: "Temperature", color: "#f59e0b" },
  { id: "vib-main", key: "vibration", name: "Vibration", color: "#38bdf8" },
  { id: "press-main", key: "pressure", name: "Pressure", color: "#34d399" },
]

const conveyorSensors: SensorDefinition[] = [
  { id: "motor-temp", key: "motorTemperature", name: "Motor temperature", color: "#f97316" },
  { id: "belt-speed", key: "beltSpeed", name: "Belt speed", color: "#22c55e" },
  { id: "belt-vib", key: "vibration", name: "Vibration", color: "#60a5fa" },
]

const pumpSensors: SensorDefinition[] = [
  { id: "flow", key: "flowRate", name: "Flow rate", color: "#818cf8" },
  { id: "pump-press", key: "pressure", name: "Pressure", color: "#14b8a6" },
  { id: "pump-current", key: "current", name: "Current", color: "#facc15" },
]

const cncSensors: SensorDefinition[] = [
  { id: "spindle-temp", key: "spindleTemperature", name: "Spindle temperature", color: "#fb7185" },
  { id: "cnc-vib", key: "vibration", name: "Vibration", color: "#38bdf8" },
  { id: "power", key: "powerConsumption", name: "Power consumption", color: "#a78bfa" },
]

const compressorLogs: MaintenanceLog[] = [
  {
    id: "mnt-1001",
    machineId: "compressor-a",
    timestamp: "2026-05-04T08:15:00Z",
    type: "preventive",
    description: "Changed inlet filter and tightened compressor housing bolts.",
    status: "solved",
    downtimeHours: 1.2,
    technician: "Ayo Ibitoye",
  },
  {
    id: "mnt-1002",
    machineId: "compressor-a",
    timestamp: "2026-04-26T14:20:00Z",
    type: "corrective",
    description: "Resolved intermittent pressure drift on stage two discharge.",
    status: "solved",
    downtimeHours: 3.1,
    technician: "Kemi Alabi",
  },
]

const conveyorLogs: MaintenanceLog[] = [
  {
    id: "mnt-2001",
    machineId: "conveyor-b",
    timestamp: "2026-05-03T10:45:00Z",
    type: "inspection",
    description: "Observed belt misalignment and increased drive-end vibration.",
    status: "in_progress",
    downtimeHours: 0.5,
    technician: "Samuel Nwosu",
  },
]

const cncLogs: MaintenanceLog[] = [
  {
    id: "mnt-4001",
    machineId: "cnc-d",
    timestamp: "2026-04-29T06:30:00Z",
    type: "calibration",
    description: "Recalibrated spindle thermal compensation table after drift event.",
    status: "solved",
    downtimeHours: 2.4,
    technician: "Ada Ekwueme",
  },
  {
    id: "mnt-4002",
    machineId: "cnc-d",
    timestamp: "2026-04-18T13:10:00Z",
    type: "lubrication",
    description: "Lubricated guideways and cleaned coolant residue from enclosure.",
    status: "solved",
    downtimeHours: 0.9,
    technician: "Bola Adeyemi",
  },
]

const sharedPredictions: Record<string, RecentPrediction[]> = {
  "mdl-rul-compressor": [
    {
      id: "pred-1001",
      modelId: "mdl-rul-compressor",
      machineId: "compressor-a",
      timestamp: "2026-05-05T06:00:00Z",
      summary: "Bearing wear trend is stable, service window remains within expected range.",
      confidence: 0.92,
    },
    {
      id: "pred-1002",
      modelId: "mdl-rul-compressor",
      machineId: "compressor-a",
      timestamp: "2026-05-03T06:00:00Z",
      summary: "No acute failure signature. Continue monitoring discharge pressure variance.",
      confidence: 0.88,
    },
  ],
  "mdl-rf-conveyor": [
    {
      id: "pred-2001",
      modelId: "mdl-rf-conveyor",
      machineId: "conveyor-b",
      timestamp: "2026-05-04T11:30:00Z",
      summary: "Potential misalignment event flagged within the next 5 operating days.",
      confidence: 0.79,
    },
  ],
  "mdl-iso-pump": [],
  "mdl-xgb-cnc": [
    {
      id: "pred-4001",
      modelId: "mdl-xgb-cnc",
      machineId: "cnc-d",
      timestamp: "2026-05-05T05:20:00Z",
      summary: "Thermal load remains controlled after last calibration cycle.",
      confidence: 0.9,
    },
  ],
  "mdl-arima-compressor": [
    {
      id: "pred-1003",
      modelId: "mdl-arima-compressor",
      machineId: "compressor-a",
      timestamp: "2026-05-02T05:50:00Z",
      summary: "Pressure stability forecast drifted slightly above baseline threshold.",
      confidence: 0.72,
    },
  ],
}

export const models: PredictiveModel[] = [
  {
    id: "mdl-rul-compressor",
    name: "Compressor A RUL Monitor",
    machineId: "compressor-a",
    family: "RUL-LSTM",
    status: "deployed",
    createdAt: "2026-03-14T09:00:00Z",
    lastTrainedAt: "2026-05-01T04:30:00Z",
    datasetName: "compressor_a_v3.csv",
    predictionType: "remaining_useful_life",
    targetColumn: "failure_horizon_hours",
    trainTestSplit: 80,
    mappedSensors: ["temperature", "vibration", "pressure"],
    metrics: [
      { label: "RMSE", value: "7.8 h" },
      { label: "MAE", value: "5.1 h" },
      { label: "R²", value: "0.91" },
      { label: "Training time", value: "12m 24s" },
    ],
    recentPredictions: sharedPredictions["mdl-rul-compressor"],
    trainingLoss: [
      { epoch: 1, training: 0.94, validation: 1.03 },
      { epoch: 2, training: 0.71, validation: 0.78 },
      { epoch: 3, training: 0.53, validation: 0.59 },
      { epoch: 4, training: 0.41, validation: 0.48 },
      { epoch: 5, training: 0.32, validation: 0.38 },
      { epoch: 6, training: 0.27, validation: 0.31 },
    ],
  },
  {
    id: "mdl-rf-conveyor",
    name: "Conveyor B Failure Classifier",
    machineId: "conveyor-b",
    family: "RF-MAINT",
    status: "trained",
    createdAt: "2026-04-11T15:30:00Z",
    lastTrainedAt: "2026-05-02T10:10:00Z",
    datasetName: "conveyor_b_events.parquet",
    predictionType: "failure_prediction",
    targetColumn: "alignment_alert",
    trainTestSplit: 75,
    mappedSensors: ["motorTemperature", "beltSpeed", "vibration"],
    metrics: [
      { label: "Accuracy", value: "94.2%" },
      { label: "F1-score", value: "0.89" },
      { label: "Recall", value: "0.91" },
      { label: "Training time", value: "4m 12s" },
    ],
    recentPredictions: sharedPredictions["mdl-rf-conveyor"],
    trainingLoss: [
      { epoch: 1, training: 0.61, validation: 0.67 },
      { epoch: 2, training: 0.52, validation: 0.56 },
      { epoch: 3, training: 0.44, validation: 0.48 },
      { epoch: 4, training: 0.39, validation: 0.44 },
      { epoch: 5, training: 0.33, validation: 0.39 },
      { epoch: 6, training: 0.31, validation: 0.35 },
    ],
  },
  {
    id: "mdl-iso-pump",
    name: "Pump C Baseline Profile",
    machineId: "pump-c",
    family: "ISO-BASELINE",
    status: "draft",
    createdAt: "2026-05-01T08:00:00Z",
    lastTrainedAt: null,
    datasetName: "pump_c_candidate.xlsx",
    predictionType: "next_maintenance_date",
    targetColumn: "next_service_due",
    trainTestSplit: 70,
    mappedSensors: ["flowRate", "pressure", "current"],
    metrics: [
      { label: "Status", value: "Waiting for dataset" },
      { label: "Mapping", value: "Draft" },
      { label: "Owner", value: "Ops team" },
    ],
    recentPredictions: sharedPredictions["mdl-iso-pump"],
    trainingLoss: [],
  },
  {
    id: "mdl-xgb-cnc",
    name: "CNC D Thermal Risk Model",
    machineId: "cnc-d",
    family: "XGB-FAILURE",
    status: "training",
    createdAt: "2026-05-04T12:00:00Z",
    lastTrainedAt: "2026-05-05T02:15:00Z",
    datasetName: "cnc_d_shift_mix.csv",
    predictionType: "failure_prediction",
    targetColumn: "thermal_trip",
    trainTestSplit: 80,
    mappedSensors: ["spindleTemperature", "vibration", "powerConsumption"],
    metrics: [
      { label: "Current epoch", value: "18 / 30" },
      { label: "Best validation loss", value: "0.41" },
      { label: "Elapsed time", value: "9m 51s" },
    ],
    recentPredictions: sharedPredictions["mdl-xgb-cnc"],
    trainingLoss: [
      { epoch: 1, training: 0.88, validation: 0.96 },
      { epoch: 2, training: 0.77, validation: 0.81 },
      { epoch: 3, training: 0.69, validation: 0.75 },
      { epoch: 4, training: 0.62, validation: 0.68 },
      { epoch: 5, training: 0.56, validation: 0.61 },
      { epoch: 6, training: 0.52, validation: 0.58 },
    ],
  },
  {
    id: "mdl-arima-compressor",
    name: "Compressor A Trend Forecaster",
    machineId: "compressor-a",
    family: "ARIMA-TREND",
    status: "failed",
    createdAt: "2026-04-21T07:45:00Z",
    lastTrainedAt: "2026-04-21T08:02:00Z",
    datasetName: "compressor_a_pressure_window.csv",
    predictionType: "next_maintenance_date",
    targetColumn: "service_due_date",
    trainTestSplit: 85,
    mappedSensors: ["pressure"],
    metrics: [
      { label: "Failure stage", value: "Feature validation" },
      { label: "Reason", value: "Missing target consistency" },
      { label: "Run time", value: "41s" },
    ],
    recentPredictions: sharedPredictions["mdl-arima-compressor"],
    trainingLoss: [
      { epoch: 1, training: 1.2, validation: 1.4 },
      { epoch: 2, training: 1.08, validation: 1.33 },
      { epoch: 3, training: 0.99, validation: 1.31 },
    ],
  },
]

export const machines: Machine[] = [
  {
    id: "compressor-a",
    name: "Compressor A",
    code: "CMP-A-01",
    location: "Lagos Plant / Utilities Bay",
    status: "active",
    description:
      "Primary utility compressor supporting pneumatic control loops across Line 1.\n\n- Two-stage rotary compressor\n- Last overhaul completed in Q1\n- Closely watched for pressure drift and bearing wear",
    sensors: compressorSensors,
    sensorData: [
      { timestamp: "2026-05-05T00:00:00Z", values: { temperature: 68, vibration: 2.6, pressure: 7.9 } },
      { timestamp: "2026-05-05T02:00:00Z", values: { temperature: 69, vibration: 2.7, pressure: 8.0 } },
      { timestamp: "2026-05-05T04:00:00Z", values: { temperature: 70, vibration: 2.8, pressure: 8.1 } },
      { timestamp: "2026-05-05T06:00:00Z", values: { temperature: 71, vibration: 2.9, pressure: 8.1 } },
      { timestamp: "2026-05-05T08:00:00Z", values: { temperature: 73, vibration: 3.0, pressure: 8.0 } },
      { timestamp: "2026-05-05T10:00:00Z", values: { temperature: 74, vibration: 3.1, pressure: 7.9 } },
    ],
    lastUpdate: "2026-05-05T10:00:00Z",
    scheduledHours30d: 720,
    maintenanceLogs: compressorLogs,
    predictionModelIds: ["mdl-rul-compressor", "mdl-arima-compressor"],
    selectedModelId: "mdl-rul-compressor",
    latestPrediction: {
      result: "Healthy with mild pressure variance",
      remainingUsefulLifeHours: 412,
      nextMaintenanceDate: "2026-05-21T08:00:00Z",
      confidence: 0.92,
      lastPredictionDate: "2026-05-05T06:00:00Z",
      status: "healthy",
    },
  },
  {
    id: "conveyor-b",
    name: "Conveyor B",
    code: "CNV-B-17",
    location: "Abuja Plant / Packaging Hall",
    status: "warning",
    description:
      "Main outbound conveyor feeding the palletizing cell.\n\nThe line is currently monitored for belt alignment and drive-end vibration spikes during peak throughput.",
    sensors: conveyorSensors,
    sensorData: [
      { timestamp: "2026-05-05T01:00:00Z", values: { motorTemperature: 58, beltSpeed: 1.9, vibration: 3.4 } },
      { timestamp: "2026-05-05T03:00:00Z", values: { motorTemperature: 60, beltSpeed: 1.8, vibration: 3.8 } },
      { timestamp: "2026-05-05T05:00:00Z", values: { motorTemperature: 61, beltSpeed: 1.8, vibration: 4.1 } },
      { timestamp: "2026-05-05T07:00:00Z", values: { motorTemperature: 62, beltSpeed: 1.7, vibration: 4.4 } },
      { timestamp: "2026-05-05T09:00:00Z", values: { motorTemperature: 63, beltSpeed: 1.7, vibration: 4.8 } },
    ],
    lastUpdate: "2026-05-05T09:00:00Z",
    scheduledHours30d: 720,
    maintenanceLogs: conveyorLogs,
    predictionModelIds: ["mdl-rf-conveyor"],
    selectedModelId: "mdl-rf-conveyor",
    latestPrediction: {
      result: "Alignment issue likely within 5 days",
      remainingUsefulLifeHours: 96,
      nextMaintenanceDate: "2026-05-10T09:00:00Z",
      confidence: 0.79,
      lastPredictionDate: "2026-05-04T11:30:00Z",
      status: "service_soon",
    },
  },
  {
    id: "pump-c",
    name: "Pump C",
    code: "PMP-C-08",
    location: "Port Harcourt Plant / Water Treatment",
    status: "idle",
    description:
      "Secondary circulation pump reserved for peak demand.\n\nSensor channels have been defined, but no live telemetry stream has been mapped yet.",
    sensors: pumpSensors,
    sensorData: [],
    lastUpdate: null,
    scheduledHours30d: 480,
    maintenanceLogs: [],
    predictionModelIds: ["mdl-iso-pump"],
    selectedModelId: "mdl-iso-pump",
    latestPrediction: null,
  },
  {
    id: "cnc-d",
    name: "CNC Machine D",
    code: "CNC-D-04",
    location: "Ibadan Plant / Precision Cell",
    status: "active",
    description:
      "Five-axis machining center for close-tolerance production.\n\nFocus areas include spindle thermal behavior, vibration stability, and power draw during long programs.",
    sensors: cncSensors,
    sensorData: [
      { timestamp: "2026-05-05T00:30:00Z", values: { spindleTemperature: 54, vibration: 1.9, powerConsumption: 14.2 } },
      { timestamp: "2026-05-05T02:30:00Z", values: { spindleTemperature: 56, vibration: 2.0, powerConsumption: 14.8 } },
      { timestamp: "2026-05-05T04:30:00Z", values: { spindleTemperature: 58, vibration: 2.1, powerConsumption: 15.1 } },
      { timestamp: "2026-05-05T06:30:00Z", values: { spindleTemperature: 57, vibration: 2.0, powerConsumption: 14.9 } },
      { timestamp: "2026-05-05T08:30:00Z", values: { spindleTemperature: 59, vibration: 2.2, powerConsumption: 15.4 } },
      { timestamp: "2026-05-05T10:30:00Z", values: { spindleTemperature: 60, vibration: 2.3, powerConsumption: 15.8 } },
    ],
    lastUpdate: "2026-05-05T10:30:00Z",
    scheduledHours30d: 680,
    maintenanceLogs: cncLogs,
    predictionModelIds: ["mdl-xgb-cnc"],
    selectedModelId: "mdl-xgb-cnc",
    latestPrediction: {
      result: "Thermal profile normal after calibration",
      remainingUsefulLifeHours: 260,
      nextMaintenanceDate: "2026-05-16T12:00:00Z",
      confidence: 0.9,
      lastPredictionDate: "2026-05-05T05:20:00Z",
      status: "observe",
    },
  },
]

export const modelFamilies = ["RUL-LSTM", "RF-MAINT", "XGB-FAILURE", "ARIMA-TREND", "ISO-BASELINE"]

export const recentMaintenance = machines
  .flatMap((machine) => machine.maintenanceLogs)
  .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
  .slice(0, 5)

export const recentPredictions = models
  .flatMap((model) => model.recentPredictions)
  .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
  .slice(0, 5)

export function getMachineById(machineId: string) {
  return machines.find((machine) => machine.id === machineId)
}

export function getModelById(modelId: string) {
  return models.find((model) => model.id === modelId)
}

export function getModelsForMachine(machineId: string) {
  return models.filter((model) => model.machineId === machineId)
}
