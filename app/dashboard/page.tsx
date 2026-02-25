import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { FarmOwnerDashboard } from "@/components/dashboard/farm-owner-dashboard"
import { WorkerDashboard } from "@/components/dashboard/worker-dashboard"
import { AIAgentPanel } from "@/components/dashboard/ai-agent-panel"
import { IoTDeviceStatus } from "@/components/dashboard/iot-device-status"
import { LiveSensorGrid } from "@/components/dashboard/live-sensor-grid"

const mockUser = {
  name: "Johanes Mugwedi",
  email: "mugwedi.j@farm.co.za",
  role: "farm_owner",
  language: "en",
}

const mockFarmData = {
  name: "Green Valley Farm",
  size: 150,
  type: "mixed",
  totalSensors: 24,
  activeSensors: 22,
  criticalAlerts: 2,
  revenue: 125000,
  costs: 85000,
  efficiency: 87,
}

const mockSensorData = [
  { timestamp: "00:00", temperature: 22, moisture: 65, light: 0 },
  { timestamp: "06:00", temperature: 18, moisture: 68, light: 15000 },
  { timestamp: "12:00", temperature: 28, moisture: 62, light: 45000 },
  { timestamp: "18:00", temperature: 25, moisture: 64, light: 25000 },
  { timestamp: "24:00", temperature: 20, moisture: 67, light: 0 },
]

const mockAlerts = [
  {
    id: "1",
    severity: "critical",
    title: "Low Soil Moisture in Section A",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    severity: "high",
    title: "Temperature Spike in Greenhouse 2",
    created_at: new Date().toISOString(),
  },
]

const mockTasks = [
  {
    id: "1",
    title: "Check irrigation system in Section A",
    description: "Soil moisture levels are below optimal range",
    priority: "high",
    location: "Section A",
    estimated_time: 30,
    completed: false,
  },
  {
    id: "2",
    title: "Inspect greenhouse ventilation",
    description: "Temperature readings are elevated",
    priority: "high",
    location: "Greenhouse 2",
    estimated_time: 45,
    completed: false,
  },
  {
    id: "3",
    title: "Feed livestock in paddock B",
    description: "Morning feeding routine",
    priority: "medium",
    location: "Paddock B",
    estimated_time: 20,
    completed: true,
  },
]

export default function DashboardPage() {
  const renderDashboardContent = () => {
    switch (mockUser.role) {
      case "farm_owner":
        return (
          <div className="space-y-6">
            <FarmOwnerDashboard farmData={mockFarmData} sensorData={mockSensorData} alerts={mockAlerts} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AIAgentPanel />
              <IoTDeviceStatus />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-4">Live Sensor Monitoring</h2>
              <LiveSensorGrid />
            </div>
          </div>
        )
      case "worker":
        return (
          <div className="space-y-6">
            <WorkerDashboard tasks={mockTasks} alerts={mockAlerts} language={mockUser.language} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AIAgentPanel farmSection="A1" />
              <IoTDeviceStatus farmSection="A1" />
            </div>
          </div>
        )
      default:
        return <FarmOwnerDashboard farmData={mockFarmData} sensorData={mockSensorData} alerts={mockAlerts} />
    }
  }

  return (
    <DashboardLayout user={mockUser} activeAlerts={mockAlerts.length}>
      {renderDashboardContent()}
    </DashboardLayout>
  )
}
