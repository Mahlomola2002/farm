import { type NextRequest, NextResponse } from "next/server"
import { NotificationService } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { chatId, message = "🤖 Test message from AgriSentry AI Agent!" } = body

    if (!chatId) {
      return NextResponse.json(
        {
          success: false,
          error: "Chat ID is required",
        },
        { status: 400 },
      )
    }

    const notificationService = new NotificationService()
    const result = await notificationService.sendTelegram([chatId], message)

    return NextResponse.json({
      success: result,
      message: result ? "Test message sent successfully!" : "Failed to send test message",
      chatId,
      botToken: process.env.TELEGRAM_BOT_TOKEN ? "✅ Configured" : "❌ Missing",
    })
  } catch (error) {
    console.error("Telegram test error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send test message",
      },
      { status: 500 },
    )
  }
}
