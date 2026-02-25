import { type NextRequest, NextResponse } from "next/server"
import { getTiDBConnection } from "@/lib/tidb-connection"
import type mysql from "mysql2/promise"

export async function POST(request: NextRequest) {
  let connection

  try {
    const body = await request.json()
    const { action = "start", interval = 60000 } = body // Default 1 minute

    if (action === "start") {
      // Start continuous generation
      startContinuousGeneration(interval)
      return NextResponse.json({
        success: true,
        message: `Started continuous sensor data generation every ${interval / 1000} seconds`,
      })
    } else if (action === "stop") {
      // Stop continuous generation
      stopContinuousGeneration()
      return NextResponse.json({
        success: true,
        message: "Stopped continuous sensor data generation",
      })
    } else if (action === "generate-now") {
      // Generate data immediately
      const result = await generateSensorData()
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Error in continuous generation:", error)
    return NextResponse.json({ error: "Failed to manage continuous generation" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    isRunning: !!globalThis.sensorGenerationInterval,
    interval: globalThis.sensorGenerationIntervalTime || 60000,
    lastGenerated: globalThis.lastSensorGeneration || null,
  })
}

declare global {
  var sensorGenerationInterval: NodeJS.Timeout | undefined
  var sensorGenerationIntervalTime: number | undefined
  var lastSensorGeneration: string | undefined
}

async function generateSensorData() {
  let connection

  try {
    connection = await getTiDBConnection()

    const sensorData = []
    const locations = ["North Field", "South Field", "East Field", "West Field", "Greenhouse A", "Greenhouse B"]
    const farmSections = ["A1", "A2", "B1", "B2", "C1", "C2", "D1", "D2"]
    const sensorTypes = ["temperature", "soil_moisture", "light", "humidity", "ph_level"]

    // Generate 15-25 readings per batch (realistic for a farm)
    const recordCount = Math.floor(Math.random() * 11) + 15

    for (let i = 0; i < recordCount; i++) {
      const sensorType = sensorTypes[Math.floor(Math.random() * sensorTypes.length)]
      let value: number
      let unit: string

      // Generate realistic values with some variation based on time of day
      const hour = new Date().getHours()
      const isNight = hour < 6 || hour > 20

      switch (sensorType) {
        case "temperature":
          // Temperature varies by time of day
          const baseTemp = isNight ? 18 : 28
          value = Math.round((baseTemp + (Math.random() - 0.5) * 12) * 10) / 10
          unit = "°C"
          break
        case "soil_moisture":
          // Soil moisture decreases during day, increases at night
          const baseMoisture = isNight ? 65 : 45
          value = Math.round((baseMoisture + (Math.random() - 0.5) * 30) * 10) / 10
          unit = "%"
          break
        case "light":
          // Light is low at night, high during day
          const baseLight = isNight ? 50 : 1200
          value = Math.round((baseLight + Math.random() * (isNight ? 100 : 800)) * 10) / 10
          unit = "lux"
          break
        case "humidity":
          // Humidity is higher at night
          const baseHumidity = isNight ? 75 : 55
          value = Math.round((baseHumidity + (Math.random() - 0.5) * 20) * 10) / 10
          unit = "%"
          break
        case "ph_level":
          // pH is relatively stable
          value = Math.round((6.5 + (Math.random() - 0.5) * 1.5) * 100) / 100
          unit = "pH"
          break
        default:
          value = Math.round(Math.random() * 100 * 10) / 10
          unit = "unit"
      }

      const location = locations[Math.floor(Math.random() * locations.length)]
      const farmSection = farmSections[Math.floor(Math.random() * farmSections.length)]
      const deviceId = `${sensorType.toUpperCase()}_${String(Math.floor(Math.random() * 999) + 1).padStart(3, "0")}`

      // Quality score varies slightly (some sensors might have issues)
      const qualityScore = Math.round((0.85 + Math.random() * 0.15) * 100) / 100

      sensorData.push([sensorType, value, unit, location, farmSection, deviceId, qualityScore])
    }

    // Batch insert all records
    const [result] = await connection.execute(
      `INSERT INTO sensor_data 
       (sensor_type, value, unit, location, farm_section, device_id, quality_score) 
       VALUES ${sensorData.map(() => "(?, ?, ?, ?, ?, ?, ?)").join(", ")}`,
      sensorData.flat(),
    )

    const insertResult = result as mysql.ResultSetHeader
    globalThis.lastSensorGeneration = new Date().toISOString()

    return {
      success: true,
      inserted: insertResult.affectedRows,
      timestamp: globalThis.lastSensorGeneration,
      message: `Generated ${insertResult.affectedRows} sensor readings`,
    }
  } catch (error) {
    console.error("Error generating sensor data:", error)
    throw error
  } finally {
    if (connection) {
      connection.release()
    }
  }
}

function startContinuousGeneration(interval: number) {
  // Clear existing interval if any
  if (globalThis.sensorGenerationInterval) {
    clearInterval(globalThis.sensorGenerationInterval)
  }

  // Start new interval
  globalThis.sensorGenerationInterval = setInterval(async () => {
    try {
      console.log("[v0] Generating sensor data automatically...")
      await generateSensorData()
      console.log("[v0] Sensor data generated successfully")
    } catch (error) {
      console.error("[v0] Error in automatic sensor generation:", error)
    }
  }, interval)

  globalThis.sensorGenerationIntervalTime = interval
  console.log(`[v0] Started continuous sensor generation every ${interval / 1000} seconds`)
}

function stopContinuousGeneration() {
  if (globalThis.sensorGenerationInterval) {
    clearInterval(globalThis.sensorGenerationInterval)
    globalThis.sensorGenerationInterval = undefined
    globalThis.sensorGenerationIntervalTime = undefined
    console.log("[v0] Stopped continuous sensor generation")
  }
}
