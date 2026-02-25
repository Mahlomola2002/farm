import { createConnection } from "./tidb-connection"

export interface SensorData {
  id: number
  sensor_type: string
  value: number
  unit: string
  location: string
  farm_section: string
  device_id: string
  quality_score: number
  timestamp: Date
}

export interface SensorSummary {
  sensor_type: string
  current_value: number
  unit: string
  farm_section: string
  status: "normal" | "warning" | "critical"
  trend: "stable" | "increasing" | "decreasing"
  last_reading: Date
  readings_count: number
  avg_24h: number
  min_24h: number
  max_24h: number
}

export interface FarmDataSummary {
  farm_sections: string[]
  sensor_summaries: SensorSummary[]
  alerts: {
    critical: number
    warnings: number
    total: number
  }
  data_quality: {
    total_readings: number
    high_quality: number
    low_quality: number
    avg_quality_score: number
  }
  last_updated: Date
}

export class DataCollectionService {
  private connection: any

  constructor() {
    this.connection = createConnection()
  }

  // Get latest sensor data for all farm sections
  async getLatestSensorData(): Promise<SensorData[]> {
    try {
      const [rows] = await this.connection.execute(`
        SELECT 
          id, sensor_type, value, unit, location, farm_section, 
          device_id, quality_score, timestamp
        FROM sensor_data 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
        ORDER BY timestamp DESC
      `)

      return rows as SensorData[]
    } catch (error) {
      console.error("Error fetching latest sensor data:", error)
      throw new Error("Failed to fetch sensor data")
    }
  }

  // Get sensor data for specific farm section
  async getSensorDataBySection(farmSection: string, hours = 24): Promise<SensorData[]> {
    try {
      const [rows] = await this.connection.execute(
        `
        SELECT 
          id, sensor_type, value, unit, location, farm_section, 
          device_id, quality_score, timestamp
        FROM sensor_data 
        WHERE farm_section = ? 
        AND timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR)
        ORDER BY timestamp DESC
      `,
        [farmSection, hours],
      )

      return rows as SensorData[]
    } catch (error) {
      console.error("Error fetching sensor data by section:", error)
      throw new Error(`Failed to fetch sensor data for section ${farmSection}`)
    }
  }

  // Generate comprehensive farm data summary
  async generateFarmSummary(): Promise<FarmDataSummary> {
    try {
      // Get all farm sections
      const [sectionsResult] = await this.connection.execute(`
        SELECT DISTINCT farm_section 
        FROM sensor_data 
        WHERE farm_section IS NOT NULL
        ORDER BY farm_section
      `)
      const sections = (sectionsResult as any[]).map((row) => row.farm_section)

      // Get sensor summaries for each type and section
      const [summaryResult] = await this.connection.execute(`
        SELECT 
          sensor_type,
          farm_section,
          unit,
          COUNT(*) as readings_count,
          AVG(value) as avg_24h,
          MIN(value) as min_24h,
          MAX(value) as max_24h,
          AVG(quality_score) as avg_quality,
          MAX(timestamp) as last_reading,
          (SELECT value FROM sensor_data s2 
           WHERE s2.sensor_type = s1.sensor_type 
           AND s2.farm_section = s1.farm_section 
           ORDER BY timestamp DESC LIMIT 1) as current_value
        FROM sensor_data s1
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
        GROUP BY sensor_type, farm_section, unit
        ORDER BY farm_section, sensor_type
      `)

      const summaries: SensorSummary[] = (summaryResult as any[]).map((row) => {
        const status = this.determineSensorStatus(row.sensor_type, row.current_value)
        const trend = this.calculateTrend(row.sensor_type, row.farm_section)

        return {
          sensor_type: row.sensor_type,
          current_value: Number.parseFloat(row.current_value),
          unit: row.unit,
          farm_section: row.farm_section,
          status,
          trend: "stable", // Will be calculated separately
          last_reading: new Date(row.last_reading),
          readings_count: row.readings_count,
          avg_24h: Number.parseFloat(row.avg_24h),
          min_24h: Number.parseFloat(row.min_24h),
          max_24h: Number.parseFloat(row.max_24h),
        }
      })

      // Calculate alerts
      const criticalCount = summaries.filter((s) => s.status === "critical").length
      const warningCount = summaries.filter((s) => s.status === "warning").length

      // Calculate data quality metrics
      const [qualityResult] = await this.connection.execute(`
        SELECT 
          COUNT(*) as total_readings,
          SUM(CASE WHEN quality_score >= 0.8 THEN 1 ELSE 0 END) as high_quality,
          SUM(CASE WHEN quality_score < 0.5 THEN 1 ELSE 0 END) as low_quality,
          AVG(quality_score) as avg_quality_score
        FROM sensor_data 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
      `)

      const qualityData = (qualityResult as any[])[0]

      return {
        farm_sections: sections,
        sensor_summaries: summaries,
        alerts: {
          critical: criticalCount,
          warnings: warningCount,
          total: criticalCount + warningCount,
        },
        data_quality: {
          total_readings: qualityData.total_readings,
          high_quality: qualityData.high_quality,
          low_quality: qualityData.low_quality,
          avg_quality_score: Number.parseFloat(qualityData.avg_quality_score),
        },
        last_updated: new Date(),
      }
    } catch (error) {
      console.error("Error generating farm summary:", error)
      throw new Error("Failed to generate farm data summary")
    }
  }

