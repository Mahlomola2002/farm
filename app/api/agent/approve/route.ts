import { type NextRequest, NextResponse } from "next/server"
import { createConnection } from "@/lib/tidb-connection"
import { AIAgent } from "@/lib/ai-agent"
import { NotificationService } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action_id, decision, user_id = "manual_approval" } = body

    if (!action_id || !decision) {
      return NextResponse.json({ success: false, error: "action_id and decision are required" }, { status: 400 })
    }

    if (!["approve", "reject"].includes(decision)) {
      return NextResponse.json({ success: false, error: "decision must be 'approve' or 'reject'" }, { status: 400 })
    }

    const connection = createConnection()
    const agent = new AIAgent()
    const notificationService = new NotificationService()

    // Get the pending action
    const [actions] = await connection.execute(
      "SELECT * FROM pending_actions WHERE id = ? AND status = 'pending_approval'",
      [action_id],
    )

    if (!Array.isArray(actions) || actions.length === 0) {
      return NextResponse.json({ success: false, error: "Action not found or not pending approval" }, { status: 404 })
    }

    const action = actions[0] as any

    // Update action status
    const newStatus = decision === "approve" ? "approved" : "rejected"
    await connection.execute(
      `UPDATE pending_actions 
       SET status = ?, user_response = ?, user_id = ?, executed_at = NOW()
       WHERE id = ?`,
      [newStatus, decision, user_id, action_id],
    )

    let executionResult = null

    // If approved, execute the action
    if (decision === "approve") {
      try {
        // Get the recommendation details
        const [recommendations] = await connection.execute(
          "SELECT * FROM ai_recommendations WHERE recommendation_id = ?",
          [action.recommendation_id],
        )

        if (Array.isArray(recommendations) && recommendations.length > 0) {
          const recommendation = recommendations[0] as any

          // Execute the action based on recommendation type
          executionResult = await agent.executeRecommendation(recommendation)

          // Update action with execution result
          await connection.execute(
            `UPDATE pending_actions 
             SET status = ?, execution_result = ?
             WHERE id = ?`,
            [executionResult.success ? "completed" : "failed", JSON.stringify(executionResult), action_id],
          )
        }
      } catch (error) {
        console.error("Error executing approved action:", error)
        await connection.execute(
          `UPDATE pending_actions 
           SET status = 'failed', failure_reason = ?
           WHERE id = ?`,
          [error instanceof Error ? error.message : "Execution failed", action_id],
        )
      }
    }

    // Send confirmation notification
    await notificationService.sendNotification({
      type: "response_confirmation",
      title: `Action ${decision === "approve" ? "Approved" : "Rejected"}`,
      message: `Action ${action_id} has been ${decision}d by ${user_id}.\n\n${executionResult ? `Execution result: ${executionResult.success ? "Success" : "Failed"}` : ""}`,
      recipients: {
        telegram: ["123456789"], // Default admin chat ID
      },
      priority: "medium",
    })

    return NextResponse.json({
      success: true,
      message: `Action ${decision}d successfully`,
      action_id,
      decision,
      execution_result: executionResult,
    })
  } catch (error) {
    console.error("Error processing action approval:", error)
    return NextResponse.json({ success: false, error: "Failed to process action approval" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "pending_approval"
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    const connection = createConnection()

    const [actions] = await connection.execute(
      `SELECT pa.*, ar.title, ar.description, ar.priority, ar.farm_section
       FROM pending_actions pa
       JOIN ai_recommendations ar ON pa.recommendation_id = ar.recommendation_id
       WHERE pa.status = ?
       ORDER BY pa.created_at DESC
       LIMIT ?`,
      [status, limit],
    )

    return NextResponse.json({
      success: true,
      actions,
    })
  } catch (error) {
    console.error("Error fetching pending actions:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch pending actions" }, { status: 500 })
  }
}
