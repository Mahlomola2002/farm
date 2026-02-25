"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, DollarSign, Activity, AlertTriangle, Droplets, Thermometer, Sun } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface FarmOwnerDashboardProps {
  farmData: {
    name: string
    size: number
    type: string
    totalSensors: number
    activeSensors: number
    criticalAlerts: number
    revenue: number
    costs: number
    efficiency: number
  }
  sensorData: Array<{
    timestamp: string
    temperature: number
    moisture: number
    light: number
  }>
  alerts: Array<{
    id: string
    severity: string
    title: string
    created_at: string
  }>
}

export function FarmOwnerDashboard({ farmData, sensorData, alerts }: FarmOwnerDashboardProps) {
  const profitMargin = ((farmData.revenue - farmData.costs) / farmData.revenue) * 100

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Farm Efficiency</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{farmData.efficiency}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              +2.5% from last month
            </div>
            <Progress value={farmData.efficiency} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R{farmData.revenue.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              +12.3% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profitMargin.toFixed(1)}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
              -1.2% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{farmData.criticalAlerts}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {farmData.criticalAlerts > 0 ? (
                <Badge variant="destructive" className="text-xs">
                  Requires Attention
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs">
                  All Clear
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Farm Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Farm Information</CardTitle>
            <CardDescription>Overview of {farmData.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">Farm Size</p>
                <p className="text-2xl font-bold">{farmData.size} ha</p>
              </div>
              <div>
                <p className="text-sm font-medium">Farm Type</p>
                <p className="text-lg capitalize">{farmData.type}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">Total Sensors</p>
                <p className="text-2xl font-bold">{farmData.totalSensors}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Active Sensors</p>
                <p className="text-2xl font-bold text-green-600">{farmData.activeSensors}</p>
              </div>
            </div>
            <div className="pt-2">
              <div className="flex justify-between text-sm">
                <span>Sensor Health</span>
                <span>{Math.round((farmData.activeSensors / farmData.totalSensors) * 100)}%</span>
              </div>
              <Progress value={(farmData.activeSensors / farmData.totalSensors) * 100} className="mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
            <CardDescription>Latest system notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle
                      className={`h-4 w-4 ${
                        alert.severity === "critical"
                          ? "text-red-500"
                          : alert.severity === "high"
                            ? "text-orange-500"
                            : "text-yellow-500"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium">{alert.title}</p>
                      <p className="text-xs text-muted-foreground">{new Date(alert.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      alert.severity === "critical"
                        ? "destructive"
                        : alert.severity === "high"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {alert.severity}
                  </Badge>
                </div>
              ))}
              {alerts.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No active alerts</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sensor Data Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Environmental Conditions</CardTitle>
            <CardDescription>24-hour sensor data trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sensorData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="temperature" stroke="#ef4444" name="Temperature (°C)" />
                <Line type="monotone" dataKey="moisture" stroke="#3b82f6" name="Soil Moisture (%)" />
                <Line type="monotone" dataKey="light" stroke="#f59e0b" name="Light (lux)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current Sensor Readings</CardTitle>
            <CardDescription>Latest values from all sensors</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Thermometer className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="font-medium">Temperature</p>
                    <p className="text-sm text-muted-foreground">Field Average</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">24.5°C</p>
                  <Badge variant="outline">Optimal</Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Droplets className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Soil Moisture</p>
                    <p className="text-sm text-muted-foreground">Field Average</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">65%</p>
                  <Badge variant="outline">Good</Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Sun className="h-5 w-5 text-yellow-500" />
                  <div>
                    <p className="font-medium">Light Intensity</p>
                    <p className="text-sm text-muted-foreground">Field Average</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">45,200 lux</p>
                  <Badge variant="outline">Excellent</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
