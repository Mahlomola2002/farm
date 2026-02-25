import { createConnection } from "./tidb-connection"

export interface SensorReading {
  id: number
  sensor_type: string
  value: number
  unit?: string
  location?: string
  farm_section?: string
  device_id?: string
  timestamp: Date
}

export interface AgentRule {
  id: number
  rule_name: string
  sensor_type: string
  condition_operator: ">" | "<" | ">=" | "<=" | "=" | "!="
  threshold_value: number
  action_type: string
  target_device?: string
  farm_section?: string
  is_active: boolean
  priority: number
  cooldown_minutes: number
}

export interface ActionLog {
  id?: number
  action_type: string
  trigger_condition: string
  target_device?: string
  farm_section?: string
  parameters?: any
  status: "pending" | "executing" | "completed" | "failed"
  result_message?: string
  timestamp?: Date
  executed_at?: Date
}

export class AIAgent {
  private connection: any

  constructor() {
    this.connection = createConnection()
  }

  // Analyze sensor data against rules and trigger actions
  async analyzeSensorData(): Promise<ActionLog[]> {
    const triggeredActions: ActionLog[] = []

    try {
      // Get active rules
      const [rules] = await this.connection.execute(
        "SELECT * FROM agent_rules WHERE is_active = TRUE ORDER BY priority ASC",
      )

      // Get recent sensor readings (last 10 minutes)
      const [readings] = await this.connection.execute(`
        SELECT * FROM sensor_data 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 10 MINUTE)
        ORDER BY timestamp DESC
      `)

      // Check each rule against recent readings
      for (const rule of rules as AgentRule[]) {
        const relevantReadings = (readings as SensorReading[]).filter(
          (reading) =>
            reading.sensor_type === rule.sensor_type &&
            (!rule.farm_section || reading.farm_section === rule.farm_section),
        )

        if (relevantReadings.length === 0) continue

        // Get the most recent reading for this sensor type
        const latestReading = relevantReadings[0]

        // Check if rule condition is met
        if (this.evaluateCondition(latestReading.value, rule.condition_operator, rule.threshold_value)) {
          // Check cooldown period
          const [recentActions] = await this.connection.execute(
            `
            SELECT * FROM actions_log 
            WHERE action_type = ? AND farm_section = ? 
            AND timestamp >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
            ORDER BY timestamp DESC LIMIT 1
          `,
            [rule.action_type, rule.farm_section, rule.cooldown_minutes],
          )

          if ((recentActions as ActionLog[]).length === 0) {
            // Trigger action
            const action: ActionLog = {
              action_type: rule.action_type,
              trigger_condition: `${rule.sensor_type} ${rule.condition_operator} ${rule.threshold_value} (current: ${latestReading.value})`,
              target_device: rule.target_device,
              farm_section: rule.farm_section,
              status: "pending",
              parameters: {
                rule_id: rule.id,
                sensor_reading: latestReading.value,
                threshold: rule.threshold_value,
              },
            }

            await this.logAction(action)
            triggeredActions.push(action)
          }
        }
      }

      return triggeredActions
    } catch (error) {
      console.error("Error analyzing sensor data:", error)
      throw error
    }
  }

  // Evaluate rule condition
  private evaluateCondition(value: number, operator: string, threshold: number): boolean {
    switch (operator) {
      case ">":
        return value > threshold
      case "<":
        return value < threshold
      case ">=":
        return value >= threshold
      case "<=":
        return value <= threshold
      case "=":
        return value === threshold
      case "!=":
        return value !== threshold
      default:
        return false
    }
  }

