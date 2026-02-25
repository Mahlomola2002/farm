import { createConnection } from "./tidb-connection"
import { NotificationService } from "./notifications"

export interface IoTDevice {
  id: string
  name: string
  type: "irrigation" | "heating" | "cooling" | "co2_injector" | "ventilation" | "lighting"
  farm_section: string
  status: "online" | "offline" | "maintenance"
  endpoint_url?: string
  last_command?: string
  last_response?: string
  updated_at: Date
}

export interface IoTCommand {
  device_id: string
  action: "on" | "off" | "set_level" | "status"
  parameters?: {
    level?: number
    duration?: number
    temperature?: number
    flow_rate?: number
  }
  timeout?: number
}

export interface IoTResponse {
  success: boolean
  device_id: string
  action: string
  status: string
  message: string
  timestamp: Date
  response_time_ms: number
}

export class IoTController {
  private connection: any
  private notificationService: NotificationService

  constructor() {
    this.connection = createConnection()
    this.notificationService = new NotificationService()
  }

  // Execute IoT command
  async executeCommand(command: IoTCommand): Promise<IoTResponse> {
    const startTime = Date.now()

    try {
      // Get device information
      const device = await this.getDevice(command.device_id)
      if (!device) {
        throw new Error(`Device ${command.device_id} not found`)
      }

      if (device.status === "offline") {
        throw new Error(`Device ${command.device_id} is offline`)
      }

      // Execute the command based on device type
      let response: IoTResponse

      if (device.endpoint_url) {
        // Real device with HTTP endpoint
        response = await this.sendHttpCommand(device, command)
      } else {
        // Mock device for development/testing
        response = await this.mockDeviceCommand(device, command)
      }

      // Log the command execution
      await this.logDeviceCommand(command, response)

      // Update device status
      await this.updateDeviceStatus(command.device_id, response.status, response.message)

      return response
    } catch (error) {
      const errorResponse: IoTResponse = {
        success: false,
        device_id: command.device_id,
        action: command.action,
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date(),
        response_time_ms: Date.now() - startTime,
      }

      await this.logDeviceCommand(command, errorResponse)
      return errorResponse
    }
  }

  // Send HTTP command to real IoT device
  private async sendHttpCommand(device: IoTDevice, command: IoTCommand): Promise<IoTResponse> {
    const startTime = Date.now()

    try {
      const payload = {
        action: command.action,
        parameters: command.parameters || {},
        timestamp: new Date().toISOString(),
      }

      const response = await fetch(device.endpoint_url!, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.IOT_DEVICE_TOKEN}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(command.timeout || 10000),
      })

      const responseData = await response.json()

