import { type NextRequest, NextResponse } from "next/server"
import { AIAgent } from "@/lib/ai-agent"

export async function POST(request: NextRequest) {
  try {
    const agent = new AIAgent()

    // Analyze sensor data and trigger actions
    const triggeredActions = await agent.analyzeSensorData()

    return NextResponse.json({
      success: true,
      message: `Analysis complete. ${triggeredActions.length} actions triggered.`,
      actions: triggeredActions,
    })
  } catch (error) {
    console.error("Agent analysis error:", error)
    return NextResponse.json({ success: false, error: "Failed to analyze sensor data" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const agent = new AIAgent()

    // Get recent actions
    const recentActions = await agent.getRecentActions(20)

    return NextResponse.json({
      success: true,
      actions: recentActions,
    })
  } catch (error) {
    console.error("Error fetching actions:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch actions" }, { status: 500 })
  }
}
