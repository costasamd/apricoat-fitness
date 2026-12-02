import type { Metadata } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import Footer from "@/components/layout/Footer"
import Header from "@/components/layout/Header"
import "./globals.css"

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
})

const plusJakartaSans = Plus_Jakarta_Sans({
    variable: "--font-plus-jakarta-sans",
    subsets: ["latin"],
})

export const metadata: Metadata = {
    metadataBase: new URL("https://apricoat-fitness.vercel.app"),
    title: {
        template: "%s | Apricot Fitness Center",
        default: "Apricot Fitness Center",
    },
    description: "Coaching, custom fitness plans, and gym gear in one place.",
    openGraph: {
        siteName: "Apricot Fitness Center",
        type: "website",
        locale: "en_US",
    },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${inter.variable} ${plusJakartaSans.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col" suppressHydrationWarning>
                <Header />
                {children}
                <Footer />
            </body>
        </html>
    )
}
