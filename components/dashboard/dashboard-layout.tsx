"use client"

import type React from "react"

import { useState } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import {
  Leaf,
  BarChart3,
  AlertTriangle,
  FileText,
  Settings,
  Users,
  Thermometer,
  Activity,
  LogOut,
  Bell,
} from "lucide-react"

interface DashboardLayoutProps {
  children: React.ReactNode
  user: {
    name: string
    email: string
    role: string
    language: string
  }
  activeAlerts?: number
}

export function DashboardLayout({ children, user, activeAlerts = 0 }: DashboardLayoutProps) {
  const [activeSection, setActiveSection] = useState("overview")

  const getMenuItems = (role: string) => {
    const baseItems = [
      { id: "overview", label: "Overview", icon: BarChart3 },
      { id: "sensors", label: "Sensors", icon: Activity },
      { id: "alerts", label: "Alerts", icon: AlertTriangle, badge: activeAlerts },
      { id: "reports", label: "Reports", icon: FileText },
    ]

    switch (role) {
      case "farm_owner":
        return [
          ...baseItems,
          { id: "analytics", label: "Analytics", icon: BarChart3 },
          { id: "users", label: "Team", icon: Users },
          { id: "settings", label: "Settings", icon: Settings },
        ]

      case "farm_manager":
        return [
          ...baseItems,
          { id: "tasks", label: "Tasks", icon: Activity },
          { id: "team", label: "Workers", icon: Users },
        ]

      case "worker":
        return [
          { id: "overview", label: "Today's Tasks", icon: Activity },
          { id: "sensors", label: "Sensor Status", icon: Thermometer },
          { id: "alerts", label: "Alerts", icon: AlertTriangle, badge: activeAlerts },
        ]

      case "insurer":
        return [
          { id: "overview", label: "Risk Overview", icon: BarChart3 },
          { id: "compliance", label: "Compliance", icon: FileText },
          { id: "reports", label: "Reports", icon: FileText },
          { id: "analytics", label: "Risk Analytics", icon: BarChart3 },
        ]

      case "vendor":
        return [
          { id: "overview", label: "System Status", icon: Activity },
          { id: "sensors", label: "Equipment", icon: Settings },
          { id: "maintenance", label: "Maintenance", icon: Settings },
          { id: "reports", label: "Technical Reports", icon: FileText },
        ]

      default:
        return baseItems
    }
  }

  const menuItems = getMenuItems(user.role)

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "farm_owner":
        return "Farm Owner"
      case "farm_manager":
        return "Farm Manager"
      case "worker":
        return "Farm Worker"
      case "insurer":
        return "Insurance"
      case "vendor":
        return "Vendor"
      default:
        return role
    }
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader className="border-b border-sidebar-border p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Leaf className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-lg">AgriSentry</h2>
                <p className="text-xs text-muted-foreground">IoT Farm Monitor</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-4">
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => setActiveSection(item.id)}
                    isActive={activeSection === item.id}
                    className="w-full justify-start"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <Badge variant="destructive" className="ml-auto text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center justify-between px-6">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div>
                  <h1 className="text-xl font-semibold capitalize">{activeSection.replace("_", " ")}</h1>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="h-4 w-4" />
                  {activeAlerts > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs">
                      {activeAlerts}
                    </Badge>
                  )}
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src="/placeholder.svg" alt={user.name} />
                        <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <div className="flex flex-col space-y-1 p-2">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      <Badge variant="outline" className="w-fit text-xs mt-1">
                        {getRoleLabel(user.role)}
                      </Badge>
                    </div>
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  )
}
