import {listVisibleMembers} from '@/lib/db'

type MembersListProps = {
    members: Awaited<ReturnType<typeof listVisibleMembers>>
}

export default function MembersList({ members }: MembersListProps) {

    if(members.length === 0) { 
        return (<p className="text-stone-600 dark:text-zinc-300">No members to show yet.</p>)
    }

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {members.map((member) => (
                <article key={member.id} className="rounded-lg border border-stone-200 bg-white p-6 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-8">
                    
                    <h2 className="text-xl font-semibold text-emerald-950 dark:text-zinc-50">
                        {member.firstName} {member.lastName}
                    </h2>
                    <p className="mt-1 text-sm capitalize text-stone-600 dark:text-zinc-300">
                        {member.role}
                    </p>

                    <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <dt className="text-sm text-stone-600 dark:text-zinc-300">Email</dt>
                            <dd className="mt-1 wrap-break-words text-emerald-950 dark:text-zinc-50">{member.email}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-stone-600 dark:text-zinc-300">Phone</dt>
                            <dd className="mt-1 text-emerald-950 dark:text-zinc-50">{member.phone ?? 'Not provided'}</dd>
                        </div>
                    </dl>
                </article> 
                
            ))}
        </div>
    )

    
}