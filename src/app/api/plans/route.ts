// Purpose: Updated previous implementation to handle GET and POST /api/plans with RBAC checks so members cannot
// view other members' plans or create new fitness plans.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import { createFitnessPlan, getUserById, listPlansByMemberId } from "@/lib/db"
import {
    AuthError,
    canViewMember,
    isCoachOfMember,
    requireRole,
} from "@/lib/access-control"

//This function handles GET requests to /api/plans to retrieve fitness plans for a specific member,
// with RBAC checks to ensure that only authorized users can view the plans.
export async function GET(request: Request) {
    try {
        const viewer = await getSessionUser()
        if (!viewer) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            )
        }

        const { searchParams } = new URL(request.url)
        const memberId = searchParams.get("memberId")

        if (!memberId) {
            return NextResponse.json(
                { error: "memberId query param is required." },
                { status: 400 }
            )
        }

        const targetMember = await getUserById(memberId)
        if (!targetMember) {
            return NextResponse.json(
                { error: "Member not found." },
                { status: 404 }
            )
        }

        // Issue #05: Block members from viewing other members' plans and coaches from unassigned members
        if (!canViewMember(viewer, targetMember)) {
            return NextResponse.json(
                {
                    error: "Forbidden: You are not authorized to view these plans.",
                },
                { status: 403 }
            )
        }

        const plans = await listPlansByMemberId(memberId)
        return NextResponse.json({ plans }, { status: 200 })
    } catch (error) {
        console.error("GET /api/plans error:", error)
        return NextResponse.json(
            { error: "Failed to load fitness plans." },
            { status: 500 }
        )
    }
}

//This function handles POST requests to /api/plans to create a new fitness plan for a member,
// with RBAC checks to ensure that only authorized users (coaches and admins) can create plans.
export async function POST(request: Request) {
    try {
        const sessionUser = await getSessionUser()

        // Issue #05: Reject members with 403 Forbidden; only coaches and admins can create plans
        const authorizedCreator = requireRole(sessionUser, ["coach", "admin"])

        const body = await request.json()
        const { memberId, title, objectives, description, startDate, endDate } =
            body

        if (!memberId || !title || !objectives) {
            return NextResponse.json(
                { error: "memberId, title, and objectives are required." },
                { status: 400 }
            )
        }

        const targetMember = await getUserById(String(memberId))
        if (!targetMember || targetMember.role !== "member") {
            return NextResponse.json(
                { error: "Target member not found." },
                { status: 404 }
            )
        }

        // Coaches may only create plans for members assigned to them
        if (
            authorizedCreator.role === "coach" &&
            !isCoachOfMember(authorizedCreator.id, targetMember)
        ) {
            return NextResponse.json(
                {
                    error: "Forbidden: You can only create plans for members assigned to you.",
                },
                { status: 403 }
            )
        }

        const plan = await createFitnessPlan({
            memberId: String(memberId),
            createdBy: String(authorizedCreator.id),
            title,
            objectives,
            description,
            startDate,
            endDate,
        })

        return NextResponse.json({ plan }, { status: 201 })
    } catch (err: unknown) {
        if (err instanceof AuthError) {
            return NextResponse.json(
                { error: err.message },
                { status: err.status }
            )
        }
        const message =
            err instanceof Error ? err.message : "Failed to create plan."
        return NextResponse.json({ error: message }, { status: 400 })
    }
}
