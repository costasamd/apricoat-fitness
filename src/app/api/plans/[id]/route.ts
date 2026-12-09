// Purpose: Updated previous implementation to handle GET /api/plans/[id] with RBAC checks so only the plan's member,
// their assigned coach, or an admin can read the plan and its workouts.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import {
    archiveFitnessPlan,
    getPlanById,
    getUserById,
    listWorkoutsByPlanId,
} from "@/lib/db"
import {
    AuthError,
    canViewMember,
    isCoachOfMember,
    requireRole,
} from "@/lib/access-control"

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

        // Soft-deleted plans are not shown to members
        if (plan.status === "archived" && viewer.role === "member") {
            return NextResponse.json(
                { error: "Plan not found." },
                { status: 404 }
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

// This function handles DELETE /api/plans/[id] as a SOFT delete: the plan is marked "archived"
// and kept in the database. Only an admin or the coach assigned to the plan's member can do it.
// Deleting a plan that is already archived succeeds without changing anything.
export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const sessionUser = await getSessionUser()
        const actor = requireRole(sessionUser, ["coach", "admin"])

        const { id } = await params
        const plan = await getPlanById(id)
        if (!plan) {
            return NextResponse.json(
                { error: "Plan not found." },
                { status: 404 }
            )
        }

        const targetMember = await getUserById(String(plan.memberId))
        if (
            actor.role === "coach" &&
            (!targetMember || !isCoachOfMember(actor.id, targetMember))
        ) {
            return NextResponse.json(
                {
                    error: "Forbidden: You can only delete plans for members assigned to you.",
                },
                { status: 403 }
            )
        }

        if (plan.status === "archived") {
            return NextResponse.json({ plan }, { status: 200 })
        }

        const archived = await archiveFitnessPlan(id)
        return NextResponse.json({ plan: archived ?? plan }, { status: 200 })
    } catch (err: unknown) {
        if (err instanceof AuthError) {
            return NextResponse.json(
                { error: err.message },
                { status: err.status }
            )
        }
        console.error("DELETE /api/plans/[id] error:", err)
        return NextResponse.json(
            { error: "Failed to delete plan. Please try again." },
            { status: 500 }
        )
    }
}
