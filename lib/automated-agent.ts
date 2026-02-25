import { AIAnalysisEngine, type AIAnalysisResult } from "./ai-analysis-engine"
import { ActionManager } from "./action-manager"
import { NotificationService } from "./notifications"
import { createConnection } from "./tidb-connection"

export interface AgentConfig {
  analysis_interval_minutes: number
  critical_response_timeout_minutes: number
  high_priority_timeout_minutes: number
  enable_auto_execution: boolean
  notification_channels: ("email" | "sms" | "telegram" | "whatsapp")[]
  farm_owner_contacts: {
    email?: string
    phone?: string
    telegram_chat_id?: string
    whatsapp_number?: string
  }
}

export interface AgentStatus {
  is_running: boolean
  last_analysis: Date | null
  next_analysis: Date | null
  total_recommendations: number
  executed_actions: number
  pending_approvals: number
  system_health: "healthy" | "degraded" | "error"
  error_message?: string
}

export class AutomatedAgent {
  private analysisEngine: AIAnalysisEngine
  private actionManager: ActionManager
  private notificationService: NotificationService
  private connection: any
  private isRunning = false
  private analysisTimer: NodeJS.Timeout | null = null
  private config: AgentConfig

  constructor(config?: Partial<AgentConfig>) {
    this.analysisEngine = new AIAnalysisEngine()
    this.actionManager = new ActionManager()
    this.notificationService = new NotificationService()
    this.connection = createConnection()

    // Default configuration
    this.config = {
      analysis_interval_minutes: 15,
      critical_response_timeout_minutes: 2,
      high_priority_timeout_minutes: 30,
      enable_auto_execution: true,
      notification_channels: ["telegram", "email"],
      farm_owner_contacts: {
        email: "farm.owner@example.com",
        telegram_chat_id: "123456789",
      },
      ...config,
    }
  }

