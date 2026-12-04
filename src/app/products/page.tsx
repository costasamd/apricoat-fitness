import ProductCatalogue from "@/components/features/products/ProductCatalogue"

export default function ProductsPage() {
    return (
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-emerald-950 dark:text-zinc-50 sm:text-4xl">
                Product Catalogue
            </h1>

            <p className="mt-4 max-w-3xl text-lg text-stone-600 dark:text-zinc-300">
                Direct-sourced weights, bands and recovery tools, each vetted
                for durability. Stock levels are shown on every item so you can
                plan your training around what is available.
            </p>

            <div className="mt-8">
                <ProductCatalogue />
            </div>
        </main>
    )
}
