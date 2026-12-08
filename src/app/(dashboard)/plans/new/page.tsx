// Purpose: Create-a-plan page for coaches and admins (Issue #10/#11).
// The proxy already keeps members out of /plans/new; this page loads the members the viewer may plan for.

import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth-helpers"
import { listVisibleMembers } from "@/lib/db"
import PlanForm from "@/components/features/plans/PlanForm"

export default async function NewPlanPage() {
    const viewer = await getSessionUser()
    if (!viewer) redirect("/login")
    if (viewer.role === "member") redirect("/dashboard")

    const members = await listVisibleMembers(viewer)

    return (
        <div className="mx-auto max-w-3xl px-4 py-8">
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-zinc-100">
                Create a fitness plan
            </h1>
            <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400">
                Build a training plan for one of your members.
            </p>
            <PlanForm
                members={members.map((m) => ({
                    id: m.id,
                    name: `${m.firstName} ${m.lastName}`,
                    isActive: m.status === "active",
                }))}
            />
        </div>
    )
}
