export interface ReportTemplate {
  id: string
  name: string
  stakeholder_type: string
  language: string
  sections: ReportSection[]
}

export interface ReportSection {
  id: string
  title: string
  type: "summary" | "chart" | "table" | "text" | "recommendations"
  content?: string
  data_source?: string
  chart_type?: "line" | "bar" | "pie" | "area"
  required: boolean
  order: number
}

export class ReportTemplateManager {
  private static templates: ReportTemplate[] = [
    {
      id: "farm_owner_daily",
      name: "Farm Owner Daily Report",
      stakeholder_type: "farm_owner",
      language: "en",
      sections: [
        {
          id: "executive_summary",
          title: "Executive Summary",
          type: "summary",
          required: true,
          order: 1,
        },
        {
          id: "kpi_metrics",
          title: "Key Performance Indicators",
          type: "chart",
          chart_type: "bar",
          data_source: "sensor_averages",
          required: true,
          order: 2,
        },
        {
          id: "sensor_trends",
          title: "Sensor Data Trends",
          type: "chart",
          chart_type: "line",
          data_source: "sensor_readings_24h",
          required: true,
          order: 3,
        },
        {
          id: "alerts_summary",
          title: "Active Alerts",
          type: "table",
          data_source: "active_alerts",
          required: true,
          order: 4,
        },
        {
          id: "financial_impact",
          title: "Financial Impact Analysis",
          type: "text",
          required: false,
          order: 5,
        },
        {
          id: "recommendations",
          title: "Strategic Recommendations",
          type: "recommendations",
          required: true,
          order: 6,
        },
      ],
    },
    {
      id: "worker_daily_zu",
      name: "Worker Daily Report (Zulu)",
      stakeholder_type: "worker",
      language: "zu",
      sections: [
        {
          id: "tasks_summary",
          title: "Imisebenzi Yanamuhla",
          type: "summary",
          required: true,
          order: 1,
        },
        {
          id: "priority_areas",
          title: "Izindawo Ezibalulekile",
          type: "table",
          data_source: "priority_alerts",
          required: true,
          order: 2,
        },
        {
          id: "sensor_status",
          title: "Isimo Sezinsiza",
          type: "chart",
          chart_type: "pie",
          data_source: "sensor_status",
          required: true,
          order: 3,
        },
        {
          id: "daily_tasks",
          title: "Imisebenzi Yosuku",
          type: "recommendations",
          required: true,
          order: 4,
        },
      ],
    },
    {
      id: "insurer_weekly",
      name: "Insurance Risk Assessment",
      stakeholder_type: "insurer",
      language: "en",
      sections: [
        {
          id: "risk_overview",
          title: "Risk Assessment Overview",
          type: "summary",
          required: true,
          order: 1,
        },
        {
          id: "compliance_metrics",
          title: "Compliance Metrics",
          type: "chart",
          chart_type: "bar",
          data_source: "compliance_scores",
          required: true,
          order: 2,
        },
        {
          id: "incident_analysis",
          title: "Incident Analysis",
          type: "table",
          data_source: "incidents_7d",
          required: true,
          order: 3,
        },
        {
          id: "risk_trends",
          title: "Risk Trend Analysis",
          type: "chart",
          chart_type: "area",
          data_source: "risk_scores_7d",
          required: true,
          order: 4,
        },
        {
          id: "mitigation_recommendations",
          title: "Risk Mitigation Recommendations",
          type: "recommendations",
          required: true,
          order: 5,
        },
      ],
    },
    {
      id: "vendor_technical",
      name: "Technical System Report",
      stakeholder_type: "vendor",
      language: "en",
      sections: [
        {
          id: "system_health",
          title: "System Health Overview",
          type: "summary",
          required: true,
          order: 1,
        },
        {
          id: "device_performance",
          title: "Device Performance Metrics",
          type: "chart",
          chart_type: "line",
          data_source: "device_uptime",
          required: true,
          order: 2,
        },
        {
          id: "maintenance_schedule",
          title: "Maintenance Schedule",
          type: "table",
          data_source: "maintenance_due",
          required: true,
          order: 3,
        },
        {
          id: "data_quality",
          title: "Data Quality Analysis",
          type: "chart",
          chart_type: "bar",
          data_source: "data_quality_scores",
          required: true,
          order: 4,
        },
        {
          id: "technical_recommendations",
          title: "Technical Recommendations",
          type: "recommendations",
          required: true,
          order: 5,
        },
      ],
    },
  ]

  static getTemplate(stakeholder_type: string, language = "en"): ReportTemplate | null {
    return (
      this.templates.find((t) => t.stakeholder_type === stakeholder_type && t.language === language) ||
      this.templates.find((t) => t.stakeholder_type === stakeholder_type && t.language === "en") ||
      null
    )
  }

  static getAllTemplates(): ReportTemplate[] {
    return this.templates
  }

  static getTemplatesByStakeholder(stakeholder_type: string): ReportTemplate[] {
    return this.templates.filter((t) => t.stakeholder_type === stakeholder_type)
  }

  static addCustomTemplate(template: ReportTemplate): void {
    this.templates.push(template)
  }

  static updateTemplate(templateId: string, updates: Partial<ReportTemplate>): boolean {
    const index = this.templates.findIndex((t) => t.id === templateId)
    if (index !== -1) {
      this.templates[index] = { ...this.templates[index], ...updates }
      return true
    }
    return false
  }

  static deleteTemplate(templateId: string): boolean {
    const index = this.templates.findIndex((t) => t.id === templateId)
    if (index !== -1) {
      this.templates.splice(index, 1)
      return true
    }
    return false
  }
}
