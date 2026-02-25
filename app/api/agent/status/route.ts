import { NextResponse } from "next/server"
import { getGlobalAgent } from "@/lib/automated-agent"

export async function GET() {
  try {
    const agent = getGlobalAgent()
    const status = await agent.getStatus()

    return NextResponse.json({
      success: true,
      status,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error getting agent status:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to get agent status",
      },
      { status: 500 },
    )
  }
}
