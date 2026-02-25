import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    })

    const { searchParams } = new URL(request.url)
    const farmId = searchParams.get("farm_id")

    if (!farmId) {
      return NextResponse.json({ error: "farm_id is required" }, { status: 400 })
    }

    // Get latest sensor readings for the farm
    const { data: latestReadings, error } = await supabase
      .from("sensor_readings")
      .select(`
        id,
        value,
        timestamp,
        quality_score,
        sensors (
          id,
          device_id,
          location_name,
          location_lat,
          location_lng,
          sensor_types (
            name,
            unit,
            optimal_min,
            optimal_max,
            critical_min,
            critical_max
          )
        )
      `)
      .eq("sensors.farm_id", farmId)
      .eq("sensors.is_active", true)
      .gte("timestamp", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) // Last 24 hours
      .order("timestamp", { ascending: false })

    if (error) {
      console.error("Error fetching live sensor data:", error)
      return NextResponse.json({ error: "Failed to fetch sensor data" }, { status: 500 })
    }

    // Group readings by sensor and get the latest for each
    const sensorMap = new Map()
    latestReadings?.forEach((reading) => {
      const sensorId = reading.sensors.id
      if (!sensorMap.has(sensorId) || new Date(reading.timestamp) > new Date(sensorMap.get(sensorId).timestamp)) {
        sensorMap.set(sensorId, reading)
      }
    })

    const liveSensorData = Array.from(sensorMap.values()).map((reading) => {
      const sensor = reading.sensors
      const sensorType = sensor.sensor_types
      const value = reading.value

      // Determine status based on thresholds
      let status = "optimal"
      if (value < sensorType.critical_min || value > sensorType.critical_max) {
        status = "critical"
      } else if (value < sensorType.optimal_min || value > sensorType.optimal_max) {
        status = "warning"
      }

      return {
        sensor_id: sensor.id,
        device_id: sensor.device_id,
        location_name: sensor.location_name,
        location_lat: sensor.location_lat,
        location_lng: sensor.location_lng,
        sensor_type: sensorType.name,
        unit: sensorType.unit,
        current_value: value,
        timestamp: reading.timestamp,
        quality_score: reading.quality_score,
        status,
        thresholds: {
          optimal_min: sensorType.optimal_min,
          optimal_max: sensorType.optimal_max,
          critical_min: sensorType.critical_min,
          critical_max: sensorType.critical_max,
        },
      }
    })

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      sensors: liveSensorData,
      total_sensors: liveSensorData.length,
    })
  } catch (error) {
    console.error("Live sensor data error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
