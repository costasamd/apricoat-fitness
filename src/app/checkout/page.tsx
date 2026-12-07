import CheckoutForm from "@/components/features/cart/CheckoutForm"

export default function CheckoutPage() {
    return (
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-emerald-950 sm:text-4xl dark:text-zinc-50">
                Checkout
            </h1>
            <div className="mt-8">
                <CheckoutForm />
            </div>
        </main>
    )
}
