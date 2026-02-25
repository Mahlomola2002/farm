"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Bot, Activity, FileText, Zap, CheckCircle, AlertTriangle, Clock, Droplets, Fan, Flame } from "lucide-react"
import { toast } from "sonner"

interface ActionLog {
  id: number
  action_type: string
  trigger_condition: string
  target_device?: string
  farm_section?: string
  status: "pending" | "executing" | "completed" | "failed"
  result_message?: string
  timestamp: string
}

interface AIAgentPanelProps {
  farmSection?: string
}

export function AIAgentPanel({ farmSection }: AIAgentPanelProps) {
  const [recentActions, setRecentActions] = useState<ActionLog[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [lastAnalysis, setLastAnalysis] = useState<Date | null>(null)

  // Fetch recent AI agent actions
  const fetchRecentActions = async () => {
    try {
      const response = await fetch("/api/agent/analyze")
      if (response.ok) {
        const data = await response.json()
        setRecentActions(data.actions || [])
      }
    } catch (error) {
      console.error("Failed to fetch recent actions:", error)
    }
  }

  // Run AI analysis
  const runAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      const response = await fetch("/api/agent/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farm_section: farmSection }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success(`Analysis complete! ${data.actions?.length || 0} actions triggered.`)
        setLastAnalysis(new Date())
        await fetchRecentActions()
      } else {
        toast.error("Analysis failed. Please try again.")
      }
    } catch (error) {
      console.error("Analysis error:", error)
      toast.error("Analysis failed. Please try again.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Generate report
  const generateReport = async () => {
    setIsGeneratingReport(true)
    try {
      const response = await fetch("/api/agent/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportType: "daily",
          periodHours: 24,
          sendNotifications: false,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success("Report generated successfully!")

        // Create and download the report
        const blob = new Blob([data.reportContent], { type: "text/plain" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `farm-report-${new Date().toISOString().split("T")[0]}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      } else {
        toast.error("Report generation failed. Please try again.")
      }
    } catch (error) {
      console.error("Report generation error:", error)
      toast.error("Report generation failed. Please try again.")
    } finally {
      setIsGeneratingReport(false)
    }
  }

  // Load initial data
  useEffect(() => {
    fetchRecentActions()
  }, [])

  const getActionIcon = (actionType: string) => {
    if (actionType.includes("irrigation")) return <Droplets className="h-4 w-4 text-blue-500" />
    if (actionType.includes("heating")) return <Flame className="h-4 w-4 text-red-500" />
    if (actionType.includes("cooling")) return <Fan className="h-4 w-4 text-cyan-500" />
    return <Activity className="h-4 w-4 text-gray-500" />
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "executing":
        return <Clock className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Completed
          </Badge>
        )
      case "failed":
        return <Badge variant="destructive">Failed</Badge>
      case "executing":
        return <Badge variant="secondary">Executing</Badge>
      default:
        return <Badge variant="outline">Pending</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>AI Agent Control</CardTitle>
              <CardDescription>Automated farm management and reporting</CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={runAnalysis} disabled={isAnalyzing} size="sm" variant="outline">
              <Zap className="h-4 w-4 mr-1" />
              {isAnalyzing ? "Analyzing..." : "Run Analysis"}
            </Button>
            <Button onClick={generateReport} disabled={isGeneratingReport} size="sm">
              <FileText className="h-4 w-4 mr-1" />
              {isGeneratingReport ? "Generating..." : "Generate Report"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Agent Status */}
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium">Agent Status: Active</span>
          </div>
          {lastAnalysis && (
            <span className="text-xs text-muted-foreground">Last analysis: {lastAnalysis.toLocaleTimeString()}</span>
          )}
        </div>

        <Separator />

        {/* Recent Actions */}
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Recent AI Actions ({recentActions.length})
          </h4>

          {recentActions.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              <Bot className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent actions</p>
              <p className="text-xs">Run analysis to see AI-triggered actions</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {recentActions.slice(0, 5).map((action) => (
                <div key={action.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mt-0.5">
                    {getActionIcon(action.action_type)}
                    {getStatusIcon(action.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium truncate">
                        {action.action_type.replace(/_/g, " ").toUpperCase()}
                      </p>
                      {getStatusBadge(action.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{action.trigger_condition}</p>
                    {action.target_device && (
                      <p className="text-xs text-muted-foreground">
                        Device: {action.target_device} • Section: {action.farm_section}
                      </p>
                    )}
                    {action.result_message && <p className="text-xs text-green-600 mt-1">{action.result_message}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{new Date(action.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <Separator />
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-green-600">
              {recentActions.filter((a) => a.status === "completed").length}
            </p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-600">
              {recentActions.filter((a) => a.status === "executing").length}
            </p>
            <p className="text-xs text-muted-foreground">Executing</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-red-600">
              {recentActions.filter((a) => a.status === "failed").length}
            </p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