      return {
        success: response.ok,
        device_id: command.device_id,
        action: command.action,
        status: responseData.status || (response.ok ? "success" : "error"),
        message: responseData.message || `Command ${command.action} executed`,
        timestamp: new Date(),
        response_time_ms: Date.now() - startTime,
      }
    } catch (error) {
      throw new Error(`HTTP command failed: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  // Mock device command for development/testing
  private async mockDeviceCommand(device: IoTDevice, command: IoTCommand): Promise<IoTResponse> {
    const startTime = Date.now()

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 1000 + 500))

    let message = ""
    let status = "success"

    switch (device.type) {
      case "irrigation":
        if (command.action === "on") {
          message = `Irrigation system activated in ${device.farm_section}. Flow rate: ${command.parameters?.flow_rate || "default"}`
        } else if (command.action === "off") {
          message = `Irrigation system deactivated in ${device.farm_section}`
        } else if (command.action === "set_level") {
          message = `Irrigation level set to ${command.parameters?.level || 50}% in ${device.farm_section}`
        }
        break

      case "heating":
        if (command.action === "on") {
          message = `Heating system activated in ${device.farm_section}. Target: ${command.parameters?.temperature || 20}°C`
        } else if (command.action === "off") {
          message = `Heating system deactivated in ${device.farm_section}`
        } else if (command.action === "set_level") {
          message = `Heating level set to ${command.parameters?.level || 50}% in ${device.farm_section}`
        }
        break

      case "cooling":
        if (command.action === "on") {
          message = `Cooling system activated in ${device.farm_section}. Target: ${command.parameters?.temperature || 25}°C`
        } else if (command.action === "off") {
          message = `Cooling system deactivated in ${device.farm_section}`
        } else if (command.action === "set_level") {
          message = `Cooling level set to ${command.parameters?.level || 50}% in ${device.farm_section}`
        }
        break

      case "co2_injector":
        if (command.action === "on") {
          message = `CO₂ injection system activated in ${device.farm_section}`
        } else if (command.action === "off") {
          message = `CO₂ injection system deactivated in ${device.farm_section}`
        }
        break

      case "ventilation":
        if (command.action === "on") {
          message = `Ventilation system activated in ${device.farm_section}`
        } else if (command.action === "off") {
          message = `Ventilation system deactivated in ${device.farm_section}`
        }
        break

      default:
        message = `${command.action} command executed on ${device.type} device`
    }

    // Simulate occasional failures (5% chance)
    if (Math.random() < 0.05) {
      status = "error"
      message = `Device ${device.id} failed to respond to ${command.action} command`
    }

    return {
      success: status === "success",
      device_id: command.device_id,
      action: command.action,
      status,
      message,
      timestamp: new Date(),
      response_time_ms: Date.now() - startTime,
    }
  }

  // Get device information
  async getDevice(deviceId: string): Promise<IoTDevice | null> {
    try {
      const [devices] = await this.connection.execute("SELECT * FROM iot_devices WHERE id = ?", [deviceId])

      const deviceList = devices as any[]
      return deviceList.length > 0 ? deviceList[0] : null
    } catch (error) {
      console.error("Error fetching device:", error)
      return null
    }
  }

  // Get all devices by farm section
  async getDevicesBySection(farmSection: string): Promise<IoTDevice[]> {
    try {
      const [devices] = await this.connection.execute(
        "SELECT * FROM iot_devices WHERE farm_section = ? ORDER BY type, name",
        [farmSection],
      )

      return devices as IoTDevice[]
    } catch (error) {
      console.error("Error fetching devices by section:", error)
      return []
    }
  }

  // Log device command execution
  private async logDeviceCommand(command: IoTCommand, response: IoTResponse): Promise<void> {
    try {
      await this.connection.execute(
        `
        INSERT INTO device_commands_log (device_id, action, parameters, success, status, message, response_time_ms, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          command.device_id,
          command.action,
          JSON.stringify(command.parameters),
          response.success,
          response.status,
          response.message,
          response.response_time_ms,
          response.timestamp,
        ],
      )
    } catch (error) {
      console.error("Error logging device command:", error)
    }
  }

  // Update device status
  private async updateDeviceStatus(deviceId: string, status: string, lastResponse: string): Promise<void> {
    try {
      await this.connection.execute(
        `
        UPDATE iot_devices 
        SET last_response = ?, updated_at = NOW()
        WHERE id = ?
      `,
        [lastResponse, deviceId],
      )
    } catch (error) {
      console.error("Error updating device status:", error)
    }
  }

  // Execute automated action based on agent rules
  async executeAutomatedAction(actionType: string, farmSection: string, parameters: any = {}): Promise<IoTResponse[]> {
    const responses: IoTResponse[] = []

    try {
      // Get devices for the farm section based on action type
      let deviceType: IoTDevice["type"]
      let action: IoTCommand["action"] = "on"

      switch (actionType) {
        case "irrigation_on":
          deviceType = "irrigation"
          action = "on"
          break
        case "irrigation_off":
          deviceType = "irrigation"
          action = "off"
          break
        case "heating_on":
          deviceType = "heating"
          action = "on"
          break
        case "heating_off":
          deviceType = "heating"
          action = "off"
          break
        case "cooling_on":
          deviceType = "cooling"
          action = "on"
          break
        case "cooling_off":
          deviceType = "cooling"
          action = "off"
          break
        case "co2_injection_on":
          deviceType = "co2_injector"
          action = "on"
          break
        case "co2_injection_off":
          deviceType = "co2_injector"
          action = "off"
          break
        default:
          throw new Error(`Unknown action type: ${actionType}`)
      }

      // Get devices of the specified type in the farm section
      const [devices] = await this.connection.execute(
        'SELECT * FROM iot_devices WHERE type = ? AND farm_section = ? AND status = "online"',
        [deviceType, farmSection],
      )

      const deviceList = devices as IoTDevice[]

      if (deviceList.length === 0) {
        throw new Error(`No online ${deviceType} devices found in ${farmSection}`)
      }

      // Execute command on all matching devices
      for (const device of deviceList) {
        const command: IoTCommand = {
          device_id: device.id,
          action,
          parameters,
        }

        const response = await this.executeCommand(command)
        responses.push(response)
      }

      return responses
    } catch (error) {
      console.error("Error executing automated action:", error)
      throw error
    }
  }

  // Get device status summary
  async getDeviceStatusSummary(): Promise<{
    total: number
    online: number
    offline: number
    maintenance: number
    by_type: Record<string, number>
  }> {
    try {
      const [devices] = await this.connection.execute(
        "SELECT type, status, COUNT(*) as count FROM iot_devices GROUP BY type, status",
      )

      const deviceStats = devices as any[]
      const summary = {
        total: 0,
        online: 0,
        offline: 0,
        maintenance: 0,
        by_type: {} as Record<string, number>,
      }

      for (const stat of deviceStats) {
        summary.total += stat.count
        summary[stat.status] += stat.count

        if (!summary.by_type[stat.type]) {
          summary.by_type[stat.type] = 0
        }
        summary.by_type[stat.type] += stat.count
      }

      return summary
    } catch (error) {
      console.error("Error getting device status summary:", error)
      return { total: 0, online: 0, offline: 0, maintenance: 0, by_type: {} }
    }
  }
}
