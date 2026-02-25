export interface SensorReading {
  id: string
  sensor_id: string
  sensor_type: "temperature" | "soil_moisture" | "light"
  value: number
  unit: string
  timestamp: string
  location: string
  farm_section: string
}

export interface Alert {
  id: string
  type: "critical" | "warning" | "info"
  message: string
  timestamp: string
  resolved: boolean
  sensor_id: string
  location: string
}

export interface Farm {
  id: string
  name: string
  location: string
  size_hectares: number
  crop_type: string
  livestock_count: number
}

export interface ReportCard {
  id: string
  title: string
  report_type: "daily" | "weekly" | "monthly"
  stakeholder_type: "farm_owner" | "worker" | "insurer" | "vendor" | "farm_manager"
  language: string
  priority: "low" | "medium" | "high" | "critical"
  generated_at: string
  sent_at: string
  read_at: string
  content: string
}

export interface Sensor {
  id: string
  name: string
  type: "temperature" | "soil_moisture" | "light"
  location: string
  farm_section: string
  status: "active" | "offline" | "maintenance"
  battery_level: number
  last_reading: string
}

// Mock sensor metadata
export const mockSensors: Sensor[] = [
  {
    id: "TEMP_001",
    name: "Temperature Sensor 1",
    type: "temperature",
    location: "North Field",
    farm_section: "A1",
    status: "active",
    battery_level: 85,
    last_reading: new Date().toISOString(),
  },
  {
    id: "SOIL_001",
    name: "Soil Moisture Sensor 1",
    type: "soil_moisture",
    location: "North Field",
    farm_section: "A1",
    status: "active",
    battery_level: 92,
    last_reading: new Date().toISOString(),
  },
  {
    id: "LIGHT_001",
    name: "Light Sensor 1",
    type: "light",
    location: "North Field",
    farm_section: "A1",
    status: "active",
    battery_level: 78,
    last_reading: new Date().toISOString(),
  },
  {
    id: "TEMP_002",
    name: "Temperature Sensor 2",
    type: "temperature",
    location: "South Field",
    farm_section: "B2",
    status: "active",
    battery_level: 67,
    last_reading: new Date().toISOString(),
  },
  {
    id: "SOIL_002",
    name: "Soil Moisture Sensor 2",
    type: "soil_moisture",
    location: "South Field",
    farm_section: "B2",
    status: "offline",
    battery_level: 23,
    last_reading: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
  },
]

// Mock sensor data
export const mockSensorReadings: SensorReading[] = [
  {
    id: "1",
    sensor_id: "TEMP_001",
    sensor_type: "temperature",
    value: 24.5,
    unit: "°C",
    timestamp: new Date().toISOString(),
    location: "North Field",
    farm_section: "A1",
  },
  {
    id: "2",
    sensor_id: "SOIL_001",
    sensor_type: "soil_moisture",
    value: 65,
    unit: "%",
    timestamp: new Date().toISOString(),
    location: "North Field",
    farm_section: "A1",
  },
  {
    id: "3",
    sensor_id: "LIGHT_001",
    sensor_type: "light",
    value: 850,
    unit: "lux",
    timestamp: new Date().toISOString(),
    location: "North Field",
    farm_section: "A1",
  },
  {
    id: "4",
    sensor_id: "TEMP_002",
    sensor_type: "temperature",
    value: 32.1,
    unit: "°C",
    timestamp: new Date().toISOString(),
    location: "South Field",
    farm_section: "B2",
  },
  {
    id: "5",
    sensor_id: "SOIL_002",
    sensor_type: "soil_moisture",
    value: 35,
    unit: "%",
    timestamp: new Date().toISOString(),
    location: "South Field",
    farm_section: "B2",
  },
]

export const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "critical",
    message: "Soil moisture critically low in South Field B2",
    timestamp: new Date().toISOString(),
    resolved: false,
    sensor_id: "SOIL_002",
    location: "South Field",
  },
  {
    id: "2",
    type: "warning",
    message: "Temperature above optimal range in South Field",
    timestamp: new Date().toISOString(),
    resolved: false,
    sensor_id: "TEMP_002",
    location: "South Field",
  },
  {
    id: "3",
    type: "info",
    message: "Irrigation system activated in North Field",
    timestamp: new Date().toISOString(),
    resolved: true,
    sensor_id: "SOIL_001",
    location: "North Field",
  },
]

