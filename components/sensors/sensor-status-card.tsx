"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Thermometer, Droplets, Sun, Activity } from "lucide-react"

interface SensorStatusCardProps {
  sensor: {
    id: string
    device_id: string
    location_name: string
    sensor_type: string
    last_value?: number
    last_reading_at?: string
    is_active: boolean
    unit?: string
  }
}

export function SensorStatusCard({ sensor }: SensorStatusCardProps) {
  const getSensorIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "temperature":
        return <Thermometer className="h-4 w-4" />
      case "soil moisture":
        return <Droplets className="h-4 w-4" />
      case "light intensity":
        return <Sun className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getStatusColor = () => {
    if (!sensor.is_active) return "destructive"
    if (!sensor.last_reading_at) return "secondary"

    const lastReading = new Date(sensor.last_reading_at)
    const now = new Date()
    const hoursSinceReading = (now.getTime() - lastReading.getTime()) / (1000 * 60 * 60)

    if (hoursSinceReading > 24) return "destructive"
    if (hoursSinceReading > 6) return "secondary"
    return "default"
  }

  const formatLastReading = () => {
    if (!sensor.last_reading_at) return "No data"

    const lastReading = new Date(sensor.last_reading_at)
    const now = new Date()
    const diffMs = now.getTime() - lastReading.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m ago`
    }
    return `${diffMinutes}m ago`
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          {getSensorIcon(sensor.sensor_type)}
          {sensor.sensor_type}
        </CardTitle>
        <Badge variant={getStatusColor()}>{sensor.is_active ? "Active" : "Inactive"}</Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-2xl font-bold">
            {sensor.last_value !== undefined ? `${sensor.last_value}${sensor.unit || ""}` : "No data"}
          </div>
          <div className="text-xs text-muted-foreground">
            <div>{sensor.location_name || sensor.device_id}</div>
            <div>Last reading: {formatLastReading()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
