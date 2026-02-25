"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Settings, Wifi, WifiOff, Wrench, Droplets, Fan, Flame, Wind, Lightbulb, RefreshCw } from "lucide-react"
import { toast } from "sonner"

interface IoTDevice {
  id: string
  name: string
  type: "irrigation" | "heating" | "cooling" | "co2_injector" | "ventilation" | "lighting"
  farm_section: string
  status: "online" | "offline" | "maintenance"
  last_response?: string
  updated_at: string
}

interface DeviceStatusSummary {
  total: number
  online: number
  offline: number
  maintenance: number
  by_type: Record<string, number>
}

interface IoTDeviceStatusProps {
  farmSection?: string
}

export function IoTDeviceStatus({ farmSection }: IoTDeviceStatusProps) {
  const [devices, setDevices] = useState<IoTDevice[]>([])
  const [summary, setSummary] = useState<DeviceStatusSummary>({
    total: 0,
    online: 0,
    offline: 0,
    maintenance: 0,
    by_type: {},
  })
  const [isLoading, setIsLoading] = useState(true)

  // Fetch device status
  const fetchDeviceStatus = async () => {
    try {
      const params = farmSection ? `?farm_section=${farmSection}` : ""
      const response = await fetch(`/api/agent/action${params}`)

      if (response.ok) {
        const data = await response.json()
        if (farmSection && data.devices) {
          setDevices(data.devices)
        } else if (data.summary) {
          setSummary(data.summary)
        }
      }
    } catch (error) {
      console.error("Failed to fetch device status:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Control device
  const controlDevice = async (deviceId: string, action: "on" | "off") => {
    try {
      const response = await fetch("/api/agent/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          device_id: deviceId,
          parameters: { action },
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success(`Device ${action} command sent successfully`)
        await fetchDeviceStatus()
      } else {
        toast.error(`Failed to ${action} device`)
      }
    } catch (error) {
      console.error("Device control error:", error)
      toast.error(`Failed to ${action} device`)
    }
  }

  useEffect(() => {
    fetchDeviceStatus()
    // Refresh every 30 seconds
    const interval = setInterval(fetchDeviceStatus, 30000)
    return () => clearInterval(interval)
  }, [farmSection])

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case "irrigation":
        return <Droplets className="h-4 w-4 text-blue-500" />
      case "heating":
        return <Flame className="h-4 w-4 text-red-500" />
      case "cooling":
        return <Fan className="h-4 w-4 text-cyan-500" />
      case "co2_injector":
        return <Wind className="h-4 w-4 text-green-500" />
      case "ventilation":
        return <Wind className="h-4 w-4 text-gray-500" />
      case "lighting":
        return <Lightbulb className="h-4 w-4 text-yellow-500" />
      default:
        return <Settings className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <Wifi className="h-4 w-4 text-green-500" />
      case "offline":
        return <WifiOff className="h-4 w-4 text-red-500" />
      case "maintenance":
        return <Wrench className="h-4 w-4 text-yellow-500" />
      default:
        return <WifiOff className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "online":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Online
          </Badge>
        )
      case "offline":
        return <Badge variant="destructive">Offline</Badge>
      case "maintenance":
        return <Badge variant="secondary">Maintenance</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            IoT Device Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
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
            <Settings className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>IoT Device Status</CardTitle>
              <CardDescription>
                {farmSection ? `Devices in ${farmSection}` : "Farm-wide device overview"}
              </CardDescription>
            </div>
          </div>
          <Button onClick={fetchDeviceStatus} size="sm" variant="outline">
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Device Summary */}
        {!farmSection && (
          <>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{summary.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{summary.online}</p>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">{summary.offline}</p>
                <p className="text-xs text-muted-foreground">Offline</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{summary.maintenance}</p>
                <p className="text-xs text-muted-foreground">Maintenance</p>
              </div>
            </div>

            {/* Health Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>System Health</span>
                <span>{summary.total > 0 ? Math.round((summary.online / summary.total) * 100) : 0}%</span>
              </div>
              <Progress value={summary.total > 0 ? (summary.online / summary.total) * 100 : 0} className="h-2" />
            </div>

            {/* Device Types */}
            <div>
              <h4 className="text-sm font-medium mb-2">Device Types</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(summary.by_type).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(type)}
                      <span className="text-sm capitalize">{type.replace("_", " ")}</span>
                    </div>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Individual Devices (when farm section is specified) */}
        {farmSection && devices.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Devices in {farmSection}</h4>
            {devices.map((device) => (
              <div key={device.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getDeviceIcon(device.type)}
                  {getStatusIcon(device.status)}
                  <div>
                    <p className="text-sm font-medium">{device.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {device.type.replace("_", " ").toUpperCase()} • {device.id}
                    </p>
                    {device.last_response && (
                      <p className="text-xs text-muted-foreground mt-1">{device.last_response}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(device.status)}
                  {device.status === "online" && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => controlDevice(device.id, "on")}>
                        On
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => controlDevice(device.id, "off")}>
                        Off
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {farmSection && devices.length === 0 && (
          <div className="text-center py-4 text-muted-foreground">
            <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No devices found in {farmSection}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
