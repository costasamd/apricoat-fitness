import Link from "next/link"

const pillars = [
    {
        title: "Certified Coaches",
        text: "Role-verified trainers manage plans and track real member progress. Coaches see the members assigned to them, adjust plans as goals change, and keep progress honest with real numbers instead of guesswork.",
    },
    {
        title: "Authentic Gear",
        text: "Direct-sourced weights, bands, and recovery tools with live stock tracking. If an item is in the catalogue, it has been checked for build quality, and you can see whether it is available before you plan around it.",
    },
    {
        title: "Unified Account",
        text: "One login connects your workouts, progress charts, and purchase receipts. Your plan, your results and your gear history live in one place instead of three separate apps.",
    },
]

const steps = [
    {
        title: "Create your account",
        text: "Sign up once and set your goals, experience level and the equipment you already have.",
    },
    {
        title: "Get a plan built around you",
        text: "Your coach creates a plan around sustainable goals, then updates it as you progress.",
    },
    {
        title: "Equip and track",
        text: "Pick up the gear your plan calls for from the Product Catalogue and log your progress from your dashboard.",
    },
]

const guarantees = [
    "Every coach is role-verified before they can create or edit member plans.",
    "Every product is vetted for durability before it is listed in the store.",
    "Every plan starts from your goals and is built to be sustainable, not a quick fix.",
    "Members, coaches and admins each see only what their role needs.",
]

export default function AboutPage() {
    return (
        <main className="mx-auto w-full max-w-6xl px-4 py-10 text-zinc-900 dark:text-zinc-100 sm:px-6 lg:px-8">
            {/* Intro */}
            <section aria-labelledby="about-heading">
                <h1
                    id="about-heading"
                    className="text-3xl font-bold text-emerald-950 dark:text-zinc-50 sm:text-4xl"
                >
                    About Apricot Fitness Center
                </h1>
                <p className="mt-4 max-w-3xl text-lg text-stone-600 dark:text-zinc-300">
                    Training works best when expert guidance and the right
                    equipment come together. Apricot Fitness Center brings
                    coaching, personalised plans and quality gear into one
                    platform, so you can train with confidence at home or in the
                    gym.
                </p>
            </section>

            {/* Mission */}
            <section
                aria-labelledby="mission-heading"
                className="mt-10 rounded-lg border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 sm:p-8"
            >
                <h2
                    id="mission-heading"
                    className="text-2xl font-bold text-emerald-950 dark:text-zinc-50"
                >
                    Our Mission &amp; Quality Guarantee
                </h2>
                <p className="mt-3 max-w-3xl text-stone-600 dark:text-zinc-300">
                    Apricot Fitness Center bridges the gap between expert human
                    coaching and reliable home or gym equipment. Every plan is
                    built around sustainable member goals, and every product in
                    our store is vetted for durability.
                </p>

                <ul className="mt-6 grid gap-4 md:grid-cols-3">
                    {pillars.map((pillar, index) => (
                        <li
                            key={pillar.title}
                            className="rounded-lg border border-stone-200 bg-stone-50 p-5 dark:border-zinc-700 dark:bg-zinc-800"
                        >
                            <h3 className="font-semibold text-emerald-950 dark:text-zinc-50">
                                {index + 1}. {pillar.title}
                            </h3>
                            <p className="mt-2 text-sm text-stone-600 dark:text-zinc-300">
                                {pillar.text}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>

            {/* How it works */}
            <section aria-labelledby="how-heading" className="mt-12">
                <h2
                    id="how-heading"
                    className="text-2xl font-bold text-emerald-950 dark:text-zinc-50"
                >
                    How it works
                </h2>
                <ol className="mt-6 grid gap-6 md:grid-cols-3">
                    {steps.map((step, index) => (
                        <li key={step.title} className="flex gap-4">
                            <span
                                aria-hidden="true"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-800 font-bold text-white"
                            >
                                {index + 1}
                            </span>
                            <div>
                                <h3 className="font-semibold text-emerald-950 dark:text-zinc-50">
                                    {step.title}
                                </h3>
                                <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                                    {step.text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Guarantee */}
            <section
                aria-labelledby="guarantee-heading"
                className="mt-12 rounded-lg bg-emerald-950 p-6 text-white sm:p-8"
            >
                <h2 id="guarantee-heading" className="text-2xl font-bold">
                    What we promise
                </h2>
                <ul className="mt-4 space-y-3">
                    {guarantees.map((item) => (
                        <li key={item} className="flex gap-3">
                            <span aria-hidden="true" className="text-amber-300">
                                &#10003;
                            </span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </section>

            {/* Call to action */}
            <section
                aria-labelledby="cta-heading"
                className="mt-12 text-center"
            >
                <h2
                    id="cta-heading"
                    className="text-2xl font-bold text-emerald-950 dark:text-zinc-50"
                >
                    Ready to start training?
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-stone-600 dark:text-zinc-300">
                    Create your free account, or browse the gear first.
                    Questions are always welcome.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                        href="/login?mode=signup"
                        className="inline-flex min-h-11 items-center rounded-lg bg-amber-800 px-5 py-2 font-semibold text-white hover:bg-amber-900"
                    >
                        Create an account
                    </Link>
                    <Link
                        href="/products"
                        className="inline-flex min-h-11 items-center rounded-lg border border-emerald-950 px-5 py-2 font-semibold text-emerald-950 hover:bg-emerald-950 hover:text-white dark:border-zinc-300 dark:text-zinc-100 dark:hover:bg-zinc-100 dark:hover:text-emerald-950"
                    >
                        Browse Product Catalogue
                    </Link>
                    <Link
                        href="/contact"
                        className="inline-flex min-h-11 items-center rounded-lg px-5 py-2 font-semibold text-emerald-950 underline underline-offset-4 hover:text-amber-700 dark:text-zinc-100 dark:hover:text-amber-300"
                    >
                        Contact Us
                    </Link>
                </div>
            </section>
        </main>
    )
}
