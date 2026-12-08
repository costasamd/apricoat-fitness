// Purpose:Updated previous implementation to displays the signed-in user's ProfileCard alongside ProfileForm (Issue #07)
// and GoalsForm (Issue #09 for members).

import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import GoalsForm from "@/components/features/profile/GoalsForm"
import ProfileCard from "@/components/features/profile/ProfileCard"
import ProfileCardSkeleton from "@/components/features/profile/ProfileCardSkeleton"
import ProfileFormSkeleton from "@/components/features/profile/ProfileFormSkeleton"
import ProfileForm from "@/components/features/profile/ProfileForm"
import { getSessionUser } from "@/lib/auth-helpers"
import { getMemberGoals } from "@/lib/db"

export const metadata: Metadata = {
    title: "My Profile",
    description:
        "View and update your Apricot Fitness account details and goals.",
}

async function ProfileContent() {
    const user = await getSessionUser()

    if (!user) {
        redirect("/login")
    }

    const goals =
        user.role === "member" ? await getMemberGoals(String(user.id)) : null

    return (
        <div className="space-y-8">
            <ProfileCard user={user} goals={goals} />

            <ProfileForm
                user={{
                    id: String(user.id),
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone,
                }}
            />

            {user.role === "member" && (
                <GoalsForm userId={String(user.id)} initialGoals={goals} />
            )}
        </div>
    )
}

export default function ProfilePage() {
    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-emerald-950 dark:text-zinc-50">
                        My Profile
                    </h1>
                    <p className="mt-2 text-stone-600 dark:text-zinc-300">
                        Your account details and fitness goals.
                    </p>
                </div>
                <Link
                    href="/dashboard"
                    className="inline-flex min-h-11 items-center self-start rounded-lg bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 sm:self-auto"
                >
                    Go to Dashboard
                </Link>
            </div>

            <div className="mt-8 max-w-3xl">
                <Suspense
                    fallback={
                        <div className="space-y-8">
                            <ProfileCardSkeleton />
                            <ProfileFormSkeleton fields={3} />
                            <ProfileFormSkeleton fields={5} />
                        </div>
                    }
                >
                    <ProfileContent />
                </Suspense>
            </div>
        </main>
    )
}
