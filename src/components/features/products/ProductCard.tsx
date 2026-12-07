import Image from "next/image"
import { LOW_STOCK_LIMIT, type Product } from "@/lib/products"
import { formatPrice } from "@/lib/format"
import AddToCartButton from "@/components/features/cart/AddToCartButton"

function stockInfo(stock: number) {
    if (stock === 0) {
        return {
            label: "Out of stock",
            style: "bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200",
        }
    }

    if (stock <= LOW_STOCK_LIMIT) {
        return {
            label: `Low stock (${stock} left)`,
            style: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
        }
    }

    return {
        label: `In stock (${stock})`,
        style: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
    }
}

export default function ProductCard({ product }: { product: Product }) {
    const status = stockInfo(product.stock)
    const soldOut = product.stock === 0

    return (
        <li className="flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <div className="relative aspect-[4/3] bg-stone-100 dark:bg-zinc-800">
                <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className={`object-contain p-4 ${soldOut ? "opacity-50" : ""}`}
                />
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                    {product.category}
                </p>

                <h3 className="mt-1 font-semibold text-emerald-950 dark:text-zinc-50">
                    {product.name}
                </h3>

                <p className="mt-2 flex-1 text-sm text-stone-600 dark:text-zinc-300">
                    {product.description}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-lg font-bold text-emerald-950 dark:text-zinc-50">
                        {formatPrice(product.price)}
                    </span>

                    <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${status.style}`}
                    >
                        {status.label}
                    </span>
                </div>

                {soldOut ? (
                    <p className="mt-4 text-center text-sm font-medium text-stone-500 dark:text-zinc-400">
                        Currently unavailable
                    </p>
                ) : (
                    <AddToCartButton
                        productId={product.id}
                        name={product.name}
                        stock={product.stock}
                    />
                )}
            </div>
        </li>
    )
}
