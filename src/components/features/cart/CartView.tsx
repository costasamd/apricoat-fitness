"use client"

import Image from "next/image"
import Link from "next/link"
import { FREE_SHIPPING_OVER, removeFromCart, setQuantity, useCartDetails } from "@/lib/cart"
import { formatPrice } from "@/lib/format"

const qtyButton =
  "inline-flex h-11 w-11 items-center justify-center rounded-lg border border-stone-300 text-lg font-semibold text-emerald-950 hover:border-emerald-950 disabled:cursor-not-allowed disabled:opacity-40"

export default function CartView() {
  const { items, count, subtotal, shipping, total } = useCartDetails()

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-stone-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-emerald-950">Your cart is empty</h2>
        <p className="mt-2 text-stone-600">
          Browse the Product Catalogue and add the gear your plan calls for.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber-700 px-5 py-2 font-semibold text-white hover:bg-amber-800"
        >
          Browse Product Catalogue
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <ul className="space-y-4 lg:col-span-2">
        {items.map(({ product, qty, lineTotal }) => (
          <li
            key={product.id}
            className="flex flex-col gap-4 rounded-lg border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="relative h-24 w-full shrink-0 rounded-lg bg-stone-100 sm:w-32">
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="128px"
                className="object-contain p-2"
              />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-emerald-950">{product.name}</h3>
              <p className="text-sm text-stone-600">
                {formatPrice(product.price)} each
              </p>
              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                className="mt-1 min-h-11 text-sm font-medium text-stone-600 underline underline-offset-4 hover:text-amber-700"
              >
                Remove
                <span className="sr-only"> {product.name} from cart</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div
                role="group"
                aria-label={`Quantity for ${product.name}`}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  aria-label={`Decrease quantity of ${product.name}`}
                  onClick={() => setQuantity(product.id, qty - 1, product.stock)}
                  className={qtyButton}
                >
                  &minus;
                </button>
                <span className="w-8 text-center font-semibold" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label={`Increase quantity of ${product.name}`}
                  disabled={qty >= product.stock}
                  onClick={() => setQuantity(product.id, qty + 1, product.stock)}
                  className={qtyButton}
                >
                  +
                </button>
              </div>
              <p className="w-20 text-right font-bold text-emerald-950">
                {formatPrice(lineTotal)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <aside
        aria-labelledby="summary-heading"
        className="h-fit rounded-lg border border-stone-200 bg-white p-6 shadow-sm"
      >
        <h2 id="summary-heading" className="text-xl font-bold text-emerald-950">
          Order summary
        </h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone-600">
              Subtotal ({count} item{count === 1 ? "" : "s"})
            </dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-stone-600">Shipping</dt>
            <dd className="font-medium">
              {shipping === 0 ? "Free" : formatPrice(shipping)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-base">
            <dt className="font-bold text-emerald-950">Total</dt>
            <dd className="font-bold text-emerald-950">{formatPrice(total)}</dd>
          </div>
        </dl>
        {shipping > 0 && (
          <p className="mt-3 text-xs text-stone-600">
            Add {formatPrice(FREE_SHIPPING_OVER - subtotal)} more for free
            shipping.
          </p>
        )}
        <Link
          href="/checkout"
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-amber-700 px-4 py-2 font-semibold text-white hover:bg-amber-800"
        >
          Proceed to checkout
        </Link>
        <Link
          href="/products"
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-emerald-950 underline underline-offset-4 hover:text-amber-700"
        >
          Continue shopping
        </Link>
      </aside>
    </div>
  )
}