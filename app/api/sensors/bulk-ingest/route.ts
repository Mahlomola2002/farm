import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    })

    const body = await request.json()
    const { readings } = body

    if (!Array.isArray(readings) || readings.length === 0) {
      return NextResponse.json({ error: "readings must be a non-empty array" }, { status: 400 })
    }

    if (readings.length > 1000) {
      return NextResponse.json({ error: "Maximum 1000 readings per batch" }, { status: 400 })
    }

    const results = []
    const alerts = []

    // Get all unique device IDs
    const deviceIds = [...new Set(readings.map((r) => r.device_id))]

    // Fetch all sensors in one query
    const { data: sensors, error: sensorsError } = await supabase
      .from("sensors")
      .select(`
        id,
        device_id,
        farm_id,
        sensor_type_id,
        sensor_types (
          id,
          name,
          unit,
          critical_min,
          critical_max,
          optimal_min,
          optimal_max
        )
      `)
      .in("device_id", deviceIds)
      .eq("is_active", true)

    if (sensorsError) {
      return NextResponse.json({ error: "Failed to fetch sensors" }, { status: 500 })
    }

    const sensorMap = new Map(sensors?.map((s) => [s.device_id, s]) || [])

    // Process each reading
    for (const reading of readings) {
      const { device_id, sensor_type, value, timestamp, quality_score = 1.0 } = reading

      if (!device_id || !sensor_type || value === undefined) {
        results.push({
          device_id,
          success: false,
          error: "Missing required fields",
        })
        continue
      }

      const sensor = sensorMap.get(device_id)
      if (!sensor) {
        results.push({
          device_id,
          success: false,
          error: "Sensor not found or inactive",
        })
        continue
      }

      if (sensor.sensor_types.name.toLowerCase() !== sensor_type.toLowerCase()) {
        results.push({
          device_id,
          success: false,
          error: "Sensor type mismatch",
        })
        continue
      }

      // Prepare reading for batch insert
      const sensorReading = {
        sensor_id: sensor.id,
        value: Number.parseFloat(value),
        timestamp: timestamp || new Date().toISOString(),
        quality_score: Math.min(Math.max(quality_score, 0), 1),
      }

      // Check for alerts
      const sensorType = sensor.sensor_types
      const numValue = Number.parseFloat(value)

      if (numValue < sensorType.critical_min || numValue > sensorType.critical_max) {
        alerts.push({
          farm_id: sensor.farm_id,
          sensor_id: sensor.id,
          alert_type: "critical_threshold",
          severity: "critical",
          title: `Critical ${sensorType.name} Reading`,
          description: `${sensorType.name} reading of ${numValue}${sensorType.unit || ""} is outside critical range (${sensorType.critical_min}-${sensorType.critical_max})`,
        })
      } else if (numValue < sensorType.optimal_min || numValue > sensorType.optimal_max) {
        alerts.push({
          farm_id: sensor.farm_id,
          sensor_id: sensor.id,
          alert_type: "optimal_threshold",
          severity: "medium",
          title: `${sensorType.name} Outside Optimal Range`,
          description: `${sensorType.name} reading of ${numValue}${sensorType.unit || ""} is outside optimal range (${sensorType.optimal_min}-${sensorType.optimal_max})`,
        })
      }

      results.push({
        device_id,
        success: true,
        sensor_reading: sensorReading,
      })
    }

    // Batch insert successful readings
    const successfulReadings = results.filter((r) => r.success).map((r) => r.sensor_reading)

    if (successfulReadings.length > 0) {
      const { error: insertError } = await supabase.from("sensor_readings").insert(successfulReadings)

      if (insertError) {
        console.error("Batch insert error:", insertError)
        return NextResponse.json({ error: "Failed to store sensor readings" }, { status: 500 })
      }
    }

    // Insert alerts if any
    if (alerts.length > 0) {
      await supabase.from("alerts").insert(alerts)
    }

    return NextResponse.json({
      success: true,
      processed: readings.length,
      successful: successfulReadings.length,
      failed: readings.length - successfulReadings.length,
      alerts_created: alerts.length,
      results,
    })
  } catch (error) {
    console.error("Bulk sensor ingestion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
