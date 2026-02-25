import { type NextRequest, NextResponse } from "next/server"
import { IoTController, type IoTCommand } from "@/lib/iot-controller"
import { AIAgent } from "@/lib/ai-agent"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action_type, farm_section, device_id, parameters = {}, action_id } = body

    const iotController = new IoTController()
    const agent = new AIAgent()

    let responses

    if (device_id) {
      // Execute command on specific device
      const command: IoTCommand = {
        device_id,
        action: parameters.action || "on",
        parameters,
      }

      const response = await iotController.executeCommand(command)
      responses = [response]
    } else if (action_type && farm_section) {
      // Execute automated action based on agent rules
      responses = await iotController.executeAutomatedAction(action_type, farm_section, parameters)
    } else {
      return NextResponse.json(
        { success: false, error: "Either device_id or (action_type + farm_section) is required" },
        { status: 400 },
      )
    }

    // Update action status in actions_log if action_id provided
    if (action_id) {
      const allSuccessful = responses.every((r) => r.success)
      const status = allSuccessful ? "completed" : "failed"
      const message = responses.map((r) => r.message).join("; ")

      await agent.updateActionStatus(action_id, status, message)
    }

    return NextResponse.json({
      success: true,
      message: `Executed ${responses.length} device command(s)`,
      responses,
    })
  } catch (error) {
    console.error("IoT action execution error:", error)
    return NextResponse.json({ success: false, error: "Failed to execute IoT action" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farm_section = searchParams.get("farm_section")
    const device_type = searchParams.get("device_type")

    const iotController = new IoTController()

    if (farm_section) {
      // Get devices by farm section
      const devices = await iotController.getDevicesBySection(farm_section)
      return NextResponse.json({
        success: true,
        devices,
      })
    } else {
      // Get device status summary
      const summary = await iotController.getDeviceStatusSummary()
      return NextResponse.json({
        success: true,
        summary,
      })
    }
  } catch (error) {
    console.error("Error fetching IoT devices:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch IoT devices" }, { status: 500 })
  }
}
