"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { usePathname } from 'next/navigation'
import { ThemeProvider } from "@/components/theme-provider"
import { ResponsiveSidebar } from "@/components/layout/responsive-sidebar"
import { MobileHeader } from "@/components/layout/mobile-header"
import { NotificationProvider } from "@/contexts/notification-context"
import { AgentNotificationPanel } from "@/components/notifications/agent-notification-panel"
import { OnboardingModal } from "@/components/onboarding/onboarding-modal"
import { AuthProvider } from "@/contexts/auth-context"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()
  
  const isAuthPage = pathname === '/login' || pathname === '/signup'

  return (
    <AuthProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
        <NotificationProvider>
          {isAuthPage ? (
            <div className="min-h-screen">
              {children}
            </div>
          ) : (
            <div className="flex h-screen bg-background overflow-hidden">
              <ResponsiveSidebar
                isCollapsed={isCollapsed}
                setIsCollapsed={setIsCollapsed}
                isMobileOpen={isMobileOpen}
                setIsMobileOpen={setIsMobileOpen}
              />

              <div className="flex-1 flex flex-col overflow-hidden">
                <MobileHeader onMenuClick={() => setIsMobileOpen(true)} />
                <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">{children}</main>
              </div>

              <AgentNotificationPanel />
              <OnboardingModal />
            </div>
          )}
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}
