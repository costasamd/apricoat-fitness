import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import MembersList from '@/components/features/members/MembersList'
import { getSessionUser } from '@/lib/auth-helpers'
import { listCoaches, listVisibleMembers } from '@/lib/db'

export const metadata: Metadata = {
    title: 'Members',
    description: 'View all members of Apricot Fitness.',
}

async function MembersContent() {

    const user = await getSessionUser()

    if (!user) redirect('/login')
    if (user.role === "member") redirect('/login')

    const [members, coaches] = await Promise.all([
        listVisibleMembers(user),
        user.role === 'admin' ? listCoaches() : Promise.resolve([]),
    ])

    return <MembersList members={members} viewerRole={user.role} coaches={coaches} />

}

export default function MembersPage() {
    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <h1 className="text-3xl font-bold text-emerald-950 dark:text-zinc-50">Members</h1>
            <p className="mt-2 text-stone-600 dark:text-zinc-300">
                The members you can view and manage.
            </p>

            <div className="mt-8">
                <Suspense fallback={<p className="text-stone-600 dark:text-zinc-300">Loading members…</p>}>
                    <MembersContent />
                </Suspense>
            </div>
        </main>
    )
}