import nodemailer from "nodemailer"

export interface NotificationConfig {
  email?: {
    to: string[]
    subject: string
    html: string
  }
  sms?: {
    to: string[]
    message: string
  }
  whatsapp?: {
    to: string[]
    message: string
  }
  telegram?: {
    chatIds: string[]
    message: string
  }
}

export interface NotificationRequest {
  type:
    | "action_approval_request"
    | "action_executed"
    | "action_auto_executed"
    | "response_confirmation"
    | "critical_alert_summary"
    | "system_status"
    | "system_error"
  title: string
  message: string
  recipients: {
    email?: string[]
    sms?: string[]
    telegram?: string[]
    whatsapp?: string[]
  }
  priority: "low" | "medium" | "high" | "critical"
  action_id?: string
  expires_at?: Date
}

export class NotificationService {
  private emailTransporter: nodemailer.Transporter | null = null

  constructor() {
    this.initializeEmailTransporter()
  }

  private initializeEmailTransporter() {
    if (process.env.EMAIL_SMTP_HOST && process.env.EMAIL_SMTP_USER && process.env.EMAIL_SMTP_PASS) {
      this.emailTransporter = nodemailer.createTransport({
        host: process.env.EMAIL_SMTP_HOST,
        port: Number.parseInt(process.env.EMAIL_SMTP_PORT || "587"),
        secure: process.env.EMAIL_SMTP_SECURE === "true",
        auth: {
          user: process.env.EMAIL_SMTP_USER,
          pass: process.env.EMAIL_SMTP_PASS,
        },
      })
    }
  }

  // Send email notification
  async sendEmail(to: string[], subject: string, html: string): Promise<boolean> {
    if (!this.emailTransporter) {
      console.warn("Email transporter not configured")
      return false
    }

    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_SMTP_USER,
        to: to.join(", "),
        subject,
        html,
      }

