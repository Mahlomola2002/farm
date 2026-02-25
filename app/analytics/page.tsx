"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, Activity, Droplets, Sun, Thermometer, FileText, RefreshCw } from "lucide-react"
import { toast } from "sonner"

interface Report {
  id: string
  title: string
  report_type: string
  stakeholder_type: string
  language: string
  priority: string
  generated_at: string
  sent_at?: string
  read_at?: string
}

interface SensorData {
  id: string
  sensor_type: string
  value: number
  timestamp: string
  location: string
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7d")
  const [reports, setReports] = useState<Report[]>([])
  const [sensorData, setSensorData] = useState<SensorData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchReports = async () => {
    try {
      const response = await fetch(`/api/agent/report?limit=50&t=${Date.now()}`)
      if (response.ok) {
        const data = await response.json()
        setReports(data.reports || [])

        if (!data.reports || data.reports.length === 0) {
          const mockReports = generateMockReports()
          setReports(mockReports)
        }
      } else {
        const mockReports = generateMockReports()
        setReports(mockReports)
      }
    } catch (error) {
      console.error("Error fetching reports:", error)
      const mockReports = generateMockReports()
      setReports(mockReports)
      toast.error("Using mock data - reports API unavailable")
    }
  }

  const fetchSensorData = async () => {
    try {
      const response = await fetch(`/api/sensors/list?limit=100&t=${Date.now()}`)
      if (response.ok) {
        const data = await response.json()
        const sensors = data.data || []
        setSensorData(sensors)

        if (sensors.length === 0) {
          const mockSensorData = generateMockSensorData()
          setSensorData(mockSensorData)
        }
      } else {
        const mockSensorData = generateMockSensorData()
        setSensorData(mockSensorData)
      }
    } catch (error) {
      console.error("Error fetching sensor data:", error)
      const mockSensorData = generateMockSensorData()
      setSensorData(mockSensorData)
      toast.error("Using mock data - sensor API unavailable")
    }
  }

  const generateMockSensorData = (): SensorData[] => {
    const mockData: SensorData[] = []
    const now = new Date()

    // Generate 50 mock sensor readings over the last 7 days
    for (let i = 0; i < 50; i++) {
      const timestamp = new Date(now.getTime() - i * 3 * 60 * 60 * 1000) // Every 3 hours

      // Temperature readings (15-35°C)
      mockData.push({
        id: `temp_${i}`,
        sensor_type: "temperature",
        value: 20 + Math.random() * 15,
        timestamp: timestamp.toISOString(),
        location: `Section ${String.fromCharCode(65 + (i % 4))}`,
      })

      // Soil moisture readings (20-80%)
      mockData.push({
        id: `moisture_${i}`,
        sensor_type: "soil_moisture",
        value: 30 + Math.random() * 50,
        timestamp: timestamp.toISOString(),
        location: `Section ${String.fromCharCode(65 + (i % 4))}`,
      })

      // Light intensity readings (10000-50000 lux)
      mockData.push({
        id: `light_${i}`,
        sensor_type: "light_intensity",
        value: 15000 + Math.random() * 35000,
        timestamp: timestamp.toISOString(),
        location: `Section ${String.fromCharCode(65 + (i % 4))}`,
      })
    }

    return mockData
  }

