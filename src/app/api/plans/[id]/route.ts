// Purpose: Updated previous implementation to handle GET /api/plans/[id] with RBAC checks so only the plan's member,
// their assigned coach, or an admin can read the plan and its workouts.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import { getPlanById, getUserById, listWorkoutsByPlanId } from "@/lib/db"
import { canViewMember } from "@/lib/access-control"

// This function handles GET requests to /api/plans/[id] to retrieve a
// specific fitness plan and its associated workouts.
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const viewer = await getSessionUser()
        if (!viewer) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            )
        }

        const { id } = await params
        const plan = await getPlanById(id)

        if (!plan) {
            return NextResponse.json(
                { error: "Plan not found." },
                { status: 404 }
            )
        }

        const targetMember = await getUserById(String(plan.memberId))
        if (!targetMember || !canViewMember(viewer, targetMember)) {
            return NextResponse.json(
                {
                    error: "Forbidden: You are not authorized to view this plan.",
                },
                { status: 403 }
            )
        }

        const workouts = await listWorkoutsByPlanId(id)
        return NextResponse.json({ plan, workouts }, { status: 200 })
    } catch (error) {
        console.error("GET /api/plans/[id] error:", error)
        return NextResponse.json(
            { error: "Failed to load fitness plan." },
            { status: 500 }
        )
    }
}
