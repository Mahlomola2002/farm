import { type NextRequest, NextResponse } from "next/server"
import { IoTController } from "@/lib/iot-controller"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { device_id, farm_section, temperature, level } = body

    const iotController = new IoTController()

    if (device_id) {
      const response = await iotController.executeCommand({
        device_id,
        action: "on",
        parameters: { temperature, level },
      })

      return NextResponse.json({
        success: response.success,
        message: response.message,
        device_id: response.device_id,
        status: response.status,
      })
    } else if (farm_section) {
      const responses = await iotController.executeAutomatedAction("cooling_on", farm_section, { temperature, level })

      return NextResponse.json({
        success: responses.every((r) => r.success),
        message: `Cooling activated for ${responses.length} device(s) in ${farm_section}`,
        responses,
      })
    } else {
      return NextResponse.json({ success: false, error: "device_id or farm_section is required" }, { status: 400 })
    }
  } catch (error) {
    console.error("Cooling control error:", error)
    return NextResponse.json({ success: false, error: "Failed to control cooling system" }, { status: 500 })
  }
}
