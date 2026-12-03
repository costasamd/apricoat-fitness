export type Category = "Weights" | "Resistance Bands" | "Recovery"

export type Product = {
    id: string
    name: string
    category: Category
    description: string
    price: number
    stock: number
}

export const categories: Category[] = [
    "Weights",
    "Resistance Bands",
    "Recovery",
]

// Stock at or below this number is shown as "Low stock".
export const LOW_STOCK_LIMIT = 5

export const products: Product[] = [
    {
        id: "kettlebell-16",
        name: "Cast Iron Kettlebell, 16 kg",
        category: "Weights",
        description:
            "Single-piece cast iron with a smooth, wide handle for swings, goblet squats and presses.",
        price: 48,
        stock: 14,
    },
    {
        id: "adjustable-dumbbells",
        name: "Adjustable Dumbbell Pair, 2-24 kg",
        category: "Weights",
        description:
            "Dial-select weight system that replaces a full rack. Ideal for home training in small spaces.",
        price: 219,
        stock: 5,
    },
    {
        id: "olympic-barbell",
        name: "Olympic Barbell, 20 kg",
        category: "Weights",
        description:
            "Knurled steel bar with rotating sleeves, built for squats, deadlifts and bench work.",
        price: 189,
        stock: 0,
    },
    {
        id: "loop-band-set",
        name: "Loop Band Set, 5 Levels",
        category: "Resistance Bands",
        description:
            "Five stacking resistance levels for warm-ups, glute work and mobility. Includes a carry pouch.",
        price: 24,
        stock: 40,
    },
    {
        id: "tube-band-handles",
        name: "Tube Band with Handles, Medium",
        category: "Resistance Bands",
        description:
            "Padded handles and a door anchor for rows, presses and curls anywhere you train.",
        price: 22,
        stock: 3,
    },
    {
        id: "pull-up-assist-band",
        name: "Pull-Up Assist Band",
        category: "Resistance Bands",
        description:
            "Heavy-duty latex band that supports your bodyweight while you build up to your first pull-up.",
        price: 29,
        stock: 18,
    },
    {
        id: "foam-roller-45",
        name: "Foam Roller, 45 cm",
        category: "Recovery",
        description:
            "Firm, textured roller for releasing tight back, hips and legs after a session.",
        price: 27,
        stock: 22,
    },
    {
        id: "massage-ball-set",
        name: "Massage Ball Set, 2 Pieces",
        category: "Recovery",
        description:
            "Two dense balls for targeting shoulders, feet and glutes where a roller cannot reach.",
        price: 14,
        stock: 31,
    },
    {
        id: "massage-gun",
        name: "Percussion Massage Gun",
        category: "Recovery",
        description:
            "Rechargeable handheld massager with five speeds and four interchangeable heads.",
        price: 89,
        stock: 6,
    },
]
