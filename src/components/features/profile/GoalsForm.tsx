// Purpose:(Issue #09 UI Deliverable): Client form allowing a member to set or update their fitness goals and
// training preferences via PATCH /api/users/[id] without altering contact details.

"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { FitnessLevel, MemberGoals } from "@/lib/db"

interface GoalsFormProps {
    userId: string
    initialGoals: MemberGoals | null
}

const TRAINING_OPTIONS = [
    { value: "strength", label: "Strength Training" },
    { value: "cardio", label: "Cardio & Conditioning" },
    { value: "hiit", label: "HIIT" },
    { value: "mobility", label: "Mobility & Flexibility" },
    { value: "kettlebells", label: "Kettlebells & Functional" },
]

const inputClass =
    "mt-1 block w-full rounded-lg border border-stone-300 bg-white dark:bg-zinc-800 dark:text-zinc-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"

const labelClass = "block text-sm font-medium text-stone-700 dark:text-zinc-300"

//This component renders a form for members to set or update their fitness goals and training preferences. It handles form submission to PATCH /api/users/[id] with validation feedback.
export default function GoalsForm({ userId, initialGoals }: GoalsFormProps) {
    const router = useRouter()
    const [primaryGoal, setPrimaryGoal] = useState(
        initialGoals?.primaryGoal ?? ""
    )
    const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel | "">(
        initialGoals?.fitnessLevel ?? ""
    )
    const [daysAvailablePerWeek, setDaysAvailablePerWeek] = useState<string>(
        initialGoals?.daysAvailablePerWeek
            ? String(initialGoals.daysAvailablePerWeek)
            : "3"
    )
    const [preferredTrainingTypes, setPreferredTrainingTypes] = useState<
        string[]
    >(initialGoals?.preferredTrainingTypes ?? [])
    const [limitations, setLimitations] = useState(
        initialGoals?.limitations ?? ""
    )

    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [statusMessage, setStatusMessage] = useState<{
        type: "success" | "error"
        text: string
    } | null>(null)
    const [saving, setSaving] = useState(false)

    // Toggles a training preference checkbox on or off
    function toggleTrainingType(value: string) {
        setPreferredTrainingTypes((prev) =>
            prev.includes(value)
                ? prev.filter((item) => item !== value)
                : [...prev, value]
        )
    }

    // Submits updated fitness goals and preferences to PATCH /api/users/[id]
    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setFieldErrors({})
        setStatusMessage(null)
        setSaving(true)

        try {
            const response = await fetch(`/api/users/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    primaryGoal,
                    fitnessLevel,
                    daysAvailablePerWeek: Number(daysAvailablePerWeek),
                    preferredTrainingTypes,
                    limitations,
                }),
            })

            const data = await response.json().catch(() => null)

            if (!response.ok) {
                if (data?.errors) {
                    setFieldErrors(data.errors)
                }
                setStatusMessage({
                    type: "error",
                    text: data?.error ?? "Unable to save fitness goals.",
                })
                return
            }

            setStatusMessage({
                type: "success",
                text: "Fitness goals and training preferences saved.",
            })
            router.refresh()
        } catch {
            setStatusMessage({
                type: "error",
                text: "Network error while saving your goals. Please try again.",
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-8">
            <h2 className="text-xl font-bold text-emerald-950 dark:text-zinc-50">
                Fitness Goals &amp; Training Preferences
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                Share your targets and schedule so your coach can tailor your
                workout plan.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {statusMessage && (
                    <div
                        role="status"
                        className={`rounded-lg border p-3 text-sm ${
                            statusMessage.type === "success"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                : "border-red-300 bg-red-50 text-red-800"
                        }`}
                    >
                        {statusMessage.text}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 dark:text-zinc-50">
                    <div>
                        <label
                            htmlFor="goals-primaryGoal"
                            className={labelClass}
                        >
                            Primary goal:
                        </label>
                        <select
                            id="goals-primaryGoal"
                            name="primaryGoal"
                            value={primaryGoal}
                            onChange={(e) => setPrimaryGoal(e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Select a goal...</option>
                            <option value="weight_loss">Weight Loss</option>
                            <option value="muscle_gain">Muscle Gain</option>
                            <option value="endurance">Endurance</option>
                            <option value="general">General Wellness</option>
                        </select>
                        {fieldErrors.primaryGoal && (
                            <p
                                role="alert"
                                className="mt-1 text-xs text-red-800 dark:text-red-300"
                            >
                                {fieldErrors.primaryGoal}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="goals-fitnessLevel"
                            className={labelClass}
                        >
                            Fitness level:
                        </label>
                        <select
                            id="goals-fitnessLevel"
                            name="fitnessLevel"
                            value={fitnessLevel}
                            onChange={(e) =>
                                setFitnessLevel(
                                    e.target.value as FitnessLevel | ""
                                )
                            }
                            className={inputClass}
                        >
                            <option value="">Select level...</option>
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                        {fieldErrors.fitnessLevel && (
                            <p
                                role="alert"
                                className="mt-1 text-xs text-red-800 dark:text-red-300"
                            >
                                {fieldErrors.fitnessLevel}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="goals-daysPerWeek"
                            className={labelClass}
                        >
                            Days available / week
                        </label>
                        <input
                            id="goals-daysPerWeek"
                            name="daysAvailablePerWeek"
                            type="number"
                            min={1}
                            max={7}
                            value={daysAvailablePerWeek}
                            onChange={(e) =>
                                setDaysAvailablePerWeek(e.target.value)
                            }
                            className={inputClass}
                        />
                        {fieldErrors.daysAvailablePerWeek && (
                            <p
                                role="alert"
                                className="mt-1 text-xs text-red-800 dark:text-red-300"
                            >
                                {fieldErrors.daysAvailablePerWeek}
                            </p>
                        )}
                    </div>
                </div>

                <fieldset>
                    <legend className={labelClass}>
                        Preferred training types
                    </legend>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 dark:text-zinc-50">
                        {TRAINING_OPTIONS.map((option) => {
                            const checked = preferredTrainingTypes.includes(
                                option.value
                            )
                            return (
                                <label
                                    key={option.value}
                                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm ${
                                        checked
                                            ? "border-emerald-700 bg-emerald-50 font-medium text-emerald-950"
                                            : "border-stone-200 text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() =>
                                            toggleTrainingType(option.value)
                                        }
                                        className="h-4 w-4 rounded border-stone-300 text-emerald-800 focus:ring-emerald-700"
                                    />
                                    <span>{option.label}</span>
                                </label>
                            )
                        })}
                    </div>
                    {fieldErrors.preferredTrainingTypes && (
                        <p
                            role="alert"
                            className="mt-1 text-xs text-red-800 dark:text-red-300"
                        >
                            {fieldErrors.preferredTrainingTypes}
                        </p>
                    )}
                </fieldset>

                <div>
                    <label htmlFor="goals-limitations" className={labelClass}>
                        Injuries or physical limitations (optional)
                    </label>
                    <textarea
                        id="goals-limitations"
                        name="limitations"
                        rows={3}
                        placeholder="Let your coach know about any joint sensitivity, past injuries, or equipment limits."
                        value={limitations}
                        onChange={(e) => setLimitations(e.target.value)}
                        className={inputClass}
                    />
                    {fieldErrors.limitations && (
                        <p
                            role="alert"
                            className="mt-1 text-xs text-red-800 dark:text-red-300"
                        >
                            {fieldErrors.limitations}
                        </p>
                    )}
                </div>

                <div className="pt-1">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex min-h-11 items-center rounded-lg bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
                    >
                        {saving ? "Saving..." : "Save Fitness Goals"}
                    </button>
                </div>
            </form>
        </section>
    )
}
