export interface ScheduledReport {
  farm_id: string
  stakeholder_type: string
  language: string
  report_type: "daily" | "weekly" | "monthly"
  schedule_time: string // HH:MM format
  is_active: boolean
}

export class ReportScheduler {
  private static instance: ReportScheduler
  private scheduledReports: Map<string, ScheduledReport> = new Map()

  static getInstance(): ReportScheduler {
    if (!ReportScheduler.instance) {
      ReportScheduler.instance = new ReportScheduler()
    }
    return ReportScheduler.instance
  }

  addScheduledReport(report: ScheduledReport): void {
    const key = `${report.farm_id}-${report.stakeholder_type}-${report.report_type}`
    this.scheduledReports.set(key, report)
  }

  removeScheduledReport(farm_id: string, stakeholder_type: string, report_type: string): void {
    const key = `${farm_id}-${stakeholder_type}-${report_type}`
    this.scheduledReports.delete(key)
  }

  getScheduledReports(): ScheduledReport[] {
    return Array.from(this.scheduledReports.values()).filter((report) => report.is_active)
  }

  async generateScheduledReports(): Promise<void> {
    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
    const currentDay = now.getDay() // 0 = Sunday, 1 = Monday, etc.
    const currentDate = now.getDate()

    for (const report of this.getScheduledReports()) {
      let shouldGenerate = false

      // Check if it's time to generate the report
      if (report.schedule_time === currentTime) {
        switch (report.report_type) {
          case "daily":
            shouldGenerate = true
            break
          case "weekly":
            shouldGenerate = currentDay === 1 // Monday
            break
          case "monthly":
            shouldGenerate = currentDate === 1 // First day of month
            break
        }
      }

      if (shouldGenerate) {
        try {
          await this.generateReport(report)
        } catch (error) {
          console.error(`Failed to generate scheduled report for farm ${report.farm_id}:`, error)
        }
      }
    }
  }

  private async generateReport(report: ScheduledReport): Promise<void> {
    const response = await fetch("/api/ai/generate-report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        farm_id: report.farm_id,
        stakeholder_type: report.stakeholder_type,
        language: report.language,
        report_type: report.report_type,
        auto_send: true,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    console.log(`Generated scheduled report for farm ${report.farm_id}:`, result.report?.id)
  }
}

// Initialize scheduler and set up interval
if (typeof window === "undefined") {
  // Server-side only
  const scheduler = ReportScheduler.getInstance()

  // Check for scheduled reports every minute
  setInterval(() => {
    scheduler.generateScheduledReports().catch(console.error)
  }, 60000)
}
