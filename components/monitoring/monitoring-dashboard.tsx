"use client"

import { RealTimeSensorGrid } from "./real-time-sensor-grid"
import { LiveAlertsFeed } from "./live-alerts-feed"

interface MonitoringDashboardProps {
  farmId: string
}

export function MonitoringDashboard({ farmId }: MonitoringDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Real-time Monitoring</h1>
          <p className="text-muted-foreground">Live sensor data and alerts for your farm</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RealTimeSensorGrid farmId={farmId} />
        </div>
        <div className="lg:col-span-1">
          <LiveAlertsFeed farmId={farmId} />
        </div>
      </div>
    </div>
  )
}
