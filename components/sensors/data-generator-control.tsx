"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Play, Square, Zap, Clock, Database } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface GenerationStatus {
  isRunning: boolean
  interval: number
  lastGenerated: string | null
}

export function DataGeneratorControl() {
  const [status, setStatus] = useState<GenerationStatus>({
    isRunning: false,
    interval: 60000,
    lastGenerated: null,
  })
  const [intervalMinutes, setIntervalMinutes] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  // Check status on component mount
  useEffect(() => {
    checkStatus()
    const statusInterval = setInterval(checkStatus, 5000) // Check every 5 seconds
    return () => clearInterval(statusInterval)
  }, [])

  const checkStatus = async () => {
    try {
      const response = await fetch("/api/sensors/continuous-generation")
      const data = await response.json()
      setStatus(data)
      setIntervalMinutes(data.interval / 60000)
    } catch (error) {
      console.error("Error checking status:", error)
    }
  }

  const startGeneration = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/sensors/continuous-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          interval: intervalMinutes * 60000,
        }),
      })

      const data = await response.json()
      if (data.success) {
        toast({
          title: "Data Generation Started",
          description: `Generating sensor data every ${intervalMinutes} minute(s)`,
        })
        checkStatus()
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start data generation",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const stopGeneration = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/sensors/continuous-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stop" }),
      })

      const data = await response.json()
      if (data.success) {
        toast({
          title: "Data Generation Stopped",
          description: "Continuous sensor data generation has been stopped",
        })
        checkStatus()
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to stop data generation",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const generateNow = async () => {
    setIsLoading(true)
    try {
      console.log("[v0] Starting immediate sensor data generation...")

      const response = await fetch("/api/sensors/continuous-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate-now" }),
      })

      console.log("[v0] Generate now response status:", response.status)

      const data = await response.json()
      console.log("[v0] Generate now result:", data)

      if (data.success) {
        toast({
          title: "Data Generated",
          description: `Generated ${data.inserted} sensor readings`,
        })
        checkStatus()
        window.dispatchEvent(new CustomEvent("sensorDataGenerated"))
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error("[v0] Error generating data:", error)
      toast({
        title: "Error",
        description: "Failed to generate data",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Sensor Data Generator
        </CardTitle>
        <CardDescription>Collect data from the sensors</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Status:</span>
            <Badge variant={status.isRunning ? "default" : "secondary"}>
              {status.isRunning ? "Running" : "Stopped"}
            </Badge>
          </div>
          {status.lastGenerated && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Last: {new Date(status.lastGenerated).toLocaleTimeString()}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="interval">Generation Interval (minutes)</Label>
          <Input
            id="interval"
            type="number"
            min="1"
            max="60"
            value={intervalMinutes}
            onChange={(e) => setIntervalMinutes(Number(e.target.value))}
            disabled={status.isRunning}
          />
        </div>

        <div className="flex gap-2">
          {!status.isRunning ? (
            <Button onClick={startGeneration} disabled={isLoading} className="flex-1">
              <Play className="h-4 w-4 mr-2" />
              Start Generation
            </Button>
          ) : (
            <Button onClick={stopGeneration} disabled={isLoading} variant="destructive" className="flex-1">
              <Square className="h-4 w-4 mr-2" />
              Stop Generation
            </Button>
          )}
          <Button onClick={generateNow} disabled={isLoading} variant="outline">
            <Zap className="h-4 w-4 mr-2" />
            Generate Now
          </Button>
        </div>

        {status.isRunning && (
          <div className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
            <p>
              <strong>Active:</strong> Generating sensor data every {status.interval / 60000} minute(s)
            </p>
            <p>
              Data includes temperature, soil moisture, light, humidity, and pH readings from various farm locations.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
