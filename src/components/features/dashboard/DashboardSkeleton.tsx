// Purpose: Gray placeholder shaped like the dashboard (banner, cards, and plan list), shown while it loads.

const barClass = "rounded bg-stone-200 dark:bg-zinc-700"

const cardClass =
    "rounded-xl border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"

export default function DashboardSkeleton() {
    return (
        <div role="status" className="mx-auto max-w-7xl px-4 py-10">
            <span className="sr-only">Loading your dashboard...</span>

            <div
                aria-hidden="true"
                className="space-y-8 motion-safe:animate-pulse"
            >
                {/* Green welcome banner */}
                <div className="rounded-2xl bg-emerald-950 p-6 md:p-8">
                    <div className="h-3 w-56 max-w-full rounded bg-emerald-900" />
                    <div className="mt-3 h-8 w-80 max-w-full rounded bg-emerald-900" />
                    <div className="mt-3 h-4 w-64 max-w-full rounded bg-emerald-900" />
                </div>

                {/* Row of 3 cards */}
                <div className="grid gap-6 md:grid-cols-3">
                    {Array.from({ length: 3 }, (_, index) => (
                        <div key={index} className={`space-y-3 ${cardClass}`}>
                            <div className={`h-6 w-40 ${barClass}`} />
                            <div
                                className={`h-4 w-48 max-w-full ${barClass}`}
                            />
                            <div className={`h-3 w-32 ${barClass}`} />
                        </div>
                    ))}
                </div>

                {/* Wide card, like "My Fitness Plans" */}
                <div className={`space-y-3 ${cardClass}`}>
                    <div className={`h-6 w-44 ${barClass}`} />
                    <div className={`h-5 w-72 max-w-full ${barClass}`} />
                    <div className={`h-4 w-48 ${barClass}`} />
                </div>
            </div>
        </div>
    )
}
