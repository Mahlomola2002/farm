"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Thermometer, Droplets, Sun, Plus, RefreshCw, Database, TrendingUp, BarChart3, Filter } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { DataGeneratorControl } from "@/components/sensors/data-generator-control"

interface SensorData {
  id: number
  sensor_type: string
  value: number
  unit: string
  location: string
  farm_section: string
  device_id: string
  quality_score: number
  timestamp: string
  created_at?: string
}

interface SensorStats {
  total_sensors: number
  active_devices: number
  avg_temperature: number
  avg_soil_moisture: number
  avg_light: number
  last_24h_readings: number
}

export default function SensorsPage() {
  const [sensorData, setSensorData] = useState<SensorData[]>([])
  const [sensorStats, setSensorStats] = useState<SensorStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [filterType, setFilterType] = useState<string>("all")
  const [filterDevice, setFilterDevice] = useState<string>("")
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    sensor_type: "",
    value: "",
    unit: "",
    location: "",
    farm_section: "",
    device_id: "",
  })

  const fetchSensorData = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.append("limit", "6") // Get top 6 results
      if (filterType !== "all") params.append("sensor_type", filterType)
      if (filterDevice.trim()) params.append("device_id", filterDevice.trim())

      console.log("Fetching sensor data with params:", params.toString())

      const response = await fetch(`/api/sensors/list?${params.toString()}`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log("API response:", result)

      if (result.success && Array.isArray(result.data)) {
        setSensorData(result.data)
        console.log("Sensor data updated, count:", result.data.length)

        if (result.data.length > 0) {
          const stats: SensorStats = {
            total_sensors: result.data.length,
            active_devices: new Set(result.data.map((s: SensorData) => s.device_id).filter(Boolean)).size,
            avg_temperature:
              result.data
                .filter((s: SensorData) => s.sensor_type === "temperature")
                .reduce((sum: number, s: SensorData) => sum + s.value, 0) /
                result.data.filter((s: SensorData) => s.sensor_type === "temperature").length || 0,
            avg_soil_moisture:
              result.data
                .filter((s: SensorData) => s.sensor_type === "soil_moisture")
                .reduce((sum: number, s: SensorData) => sum + s.value, 0) /
                result.data.filter((s: SensorData) => s.sensor_type === "soil_moisture").length || 0,
            avg_light:
              result.data
                .filter((s: SensorData) => s.sensor_type === "light")
                .reduce((sum: number, s: SensorData) => sum + s.value, 0) /
                result.data.filter((s: SensorData) => s.sensor_type === "light").length || 0,
            last_24h_readings: result.data.filter((s: SensorData) => {
              const sensorTime = new Date(s.timestamp || s.created_at)
              const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
              return sensorTime > yesterday
            }).length,
          }
          setSensorStats(stats)
        } else {
          setSensorStats(null)
        }
      } else {
        console.error("API returned error or invalid data:", result)
        setSensorData([])
        setSensorStats(null)
        toast({
          title: "Error",
          description: result.error || "Failed to fetch sensor data",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      setSensorData([])
      setSensorStats(null)
      toast({
        title: "Error",
        description: `Failed to connect to database: ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Submit new sensor data
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.sensor_type || !formData.value) {
      toast({
        title: "Validation Error",
        description: "Sensor type and value are required",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch("/api/sensors/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          value: Number.parseFloat(formData.value),
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: "Sensor data added successfully",
        })

        // Reset form
        setFormData({
          sensor_type: "",
          value: "",
          unit: "",
          location: "",
          farm_section: "",
          device_id: "",
        })

        // Refresh data
        fetchSensorData()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to add sensor data",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error submitting data:", error)
      toast({
        title: "Error",
        description: "Failed to submit sensor data",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Generate random sensor data
  const generateRandomData = async () => {
    setIsLoading(true)
    try {
      console.log("[v0] Starting random data generation...")

      const response = await fetch("/api/sensors/generate-random", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          count: 5,
          sensor_types: ["temperature", "soil_moisture", "light"],
        }),
      })

      console.log("[v0] Generate random data response status:", response.status)

      const result = await response.json()
      console.log("[v0] Generate random data result:", result)

      if (result.success) {
        toast({
          title: "Success",
          description: `Generated ${result.inserted} random sensor readings`,
        })
        setTimeout(() => {
          fetchSensorData()
        }, 1000)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to generate random data",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error generating data:", error)
      toast({
        title: "Error",
        description: "Failed to generate random data",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Get sensor icon
  const getSensorIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "temperature":
        return <Thermometer className="h-4 w-4" />
      case "soil_moisture":
        return <Droplets className="h-4 w-4" />
      case "light":
        return <Sun className="h-4 w-4" />
      default:
        return <Database className="h-4 w-4" />
    }
  }

  useEffect(() => {
    fetchSensorData()
  }, [filterType, filterDevice])

  // Load data on component mount
  useEffect(() => {
    fetchSensorData()
  }, [])

  useEffect(() => {
    let refreshInterval: NodeJS.Timeout | null = null

    // Check if continuous generation is active and set up auto-refresh
    const checkGenerationStatus = async () => {
      try {
        const response = await fetch("/api/sensors/continuous-generation")
        const result = await response.json()

        if (result.success && result.isActive) {
          // Refresh data every 30 seconds when generation is active
          refreshInterval = setInterval(() => {
            fetchSensorData()
          }, 30000)
        }
      } catch (error) {
        console.error("Error checking generation status:", error)
      }
    }

    checkGenerationStatus()

    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval)
      }
    }
  }, [])

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">TiDB Sensor Management</h1>
          <p className="text-muted-foreground">Add and view sensor data stored in TiDB Cloud</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateRandomData} disabled={isLoading}>
            <Database className="h-4 w-4 mr-2" />
            Generate Random Data
          </Button>
          <Button variant="outline" onClick={fetchSensorData} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      <DataGeneratorControl />

      {sensorStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Total Readings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{sensorStats.total_sensors}</div>
              <p className="text-xs text-blue-600">Last 24h: {sensorStats.last_24h_readings}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
                <Database className="h-4 w-4" />
                Active Devices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{sensorStats.active_devices}</div>
              <p className="text-xs text-green-600">Unique device IDs</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-orange-700 flex items-center gap-2">
                <Thermometer className="h-4 w-4" />
                Avg Temperature
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">{sensorStats.avg_temperature.toFixed(1)}°C</div>
              <p className="text-xs text-orange-600">Current average</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Soil Moisture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">{sensorStats.avg_soil_moisture.toFixed(1)}%</div>
              <p className="text-xs text-purple-600">Average level</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Sensor Data Form */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add Sensor Reading
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sensor_type">Sensor Type *</Label>
                  <Select
                    value={formData.sensor_type}
                    onValueChange={(value) => setFormData({ ...formData, sensor_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select sensor type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="temperature">Temperature</SelectItem>
                      <SelectItem value="soil_moisture">Soil Moisture</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="value">Value *</Label>
                  <Input
                    id="value"
                    type="number"
                    step="0.1"
                    placeholder="Enter value"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    placeholder="e.g., °C, %, lux"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g., North Field"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="farm_section">Farm Section</Label>
                  <Input
                    id="farm_section"
                    placeholder="e.g., A1, B2"
                    value={formData.farm_section}
                    onChange={(e) => setFormData({ ...formData, farm_section: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="device_id">Device ID</Label>
                  <Input
                    id="device_id"
                    placeholder="e.g., TEMP_001"
                    value={formData.device_id}
                    onChange={(e) => setFormData({ ...formData, device_id: e.target.value })}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Adding..." : "Add Sensor Data"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Sensor Data */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Sensor Data</CardTitle>
                <p className="text-sm text-muted-foreground">Latest readings from TiDB Cloud</p>
              </div>
              <Filter className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="flex gap-2 mt-4">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="temperature">Temperature</SelectItem>
                  <SelectItem value="soil_moisture">Soil Moisture</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Filter by device ID"
                value={filterDevice}
                onChange={(e) => setFilterDevice(e.target.value)}
                className="w-[160px]"
              />

              {(filterType !== "all" || filterDevice) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilterType("all")
                    setFilterDevice("")
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : sensorData.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {sensorData.slice(0, 6).map((sensor) => (
                  <div
                    key={sensor.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background/30 hover:bg-background/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {getSensorIcon(sensor.sensor_type)}
                      <div>
                        <div className="font-medium">
                          {sensor.value}
                          {sensor.unit} - {sensor.sensor_type.replace("_", " ")}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {sensor.location} {sensor.farm_section && `• ${sensor.farm_section}`}
                          {sensor.device_id && ` • ${sensor.device_id}`}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">ID: {sensor.id}</Badge>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(sensor.timestamp || sensor.created_at).toLocaleString()}
                      </div>
                      {sensor.quality_score && (
                        <div className="text-xs text-muted-foreground">
                          Quality: {(sensor.quality_score * 100).toFixed(0)}%
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Data Found</h3>
                <p className="text-muted-foreground">
                  {filterType !== "all" || filterDevice
                    ? "No sensors match your filters."
                    : "Add some sensor data to get started."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
