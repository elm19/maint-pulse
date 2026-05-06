"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2, UploadCloud } from "lucide-react"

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
  const [step, setStep] = React.useState(0)
  const [selectedModel, setSelectedModel] = React.useState(modelFamilies[0])
  const [targetColumn, setTargetColumn] = React.useState("failure_horizon_hours")
  const [predictionType, setPredictionType] = React.useState("remaining_useful_life")
  const [split, setSplit] = React.useState("80")
  const [trainingState, setTrainingState] = React.useState<"idle" | "running" | "complete">("idle")

  React.useEffect(() => {
    if (step !== 4 || trainingState !== "running") return
    const timer = window.setTimeout(() => {
      setTrainingState("complete")
      toast({
        title: "Mock training completed",
        description: `${selectedModel.name} finished for ${machine.name}.`,
      })
    }, 1600)
    return () => window.clearTimeout(timer)
  }, [machine.name, selectedModel, step, toast, trainingState])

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
                <h3 className="mt-4 text-lg font-semibold">Mock dataset upload</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Drop a CSV, XLSX, or parquet file here later. For now, this step is a polished placeholder with clear expectations.
                </p>
                <Button className="mt-5" variant="outline">Select dataset</Button>
              </div>
              <div className="space-y-3 rounded-xl border border-border/70 bg-background/70 p-5 text-sm">
                <p className="font-medium">Expected columns</p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>`timestamp`</li>
                  <li>One column for each mapped sensor</li>
                  <li>`target` or outcome column for training</li>
                  <li>Optional cycle, batch, or work order identifiers</li>
                </ul>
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
                      {trainingState === "idle" && "Ready to launch mock training"}
                      {trainingState === "running" && "Training in progress"}
                      {trainingState === "complete" && "Training complete"}
                    </h3>
                  </div>
                  {trainingState === "idle" ? (
                    <Button onClick={() => setTrainingState("running")}>Run mock training</Button>
                  ) : null}
                  {trainingState === "complete" ? (
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="size-4" />
                      Complete
                    </div>
                  ) : null}
                </div>
                <Progress value={trainingState === "idle" ? 8 : trainingState === "running" ? 66 : 100} className="mt-5" />
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                {[
                  ["RMSE", "8.2 h"],
                  ["MAE", "5.6 h"],
                  ["R²", "0.89"],
                  ["F1-score", "0.87"],
                  ["Duration", "11m 08s"],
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
