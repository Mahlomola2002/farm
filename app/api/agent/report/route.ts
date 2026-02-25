import { type NextRequest, NextResponse } from "next/server"
import { AIAgent } from "@/lib/ai-agent"
import { NotificationService } from "@/lib/notifications"
import mysql from "mysql2/promise"
import crypto from "crypto"

async function createTiDBConnection() {
  return await mysql.createConnection({
    host: process.env.TIDB_HOST,
    port: Number.parseInt(process.env.TIDB_PORT || "4000"),
    user: process.env.TIDB_USER,
    password: "SAESdIVHm7WfEDv8",
    database: process.env.TIDB_DATABASE,
    ssl: {
      rejectUnauthorized: false,
    },
  })
}

export async function POST(request: NextRequest) {
  let connection: mysql.Connection | null = null

  try {
    const body = await request.json()
    const {
      reportType = "daily",
      periodHours = 24,
      sendNotifications = false,
      recipients,
      stakeholder_type = "farm_owner",
      language = "en",
    } = body

    const agent = new AIAgent()
    const notificationService = new NotificationService()

    // Generate the report
    const reportContent = await agent.generateFarmReport(periodHours)

    // Store report in database using correct TiDB schema
    connection = await createTiDBConnection()

    const reportId = crypto.randomUUID()
    const reportTitle = `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Farm Report`

    const [result] = await connection.execute(
      `INSERT INTO ai_reports (
        id, farm_id, report_type, stakeholder_type, language, title, 
        content, recommendations, priority, generated_at, sent_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        reportId,
        "default_farm",
        reportType,
        stakeholder_type,
        language,
        reportTitle,
        reportContent,
        "AI-generated recommendations based on sensor data analysis",
        "medium",
        sendNotifications ? new Date() : null,
      ],
    )

    let notificationResults = null

    // Send notifications if requested
    if (sendNotifications && recipients) {
      const emailHTML = notificationService.generateReportEmailHTML(
        reportContent,
        reportType.charAt(0).toUpperCase() + reportType.slice(1),
      )

      const notificationConfig = {
        email: recipients.email
          ? {
              to: recipients.email,
              subject: `AgriSentry ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Farm Report`,
              html: emailHTML,
            }
          : undefined,
        sms: recipients.sms
          ? {
              to: recipients.sms,
              message: `AgriSentry Report: Your ${reportType} farm report is ready. Key insights: Check soil moisture levels and temperature readings. Full report sent via email.`,
            }
          : undefined,
        whatsapp: recipients.whatsapp
          ? {
              to: recipients.whatsapp,
              message: `🌱 *AgriSentry Farm Report*\n\nYour ${reportType} report is ready!\n\n📊 Key highlights from the last ${periodHours} hours:\n• Sensor readings analyzed\n• Automated actions logged\n• Recommendations generated\n\nFull detailed report sent to your email.`,
            }
          : undefined,
        telegram: recipients.telegram
          ? {
              chatIds: recipients.telegram,
              message: `🌱 **AgriSentry Farm Report**\n\nYour ${reportType} report is ready!\n\n📊 **Key highlights from the last ${periodHours} hours:**\n• Sensor readings analyzed\n• Automated actions logged  \n• Recommendations generated\n\nFull detailed report sent to your email.`,
            }
          : undefined,
      }

      notificationResults = await notificationService.sendNotifications(notificationConfig)

      if (notificationResults) {
        await connection.execute(`UPDATE ai_reports SET sent_at = NOW() WHERE id = ?`, [reportId])
      }
    }

    return NextResponse.json({
      success: true,
      message: "Report generated successfully",
      reportId,
      reportContent,
      notificationResults,
    })
  } catch (error) {
    console.error("Report generation error:", error)
    return NextResponse.json({ success: false, error: "Failed to generate report" }, { status: 500 })
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

export async function GET(request: NextRequest) {
  let connection: mysql.Connection | null = null

  try {
    console.log("[v0] Fetching reports from TiDB...")
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const reportType = searchParams.get("type")
    console.log("[v0] Query params - limit:", limit, "type:", reportType)

    connection = await createTiDBConnection()
    console.log("[v0] Connected to TiDB successfully")

    let query = `SELECT 
      id, farm_id, report_type, stakeholder_type, language, title, 
      content, recommendations, priority, generated_at, sent_at, read_at
      FROM ai_reports`
    const params: any[] = []

    if (reportType) {
      query += " WHERE report_type = ?"
      params.push(reportType)
    }

    query += " ORDER BY generated_at DESC LIMIT ?"
    params.push(limit)

    console.log("[v0] Executing query:", query, "with params:", params)
    const [reports] = await connection.execute(query, params)
    console.log("[v0] Found reports:", Array.isArray(reports) ? reports.length : 0)

    return NextResponse.json({
      success: true,
      reports,
    })
  } catch (error) {
    console.error("[v0] Error fetching reports:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch reports", details: error.message },
      { status: 500 },
    )
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}
