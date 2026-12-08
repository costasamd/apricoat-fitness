"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import type { CoachOption } from "@/lib/db"

type Props = {
    memberId: string | number
    currentCoachId: string | number | null
    coaches: CoachOption[]
}

export default function AssignCoachSelect({ memberId, currentCoachId, coaches }: Props) {
    const router = useRouter()
    const [value, setValue] = useState(currentCoachId == null ? "" : String(currentCoachId))
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const previous = value
        const next = e.target.value
        setValue(next)
        setSaving(true)
        setError(null)

        const res = await fetch(`/api/users/${memberId}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ coachId: next === "" ? null : Number(next) }),
        })
        setSaving(false)

        if (!res.ok) {
            const data = await res.json().catch(() => null)
            setValue(previous)
            setError(data?.error ?? "Could not update coach.")
            return
        }
        router.refresh()
    }

    return (
        <div>
            <label className="text-sm text-stone-600 dark:text-zinc-300" htmlFor={`coach-${memberId}`}>
                Coach
            </label>
            <select
                id={`coach-${memberId}`}
                value={value}
                onChange={onChange}
                disabled={saving}
                className="mt-1 block w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 dark:bg-zinc-800 dark:text-zinc-300"
            >
                <option value="">No coach</option>
                {coaches.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                        {c.firstName} {c.lastName}
                    </option>
                ))}
            </select>
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    )
}