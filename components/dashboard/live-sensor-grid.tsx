"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Thermometer, Droplets, Sun, Activity, Wifi, RefreshCw } from "lucide-react"
import { getLiveSensorReadings, liveSensorManager, type SensorReading } from "@/lib/mock-data"

interface LiveSensorGridProps {
  refreshInterval?: number
}

export function LiveSensorGrid({ refreshInterval = 2000 }: LiveSensorGridProps) {
  const [sensors, setSensors] = useState<SensorReading[]>([])
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [isConnected, setIsConnected] = useState(true)

  useEffect(() => {
    const updateSensors = () => {
      setSensors(getLiveSensorReadings())
      setLastUpdate(new Date())
      setIsConnected(true)
    }

    // Initial load
    updateSensors()

    // Subscribe to live updates
    liveSensorManager.addListener(updateSensors)

    return () => {
      liveSensorManager.removeListener(updateSensors)
    }
  }, [])

  const getSensorIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "temperature":
        return <Thermometer className="h-5 w-5" />
      case "soil_moisture":
        return <Droplets className="h-5 w-5" />
      case "light":
        return <Sun className="h-5 w-5" />
      default:
        return <Activity className="h-5 w-5" />
    }
  }

  const getStatusColor = (sensor: SensorReading) => {
    const { sensor_type, value } = sensor

    if (sensor_type === "temperature") {
      if (value > 35 || value < 15) return "destructive"
      if (value > 30 || value < 18) return "secondary"
      return "default"
    }
    if (sensor_type === "soil_moisture") {
      if (value < 30 || value > 90) return "destructive"
      if (value < 40 || value > 80) return "secondary"
      return "default"
    }
    if (sensor_type === "light") {
      if (value < 200 || value > 1800) return "destructive"
      if (value < 400 || value > 1500) return "secondary"
      return "default"
    }
    return "default"
  }

  const getStatusText = (sensor: SensorReading) => {
    const status = getStatusColor(sensor)
    switch (status) {
      case "destructive":
        return "Critical"
      case "secondary":
        return "Warning"
      default:
        return "Optimal"
    }
  }

  const getTimeSinceUpdate = (timestamp: string) => {
    const now = new Date()
    const updateTime = new Date(timestamp)
    const diffMs = now.getTime() - updateTime.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)

    if (diffSeconds < 10) return "Just now"
    if (diffSeconds < 60) return `${diffSeconds}s ago`
    const diffMinutes = Math.floor(diffSeconds / 60)
    return `${diffMinutes}m ago`
  }

  const calculateProgress = (sensor: SensorReading) => {
    const { sensor_type, value } = sensor

    if (sensor_type === "temperature") {
      const range = 45 - 15 // 15°C to 45°C
      const position = ((value - 15) / range) * 100
      return Math.max(0, Math.min(100, position))
    }
    if (sensor_type === "soil_moisture") {
      return value // Already a percentage
    }
    if (sensor_type === "light") {
      const range = 2000 - 0 // 0 to 2000 lux
      const position = (value / range) * 100
      return Math.max(0, Math.min(100, position))
    }
    return 50
  }

  const manualRefresh = () => {
    setSensors(getLiveSensorReadings())
    setLastUpdate(new Date())
  }

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wifi className="h-4 w-4 text-green-500" />
          <span className="text-sm text-green-600">Live Updates Active</span>
          {lastUpdate && (
            <span className="text-xs text-muted-foreground">Last update: {lastUpdate.toLocaleTimeString()}</span>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={manualRefresh}>
          <RefreshCw className="h-4 w-4 mr-1" />
          Refresh
        </Button>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sensors.map((sensor) => (
          <Card key={sensor.sensor_id} className="relative bg-white border-emerald-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getSensorIcon(sensor.sensor_type)}
                  <CardTitle className="text-sm font-medium text-emerald-800">
                    {sensor.sensor_type.replace("_", " ").toUpperCase()}
                  </CardTitle>
                </div>
                <Badge variant={getStatusColor(sensor)}>{getStatusText(sensor)}</Badge>
              </div>
              <p className="text-xs text-emerald-600">
                {sensor.location} - {sensor.farm_section}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-2xl font-bold text-emerald-900">
                  {sensor.value}
                  <span className="text-sm font-normal text-muted-foreground ml-1">{sensor.unit}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Level</span>
                  <span>{calculateProgress(sensor).toFixed(0)}%</span>
                </div>
                <Progress
                  value={calculateProgress(sensor)}
                  className={`h-2 ${
                    getStatusColor(sensor) === "destructive"
                      ? "[&>div]:bg-red-500"
                      : getStatusColor(sensor) === "secondary"
                        ? "[&>div]:bg-yellow-500"
                        : "[&>div]:bg-green-500"
                  }`}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>ID: {sensor.sensor_id}</span>
                <span>{getTimeSinceUpdate(sensor.timestamp)}</span>
              </div>
            </CardContent>

            {/* Status indicator */}
            <div
              className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                getStatusColor(sensor) === "destructive"
                  ? "bg-red-500"
                  : getStatusColor(sensor) === "secondary"
                    ? "bg-yellow-500"
                    : "bg-green-500"
              }`}
            />
          </Card>
        ))}
      </div>

      {sensors.length === 0 && (
        <div className="text-center py-8">
          <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Active Sensors</h3>
          <p className="text-muted-foreground">No sensor data available for this farm.</p>
        </div>
      )}
    </div>
  )
}
