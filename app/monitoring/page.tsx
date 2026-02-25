"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LiveSensorGrid } from "@/components/dashboard/live-sensor-grid"
import { LiveAlertsFeed } from "@/components/monitoring/live-alerts-feed"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Activity, Wifi, WifiOff, RefreshCw } from "lucide-react"
import { mockSensors, liveSensorManager } from "@/lib/mock-data"

export default function MonitoringPage() {
  const [isConnected, setIsConnected] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [sensorHistory, setSensorHistory] = useState<any[]>([])

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date())

      // Add current sensor readings to history
      const currentReadings = {
        timestamp: new Date().toLocaleTimeString(),
        temperature: liveSensorManager.getSensorValue("TEMP_001"),
        moisture: liveSensorManager.getSensorValue("SOIL_001"),
        light: liveSensorManager.getSensorValue("LIGHT_001"),
      }

      setSensorHistory((prev) => {
        const newHistory = [...prev, currentReadings]
        // Keep only last 20 readings
        return newHistory.slice(-20)
      })
    }, 5000) // Update every 5 seconds

    return () => clearInterval(interval)
  }, [])

  const activeSensors = mockSensors.filter((sensor) => sensor.status === "active")
  const offlineSensors = mockSensors.filter((sensor) => sensor.status === "offline")

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Live Monitoring</h1>
          <p className="text-muted-foreground">Real-time sensor data and system status</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {isConnected ? <Wifi className="h-5 w-5 text-green-500" /> : <WifiOff className="h-5 w-5 text-red-500" />}
            <span className="text-sm text-muted-foreground">{isConnected ? "Connected" : "Disconnected"}</span>
          </div>
          <Badge variant="secondary" className="bg-emerald-600/20 text-emerald-400 border-emerald-600/30">
            Last update: {lastUpdate.toLocaleTimeString()}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setLastUpdate(new Date())}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Total Sensors</p>
                <p className="text-2xl font-bold text-foreground">{mockSensors.length}</p>
              </div>
              <Activity className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Active</p>
                <p className="text-2xl font-bold text-green-400">{activeSensors.length}</p>
              </div>
              <Wifi className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Offline</p>
                <p className="text-2xl font-bold text-red-400">{offlineSensors.length}</p>
              </div>
              <WifiOff className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Data Points</p>
                <p className="text-2xl font-bold text-foreground">{sensorHistory.length * 3}</p>
              </div>
              <Activity className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Monitoring Interface */}
      <Tabs defaultValue="live" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="live">Live Data</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="alerts">Live Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="space-y-4">
          <LiveSensorGrid />
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-foreground">Real-time Sensor Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={sensorHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="timestamp" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke="#ef4444"
                    name="Temperature (°C)"
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="moisture" stroke="#3b82f6" name="Moisture (%)" strokeWidth={2} />
                  <Line type="monotone" dataKey="light" stroke="#f59e0b" name="Light (lux)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <LiveAlertsFeed farmId="farm-001" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
