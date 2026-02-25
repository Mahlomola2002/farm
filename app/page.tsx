"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"
import { FarmOwnerDashboard } from "@/components/dashboard/farm-owner-dashboard"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    )
  }

  if (!user) return null

  // 🔥 Mock data (replace with real API data later)
  const farmData = {
    revenue: 120000,
    costs: 75000,
  }

  const sensorData = [
    { id: 1, name: "Soil Moisture", value: "45%" },
    { id: 2, name: "Temperature", value: "28°C" },
  ]

  const alerts = [
    { id: 1, message: "Low soil moisture detected", severity: "warning" },
  ]

  return (
    <FarmOwnerDashboard
      farmData={farmData}
      sensorData={sensorData}
      alerts={alerts}
    />
  )
}