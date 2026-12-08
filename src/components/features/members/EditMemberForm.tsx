"use client"

import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

type Props = {
    memberId: string | number
    firstName: string
    lastName: string
    phone: string | null
}

const inputClass =
    "mt-1 block w-full rounded-lg border border-stone-300 bg-white dark:bg-zinc-800 dark:text-zinc-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"

const labelClass = "block text-sm font-medium text-stone-700 dark:text-zinc-300"

export default function EditMemberForm({
    memberId,
    firstName,
    lastName,
    phone,
}: Props) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        setSaving(true)
        setError(null)
        setFieldErrors({})

        try {
            const res = await fetch(`/api/users/${memberId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: form.get("firstName"),
                    lastName: form.get("lastName"),
                    phone: form.get("phone"),
                }),
            })
            const data = await res.json().catch(() => null)

            if (!res.ok) {
                if (data?.errors) setFieldErrors(data.errors)
                setError(data?.error ?? "Could not save changes.")
                return
            }
            setOpen(false)
            router.refresh()
        } catch {
            setError("Network error. Please try again.")
        } finally {
            setSaving(false)
        }
    }

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-stone-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
            >
                Edit details
            </button>
        )
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {error && (
                <div
                    role="status"
                    className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800"
                >
                    {error}
                </div>
            )}

            <div>
                <label htmlFor={`edit-firstName-${memberId}`} className={labelClass}>
                    First name:
                </label>
                <input
                    id={`edit-firstName-${memberId}`}
                    name="firstName"
                    type="text"
                    required
                    defaultValue={firstName}
                    className={inputClass}
                />
                {fieldErrors.firstName && (
                    <p role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.firstName}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor={`edit-lastName-${memberId}`} className={labelClass}>
                    Last name:
                </label>
                <input
                    id={`edit-lastName-${memberId}`}
                    name="lastName"
                    type="text"
                    required
                    defaultValue={lastName}
                    className={inputClass}
                />
                {fieldErrors.lastName && (
                    <p role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.lastName}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor={`edit-phone-${memberId}`} className={labelClass}>
                    Phone number (optional):
                </label>
                <input
                    id={`edit-phone-${memberId}`}
                    name="phone"
                    type="tel"
                    defaultValue={phone ?? ""}
                    className={inputClass}
                />
                {fieldErrors.phone && (
                    <p role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.phone}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-3 pt-1">
                <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-11 items-center rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Save"}
                </button>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    disabled={saving}
                    className="text-sm text-stone-600 dark:text-zinc-300"
                >
                    Cancel
                </button>
            </div>
        </form>
    )
}