  // Log action to database
  async logAction(action: ActionLog): Promise<number> {
    try {
      const [result] = await this.connection.execute(
        `
        INSERT INTO actions_log (action_type, trigger_condition, target_device, farm_section, parameters, status, result_message)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
        [
          action.action_type,
          action.trigger_condition,
          action.target_device,
          action.farm_section,
          JSON.stringify(action.parameters),
          action.status,
          action.result_message,
        ],
      )

      return (result as any).insertId
    } catch (error) {
      console.error("Error logging action:", error)
      throw error
    }
  }

  // Update action status
  async updateActionStatus(actionId: number, status: ActionLog["status"], resultMessage?: string): Promise<void> {
    try {
      await this.connection.execute(
        `
        UPDATE actions_log 
        SET status = ?, result_message = ?, executed_at = NOW()
        WHERE id = ?
      `,
        [status, resultMessage, actionId],
      )
    } catch (error) {
      console.error("Error updating action status:", error)
      throw error
    }
  }

  // Get recent actions
  async getRecentActions(limit = 10): Promise<ActionLog[]> {
    try {
      const [actions] = await this.connection.execute(
        `
        SELECT * FROM actions_log 
        ORDER BY timestamp DESC 
        LIMIT ?
      `,
        [limit],
      )

      return actions as ActionLog[]
    } catch (error) {
      console.error("Error fetching recent actions:", error)
      throw error
    }
  }

  // Generate farm analysis report
  async generateFarmReport(periodHours = 24): Promise<string> {
    try {
      // Get sensor data for the period
      const [sensorData] = await this.connection.execute(
        `
        SELECT sensor_type, AVG(value) as avg_value, MIN(value) as min_value, 
               MAX(value) as max_value, COUNT(*) as reading_count,
               farm_section, unit
        FROM sensor_data 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR)
        GROUP BY sensor_type, farm_section, unit
        ORDER BY farm_section, sensor_type
      `,
        [periodHours],
      )

      // Get recent actions
      const [actions] = await this.connection.execute(
        `
        SELECT action_type, COUNT(*) as action_count, farm_section
        FROM actions_log 
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR)
        GROUP BY action_type, farm_section
      `,
        [periodHours],
      )

      // Generate report content
      let report = `# AgriSentry Farm Report\n`
      report += `**Period:** Last ${periodHours} hours\n`
      report += `**Generated:** ${new Date().toLocaleString()}\n\n`

      // Sensor data analysis
      report += `## Sensor Data Summary\n\n`
      const sensorReadings = sensorData as any[]

      if (sensorReadings.length === 0) {
        report += `No sensor data available for the specified period.\n\n`
      } else {
        const groupedBySensor = sensorReadings.reduce((acc, reading) => {
          if (!acc[reading.sensor_type]) acc[reading.sensor_type] = []
          acc[reading.sensor_type].push(reading)
          return acc
        }, {})

        for (const [sensorType, readings] of Object.entries(groupedBySensor)) {
          report += `### ${sensorType.charAt(0).toUpperCase() + sensorType.slice(1).replace("_", " ")}\n`

          for (const reading of readings as any[]) {
            report += `- **${reading.farm_section || "Unknown Section"}**: `
            report += `Avg: ${reading.avg_value.toFixed(2)}${reading.unit || ""}, `
            report += `Range: ${reading.min_value.toFixed(2)} - ${reading.max_value.toFixed(2)}${reading.unit || ""} `
            report += `(${reading.reading_count} readings)\n`

            // Add analysis and recommendations
            if (sensorType === "soil_moisture") {
              if (reading.avg_value < 30) {
                report += `  ⚠️ **Alert**: Low soil moisture detected. Consider irrigation.\n`
              } else if (reading.avg_value > 80) {
                report += `  ℹ️ **Note**: High soil moisture. Monitor for overwatering.\n`
              } else {
                report += `  ✅ **Status**: Soil moisture levels are optimal.\n`
              }
            } else if (sensorType === "temperature") {
              if (reading.avg_value > 35) {
                report += `  ⚠️ **Alert**: High temperature detected. Cooling may be needed.\n`
              } else if (reading.avg_value < 15) {
                report += `  ⚠️ **Alert**: Low temperature detected. Heating may be needed.\n`
              } else {
                report += `  ✅ **Status**: Temperature levels are within optimal range.\n`
              }
            }
          }
          report += `\n`
        }
      }

      // Actions taken
      report += `## Automated Actions Taken\n\n`
      const actionsList = actions as any[]

      if (actionsList.length === 0) {
        report += `No automated actions were triggered during this period.\n\n`
      } else {
        for (const action of actionsList) {
          report += `- **${action.action_type.replace("_", " ").toUpperCase()}**: `
          report += `${action.action_count} time(s) in ${action.farm_section || "various sections"}\n`
        }
        report += `\n`
      }

      // Recommendations
      report += `## Recommendations\n\n`
      report += `Based on the current data analysis:\n\n`

      // Add intelligent recommendations based on data patterns
      const tempReadings = sensorReadings.filter((r) => r.sensor_type === "temperature")
      const moistureReadings = sensorReadings.filter((r) => r.sensor_type === "soil_moisture")

      if (tempReadings.some((r) => r.avg_value > 30)) {
        report += `- Consider implementing shade structures or cooling systems for high-temperature areas\n`
      }

      if (moistureReadings.some((r) => r.avg_value < 40)) {
        report += `- Review irrigation schedules for areas with consistently low soil moisture\n`
      }

      report += `- Continue monitoring sensor data for optimal crop health\n`
      report += `- Regular maintenance of IoT devices is recommended\n\n`

      report += `---\n*Report generated by AgriSentry AI Agent*`

      return report
    } catch (error) {
      console.error("Error generating farm report:", error)
      throw error
    }
  }
}
