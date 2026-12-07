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
