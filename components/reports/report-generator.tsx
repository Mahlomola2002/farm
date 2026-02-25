"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader2, FileText, Zap } from "lucide-react"
import { toast } from "sonner"

interface ReportGeneratorProps {
  farmId: string
  onReportGenerated?: (report: any) => void
}

export function ReportGenerator({ farmId, onReportGenerated }: ReportGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [formData, setFormData] = useState({
    stakeholder_type: "",
    language: "en",
    report_type: "daily",
    auto_send: false,
  })

  const handleGenerate = async () => {
    if (!formData.stakeholder_type) {
      toast.error("Please select a stakeholder type")
      return
    }

    setIsGenerating(true)
    try {
      console.log("[v0] Starting report generation with data:", { farm_id: farmId, ...formData })

      const response = await fetch("/api/ai/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          farm_id: farmId,
          ...formData,
        }),
      })

      console.log("[v0] Report generation response status:", response.status)

      const result = await response.json()
      console.log("[v0] Report generation result:", result)

      if (result.success) {
        if (result.fallback) {
          toast.success("Report generated using fallback data - some services unavailable")
        } else {
          toast.success("Report generated successfully!")
        }
        onReportGenerated?.(result.report)

        if (result.report?.id) {
          console.log("[v0] Attempting to download PDF for report ID:", result.report.id)
          try {
            const pdfResponse = await fetch(`/api/reports/${result.report.id}/pdf`)
            console.log("[v0] PDF response status:", pdfResponse.status)

            if (pdfResponse.ok) {
              const blob = await pdfResponse.blob()
              const url = URL.createObjectURL(blob)
              const a = document.createElement("a")
              a.href = url
              a.download = `report_${result.report.id}.pdf`
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
              URL.revokeObjectURL(url)
              toast.success("PDF downloaded successfully!")
            } else {
              const errorData = await pdfResponse.json()
              console.log("[v0] PDF download error:", errorData)
              toast.error("Report generated but PDF download failed")
            }
          } catch (pdfError) {
            console.error("[v0] PDF download error:", pdfError)
            toast.error("Report generated but PDF download failed")
          }
        }
      } else {
        throw new Error(result.error || "Failed to generate report")
      }

      // Reset form
      setFormData((prev) => ({ ...prev, stakeholder_type: "" }))
    } catch (error) {
      console.error("[v0] Error generating report:", error)
      toast.error(error instanceof Error ? error.message : "Failed to generate report")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          AI Report Generator
        </CardTitle>
        <CardDescription>Generate customized reports for different stakeholders using AI analysis</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="stakeholder">Stakeholder Type</Label>
            <Select
              value={formData.stakeholder_type}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, stakeholder_type: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select stakeholder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="farm_owner">Farm Owner</SelectItem>
                <SelectItem value="farm_manager">Farm Manager</SelectItem>
                <SelectItem value="worker">Farm Worker</SelectItem>
                <SelectItem value="insurer">Insurance Company</SelectItem>
                <SelectItem value="vendor">Equipment Vendor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Select
              value={formData.language}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, language: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="zu">Zulu (isiZulu)</SelectItem>
                <SelectItem value="xh">Xhosa (isiXhosa)</SelectItem>
                <SelectItem value="af">Afrikaans</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="report_type">Report Type</Label>
            <Select
              value={formData.report_type}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, report_type: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily Report</SelectItem>
                <SelectItem value="weekly">Weekly Report</SelectItem>
                <SelectItem value="monthly">Monthly Report</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="auto_send"
              checked={formData.auto_send}
              onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, auto_send: checked }))}
            />
            <Label htmlFor="auto_send">Auto-send to stakeholders</Label>
          </div>
        </div>

        <Button onClick={handleGenerate} disabled={!formData.stakeholder_type || isGenerating} className="w-full">
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Report...
            </>
          ) : (
            <>
              <FileText className="mr-2 h-4 w-4" />
              Generate AI Report
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
