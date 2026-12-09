// Purpose: (Issue #10/#11 UI) Client form for a coach to create a plan with workouts and exercises
// via POST /api/plans, showing missing fields and server errors (forbidden, inactive profile).

"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"

interface MemberOption {
    id: string
    name: string
    isActive: boolean
}

interface ExerciseState {
    name: string
    sets: string
    reps: string
    durationSeconds: string
    restSeconds: string
    notes: string
}

interface WorkoutState {
    name: string
    weekNumber: string
    dayOfWeek: string
    durationMinutes: string
    instructions: string
    exercises: ExerciseState[]
}

const emptyExercise = (): ExerciseState => ({
    name: "",
    sets: "",
    reps: "",
    durationSeconds: "",
    restSeconds: "",
    notes: "",
})

const emptyWorkout = (): WorkoutState => ({
    name: "",
    weekNumber: "1",
    dayOfWeek: "",
    durationMinutes: "",
    instructions: "",
    exercises: [emptyExercise()],
})

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const inputClass =
    "mt-1 block w-full rounded-lg border border-stone-300 bg-white dark:bg-zinc-800 dark:text-zinc-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
const labelClass = "block text-sm font-medium text-stone-700 dark:text-zinc-300"
const errorClass = "mt-1 text-sm text-red-800 dark:text-red-300"
const buttonClass =
    "rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-800 hover:bg-stone-100 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"

// Turns an error key like "workouts.0.exercises.1.name" into a readable label for the summary list
function labelFor(key: string): string {
    const parts = key.split(".")
    if (parts[0] === "workouts" && parts.length === 1)
        return "Schedule (workouts)"
    if (parts[0] !== "workouts") {
        const names: Record<string, string> = {
            memberId: "Member",
            title: "Title",
            description: "Description",
            objectives: "Objectives",
            startDate: "Start date",
            endDate: "End date",
        }
        return names[key] ?? key
    }
    const workout = `Workout ${Number(parts[1]) + 1}`
    if (parts[2] === "exercises") {
        if (parts.length === 3) return `${workout}: exercises`
        return `${workout}, exercise ${Number(parts[3]) + 1}: ${parts[4]}`
    }
    return `${workout}: ${parts[2]}`
}

