// Purpose: Updated previous implementation to handle GET /api/users/me to return the signed-in user's profile
// and saved member fitness goals from Neon PostgreSQL.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import { getMemberGoals } from "@/lib/db"

export async function GET() {
    try {
        const user = await getSessionUser()

        if (!user) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            )
        }

        const goals =
            user.role === "member"
                ? await getMemberGoals(String(user.id))
                : null

        return NextResponse.json({ user, goals }, { status: 200 })
    } catch (error) {
        console.error("GET /api/users/me error:", error)
        return NextResponse.json(
            { error: "Failed to load current user profile." },
            { status: 500 }
        )
    }
}
