import { type NextRequest, NextResponse } from 'next/server'

function generateMockSensorData(count: number) {
  const locations = ['North Field', 'South Field', 'East Field', 'West Field', 'Greenhouse A', 'Greenhouse B']
  const sections = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const types = [
    { type: 'temperature', unit: '°C', min: 15, max: 38 },
    { type: 'humidity', unit: '%', min: 40, max: 85 },
    { type: 'soil_moisture', unit: '%', min: 20, max: 75 },
    { type: 'ph_level', unit: 'pH', min: 5.5, max: 7.8 },
    { type: 'light', unit: 'lux', min: 200, max: 1800 },
    { type: 'wind_speed', unit: 'km/h', min: 0, max: 30 },
  ]

  return Array.from({ length: count }, (_, i) => {
    const sensor = types[i % types.length]
    const value = Math.round((sensor.min + Math.random() * (sensor.max - sensor.min)) * 10) / 10
    return {
      id: String(i + 1),
      sensor_type: sensor.type,
      value,
      unit: sensor.unit,
      location: locations[Math.floor(Math.random() * locations.length)],
      farm_section: sections[Math.floor(Math.random() * sections.length)],
      device_id: `${sensor.type.toUpperCase().slice(0, 4)}_${String(i + 1).padStart(3, '0')}`,
      quality_score: Math.round((0.85 + Math.random() * 0.15) * 100) / 100,
      timestamp: new Date(Date.now() - i * 60000).toISOString(),
    }
  })
}

const mockData = generateMockSensorData(50)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = Math.min(parseInt(searchParams.get('limit') || '6'), 50)
  const sensorType = searchParams.get('sensor_type')

  let data = mockData
  if (sensorType && sensorType !== 'all') {
    data = data.filter(s => s.sensor_type === sensorType)
  }

  return NextResponse.json({
    success: true,
    data: data.slice(0, limit),
    count: data.length,
    source: 'mock'
  })
}
