import type { MemberGoals, User } from "@/lib/db"

type ProfileCardProps = {
    user: User
    goals: MemberGoals | null
}

type ProfileDetailProps = {
    label: string
    value: string
}

function formatLabel(value: string | null): string {
    if (!value) {
        return "Not set"
    }

    const words = value.replaceAll("_", " ")
    return words.charAt(0).toUpperCase() + words.slice(1)
}

function ProfileDetail({ label, value }: ProfileDetailProps) {
    return (
        <div>
            <dt className="text-sm font-medium text-stone-600 dark:text-zinc-300">
                {label}
            </dt>
            <dd className="mt-1 break-all text-stone-900 dark:text-zinc-50">
                {value}
            </dd>
        </div>
    )
}

export default function ProfileCard({ user, goals }: ProfileCardProps) {
    return (
        <article className="rounded-lg border border-stone-200 bg-white p-6 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-8">
            <h2 className="text-xl font-semibold text-emerald-950 dark:text-zinc-50">
                {user.firstName} {user.lastName}
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                {formatLabel(user.role)}
            </p>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <ProfileDetail label="Email" value={user.email} />
                <ProfileDetail
                    label="Phone"
                    value={user.phone ?? "Not added yet"}
                />
            </dl>

            {user.role === "member" && (
                <section className="mt-8 border-t border-stone-200 pt-6 dark:border-zinc-700">
                    <h3 className="text-lg font-semibold text-emerald-950 dark:text-zinc-50">
                        My fitness goals
                    </h3>

                    {goals ? (
                        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                            <ProfileDetail
                                label="Main goal"
                                value={formatLabel(goals.primaryGoal)}
                            />
                            <ProfileDetail
                                label="Fitness level"
                                value={formatLabel(goals.fitnessLevel)}
                            />
                            <ProfileDetail
                                label="Training days"
                                value={
                                    goals.daysAvailablePerWeek
                                        ? `${goals.daysAvailablePerWeek} days per week`
                                        : "Not set"
                                }
                            />
                            <ProfileDetail
                                label="Training types"
                                value={
                                    goals.preferredTrainingTypes.length > 0
                                        ? goals.preferredTrainingTypes.join(
                                              ", "
                                          )
                                        : "Not set"
                                }
                            />
                        </dl>
                    ) : (
                        <p className="mt-2 text-stone-600 dark:text-zinc-300">
                            You haven&apos;t set your fitness goals yet.
                        </p>
                    )}
                </section>
            )}
        </article>
    )
}
