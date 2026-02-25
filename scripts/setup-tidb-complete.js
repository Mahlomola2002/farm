import mysql from "mysql2/promise"

// TiDB connection configuration using environment variables
const tidbConfig = {
  host: process.env.TIDB_HOST,
  port: Number.parseInt(process.env.TIDB_PORT || "4000"),
  user: process.env.TIDB_USER,
  password:"SAESdIVHm7WfEDv8",
  database: process.env.TIDB_DATABASE,
  ssl: {
    rejectUnauthorized: false,
  },
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000,
}

async function setupTiDBDatabase() {
  let connection

  try {
    console.log("[v0] Connecting to TiDB Cloud...")
    console.log("[v0] Host:", tidbConfig.host)
    console.log("[v0] Database:", tidbConfig.database)
    console.log(process.env.TIDB_PASSWORD)

    connection = await mysql.createConnection(tidbConfig)
    console.log("[v0] ✅ Connected to TiDB Cloud successfully!")

    // Create sensor_data table
    console.log("[v0] Creating sensor_data table...")
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS sensor_data (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        sensor_type VARCHAR(50) NOT NULL,
        value DECIMAL(10,2) NOT NULL,
        unit VARCHAR(20) NOT NULL,
        location VARCHAR(100) NOT NULL,
        farm_section VARCHAR(20) NOT NULL,
        device_id VARCHAR(50) NOT NULL,
        quality_score DECIMAL(3,2) DEFAULT 1.00,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_sensor_type (sensor_type),
        INDEX idx_location (location),
        INDEX idx_timestamp (timestamp),
        INDEX idx_device_id (device_id)
      )
    `)
    console.log("[v0] ✅ sensor_data table created/verified")

    // Create reports table
    console.log("[v0] Creating reports table...")
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(36) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        stakeholder_type ENUM('farmer', 'agronomist', 'manager') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status ENUM('pending', 'sent', 'read') DEFAULT 'pending',
        INDEX idx_stakeholder (stakeholder_type),
        INDEX idx_created_at (created_at),
        INDEX idx_status (status)
      )
    `)
    console.log("[v0] ✅ reports table created/verified")

    // Insert sample sensor data
    console.log("[v0] Inserting sample sensor data...")
    const sampleData = []
    const locations = ["North Field", "South Field", "East Field", "West Field", "Greenhouse A", "Greenhouse B"]
    const farmSections = ["A1", "A2", "B1", "B2", "C1", "C2"]
    const sensorTypes = ["temperature", "soil_moisture", "light", "humidity", "ph_level"]

    // Generate 100 sample records
    for (let i = 0; i < 100; i++) {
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
      const qualityScore = Math.round((0.8 + Math.random() * 0.2) * 100) / 100

      sampleData.push([sensorType, value, unit, location, farmSection, deviceId, qualityScore])
    }

    // Batch insert sample data
    await connection.execute(
      `INSERT INTO sensor_data 
       (sensor_type, value, unit, location, farm_section, device_id, quality_score) 
       VALUES ${sampleData.map(() => "(?, ?, ?, ?, ?, ?, ?)").join(", ")}`,
      sampleData.flat(),
    )
    console.log("[v0] ✅ Inserted 100 sample sensor readings")

    // Insert sample reports
    console.log("[v0] Creating sample reports...")
    const sampleReports = [
      {
        id: crypto.randomUUID(),
        title: "Weekly Farm Analysis Report",
        content: JSON.stringify({
          summary: "Overall farm conditions are optimal with good soil moisture levels.",
          recommendations: ["Increase irrigation in East Field", "Monitor pH levels in Greenhouse A"],
          data_points: 45,
          alerts: 2,
        }),
        stakeholder_type: "farmer",
      },
      {
        id: crypto.randomUUID(),
        title: "Crop Health Assessment",
        content: JSON.stringify({
          summary: "Crop health indicators show positive growth trends.",
          recommendations: ["Apply fertilizer to sections B1 and B2", "Adjust lighting in greenhouses"],
          data_points: 67,
          alerts: 1,
        }),
        stakeholder_type: "agronomist",
      },
      {
        id: crypto.randomUUID(),
        title: "Monthly Performance Report",
        content: JSON.stringify({
          summary: "Farm productivity has increased by 15% this month.",
          recommendations: ["Expand monitoring to additional sections", "Upgrade sensors in North Field"],
          data_points: 120,
          alerts: 0,
        }),
        stakeholder_type: "manager",
      },
    ]

    for (const report of sampleReports) {
      await connection.execute(
        "INSERT INTO reports (id, title, content, stakeholder_type, status) VALUES (?, ?, ?, ?, ?)",
        [report.id, report.title, report.content, report.stakeholder_type, "sent"],
      )
    }
    console.log("[v0] ✅ Inserted 3 sample reports")

    // Test data retrieval
    console.log("[v0] Testing data retrieval...")
    const [sensorRows] = await connection.execute("SELECT COUNT(*) as count FROM sensor_data")
    const [reportRows] = await connection.execute("SELECT COUNT(*) as count FROM reports")

    console.log(`[v0] ✅ Database contains ${sensorRows[0].count} sensor readings`)
    console.log(`[v0] ✅ Database contains ${reportRows[0].count} reports`)

    console.log("[v0] 🎉 TiDB database setup completed successfully!")
    console.log("[v0] Your analytics and reports should now show real data.")
  } catch (error) {
    console.error("[v0] ❌ Error setting up TiDB database:", error)
    console.error("[v0] Please check your TiDB credentials and connection.")
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

// Run the setup
setupTiDBDatabase()
