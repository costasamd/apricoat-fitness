// Placeholder: replace with the real members list endpoint.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-helpers"
import { listVisibleMembers } from "@/lib/db"

export async function GET() {
    try {
        const user = await getSessionUser()
        if (!user) {
            return NextResponse.json({ error: "Authentication required." }, { status: 401 })
        }
        if (user.role === "member") {
            return NextResponse.json({ error: "Forbidden." }, { status: 403 })
        }

        const members = await listVisibleMembers(user)
        return NextResponse.json({ members }, { status: 200 })
    } catch (error) {
        console.error("GET /api/users error:", error)
        return NextResponse.json({ error: "Failed to load members." }, { status: 500 })
    }
}