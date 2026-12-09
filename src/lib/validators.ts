// Purpose: Input validation helpers for updating member contact details (Issue #07)
// and saving fitness goals and training preferences (Issue #09).

import { FitnessLevel } from "./db"

export interface ProfileUpdateValues {
    firstName: string
    lastName: string
    phone?: string
}

export interface GoalsInputValues {
    primaryGoal: string
    fitnessLevel: FitnessLevel
    daysAvailablePerWeek: number
    preferredTrainingTypes: string[]
    limitations: string | null
}

const ALLOWED_GOALS = [
    "weight_loss",
    "muscle_gain",
    "endurance",
    "general",
] as const

const ALLOWED_LEVELS: FitnessLevel[] = ["beginner", "intermediate", "advanced"]

// This function validates contact information updates for ProfileForm and PATCH /api/users/:id
export function validateProfileUpdate(input: Record<string, unknown>): {
    isValid: boolean
    errors: Record<string, string>
    sanitized?: ProfileUpdateValues
} {
    const errors: Record<string, string> = {}

    const firstName =
        typeof input.firstName === "string" ? input.firstName.trim() : ""
    const lastName =
        typeof input.lastName === "string" ? input.lastName.trim() : ""
    const rawPhone = typeof input.phone === "string" ? input.phone.trim() : ""

    if (firstName.length < 2) {
        errors.firstName = "First name must be at least 2 characters."
    } else if (firstName.length > 100) {
        errors.firstName = "First name must be 100 characters or fewer."
    }

    if (lastName.length < 2) {
        errors.lastName = "Last name must be at least 2 characters."
    } else if (lastName.length > 100) {
        errors.lastName = "Last name must be 100 characters or fewer."
    }

    if (rawPhone.length > 0) {
        const phoneRegex = /^[0-9+\-\s()]{7,20}$/
        if (!phoneRegex.test(rawPhone)) {
            errors.phone =
                "Enter a valid phone number (7 to 20 digits, spaces, or + - ( ))."
        }
    }

    if (Object.keys(errors).length > 0) {
        return { isValid: false, errors }
    }

    return {
        isValid: true,
        errors: {},
        sanitized: {
            firstName,
            lastName,
            ...(rawPhone.length > 0 ? { phone: rawPhone } : {}),
        },
    }
}

// This function validates fitness goals and training preferences for GoalsForm and PATCH /api/users/:id
export function validateGoalsInput(input: Record<string, unknown>): {
    isValid: boolean
    errors: Record<string, string>
    sanitized?: GoalsInputValues
} {
    const errors: Record<string, string> = {}

    const primaryGoal =
        typeof input.primaryGoal === "string" ? input.primaryGoal.trim() : ""
    const fitnessLevel =
        typeof input.fitnessLevel === "string" ? input.fitnessLevel.trim() : ""

    const parsedDays =
        typeof input.daysAvailablePerWeek === "number"
            ? input.daysAvailablePerWeek
            : typeof input.daysAvailablePerWeek === "string" &&
                input.daysAvailablePerWeek.trim() !== ""
              ? Number(input.daysAvailablePerWeek)
              : NaN

    if (
        !primaryGoal ||
        !ALLOWED_GOALS.includes(primaryGoal as (typeof ALLOWED_GOALS)[number])
    ) {
        errors.primaryGoal = "Please select a primary fitness goal."
    }

    if (
        !fitnessLevel ||
        !ALLOWED_LEVELS.includes(fitnessLevel as FitnessLevel)
    ) {
        errors.fitnessLevel = "Please select your current fitness level."
    }

    if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 7) {
        errors.daysAvailablePerWeek =
            "Training days per week must be a whole number between 1 and 7."
    }

    const preferredTrainingTypes = Array.isArray(input.preferredTrainingTypes)
        ? input.preferredTrainingTypes
              .filter((item): item is string => typeof item === "string")
              .map((item) => item.trim())
              .filter((item) => item.length > 0)
        : []

    if (preferredTrainingTypes.length === 0) {
        errors.preferredTrainingTypes =
            "Select at least one preferred training type."
    }

    const rawLimitations =
        typeof input.limitations === "string" ? input.limitations.trim() : ""

    if (rawLimitations.length > 500) {
        errors.limitations = "Limitations note must be 500 characters or fewer."
    }

    if (Object.keys(errors).length > 0) {
        return { isValid: false, errors }
    }

    return {
        isValid: true,
        errors: {},
        sanitized: {
            primaryGoal,
            fitnessLevel: fitnessLevel as FitnessLevel,
            daysAvailablePerWeek: parsedDays,
            preferredTrainingTypes,
            limitations: rawLimitations.length > 0 ? rawLimitations : null,
        },
    }
}

// ---------------------------------------------------------------------------
// Fitness plan creation (Issue #10 / #11)
// ---------------------------------------------------------------------------

export interface PlanExerciseInput {
    name: string
    sets: number | null
    reps: number | null
    durationSeconds: number | null
    restSeconds: number | null
    notes: string | null
}

export interface PlanWorkoutInput {
    name: string
    weekNumber: number
    dayOfWeek: number | null
    durationMinutes: number | null
    instructions: string | null
    exercises: PlanExerciseInput[]
}

