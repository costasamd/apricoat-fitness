// Purpose: Updated previous implementation to handle GET and POST /api/plans with RBAC checks so members cannot
// view other members' plans or create new fitness plans.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import {
    createPlanWithWorkouts,
    getUserById,
    listPlansByMemberId,
} from "@/lib/db"
import { validatePlanInput } from "@/lib/validators"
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

        // Archived (soft-deleted) plans are hidden unless a coach or admin asks for them
        const includeArchived =
            searchParams.get("includeArchived") === "true" &&
            viewer.role !== "member"
        const plans = await listPlansByMemberId(memberId, includeArchived)
        return NextResponse.json({ plans }, { status: 200 })
    } catch (error) {
        console.error("GET /api/plans error:", error)
        return NextResponse.json(
            { error: "Failed to load fitness plans." },
            { status: 500 }
        )
    }
}

// This function handles POST requests to /api/plans to create a new fitness plan for a member (Issue #10/#11).
// Order of checks: 401/403 role -> 400 validation (lists every missing field) -> 404 member ->
// 403 member not assigned to this coach -> 422 member has no active profile -> 201 saved.
export async function POST(request: Request) {
    try {
        const sessionUser = await getSessionUser()

        // Only coaches and admins can create plans (Issue #05)
        const authorizedCreator = requireRole(sessionUser, ["coach", "admin"])

        let body: unknown
        try {
            body = await request.json()
        } catch {
            return NextResponse.json(
                { error: "Request body must be valid JSON." },
                { status: 400 }
            )
        }

        // Scenario 2: block incomplete or invalid plans and list the missing fields
        const validation = validatePlanInput(
            (body ?? {}) as Record<string, unknown>
        )
        if (!validation.isValid || !validation.sanitized) {
            return NextResponse.json(
                {
                    error: "Some required fields are missing or invalid.",
                    errors: validation.errors,
                    missingFields: validation.missingFields,
                },
                { status: 400 }
            )
        }
        const input = validation.sanitized

        const targetMember = await getUserById(input.memberId)
        if (!targetMember || targetMember.role !== "member") {
            return NextResponse.json(
                { error: "Target member not found." },
                { status: 404 }
            )
        }

        // Scenario 3: coaches may only create plans for members assigned to them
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

        // Scenario 4: no plan for a member whose profile is not active
        if (targetMember.status !== "active") {
            return NextResponse.json(
                {
                    error: "This member doesn't have an active profile, so a plan can't be created.",
                },
                { status: 422 }
            )
        }

        // Scenario 1: save the plan with its workouts and exercises, linked to the member
        const plan = await createPlanWithWorkouts({
            ...input,
            createdBy: String(authorizedCreator.id),
        })

        return NextResponse.json({ plan }, { status: 201 })
    } catch (err: unknown) {
        if (err instanceof AuthError) {
            return NextResponse.json(
                { error: err.message },
                { status: err.status }
            )
        }
        console.error("POST /api/plans error:", err)
        return NextResponse.json(
            { error: "Failed to create plan. Please try again." },
            { status: 500 }
        )
    }
}
