"use client"

import { useState } from "react"
import { useNotifications } from "@/contexts/notification-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { X, Droplets, Sprout, Bug, Cloud, Bell, ChevronLeft, ChevronRight, CheckCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const typeIcons = {
  irrigation: Droplets,
  fertilizer: Sprout,
  pest: Bug,
  weather: Cloud,
  general: Bell,
}

const typeColors = {
  irrigation: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  fertilizer: "bg-green-500/20 text-green-400 border-green-500/30",
  pest: "bg-red-500/20 text-red-400 border-red-500/30",
  weather: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  general: "bg-gray-500/20 text-gray-400 border-gray-500/30",
}

export function AgentNotificationPanel() {
  const { notifications, actionHistory, removeNotification, addToActionHistory } = useNotifications()
  const [isExpanded, setIsExpanded] = useState(true)

  if (notifications.length === 0 && actionHistory.length === 0) {
    return null
  }

  return (
    <div
      className={cn(
        "fixed left-0 top-1/2 -translate-y-1/2 z-50 transition-transform duration-300 ease-in-out",
        isExpanded ? "translate-x-0" : "-translate-x-80",
      )}
    >
      <div className="flex items-center">
        <Card className="w-80 bg-card/95 backdrop-blur-sm border-border/50 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                <Bell className="h-4 w-4" />
                AI Agent System
              </CardTitle>
              <Badge variant="secondary" className="text-xs">
                {notifications.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="notifications" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mx-4 mb-3">
                <TabsTrigger value="notifications" className="text-xs">
                  Alerts ({notifications.length})
                </TabsTrigger>
                <TabsTrigger value="history" className="text-xs">
                  History ({actionHistory.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="notifications" className="px-4 pb-4">
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">No active alerts</p>
                  ) : (
                    notifications.map((notification) => {
                      const Icon = typeIcons[notification.type]
                      return (
                        <div
                          key={notification.id}
                          className="p-3 rounded-lg border border-border/50 bg-background/30 space-y-2"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                              <Badge variant="outline" className={cn("text-xs", typeColors[notification.type])}>
                                {notification.type}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => {
                                addToActionHistory(notification.id, notification, "dismissed")
                                removeNotification(notification.id)
                              }}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-sm font-medium text-foreground">{notification.title}</h4>
                            <p className="text-xs text-muted-foreground">{notification.message}</p>
                            <p className="text-xs text-muted-foreground">
                              {notification.timestamp.toLocaleTimeString()}
                            </p>
                          </div>

                          {notification.actionRequired && notification.actionText && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => {
                                  notification.onAction?.()
                                  addToActionHistory(notification.id, notification, "approved")
                                  removeNotification(notification.id)
                                }}
                              >
                                {notification.actionText}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs bg-transparent"
                                onClick={() => {
                                  addToActionHistory(notification.id, notification, "dismissed")
                                  removeNotification(notification.id)
                                }}
                              >
                                Dismiss
                              </Button>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </TabsContent>

              <TabsContent value="history" className="px-4 pb-4">
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {actionHistory.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">No action history</p>
                  ) : (
                    actionHistory.map((item) => {
                      const Icon = typeIcons[item.type]
                      const ActionIcon = item.action === "approved" ? CheckCircle : XCircle
                      return (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg border border-border/50 bg-background/30 space-y-2"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                              <Badge variant="outline" className={cn("text-xs", typeColors[item.type])}>
                                {item.type}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1">
                              <ActionIcon
                                className={cn(
                                  "h-4 w-4",
                                  item.action === "approved" ? "text-green-500" : "text-red-500",
                                )}
                              />
                              <span
                                className={cn(
                                  "text-xs font-medium",
                                  item.action === "approved" ? "text-green-500" : "text-red-500",
                                )}
                              >
                                {item.action}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-sm font-medium text-foreground">{item.title}</h4>
                            <p className="text-xs text-muted-foreground">{item.message}</p>
                            <p className="text-xs text-muted-foreground">{item.timestamp.toLocaleTimeString()}</p>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Button
          variant="outline"
          size="sm"
          className="ml-2 h-8 w-8 p-0 bg-card/95 backdrop-blur-sm"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
