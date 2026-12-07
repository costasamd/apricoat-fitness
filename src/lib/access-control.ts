// PART B: (Issue 5: role-based access control).
// Purpose: Reusable Role-Based Access Control (RBAC) helpers function used across API routes
// and server pages to enforce 401/403 permissions without duplicating role logic.

import { Role, User } from "./db"

// Custom error class carrying HTTP status codes (401 Unauthorized or 403 Forbidden)
export class AuthError extends Error {
    status: 401 | 403

    constructor(message: string, status: 401 | 403) {
        super(message)
        this.name = "AuthError"
        this.status = status
    }
}

// This function ensures a user is logged in and holds one of the allowed roles
export function requireRole<T extends { id: string | number; role: Role }>(
    user: T | null | undefined,
    allowedRoles: Role[]
): T {
    if (!user) {
        throw new AuthError("Authentication required. Please log in.", 401)
    }

    if (!allowedRoles.includes(user.role)) {
        throw new AuthError(
            "Forbidden: You do not have permission to perform this action.",
            403
        )
    }

    return user
}

// This function checks whether a given member is assigned to the specified coach
export function isCoachOfMember(
    coachId: string | number,
    targetMember: Pick<User, "role" | "coachId">
): boolean {
    if (targetMember.role !== "member" || targetMember.coachId === null) {
        return false
    }

    return String(targetMember.coachId) === String(coachId)
}

// This function checks whether the viewer is allowed to read a target user's profile or plans
export function canViewMember(
    viewer: { id: string | number; role: Role } | null | undefined,
    targetMember: Pick<User, "id" | "role" | "coachId">
): boolean {
    if (!viewer) {
        return false
    }

    // Admins can view any account
    if (viewer.role === "admin") {
        return true
    }

    // Any user can view their own record
    if (String(viewer.id) === String(targetMember.id)) {
        return true
    }

    // Coaches can only view members assigned to them
    if (viewer.role === "coach") {
        return isCoachOfMember(viewer.id, targetMember)
    }

    // Members cannot view other members
    return false
}
