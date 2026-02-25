// Test script to verify TiDB connection and populate data
// Run this with: node scripts/test-tidb-connection.js

import mysql from "mysql2/promise"

const tidbConfig = {
  host: process.env.TIDB_HOST,
  port: Number.parseInt(process.env.TIDB_PORT || "4000"),
  user: process.env.TIDB_USER,
  password: "SAESdIVHm7WfEDv8",
  database: process.env.TIDB_DATABASE,
  ssl: {
    rejectUnauthorized: false,
  },
  connectTimeout: 60000,
}

async function testConnection() {
  let connection

  try {
    console.log("[v0] Connecting to TiDB Cloud...")
    connection = await mysql.createConnection(tidbConfig)
    console.log("[v0] Connected successfully!")

    // Test basic query
    const [rows] = await connection.execute("SELECT COUNT(*) as count FROM sensor_data")
    console.log("[v0] Current sensor data count:", rows[0].count)

    // Generate some test data if table is empty
    if (rows[0].count === 0) {
      console.log("[v0] No data found, generating sample data...")
      await generateSampleData(connection)
    }

    // Test reports table
    const [reportRows] = await connection.execute("SELECT COUNT(*) as count FROM reports")
    console.log("[v0] Current reports count:", reportRows[0].count)

    console.log("[v0] TiDB connection test completed successfully!")
  } catch (error) {
    console.error("[v0] TiDB connection error:", error)
    throw error
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

async function generateSampleData(connection) {
  const sensorData = []
  const locations = ["North Field", "South Field", "East Field", "West Field", "Greenhouse A", "Greenhouse B"]
  const farmSections = ["A1", "A2", "B1", "B2", "C1", "C2", "D1", "D2", "G1", "G2"]
  const sensorTypes = ["temperature", "soil_moisture", "light", "humidity", "ph_level"]

  // Generate 50 sample readings
  for (let i = 0; i < 50; i++) {
    const sensorType = sensorTypes[Math.floor(Math.random() * sensorTypes.length)]
    let value, unit

    switch (sensorType) {
      case "temperature":
        value = Math.round((15 + Math.random() * 30) * 10) / 10
        unit = "°C"
        break
      case "soil_moisture":
        value = Math.round((20 + Math.random() * 60) * 10) / 10
        unit = "%"
        break
      case "light":
        value = Math.round((200 + Math.random() * 1600) * 10) / 10
        unit = "lux"
        break
      case "humidity":
        value = Math.round((40 + Math.random() * 40) * 10) / 10
        unit = "%"
        break
      case "ph_level":
        value = Math.round((6.0 + Math.random() * 2.0) * 100) / 100
        unit = "pH"
        break
      default:
        value = Math.round(Math.random() * 100 * 10) / 10
        unit = "unit"
    }

    const location = locations[Math.floor(Math.random() * locations.length)]
    const farmSection = farmSections[Math.floor(Math.random() * farmSections.length)]
    const deviceId = `${sensorType.toUpperCase()}_${String(Math.floor(Math.random() * 999) + 1).padStart(3, "0")}`
    const qualityScore = Math.round((0.85 + Math.random() * 0.15) * 100) / 100

    sensorData.push([sensorType, value, unit, location, farmSection, deviceId, qualityScore])
  }

  // Batch insert
  await connection.execute(
    `INSERT INTO sensor_data 
     (sensor_type, value, unit, location, farm_section, device_id, quality_score) 
     VALUES ${sensorData.map(() => "(?, ?, ?, ?, ?, ?, ?)").join(", ")}`,
    sensorData.flat(),
  )

  console.log("[v0] Generated 50 sample sensor readings")
}

// Run the test
testConnection().catch(console.error)
