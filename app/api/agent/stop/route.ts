import { NextResponse } from "next/server"
import { stopGlobalAgent } from "@/lib/automated-agent"

export async function POST() {
  try {
    await stopGlobalAgent()

    return NextResponse.json({
      success: true,
      message: "AI Farm Agent stopped successfully",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error stopping agent:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to stop agent",
      },
      { status: 500 },
    )
  }
}
