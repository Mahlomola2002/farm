"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AlertTriangle, CheckCircle, Clock, X } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Alert {
  id: string
  farm_id: string
  sensor_id?: string
  alert_type: string
  severity: "low" | "medium" | "high" | "critical"
  title: string
  description: string
  is_resolved: boolean
  created_at: string
  resolved_at?: string
}

interface LiveAlertsFeedProps {
  farmId: string
  maxAlerts?: number
  refreshInterval?: number
}

export function LiveAlertsFeed({ farmId, maxAlerts = 10, refreshInterval = 15000 }: LiveAlertsFeedProps) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [newAlertCount, setNewAlertCount] = useState(0)

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`/api/alerts/live?farm_id=${farmId}&limit=${maxAlerts}`)
      if (!response.ok) throw new Error("Failed to fetch alerts")

      const data = await response.json()
      const newAlerts = data.alerts || []

      // Count new alerts since last fetch
      const previousAlertIds = new Set(alerts.map((a) => a.id))
      const newCount = newAlerts.filter((alert: Alert) => !previousAlertIds.has(alert.id)).length
      setNewAlertCount((prev) => prev + newCount)

      setAlerts(newAlerts)
    } catch (error) {
      console.error("Error fetching alerts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const resolveAlert = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}/resolve`, {
        method: "PATCH",
      })
      if (!response.ok) throw new Error("Failed to resolve alert")

      // Update local state
      setAlerts((prev) => prev.map((alert) => (alert.id === alertId ? { ...alert, is_resolved: true } : alert)))
    } catch (error) {
      console.error("Error resolving alert:", error)
    }
  }

  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, refreshInterval)
    return () => clearInterval(interval)
  }, [farmId, refreshInterval])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive"
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      default:
        return "outline"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const clearNewAlertCount = () => {
    setNewAlertCount(0)
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Live Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            <CardTitle>Live Alerts</CardTitle>
            {newAlertCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {newAlertCount} new
              </Badge>
            )}
          </div>
          {newAlertCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearNewAlertCount}>
              <CheckCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
        <CardDescription>Real-time farm monitoring alerts</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 border rounded-lg transition-colors ${
                  alert.is_resolved ? "bg-muted/50 border-muted" : "bg-background"
                } ${alert.severity === "critical" ? "border-red-200 bg-red-50" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`mt-0.5 ${alert.is_resolved ? "text-muted-foreground" : ""}`}>
                      {alert.is_resolved ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        getSeverityIcon(alert.severity)
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4
                          className={`font-medium text-sm ${alert.is_resolved ? "line-through text-muted-foreground" : ""}`}
                        >
                          {alert.title}
                        </h4>
                        <Badge variant={getSeverityColor(alert.severity)} className="text-xs">
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className={`text-xs mb-2 ${alert.is_resolved ? "text-muted-foreground" : ""}`}>
                        {alert.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}</span>
                        {alert.is_resolved && alert.resolved_at && (
                          <>
                            <span>•</span>
                            <span>
                              Resolved {formatDistanceToNow(new Date(alert.resolved_at), { addSuffix: true })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  {!alert.is_resolved && (
                    <Button variant="ghost" size="sm" onClick={() => resolveAlert(alert.id)}>
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {alerts.length === 0 && (
          <div className="text-center py-6">
            <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
            <p className="text-sm text-muted-foreground">No active alerts</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
