import { listVisibleMembers } from '@/lib/db'
import type { CoachOption, Role } from '@/lib/db'
import AssignCoachSelect from '@/components/features/members/assignCoachSelect'
import DeactivateMember from '@/components/features/members/deactivateMember' // must match your real file name
import EditMemberForm from './EditMemberForm'

type MembersListProps = {
    members: Awaited<ReturnType<typeof listVisibleMembers>>
    viewerRole: Role
    coaches: CoachOption[]
}

export default function MembersList({ members, viewerRole, coaches }: MembersListProps) {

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

                    {viewerRole === 'admin' && (
                        <div className="mt-6 space-y-4 border-t border-stone-200 pt-6 dark:border-zinc-700">
                            <AssignCoachSelect
                                memberId={member.id}
                                currentCoachId={member.coachId}
                                coaches={coaches}
                            />
                            <div className="flex flex-wrap items-center gap-3"> 
                                <EditMemberForm
                                    memberId={member.id}
                                    firstName={member.firstName}
                                    lastName={member.lastName}
                                    phone={member.phone}
                                />
                                <DeactivateMember
                                    memberId={member.id}
                                    name={`${member.firstName} ${member.lastName}`}
                                />
                            </div>
                        </div>
                    )}
                </article> 
                
            ))}
        </div>
    )
}