//This component renders the create-plan form and submits it to POST /api/plans.
export default function PlanForm({ members }: { members: MemberOption[] }) {
    const router = useRouter()
    const [memberId, setMemberId] = useState("")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [objectives, setObjectives] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [workouts, setWorkouts] = useState<WorkoutState[]>([emptyWorkout()])

    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)

    function updateWorkout(wi: number, changes: Partial<WorkoutState>) {
        setWorkouts((list) =>
            list.map((w, i) => (i === wi ? { ...w, ...changes } : w))
        )
    }

    function updateExercise(
        wi: number,
        ei: number,
        changes: Partial<ExerciseState>
    ) {
        setWorkouts((list) =>
            list.map((w, i) =>
                i === wi
                    ? {
                          ...w,
                          exercises: w.exercises.map((ex, j) =>
                              j === ei ? { ...ex, ...changes } : ex
                          ),
                      }
                    : w
            )
        )
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setFieldErrors({})
        setFormError(null)
        setSaving(true)

        try {
            const response = await fetch("/api/plans", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    memberId,
                    title,
                    description,
                    objectives,
                    startDate,
                    endDate,
                    workouts,
                }),
            })
            const data = await response.json()

            if (response.status === 201) {
                router.push(`/plans/${data.plan.id}`)
                return
            }

            if (response.status === 400 && data.errors) {
                setFieldErrors(data.errors)
                setFormError(data.error)
                return
            }

            // 401, 403 (not your member), 404, 422 (inactive profile), 500
            setFormError(
                data.error ?? "Something went wrong. Please try again."
            )
        } catch {
            setFormError("Network error. Check your connection and try again.")
        } finally {
            setSaving(false)
        }
    }

    const missing = Object.keys(fieldErrors)

    return (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
            {formError && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
                >
                    <p className="font-medium">{formError}</p>
                    {missing.length > 0 && (
                        <ul className="mt-2 list-disc pl-5">
                            {missing.map((key) => (
                                <li key={key}>
                                    {labelFor(key)}: {fieldErrors[key]}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <div>
                <label htmlFor="memberId" className={labelClass}>
                    Member
                </label>
                <select
                    id="memberId"
                    value={memberId}
                    onChange={(e) => setMemberId(e.target.value)}
                    className={inputClass}
                    aria-invalid={!!fieldErrors.memberId}
                >
                    <option value="">Choose a member</option>
                    {members.map((m) => (
                        <option key={m.id} value={m.id}>
                            {m.name}
                            {m.isActive ? "" : " (inactive profile)"}
                        </option>
                    ))}
                </select>
                {fieldErrors.memberId && (
                    <p className={errorClass}>{fieldErrors.memberId}</p>
                )}
            </div>

            <div>
                <label htmlFor="title" className={labelClass}>
                    Title
                </label>
                <input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputClass}
                    aria-invalid={!!fieldErrors.title}
                />
                {fieldErrors.title && (
                    <p className={errorClass}>{fieldErrors.title}</p>
                )}
            </div>

            <div>
                <label htmlFor="description" className={labelClass}>
                    Description
                </label>
                <textarea
                    id="description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={inputClass}
                    aria-invalid={!!fieldErrors.description}
                />
                {fieldErrors.description && (
                    <p className={errorClass}>{fieldErrors.description}</p>
                )}
            </div>

            <div>
                <label htmlFor="objectives" className={labelClass}>
                    Objectives
                </label>
                <textarea
                    id="objectives"
                    rows={3}
                    value={objectives}
                    onChange={(e) => setObjectives(e.target.value)}
                    className={inputClass}
                    aria-invalid={!!fieldErrors.objectives}
                />
                {fieldErrors.objectives && (
                    <p className={errorClass}>{fieldErrors.objectives}</p>
                )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="startDate" className={labelClass}>
                        Start date
                    </label>
                    <input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className={inputClass}
                        aria-invalid={!!fieldErrors.startDate}
                    />
                    {fieldErrors.startDate && (
                        <p className={errorClass}>{fieldErrors.startDate}</p>
                    )}
                </div>
                <div>
                    <label htmlFor="endDate" className={labelClass}>
                        End date (optional)
                    </label>
                    <input
                        id="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className={inputClass}
                        aria-invalid={!!fieldErrors.endDate}
                    />
                    {fieldErrors.endDate && (
                        <p className={errorClass}>{fieldErrors.endDate}</p>
                    )}
                </div>
            </div>

            <section className="space-y-4">
                <h2 className="text-lg font-semibold text-stone-900 dark:text-zinc-100">
                    Schedule
                </h2>
                {fieldErrors.workouts && (
                    <p className={errorClass}>{fieldErrors.workouts}</p>
                )}

                {workouts.map((w, wi) => (
                    <fieldset
                        key={wi}
                        className="space-y-3 rounded-lg border border-stone-300 p-4 dark:border-zinc-700"
                    >
                        <legend className="px-1 text-sm font-medium text-stone-800 dark:text-zinc-200">
                            Workout {wi + 1}
                        </legend>

                        <div>
                            <label
                                htmlFor={`w${wi}-name`}
                                className={labelClass}
                            >
                                Workout name
                            </label>
                            <input
                                id={`w${wi}-name`}
                                value={w.name}
                                onChange={(e) =>
                                    updateWorkout(wi, { name: e.target.value })
                                }
                                className={inputClass}
                            />
                            {fieldErrors[`workouts.${wi}.name`] && (
                                <p className={errorClass}>
                                    {fieldErrors[`workouts.${wi}.name`]}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor={`w${wi}-week`}
                                    className={labelClass}
                                >
                                    Week
                                </label>
                                <input
                                    id={`w${wi}-week`}
                                    type="number"
                                    min={1}
                                    value={w.weekNumber}
                                    onChange={(e) =>
                                        updateWorkout(wi, {
                                            weekNumber: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                                {fieldErrors[`workouts.${wi}.weekNumber`] && (
                                    <p className={errorClass}>
                                        {
                                            fieldErrors[
                                                `workouts.${wi}.weekNumber`
                                            ]
                                        }
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor={`w${wi}-day`}
                                    className={labelClass}
                                >
                                    Day
                                </label>
                                <select
                                    id={`w${wi}-day`}
                                    value={w.dayOfWeek}
                                    onChange={(e) =>
                                        updateWorkout(wi, {
                                            dayOfWeek: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                >
                                    <option value="">Any day</option>
                                    {DAYS.map((d, i) => (
                                        <option key={d} value={i + 1}>
                                            {d}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label
                                    htmlFor={`w${wi}-mins`}
                                    className={labelClass}
                                >
                                    Minutes
                                </label>
                                <input
                                    id={`w${wi}-mins`}
                                    type="number"
                                    min={1}
                                    value={w.durationMinutes}
                                    onChange={(e) =>
                                        updateWorkout(wi, {
                                            durationMinutes: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                                {fieldErrors[
                                    `workouts.${wi}.durationMinutes`
                                ] && (
                                    <p className={errorClass}>
                                        {
                                            fieldErrors[
                                                `workouts.${wi}.durationMinutes`
                                            ]
                                        }
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor={`w${wi}-notes`}
                                className={labelClass}
                            >
                                Instructions (optional)
                            </label>
                            <textarea
                                id={`w${wi}-notes`}
                                rows={2}
                                value={w.instructions}
                                onChange={(e) =>
                                    updateWorkout(wi, {
                                        instructions: e.target.value,
                                    })
                                }
                                className={inputClass}
                            />
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-stone-800 dark:text-zinc-200">
                                Exercises
                            </h3>
                            {fieldErrors[`workouts.${wi}.exercises`] && (
                                <p className={errorClass}>
                                    {fieldErrors[`workouts.${wi}.exercises`]}
                                </p>
                            )}

                            {w.exercises.map((ex, ei) => {
                                const key = (f: string) =>
                                    `workouts.${wi}.exercises.${ei}.${f}`
                                return (
                                    <div
                                        key={ei}
                                        className="space-y-2 rounded-lg bg-stone-50 p-3 dark:bg-zinc-900"
                                    >
                                        <div>
                                            <label
                                                htmlFor={`w${wi}e${ei}-name`}
                                                className={labelClass}
                                            >
                                                Exercise name
                                            </label>
                                            <input
                                                id={`w${wi}e${ei}-name`}
                                                value={ex.name}
                                                onChange={(e) =>
                                                    updateExercise(wi, ei, {
                                                        name: e.target.value,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                            {fieldErrors[key("name")] && (
                                                <p className={errorClass}>
                                                    {fieldErrors[key("name")]}
                                                </p>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                            {(
                                                [
                                                    ["sets", "Sets"],
                                                    ["reps", "Reps"],
                                                    [
                                                        "durationSeconds",
                                                        "Seconds",
                                                    ],
                                                    ["restSeconds", "Rest (s)"],
                                                ] as const
                                            ).map(([field, label]) => (
                                                <div key={field}>
                                                    <label
                                                        htmlFor={`w${wi}e${ei}-${field}`}
                                                        className={labelClass}
                                                    >
                                                        {label}
                                                    </label>
                                                    <input
                                                        id={`w${wi}e${ei}-${field}`}
                                                        type="number"
                                                        min={1}
                                                        value={ex[field]}
                                                        onChange={(e) =>
                                                            updateExercise(
                                                                wi,
                                                                ei,
                                                                {
                                                                    [field]:
                                                                        e.target
                                                                            .value,
                                                                }
                                                            )
                                                        }
                                                        className={inputClass}
                                                    />
                                                    {fieldErrors[
                                                        key(field)
                                                    ] && (
                                                        <p
                                                            className={
                                                                errorClass
                                                            }
                                                        >
                                                            {
                                                                fieldErrors[
                                                                    key(field)
                                                                ]
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                        <div>
                                            <label
                                                htmlFor={`w${wi}e${ei}-notes`}
                                                className={labelClass}
                                            >
                                                Notes (optional)
                                            </label>
                                            <input
                                                id={`w${wi}e${ei}-notes`}
                                                value={ex.notes}
                                                onChange={(e) =>
                                                    updateExercise(wi, ei, {
                                                        notes: e.target.value,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </div>
                                        {w.exercises.length > 1 && (
                                            <button
                                                type="button"
                                                className={buttonClass}
                                                onClick={() =>
                                                    updateWorkout(wi, {
                                                        exercises:
                                                            w.exercises.filter(
                                                                (_, j) =>
                                                                    j !== ei
                                                            ),
                                                    })
                                                }
                                            >
                                                Remove exercise
                                            </button>
                                        )}
                                    </div>
                                )
                            })}

                            <button
                                type="button"
                                className={buttonClass}
                                onClick={() =>
                                    updateWorkout(wi, {
                                        exercises: [
                                            ...w.exercises,
                                            emptyExercise(),
                                        ],
                                    })
                                }
                            >
                                Add exercise
                            </button>
                        </div>

                        {workouts.length > 1 && (
                            <button
                                type="button"
                                className={buttonClass}
                                onClick={() =>
                                    setWorkouts((list) =>
                                        list.filter((_, i) => i !== wi)
                                    )
                                }
                            >
                                Remove workout
                            </button>
                        )}
                    </fieldset>
                ))}

                <button
                    type="button"
                    className={buttonClass}
                    onClick={() =>
                        setWorkouts((list) => [...list, emptyWorkout()])
                    }
                >
                    Add workout
                </button>
            </section>

            <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-800 px-5 py-2.5 font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
            >
                {saving ? "Saving…" : "Save plan"}
            </button>
        </form>
    )
}
