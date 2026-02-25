"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle, Info } from "lucide-react"
import type { Alert } from "@/lib/mock-data"

interface AlertsPanelProps {
  alerts: Alert[]
  onAlertsChange?: (alerts: Alert[]) => void
}

export function AlertsPanel({ alerts, onAlertsChange }: AlertsPanelProps) {
  const [localAlerts, setLocalAlerts] = useState(alerts)

  const resolveAlert = async (alertId: string) => {
    const updatedAlerts = localAlerts.map((alert) =>
      alert.id === alertId ? { ...alert, resolved: true, resolvedAt: new Date().toISOString() } : alert,
    )
    setLocalAlerts(updatedAlerts)
    onAlertsChange?.(updatedAlerts)
  }

  const getAlertIcon = (type: Alert["type"]) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  const getAlertBadge = (type: Alert["type"]) => {
    switch (type) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>
      case "warning":
        return <Badge variant="secondary">Warning</Badge>
      case "info":
        return <Badge variant="default">Info</Badge>
    }
  }

  const activeAlerts = localAlerts.filter((alert) => !alert.resolved)

  return (
    <Card className="bg-white border-emerald-200">
      <CardHeader>
        <CardTitle className="text-emerald-800">Active Alerts ({activeAlerts.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeAlerts.length === 0 ? (
          <div className="text-center py-6">
            <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
            <p className="text-sm text-gray-500">No active alerts</p>
          </div>
        ) : (
          activeAlerts.map((alert) => (
            <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg border border-gray-100">
              {getAlertIcon(alert.type)}
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">{getAlertBadge(alert.type)}</div>
                <p className="text-sm text-gray-900">{alert.message}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    {alert.location} • {new Date(alert.timestamp).toLocaleTimeString()}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs bg-transparent hover:bg-emerald-50"
                    onClick={() => resolveAlert(alert.id)}
                  >
                    Resolve
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
