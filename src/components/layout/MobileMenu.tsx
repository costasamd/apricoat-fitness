// Purpose: Hamburger button and dropdown menu with the main links, shown only on small screens.

"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

type MenuLink = { href: string; label: string }

type MobileMenuProps = {
    links: MenuLink[]
    pathname: string
    userName: string | null
    accountHref: string
    loggingOut: boolean
    onLogout: () => void
}

const linkClass = "flex min-h-11 items-center rounded-lg px-3"

export default function MobileMenu({
    links,
    pathname,
    userName,
    accountHref,
    loggingOut,
    onLogout,
}: MobileMenuProps) {
    const [open, setOpen] = useState(false)
    const buttonRef = useRef<HTMLButtonElement>(null)

    // Closes the menu with the Escape key and moves focus back to the button
    useEffect(() => {
        if (!open) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false)
                buttonRef.current?.focus()
            }
        }

        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [open])

    function closeMenu() {
        setOpen(false)
    }

    return (
        <div className="md:hidden">
            <button
                ref={buttonRef}
                type="button"
                aria-label="Menu"
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen(!open)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-emerald-900"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                >
                    {open ? (
                        <path d="M6 6l12 12M18 6L6 18" />
                    ) : (
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    )}
                </svg>
            </button>

            {open && (
                <nav
                    id="mobile-menu"
                    aria-label="Mobile navigation"
                    className="absolute inset-x-0 top-full border-t border-emerald-900 bg-emerald-950 px-4 pt-2 pb-4 shadow-md"
                >
                    <ul>
                        {links.map((link) => {
                            const isActive =
                                link.href === "/"
                                    ? pathname === "/"
                                    : pathname.startsWith(link.href)

                            return (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        onClick={closeMenu}
                                        aria-current={
                                            isActive ? "page" : undefined
                                        }
                                        className={`${linkClass} ${isActive ? "bg-amber-300 font-semibold text-emerald-950" : "hover:bg-emerald-900"}`}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>

                    <div className="mt-2 border-t border-emerald-900 pt-4">
                        {userName ? (
                            <div className="flex items-center justify-between gap-3">
                                <Link
                                    href={accountHref}
                                    onClick={closeMenu}
                                    className={`${linkClass} font-medium text-amber-300 hover:underline`}
                                >
                                    Hi, {userName}
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeMenu()
                                        onLogout()
                                    }}
                                    disabled={loggingOut}
                                    className="inline-flex min-h-11 items-center rounded-lg bg-amber-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-60"
                                >
                                    {loggingOut ? "Logging out..." : "Log out"}
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                onClick={closeMenu}
                                className="flex min-h-11 items-center justify-center rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900"
                            >
                                Log in / Sign up
                            </Link>
                        )}
                    </div>
                </nav>
            )}
        </div>
    )
}