      await this.emailTransporter.sendMail(mailOptions)
      console.log(`Email sent successfully to: ${to.join(", ")}`)
      return true
    } catch (error) {
      console.error("Email sending failed:", error)
      return false
    }
  }

  // Send SMS via Twilio
  async sendSMS(to: string[], message: string): Promise<boolean> {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      console.warn("Twilio credentials not configured")
      return false
    }

    try {
      const twilio = await import("twilio")
      const client = twilio.default(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

      const promises = to.map(async (phoneNumber) => {
        return await client.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phoneNumber,
        })
      })

      await Promise.all(promises)
      console.log(`SMS sent successfully to: ${to.join(", ")}`)
      return true
    } catch (error) {
      console.error("SMS sending failed:", error)
      return false
    }
  }

  // Send WhatsApp message via Twilio
  async sendWhatsApp(to: string[], message: string): Promise<boolean> {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      console.warn("Twilio credentials not configured")
      return false
    }

    try {
      const twilio = await import("twilio")
      const client = twilio.default(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

      const promises = to.map(async (phoneNumber) => {
        return await client.messages.create({
          body: message,
          from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
          to: `whatsapp:${phoneNumber}`,
        })
      })

      await Promise.all(promises)
      console.log(`WhatsApp sent successfully to: ${to.join(", ")}`)
      return true
    } catch (error) {
      console.error("WhatsApp sending failed:", error)
      return false
    }
  }

  // Send Telegram message
  async sendTelegram(chatIds: string[], message: string): Promise<boolean> {
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.warn("Telegram bot token not configured")
      return false
    }

    console.log("[v0] Telegram Debug - Bot Token:", process.env.TELEGRAM_BOT_TOKEN ? "✅ Present" : "❌ Missing")
    console.log("[v0] Telegram Debug - Chat IDs:", chatIds)
    console.log("[v0] Telegram Debug - Message length:", message.length)

    try {
      const promises = chatIds.map(async (chatId) => {
        console.log(`[v0] Sending Telegram message to chat ID: ${chatId}`)

        const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: "Markdown",
          }),
        })

        const responseData = await response.json()
        console.log(`[v0] Telegram API response for ${chatId}:`, responseData)

        if (!response.ok) {
          console.error(`[v0] Telegram API error for ${chatId}:`, responseData)
          throw new Error(`Telegram API error: ${response.statusText} - ${JSON.stringify(responseData)}`)
        }

        return responseData
      })

      const results = await Promise.all(promises)
      console.log(`[v0] Telegram sent successfully to: ${chatIds.join(", ")}`)
      console.log("[v0] All Telegram responses:", results)
      return true
    } catch (error) {
      console.error("[v0] Telegram sending failed:", error)
      return false
    }
  }

  // Send notifications via multiple channels
  async sendNotifications(config: NotificationConfig): Promise<{
    email: boolean
    sms: boolean
    whatsapp: boolean
    telegram: boolean
  }> {
    const results = {
      email: false,
      sms: false,
      whatsapp: false,
      telegram: false,
    }

    // Send email
    if (config.email) {
      results.email = await this.sendEmail(config.email.to, config.email.subject, config.email.html)
    }

    // Send SMS
    if (config.sms) {
      results.sms = await this.sendSMS(config.sms.to, config.sms.message)
    }

    // Send WhatsApp
    if (config.whatsapp) {
      results.whatsapp = await this.sendWhatsApp(config.whatsapp.to, config.whatsapp.message)
    }

    // Send Telegram
    if (config.telegram) {
      results.telegram = await this.sendTelegram(config.telegram.chatIds, config.telegram.message)
    }

    return results
  }

  // Generate HTML email template for farm reports
  generateReportEmailHTML(reportContent: string, reportType: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>AgriSentry Farm Report</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px; }
          .header h1 { margin: 0; font-size: 28px; }
          .header p { margin: 10px 0 0 0; opacity: 0.9; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 10px; margin-bottom: 20px; }
          .alert { padding: 15px; border-radius: 5px; margin: 15px 0; }
          .alert-warning { background: #fff3cd; border-left: 4px solid #ffc107; color: #856404; }
          .alert-success { background: #d1edff; border-left: 4px solid #0ea5e9; color: #0c4a6e; }
          .alert-danger { background: #f8d7da; border-left: 4px solid #dc3545; color: #721c24; }
          .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; }
          .logo { font-size: 24px; font-weight: bold; }
          .logo .agri { color: #10b981; }
          .logo .sentri { color: #1f2937; }
          pre { background: #f1f5f9; padding: 20px; border-radius: 5px; overflow-x: auto; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">
            <span class="agri">Agri</span><span class="sentri">Sentri</span>
          </div>
          <h1>${reportType} Farm Report</h1>
          <p>AI-Powered Smart Farming Insights</p>
        </div>
        
        <div class="content">
          <pre>${reportContent}</pre>
        </div>
        
        <div class="footer">
          <p>This report was automatically generated by your AgriSentry AI Agent.</p>
          <p>For support, contact your farm management team.</p>
        </div>
      </body>
      </html>
    `
  }

  // Generate alert notification content
  generateAlertContent(
    alertType: string,
    sensorData: any,
    threshold: number,
  ): {
    subject: string
    message: string
    html: string
  } {
    const timestamp = new Date().toLocaleString()

    let subject = ""
    let message = ""
    let severity = "warning"

    switch (alertType) {
      case "low_soil_moisture":
        subject = "🚨 Low Soil Moisture Alert - AgriSentry"
        message = `ALERT: Low soil moisture detected in ${sensorData.farm_section || "farm section"}. Current level: ${sensorData.value}% (threshold: ${threshold}%). Irrigation may be needed. Time: ${timestamp}`
        severity = "danger"
        break
      case "high_temperature":
        subject = "🌡️ High Temperature Alert - AgriSentry"
        message = `ALERT: High temperature detected in ${sensorData.farm_section || "farm section"}. Current: ${sensorData.value}°C (threshold: ${threshold}°C). Cooling system activated. Time: ${timestamp}`
        severity = "warning"
        break
      case "low_temperature":
        subject = "❄️ Low Temperature Alert - AgriSentry"
        message = `ALERT: Low temperature detected in ${sensorData.farm_section || "farm section"}. Current: ${sensorData.value}°C (threshold: ${threshold}°C). Heating system activated. Time: ${timestamp}`
        severity = "warning"
        break
      default:
        subject = "⚠️ Farm Alert - AgriSentry"
        message = `Alert: ${alertType} detected. Current value: ${sensorData.value}. Time: ${timestamp}`
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 20px; }
          .alert { padding: 20px; border-radius: 10px; margin: 20px 0; }
          .alert-danger { background: #fee2e2; border: 2px solid #ef4444; color: #991b1b; }
          .alert-warning { background: #fef3c7; border: 2px solid #f59e0b; color: #92400e; }
          .details { background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 14px; margin-top: 20px; }
          .logo { font-size: 20px; font-weight: bold; }
          .logo .agri { color: white; }
          .logo .sentri { color: #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">
            <span class="agri">Agri</span><span class="sentri">Sentri</span>
          </div>
          <h2>Farm Alert Notification</h2>
        </div>
        
        <div class="alert alert-${severity}">
          <h3>${subject.replace("🚨 ", "").replace("🌡️ ", "").replace("❄️ ", "").replace("⚠️ ", "")}</h3>
          <p>${message}</p>
        </div>
        
        <div class="details">
          <h4>Alert Details:</h4>
          <ul>
            <li><strong>Sensor Type:</strong> ${sensorData.sensor_type}</li>
            <li><strong>Current Value:</strong> ${sensorData.value}${sensorData.unit || ""}</li>
            <li><strong>Threshold:</strong> ${threshold}${sensorData.unit || ""}</li>
            <li><strong>Location:</strong> ${sensorData.farm_section || "Unknown"}</li>
            <li><strong>Device ID:</strong> ${sensorData.device_id || "Unknown"}</li>
            <li><strong>Timestamp:</strong> ${timestamp}</li>
          </ul>
        </div>
        
        <div class="footer">
          <p>This alert was automatically generated by your AgriSentry AI Agent.</p>
          <p>Take appropriate action to maintain optimal farm conditions.</p>
        </div>
      </body>
      </html>
    `

    return { subject, message, html }
  }

  async sendNotification(request: NotificationRequest): Promise<boolean> {
    console.log("[v0] Sending notification:", request.type, "Priority:", request.priority)

    const results = {
      email: false,
      sms: false,
      whatsapp: false,
      telegram: false,
    }

    // Prepare notification config
    const config: NotificationConfig = {}

    // Email notification
    if (request.recipients.email && request.recipients.email.length > 0) {
      const html = this.generateNotificationHTML(request)
      config.email = {
        to: request.recipients.email,
        subject: request.title,
        html,
      }
    }

    // SMS notification
    if (request.recipients.sms && request.recipients.sms.length > 0) {
      config.sms = {
        to: request.recipients.sms,
        message: this.formatMessageForSMS(request),
      }
    }

    // WhatsApp notification
    if (request.recipients.whatsapp && request.recipients.whatsapp.length > 0) {
      config.whatsapp = {
        to: request.recipients.whatsapp,
        message: request.message,
      }
    }

    // Telegram notification
    if (request.recipients.telegram && request.recipients.telegram.length > 0) {
      config.telegram = {
        chatIds: request.recipients.telegram,
        message: request.message,
      }
    }

    // Send notifications
    const notificationResults = await this.sendNotifications(config)

    // Log results
    console.log("[v0] Notification results:", notificationResults)

    // Return true if at least one channel succeeded
    return Object.values(notificationResults).some((result) => result === true)
  }

  private generateNotificationHTML(request: NotificationRequest): string {
    const priorityColors = {
      low: "#10b981",
      medium: "#f59e0b",
      high: "#ef4444",
      critical: "#dc2626",
    }

    const priorityBgColors = {
      low: "#d1fae5",
      medium: "#fef3c7",
      high: "#fee2e2",
      critical: "#fecaca",
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${request.title}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ea580c, #f97316); color: white; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 20px; }
          .priority-badge { 
            display: inline-block; 
            padding: 4px 12px; 
            border-radius: 20px; 
            font-size: 12px; 
            font-weight: bold; 
            text-transform: uppercase;
            background: ${priorityBgColors[request.priority]};
            color: ${priorityColors[request.priority]};
            margin-bottom: 10px;
          }
          .content { background: #fffbeb; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 4px solid ${priorityColors[request.priority]}; }
          .action-buttons { text-align: center; margin: 20px 0; }
          .button { display: inline-block; padding: 12px 24px; margin: 0 10px; text-decoration: none; border-radius: 6px; font-weight: bold; }
          .button-approve { background: #10b981; color: white; }
          .button-reject { background: #ef4444; color: white; }
          .footer { text-align: center; color: #666; font-size: 14px; margin-top: 20px; }
          .logo { font-size: 20px; font-weight: bold; }
          .pre-formatted { background: #f3f4f6; padding: 15px; border-radius: 5px; white-space: pre-wrap; font-family: monospace; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🤖 AI Farm Agent</div>
          <h2>${request.title}</h2>
        </div>
        
        <div class="priority-badge">${request.priority} Priority</div>
        
        <div class="content">
          <div class="pre-formatted">${request.message}</div>
        </div>
        
        ${
          request.type === "action_approval_request" && request.action_id
            ? `
        <div class="action-buttons">
          <a href="#" class="button button-approve">✅ Approve Action</a>
          <a href="#" class="button button-reject">❌ Reject Action</a>
        </div>
        <p style="text-align: center; font-size: 12px; color: #666;">
          Action ID: ${request.action_id}
        </p>
        `
            : ""
        }
        
        ${
          request.expires_at
            ? `
        <p style="text-align: center; font-size: 14px; color: #f59e0b;">
          ⏰ This action will auto-execute at: ${request.expires_at.toLocaleString()}
        </p>
        `
            : ""
        }
        
        <div class="footer">
          <p>This notification was sent by your AI Farm Agent.</p>
          <p>For immediate assistance, check your farm dashboard.</p>
        </div>
      </body>
      </html>
    `
  }

  private formatMessageForSMS(request: NotificationRequest): string {
    let message = `[${request.priority.toUpperCase()}] ${request.title}\n\n`

    // Truncate message for SMS length limits
    const maxLength = 1500 // SMS limit consideration
    if (request.message.length > maxLength) {
      message += request.message.substring(0, maxLength - 50) + "...\n\nCheck dashboard for full details."
    } else {
      message += request.message
    }

    if (request.action_id) {
      message += `\n\nAction ID: ${request.action_id}`
    }

    return message
  }
}
