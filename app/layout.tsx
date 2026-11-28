import { Poppins } from "next/font/google"
import { cookies } from "next/headers"

import "./globals.css"
import { AppShell } from "@/components/app-shell"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", poppins.className, poppins.variable)}
    >
      <body>
        <ThemeProvider>
          <AppShell defaultOpen={defaultOpen}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  )
}
