"use client"

import { useState } from "react"
import { categories, products, type Category } from "@/lib/products"
import ProductCard from "@/components/features/products/ProductCard"

type Filter = "All" | Category

export default function ProductCatalogue() {
    const [filter, setFilter] = useState<Filter>("All")
    const [inStockOnly, setInStockOnly] = useState(false)

    const visible = products.filter(
        (p) =>
            (filter === "All" || p.category === filter) &&
            (!inStockOnly || p.stock > 0)
    )

    const filters: Filter[] = ["All", ...categories]

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                    role="group"
                    aria-label="Filter by category"
                    className="flex flex-wrap gap-2"
                >
                    {filters.map((f) => (
                        <button
                            key={f}
                            type="button"
                            aria-pressed={filter === f}
                            onClick={() => setFilter(f)}
                            className={`min-h-11 rounded-lg px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 ${
                                filter === f
                                    ? "bg-emerald-950 text-white dark:bg-emerald-800 dark:text-white"
                                    : "border border-stone-300 text-stone-700 hover:border-emerald-950 hover:text-emerald-950 dark:border-zinc-600 dark:text-zinc-200 dark:hover:border-emerald-400 dark:hover:text-emerald-300"
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <label className="flex min-h-11 items-center gap-2 text-sm text-stone-700 dark:text-zinc-200">
                    <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="h-4 w-4 accent-amber-700"
                    />
                    In stock only
                </label>
            </div>

            <p
                aria-live="polite"
                className="mt-4 text-sm text-stone-600 dark:text-zinc-300"
            >
                Showing {visible.length} of {products.length} products
            </p>

            {visible.length > 0 ? (
                <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </ul>
            ) : (
                <p className="mt-8 rounded-lg border border-stone-200 p-6 text-center text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    No products match these filters. Try another category or
                    turn off &ldquo;In stock only&rdquo;.
                </p>
            )}
        </div>
    )
}
