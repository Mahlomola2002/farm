"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Scissors as Sensors,
  FileText,
  AlertTriangle,
  Users,
  Settings,
  Leaf,
  BarChart3,
  X,
  ChevronLeft,
  ChevronRight,
  Database,
  Brain,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "AI Agent", // Added AI Agent to navigation menu
    href: "/agent",
    icon: Brain,
  },
  {
    name: "Live Sensors",
    href: "/monitoring",
    icon: Sensors,
  },
  {
    name: "TiDB Sensors",
    href: "/sensors",
    icon: Database,
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: FileText,
  },
  {
    name: "Alerts",
    href: "/alerts",
    icon: AlertTriangle,
  },
  {
    name: "Stakeholders",
    href: "/stakeholders",
    icon: Users,
  },
  {
    name: "Farm Management",
    href: "/farm-management",
    icon: Leaf,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
]

interface ResponsiveSidebarProps {
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean) => void
  isMobileOpen: boolean
  setIsMobileOpen: (open: boolean) => void
}

export function ResponsiveSidebar({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}: ResponsiveSidebarProps) {
  const pathname = usePathname()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768)
      if (window.innerWidth >= 768) {
        setIsMobileOpen(false)
      }
    }

    checkScreenSize()
    window.addEventListener("resize", checkScreenSize)
    return () => window.removeEventListener("resize", checkScreenSize)
  }, [setIsMobileOpen])

  if (isMobile) {
    return (
      <>
        {isMobileOpen && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
        <div
          className={cn(
            "fixed left-0 top-0 h-full w-64 bg-background/95 backdrop-blur-md border-r border-border/50 z-50 transform transition-transform duration-300 md:hidden",
            isMobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SidebarContent
            isCollapsed={false}
            pathname={pathname}
            onClose={() => setIsMobileOpen(false)}
            showCloseButton={true}
          />
        </div>
      </>
    )
  }

  return (
    <div
      className={cn(
        "hidden md:flex h-full flex-col bg-background/50 backdrop-blur-sm border-r border-border/50 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      <SidebarContent
        isCollapsed={isCollapsed}
        pathname={pathname}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />
    </div>
  )
}

interface SidebarContentProps {
  isCollapsed: boolean
  pathname: string
  onClose?: () => void
  onToggleCollapse?: () => void
  showCloseButton?: boolean
}

function SidebarContent({ isCollapsed, pathname, onClose, onToggleCollapse, showCloseButton }: SidebarContentProps) {
  return (
    <>
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border/50">
        <div
          className={cn(
            "flex items-center gap-2 transition-all duration-300",
            isCollapsed && !showCloseButton ? "justify-center" : "",
          )}
        >
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          {(!isCollapsed || showCloseButton) && (
            <span className="font-space-grotesk font-bold text-lg text-foreground">AgriSentry</span>
          )}
        </div>

        {showCloseButton ? (
          <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
            <X className="w-4 h-4" />
          </Button>
        ) : onToggleCollapse ? (
          <Button variant="ghost" size="sm" onClick={onToggleCollapse} className="p-2">
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        ) : null}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-6 space-y-2 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-emerald-600/20 text-emerald-400 border border-emerald-600/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                isCollapsed && !showCloseButton ? "justify-center px-2" : "",
              )}
              title={isCollapsed && !showCloseButton ? item.name : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {(!isCollapsed || showCloseButton) && <span className="truncate">{item.name}</span>}
              {isCollapsed && !showCloseButton && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  {item.name}
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="p-2 border-t border-border/50">
        <div
          className={cn(
            "flex items-center gap-3 p-3 rounded-lg bg-muted/30 transition-all duration-300",
            isCollapsed && !showCloseButton ? "justify-center px-2" : "",
          )}
        >
          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-white">JD</span>
          </div>
          {(!isCollapsed || showCloseButton) && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Mugwedi Johanes</p>
              <p className="text-xs text-muted-foreground truncate">Farm Manager</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
