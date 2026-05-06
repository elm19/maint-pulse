import { AddMachineForm } from "@/components/forms/add-machine-form"
import { PageHeader } from "@/components/dashboard/page-header"

export const metadata = {
  title: "Add a machine",
}

export default function AddMachinePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Machine onboarding"
        title="Add a machine"
        description="Stage a new industrial asset with notes, location, operating status, and a flexible sensor list."
      />
      <AddMachineForm />
    </div>
  )
}
