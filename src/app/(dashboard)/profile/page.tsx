import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import ProfileCard from "@/components/features/profile/ProfileCard"
import { getSessionUser } from "@/lib/auth-helpers"
import { getMemberGoals } from "@/lib/db"
import ProfileCardSkeleton from "@/components/features/profile/ProfileCardSkeleton"

export const metadata: Metadata = {
    title: "My Profile",
    description: "View your Apricot Fitness account details and fitness goals.",
}

async function ProfileContent() {
    const user = await getSessionUser()

    if (!user) {
        redirect("/login")
    }

    const goals = user.role === "member" ? await getMemberGoals(user.id) : null

    return <ProfileCard user={user} goals={goals} />
}

export default function ProfilePage() {
    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <h1 className="text-3xl font-bold text-emerald-950 dark:text-zinc-50">
                My Profile
            </h1>
            <p className="mt-2 text-stone-600 dark:text-zinc-300">
                Your account details and fitness goals.
            </p>

            <div className="mt-8 max-w-3xl">
                <Suspense fallback={<ProfileCardSkeleton />}>
                    <ProfileContent />
                </Suspense>
            </div>
        </main>
    )
}
