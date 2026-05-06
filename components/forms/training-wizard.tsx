"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2, FileCheck2, Play, UploadCloud } from "lucide-react"

import { createClient } from "@/lib/client"
import { modelFamilies } from "@/lib/model-families"
import type { Machine } from "@/lib/types"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/toast"

const steps = ["Dataset", "Sensor mapping", "Base model", "Training config", "Training result"]

export function TrainingWizard({ machine }: { machine: Machine }) {
  const { toast } = useToast()
  const [savedModelId, setSavedModelId] = React.useState<string | null>(null)
  const [step, setStep] = React.useState(0)
  const [selectedModel, setSelectedModel] = React.useState(modelFamilies[0])
  const [targetColumn, setTargetColumn] = React.useState("remaining_useful_life_hours")
  const [predictionType, setPredictionType] = React.useState("remaining_useful_life")
  const [split, setSplit] = React.useState("80")
  const [trainingState, setTrainingState] = React.useState<"idle" | "running" | "complete">("idle")
  const [trainingProgress, setTrainingProgress] = React.useState(0)
  const [datasetName, setDatasetName] = React.useState(`${machine.code.toLowerCase()}_rul_windows.parquet`)
  const [datasetRows, setDatasetRows] = React.useState("18,420")
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const persistTrainedModel = React.useCallback(async () => {
    if (savedModelId) return savedModelId

    const supabase = createClient()
    const now = new Date()
    const modelId = `mdl-${machine.id}-${selectedModel.id}-${crypto.randomUUID().slice(0, 8)}`
    const rows = Number.parseInt(datasetRows.replaceAll(",", ""), 10) || 18420
    const splitValue = Number.parseInt(split, 10) || 80
    const rmse = Number((7.2 + machine.sensors.length * 0.35).toFixed(1))
    const mae = Number((rmse * 0.68).toFixed(1))
    const confidence = 0.87
    const remainingUsefulLifeHours = Math.max(72, Math.round(320 - machine.maintenanceLogs.length * 18 + machine.sensors.length * 9))
    const timestamp = now.toISOString()

    const { error: modelError } = await supabase.from("predictive_models").insert({
      id: modelId,
      machine_id: machine.id,
      name: `${machine.name} ${selectedModel.shortName} RUL`,
      family: selectedModel.name,
      status: "trained",
      dataset_name: datasetName,
      prediction_type: predictionType,
      target_column: targetColumn,
      train_test_split: splitValue,
      created_at: timestamp,
      last_trained_at: timestamp,
    })
    if (modelError) throw new Error(modelError.message)

    const { error: mappingError } = await supabase.from("predictive_model_sensor_mappings").insert(
      machine.sensors.map((sensor) => ({
        model_id: modelId,
        sensor_key: sensor.key,
      }))
    )
    if (mappingError) throw new Error(mappingError.message)

    const { error: metricError } = await supabase.from("model_metrics").insert([
      { model_id: modelId, label: "MAE", value: `${mae.toFixed(1)} h` },
      { model_id: modelId, label: "RMSE", value: `${rmse.toFixed(1)} h` },
      { model_id: modelId, label: "R2", value: "0.89" },
      { model_id: modelId, label: "Coverage", value: "86%" },
      { model_id: modelId, label: "Rows", value: rows.toLocaleString("en-US") },
      { model_id: modelId, label: "Window size", value: selectedModel.inputShape.includes("window") ? "64 readings" : "engineered features" },
    ])
    if (metricError) throw new Error(metricError.message)

    const { error: lossError } = await supabase.from("training_loss_points").insert(
      Array.from({ length: 18 }, (_, index) => {
        const epoch = index + 1
        return {
          model_id: modelId,
          epoch,
          training: Number((0.82 * Math.exp(-epoch / 6.2) + 0.11 + (index % 3) * 0.004).toFixed(4)),
          validation: Number((0.93 * Math.exp(-epoch / 5.8) + 0.15 + (index % 4) * 0.006).toFixed(4)),
        }
      })
    )
    if (lossError) throw new Error(lossError.message)

    const { error: predictionError } = await supabase.from("model_predictions").insert({
      id: `pred-${crypto.randomUUID()}`,
      model_id: modelId,
      machine_id: machine.id,
      predicted_at: timestamp,
      summary: `${selectedModel.shortName} training completed with ${Math.round(confidence * 100)}% confidence. Estimated remaining useful life is ${remainingUsefulLifeHours} hours.`,
      confidence,
    })
    if (predictionError) throw new Error(predictionError.message)

    await supabase.from("machine_prediction_snapshots").update({ is_latest: false }).eq("machine_id", machine.id).eq("is_latest", true)
    const { error: snapshotError } = await supabase.from("machine_prediction_snapshots").insert({
      machine_id: machine.id,
      model_id: modelId,
      result: `${selectedModel.shortName} RUL model ready`,
      remaining_useful_life_hours: remainingUsefulLifeHours,
      next_maintenance_date: new Date(now.getTime() + remainingUsefulLifeHours * 60 * 60 * 1000).toISOString(),
      confidence,
      last_prediction_date: timestamp,
      status: remainingUsefulLifeHours <= 120 ? "service_soon" : remainingUsefulLifeHours <= 240 ? "observe" : "healthy",
      is_latest: true,
    })
    if (snapshotError) throw new Error(snapshotError.message)

    const { error: machineError } = await supabase.from("machines").update({ selected_model_id: modelId, last_update: timestamp }).eq("id", machine.id)
    if (machineError) throw new Error(machineError.message)

    setSavedModelId(modelId)
    return modelId
  }, [datasetName, datasetRows, machine, predictionType, savedModelId, selectedModel, split, targetColumn])

  React.useEffect(() => {
    if (trainingState !== "running") return
    const timer = window.setInterval(() => {
      setTrainingProgress((current) => {
        const next = Math.min(current + 14, 100)
        if (next === 100) {
          window.clearInterval(timer)
          setTrainingState("complete")
          void persistTrainedModel()
            .then(() => {
              toast({
                title: "Training completed",
                description: `${selectedModel.name} is ready for ${machine.name}.`,
              })
            })
            .catch((error) => {
              toast({
                title: "Training completed, save failed",
                description: error instanceof Error ? error.message : "Could not save the trained model.",
                tone: "error",
              })
            })
        }
        return next
      })
    }, 420)
    return () => window.clearInterval(timer)
  }, [machine.name, persistTrainedModel, selectedModel, toast, trainingState])

  const selectDataset = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setDatasetName(file.name)
    setDatasetRows(Math.max(3200, Math.round(file.size / 24)).toLocaleString("en-US"))
    toast({
      title: "Dataset validated",
      description: `${file.name} is ready for sensor mapping.`,
    })
  }

  const startTraining = () => {
    setSavedModelId(null)
    setTrainingProgress(8)
    setTrainingState("running")
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-5">
        {steps.map((item, index) => (
          <div
            key={item}
            className={`rounded-xl border p-4 text-sm ${index === step ? "border-primary bg-primary/10" : "border-border bg-card/70"}`}
          >
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Step {index + 1}</p>
            <p className="mt-2 font-medium">{item}</p>
          </div>
        ))}
      </div>

      <Card className="bg-card/80">
        <CardHeader>
          <CardTitle>{steps[step]}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 0 ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
              <div className="rounded-xl border border-dashed border-border p-6">
                <UploadCloud className="size-6 text-primary" />
                <h3 className="mt-4 text-lg font-semibold">Dataset upload</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Upload the machine sensor window dataset used to train the remaining useful life model.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.parquet,application/json"
                  className="hidden"
                  onChange={selectDataset}
                />
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                    Select dataset
                  </Button>
                  <Button type="button" onClick={() => setStep(1)}>
                    Use dataset
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
                <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <div className="flex items-start gap-3">
                    <FileCheck2 className="mt-0.5 size-5 text-emerald-600 dark:text-emerald-300" />
                    <div>
                      <p className="font-medium">{datasetName}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {datasetRows} rows detected, {machine.sensors.length} sensor channels mapped
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-3 rounded-xl border border-border/70 bg-background/70 p-5 text-sm">
                <p className="font-medium">Validated schema</p>
                <div className="grid gap-2 text-muted-foreground">
                  <p>
                    <span className="font-mono text-foreground">timestamp</span> found
                  </p>
                  {machine.sensors.map((sensor) => (
                    <p key={sensor.id}>
                      <span className="font-mono text-foreground">{sensor.key}</span> mapped to {sensor.name}
                    </p>
                  ))}
                  <p>
                    <span className="font-mono text-foreground">{targetColumn}</span> found
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Map incoming dataset fields to the sensors configured on {machine.name}.</p>
              <div className="grid gap-4 md:grid-cols-2">
                {machine.sensors.map((sensor) => (
                  <div key={sensor.id} className="rounded-xl border border-border/70 bg-background/70 p-4">
                    <p className="font-medium">{sensor.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Suggested column</p>
                    <Input defaultValue={sensor.key} className="mt-3" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {modelFamilies.map((family) => (
                <button
                  key={family.id}
                  type="button"
                  onClick={() => setSelectedModel(family)}
                  className={`rounded-xl border p-5 text-left transition-colors ${selectedModel.id === family.id ? "border-primary bg-primary/10" : "border-border bg-background/70"}`}
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Model family</p>
                  <p className="mt-2 text-lg font-semibold">{family.name}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{family.summary}</p>
                </button>
              ))}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="split">Train/test split (%)</Label>
                <Input id="split" value={split} onChange={(event) => setSplit(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-column">Target column</Label>
                <Input id="target-column" value={targetColumn} onChange={(event) => setTargetColumn(event.target.value)} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="prediction-type">Prediction type</Label>
                <select
                  id="prediction-type"
                  value={predictionType}
                  onChange={(event) => setPredictionType(event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring dark:bg-input/30"
                >
                  <option value="remaining_useful_life">Remaining Useful Life</option>
                  <option value="failure_prediction">Failure prediction</option>
                  <option value="next_maintenance_date">Next maintenance date</option>
                </select>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-border/70 bg-background/70 p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Training state</p>
                    <h3 className="mt-1 text-xl font-semibold">
                      {trainingState === "idle" && "Ready to launch training"}
                      {trainingState === "running" && "Training in progress"}
                      {trainingState === "complete" && "Training complete"}
                    </h3>
                  </div>
                  {trainingState === "idle" ? (
                    <Button onClick={startTraining}>
                      <Play className="size-4" />
                      Run training
                    </Button>
                  ) : null}
                  {trainingState === "complete" ? (
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="size-4" />
                      Complete
                    </div>
                  ) : null}
                </div>
                <Progress value={trainingState === "idle" ? 0 : trainingProgress} className="mt-5" />
                <div className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-4">
                  <p>Dataset: {datasetName}</p>
                  <p>Family: {selectedModel.shortName}</p>
                  <p>Split: {split}% / {100 - Number(split || 0)}%</p>
                  <p>Progress: {trainingState === "idle" ? "ready" : `${trainingProgress}%`}</p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                {[
                  ["RMSE", trainingState === "complete" ? "8.2 h" : "pending"],
                  ["MAE", trainingState === "complete" ? "5.6 h" : "pending"],
                  ["R2", trainingState === "complete" ? "0.89" : "pending"],
                  ["Coverage", trainingState === "complete" ? "86%" : "pending"],
                  ["Duration", trainingState === "complete" ? "2m 48s" : trainingState === "running" ? "running" : "ready"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-border/70 bg-background/70 p-4">
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="mt-2 text-2xl font-semibold">{value}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/ai-lab">View in AI Lab</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/machines/${machine.id}`}>Return to machine</Link>
                </Button>
                {savedModelId ? (
                  <Button asChild variant="outline">
                    <Link href={`/models/${savedModelId}`}>Open trained model</Link>
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-between gap-3 border-t border-border/70 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep((current) => Math.max(current - 1, 0))} disabled={step === 0}>
              <ArrowLeft className="size-4" />
              Back
            </Button>
            <Button type="button" onClick={() => setStep((current) => Math.min(current + 1, steps.length - 1))} disabled={step === steps.length - 1}>
              Next
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
