// Purpose: Lists a member's fitness plans with a link to each plan's details page (Issue 11).

import Link from "next/link"
import { formatDate } from "@/components/features/plans/PlanDetails"
import type { FitnessPlan } from "@/lib/db"

type PlanListProps = {
    plans: FitnessPlan[]
}

export default function PlanList({ plans }: PlanListProps) {
    if (plans.length === 0) {
        return (
            <p className="text-sm text-stone-600 dark:text-zinc-300">
                No fitness plans have been assigned to you yet. Your coach will
                add one soon.
            </p>
        )
    }

    return (
        <ul className="divide-y divide-stone-200 dark:divide-zinc-700">
            {plans.map((plan) => (
                <li
                    key={plan.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                    <div>
                        <Link
                            href={`/plans/${plan.id}`}
                            className="inline-flex min-h-11 items-center font-semibold text-emerald-950 underline underline-offset-4 hover:text-amber-800 dark:text-zinc-50 dark:hover:text-amber-300"
                        >
                            {plan.title}
                        </Link>
                        <p className="text-sm text-stone-600 dark:text-zinc-300">
                            {formatDate(plan.startDate)} to{" "}
                            {formatDate(plan.endDate)}
                        </p>
                    </div>
                    <span className="rounded-full bg-emerald-950 px-3 py-1 text-xs font-semibold uppercase text-white dark:bg-amber-300 dark:text-emerald-950">
                        {plan.status}
                    </span>
                </li>
            ))}
        </ul>
    )
}
