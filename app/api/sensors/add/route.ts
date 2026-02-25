import { type NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sensor_type, value, unit, location, farm_section, device_id, quality_score } = body

    if (!sensor_type || value === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: sensor_type and value' },
        { status: 400 }
      )
    }

    const validSensorTypes = ['temperature', 'soil_moisture', 'light', 'humidity', 'ph_level', 'wind_speed']
    if (!validSensorTypes.includes(sensor_type)) {
      return NextResponse.json(
        { error: `Invalid sensor_type. Must be one of: ${validSensorTypes.join(', ')}` },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      id: `mock-${Date.now()}`,
      message: 'Sensor data added successfully'
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to add sensor data' },
      { status: 500 }
    )
  }
}