export interface PlanInputValues {
    memberId: string
    title: string
    description: string
    objectives: string
    startDate: string
    endDate: string | null
    workouts: PlanWorkoutInput[]
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

// Reads an optional whole number. Returns undefined when the field is blank,
// NaN when it is filled in but not a whole number.
function optionalInt(value: unknown): number | null {
    if (value === null || value === undefined) return null
    if (typeof value === "string" && value.trim() === "") return null
    const n = typeof value === "number" ? value : Number(value)
    return Number.isInteger(n) ? n : Number.NaN
}

function text(value: unknown): string {
    return typeof value === "string" ? value.trim() : ""
}

// This function validates the create-plan form for POST /api/plans.
// Error keys use dot paths (title, workouts.0.name, workouts.0.exercises.1.name)
// so the form can show each message next to the right field.
export function validatePlanInput(input: Record<string, unknown>): {
    isValid: boolean
    errors: Record<string, string>
    missingFields: string[]
    sanitized?: PlanInputValues
} {
    const errors: Record<string, string> = {}

    const memberId =
        typeof input.memberId === "string" || typeof input.memberId === "number"
            ? String(input.memberId).trim()
            : ""
    const title = text(input.title)
    const description = text(input.description)
    const objectives = text(input.objectives)
    const startDate = text(input.startDate)
    const endDate = text(input.endDate)

    if (!memberId) errors.memberId = "Choose a member."
    if (!title) errors.title = "Title is required."
    else if (title.length > 150) errors.title = "Title must be 150 characters or fewer."
    if (!description) errors.description = "Description is required."
    if (!objectives) errors.objectives = "Objectives are required."

    if (!startDate) {
        errors.startDate = "Start date is required."
    } else if (!DATE_REGEX.test(startDate)) {
        errors.startDate = "Use the date format YYYY-MM-DD."
    }
    if (endDate) {
        if (!DATE_REGEX.test(endDate)) {
            errors.endDate = "Use the date format YYYY-MM-DD."
        } else if (startDate && DATE_REGEX.test(startDate) && endDate < startDate) {
            errors.endDate = "End date can't be before the start date."
        }
    }

    const rawWorkouts = Array.isArray(input.workouts) ? input.workouts : []
    const workouts: PlanWorkoutInput[] = []

    if (rawWorkouts.length === 0) {
        errors.workouts = "Add at least one workout to the schedule."
    }

    rawWorkouts.forEach((raw, wi) => {
        const w = (raw ?? {}) as Record<string, unknown>
        const prefix = `workouts.${wi}`

        const name = text(w.name)
        if (!name) errors[`${prefix}.name`] = "Workout name is required."

        const weekNumber = optionalInt(w.weekNumber)
        if (weekNumber === null || Number.isNaN(weekNumber) || weekNumber < 1) {
            errors[`${prefix}.weekNumber`] = "Week must be a whole number, 1 or higher."
        }

        const dayOfWeek = optionalInt(w.dayOfWeek)
        if (dayOfWeek !== null && (Number.isNaN(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 7)) {
            errors[`${prefix}.dayOfWeek`] = "Day must be between 1 (Mon) and 7 (Sun)."
        }

        const durationMinutes = optionalInt(w.durationMinutes)
        if (durationMinutes !== null && (Number.isNaN(durationMinutes) || durationMinutes < 1)) {
            errors[`${prefix}.durationMinutes`] = "Duration must be a whole number of minutes."
        }

        const rawExercises = Array.isArray(w.exercises) ? w.exercises : []
        if (rawExercises.length === 0) {
            errors[`${prefix}.exercises`] = "Add at least one exercise."
        }

        const exercises: PlanExerciseInput[] = rawExercises.map((rawEx, ei) => {
            const ex = (rawEx ?? {}) as Record<string, unknown>
            const exPrefix = `${prefix}.exercises.${ei}`

            const exName = text(ex.name)
            if (!exName) errors[`${exPrefix}.name`] = "Exercise name is required."

            const sets = optionalInt(ex.sets)
            const reps = optionalInt(ex.reps)
            const durationSeconds = optionalInt(ex.durationSeconds)
            const restSeconds = optionalInt(ex.restSeconds)

            for (const [key, value] of [
                ["sets", sets],
                ["reps", reps],
                ["durationSeconds", durationSeconds],
                ["restSeconds", restSeconds],
            ] as const) {
                if (value !== null && (Number.isNaN(value) || value < 1)) {
                    errors[`${exPrefix}.${key}`] = "Enter a whole number, 1 or higher."
                }
            }

            return {
                name: exName,
                sets,
                reps,
                durationSeconds,
                restSeconds,
                notes: text(ex.notes) || null,
            }
        })

        workouts.push({
            name,
            weekNumber: weekNumber ?? 0,
            dayOfWeek,
            durationMinutes,
            instructions: text(w.instructions) || null,
            exercises,
        })
    })

    const missingFields = Object.keys(errors)
    if (missingFields.length > 0) {
        return { isValid: false, errors, missingFields }
    }

    return {
        isValid: true,
        errors: {},
        missingFields: [],
        sanitized: {
            memberId,
            title,
            description,
            objectives,
            startDate,
            endDate: endDate || null,
            workouts,
        },
    }
}
