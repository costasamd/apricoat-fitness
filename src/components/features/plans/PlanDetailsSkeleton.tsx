// Purpose: Gray placeholder shaped like PlanDetails, shown while a fitness plan loads.

const barClass = "rounded bg-stone-200 dark:bg-zinc-700"

const cardClass =
    "rounded-xl border border-stone-200 bg-white p-6 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-8"

export default function PlanDetailsSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading plan...</span>

            <div
                aria-hidden="true"
                className="space-y-8 motion-safe:animate-pulse"
            >
                {/* Plan card: title, badge, description, and 3 details */}
                <div className={cardClass}>
                    <div className="flex items-center justify-between gap-3">
                        <div className={`h-7 w-64 max-w-full ${barClass}`} />
                        <div className="h-6 w-16 rounded-full bg-stone-200 dark:bg-zinc-700" />
                    </div>
                    <div className={`mt-3 h-4 w-full ${barClass}`} />
                    <div className={`mt-2 h-4 w-3/4 ${barClass}`} />
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        {Array.from({ length: 2 }, (_, index) => (
                            <div key={index} className="space-y-2">
                                <div className={`h-4 w-20 ${barClass}`} />
                                <div className={`h-5 w-28 ${barClass}`} />
                            </div>
                        ))}
                        <div className="space-y-2 sm:col-span-2">
                            <div className={`h-4 w-24 ${barClass}`} />
                            <div className={`h-5 w-full ${barClass}`} />
                        </div>
                    </div>
                </div>

                {/* "Workouts" heading and 2 workout cards with 3 exercises each */}
                <div className={`h-6 w-32 ${barClass}`} />
                {Array.from({ length: 2 }, (_, index) => (
                    <div key={index} className={cardClass}>
                        <div className={`h-6 w-56 max-w-full ${barClass}`} />
                        <div className={`mt-2 h-4 w-40 ${barClass}`} />
                        <div className="mt-4 space-y-4 border-t border-stone-200 pt-4 dark:border-zinc-700">
                            {Array.from({ length: 3 }, (_, row) => (
                                <div key={row} className="space-y-2">
                                    <div className={`h-5 w-48 ${barClass}`} />
                                    <div className={`h-4 w-36 ${barClass}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
