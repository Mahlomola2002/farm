import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return NextResponse.json(
        {
          success: false,
          error: "Telegram bot token not configured",
        },
        { status: 400 },
      )
    }

    // Get updates from Telegram to find chat IDs
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getUpdates`)

    if (!response.ok) {
      throw new Error(`Telegram API error: ${response.statusText}`)
    }

    const data = await response.json()

    // Extract unique chat IDs from recent messages
    const chatIds = new Set()
    if (data.result && Array.isArray(data.result)) {
      data.result.forEach((update: any) => {
        if (update.message && update.message.chat) {
          chatIds.add({
            id: update.message.chat.id,
            type: update.message.chat.type,
            title:
              update.message.chat.title ||
              `${update.message.chat.first_name || ""} ${update.message.chat.last_name || ""}`.trim(),
            username: update.message.chat.username,
          })
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: "To get your chat ID, send any message to your bot first, then call this endpoint",
      botToken: process.env.TELEGRAM_BOT_TOKEN ? "✅ Configured" : "❌ Missing",
      chatIds: Array.from(chatIds),
      instructions: [
        "1. Open Telegram and search for your bot",
        "2. Send any message to the bot (like 'hello')",
        "3. Call this endpoint again to see your chat ID",
        "4. Use the chat ID in your report generation requests",
      ],
    })
  } catch (error) {
    console.error("Error getting Telegram chat IDs:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to get chat IDs",
      },
      { status: 500 },
    )
  }
}
