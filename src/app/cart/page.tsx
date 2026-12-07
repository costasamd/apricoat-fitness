import CartView from "@/components/features/cart/CartView"

export default function CartPage() {
    return (
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-emerald-950 sm:text-4xl dark:text-zinc-50">
                Your Cart
            </h1>
            <p className="mt-2 text-stone-600 dark:text-zinc-300">
                Review your gear, change quantities, then check out. Free
                shipping on orders over $100.
            </p>
            <div className="mt-8">
                <CartView />
            </div>
        </main>
    )
}
