import { type NextRequest, NextResponse } from "next/server"
import { createConnection } from "@/lib/tidb-connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") // analysis, action, processing
    const limit = Number.parseInt(searchParams.get("limit") || "100")
    const hours = Number.parseInt(searchParams.get("hours") || "24")

    const connection = createConnection()
    let query = ""
    let params: any[] = []

    switch (type) {
      case "analysis":
        query = `
          SELECT * FROM ai_analysis_log 
          WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
          ORDER BY created_at DESC 
          LIMIT ?
        `
        params = [hours, limit]
        break

      case "action":
        query = `
          SELECT * FROM action_execution_log 
          WHERE executed_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
          ORDER BY executed_at DESC 
          LIMIT ?
        `
        params = [hours, limit]
        break

      case "processing":
        query = `
          SELECT * FROM agent_processing_log 
          WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR)
          ORDER BY timestamp DESC 
          LIMIT ?
        `
        params = [hours, limit]
        break

      default:
        // Return all logs combined
        query = `
          (SELECT 'analysis' as log_type, id, health_score as value, summary as message, created_at as timestamp FROM ai_analysis_log WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR))
          UNION ALL
          (SELECT 'action' as log_type, id, NULL as value, message, executed_at as timestamp FROM action_execution_log WHERE executed_at >= DATE_SUB(NOW(), INTERVAL ? HOUR))
          UNION ALL
          (SELECT 'processing' as log_type, id, NULL as value, message, timestamp FROM agent_processing_log WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR))
          ORDER BY timestamp DESC
          LIMIT ?
        `
        params = [hours, hours, hours, limit]
    }

    const [logs] = await connection.execute(query, params)

    return NextResponse.json({
      success: true,
      logs,
      filters: {
        type: type || "all",
        hours,
        limit,
      },
    })
  } catch (error) {
    console.error("Error fetching agent logs:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch agent logs" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const older_than_days = Number.parseInt(searchParams.get("older_than_days") || "30")

    const connection = createConnection()

    // Clean up old logs
    const queries = [
      "DELETE FROM ai_analysis_log WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)",
      "DELETE FROM action_execution_log WHERE executed_at < DATE_SUB(NOW(), INTERVAL ? DAY)",
      "DELETE FROM agent_processing_log WHERE timestamp < DATE_SUB(NOW(), INTERVAL ? DAY)",
    ]

    let totalDeleted = 0
    for (const query of queries) {
      const [result] = await connection.execute(query, [older_than_days])
      totalDeleted += (result as any).affectedRows
    }

    return NextResponse.json({
      success: true,
      message: `Cleaned up logs older than ${older_than_days} days`,
      deleted_count: totalDeleted,
    })
  } catch (error) {
    console.error("Error cleaning up logs:", error)
    return NextResponse.json({ success: false, error: "Failed to clean up logs" }, { status: 500 })
  }
}
