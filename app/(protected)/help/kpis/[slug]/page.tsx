import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, BookOpenCheck } from "lucide-react"
import { notFound } from "next/navigation"

import { EmptyState } from "@/components/dashboard/empty-state"
import { PageHeader } from "@/components/dashboard/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { KPI_DEFINITIONS, KPI_HELP_PATH } from "@/lib/kpi-definitions"

export async function generateMetadata(props: PageProps<"/help/kpis/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  const definition = KPI_DEFINITIONS.find((item) => item.slug === slug)

  return {
    title: definition?.label ?? "KPI detail",
  }
}

export default async function KpiHelpDetailPage(props: PageProps<"/help/kpis/[slug]">) {
  const { slug } = await props.params
  const definition = KPI_DEFINITIONS.find((item) => item.slug === slug)

  if (!definition) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="KPI detail"
        title={definition.label}
        description={definition.shortDescription}
        actions={
          <Button asChild variant="outline">
            <Link href={KPI_HELP_PATH}>
              <ArrowLeft className="size-4" />
              Back to KPI guide
            </Link>
          </Button>
        }
      />

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="bg-card/80">
          <CardHeader className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="size-4 text-primary" />
              <CardTitle>How to read this KPI</CardTitle>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{definition.whyItMatters}</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Formula</p>
              <p className="text-sm leading-6 text-foreground">{definition.formula}</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Interpretation</p>
              <ul className="space-y-1 text-sm leading-6 text-muted-foreground">
                {definition.interpretation.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-card/80">
            <CardHeader>
              <CardTitle>What the operator should log</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {definition.operatorInputs.map((input) => (
                <div key={input} className="rounded-lg border border-border/70 bg-background/70 p-3 text-sm text-muted-foreground">
                  {input}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-card/80">
            <CardHeader>
              <CardTitle>Fallback behavior</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="outline" className="mb-3">
                Data quality note
              </Badge>
              <p className="text-sm leading-6 text-muted-foreground">{definition.fallbackBehavior}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <EmptyState
        title="Need a broader KPI refresher?"
        description="Open the full KPI guide to compare formulas, inputs, and reliability tradeoffs side by side."
        action={
          <Button asChild>
            <Link href={KPI_HELP_PATH}>Open KPI guide</Link>
          </Button>
        }
      />
    </div>
  )
}
