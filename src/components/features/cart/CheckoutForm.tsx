"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { clearCart, useCartDetails, type CartItem } from "@/lib/cart"
import { formatPrice } from "@/lib/format"

type Order = {
  number: string
  email: string
  items: CartItem[]
  shipping: number
  total: number
}

const inputClass =
  "mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
const labelClass = "text-sm font-medium text-stone-700"

export default function CheckoutForm() {
  const { items, count, subtotal, shipping, total } = useCartDetails()
  const [order, setOrder] = useState<Order | null>(null)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const number = `AF-${Date.now().toString().slice(-6)}`

    setOrder({
      number,
      email: String(form.get("email") ?? ""),
      items,
      shipping,
      total,
    })
    clearCart()
  }

  if (order) {
    return (
      <div
        role="status"
        className="mx-auto max-w-2xl rounded-lg border border-stone-200 bg-white p-8 shadow-sm"
      >
        <h2 className="text-2xl font-bold text-emerald-950">
          Thank you, your order is confirmed
        </h2>
        <p className="mt-2 text-stone-600">
          Order number <strong>{order.number}</strong>. A receipt will be sent
          to {order.email}.
        </p>

        <ul className="mt-6 divide-y divide-stone-200 text-sm">
          {order.items.map(({ product, qty, lineTotal }) => (
            <li key={product.id} className="flex justify-between gap-4 py-2">
              <span>
                {product.name} &times; {qty}
              </span>
              <span className="font-medium">{formatPrice(lineTotal)}</span>
            </li>
          ))}
          <li className="flex justify-between py-2">
            <span>Shipping</span>
            <span className="font-medium">
              {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
            </span>
          </li>
          <li className="flex justify-between py-2 text-base font-bold text-emerald-950">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </li>
        </ul>

        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
          This is a demo order. No payment was taken and nothing will be
          shipped.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber-700 px-5 py-2 font-semibold text-white hover:bg-amber-800"
        >
          Keep shopping
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-stone-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-emerald-950">
          There is nothing to check out yet
        </h2>
        <p className="mt-2 text-stone-600">
          Add some gear to your cart first.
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
      <form
        onSubmit={handleSubmit}
        className="space-y-8 lg:col-span-2"
        aria-label="Checkout"
      >
        <fieldset className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <legend className="px-2 text-lg font-bold text-emerald-950">
            Contact and shipping
          </legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className={labelClass}>
                Full name
              </label>
              <input id="fullName" name="fullName" type="text" required autoComplete="name" className={inputClass} />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
            </div>
            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone
              </label>
              <input id="phone" name="phone" type="tel" required autoComplete="tel" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className={labelClass}>
                Street address
              </label>
              <input id="address" name="address" type="text" required autoComplete="street-address" className={inputClass} />
            </div>
            <div>
              <label htmlFor="city" className={labelClass}>
                City
              </label>
              <input id="city" name="city" type="text" required autoComplete="address-level2" className={inputClass} />
            </div>
            <div>
              <label htmlFor="postcode" className={labelClass}>
                Postal code
              </label>
              <input id="postcode" name="postcode" type="text" required autoComplete="postal-code" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="country" className={labelClass}>
                Country
              </label>
              <input id="country" name="country" type="text" required autoComplete="country-name" className={inputClass} />
            </div>
          </div>
        </fieldset>

        <section
          aria-labelledby="payment-heading"
          className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm"
        >
          <h2 id="payment-heading" className="text-lg font-bold text-emerald-950">
            Payment
          </h2>
          <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Demo checkout.</strong> No card details are collected and
            nothing is charged. In a live store, this step would hand over to a
            secure payment provider.
          </p>
        </section>

        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-amber-700 px-4 py-3 text-lg font-semibold text-white hover:bg-amber-800 sm:w-auto sm:px-8"
        >
          Place demo order &middot; {formatPrice(total)}
        </button>
      </form>

      <aside
        aria-labelledby="checkout-summary-heading"
        className="h-fit rounded-lg border border-stone-200 bg-white p-6 shadow-sm"
      >
        <h2 id="checkout-summary-heading" className="text-xl font-bold text-emerald-950">
          Your order
        </h2>
        <ul className="mt-4 divide-y divide-stone-200 text-sm">
          {items.map(({ product, qty, lineTotal }) => (
            <li key={product.id} className="flex justify-between gap-4 py-2">
              <span className="text-stone-700">
                {product.name} &times; {qty}
              </span>
              <span className="font-medium">{formatPrice(lineTotal)}</span>
            </li>
          ))}
        </ul>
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
        <Link
          href="/cart"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-emerald-950 underline underline-offset-4 hover:text-amber-700"
        >
          Edit cart
        </Link>
      </aside>
    </div>
  )
}