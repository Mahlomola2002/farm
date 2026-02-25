import { type NextRequest, NextResponse } from "next/server"
import { createConnection } from "@/lib/tidb-connection"

export async function GET() {
  try {
    const connection = createConnection()

    const [configs] = await connection.execute("SELECT * FROM agent_config WHERE id = 1")

    if (!Array.isArray(configs) || configs.length === 0) {
      // Return default config if none exists
      const defaultConfig = {
        analysis_interval_minutes: 15,
        critical_response_timeout_minutes: 2,
        high_priority_timeout_minutes: 30,
        enable_auto_execution: true,
        notification_channels: ["telegram", "email"],
        farm_owner_contacts: {
          email: "farm.owner@example.com",
          telegram_chat_id: "123456789",
        },
      }

      return NextResponse.json({
        success: true,
        config: defaultConfig,
      })
    }

    const config = configs[0] as any

    return NextResponse.json({
      success: true,
      config: config.config_data,
    })
  } catch (error) {
    console.error("Error fetching agent config:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch agent config" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { config } = body

    if (!config) {
      return NextResponse.json({ success: false, error: "config is required" }, { status: 400 })
    }

    const connection = createConnection()

    // Update or insert config
    await connection.execute(
      `INSERT INTO agent_config (id, config_data) 
       VALUES (1, ?) 
       ON DUPLICATE KEY UPDATE config_data = VALUES(config_data), updated_at = NOW()`,
      [JSON.stringify(config)],
    )

    return NextResponse.json({
      success: true,
      message: "Agent configuration updated successfully",
      config,
    })
  } catch (error) {
    console.error("Error updating agent config:", error)
    return NextResponse.json({ success: false, error: "Failed to update agent config" }, { status: 500 })
  }
}
