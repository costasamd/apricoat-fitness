"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/products", label: "Product Catalogue" },
    { href: "/contact", label: "Contact Us" },
]

export default function NavLinks() {
    const pathname = usePathname()

    return (
        <nav
            aria-label="Main navigation"
            className="hidden items-center gap-4 md:flex lg:gap-6"
        >
            {links.map((link) => {
                const isActive =
                    link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href)

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`hover:text-amber-300 ${isActive ? "font-semibold text-amber-300 underline underline-offset-4" : ""}`}
                    >
                        {link.label}
                    </Link>
                )
            })}
            <Link
                href="/login"
                aria-current={
                    pathname.startsWith("/login") ? "page" : undefined
                }
                className="inline-flex min-h-11 items-center rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            >
                Log in / Sign up
            </Link>
        </nav>
    )
}
