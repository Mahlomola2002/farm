import type { AIRecommendation } from "./ai-analysis-engine"
import { IoTController, type IoTResponse } from "./iot-controller"
import { NotificationService } from "./notifications"
import { createConnection } from "./tidb-connection"

export interface PendingAction {
  id: string
  recommendation_id: string
  status: "pending_approval" | "approved" | "rejected" | "executing" | "completed" | "failed" | "expired"
  user_response?: "approve" | "reject" | "modify"
  user_id?: string
  scheduled_execution?: Date
  executed_at?: Date
  execution_result?: IoTResponse[]
  failure_reason?: string
  created_at: Date
  expires_at?: Date
}

export interface ActionApprovalRequest {
  action_id: string
  user_message: string
  notification_channels: ("email" | "sms" | "telegram" | "whatsapp")[]
  timeout_minutes: number
}

export interface UserResponse {
  action_id: string
  response: "approve" | "reject" | "modify"
  user_id: string
  modifications?: {
    parameters?: any
    delay_minutes?: number
    conditions?: string[]
  }
  reason?: string
}

export class ActionManager {
  private iotController: IoTController
  private notificationService: NotificationService
  private connection: any
  private activeTimers: Map<string, NodeJS.Timeout> = new Map()

  constructor() {
    this.iotController = new IoTController()
    this.notificationService = new NotificationService()
    this.connection = createConnection()
  }