  // Start the automated agent
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log("[v0] Agent is already running")
      return
    }

    try {
      console.log("[v0] Starting automated farm agent...")
      this.isRunning = true

      // Send startup notification
      await this.notificationService.sendNotification({
        type: "system_status",
        title: "AI Farm Agent Started",
        message: `Automated farm monitoring agent is now active. Analysis interval: ${this.config.analysis_interval_minutes} minutes.`,
        recipients: {
          email: this.config.farm_owner_contacts.email ? [this.config.farm_owner_contacts.email] : [],
          telegram: this.config.farm_owner_contacts.telegram_chat_id
            ? [this.config.farm_owner_contacts.telegram_chat_id]
            : [],
        },
        priority: "medium",
      })

      // Start the analysis loop
      await this.runAnalysisLoop()

      console.log("[v0] Automated agent started successfully")
    } catch (error) {
      console.error("Error starting automated agent:", error)
      this.isRunning = false
      throw error
    }
  }

  // Stop the automated agent
  async stop(): Promise<void> {
    if (!this.isRunning) {
      console.log("[v0] Agent is not running")
      return
    }

    console.log("[v0] Stopping automated farm agent...")
    this.isRunning = false

    if (this.analysisTimer) {
      clearTimeout(this.analysisTimer)
      this.analysisTimer = null
    }

    // Send shutdown notification
    await this.notificationService.sendNotification({
      type: "system_status",
      title: "AI Farm Agent Stopped",
      message: "Automated farm monitoring agent has been stopped. Manual monitoring recommended.",
      recipients: {
        email: this.config.farm_owner_contacts.email ? [this.config.farm_owner_contacts.email] : [],
        telegram: this.config.farm_owner_contacts.telegram_chat_id
          ? [this.config.farm_owner_contacts.telegram_chat_id]
          : [],
      },
      priority: "high",
    })

    console.log("[v0] Automated agent stopped")
  }

  // Main analysis loop
  private async runAnalysisLoop(): Promise<void> {
    if (!this.isRunning) return

    try {
      console.log("[v0] Running farm analysis cycle...")

      // Perform AI analysis
      const analysisResult = await this.analysisEngine.analyzeAndRecommend()

      // Save analysis results
      await this.analysisEngine.saveAnalysisResults(analysisResult)

      // Process recommendations
      await this.processRecommendations(analysisResult)

      // Send summary notification if there are critical issues
      if (analysisResult.critical_alerts.length > 0) {
        await this.sendCriticalAlertSummary(analysisResult)
      }

      // Schedule next analysis
      const nextAnalysisMinutes = analysisResult.next_analysis_in_minutes
      console.log("[v0] Next analysis scheduled in", nextAnalysisMinutes, "minutes")

      this.analysisTimer = setTimeout(
        () => {
          this.runAnalysisLoop()
        },
        nextAnalysisMinutes * 60 * 1000,
      )
    } catch (error) {
      console.error("Error in analysis loop:", error)

      // Send error notification
      await this.notificationService.sendNotification({
        type: "system_error",
        title: "AI Agent Analysis Error",
        message: `Error occurred during farm analysis: ${error instanceof Error ? error.message : "Unknown error"}`,
        recipients: {
          email: this.config.farm_owner_contacts.email ? [this.config.farm_owner_contacts.email] : [],
          telegram: this.config.farm_owner_contacts.telegram_chat_id
            ? [this.config.farm_owner_contacts.telegram_chat_id]
            : [],
        },
        priority: "high",
      })

      // Retry after a shorter interval on error
      if (this.isRunning) {
        this.analysisTimer = setTimeout(
          () => {
            this.runAnalysisLoop()
          },
          5 * 60 * 1000,
        ) // Retry in 5 minutes
      }
    }
  }

  // Process AI recommendations and create actions
  private async processRecommendations(analysisResult: AIAnalysisResult): Promise<void> {
    console.log("[v0] Processing", analysisResult.recommendations.length, "recommendations")

    for (const recommendation of analysisResult.recommendations) {
      try {
        // Create pending action through action manager
        const action = await this.actionManager.processRecommendation(recommendation)

        console.log("[v0] Created action:", action.id, "for recommendation:", recommendation.title)

        // Log the recommendation processing
        await this.logRecommendationProcessing(recommendation, action.id)
      } catch (error) {
        console.error("Error processing recommendation:", recommendation.id, error)

        // Log the error
        await this.logRecommendationError(recommendation, error instanceof Error ? error.message : "Unknown error")
      }
    }
  }

  // Send critical alert summary
  private async sendCriticalAlertSummary(analysisResult: AIAnalysisResult): Promise<void> {
    const criticalRecommendations = analysisResult.recommendations.filter((r) => r.priority === "critical")

    let message = `🚨 CRITICAL FARM ALERTS 🚨\n\n`
    message += `Farm Health Score: ${analysisResult.overall_health_score}/100\n\n`

    if (analysisResult.critical_alerts.length > 0) {
      message += `Critical Conditions:\n`
      analysisResult.critical_alerts.forEach((alert, index) => {
        message += `${index + 1}. ${alert}\n`
      })
      message += `\n`
    }

    if (criticalRecommendations.length > 0) {
      message += `Immediate Actions Required:\n`
      criticalRecommendations.forEach((rec, index) => {
        message += `${index + 1}. ${rec.title} (${rec.farm_section})\n`
        message += `   Action: ${rec.action}\n`
        if (!rec.requires_approval) {
          message += `   ⚡ Auto-executing now\n`
        } else if (rec.auto_execute_after_minutes) {
          message += `   ⏰ Auto-execute in ${rec.auto_execute_after_minutes} minutes\n`
        }
        message += `\n`
      })
    }

    message += `Analysis Summary: ${analysisResult.summary}\n\n`
    message += `View full details in the AI Agent Dashboard.`

    await this.notificationService.sendNotification({
      type: "critical_alert_summary",
      title: "CRITICAL: Immediate Farm Attention Required",
      message,
      recipients: {
        email: this.config.farm_owner_contacts.email ? [this.config.farm_owner_contacts.email] : [],
        telegram: this.config.farm_owner_contacts.telegram_chat_id
          ? [this.config.farm_owner_contacts.telegram_chat_id]
          : [],
        sms: this.config.farm_owner_contacts.phone ? [this.config.farm_owner_contacts.phone] : [],
      },
      priority: "critical",
    })
  }

  // Handle user responses from Telegram/SMS
  async handleUserResponse(message: string, userId: string, channel: string): Promise<string> {
    try {
      // Parse user response
      const response = this.parseUserResponse(message)

      if (!response) {
        return (
          "I didn't understand your response. Please use:\n" +
          "APPROVE [action_id] - to approve an action\n" +
          "REJECT [action_id] - to reject an action\n" +
          "STATUS - to get current farm status\n" +
          "HELP - for more commands"
        )
      }

      switch (response.command) {
        case "APPROVE":
          if (response.actionId) {
            await this.actionManager.handleUserResponse({
              action_id: response.actionId,
              response: "approve",
              user_id: userId,
            })
            return `✅ Action ${response.actionId} approved and will be executed.`
          }
          return "Please specify an action ID to approve."

        case "REJECT":
          if (response.actionId) {
            await this.actionManager.handleUserResponse({
              action_id: response.actionId,
              response: "reject",
              user_id: userId,
              reason: response.reason,
            })
            return `❌ Action ${response.actionId} rejected.`
          }
          return "Please specify an action ID to reject."

        case "STATUS":
          return await this.generateStatusReport()

        case "HELP":
          return this.getHelpMessage()

        default:
          return "Unknown command. Type HELP for available commands."
      }
    } catch (error) {
      console.error("Error handling user response:", error)
      return "Sorry, there was an error processing your request. Please try again."
    }
  }

  // Parse user response from text
  private parseUserResponse(message: string): { command: string; actionId?: string; reason?: string } | null {
    const upperMessage = message.toUpperCase().trim()

    if (upperMessage === "STATUS") {
      return { command: "STATUS" }
    }

    if (upperMessage === "HELP") {
      return { command: "HELP" }
    }

    // Match APPROVE/REJECT with action ID
    const approveMatch = upperMessage.match(/APPROVE\s+([A-Z0-9-]+)/i)
    if (approveMatch) {
      return { command: "APPROVE", actionId: approveMatch[1] }
    }

    const rejectMatch = upperMessage.match(/REJECT\s+([A-Z0-9-]+)(?:\s+(.+))?/i)
    if (rejectMatch) {
      return { command: "REJECT", actionId: rejectMatch[1], reason: rejectMatch[2] }
    }

    return null
  }

  // Generate status report
  private async generateStatusReport(): Promise<string> {
    try {
      const pendingActions = await this.actionManager.getPendingActions()
      const criticalActions = pendingActions.filter((a) => a.status === "pending_approval")

      let report = `🌱 FARM STATUS REPORT\n\n`
      report += `⏰ ${new Date().toLocaleString()}\n\n`

      if (criticalActions.length > 0) {
        report += `⚠️ ${criticalActions.length} action(s) awaiting approval:\n`
        criticalActions.slice(0, 3).forEach((action, index) => {
          report += `${index + 1}. ${action.id} - Pending approval\n`
        })
        if (criticalActions.length > 3) {
          report += `... and ${criticalActions.length - 3} more\n`
        }
        report += `\n`
      } else {
        report += `✅ No pending approvals\n\n`
      }

      report += `🤖 Agent Status: ${this.isRunning ? "Active" : "Stopped"}\n`
      report += `📊 View full dashboard for detailed analysis`

      return report
    } catch (error) {
      return "Error generating status report. Please check the dashboard."
    }
  }

  // Get help message
  private getHelpMessage(): string {
    return (
      `🤖 AI FARM AGENT COMMANDS\n\n` +
      `APPROVE [action_id] - Approve a pending action\n` +
      `REJECT [action_id] [reason] - Reject a pending action\n` +
      `STATUS - Get current farm status\n` +
      `HELP - Show this help message\n\n` +
      `Example: APPROVE irrigation-critical-A1-1234567890\n\n` +
      `💡 Action IDs are provided in alert messages.`
    )
  }

  // Get current agent status
  async getStatus(): Promise<AgentStatus> {
    try {
      const pendingActions = await this.actionManager.getPendingActions()
      const actionHistory = await this.actionManager.getActionHistory(100)

      return {
        is_running: this.isRunning,
        last_analysis: null, // Would be retrieved from database
        next_analysis: this.analysisTimer
          ? new Date(Date.now() + this.config.analysis_interval_minutes * 60 * 1000)
          : null,
        total_recommendations: actionHistory.length,
        executed_actions: actionHistory.filter((a) => a.status === "completed").length,
        pending_approvals: pendingActions.filter((a) => a.status === "pending_approval").length,
        system_health: this.isRunning ? "healthy" : "degraded",
      }
    } catch (error) {
      return {
        is_running: this.isRunning,
        last_analysis: null,
        next_analysis: null,
        total_recommendations: 0,
        executed_actions: 0,
        pending_approvals: 0,
        system_health: "error",
        error_message: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  // Update agent configuration
  async updateConfig(newConfig: Partial<AgentConfig>): Promise<void> {
    this.config = { ...this.config, ...newConfig }

    // Save configuration to database
    await this.connection.execute(
      `
      INSERT INTO agent_config (config_data, updated_at) 
      VALUES (?, NOW()) 
      ON DUPLICATE KEY UPDATE config_data = VALUES(config_data), updated_at = NOW()
    `,
      [JSON.stringify(this.config)],
    )

    console.log("[v0] Agent configuration updated")
  }

  // Database logging methods
  private async logRecommendationProcessing(recommendation: any, actionId: string): Promise<void> {
    try {
      await this.connection.execute(
        `
        INSERT INTO agent_processing_log (
          recommendation_id, action_id, status, message, timestamp
        ) VALUES (?, ?, ?, ?, NOW())
      `,
        [recommendation.id, actionId, "processed", `Recommendation processed and action created`],
      )
    } catch (error) {
      console.error("Error logging recommendation processing:", error)
    }
  }

  private async logRecommendationError(recommendation: any, errorMessage: string): Promise<void> {
    try {
      await this.connection.execute(
        `
        INSERT INTO agent_processing_log (
          recommendation_id, status, message, timestamp
        ) VALUES (?, ?, ?, NOW())
      `,
        [recommendation.id, "error", `Error processing recommendation: ${errorMessage}`],
      )
    } catch (error) {
      console.error("Error logging recommendation error:", error)
    }
  }

  // Manual trigger for immediate analysis
  async triggerImmediateAnalysis(): Promise<AIAnalysisResult> {
    console.log("[v0] Triggering immediate farm analysis...")

    const analysisResult = await this.analysisEngine.analyzeAndRecommend()
    await this.processRecommendations(analysisResult)

    return analysisResult
  }
}

// Global agent instance
let globalAgent: AutomatedAgent | null = null

export function getGlobalAgent(): AutomatedAgent {
  if (!globalAgent) {
    globalAgent = new AutomatedAgent()
  }
  return globalAgent
}

export async function startGlobalAgent(config?: Partial<AgentConfig>): Promise<void> {
  const agent = getGlobalAgent()
  if (config) {
    await agent.updateConfig(config)
  }
  await agent.start()
}

export async function stopGlobalAgent(): Promise<void> {
  if (globalAgent) {
    await globalAgent.stop()
  }
}
