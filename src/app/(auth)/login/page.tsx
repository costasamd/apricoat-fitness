// Combined log in / sign up page (replaces the separate login and signup placeholders).

import { Suspense } from "react"
import AuthPanel from "@/components/features/auth/AuthPanel"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Log in or Sign up",
    description:
        "Log in to your Apricot Fitness account, or create a free account to get a personalized fitness plan.",
}

export default function LoginPage() {
    return (
        <main className="px-4 py-10 sm:px-6 lg:px-8">
            <Suspense fallback={null}>
                <AuthPanel />
            </Suspense>
        </main>
    )
}
