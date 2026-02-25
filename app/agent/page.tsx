"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from "@/components/ui/use-toast"
import {
  Brain,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Droplets,
  Thermometer,
  Sun,
  Wind,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  Settings,
  Play,
  Pause,
  X,
} from "lucide-react"

interface AIRecommendation {
  id: string
  type: "irrigation" | "temperature" | "lighting" | "ventilation" | "fertilization"
  priority: "low" | "medium" | "high" | "critical"
  title: string
  description: string
  action: string
  farm_section: string
  confidence: number
  reasoning: string[]
  estimated_impact: string
  requires_approval: boolean
  auto_execute_after_minutes?: number
  created_at: Date
}

interface FarmHealthData {
  overall_health_score: number
  recommendations: AIRecommendation[]
  critical_alerts: string[]
  summary: string
  sensor_data: {
    temperature: { value: number; status: string; trend: string }
    soil_moisture: { value: number; status: string; trend: string }
    humidity: { value: number; status: string; trend: string }
    light: { value: number; status: string; trend: string }
  }
  last_updated: Date
}

export default function AIAgentDashboard() {
  const [farmHealth, setFarmHealth] = useState<FarmHealthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendation | null>(null)
  const [actionHistory, setActionHistory] = useState<any[]>([])
  const [processingActions, setProcessingActions] = useState<Set<string>>(new Set())
  const { toast } = useToast()

  useEffect(() => {
    const mockData: FarmHealthData = {
      overall_health_score: 78,
      summary:
        "Farm analysis complete. Monitoring 12 sensors across 3 sections. 2 high-priority recommendations pending. Data quality: 94.2%.",
      critical_alerts: [
        "CRITICAL: soil_moisture in A1 is 22% (outside safe range)",
        "HIGH: temperature in B2 is 34°C (approaching critical levels)",
      ],
      recommendations: [
        {
          id: "irrigation-critical-A1-1234567890",
          type: "irrigation",
          priority: "critical",
          title: "Critical Low Soil Moisture Alert",
          description: "Soil moisture in A1 is 22%, crops are at risk of drought stress",
          action: "Start irrigation immediately",
          farm_section: "A1",
          confidence: 0.98,
          reasoning: [
            "Soil moisture (22%) is critically low",
            "Plants will experience severe stress without immediate watering",
            "Crop yield will be significantly impacted",
          ],
          estimated_impact: "Prevents crop loss and maintains yield potential",
          requires_approval: false,
          auto_execute_after_minutes: 1,
          created_at: new Date(),
        },
        {
          id: "temp-high-B2-1234567891",
          type: "temperature",
          priority: "high",
          title: "High Temperature Warning",
          description: "Temperature in B2 is 34°C, approaching critical levels",
          action: "Consider activating cooling systems",
          farm_section: "B2",
          confidence: 0.85,
          reasoning: [
            "Current temperature (34°C) is above optimal range (18-28°C)",
            "Trend analysis shows increasing temperature",
            "Proactive cooling can prevent stress",
          ],
          estimated_impact: "Maintains optimal growing conditions, prevents stress",
          requires_approval: true,
          auto_execute_after_minutes: 15,
          created_at: new Date(),
        },
        {
          id: "humidity-high-A2-1234567892",
          type: "ventilation",
          priority: "medium",
          title: "High Humidity Alert",
          description: "Humidity in A2 is 87%, creating conditions for fungal diseases",
          action: "Increase ventilation to reduce humidity",
          farm_section: "A2",
          confidence: 0.9,
          reasoning: [
            "Humidity (87%) is above safe levels (50-80%)",
            "High humidity promotes fungal and bacterial diseases",
            "Ventilation will reduce humidity and improve air circulation",
          ],
          estimated_impact: "Prevents disease outbreaks and maintains plant health",
          requires_approval: true,
          auto_execute_after_minutes: 20,
          created_at: new Date(),
        },
      ],
      sensor_data: {
        temperature: { value: 26.5, status: "normal", trend: "stable" },
        soil_moisture: { value: 45.2, status: "warning", trend: "decreasing" },
        humidity: { value: 72.8, status: "normal", trend: "increasing" },
        light: { value: 25400, status: "normal", trend: "stable" },
      },
      last_updated: new Date(),
    }

    setTimeout(() => {
      setFarmHealth(mockData)
      setLoading(false)
    }, 1000)
  }, [])

  const handleApproveAction = async (recommendationId: string) => {
    setProcessingActions((prev) => new Set(prev).add(recommendationId))

    try {
      const response = await fetch("/api/agent/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action_id: recommendationId,
          decision: "approve",
          user_id: "dashboard_user",
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Action Approved",
          description: `Action ${recommendationId} has been approved and executed.`,
        })

        if (farmHealth) {
          const approvedRecommendation = farmHealth.recommendations.find((r) => r.id === recommendationId)
          if (approvedRecommendation) {
            setActionHistory((prev) => [
              {
                ...approvedRecommendation,
                status: "approved",
                executed_at: new Date(),
                execution_result: result.execution_result,
              },
              ...prev,
            ])

            setFarmHealth((prev) =>
              prev
                ? {
                    ...prev,
                    recommendations: prev.recommendations.filter((r) => r.id !== recommendationId),
                  }
                : null,
            )
          }
        }
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to approve action",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error approving action:", error)
      toast({
        title: "Error",
        description: "Failed to approve action",
        variant: "destructive",
      })
    } finally {
      setProcessingActions((prev) => {
        const newSet = new Set(prev)
        newSet.delete(recommendationId)
        return newSet
      })
    }
  }

  const handleRejectAction = async (recommendationId: string) => {
    setProcessingActions((prev) => new Set(prev).add(recommendationId))

    try {
      const response = await fetch("/api/agent/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action_id: recommendationId,
          decision: "reject",
          user_id: "dashboard_user",
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Action Rejected",
          description: `Action ${recommendationId} has been rejected.`,
        })

        if (farmHealth) {
          const rejectedRecommendation = farmHealth.recommendations.find((r) => r.id === recommendationId)
          if (rejectedRecommendation) {
            setActionHistory((prev) => [
              {
                ...rejectedRecommendation,
                status: "rejected",
                executed_at: new Date(),
                execution_result: null,
              },
              ...prev,
            ])

            setFarmHealth((prev) =>
              prev
                ? {
                    ...prev,
                    recommendations: prev.recommendations.filter((r) => r.id !== recommendationId),
                  }
                : null,
            )
          }
        }
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to reject action",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error rejecting action:", error)
      toast({
        title: "Error",
        description: "Failed to reject action",
        variant: "destructive",
      })
    } finally {
      setProcessingActions((prev) => {
        const newSet = new Set(prev)
        newSet.delete(recommendationId)
        return newSet
      })
    }
  }

  const refreshData = async () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-destructive text-destructive-foreground"
      case "high":
        return "bg-accent text-accent-foreground"
      case "medium":
        return "bg-secondary text-secondary-foreground"
      case "low":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "text-destructive"
      case "warning":
        return "text-accent"
      case "normal":
        return "text-primary"
      default:
        return "text-muted-foreground"
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "increasing":
        return <TrendingUp className="h-4 w-4 text-accent" />
      case "decreasing":
        return <TrendingDown className="h-4 w-4 text-destructive" />
      case "stable":
        return <Minus className="h-4 w-4 text-muted-foreground" />
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getSensorIcon = (type: string) => {
    switch (type) {
      case "temperature":
        return <Thermometer className="h-5 w-5" />
      case "soil_moisture":
        return <Droplets className="h-5 w-5" />
      case "humidity":
        return <Wind className="h-5 w-5" />
      case "light":
        return <Sun className="h-5 w-5" />
      default:
        return <Activity className="h-5 w-5" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          <span className="text-lg font-medium">Analyzing farm data...</span>
        </div>
      </div>
    )
  }

  if (!farmHealth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to load farm data</h2>
          <Button onClick={refreshData}>Try Again</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Brain className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-black text-foreground">AI Farm Agent</h1>
                <p className="text-sm text-muted-foreground">Intelligent farm monitoring and automation</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`h-2 w-2 rounded-full ${autoRefresh ? "bg-primary animate-pulse" : "bg-muted"}`} />
                <span className="text-sm text-muted-foreground">
                  {autoRefresh ? "Auto-refresh ON" : "Auto-refresh OFF"}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={() => setAutoRefresh(!autoRefresh)}>
                {autoRefresh ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="sm" onClick={refreshData}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Farm Health Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Farm Health Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <div className="text-3xl font-black text-foreground">{farmHealth.overall_health_score}</div>
                <div className="text-sm text-muted-foreground">/100</div>
              </div>
              <Progress value={farmHealth.overall_health_score} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <div className="text-2xl font-black text-foreground">{farmHealth.critical_alerts.length}</div>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Critical issues</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-accent" />
                <div className="text-2xl font-black text-foreground">{farmHealth.recommendations.length}</div>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Pending actions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Last Updated</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-primary" />
                <div className="text-sm font-medium text-foreground">
                  {farmHealth.last_updated.toLocaleTimeString()}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{farmHealth.last_updated.toLocaleDateString()}</p>
            </CardContent>
          </Card>
        </div>

        {/* Critical Alerts */}
        {farmHealth.critical_alerts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-black text-foreground mb-4">Critical Alerts</h2>
            <div className="space-y-3">
              {farmHealth.critical_alerts.map((alert, index) => (
                <Alert key={index} className="border-destructive bg-destructive/10">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <AlertTitle className="text-destructive">Critical Alert</AlertTitle>
                  <AlertDescription className="text-foreground">{alert}</AlertDescription>
                </Alert>
              ))}
            </div>
          </div>
        )}

        <Tabs defaultValue="recommendations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
            <TabsTrigger value="sensors">Sensor Status</TabsTrigger>
            <TabsTrigger value="history">Action History</TabsTrigger>
          </TabsList>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-foreground">AI Recommendations</h2>
              <Badge variant="outline" className="text-muted-foreground">
                {farmHealth.recommendations.length} pending
              </Badge>
            </div>

            <div className="grid gap-4">
              {farmHealth.recommendations.map((recommendation) => (
                <Card key={recommendation.id} className="border-l-4 border-l-primary">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(recommendation.priority)}>
                            {recommendation.priority.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">{recommendation.farm_section}</Badge>
                          <div className="text-sm text-muted-foreground">
                            {(recommendation.confidence * 100).toFixed(0)}% confidence
                          </div>
                        </div>
                        <CardTitle className="text-lg">{recommendation.title}</CardTitle>
                        <CardDescription>{recommendation.description}</CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setSelectedRecommendation(
                            selectedRecommendation?.id === recommendation.id ? null : recommendation,
                          )
                        }
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm text-foreground mb-2">Recommended Action:</h4>
                        <p className="text-sm text-muted-foreground">{recommendation.action}</p>
                      </div>

                      {selectedRecommendation?.id === recommendation.id && (
                        <div className="space-y-3 p-4 bg-muted rounded-lg">
                          <div>
                            <h4 className="font-semibold text-sm text-foreground mb-2">Reasoning:</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {recommendation.reasoning.map((reason, index) => (
                                <li key={index} className="flex items-start space-x-2">
                                  <span className="text-primary">•</span>
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm text-foreground mb-1">Expected Impact:</h4>
                            <p className="text-sm text-muted-foreground">{recommendation.estimated_impact}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <div className="text-sm text-muted-foreground">
                          {recommendation.requires_approval
                            ? recommendation.auto_execute_after_minutes
                              ? `Auto-execute in ${recommendation.auto_execute_after_minutes} minutes if no response`
                              : "Requires manual approval"
                            : "Will execute automatically"}
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRejectAction(recommendation.id)}
                            disabled={processingActions.has(recommendation.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            {processingActions.has(recommendation.id) ? "Processing..." : "Reject"}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApproveAction(recommendation.id)}
                            disabled={processingActions.has(recommendation.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            {processingActions.has(recommendation.id) ? "Processing..." : "Approve"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="sensors" className="space-y-4">
            <h2 className="text-xl font-black text-foreground">Sensor Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(farmHealth.sensor_data).map(([sensorType, data]) => (
                <Card key={sensorType}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getSensorIcon(sensorType)}
                        <CardTitle className="text-sm capitalize">{sensorType.replace("_", " ")}</CardTitle>
                      </div>
                      {getTrendIcon(data.trend)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-2xl font-black text-foreground">
                        {data.value}
                        <span className="text-sm font-normal text-muted-foreground ml-1">
                          {sensorType === "temperature"
                            ? "°C"
                            : sensorType === "soil_moisture" || sensorType === "humidity"
                              ? "%"
                              : sensorType === "light"
                                ? " lux"
                                : ""}
                        </span>
                      </div>
                      <Badge variant="outline" className={`${getStatusColor(data.status)} border-current`}>
                        {data.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <h2 className="text-xl font-black text-foreground">Action History</h2>
            {actionHistory.length > 0 ? (
              <div className="space-y-4">
                {actionHistory.map((action, index) => (
                  <Card
                    key={`${action.id}-${index}`}
                    className={`border-l-4 ${action.status === "approved" ? "border-l-green-500" : "border-l-red-500"}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <Badge
                              className={
                                action.status === "approved" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                              }
                            >
                              {action.status.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{action.farm_section}</Badge>
                            <div className="text-sm text-muted-foreground">
                              {new Date(action.executed_at).toLocaleString()}
                            </div>
                          </div>
                          <CardTitle className="text-lg">{action.title}</CardTitle>
                          <CardDescription>{action.description}</CardDescription>
                        </div>
                        {action.status === "approved" ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div>
                          <h4 className="font-semibold text-sm text-foreground mb-1">Action Taken:</h4>
                          <p className="text-sm text-muted-foreground">{action.action}</p>
                        </div>
                        {action.execution_result && (
                          <div>
                            <h4 className="font-semibold text-sm text-foreground mb-1">Execution Result:</h4>
                            <p className="text-sm text-muted-foreground">
                              {action.execution_result.success ? "✅ Successfully executed" : "❌ Execution failed"}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Action history will appear here as you approve or reject AI recommendations.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-primary" />
              <span>AI Analysis Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{farmHealth.summary}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
