// Purpose: Shows one fitness plan with its dates, objectives, and each workout's exercises (Issue 11).

import type { Exercise, FitnessPlan, Workout } from "@/lib/db"

type PlanDetailsProps = {
    plan: FitnessPlan
    workouts: Workout[]
}

const cardClass =
    "rounded-xl border border-stone-200 bg-white p-6 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-8"

// day_of_week in the database is 1 to 7, so Monday is index 0
const dayNames = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
]

// Turns "2026-12-09" into "Dec 9, 2026"
export function formatDate(value: string | null): string {
    if (!value) {
        return "Not set"
    }

    return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
        dateStyle: "medium",
        timeZone: "UTC",
    })
}

// Turns sets, reps, and times into one line, like "3 sets · 12 reps · Rest 60 sec"
function formatExercise(exercise: Exercise): string {
    const parts: string[] = []

    if (exercise.sets) parts.push(`${exercise.sets} sets`)
    if (exercise.reps) parts.push(`${exercise.reps} reps`)
    if (exercise.durationSeconds) parts.push(`${exercise.durationSeconds} sec`)
    if (exercise.restSeconds) parts.push(`Rest ${exercise.restSeconds} sec`)

    return parts.join(" · ")
}

export default function PlanDetails({ plan, workouts }: PlanDetailsProps) {
    return (
        <div className="space-y-8">
            <section className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-emerald-950 dark:text-zinc-50">
                        {plan.title}
                    </h2>
                    <span className="rounded-full bg-emerald-950 px-3 py-1 text-xs font-semibold uppercase text-white dark:bg-amber-300 dark:text-emerald-950">
                        {plan.status}
                    </span>
                </div>

                {plan.description && (
                    <p className="mt-2 text-stone-600 dark:text-zinc-300">
                        {plan.description}
                    </p>
                )}

                <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                        <dt className="text-sm font-medium text-stone-600 dark:text-zinc-300">
                            Start date
                        </dt>
                        <dd className="mt-1 text-stone-900 dark:text-zinc-50">
                            {formatDate(plan.startDate)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm font-medium text-stone-600 dark:text-zinc-300">
                            End date
                        </dt>
                        <dd className="mt-1 text-stone-900 dark:text-zinc-50">
                            {formatDate(plan.endDate)}
                        </dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-stone-600 dark:text-zinc-300">
                            Objectives
                        </dt>
                        <dd className="mt-1 text-stone-900 dark:text-zinc-50">
                            {plan.objectives}
                        </dd>
                    </div>
                </dl>
            </section>

            <section aria-labelledby="workouts-heading">
                <h2
                    id="workouts-heading"
                    className="text-xl font-semibold text-emerald-950 dark:text-zinc-50"
                >
                    Workouts
                </h2>

                {workouts.length === 0 ? (
                    <p className="mt-2 text-stone-600 dark:text-zinc-300">
                        No workouts have been added to this plan yet.
                    </p>
                ) : (
                    <ol className="mt-4 space-y-6">
                        {workouts.map((workout) => (
                            <li key={workout.id} className={cardClass}>
                                <h3 className="text-lg font-semibold text-emerald-950 dark:text-zinc-50">
                                    {workout.name}
                                </h3>
                                <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                                    Week {workout.weekNumber}
                                    {workout.dayOfWeek !== null &&
                                        ` · ${dayNames[workout.dayOfWeek - 1]}`}
                                    {workout.durationMinutes !== null &&
                                        ` · ${workout.durationMinutes} min`}
                                </p>

                                {workout.instructions && (
                                    <p className="mt-3 text-stone-900 dark:text-zinc-50">
                                        {workout.instructions}
                                    </p>
                                )}

                                <ol className="mt-4 divide-y divide-stone-200 border-t border-stone-200 dark:divide-zinc-700 dark:border-zinc-700">
                                    {workout.exercises.map((exercise) => (
                                        <li
                                            key={exercise.position}
                                            className="py-3"
                                        >
                                            <p className="font-medium text-stone-900 dark:text-zinc-50">
                                                {exercise.position}.{" "}
                                                {exercise.name}
                                            </p>
                                            <p className="text-sm text-stone-600 dark:text-zinc-300">
                                                {formatExercise(exercise)}
                                            </p>
                                            {exercise.notes && (
                                                <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                                                    {exercise.notes}
                                                </p>
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </div>
    )
}
