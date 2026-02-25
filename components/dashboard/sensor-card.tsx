import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Thermometer, Droplets, Sun } from "lucide-react"
import type { SensorReading } from "@/lib/mock-data"

interface SensorCardProps {
  reading: SensorReading
}

export function SensorCard({ reading }: SensorCardProps) {
  const getIcon = () => {
    switch (reading.sensor_type) {
      case "temperature":
        return <Thermometer className="h-4 w-4" />
      case "soil_moisture":
        return <Droplets className="h-4 w-4" />
      case "light":
        return <Sun className="h-4 w-4" />
      default:
        return null
    }
  }

  const getStatusColor = () => {
    if (reading.sensor_type === "temperature") {
      if (reading.value > 30) return "destructive"
      if (reading.value < 15) return "secondary"
      return "default"
    }
    if (reading.sensor_type === "soil_moisture") {
      if (reading.value < 40) return "destructive"
      if (reading.value > 80) return "secondary"
      return "default"
    }
    return "default"
  }

  return (
    <Card className="bg-white border-emerald-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-emerald-800">
          {reading.location} - {reading.farm_section}
        </CardTitle>
        {getIcon()}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-emerald-900">
          {reading.value}
          {reading.unit}
        </div>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-emerald-600">{reading.sensor_type.replace("_", " ").toUpperCase()}</p>
          <Badge variant={getStatusColor()}>{reading.sensor_id}</Badge>
        </div>
        <p className="text-xs text-gray-500 mt-1">{new Date(reading.timestamp).toLocaleTimeString()}</p>
      </CardContent>
    </Card>
  )
}
