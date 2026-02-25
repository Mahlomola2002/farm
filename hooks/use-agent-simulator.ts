"use client"

import { useEffect } from "react"
import { useNotifications } from "@/contexts/notification-context"

const mockAgentDiscoveries = [
  {
    title: "Low Water Level Detected",
    message: "Plot A1 is showing low soil moisture (15%). Would you like to activate the irrigation system?",
    type: "irrigation" as const,
    actionRequired: true,
    actionText: "Turn On Irrigation",
    onAction: () => {
      console.log("Irrigation system activated for Plot A1")
      // Here you would integrate with your actual irrigation system
    },
  },
  {
    title: "Nutrient Deficiency Alert",
    message: "Plot B2 shows signs of nitrogen deficiency. Fertilizer application recommended.",
    type: "fertilizer" as const,
    actionRequired: true,
    actionText: "Apply Fertilizer",
    onAction: () => {
      console.log("Fertilizer application scheduled for Plot B2")
    },
  },
  {
    title: "Pest Activity Detected",
    message: "Unusual insect activity detected in greenhouse section 3. Inspection recommended.",
    type: "pest" as const,
    actionRequired: true,
    actionText: "Schedule Inspection",
    onAction: () => {
      console.log("Pest inspection scheduled for greenhouse section 3")
    },
  },
  {
    title: "Weather Alert",
    message: "Heavy rain expected in 2 hours. Consider covering sensitive crops.",
    type: "weather" as const,
    actionRequired: true,
    actionText: "Deploy Covers",
    onAction: () => {
      console.log("Crop covers deployment initiated")
    },
  },
  {
    title: "Optimal Harvest Time",
    message: "Tomatoes in Plot C1 have reached optimal ripeness. Harvest recommended within 24 hours.",
    type: "general" as const,
    actionRequired: true,
    actionText: "Schedule Harvest",
    onAction: () => {
      console.log("Harvest scheduled for Plot C1 tomatoes")
    },
  },
]

export function useAgentSimulator() {
  const { addNotification } = useNotifications()

  useEffect(() => {
    // Simulate AI agent discoveries at random intervals
    const interval = setInterval(() => {
      const randomDiscovery = mockAgentDiscoveries[Math.floor(Math.random() * mockAgentDiscoveries.length)]
      addNotification(randomDiscovery)
    }, 45000) // Add a new notification every 15 seconds

    // Add an initial notification after 3 seconds
    const initialTimeout = setTimeout(() => {
      addNotification(mockAgentDiscoveries[0])
    }, 3000)

    return () => {
      clearInterval(interval)
      clearTimeout(initialTimeout)
    }
  }, [addNotification])
}