export const mockFarm: Farm = {
  id: "1",
  name: "Green Valley Farm",
  location: "KwaZulu-Natal, South Africa",
  size_hectares: 150,
  crop_type: "Maize & Vegetables",
  livestock_count: 45,
}

export const mockReports: ReportCard[] = [
  {
    id: "1",
    title: "Daily Farm Report - Green Valley",
    report_type: "daily",
    stakeholder_type: "farm_owner",
    language: "en",
    priority: "medium",
    generated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    sent_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    read_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    content: `Farm Performance Overview:

• Current crop yield is performing 15% above seasonal average
• Soil moisture levels are optimal across 85% of monitored areas  
• Temperature readings indicate favorable growing conditions
• Recommended actions: Continue current irrigation schedule, monitor sector 3 for potential drought stress
• Financial impact: Projected 12% increase in harvest revenue
• Risk assessment: Low risk of crop failure, moderate risk of pest infestation in eastern fields

Detailed Metrics:
- Average soil moisture: 65%
- Average temperature: 24.5°C
- Light levels: Optimal (850 lux average)
- Livestock health: All 45 animals healthy
- Equipment status: 97% operational`,
  },
  {
    id: "2",
    title: "Isibiko Sansuku - Green Valley",
    report_type: "daily",
    stakeholder_type: "worker",
    language: "zu",
    priority: "high",
    generated_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    sent_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    content: `Imisebenzi yanamuhla:

• Hlola amanzi esigabeni 3 - amanzi aphansi
• Thelela izitshalo ezindaweni ezimhlophe  
• Bona izilwane - zonke ziphilile
• Isexwayiso: Indawo yesigaba 2 idinga ukunakekelwa okukhethekile
• Ukudla kwezilwane: Yengeza ukudla kwenkomo
• Isikhathi sokusebenza: 6:00 - 18:00

Izinga lamanzi: 35% - KUFANELE KUTHELELWE
Izinga lokushisa: 32°C - KUPHAKEME
Ukukhanya: Kulungile`,
  },
  {
    id: "3",
    title: "Weekly Risk Assessment - Green Valley Farm",
    report_type: "weekly",
    stakeholder_type: "insurer",
    language: "en",
    priority: "low",
    generated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    sent_at: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(), // 23 hours ago
    read_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(), // 20 hours ago
    content: `Risk Assessment Report:

• Overall farm risk level: LOW
• Weather-related risks: Minimal drought risk, moderate hail risk
• Equipment status: All sensors operational, 2% failure rate
• Crop health indicators: 92% of crops in excellent condition
• Livestock health: No disease outbreaks detected
• Recommended coverage adjustments: Maintain current policy levels
• Claims probability: 8% lower than regional average

Financial Metrics:
- Estimated crop value: R2.4M
- Livestock value: R450K
- Equipment replacement cost: R180K
- Risk mitigation score: 8.5/10`,
  },
  {
    id: "4",
    title: "Equipment Status Report - Green Valley",
    report_type: "weekly",
    stakeholder_type: "vendor",
    language: "en",
    priority: "medium",
    generated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    sent_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), // 3 days ago + 1 hour
    read_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(), // 20 hours ago
    content: `Equipment Status Report:

• Total sensors deployed: 45 units
• Operational sensors: 44 units (97.8% uptime)
• Maintenance required: Sensor ID #23 (soil moisture) - battery replacement needed
• Data transmission: 99.2% success rate
• Calibration status: 3 sensors due for recalibration next month
• Performance metrics: All sensors within acceptable parameters
• Recommended actions: Schedule maintenance for sector 2 sensors

Technical Details:
- Network connectivity: Excellent
- Battery levels: 85% average
- Data accuracy: 99.5%
- Firmware version: All up to date`,
  },
  {
    id: "5",
    title: "Monthly Farm Manager Report",
    report_type: "monthly",
    stakeholder_type: "farm_manager",
    language: "en",
    priority: "critical",
    generated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week ago
    sent_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), // 1 week ago + 2 hours
    read_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 days ago
    content: `Monthly Performance Summary:

• Production targets: 103% achieved
• Cost efficiency: 8% improvement over last month
• Labor productivity: Excellent across all teams
• Equipment utilization: 94% optimal usage
• Quality metrics: 96% grade A produce
• Critical issues: Irrigation system in sector B2 needs upgrade
• Budget variance: 2% under budget

Strategic Recommendations:
- Invest in sector B2 irrigation upgrade (ROI: 18 months)
- Expand monitoring to include pest detection sensors
- Consider organic certification for premium pricing
- Plan harvest logistics for peak season`,
  },
]

