// Purpose: Gray placeholder shaped like ProfileForm and GoalsForm, shown while the profile page loads.

const barClass = "rounded bg-stone-200 dark:bg-zinc-700"

type ProfileFormSkeletonProps = {
    fields: number
}

export default function ProfileFormSkeleton({
    fields,
}: ProfileFormSkeletonProps) {
    return (
        <div
            aria-hidden="true"
            className="rounded-xl border border-stone-200 bg-white p-6 shadow-md motion-safe:animate-pulse dark:border-zinc-700 dark:bg-zinc-900 sm:p-8"
        >
            <div className={`h-6 w-56 ${barClass}`} />
            <div className={`mt-2 h-4 w-72 max-w-full ${barClass}`} />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {Array.from({ length: fields }, (_, index) => (
                    <div key={index} className="space-y-2">
                        <div className={`h-4 w-24 ${barClass}`} />
                        <div className={`h-10 w-full ${barClass}`} />
                    </div>
                ))}
            </div>

            <div className={`mt-6 h-11 w-40 ${barClass}`} />
        </div>
    )
}
