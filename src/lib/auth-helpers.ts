// Purpose: Connects authentication, password hashing (bcryptjs), member sign-up and Login/Logout,
// and database-backed sessions to Samuel's Neon PostgreSQL layer (db.ts) and Online Schema.

import bcrypt from "bcryptjs"
import crypto from "crypto"
import { cookies } from "next/headers"
import { connection } from "next/server"
import {
    FitnessLevel,
    User,
    createMemberAccount as dbCreateMemberAccount,
    getUserByEmail,
    getUserById,
    saveMemberGoals,
    sql,
} from "./db"

const SESSION_COOKIE_NAME = "apricot_session"

export type PrimaryGoal =
    "weight_loss" | "muscle_gain" | "endurance" | "general"

export interface SignUpInput {
    first_name: string
    last_name: string
    email: string
    password: string
    phone?: string
    primary_goal?: PrimaryGoal
    fitness_level?: FitnessLevel
    days_per_week?: number
}

export interface SessionUser extends User {
    first_name: string
    last_name: string
}

// Matches the exact columns in Samuel's Neon sessions table (id, users_id, expires_at)
interface SessionRow {
    id: number
    users_id: number | string
    expires_at: string
}

// Hashes a plain-text password with bcryptjs before saving to PostgreSQL
async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10)
}

// Compares a plain-text password against the bcrypt hash stored in PostgreSQL
async function comparePassword(
    password: string,
    storedHash: string
): Promise<boolean> {
    return bcrypt.compare(password, storedHash)
}

// Hashes a raw session cookie token with SHA-256 before storing or querying sessions
function hashToken(rawToken: string): string {
    return crypto.createHash("sha256").update(rawToken).digest("hex")
}

// Validates sign-up fields and returns specific error messages per invalid field
export function validateSignUpInput(data: SignUpInput): {
    isValid: boolean
    errors: Record<string, string>
} {
    const errors: Record<string, string> = {}

    if (!data.first_name || data.first_name.trim().length < 2) {
        errors.first_name = "First name must be at least 2 characters."
    }

    if (!data.last_name || data.last_name.trim().length < 2) {
        errors.last_name = "Last name must be at least 2 characters."
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!data.email || !emailRegex.test(data.email.trim())) {
        errors.email = "Please enter a valid email address."
    }

    if (!data.password || data.password.length < 8) {
        errors.password = "Password must be at least 8 characters long."
    }

    if (
        data.days_per_week !== undefined &&
        (data.days_per_week < 1 || data.days_per_week > 7)
    ) {
        errors.days_per_week = "Training days per week must be between 1 and 7."
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    }
}

// Creates a new member in PostgreSQL and saves initial fitness goals if provided
export async function createMemberAccount(
    data: SignUpInput
): Promise<SessionUser> {
    const normalizedEmail = data.email.trim().toLowerCase()
    const passwordHash = await hashPassword(data.password)

    // Samuel's helper enforces role = "member" and returns null on duplicate email
    const createdUser = await dbCreateMemberAccount({
        email: normalizedEmail,
        passwordHash,
        firstName: data.first_name.trim(),
        lastName: data.last_name.trim(),
        phone: data.phone?.trim() || null,
    })

    if (!createdUser) {
        throw new Error("EMAIL_IN_USE")
    }

    // Save initial goal and fitness level into member_profiles
    if (data.primary_goal || data.fitness_level || data.days_per_week) {
        await saveMemberGoals(createdUser.id, {
            primaryGoal: data.primary_goal ?? "general",
            fitnessLevel: data.fitness_level ?? "beginner",
            daysAvailablePerWeek: data.days_per_week ?? 3,
            preferredTrainingTypes: [],
            limitations: null,
        })
    }

    return {
        ...createdUser,
        first_name: createdUser.firstName,
        last_name: createdUser.lastName,
    }
}

// Logs an on-screen/server confirmation message (no external email service)
export async function sendConfirmationEmail(
    email: string,
    firstName: string
): Promise<string> {
    const confirmationNote = `Account created for ${firstName} (${email}). Please sign in.`
    console.info("[Apricot Auth Confirmation]:", confirmationNote)
    return confirmationNote
}

// Verifies login credentials against PostgreSQL and checks that the account is active
export async function verifyCredentials(
    email: string,
    password: string
): Promise<SessionUser | null> {
    const user = await getUserByEmail(email.trim())

    if (!user || user.status !== "active") {
        return null
    }

    const passwordMatches = await comparePassword(password, user.passwordHash)
    if (!passwordMatches) {
        return null
    }

    return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        first_name: user.firstName,
        last_name: user.lastName,
        phone: user.phone,
        role: user.role,
        status: user.status,
        coachId: user.coachId,
    }
}

// Inserts a new session into Samuel's sessions table (using users_id and text token_hash)
export async function createSession(userId: string): Promise<void> {
    const rawToken = crypto.randomBytes(32).toString("hex")
    const tokenHash = hashToken(rawToken)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) // 7 days

    await sql`
    INSERT INTO sessions (users_id, token_hash, expires_at)
    VALUES (${userId}, ${tokenHash}, ${expiresAt.toISOString()})
  `

    const cookieStore = await cookies()
    cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: expiresAt,
    })
}

// Deletes the active session row from PostgreSQL and clears the browser cookie
export async function destroySession(): Promise<void> {
    const cookieStore = await cookies()
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value

    if (rawToken) {
        const tokenHash = hashToken(rawToken)
        await sql`
      DELETE FROM sessions
      WHERE token_hash = ${tokenHash}
    `
    }

    cookieStore.delete(SESSION_COOKIE_NAME)
}

// Reads the session cookie, verifies it in PostgreSQL, and returns the active user
export async function getSessionUser(): Promise<SessionUser | null> {
    const cookieStore = await cookies()
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value

    if (!rawToken) {
        return null
    }

    const tokenHash = hashToken(rawToken)
    const rows = (await sql`
    SELECT id, users_id, expires_at::text AS expires_at
    FROM sessions
    WHERE token_hash = ${tokenHash}
    LIMIT 1
  `) as SessionRow[]

    const session = rows[0]
    if (!session) {
        return null
    }

    // Wait for live request context in Next.js 16 before checking current time
    await connection()

    if (new Date(session.expires_at) <= new Date()) {
        await sql`DELETE FROM sessions WHERE id = ${session.id}`
        return null
    }

    const user = await getUserById(String(session.users_id))
    if (!user || user.status !== "active") {
        return null
    }

    return {
        ...user,
        first_name: user.firstName,
        last_name: user.lastName,
    }
}
