// Purpose: Create-a-plan page for coaches and admins (Issue #10/#11).
// The proxy already keeps members out of /plans/new. The session and member lookups run inside
// <Suspense> (same pattern as the members page) because Cache Components requires dynamic data to be streamed.

import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import PlanForm from "@/components/features/plans/PlanForm"
import { getSessionUser } from "@/lib/auth-helpers"
import { listVisibleMembers } from "@/lib/db"

export const metadata: Metadata = {
    title: "Create a plan",
    description: "Create a custom training plan for one of your members.",
}

async function PlanFormLoader() {
    const viewer = await getSessionUser()
    if (!viewer) redirect("/login")
    if (viewer.role === "member") redirect("/dashboard")

    const members = await listVisibleMembers(viewer)

    return (
        <PlanForm
            members={members.map((m) => ({
                id: m.id,
                name: `${m.firstName} ${m.lastName}`,
                isActive: m.status === "active",
            }))}
        />
    )
}

export default function NewPlanPage() {
    return (
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-emerald-950 dark:text-zinc-50">
                Create a fitness plan
            </h1>
            <p className="mt-2 text-stone-600 dark:text-zinc-300">
                Build a training plan for one of your members.
            </p>

            <Suspense
                fallback={
                    <p className="mt-6 text-stone-600 dark:text-zinc-300">
                        Loading form…
                    </p>
                }
            >
                <PlanFormLoader />
            </Suspense>
        </main>
    )
}