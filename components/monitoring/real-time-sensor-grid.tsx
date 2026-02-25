"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Thermometer, Droplets, Sun, Activity, Wifi, WifiOff, RefreshCw } from "lucide-react"

interface SensorData {
  sensor_id: string
  device_id: string
  location_name: string
  sensor_type: string
  unit: string
  current_value: number
  timestamp: string
  quality_score: number
  status: "optimal" | "warning" | "critical"
  thresholds: {
    optimal_min: number
    optimal_max: number
    critical_min: number
    critical_max: number
  }
}

interface RealTimeSensorGridProps {
  farmId: string
  refreshInterval?: number
}

export function RealTimeSensorGrid({ farmId, refreshInterval = 30000 }: RealTimeSensorGridProps) {
  const [sensors, setSensors] = useState<SensorData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [isConnected, setIsConnected] = useState(true)

  const fetchSensorData = async () => {
    try {
      const response = await fetch(`/api/sensors/live?farm_id=${farmId}`)
      if (!response.ok) throw new Error("Failed to fetch sensor data")

      const data = await response.json()
      setSensors(data.sensors || [])
      setLastUpdate(new Date())
      setIsConnected(true)
    } catch (error) {
      console.error("Error fetching sensor data:", error)
      setIsConnected(false)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSensorData()
    const interval = setInterval(fetchSensorData, refreshInterval)
    return () => clearInterval(interval)
  }, [farmId, refreshInterval])

  const getSensorIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "temperature":
        return <Thermometer className="h-5 w-5" />
      case "soil moisture":
        return <Droplets className="h-5 w-5" />
      case "light intensity":
        return <Sun className="h-5 w-5" />
      default:
        return <Activity className="h-5 w-5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "destructive"
      case "warning":
        return "secondary"
      default:
        return "outline"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "critical":
        return "Critical"
      case "warning":
        return "Warning"
      default:
        return "Optimal"
    }
  }

  const getTimeSinceUpdate = (timestamp: string) => {
    const now = new Date()
    const updateTime = new Date(timestamp)
    const diffMs = now.getTime() - updateTime.getTime()
    const diffMinutes = Math.floor(diffMs / (1000 * 60))

    if (diffMinutes < 1) return "Just now"
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    const diffHours = Math.floor(diffMinutes / 60)
    return `${diffHours}h ${diffMinutes % 60}m ago`
  }

  const calculateProgress = (value: number, thresholds: SensorData["thresholds"]) => {
    const range = thresholds.critical_max - thresholds.critical_min
    const position = ((value - thresholds.critical_min) / range) * 100
    return Math.max(0, Math.min(100, position))
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-2">
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
              <div className="h-2 bg-muted rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <>
              <Wifi className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-600">Connected</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4 text-red-500" />
              <span className="text-sm text-red-600">Connection Lost</span>
            </>
          )}
          {lastUpdate && (
            <span className="text-xs text-muted-foreground">Last update: {lastUpdate.toLocaleTimeString()}</span>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={fetchSensorData} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sensors.map((sensor) => (
          <Card key={sensor.sensor_id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getSensorIcon(sensor.sensor_type)}
                  <CardTitle className="text-sm font-medium">{sensor.sensor_type}</CardTitle>
                </div>
                <Badge variant={getStatusColor(sensor.status)}>{getStatusText(sensor.status)}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{sensor.location_name || sensor.device_id}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-2xl font-bold">
                  {sensor.current_value}
                  <span className="text-sm font-normal text-muted-foreground ml-1">{sensor.unit}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Optimal: {sensor.thresholds.optimal_min} - {sensor.thresholds.optimal_max}
                  {sensor.unit}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Range</span>
                  <span>{calculateProgress(sensor.current_value, sensor.thresholds).toFixed(0)}%</span>
                </div>
                <Progress
                  value={calculateProgress(sensor.current_value, sensor.thresholds)}
                  className={`h-2 ${
                    sensor.status === "critical"
                      ? "[&>div]:bg-red-500"
                      : sensor.status === "warning"
                        ? "[&>div]:bg-yellow-500"
                        : "[&>div]:bg-green-500"
                  }`}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Quality: {(sensor.quality_score * 100).toFixed(0)}%</span>
                <span>{getTimeSinceUpdate(sensor.timestamp)}</span>
              </div>
            </CardContent>

            {/* Status indicator */}
            <div
              className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                sensor.status === "critical"
                  ? "bg-red-500"
                  : sensor.status === "warning"
                    ? "bg-yellow-500"
                    : "bg-green-500"
              }`}
            />
          </Card>
        ))}
      </div>

      {sensors.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Active Sensors</h3>
          <p className="text-muted-foreground">No sensor data available for this farm.</p>
        </div>
      )}
    </div>
  )
}