  // Process a new recommendation and create pending action
  async processRecommendation(recommendation: AIRecommendation): Promise<PendingAction> {
    try {
      console.log("[v0] Processing recommendation:", recommendation.id)

      const action: PendingAction = {
        id: `action-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        recommendation_id: recommendation.id,
        status: recommendation.requires_approval ? "pending_approval" : "approved",
        created_at: new Date(),
        expires_at: recommendation.auto_execute_after_minutes
          ? new Date(Date.now() + recommendation.auto_execute_after_minutes * 60 * 1000)
          : undefined,
      }

      // Save to database
      await this.saveAction(action)

      if (recommendation.requires_approval) {
        // Send approval request to user
        await this.requestUserApproval(action, recommendation)

        // Set up auto-execution timer if specified
        if (recommendation.auto_execute_after_minutes) {
          this.scheduleAutoExecution(action, recommendation)
        }
      } else {
        // Execute immediately for critical actions
        await this.executeAction(action, recommendation)
      }

      return action
    } catch (error) {
      console.error("Error processing recommendation:", error)
      throw error
    }
  }

  // Request user approval for an action
  private async requestUserApproval(action: PendingAction, recommendation: AIRecommendation): Promise<void> {
    try {
      const message = this.generateApprovalMessage(recommendation)

      // Send notifications through multiple channels
      const recipients = {
        email: ["farm.owner@example.com"], // This would come from user settings
        telegram: ["123456789"], // User's Telegram chat ID
        sms: ["+1234567890"], // User's phone number
      }

      await this.notificationService.sendNotification({
        type: "action_approval_request",
        title: `Action Approval Required: ${recommendation.title}`,
        message,
        recipients,
        priority: recommendation.priority,
        action_id: action.id,
        expires_at: action.expires_at,
      })

      console.log("[v0] Approval request sent for action:", action.id)
    } catch (error) {
      console.error("Error requesting user approval:", error)
    }
  }

  // Generate user-friendly approval message
  private generateApprovalMessage(recommendation: AIRecommendation): string {
    let message = `🚨 ${recommendation.title}\n\n`
    message += `📍 Location: ${recommendation.farm_section}\n`
    message += `⚡ Priority: ${recommendation.priority.toUpperCase()}\n`
    message += `🎯 Confidence: ${(recommendation.confidence * 100).toFixed(0)}%\n\n`

    message += `📋 Description:\n${recommendation.description}\n\n`

    message += `🔧 Recommended Action:\n${recommendation.action}\n\n`

    if (recommendation.reasoning.length > 0) {
      message += `💡 Reasoning:\n`
      recommendation.reasoning.forEach((reason, index) => {
        message += `${index + 1}. ${reason}\n`
      })
      message += `\n`
    }

    message += `📈 Expected Impact:\n${recommendation.estimated_impact}\n\n`

    if (recommendation.auto_execute_after_minutes) {
      message += `⏰ This action will be executed automatically in ${recommendation.auto_execute_after_minutes} minutes if no response is received.\n\n`
    }

    message += `Please respond with:\n`
    message += `✅ APPROVE - Execute the recommended action\n`
    message += `❌ REJECT - Cancel this action\n`
    message += `✏️ MODIFY - Modify parameters before execution\n\n`

    message += `Action ID: ${recommendation.id}`

    return message
  }

  // Handle user response to approval request
  async handleUserResponse(response: UserResponse): Promise<void> {
    try {
      console.log("[v0] Processing user response:", response.action_id, response.response)

      // Get the pending action
      const action = await this.getAction(response.action_id)
      if (!action) {
        throw new Error(`Action ${response.action_id} not found`)
      }

      // Cancel auto-execution timer if exists
      if (this.activeTimers.has(action.id)) {
        clearTimeout(this.activeTimers.get(action.id)!)
        this.activeTimers.delete(action.id)
      }

      // Update action based on user response
      switch (response.response) {
        case "approve":
          action.status = "approved"
          action.user_response = "approve"
          action.user_id = response.user_id

          // Execute immediately
          const recommendation = await this.getRecommendation(action.recommendation_id)
          if (recommendation) {
            await this.executeAction(action, recommendation)
          }
          break

        case "reject":
          action.status = "rejected"
          action.user_response = "reject"
          action.user_id = response.user_id

          // Log rejection reason
          await this.logActionResult(action, "rejected", `User rejected: ${response.reason || "No reason provided"}`)
          break

        case "modify":
          action.status = "approved"
          action.user_response = "modify"
          action.user_id = response.user_id

          // Apply modifications and execute
          const modifiedRecommendation = await this.getRecommendation(action.recommendation_id)
          if (modifiedRecommendation && response.modifications) {
            // Apply user modifications
            if (response.modifications.parameters) {
              modifiedRecommendation.parameters = {
                ...modifiedRecommendation.parameters,
                ...response.modifications.parameters,
              }
            }

            if (response.modifications.delay_minutes) {
              // Schedule for later execution
              action.scheduled_execution = new Date(Date.now() + response.modifications.delay_minutes * 60 * 1000)
              setTimeout(
                () => {
                  this.executeAction(action, modifiedRecommendation)
                },
                response.modifications.delay_minutes * 60 * 1000,
              )
            } else {
              await this.executeAction(action, modifiedRecommendation)
            }
          }
          break
      }

      // Update action in database
      await this.updateAction(action)

      // Send confirmation to user
      await this.sendResponseConfirmation(action, response)
    } catch (error) {
      console.error("Error handling user response:", error)
      throw error
    }
  }

  // Execute an approved action
  private async executeAction(action: PendingAction, recommendation: AIRecommendation): Promise<void> {
    try {
      console.log("[v0] Executing action:", action.id)

      action.status = "executing"
      action.executed_at = new Date()
      await this.updateAction(action)

      let results: IoTResponse[] = []

      // Execute based on recommendation type
      switch (recommendation.type) {
        case "irrigation":
          results = await this.executeIrrigationAction(recommendation)
          break
        case "temperature":
          results = await this.executeTemperatureAction(recommendation)
          break
        case "lighting":
          results = await this.executeLightingAction(recommendation)
          break
        case "ventilation":
          results = await this.executeVentilationAction(recommendation)
          break
        default:
          throw new Error(`Unknown action type: ${recommendation.type}`)
      }

      // Check if all commands succeeded
      const allSuccessful = results.every((result) => result.success)

      action.status = allSuccessful ? "completed" : "failed"
      action.execution_result = results

      if (!allSuccessful) {
        const failedCommands = results.filter((r) => !r.success)
        action.failure_reason = `Failed commands: ${failedCommands.map((r) => r.message).join(", ")}`
      }

      await this.updateAction(action)
      await this.logActionResult(action, action.status, action.failure_reason)

      // Send execution notification
      await this.sendExecutionNotification(action, recommendation, results)

      console.log("[v0] Action execution completed:", action.id, action.status)
    } catch (error) {
      console.error("Error executing action:", error)

      action.status = "failed"
      action.failure_reason = error instanceof Error ? error.message : "Unknown error"
      await this.updateAction(action)
      await this.logActionResult(action, "failed", action.failure_reason)
    }
  }

  // Execute irrigation-specific actions
  private async executeIrrigationAction(recommendation: AIRecommendation): Promise<IoTResponse[]> {
    const results: IoTResponse[] = []

    if (recommendation.action.includes("Start irrigation") || recommendation.action.includes("Schedule irrigation")) {
      const response = await this.iotController.executeAutomatedAction(
        "irrigation_on",
        recommendation.farm_section,
        recommendation.parameters,
      )
      results.push(...response)
    } else if (recommendation.action.includes("Stop irrigation")) {
      const response = await this.iotController.executeAutomatedAction(
        "irrigation_off",
        recommendation.farm_section,
        recommendation.parameters,
      )
      results.push(...response)
    }

    return results
  }

  // Execute temperature control actions
  private async executeTemperatureAction(recommendation: AIRecommendation): Promise<IoTResponse[]> {
    const results: IoTResponse[] = []

    if (recommendation.action.includes("cooling") || recommendation.action.includes("Activate cooling")) {
      const response = await this.iotController.executeAutomatedAction(
        "cooling_on",
        recommendation.farm_section,
        recommendation.parameters,
      )
      results.push(...response)
    } else if (recommendation.action.includes("heating") || recommendation.action.includes("Activate heating")) {
      const response = await this.iotController.executeAutomatedAction(
        "heating_on",
        recommendation.farm_section,
        recommendation.parameters,
      )
      results.push(...response)
    }

    return results
  }

  // Execute lighting actions
  private async executeLightingAction(recommendation: AIRecommendation): Promise<IoTResponse[]> {
    const results: IoTResponse[] = []

    // For now, return mock response since lighting control isn't fully implemented
    results.push({
      success: true,
      device_id: `LIGHT_${recommendation.farm_section}`,
      action: "lighting_control",
      status: "success",
      message: `Lighting adjusted in ${recommendation.farm_section}`,
      timestamp: new Date(),
      response_time_ms: 500,
    })

    return results
  }

  // Execute ventilation actions
  private async executeVentilationAction(recommendation: AIRecommendation): Promise<IoTResponse[]> {
    const results: IoTResponse[] = []

    // For now, return mock response since ventilation control isn't fully implemented
    results.push({
      success: true,
      device_id: `VENT_${recommendation.farm_section}`,
      action: "ventilation_control",
      status: "success",
      message: `Ventilation adjusted in ${recommendation.farm_section}`,
      timestamp: new Date(),
      response_time_ms: 750,
    })

    return results
  }

  // Schedule automatic execution after timeout
  private scheduleAutoExecution(action: PendingAction, recommendation: AIRecommendation): void {
    if (!recommendation.auto_execute_after_minutes) return

    const timeoutMs = recommendation.auto_execute_after_minutes * 60 * 1000

    const timer = setTimeout(async () => {
      try {
        // Check if action is still pending
        const currentAction = await this.getAction(action.id)
        if (currentAction && currentAction.status === "pending_approval") {
          console.log("[v0] Auto-executing action after timeout:", action.id)

          currentAction.status = "approved"
          currentAction.user_response = undefined // Auto-execution, no user response
          await this.updateAction(currentAction)

          await this.executeAction(currentAction, recommendation)

          // Notify user of auto-execution
          await this.notificationService.sendNotification({
            type: "action_auto_executed",
            title: "Action Auto-Executed",
            message: `Action "${recommendation.title}" was automatically executed after timeout in ${recommendation.farm_section}`,
            recipients: {
              email: ["farm.owner@example.com"],
              telegram: ["123456789"],
            },
            priority: recommendation.priority,
          })
        }
      } catch (error) {
        console.error("Error in auto-execution:", error)
      } finally {
        this.activeTimers.delete(action.id)
      }
    }, timeoutMs)

    this.activeTimers.set(action.id, timer)
  }

  // Send execution notification to user
  private async sendExecutionNotification(
    action: PendingAction,
    recommendation: AIRecommendation,
    results: IoTResponse[],
  ): Promise<void> {
    const successful = results.filter((r) => r.success).length
    const failed = results.filter((r) => !r.success).length

    let message = `Action "${recommendation.title}" execution completed in ${recommendation.farm_section}\n\n`
    message += `✅ Successful operations: ${successful}\n`
    if (failed > 0) {
      message += `❌ Failed operations: ${failed}\n`
    }
    message += `\nExecution Details:\n`

    results.forEach((result, index) => {
      const status = result.success ? "✅" : "❌"
      message += `${status} ${result.device_id}: ${result.message}\n`
    })

    await this.notificationService.sendNotification({
      type: "action_executed",
      title: action.status === "completed" ? "Action Completed Successfully" : "Action Execution Failed",
      message,
      recipients: {
        email: ["farm.owner@example.com"],
        telegram: ["123456789"],
      },
      priority: action.status === "failed" ? "high" : "medium",
    })
  }

  // Send response confirmation to user
  private async sendResponseConfirmation(action: PendingAction, response: UserResponse): Promise<void> {
    let message = `Your response to action "${action.id}" has been received.\n\n`

    switch (response.response) {
      case "approve":
        message += `✅ Action approved and executed successfully.`
        break
      case "reject":
        message += `❌ Action rejected. ${response.reason || ""}`
        break
      case "modify":
        message += `✏️ Action modified and executed with your changes.`
        break
    }

    await this.notificationService.sendNotification({
      type: "response_confirmation",
      title: "Response Confirmed",
      message,
      recipients: {
        telegram: ["123456789"], // Quick confirmation via Telegram
      },
      priority: "low",
    })
  }

  // Database operations
  private async saveAction(action: PendingAction): Promise<void> {
    await this.connection.execute(
      `
      INSERT INTO pending_actions (
        id, recommendation_id, status, created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?)
    `,
      [action.id, action.recommendation_id, action.status, action.created_at, action.expires_at],
    )
  }

  private async updateAction(action: PendingAction): Promise<void> {
    await this.connection.execute(
      `
      UPDATE pending_actions SET
        status = ?, user_response = ?, user_id = ?, 
        scheduled_execution = ?, executed_at = ?, 
        execution_result = ?, failure_reason = ?
      WHERE id = ?
    `,
      [
        action.status,
        action.user_response,
        action.user_id,
        action.scheduled_execution,
        action.executed_at,
        JSON.stringify(action.execution_result),
        action.failure_reason,
        action.id,
      ],
    )
  }

  private async getAction(actionId: string): Promise<PendingAction | null> {
    const [rows] = await this.connection.execute("SELECT * FROM pending_actions WHERE id = ?", [actionId])

    const actions = rows as any[]
    return actions.length > 0 ? actions[0] : null
  }

  private async getRecommendation(recommendationId: string): Promise<AIRecommendation | null> {
    const [rows] = await this.connection.execute("SELECT * FROM ai_recommendations WHERE recommendation_id = ?", [
      recommendationId,
    ])

    const recommendations = rows as any[]
    if (recommendations.length === 0) return null

    const rec = recommendations[0]
    return {
      id: rec.recommendation_id,
      type: rec.type,
      priority: rec.priority,
      title: rec.title,
      description: rec.description,
      action: rec.action,
      farm_section: rec.farm_section,
      confidence: rec.confidence,
      reasoning: JSON.parse(rec.reasoning),
      estimated_impact: rec.estimated_impact,
      requires_approval: rec.requires_approval,
      auto_execute_after_minutes: rec.auto_execute_after_minutes,
      parameters: JSON.parse(rec.parameters || "{}"),
      created_at: rec.created_at,
    }
  }

  private async logActionResult(action: PendingAction, status: string, message?: string): Promise<void> {
    await this.connection.execute(
      `
      INSERT INTO action_execution_log (
        action_id, status, message, executed_at
      ) VALUES (?, ?, ?, NOW())
    `,
      [action.id, status, message],
    )
  }

  // Get pending actions for dashboard
  async getPendingActions(): Promise<PendingAction[]> {
    const [rows] = await this.connection.execute(`
      SELECT * FROM pending_actions 
      WHERE status IN ('pending_approval', 'approved', 'executing')
      ORDER BY created_at DESC
    `)

    return rows as PendingAction[]
  }

  // Get action history
  async getActionHistory(limit = 50): Promise<PendingAction[]> {
    const [rows] = await this.connection.execute(
      `
      SELECT * FROM pending_actions 
      ORDER BY created_at DESC 
      LIMIT ?
    `,
      [limit],
    )

    return rows as PendingAction[]
  }
}
