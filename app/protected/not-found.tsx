import Link from "next/link"
import { SearchX } from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { Button } from "@/components/ui/button"

export default function ProtectedNotFound() {
  return (
    <div className="py-10">
      <EmptyState
        title="We couldn't find that resource"
        description="The machine or model you asked for does not exist in the current mock dataset. Head back to the fleet or AI Lab and keep exploring from there."
        icon={<SearchX className="size-5 text-primary" />}
        action={
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/protected/machines">Browse machines</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/protected/ai-lab">Open AI Lab</Link>
            </Button>
          </div>
        }
      />
    </div>
  )
}
