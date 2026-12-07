//PART A: (Issue 5: role-based access control).
// Purpose: Next.js 16 network proxy enforcing login cookies on protected routes
// and blocking member accounts from coach/admin-only routes (/members, /plans/new).

import { NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

const SESSION_COOKIE_NAME = "apricot_session"

// This function hashes the session cookie token with Web Crypto SHA-256 (compatible with Edge & Node)
async function sha256Hex(rawToken: string): Promise<string> {
    const encoded = new TextEncoder().encode(rawToken)
    const digest = await crypto.subtle.digest("SHA-256", encoded)
    return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl
    const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value

    // This will redirects unauthenticated visitors to /login
    if (!rawToken) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    // This function enforces role restriction on coach/admin-only pages
    const requiresCoachOrAdmin =
        pathname.startsWith("/members") || pathname.startsWith("/plans/new")

    if (requiresCoachOrAdmin) {
        try {
            const tokenHash = await sha256Hex(rawToken)
            const rows = (await sql`
        SELECT u.role, u.status, s.expires_at::text AS expires_at
        FROM sessions s
        JOIN users u ON u.id = s.users_id
        WHERE s.token_hash = ${tokenHash}
        LIMIT 1
      `) as { role: string; status: string; expires_at: string }[]

            const session = rows[0]
            const isExpired =
                !session || new Date(session.expires_at) <= new Date()

            if (isExpired || session.status !== "active") {
                return NextResponse.redirect(new URL("/login", request.url))
            }

            if (session.role === "member") {
                return NextResponse.redirect(new URL("/dashboard", request.url))
            }
        } catch {
            return NextResponse.redirect(new URL("/login", request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/profile/:path*",
        "/members/:path*",
        "/plans/:path*",
    ],
}
