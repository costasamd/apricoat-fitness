"use client"

import Link from "next/link"
import { useCartCount } from "@/lib/cart"

export default function CartLink() {
    const count = useCartCount()

    return (
        <Link
            href="/cart"
            aria-label={
                count > 0
                    ? `Cart, ${count} item${count === 1 ? "" : "s"}`
                    : "Cart"
            }
            className="inline-flex min-h-11 items-center gap-2 hover:text-amber-300"
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
                <path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" />
            </svg>
            <span>Cart</span>
            {count > 0 && (
                <span className="rounded-full bg-amber-800 px-2 py-0.5 text-xs font-semibold text-white">
                    {count}
                </span>
            )}
        </Link>
    )
}
