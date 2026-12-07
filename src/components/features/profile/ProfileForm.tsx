// Purpose:(Issue #07 UI Deliverable):Client form allowing a user to update their contact details (firstName,
// lastName, phone) via PATCH /api/users/[id] with field-level validation feedback.

"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { User } from "@/lib/db"

interface ProfileFormProps {
    user: Pick<User, "id" | "email" | "firstName" | "lastName" | "phone">
}

const inputClass =
    "mt-1 block w-full rounded-lg border border-stone-300 bg-white dark:bg-zinc-800 dark:text-zinc-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"

const labelClass = "block text-sm font-medium text-stone-700 dark:text-zinc-300"

//This component renders a form for users to update their contact details (first name, last name, phone). It handles form submission to PATCH /api/users/[id] with validation feedback.
export default function ProfileForm({ user }: ProfileFormProps) {
    const router = useRouter()
    const [firstName, setFirstName] = useState(user.firstName)
    const [lastName, setLastName] = useState(user.lastName)
    const [phone, setPhone] = useState(user.phone ?? "")
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [statusMessage, setStatusMessage] = useState<{
        type: "success" | "error"
        text: string
    } | null>(null)
    const [saving, setSaving] = useState(false)

    // Submits updated contact details to PATCH /api/users/[id]
    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setFieldErrors({})
        setStatusMessage(null)
        setSaving(true)

        try {
            const response = await fetch(`/api/users/${user.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    phone,
                }),
            })

            const data = await response.json().catch(() => null)

            if (!response.ok) {
                if (data?.errors) {
                    setFieldErrors(data.errors)
                }
                setStatusMessage({
                    type: "error",
                    text: data?.error ?? "Unable to save contact details.",
                })
                return
            }

            setStatusMessage({
                type: "success",
                text: "Contact information updated successfully.",
            })
            router.refresh()
        } catch {
            setStatusMessage({
                type: "error",
                text: "Network error while saving your profile. Please try again.",
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-8">
            <h2 className="text-xl font-bold text-emerald-950 dark:text-zinc-50">
                Edit Contact Information
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                Update your name or phone number. Your email ({user.email}) is
                used to sign in.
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 dark:text-zinc-50">
                    <div>
                        <label
                            htmlFor="profile-firstName"
                            className={labelClass}
                        >
                            First name:
                        </label>
                        <input
                            id="profile-firstName"
                            name="firstName"
                            type="text"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className={inputClass}
                        />
                        {fieldErrors.firstName && (
                            <p
                                role="alert"
                                className="mt-1 text-xs text-red-800 dark:text-red-300"
                            >
                                {fieldErrors.firstName}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="profile-lastName"
                            className={labelClass}
                        >
                            Last name:
                        </label>
                        <input
                            id="profile-lastName"
                            name="lastName"
                            type="text"
                            required
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className={inputClass}
                        />
                        {fieldErrors.lastName && (
                            <p
                                role="alert"
                                className="mt-1 text-xs text-red-800 dark:text-red-300"
                            >
                                {fieldErrors.lastName}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    <label htmlFor="profile-phone" className={labelClass}>
                        Phone number (optional):
                    </label>
                    <input
                        id="profile-phone"
                        name="phone"
                        type="tel"
                        placeholder="e.g. +1 555-0199"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={inputClass}
                    />
                    {fieldErrors.phone && (
                        <p
                            role="alert"
                            className="mt-1 text-xs text-red-800 dark:text-red-300"
                        >
                            {fieldErrors.phone}
                        </p>
                    )}
                </div>

                <div className="pt-1">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex min-h-11 items-center rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-60"
                    >
                        {saving ? "Saving..." : "Save Contact Info"}
                    </button>
                </div>
            </form>
        </section>
    )
}
