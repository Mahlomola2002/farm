"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { FileText, Eye, Clock, Search, RefreshCw, Send } from "lucide-react"
import { ReportCard } from "./report-card"
import { ReportGenerator } from "./report-generator"
import { toast } from "sonner"

interface Report {
  id: string
  title: string
  report_type: string
  stakeholder_type: string
  language: string
  priority: string
  generated_at: string
  sent_at?: string
  read_at?: string
  content?: string
  recommendations?: string
}

interface ReportStats {
  total: number
  sent: number
  read: number
  pending: number
  by_type: Record<string, number>
  by_stakeholder: Record<string, number>
}

interface ReportDashboardProps {
  farmId: string
}

export function ReportDashboard({ farmId }: ReportDashboardProps) {
  const [reports, setReports] = useState<Report[]>([])
  const [stats, setStats] = useState<ReportStats>({
    total: 0,
    sent: 0,
    read: 0,
    pending: 0,
    by_type: {},
    by_stakeholder: {},
  })
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    type: "all",
    stakeholder: "all",
    status: "all",
    search: "",
  })
  const [selectedReports, setSelectedReports] = useState<string[]>([])

  // Fetch reports and calculate stats
  const fetchReports = async (bustCache = false) => {
    try {
      const url = bustCache ? `/api/agent/report?limit=50&t=${Date.now()}` : `/api/agent/report?limit=50`
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        const reportsList = data.reports || []
        setReports(reportsList)

        // Calculate stats
        const newStats: ReportStats = {
          total: reportsList.length,
          sent: reportsList.filter((r: Report) => r.sent_at).length,
          read: reportsList.filter((r: Report) => r.read_at).length,
          pending: reportsList.filter((r: Report) => !r.sent_at).length,
          by_type: {},
          by_stakeholder: {},
        }

        // Group by type and stakeholder
        reportsList.forEach((report: Report) => {
          newStats.by_type[report.report_type] = (newStats.by_type[report.report_type] || 0) + 1
          newStats.by_stakeholder[report.stakeholder_type] = (newStats.by_stakeholder[report.stakeholder_type] || 0) + 1
        })

        setStats(newStats)
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error)
      toast.error("Failed to load reports")
    } finally {
      setIsLoading(false)
    }
  }

  // Generate bulk reports
  const generateBulkReports = async () => {
    const stakeholders = ["farm_owner", "farm_manager", "worker", "insurer", "vendor"]
    const reportType = "daily"

    try {
      const promises = stakeholders.map((stakeholder) =>
        fetch("/api/ai/generate-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            farm_id: farmId,
            stakeholder_type: stakeholder,
            language: "en",
            report_type: reportType,
            auto_send: false,
          }),
        }),
      )

      const results = await Promise.all(promises)
      const successful = results.filter((r) => r.ok).length

      toast.success(`Generated ${successful} reports successfully`)
      await fetchReports()
    } catch (error) {
      console.error("Bulk report generation failed:", error)
      toast.error("Failed to generate bulk reports")
    }
  }

  // Send selected reports
  const sendSelectedReports = async () => {
    if (selectedReports.length === 0) {
      toast.error("No reports selected")
      return
    }

    try {
      // In a real implementation, this would send the reports via email/notifications
      toast.success(`Sent ${selectedReports.length} reports`)
      setSelectedReports([])
      await fetchReports()
    } catch (error) {
      console.error("Failed to send reports:", error)
      toast.error("Failed to send reports")
    }
  }

  // Filter reports based on current filters
  const filteredReports = reports.filter((report) => {
    if (filters.type !== "all" && report.report_type !== filters.type) return false
    if (filters.stakeholder !== "all" && report.stakeholder_type !== filters.stakeholder) return false
    if (filters.status !== "all") {
      if (filters.status === "sent" && !report.sent_at) return false
      if (filters.status === "pending" && report.sent_at) return false
      if (filters.status === "read" && !report.read_at) return false
    }
    if (filters.search && !report.title.toLowerCase().includes(filters.search.toLowerCase())) return false
    return true
  })

  useEffect(() => {
    fetchReports()
    // Refresh every 5 minutes
    const interval = setInterval(() => fetchReports(), 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const handleViewReport = (reportId: string) => {
    const report = reports.find((r) => r.id === reportId)
    if (report) {
      // In a real app, this would open a modal or navigate to detailed view
      alert(`Viewing report: ${report.title}`)
    }
  }

  const handleDownloadReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/pdf`)
      if (response.ok) {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `report_${reportId}.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        toast.success("Report downloaded successfully")
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || "Failed to download report")
      }
    } catch (error) {
      console.error("Download error:", error)
      toast.error("Failed to download report")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sent Reports</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.sent}</div>
            <div className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.sent / stats.total) * 100) : 0}% delivery rate
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Read Reports</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.read}</div>
            <div className="text-xs text-muted-foreground">
              {stats.sent > 0 ? Math.round((stats.read / stats.sent) * 100) : 0}% read rate
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">Awaiting delivery</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">All Reports</TabsTrigger>
          <TabsTrigger value="generate">Generate New</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-4">
          {/* Filters and Actions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Report Management</CardTitle>
                  <CardDescription>Filter, search, and manage your farm reports</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={generateBulkReports} variant="outline">
                    <FileText className="h-4 w-4 mr-1" />
                    Generate All
                  </Button>
                  <Button onClick={sendSelectedReports} disabled={selectedReports.length === 0}>
                    <Send className="h-4 w-4 mr-1" />
                    Send Selected ({selectedReports.length})
                  </Button>
                  <Button onClick={fetchReports} variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search reports..."
                      className="pl-8"
                      value={filters.search}
                      onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="type">Report Type</Label>
                  <Select
                    value={filters.type}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="stakeholder">Stakeholder</Label>
                  <Select
                    value={filters.stakeholder}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, stakeholder: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Stakeholders</SelectItem>
                      <SelectItem value="farm_owner">Farm Owner</SelectItem>
                      <SelectItem value="farm_manager">Farm Manager</SelectItem>
                      <SelectItem value="worker">Worker</SelectItem>
                      <SelectItem value="insurer">Insurer</SelectItem>
                      <SelectItem value="vendor">Vendor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="text-sm text-muted-foreground mb-4">
                Showing {filteredReports.length} of {reports.length} reports
              </div>
            </CardContent>
          </Card>

          {/* Reports List */}
          <div className="space-y-4">
            {filteredReports.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No reports found</h3>
                  <p className="text-muted-foreground mb-4">
                    {reports.length === 0 ? "Generate your first report to get started" : "Try adjusting your filters"}
                  </p>
                  {reports.length === 0 && (
                    <Button onClick={generateBulkReports}>
                      <FileText className="h-4 w-4 mr-1" />
                      Generate Reports
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredReports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  onView={handleViewReport}
                  onDownload={handleDownloadReport}
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="generate">
          <ReportGenerator
            farmId={farmId}
            onReportGenerated={(report) => {
              toast.success("Report generated successfully!")
              setReports((prev) => [report, ...prev])
              setStats((prev) => ({
                ...prev,
                total: prev.total + 1,
                pending: prev.pending + 1,
                by_type: {
                  ...prev.by_type,
                  [report.report_type]: (prev.by_type[report.report_type] || 0) + 1,
                },
                by_stakeholder: {
                  ...prev.by_stakeholder,
                  [report.stakeholder_type]: (prev.by_stakeholder[report.stakeholder_type] || 0) + 1,
                },
              }))
              // Refresh after delay to ensure database consistency
              setTimeout(() => {
                fetchReports(true)
              }, 2000)
            }}
          />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Reports by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(stats.by_type).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <span className="capitalize">{type}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={(count / stats.total) * 100} className="w-20" />
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reports by Stakeholder</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(stats.by_stakeholder).map(([stakeholder, count]) => (
                    <div key={stakeholder} className="flex items-center justify-between">
                      <span className="capitalize">{stakeholder.replace("_", " ")}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={(count / stats.total) * 100} className="w-20" />
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Report Settings</CardTitle>
              <CardDescription>Configure automatic report generation and delivery</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto-daily">Auto-generate daily reports</Label>
                    <p className="text-sm text-muted-foreground">Automatically generate daily reports at 6:00 AM</p>
                  </div>
                  <Switch id="auto-daily" />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto-weekly">Auto-generate weekly reports</Label>
                    <p className="text-sm text-muted-foreground">Automatically generate weekly reports on Mondays</p>
                  </div>
                  <Switch id="auto-weekly" />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto-send">Auto-send reports</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically send reports to stakeholders via email
                    </p>
                  </div>
                  <Switch id="auto-send" />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Default Languages</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="owner-lang">Farm Owner</Label>
                    <Select defaultValue="en">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="af">Afrikaans</SelectItem>
                        <SelectItem value="zu">Zulu</SelectItem>
                        <SelectItem value="xh">Xhosa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="worker-lang">Workers</Label>
                    <Select defaultValue="zu">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="af">Afrikaans</SelectItem>
                        <SelectItem value="zu">Zulu</SelectItem>
                        <SelectItem value="xh">Xhosa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
