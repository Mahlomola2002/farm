import { type NextRequest, NextResponse } from "next/server"
import { NotificationService, type NotificationConfig } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { config }: { config: NotificationConfig } = body

    if (!config) {
      return NextResponse.json({ success: false, error: "Notification config is required" }, { status: 400 })
    }

    const notificationService = new NotificationService()
    const results = await notificationService.sendNotifications(config)

    return NextResponse.json({
      success: true,
      message: "Notifications processed",
      results,
    })
  } catch (error) {
    console.error("Notification sending error:", error)
    return NextResponse.json({ success: false, error: "Failed to send notifications" }, { status: 500 })
  }
}
