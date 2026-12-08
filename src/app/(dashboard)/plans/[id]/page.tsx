// Purpose: Shows one fitness plan and its workouts to the plan's member, their coach, or an admin (Issue 11).

import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import PlanDetails from "@/components/features/plans/PlanDetails"
import PlanDetailsSkeleton from "@/components/features/plans/PlanDetailsSkeleton"
import { canViewMember } from "@/lib/access-control"
import { getSessionUser } from "@/lib/auth-helpers"
import { getPlanById, getUserById, listWorkoutsByPlanId } from "@/lib/db"

export const metadata: Metadata = {
    title: "Fitness Plan",
    description: "View a fitness plan with its workouts and exercises.",
}

type PlanPageProps = {
    params: Promise<{ id: string }>
}

async function PlanContent({ params }: PlanPageProps) {
    const user = await getSessionUser()

    if (!user) {
        redirect("/login")
    }

    const { id } = await params

    // Plan ids are whole numbers, so anything else can't be a real plan
    if (!/^\d+$/.test(id)) {
        notFound()
    }

    const plan = await getPlanById(id)

    if (!plan) {
        notFound()
    }

    // Only the plan's member, their assigned coach, or an admin can see it
    const member = await getUserById(String(plan.memberId))

    if (!member || !canViewMember(user, member)) {
        return (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-emerald-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50">
                <h2 className="text-lg font-semibold">Access denied</h2>
                <p className="mt-1">
                    You don&apos;t have permission to view this plan.
                </p>
            </div>
        )
    }

    const workouts = await listWorkoutsByPlanId(id)

    return <PlanDetails plan={plan} workouts={workouts} />
}

export default function PlanPage({ params }: PlanPageProps) {
    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-3xl font-bold text-emerald-950 dark:text-zinc-50">
                    Fitness Plan
                </h1>
                <Link
                    href="/dashboard"
                    className="inline-flex min-h-11 items-center self-start rounded-lg bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 sm:self-auto"
                >
                    Back to Dashboard
                </Link>
            </div>

            <div className="mt-8 max-w-3xl">
                <Suspense fallback={<PlanDetailsSkeleton />}>
                    <PlanContent params={params} />
                </Suspense>
            </div>
        </main>
    )
}