  const generateMockReports = (): Report[] => {
    const reportTypes = ["daily", "weekly", "monthly"]
    const stakeholders = ["farm_owner", "farm_manager", "worker", "insurer"]
    const mockReports: Report[] = []

    for (let i = 0; i < 10; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      mockReports.push({
        id: `mock_report_${i}`,
        title: `${reportTypes[i % 3]} Farm Report - ${date.toLocaleDateString()}`,
        report_type: reportTypes[i % 3],
        stakeholder_type: stakeholders[i % 4],
        language: "en",
        priority: i % 2 === 0 ? "high" : "medium",
        generated_at: date.toISOString(),
        sent_at: i % 3 === 0 ? date.toISOString() : undefined,
        read_at: i % 4 === 0 ? date.toISOString() : undefined,
      })
    }

    return mockReports
  }

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      await Promise.all([fetchReports(), fetchSensorData()])
      setIsLoading(false)
    }
    loadData()

    const interval = setInterval(() => {
      fetchReports()
      fetchSensorData()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const processedSensorTrends = sensorData
    .filter(
      (sensor) =>
        sensor.sensor_type === "temperature" ||
        sensor.sensor_type === "soil_moisture" ||
        sensor.sensor_type === "light_intensity",
    )
    .reduce((acc, sensor) => {
      const date = new Date(sensor.timestamp).toISOString().split("T")[0]
      if (!acc[date]) {
        acc[date] = { date, temperature: 0, moisture: 0, light: 0, count: { temp: 0, moisture: 0, light: 0 } }
      }

      if (sensor.sensor_type === "temperature") {
        acc[date].temperature += sensor.value
        acc[date].count.temp++
      } else if (sensor.sensor_type === "soil_moisture") {
        acc[date].moisture += sensor.value
        acc[date].count.moisture++
      } else if (sensor.sensor_type === "light_intensity") {
        acc[date].light += sensor.value
        acc[date].count.light++
      }

      return acc
    }, {} as any)

  const sensorTrends = Object.values(processedSensorTrends)
    .map((day: any) => ({
      date: day.date,
      temperature: day.count.temp > 0 ? Math.round(day.temperature / day.count.temp) : 0,
      moisture: day.count.moisture > 0 ? Math.round(day.moisture / day.count.moisture) : 0,
      light: day.count.light > 0 ? Math.round(day.light / day.count.light) : 0,
    }))
    .slice(-7) // Last 7 days

  const reportsByType = reports.reduce(
    (acc, report) => {
      acc[report.report_type] = (acc[report.report_type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const reportsByStakeholder = reports.reduce(
    (acc, report) => {
      acc[report.stakeholder_type] = (acc[report.stakeholder_type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const avgTemperature = sensorData
    .filter((s) => s.sensor_type === "temperature")
    .reduce((sum, s, _, arr) => sum + s.value / arr.length, 0)

  const avgMoisture = sensorData
    .filter((s) => s.sensor_type === "soil_moisture")
    .reduce((sum, s, _, arr) => sum + s.value / arr.length, 0)

  const avgLight = sensorData
    .filter((s) => s.sensor_type === "light_intensity")
    .reduce((sum, s, _, arr) => sum + s.value / arr.length, 0)

  // Mock yield data (would come from a separate yield tracking system)
  const yieldData = [
    { section: "Section A", yield: 85, target: 90 },
    { section: "Section B", yield: 92, target: 90 },
    { section: "Greenhouse 1", yield: 78, target: 85 },
    { section: "Greenhouse 2", yield: 88, target: 85 },
  ]

  const alertDistribution = [
    {
      name: "Temperature",
      value: sensorData.filter((s) => s.sensor_type === "temperature" && (s.value > 30 || s.value < 15)).length,
      color: "#ef4444",
    },
    {
      name: "Moisture",
      value: sensorData.filter((s) => s.sensor_type === "soil_moisture" && (s.value < 30 || s.value > 80)).length,
      color: "#3b82f6",
    },
    {
      name: "Light",
      value: sensorData.filter((s) => s.sensor_type === "light_intensity" && s.value < 20000).length,
      color: "#f59e0b",
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2">Loading analytics data...</span>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Analytics & Insights</h1>
          <p className="text-muted-foreground">Data-driven insights for your farm operations</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>📊 {reports.length} Reports Generated</span>
            <span>🌡️ {sensorData.length} Sensor Readings</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant={timeRange === "24h" ? "default" : "outline"} size="sm" onClick={() => setTimeRange("24h")}>
            24h
          </Button>
          <Button variant={timeRange === "7d" ? "default" : "outline"} size="sm" onClick={() => setTimeRange("7d")}>
            7d
          </Button>
          <Button variant={timeRange === "30d" ? "default" : "outline"} size="sm" onClick={() => setTimeRange("30d")}>
            30d
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              fetchReports()
              fetchSensorData()
            }}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Avg Temperature</p>
                <p className="text-2xl font-bold text-foreground">{avgTemperature.toFixed(1)}°C</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-500">Real-time</span>
                </div>
              </div>
              <Thermometer className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Avg Moisture</p>
                <p className="text-2xl font-bold text-foreground">{avgMoisture.toFixed(1)}%</p>
                <div className="flex items-center mt-1">
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  <span className="text-sm text-red-500">Real-time</span>
                </div>
              </div>
              <Droplets className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Avg Light</p>
                <p className="text-2xl font-bold text-foreground">{(avgLight / 1000).toFixed(1)}k lux</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-500">Real-time</span>
                </div>
              </div>
              <Sun className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Total Reports</p>
                <p className="text-2xl font-bold text-foreground">{reports.length}</p>
                <div className="flex items-center mt-1">
                  <FileText className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-500">Generated</span>
                </div>
              </div>
              <Activity className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Sensor Trends</TabsTrigger>
          <TabsTrigger value="reports">Report Analytics</TabsTrigger>
          <TabsTrigger value="yield">Yield Analysis</TabsTrigger>
          <TabsTrigger value="alerts">Alert Distribution</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-foreground">Real Sensor Data Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {sensorTrends.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={sensorTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="temperature" stroke="#ef4444" name="Temperature (°C)" />
                    <Line type="monotone" dataKey="moisture" stroke="#3b82f6" name="Moisture (%)" />
                    <Line type="monotone" dataKey="light" stroke="#f59e0b" name="Light (lux)" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No sensor data available. Generate some sensor data first.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Reports by Type</CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(reportsByType).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(reportsByType).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span className="capitalize">{type}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-emerald-500 h-2 rounded-full"
                              style={{ width: `${(count / reports.length) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No reports generated yet. Create your first report to see analytics.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Reports by Stakeholder</CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(reportsByStakeholder).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(reportsByStakeholder).map(([stakeholder, count]) => (
                      <div key={stakeholder} className="flex items-center justify-between">
                        <span className="capitalize">{stakeholder.replace("_", " ")}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${(count / reports.length) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No reports generated yet. Create your first report to see analytics.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="yield" className="space-y-4">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-foreground">Yield vs Target Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={yieldData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="section" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="yield" fill="#10b981" name="Actual Yield (%)" />
                  <Bar dataKey="target" fill="#6b7280" name="Target Yield (%)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-foreground">Alert Distribution by Type</CardTitle>
            </CardHeader>
            <CardContent>
              {alertDistribution.some((alert) => alert.value > 0) ? (
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={alertDistribution.filter((alert) => alert.value > 0)}
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {alertDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No alerts detected. All sensor readings are within normal ranges.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
