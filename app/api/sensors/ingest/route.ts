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

    // Validate required fields
    const { device_id, sensor_type, value, timestamp, quality_score = 1.0 } = body

    if (!device_id || !sensor_type || value === undefined) {
      return NextResponse.json({ error: "Missing required fields: device_id, sensor_type, value" }, { status: 400 })
    }

    // Find sensor by device_id
    const { data: sensor, error: sensorError } = await supabase
      .from("sensors")
      .select(`
        id,
        farm_id,
        sensor_type_id,
        sensor_types (
          id,
          name,
          critical_min,
          critical_max,
          optimal_min,
          optimal_max
        )
      `)
      .eq("device_id", device_id)
      .eq("is_active", true)
      .single()

    if (sensorError || !sensor) {
      return NextResponse.json({ error: "Sensor not found or inactive" }, { status: 404 })
    }

    // Validate sensor type matches
    if (sensor.sensor_types.name.toLowerCase() !== sensor_type.toLowerCase()) {
      return NextResponse.json({ error: "Sensor type mismatch" }, { status: 400 })
    }

    // Insert sensor reading
    const { data: reading, error: readingError } = await supabase
      .from("sensor_readings")
      .insert({
        sensor_id: sensor.id,
        value: Number.parseFloat(value),
        timestamp: timestamp || new Date().toISOString(),
        quality_score: Math.min(Math.max(quality_score, 0), 1),
      })
      .select()
      .single()

    if (readingError) {
      console.error("Error inserting reading:", readingError)
      return NextResponse.json({ error: "Failed to store sensor reading" }, { status: 500 })
    }

    // Update sensor last reading timestamp
    await supabase.from("sensors").update({ last_reading_at: reading.timestamp }).eq("id", sensor.id)

    // Check for alerts based on sensor thresholds
    const sensorType = sensor.sensor_types
    const numValue = Number.parseFloat(value)

    if (numValue < sensorType.critical_min || numValue > sensorType.critical_max) {
      // Create critical alert
      await supabase.from("alerts").insert({
        farm_id: sensor.farm_id,
        sensor_id: sensor.id,
        alert_type: "critical_threshold",
        severity: "critical",
        title: `Critical ${sensorType.name} Reading`,
        description: `${sensorType.name} reading of ${numValue}${sensorType.unit || ""} is outside critical range (${sensorType.critical_min}-${sensorType.critical_max})`,
      })
    } else if (numValue < sensorType.optimal_min || numValue > sensorType.optimal_max) {
      // Create warning alert
      await supabase.from("alerts").insert({
        farm_id: sensor.farm_id,
        sensor_id: sensor.id,
        alert_type: "optimal_threshold",
        severity: "medium",
        title: `${sensorType.name} Outside Optimal Range`,
        description: `${sensorType.name} reading of ${numValue}${sensorType.unit || ""} is outside optimal range (${sensorType.optimal_min}-${sensorType.optimal_max})`,
      })
    }

    return NextResponse.json({
      success: true,
      reading_id: reading.id,
      timestamp: reading.timestamp,
    })
  } catch (error) {
    console.error("Sensor ingestion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
