import Link from "next/link"
import { LOW_STOCK_LIMIT, type Category, type Product } from "@/lib/products"

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const categoryIcon: Record<Category, string> = {
  Weights: "\u{1F3CB}\u{FE0F}",
  "Resistance Bands": "\u{27B0}",
  Recovery: "\u{1F486}",
}

function stockInfo(stock: number) {
  if (stock === 0) {
    return { label: "Out of stock", style: "bg-stone-200 text-stone-700" }
  }
  if (stock <= LOW_STOCK_LIMIT) {
    return {
      label: `Low stock (${stock} left)`,
      style: "bg-amber-100 text-amber-900",
    }
  }
  return { label: `In stock (${stock})`, style: "bg-emerald-100 text-emerald-900" }
}

export default function ProductCard({ product }: { product: Product }) {
  const status = stockInfo(product.stock)
  const soldOut = product.stock === 0

  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
      <div
        aria-hidden="true"
        className="flex h-32 items-center justify-center bg-stone-100 text-5xl"
      >
        {categoryIcon[product.category]}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
          {product.category}
        </p>
        <h3 className="mt-1 font-semibold text-emerald-950">{product.name}</h3>
        <p className="mt-2 flex-1 text-sm text-stone-600">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-emerald-950">
            {currency.format(product.price)}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${status.style}`}
          >
            {status.label}
          </span>
        </div>

        {soldOut ? (
          <p className="mt-4 text-center text-sm font-medium text-stone-500">
            Currently unavailable
          </p>
        ) : (
          <Link
            href="/contact"
            aria-label={`Ask about ${product.name}`}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-700 px-4 py-2 font-semibold text-white hover:bg-amber-800"
          >
            Ask about this item
          </Link>
        )}
      </div>
    </li>
  )
}