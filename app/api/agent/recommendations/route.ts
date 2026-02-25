import { type NextRequest, NextResponse } from "next/server"
import { createConnection } from "@/lib/tidb-connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const priority = searchParams.get("priority")
    const farm_section = searchParams.get("farm_section")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const status = searchParams.get("status") // pending, approved, rejected, completed

    const connection = createConnection()

    let query = `
      SELECT ar.*, 
             pa.status as action_status,
             pa.user_response,
             pa.executed_at,
             pa.execution_result
      FROM ai_recommendations ar
      LEFT JOIN pending_actions pa ON ar.recommendation_id = pa.recommendation_id
      WHERE 1=1
    `
    const params: any[] = []

    if (priority) {
      query += " AND ar.priority = ?"
      params.push(priority)
    }

    if (farm_section) {
      query += " AND ar.farm_section = ?"
      params.push(farm_section)
    }

    if (status) {
      query += " AND pa.status = ?"
      params.push(status)
    }

    query += " ORDER BY ar.created_at DESC LIMIT ?"
    params.push(limit)

    const [recommendations] = await connection.execute(query, params)

    return NextResponse.json({
      success: true,
      recommendations,
    })
  } catch (error) {
    console.error("Error fetching recommendations:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch recommendations" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const recommendation_id = searchParams.get("recommendation_id")
    const older_than_days = searchParams.get("older_than_days")

    if (!recommendation_id && !older_than_days) {
      return NextResponse.json(
        { success: false, error: "Either recommendation_id or older_than_days is required" },
        { status: 400 },
      )
    }

    const connection = createConnection()

    if (recommendation_id) {
      // Delete specific recommendation and its pending action
      await connection.execute("DELETE FROM pending_actions WHERE recommendation_id = ?", [recommendation_id])

      await connection.execute("DELETE FROM ai_recommendations WHERE recommendation_id = ?", [recommendation_id])

      return NextResponse.json({
        success: true,
        message: "Recommendation deleted successfully",
      })
    }

    if (older_than_days) {
      // Delete old recommendations
      const days = Number.parseInt(older_than_days)

      await connection.execute(
        `DELETE pa FROM pending_actions pa
         JOIN ai_recommendations ar ON pa.recommendation_id = ar.recommendation_id
         WHERE ar.created_at < DATE_SUB(NOW(), INTERVAL ? DAY)`,
        [days],
      )

      const [result] = await connection.execute(
        "DELETE FROM ai_recommendations WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)",
        [days],
      )

      return NextResponse.json({
        success: true,
        message: `Deleted recommendations older than ${days} days`,
        deleted_count: (result as any).affectedRows,
      })
    }
  } catch (error) {
    console.error("Error deleting recommendations:", error)
    return NextResponse.json({ success: false, error: "Failed to delete recommendations" }, { status: 500 })
  }
}
