import { type NextRequest, NextResponse } from "next/server"
import { startGlobalAgent } from "@/lib/automated-agent"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const config = body.config || {}

    await startGlobalAgent(config)

    return NextResponse.json({
      success: true,
      message: "AI Farm Agent started successfully",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error starting agent:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to start agent",
      },
      { status: 500 },
    )
  }
}
