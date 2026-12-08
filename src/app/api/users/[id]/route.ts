// Purpose: Updated previous implementation to handle GET and PATCH /api/users/[id] with RBAC permission checks,
// field-level validation for profile updates and goals, and safe partial updates.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import {
    getMemberGoals,
    getUserById,
    saveMemberGoals,
    updateUserProfile,
    assignCoachToMember,
    deactivateMember,
} from "@/lib/db"
import { canViewMember } from "@/lib/access-control"
import { validateGoalsInput, validateProfileUpdate } from "@/lib/validators"

//This function handles GET requests to /api/users/[id] to retrieve a user's profile and goals.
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
        const targetUser = await getUserById(id)

        if (!targetUser) {
            return NextResponse.json(
                { error: "User not found." },
                { status: 404 }
            )
        }

        // Issue #05: Enforce member/coach/admin read permissions
        if (!canViewMember(viewer, targetUser)) {
            return NextResponse.json(
                {
                    error: "Forbidden: You are not authorized to view this profile.",
                },
                { status: 403 }
            )
        }

        const goals =
            targetUser.role === "member" ? await getMemberGoals(id) : null

        return NextResponse.json({ user: targetUser, goals }, { status: 200 })
    } catch (error) {
        console.error("GET /api/users/[id] error:", error)
        return NextResponse.json(
            { error: "Failed to retrieve user profile." },
            { status: 500 }
        )
    }
}

// This function handles PATCH requests to update/edit a user's profile and fitness goals.
// It includes RBAC checks, field-level validation, and safe partial updates.
export async function PATCH(
    request: Request,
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
        const targetUser = await getUserById(id)

        if (!targetUser) {
            return NextResponse.json(
                { error: "User not found." },
                { status: 404 }
            )
        }

        // Issue #05 & #07: Only the account owner or an admin can update this profile
        const isOwner = String(viewer.id) === String(targetUser.id)
        const isAdmin = viewer.role === "admin"

        if (!isOwner && !isAdmin) {
            return NextResponse.json(
                {
                    error: "Forbidden: You cannot update another user's profile.",
                },
                { status: 403 }
            )
        }

        const body = (await request.json().catch(() => null)) as Record<
            string,
            unknown
        > | null

        if (!body || typeof body !== "object") {
            return NextResponse.json(
                { error: "Invalid request payload." },
                { status: 400 }
            )
        }

        //handles the coach assignment to a member if the coachId is present in the request body
        if("coachId" in body){
            
            if (viewer.role !== "admin"){
                return NextResponse.json({error: "Forbidden: Only admins can assign coaches to members."}, {status: 403})
            }

            if (Object.keys(body).length > 1){
                return NextResponse.json({error: "Invalid request payload. Only coachId can be updated in this request."}, {status: 400})
            }

            const coachId = body.coachId
            if (coachId !== null && !Number.isInteger(coachId)){
                return NextResponse.json(
                    {error: "coachId must be an integer or null."},
                    {status: 400})
            }

            if (targetUser.role !== "member"){
                return NextResponse.json(
                    {error: "Only members can be assigned to coach."},
                    {status: 400}
                )
            }

            const assigned = await assignCoachToMember(id,coachId as number | null)
            if (!assigned){
                return NextResponse.json(
                    {error: "Coach not found, inactive or not a coach."},
                    {status: 400}
                )
            }

            return NextResponse.json({user: assigned}, {status: 200})

        }

        const hasContactFields =
            body.firstName !== undefined ||
            body.lastName !== undefined ||
            body.phone !== undefined

        const hasGoalFields =
            body.primaryGoal !== undefined ||
            body.fitnessLevel !== undefined ||
            body.daysAvailablePerWeek !== undefined ||
            body.preferredTrainingTypes !== undefined ||
            body.limitations !== undefined

        if (!hasContactFields && !hasGoalFields) {
            return NextResponse.json(
                {
                    error: "No valid profile or goal fields provided to update.",
                },
                { status: 400 }
            )
        }

        let updatedUser = targetUser

        // 1. Validate and update contact info if contact fields were submitted (Issue #07).
        if (hasContactFields) {
            const profileValidation = validateProfileUpdate({
                firstName: body.firstName ?? targetUser.firstName,
                lastName: body.lastName ?? targetUser.lastName,
                phone:
                    body.phone !== undefined
                        ? body.phone
                        : (targetUser.phone ?? ""),
            })

            if (!profileValidation.isValid || !profileValidation.sanitized) {
                return NextResponse.json(
                    {
                        error: "Please fix the highlighted profile fields.",
                        errors: profileValidation.errors,
                    },
                    { status: 400 }
                )
            }

            const savedUser = await updateUserProfile(
                id,
                profileValidation.sanitized
            )
            if (savedUser) {
                updatedUser = savedUser
            }
        }

        // 2. Validate and update fitness goals if goal fields were submitted (Issue #09)
        let updatedGoals =
            targetUser.role === "member" ? await getMemberGoals(id) : null

        if (hasGoalFields) {
            if (targetUser.role !== "member") {
                return NextResponse.json(
                    {
                        error: "Fitness goals can only be saved for member accounts.",
                    },
                    { status: 400 }
                )
            }

            const goalsValidation = validateGoalsInput(body)
            if (!goalsValidation.isValid || !goalsValidation.sanitized) {
                return NextResponse.json(
                    {
                        error: "Please fix the highlighted goal fields.",
                        errors: goalsValidation.errors,
                    },
                    { status: 400 }
                )
            }

            updatedGoals = await saveMemberGoals(id, goalsValidation.sanitized)
        }

        return NextResponse.json(
            { user: updatedUser, goals: updatedGoals },
            { status: 200 }
        )
    } catch (error) {
        console.error("PATCH /api/users/[id] error:", error)
        return NextResponse.json(
            { error: "Failed to update profile." },
            { status: 500 }
        )
    }
}

export async function DELETE (
    _request: Request,
    {params}: {params: Promise<{id: string}>}
) {
    try {
        const viewer = await getSessionUser()
        if (!viewer) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            )
        }
        if (viewer.role !== "admin") {
            return NextResponse.json(
                { error: "Forbidden: Only admins can delete members." },
                { status: 403 }
            )
        }

        const {id} = await params
        if (!/^\d+$/.test(id)) {
            return NextResponse.json(
                {error: "Invalid id"},
                {status: 400}
            )
        }

        const deactivated = await deactivateMember(id)
        if (!deactivated) {
            return NextResponse.json(
                {error: "Active member not found."},
                {status: 404}
            )
        }

        return NextResponse.json(
            {success: true},
            {status: 200}
        )

    }catch (error){
        console.error("DELETE /api/users/[id] error:", error)
        return NextResponse.json(
            {error: "Failed to delete member."},
            {status: 500}
        )
    }
}