// Live sensor data management with realistic value changes
class LiveSensorManager {
  private static instance: LiveSensorManager
  private sensors: Map<string, SensorReading> = new Map()
  private intervals: Map<string, NodeJS.Timeout> = new Map()
  private listeners: Set<() => void> = new Set()

  static getInstance(): LiveSensorManager {
    if (!LiveSensorManager.instance) {
      LiveSensorManager.instance = new LiveSensorManager()
    }
    return LiveSensorManager.instance
  }

  constructor() {
    // Initialize with mock data
    mockSensorReadings.forEach((sensor) => {
      this.sensors.set(sensor.sensor_id, { ...sensor })
    })
    this.startLiveUpdates()
  }

  private startLiveUpdates() {
    this.sensors.forEach((sensor, sensorId) => {
      const interval = setInterval(
        () => {
          this.updateSensorValue(sensorId)
        },
        2000 + Math.random() * 3000,
      ) // Update every 2-5 seconds randomly

      this.intervals.set(sensorId, interval)
    })
  }

  private updateSensorValue(sensorId: string) {
    const sensor = this.sensors.get(sensorId)
    if (!sensor) return

    let newValue = sensor.value
    const changeAmount = this.getRealisticChange(sensor.sensor_type, sensor.value)
    newValue += changeAmount

    // Keep values within realistic bounds
    newValue = this.clampValue(sensor.sensor_type, newValue)

    const updatedSensor: SensorReading = {
      ...sensor,
      value: Math.round(newValue * 10) / 10, // Round to 1 decimal
      timestamp: new Date().toISOString(),
    }

    this.sensors.set(sensorId, updatedSensor)
    this.notifyListeners()
  }

  private getRealisticChange(type: string, currentValue: number): number {
    switch (type) {
      case "temperature":
        // Temperature changes slowly, ±0.5°C max
        return (Math.random() - 0.5) * 1.0
      case "soil_moisture":
        // Soil moisture changes gradually, ±2% max
        return (Math.random() - 0.5) * 4.0
      case "light":
        // Light can change more dramatically, ±50 lux
        return (Math.random() - 0.5) * 100
      default:
        return 0
    }
  }

  private clampValue(type: string, value: number): number {
    switch (type) {
      case "temperature":
        return Math.max(15, Math.min(45, value)) // 15°C to 45°C
      case "soil_moisture":
        return Math.max(0, Math.min(100, value)) // 0% to 100%
      case "light":
        return Math.max(0, Math.min(2000, value)) // 0 to 2000 lux
      default:
        return value
    }
  }

  public getSensorReadings(): SensorReading[] {
    return Array.from(this.sensors.values())
  }
  public getSensorValue(sensorId: string): number | null {
  const sensor = this.sensors.get(sensorId)
  return sensor ? sensor.value : null
  }

  public addListener(callback: () => void) {
    this.listeners.add(callback)
  }

  public removeListener(callback: () => void) {
    this.listeners.delete(callback)
  }

  private notifyListeners() {
    this.listeners.forEach((callback) => callback())
  }

  public cleanup() {
    this.intervals.forEach((interval) => clearInterval(interval))
    this.intervals.clear()
    this.listeners.clear()
  }
}

// Export the live sensor manager instance
export const liveSensorManager = LiveSensorManager.getInstance()

// Function to get live sensor readings
export function getLiveSensorReadings(): SensorReading[] {
  return liveSensorManager.getSensorReadings()
}
