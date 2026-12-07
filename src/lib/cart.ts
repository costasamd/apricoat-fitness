import { useMemo, useSyncExternalStore } from "react"
import { getProduct, type Product } from "@/lib/products"

// The cart is kept in the browser (localStorage), so it survives a refresh.
// Only product ids and quantities are stored; prices and stock always come
// from the product catalogue.

export type CartLine = { id: string; qty: number }

const STORAGE_KEY = "apricot-cart-v1"
const EMPTY: CartLine[] = []

export const FREE_SHIPPING_OVER = 100
export const SHIPPING_FEE = 8

let cache: CartLine[] | null = null
const listeners = new Set<() => void>()

function read(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return EMPTY
    return parsed.filter(
      (line): line is CartLine =>
        typeof line?.id === "string" &&
        Number.isInteger(line?.qty) &&
        line.qty > 0
    )
  } catch {
    return EMPTY
  }
}

function getSnapshot(): CartLine[] {
  if (cache === null) cache = read()
  return cache
}

function getServerSnapshot(): CartLine[] {
  return EMPTY
}

function write(next: CartLine[]) {
  cache = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage can be blocked (private mode); the cart still works this visit.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cache = null
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function addToCart(id: string, stock: number) {
  const lines = getSnapshot()
  const existing = lines.find((l) => l.id === id)
  if (existing) {
    if (existing.qty >= stock) return
    write(lines.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)))
  } else if (stock > 0) {
    write([...lines, { id, qty: 1 }])
  }
}

export function setQuantity(id: string, qty: number, stock: number) {
  const clamped = Math.min(Math.max(qty, 0), stock)
  const lines = getSnapshot()
  if (clamped === 0) {
    write(lines.filter((l) => l.id !== id))
  } else {
    write(lines.map((l) => (l.id === id ? { ...l, qty: clamped } : l)))
  }
}

export function removeFromCart(id: string) {
  write(getSnapshot().filter((l) => l.id !== id))
}

export function clearCart() {
  write([])
}

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useCartCount(): number {
  return useSyncExternalStore(
    subscribe,
    () => getSnapshot().reduce((sum, l) => sum + l.qty, 0),
    () => 0
  )
}

export type CartItem = { product: Product; qty: number; lineTotal: number }

export function shippingFor(subtotal: number) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE
}

export function useCartDetails() {
  const lines = useCart()
  return useMemo(() => {
    const items: CartItem[] = []
    for (const line of lines) {
      const product = getProduct(line.id)
      if (!product || product.stock === 0) continue
      const qty = Math.min(line.qty, product.stock)
      items.push({ product, qty, lineTotal: product.price * qty })
    }
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0)
    const shipping = shippingFor(subtotal)
    return {
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
    }
  }, [lines])
}