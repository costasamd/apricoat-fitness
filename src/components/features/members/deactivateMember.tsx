"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

export default function DeactivateMember({
    memberId,
    name,
}: {
    memberId: string | number
    name: string
}) {
    const router = useRouter()
    const [confirming, setConfirming] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onDeactivate() {
        setBusy(true)
        setError(null)
        try {
            const res = await fetch(`/api/users/${memberId}`, { method: "DELETE" })
        setBusy(false)
        if (!res.ok) {
            const data = await res.json().catch(() => null)
            setError(data?.error ?? "Could not deactivate member.")
            return
        }
        router.refresh()

        } catch {
            setError("Network error. Please try again.")
        } finally {
            setBusy(false)
        }
        
    }

    if (!confirming) {
        return (
            <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex min-h-11 items-center rounded-lg border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-zinc-800 dark:text-red-400 dark:hover:bg-zinc-700"
            >
                Deactivate member
            </button>
        )
    }

    return (
        <div className="space-y-2">
            <p className="text-sm text-stone-700 dark:text-zinc-200">
                Deactivate {name}? They will no longer be able to log in. Their data and plans are kept.
            </p>
            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={onDeactivate}
                    disabled={busy}
                    className="rounded-md bg-red-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {busy ? "Deactivating…" : "Yes, deactivate"}
                </button>
                <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={busy}
                    className="text-sm text-stone-600 dark:text-zinc-300"
                >
                    Cancel
                </button>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    )
}