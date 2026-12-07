const barClass = "rounded bg-stone-200 dark:bg-zinc-700"

function SkeletonDetail() {
    return (
        <div className="space-y-2">
            <div className={`h-4 w-20 ${barClass}`} />
            <div className={`h-5 w-40 ${barClass}`} />
        </div>
    )
}

export default function ProfileCardSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading your profile...</span>

            <div
                aria-hidden="true"
                className="rounded-lg border border-stone-200 bg-white p-6 shadow-md motion-safe:animate-pulse dark:border-zinc-700 dark:bg-zinc-900 sm:p-8"
            >
                <div className={`h-6 w-48 ${barClass}`} />
                <div className={`mt-2 h-4 w-24 ${barClass}`} />

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <SkeletonDetail />
                    <SkeletonDetail />
                </div>

                <div className="mt-8 border-t border-stone-200 pt-6 dark:border-zinc-700">
                    <div className={`h-5 w-40 ${barClass}`} />

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <SkeletonDetail />
                        <SkeletonDetail />
                        <SkeletonDetail />
                        <SkeletonDetail />
                    </div>
                </div>
            </div>
        </div>
    )
}