  // Determine sensor status based on thresholds
  private determineSensorStatus(sensorType: string, value: number): "normal" | "warning" | "critical" {
    const thresholds = {
      temperature: { critical_min: 5, critical_max: 40, optimal_min: 18, optimal_max: 28 },
      soil_moisture: { critical_min: 20, critical_max: 90, optimal_min: 40, optimal_max: 70 },
      light: { critical_min: 1000, critical_max: 100000, optimal_min: 10000, optimal_max: 50000 },
      humidity: { critical_min: 30, critical_max: 95, optimal_min: 50, optimal_max: 80 },
      ph_level: { critical_min: 4.0, critical_max: 9.0, optimal_min: 6.0, optimal_max: 7.5 },
    }

    const threshold = thresholds[sensorType.toLowerCase().replace(" ", "_") as keyof typeof thresholds]
    if (!threshold) return "normal"

    if (value <= threshold.critical_min || value >= threshold.critical_max) {
      return "critical"
    }

    if (value < threshold.optimal_min || value > threshold.optimal_max) {
      return "warning"
    }

    return "normal"
  }

  // Calculate trend for sensor readings (simplified)
  private async calculateTrend(
    sensorType: string,
    farmSection: string,
  ): Promise<"stable" | "increasing" | "decreasing"> {
    try {
      const [rows] = await this.connection.execute(
        `
        SELECT value, timestamp
        FROM sensor_data 
        WHERE sensor_type = ? AND farm_section = ?
        AND timestamp >= DATE_SUB(NOW(), INTERVAL 6 HOUR)
        ORDER BY timestamp DESC
        LIMIT 10
      `,
        [sensorType, farmSection],
      )

      const readings = (rows as any[]).map((row) => row.value)
      if (readings.length < 3) return "stable"

      const recent = readings.slice(0, 3).reduce((a, b) => a + b, 0) / 3
      const older = readings.slice(-3).reduce((a, b) => a + b, 0) / 3
      const diff = recent - older

      if (Math.abs(diff) < 0.1) return "stable"
      return diff > 0 ? "increasing" : "decreasing"
    } catch (error) {
      return "stable"
    }
  }

  // Get anomalous readings
  async getAnomalousReadings(hours = 24): Promise<SensorData[]> {
    try {
      const [rows] = await this.connection.execute(
        `
        SELECT 
          id, sensor_type, value, unit, location, farm_section, 
          device_id, quality_score, timestamp
        FROM sensor_data 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR)
        AND quality_score < 0.5
        ORDER BY timestamp DESC
      `,
        [hours],
      )

      return rows as SensorData[]
    } catch (error) {
      console.error("Error fetching anomalous readings:", error)
      return []
    }
  }

  // Get device health status
  async getDeviceHealthStatus(): Promise<
    {
      device_id: string
      last_reading: Date
      readings_24h: number
      avg_quality: number
      status: "healthy" | "degraded" | "offline"
    }[]
  > {
    try {
      const [rows] = await this.connection.execute(`
        SELECT 
          device_id,
          MAX(timestamp) as last_reading,
          COUNT(*) as readings_24h,
          AVG(quality_score) as avg_quality
        FROM sensor_data 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
        GROUP BY device_id
        ORDER BY last_reading DESC
      `)

      return (rows as any[]).map((row) => {
        const hoursSinceLastReading = (Date.now() - new Date(row.last_reading).getTime()) / (1000 * 60 * 60)
        let status: "healthy" | "degraded" | "offline" = "healthy"

        if (hoursSinceLastReading > 2) {
          status = "offline"
        } else if (row.avg_quality < 0.7 || row.readings_24h < 20) {
          status = "degraded"
        }

        return {
          device_id: row.device_id,
          last_reading: new Date(row.last_reading),
          readings_24h: row.readings_24h,
          avg_quality: Number.parseFloat(row.avg_quality),
          status,
        }
      })
    } catch (error) {
      console.error("Error fetching device health status:", error)
      return []
    }
  }
}
