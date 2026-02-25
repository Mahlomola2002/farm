"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Wifi, Thermometer, Droplets, Sprout, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface SensorType {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  status: "disconnected" | "connecting" | "connected"
  description: string
}

export function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [sensors, setSensors] = useState<SensorType[]>([
    {
      id: "temp",
      name: "Temperature Sensor",
      icon: Thermometer,
      status: "disconnected",
      description: "Monitors ambient temperature",
    },
    {
      id: "moisture",
      name: "Soil Moisture Sensor",
      icon: Droplets,
      status: "disconnected",
      description: "Tracks soil moisture levels",
    },
    {
      id: "ph",
      name: "pH Sensor",
      icon: Sprout,
      status: "disconnected",
      description: "Measures soil pH levels",
    },
    {
      id: "power",
      name: "Power Monitor",
      icon: Zap,
      status: "disconnected",
      description: "Monitors power consumption",
    },
  ])

  useEffect(() => {
    setIsOpen(true)
  }, [])

  const connectAllSensors = async () => {
    setCurrentStep(1)

    for (let i = 0; i < sensors.length; i++) {
      // Set sensor to connecting
      setSensors((prev) => prev.map((sensor, index) => (index === i ? { ...sensor, status: "connecting" } : sensor)))

      // Simulate 2-second connection time
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Set sensor to connected
      setSensors((prev) => prev.map((sensor, index) => (index === i ? { ...sensor, status: "connected" } : sensor)))
    }

    setCurrentStep(2)
  }

  const completeOnboarding = () => {
    setIsOpen(false)
  }

  const connectedCount = sensors.filter((s) => s.status === "connected").length
  const progress = (connectedCount / sensors.length) * 100

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => {}}>
        <DialogContent className="max-w-2xl" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-center">Welcome to AgriSentry!</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {currentStep === 0 && (
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Let's get your farm monitoring system set up. We'll connect to your sensors and start collecting data.
                </p>
                <Button onClick={connectAllSensors} size="lg" className="w-full">
                  <Wifi className="mr-2 h-4 w-4" />
                  Connect to Sensors
                </Button>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">Connecting to Sensors</h3>
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-muted-foreground">
                    {connectedCount} of {sensors.length} sensors connected
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sensors.map((sensor) => {
                    const Icon = sensor.icon
                    return (
                      <Card key={sensor.id} className="relative">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              {sensor.name}
                            </CardTitle>
                            <Badge
                              variant={sensor.status === "connected" ? "default" : "secondary"}
                              className={cn(
                                "text-xs",
                                sensor.status === "connecting" && "animate-pulse",
                                sensor.status === "connected" && "bg-green-500",
                              )}
                            >
                              {sensor.status === "connected" && <CheckCircle className="mr-1 h-3 w-3" />}
                              {sensor.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs text-muted-foreground">{sensor.description}</p>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
                <h3 className="text-lg font-medium">All Sensors Connected!</h3>
                <p className="text-muted-foreground">
                  Your farm monitoring system is now active. You'll start receiving AI-powered insights and alerts about
                  your farm conditions.
                </p>
                <Button onClick={completeOnboarding} size="lg" className="w-full">
                  Start Monitoring
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
