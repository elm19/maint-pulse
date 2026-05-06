import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, BarChart3, Braces, Database, Gauge, Layers3 } from "lucide-react"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/dashboard/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getModelFamily, modelFamilies } from "@/lib/model-families"

export function generateStaticParams() {
  return modelFamilies.map((family) => ({ familyId: family.id }))
}

export async function generateMetadata(props: PageProps<"/ai-lab/families/[familyId]">): Promise<Metadata> {
  const { familyId } = await props.params
  const family = getModelFamily(familyId)

  return {
    title: family?.name ?? "Model family",
  }
}

export default async function ModelFamilyPage(props: PageProps<"/ai-lab/families/[familyId]">) {
  const { familyId } = await props.params
  const family = getModelFamily(familyId)

  if (!family) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Model family"
        title={family.name}
        description={family.summary}
        actions={
          <Button asChild variant="outline">
            <Link href="/ai-lab">
              <ArrowLeft className="size-4" />
              Back to AI Lab
            </Link>
          </Button>
        }
      />

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="bg-card/80">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers3 className="size-4 text-primary" />
              <CardTitle>Architecture</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{family.category}</Badge>
              <Badge variant="outline">remaining useful life</Badge>
              <Badge variant="outline">confidence output</Badge>
            </div>
            <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
              {family.architecture.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Gauge className="size-4 text-primary" />
              <CardTitle>When to use it</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
              {family.bestFor.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Input shape</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>{family.inputShape}</p>
            <p>{family.windowing}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Target and output</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>{family.trainingTarget}</p>
            <p>{family.output}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Confidence</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">{family.confidence}</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="bg-card/80">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="size-4 text-primary" />
              <CardTitle>Preprocessing pipeline</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
              {family.preprocessing.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-primary" />
              <CardTitle>Evaluation metrics</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {family.evaluationMetrics.map((metric) => (
              <div key={metric.name} className="rounded-lg border border-border/70 bg-background/70 p-3">
                <p className="text-sm font-medium">{metric.name}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{metric.purpose}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="bg-card/80">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Braces className="size-4 text-primary" />
            <CardTitle>Accepted dataset example</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg border border-border/70 bg-background/80 p-4 text-xs leading-6 text-muted-foreground">
            {family.datasetExample}
          </pre>
        </CardContent>
      </Card>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Python implementation notes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
              {family.implementationNotes.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Limitations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
              {family.limitations.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
