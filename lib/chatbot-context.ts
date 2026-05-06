import { KPI_DEFINITIONS, KPI_HELP_PATH, getKpiHelpHref } from "@/lib/kpi-definitions"
import { getFleetKpis, getMachineKpis } from "@/lib/kpi-utils"
import { getModelFamily, modelFamilies } from "@/lib/model-families"
import { getAppDataset } from "@/lib/supabase-data"

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" }) : "Not available"
}

export async function getChatbotContext(pathname: string) {
  const { machines, models, recentMaintenance, recentPredictions } = await getAppDataset()
  const fleetKpis = getFleetKpis(machines)
  const kpiGuide = KPI_DEFINITIONS.map((definition) => {
    const inputs = definition.operatorInputs.join(", ")
    return `${definition.label} (${definition.slug}): ${definition.shortDescription} Formula: ${definition.formula} Inputs: ${inputs}. Help page: ${getKpiHelpHref(definition.slug)}`
  }).join("\n")

  const summarizeSite = () =>
    [
      "Site: Pulse Maint, an industrial predictive maintenance dashboard.",
      "Main areas: dashboard overview, machines list, machine detail pages, model training setup, AI lab, settings, and authentication.",
      `KPI guide index: ${KPI_HELP_PATH}`,
      `Fleet KPIs: ${fleetKpis.map((kpi) => `${kpi.label}=${kpi.value}`).join(", ") || "None"}`,
      `KPI definitions:\n${kpiGuide}`,
      `Machines: ${machines.map((machine) => `${machine.name} (${machine.status}, ${machine.location})`).join("; ") || "None"}`,
      `Models: ${models.map((model) => `${model.name} (${model.family}, ${model.status})`).join("; ") || "None"}`,
      `Model families: ${modelFamilies.map((family) => `${family.name}: ${family.summary}`).join("; ")}`,
      `Recent maintenance: ${
        recentMaintenance.map((log) => `${formatDate(log.timestamp)} - ${log.machineId} - ${log.description}`).join("; ") || "None"
      }`,
      `Recent predictions: ${
        recentPredictions.map((prediction) => `${formatDate(prediction.timestamp)} - ${prediction.machineId} - ${prediction.summary}`).join("; ") || "None"
      }`,
    ].join("\n")

  const machineMatch = pathname.match(/^\/machines\/([^/]+)/)
  const modelMatch = pathname.match(/^\/models\/([^/]+)/)
  const familyMatch = pathname.match(/^\/ai-lab\/families\/([^/]+)/)

  if (machineMatch?.[1] && machineMatch[1] !== "add") {
    const machine = machines.find((entry) => entry.id === decodeURIComponent(machineMatch[1]))

    if (!machine) {
      return "The current URL references a machine that is not available in the current data."
    }

    const machineModels = models.filter((model) => model.machineId === machine.id)
    const latestReading = machine.sensorData.at(-1)
    const machineKpis = getMachineKpis(machine)

    return [
      `Current machine page: ${machine.name} (${machine.code})`,
      `Location: ${machine.location}`,
      `Status: ${machine.status}`,
      `Description: ${machine.description}`,
      `Last update: ${formatDate(machine.lastUpdate)}`,
      `Scheduled hours in last 30 days: ${machine.scheduledHours30d}`,
      `Sensors: ${machine.sensors.map((sensor) => `${sensor.name} (${sensor.key})`).join(", ") || "None"}`,
      `Latest sensor reading: ${
        latestReading ? `${formatDate(latestReading.timestamp)} with ${JSON.stringify(latestReading.values)}` : "No sensor data yet"
      }`,
      `Machine KPIs: ${machineKpis.map((kpi) => `${kpi.label}=${kpi.value} (${kpi.helpHref})`).join(", ")}`,
      `Latest prediction: ${machine.latestPrediction ? JSON.stringify(machine.latestPrediction) : "No prediction available"}`,
      `Maintenance logs: ${
        machine.maintenanceLogs.length
          ? machine.maintenanceLogs
              .map((log) => `${formatDate(log.timestamp)} - ${log.type} - ${log.status} - ${log.description} (${log.downtimeHours}h downtime)`)
              .join("; ")
          : "No maintenance logs"
      }`,
      `Available models: ${
        machineModels.length
          ? machineModels.map((model) => `${model.name} (${model.family}, ${model.status}, target ${model.targetColumn})`).join("; ")
          : "No models"
      }`,
    ].join("\n")
  }

  if (modelMatch?.[1]) {
    const model = models.find((entry) => entry.id === decodeURIComponent(modelMatch[1]))

    if (!model) {
      return "The current URL references a model that is not available in the current data."
    }

    const machine = machines.find((entry) => entry.id === model.machineId)

    return [
      `Current model page: ${model.name}`,
      `Family: ${model.family}`,
      `Status: ${model.status}`,
      `Related machine: ${machine ? `${machine.name} (${machine.code})` : model.machineId}`,
      `Dataset: ${model.datasetName}`,
      `Prediction type: ${model.predictionType}`,
      `Target column: ${model.targetColumn}`,
      `Train/test split: ${model.trainTestSplit}/${100 - model.trainTestSplit}`,
      `Mapped sensors: ${model.mappedSensors.join(", ") || "None"}`,
      `Metrics: ${model.metrics.map((metric) => `${metric.label}: ${metric.value}`).join(", ") || "No metrics"}`,
      `Recent predictions: ${model.recentPredictions.map((prediction) => prediction.summary).join("; ") || "No predictions"}`,
    ].join("\n")
  }

  if (familyMatch?.[1]) {
    const family = getModelFamily(decodeURIComponent(familyMatch[1]))

    if (!family) {
      return "The current URL references a model family that is not available in the current AI Lab catalog."
    }

    return [
      `Current model family page: ${family.name}`,
      `Summary: ${family.summary}`,
      `Input shape: ${family.inputShape}`,
      `Windowing: ${family.windowing}`,
      `Target: ${family.trainingTarget}`,
      `Output: ${family.output}`,
      `Confidence: ${family.confidence}`,
      `Metrics: ${family.evaluationMetrics.map((metric) => `${metric.name} - ${metric.purpose}`).join("; ")}`,
      `Implementation notes: ${family.implementationNotes.join("; ")}`,
    ].join("\n")
  }

  if (pathname === "/machines") {
    return [
      "Current page: Machines list.",
      `Machines shown: ${machines.map((machine) => `${machine.name} (${machine.code}, ${machine.status}, ${machine.location})`).join("; ")}`,
      summarizeSite(),
    ].join("\n")
  }

  if (pathname === "/maintenance") {
    return [
      "Current page: Fleet-wide maintenance logbook.",
      `Maintenance logs shown: ${machines
        .flatMap((machine) =>
          machine.maintenanceLogs.map(
            (log) => `${formatDate(log.timestamp)} - ${machine.name} - ${log.type} - ${log.status} - ${log.description}`
          )
        )
        .join("; ") || "None"}`,
      summarizeSite(),
    ].join("\n")
  }

  if (pathname === "/ai-lab") {
    return [
      "Current page: AI Lab for predictive model monitoring and configuration.",
      `Family catalog: ${modelFamilies.map((family) => `${family.name} (${family.category})`).join("; ")}`,
      `Models shown: ${models.map((model) => `${model.name} (${model.family}, ${model.status})`).join("; ")}`,
      summarizeSite(),
    ].join("\n")
  }

  if (pathname === "/settings") {
    return ["Current page: Settings for the authenticated operator workspace.", summarizeSite()].join("\n")
  }

  if (pathname.startsWith("/auth")) {
    return ["Current page: Authentication flow.", "The user may be logging in, signing up, resetting a password, or confirming an account."].join("\n")
  }

  return ["Current page: Dashboard overview.", summarizeSite()].join("\n")
}
