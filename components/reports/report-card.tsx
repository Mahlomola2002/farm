"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, Download, Eye, Clock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface ReportCardProps {
  report: {
    id: string
    title: string
    report_type: string
    stakeholder_type: string
    language: string
    priority: string
    generated_at: string
    sent_at?: string
    read_at?: string
  }
  onView?: (reportId: string) => void
  onDownload?: (reportId: string) => void
}

export function ReportCard({ report, onView, onDownload }: ReportCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "destructive"
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      default:
        return "outline"
    }
  }

  const getStakeholderLabel = (type: string) => {
    switch (type) {
      case "farm_owner":
        return "Farm Owner"
      case "farm_manager":
        return "Farm Manager"
      case "worker":
        return "Farm Worker"
      case "insurer":
        return "Insurance"
      case "vendor":
        return "Vendor"
      default:
        return type
    }
  }

  const getLanguageLabel = (lang: string) => {
    switch (lang) {
      case "zu":
        return "Zulu"
      case "xh":
        return "Xhosa"
      case "af":
        return "Afrikaans"
      default:
        return "English"
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg">{report.title}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <span>{getStakeholderLabel(report.stakeholder_type)}</span>
                <span>•</span>
                <span>{getLanguageLabel(report.language)}</span>
                <span>•</span>
                <span className="capitalize">{report.report_type}</span>
              </CardDescription>
            </div>
          </div>
          <Badge variant={getPriorityColor(report.priority)} className="capitalize">
            {report.priority}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Generated {formatDistanceToNow(new Date(report.generated_at), { addSuffix: true })}</span>
            </div>
            {report.sent_at && (
              <Badge variant="outline" className="text-xs">
                Sent
              </Badge>
            )}
            {report.read_at && (
              <Badge variant="outline" className="text-xs">
                Read
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onView?.(report.id)}>
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            <Button variant="outline" size="sm" onClick={() => onDownload?.(report.id)}>
              <Download className="h-4 w-4 mr-1" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
