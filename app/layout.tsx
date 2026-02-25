import type { Metadata } from "next"
import type React from "react"
import { DM_Sans, Space_Grotesk } from "next/font/google"
import "./globals.css"
import ClientLayout from "./client-layout"

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
})

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
})

export const metadata: Metadata = {
  title: "AgriSense - IoT Farm Monitoring",
  description:
    "Advanced IoT monitoring system for small and large scale farms",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${spaceGrotesk.variable} antialiased`}
    >
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}