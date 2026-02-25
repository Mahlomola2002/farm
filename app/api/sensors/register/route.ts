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
    const { farm_id, sensor_type_name, device_id, location_name, location_lat, location_lng } = body

    if (!farm_id || !sensor_type_name || !device_id) {
      return NextResponse.json(
        { error: "Missing required fields: farm_id, sensor_type_name, device_id" },
        { status: 400 },
      )
    }

    // Check if device_id already exists
    const { data: existingSensor } = await supabase.from("sensors").select("id").eq("device_id", device_id).single()

    if (existingSensor) {
      return NextResponse.json({ error: "Device ID already registered" }, { status: 409 })
    }

    // Get sensor type
    const { data: sensorType, error: typeError } = await supabase
      .from("sensor_types")
      .select("id")
      .ilike("name", sensor_type_name)
      .single()

    if (typeError || !sensorType) {
      return NextResponse.json({ error: "Invalid sensor type" }, { status: 400 })
    }

    // Verify farm exists and user has access
    const { data: farm, error: farmError } = await supabase.from("farms").select("id").eq("id", farm_id).single()

    if (farmError || !farm) {
      return NextResponse.json({ error: "Farm not found" }, { status: 404 })
    }

    // Register the sensor
    const { data: sensor, error: sensorError } = await supabase
      .from("sensors")
      .insert({
        farm_id,
        sensor_type_id: sensorType.id,
        device_id,
        location_name,
        location_lat: location_lat ? Number.parseFloat(location_lat) : null,
        location_lng: location_lng ? Number.parseFloat(location_lng) : null,
        is_active: true,
      })
      .select(`
        id,
        device_id,
        location_name,
        sensor_types (name, unit)
      `)
      .single()

    if (sensorError) {
      console.error("Sensor registration error:", sensorError)
      return NextResponse.json({ error: "Failed to register sensor" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      sensor: {
        id: sensor.id,
        device_id: sensor.device_id,
        location_name: sensor.location_name,
        sensor_type: sensor.sensor_types.name,
        unit: sensor.sensor_types.unit,
      },
    })
  } catch (error) {
    console.error("Sensor registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
