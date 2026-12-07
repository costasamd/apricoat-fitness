"use client"

import { useEffect, useState } from "react"
import { addToCart, useCart } from "@/lib/cart"

type Props = { productId: string; name: string; stock: number }

export default function AddToCartButton({ productId, name, stock }: Props) {
    const lines = useCart()
    const inCart = lines.find((l) => l.id === productId)?.qty ?? 0
    const atMax = inCart >= stock
    const [added, setAdded] = useState(false)

    useEffect(() => {
        if (!added) return
        const timer = setTimeout(() => setAdded(false), 1500)
        return () => clearTimeout(timer)
    }, [added])

    return (
        <div className="mt-4">
            <button
                type="button"
                disabled={atMax}
                onClick={() => {
                    addToCart(productId, stock)
                    setAdded(true)
                }}
                aria-label={`Add ${name} to cart`}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {atMax
                    ? "Maximum in cart"
                    : added
                      ? "Added \u2713"
                      : "Add to cart"}
            </button>
            {inCart > 0 && (
                <p className="mt-2 text-center text-xs text-stone-600 dark:text-zinc-300">
                    {inCart} in your cart
                </p>
            )}
            <span className="sr-only" aria-live="polite">
                {added ? `${name} added to cart` : ""}
            </span>
        </div>
    )
}
