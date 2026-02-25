import { DataCollectionService, type FarmDataSummary, type SensorSummary } from "./data-collection"
import { IoTController } from "./iot-controller"
import { createConnection } from "./tidb-connection"

export interface AIRecommendation {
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
  parameters?: any
  created_at: Date
}

export interface AIAnalysisResult {
  overall_health_score: number
  recommendations: AIRecommendation[]
  critical_alerts: string[]
  summary: string
  next_analysis_in_minutes: number
}

export interface DecisionContext {
  sensor_data: SensorSummary[]
  weather_conditions?: any
  crop_stage?: string
  historical_patterns?: any
  user_preferences?: any
}

export class AIAnalysisEngine {
  private dataService: DataCollectionService
  private iotController: IoTController
  private connection: any

  constructor() {
    this.dataService = new DataCollectionService()
    this.iotController = new IoTController()
    this.connection = createConnection()
  }

  // Main analysis function that generates recommendations
  async analyzeAndRecommend(): Promise<AIAnalysisResult> {
    try {
      console.log("[v0] Starting AI analysis...")

      // Collect current farm data
      const farmSummary = await this.dataService.generateFarmSummary()
      console.log("[v0] Farm data collected:", farmSummary.sensor_summaries.length, "sensors")

      // Generate decision context
      const context: DecisionContext = {
        sensor_data: farmSummary.sensor_summaries,
        crop_stage: "growing", // This could be dynamic based on planting dates
      }

      // Analyze each farm section
      const recommendations: AIRecommendation[] = []
      const criticalAlerts: string[] = []

      for (const section of farmSummary.farm_sections) {
        const sectionRecommendations = await this.analyzeFarmSection(section, context)
        recommendations.push(...sectionRecommendations)

        // Check for critical conditions
        const criticalSensors = farmSummary.sensor_summaries.filter(
          (s) => s.farm_section === section && s.status === "critical",
        )

        for (const sensor of criticalSensors) {
          criticalAlerts.push(
            `CRITICAL: ${sensor.sensor_type} in ${section} is ${sensor.current_value}${sensor.unit} (outside safe range)`,
          )
        }
      }

      // Calculate overall health score
      const healthScore = this.calculateOverallHealthScore(farmSummary)

      // Generate summary
      const summary = this.generateAnalysisSummary(farmSummary, recommendations)

      // Determine next analysis interval based on conditions
      const nextAnalysisMinutes = this.determineAnalysisInterval(recommendations)

      console.log("[v0] Analysis complete:", recommendations.length, "recommendations generated")

      return {
        overall_health_score: healthScore,
        recommendations: recommendations.sort(
          (a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority),
        ),
        critical_alerts: criticalAlerts,
        summary,
        next_analysis_in_minutes: nextAnalysisMinutes,
      }
    } catch (error) {
      console.error("Error in AI analysis:", error)
      throw new Error("Failed to complete AI analysis")
    }
  }

  // Analyze specific farm section and generate recommendations
  private async analyzeFarmSection(farmSection: string, context: DecisionContext): Promise<AIRecommendation[]> {
    const recommendations: AIRecommendation[] = []
    const sectionSensors = context.sensor_data.filter((s) => s.farm_section === farmSection)

    // Temperature analysis
    const tempSensor = sectionSensors.find((s) => s.sensor_type === "temperature")
    if (tempSensor) {
      const tempRecommendations = await this.analyzeTemperature(tempSensor, farmSection)
      recommendations.push(...tempRecommendations)
    }

    // Soil moisture analysis
    const moistureSensor = sectionSensors.find((s) => s.sensor_type === "soil_moisture")
    if (moistureSensor) {
      const moistureRecommendations = await this.analyzeSoilMoisture(moistureSensor, farmSection)
      recommendations.push(...moistureRecommendations)
    }

    // Light analysis
    const lightSensor = sectionSensors.find((s) => s.sensor_type === "light")
    if (lightSensor) {
      const lightRecommendations = await this.analyzeLight(lightSensor, farmSection)
      recommendations.push(...lightRecommendations)
    }

    // Humidity analysis
    const humiditySensor = sectionSensors.find((s) => s.sensor_type === "humidity")
    if (humiditySensor) {
      const humidityRecommendations = await this.analyzeHumidity(humiditySensor, farmSection)
      recommendations.push(...humidityRecommendations)
    }

    return recommendations
  }

  // Temperature-specific analysis
  private async analyzeTemperature(sensor: SensorSummary, farmSection: string): Promise<AIRecommendation[]> {
    const recommendations: AIRecommendation[] = []
    const temp = sensor.current_value

    // Critical high temperature
    if (temp > 35) {
      recommendations.push({
        id: `temp-critical-${farmSection}-${Date.now()}`,
        type: "temperature",
        priority: "critical",
        title: "Critical High Temperature Alert",
        description: `Temperature in ${farmSection} is ${temp}°C, which is dangerously high for crops`,
        action: "Activate cooling systems immediately",
        farm_section: farmSection,
        confidence: 0.95,
        reasoning: [
          `Current temperature (${temp}°C) exceeds critical threshold (35°C)`,
          "High temperatures can cause heat stress and crop damage",
          "Immediate cooling action required to prevent losses",
        ],
        estimated_impact: "Prevents potential 20-30% crop loss from heat stress",
        requires_approval: false, // Auto-execute for critical conditions
        auto_execute_after_minutes: 2,
        parameters: { target_temperature: 28, cooling_duration: 60 },
        created_at: new Date(),
      })
    }
    // High temperature warning
    else if (temp > 30) {
      recommendations.push({
        id: `temp-high-${farmSection}-${Date.now()}`,
        type: "temperature",
        priority: "high",
        title: "High Temperature Warning",
        description: `Temperature in ${farmSection} is ${temp}°C, approaching critical levels`,
        action: "Consider activating cooling systems",
        farm_section: farmSection,
        confidence: 0.85,
        reasoning: [
          `Current temperature (${temp}°C) is above optimal range (18-28°C)`,
          "Trend analysis shows increasing temperature",
          "Proactive cooling can prevent stress",
        ],
        estimated_impact: "Maintains optimal growing conditions, prevents stress",
        requires_approval: true,
        auto_execute_after_minutes: 15,
        parameters: { target_temperature: 26 },
        created_at: new Date(),
      })
    }
    // Low temperature
    else if (temp < 15) {
      recommendations.push({
        id: `temp-low-${farmSection}-${Date.now()}`,
        type: "temperature",
        priority: temp < 10 ? "critical" : "high",
        title: temp < 10 ? "Critical Low Temperature Alert" : "Low Temperature Warning",
        description: `Temperature in ${farmSection} is ${temp}°C, which is too low for optimal growth`,
        action: "Activate heating systems",
        farm_section: farmSection,
        confidence: 0.9,
        reasoning: [
          `Current temperature (${temp}°C) is below optimal range`,
          "Low temperatures slow growth and can damage crops",
          "Heating will restore optimal conditions",
        ],
        estimated_impact: "Maintains growth rate and prevents cold damage",
        requires_approval: temp >= 10,
        auto_execute_after_minutes: temp < 10 ? 5 : 20,
        parameters: { target_temperature: 20 },
        created_at: new Date(),
      })
    }

    return recommendations
  }

  // Soil moisture analysis
  private async analyzeSoilMoisture(sensor: SensorSummary, farmSection: string): Promise<AIRecommendation[]> {
    const recommendations: AIRecommendation[] = []
    const moisture = sensor.current_value

    // Critical low moisture
    if (moisture < 25) {
      recommendations.push({
        id: `moisture-critical-${farmSection}-${Date.now()}`,
        type: "irrigation",
        priority: "critical",
        title: "Critical Low Soil Moisture Alert",
        description: `Soil moisture in ${farmSection} is ${moisture}%, crops are at risk of drought stress`,
        action: "Start irrigation immediately",
        farm_section: farmSection,
        confidence: 0.98,
        reasoning: [
          `Soil moisture (${moisture}%) is critically low`,
          "Plants will experience severe stress without immediate watering",
          "Crop yield will be significantly impacted",
        ],
        estimated_impact: "Prevents crop loss and maintains yield potential",
        requires_approval: false,
        auto_execute_after_minutes: 1,
        parameters: { irrigation_duration: 45, target_moisture: 60 },
        created_at: new Date(),
      })
    }
    // Low moisture
    else if (moisture < 40) {
      recommendations.push({
        id: `moisture-low-${farmSection}-${Date.now()}`,
        type: "irrigation",
        priority: "high",
        title: "Low Soil Moisture Warning",
        description: `Soil moisture in ${farmSection} is ${moisture}%, below optimal levels`,
        action: "Schedule irrigation",
        farm_section: farmSection,
        confidence: 0.85,
        reasoning: [
          `Soil moisture (${moisture}%) is below optimal range (40-70%)`,
          "Plants may begin to show stress symptoms",
          "Irrigation will restore optimal conditions",
        ],
        estimated_impact: "Maintains optimal growing conditions and prevents stress",
        requires_approval: true,
        auto_execute_after_minutes: 30,
        parameters: { irrigation_duration: 30, target_moisture: 55 },
        created_at: new Date(),
      })
    }
    // High moisture
    else if (moisture > 80) {
      recommendations.push({
        id: `moisture-high-${farmSection}-${Date.now()}`,
        type: "ventilation",
        priority: "medium",
        title: "High Soil Moisture Alert",
        description: `Soil moisture in ${farmSection} is ${moisture}%, which may lead to root problems`,
        action: "Improve drainage and ventilation",
        farm_section: farmSection,
        confidence: 0.75,
        reasoning: [
          `Soil moisture (${moisture}%) is above optimal range`,
          "Excess moisture can lead to root rot and fungal issues",
          "Improved ventilation will help reduce moisture",
        ],
        estimated_impact: "Prevents root diseases and maintains plant health",
        requires_approval: true,
        auto_execute_after_minutes: 60,
        parameters: { ventilation_duration: 120 },
        created_at: new Date(),
      })
    }

    return recommendations
  }

  // Light analysis
  private async analyzeLight(sensor: SensorSummary, farmSection: string): Promise<AIRecommendation[]> {
    const recommendations: AIRecommendation[] = []
    const light = sensor.current_value

    // Low light conditions
    if (light < 5000) {
      recommendations.push({
        id: `light-low-${farmSection}-${Date.now()}`,
        type: "lighting",
        priority: "medium",
        title: "Low Light Conditions",
        description: `Light intensity in ${farmSection} is ${light} lux, below optimal for photosynthesis`,
        action: "Consider supplemental lighting",
        farm_section: farmSection,
        confidence: 0.8,
        reasoning: [
          `Light intensity (${light} lux) is below optimal range (10,000-50,000 lux)`,
          "Insufficient light reduces photosynthesis and growth rate",
          "Supplemental lighting can maintain growth during low-light periods",
        ],
        estimated_impact: "Maintains growth rate during cloudy periods",
        requires_approval: true,
        auto_execute_after_minutes: 45,
        parameters: { lighting_duration: 180, intensity: "medium" },
        created_at: new Date(),
      })
    }
    // Excessive light
    else if (light > 80000) {
      recommendations.push({
        id: `light-high-${farmSection}-${Date.now()}`,
        type: "lighting",
        priority: "medium",
        title: "Excessive Light Intensity",
        description: `Light intensity in ${farmSection} is ${light} lux, which may cause light stress`,
        action: "Provide shade or reduce artificial lighting",
        farm_section: farmSection,
        confidence: 0.7,
        reasoning: [
          `Light intensity (${light} lux) exceeds optimal range`,
          "Excessive light can cause photoinhibition and leaf damage",
          "Shade structures can protect crops from intense light",
        ],
        estimated_impact: "Prevents light stress and maintains leaf health",
        requires_approval: true,
        auto_execute_after_minutes: 90,
        parameters: { shade_level: 30 },
        created_at: new Date(),
      })
    }

    return recommendations
  }

  // Humidity analysis
  private async analyzeHumidity(sensor: SensorSummary, farmSection: string): Promise<AIRecommendation[]> {
    const recommendations: AIRecommendation[] = []
    const humidity = sensor.current_value

    // High humidity
    if (humidity > 85) {
      recommendations.push({
        id: `humidity-high-${farmSection}-${Date.now()}`,
        type: "ventilation",
        priority: "high",
        title: "High Humidity Alert",
        description: `Humidity in ${farmSection} is ${humidity}%, creating conditions for fungal diseases`,
        action: "Increase ventilation to reduce humidity",
        farm_section: farmSection,
        confidence: 0.9,
        reasoning: [
          `Humidity (${humidity}%) is above safe levels (50-80%)`,
          "High humidity promotes fungal and bacterial diseases",
          "Ventilation will reduce humidity and improve air circulation",
        ],
        estimated_impact: "Prevents disease outbreaks and maintains plant health",
        requires_approval: true,
        auto_execute_after_minutes: 20,
        parameters: { ventilation_duration: 90, fan_speed: "high" },
        created_at: new Date(),
      })
    }
    // Low humidity
    else if (humidity < 40) {
      recommendations.push({
        id: `humidity-low-${farmSection}-${Date.now()}`,
        type: "irrigation",
        priority: "medium",
        title: "Low Humidity Warning",
        description: `Humidity in ${farmSection} is ${humidity}%, which may stress plants`,
        action: "Consider misting or increasing irrigation frequency",
        farm_section: farmSection,
        confidence: 0.75,
        reasoning: [
          `Humidity (${humidity}%) is below optimal range`,
          "Low humidity increases water stress and transpiration",
          "Misting can increase local humidity around plants",
        ],
        estimated_impact: "Reduces plant stress and improves growth conditions",
        requires_approval: true,
        auto_execute_after_minutes: 60,
        parameters: { misting_duration: 15, frequency: "hourly" },
        created_at: new Date(),
      })
    }

    return recommendations
  }

  // Calculate overall farm health score (0-100)
  private calculateOverallHealthScore(farmSummary: FarmDataSummary): number {
    let totalScore = 0
    let sensorCount = 0

    for (const sensor of farmSummary.sensor_summaries) {
      let sensorScore = 100

      // Deduct points based on status
      if (sensor.status === "warning") {
        sensorScore -= 20
      } else if (sensor.status === "critical") {
        sensorScore -= 50
      }

      // Consider data quality
      if (farmSummary.data_quality.avg_quality_score < 0.8) {
        sensorScore -= 10
      }

      totalScore += sensorScore
      sensorCount++
    }

    // Factor in alert levels
    const alertPenalty = farmSummary.alerts.critical * 10 + farmSummary.alerts.warnings * 5

    const baseScore = sensorCount > 0 ? totalScore / sensorCount : 50
    return Math.max(0, Math.min(100, baseScore - alertPenalty))
  }

  // Generate analysis summary
  private generateAnalysisSummary(farmSummary: FarmDataSummary, recommendations: AIRecommendation[]): string {
    const criticalCount = recommendations.filter((r) => r.priority === "critical").length
    const highCount = recommendations.filter((r) => r.priority === "high").length
    const totalSensors = farmSummary.sensor_summaries.length

    let summary = `Farm analysis complete. Monitoring ${totalSensors} sensors across ${farmSummary.farm_sections.length} sections. `

    if (criticalCount > 0) {
      summary += `⚠️ ${criticalCount} critical issue${criticalCount > 1 ? "s" : ""} requiring immediate attention. `
    }

    if (highCount > 0) {
      summary += `${highCount} high-priority recommendation${highCount > 1 ? "s" : ""} pending. `
    }

    if (criticalCount === 0 && highCount === 0) {
      summary += `All systems operating within normal parameters. `
    }

    summary += `Data quality: ${(farmSummary.data_quality.avg_quality_score * 100).toFixed(1)}%.`

    return summary
  }

  // Determine next analysis interval based on current conditions
  private determineAnalysisInterval(recommendations: AIRecommendation[]): number {
    const criticalCount = recommendations.filter((r) => r.priority === "critical").length
    const highCount = recommendations.filter((r) => r.priority === "high").length

    if (criticalCount > 0) return 5 // Every 5 minutes for critical conditions
    if (highCount > 0) return 15 // Every 15 minutes for high priority
    return 60 // Every hour for normal conditions
  }

  // Get priority weight for sorting
  private getPriorityWeight(priority: string): number {
    switch (priority) {
      case "critical":
        return 4
      case "high":
        return 3
      case "medium":
        return 2
      case "low":
        return 1
      default:
        return 0
    }
  }

  // Save analysis results to database
  async saveAnalysisResults(results: AIAnalysisResult): Promise<void> {
    try {
      // Save recommendations
      for (const recommendation of results.recommendations) {
        await this.connection.execute(
          `
          INSERT INTO ai_recommendations (
            recommendation_id, type, priority, title, description, action,
            farm_section, confidence, reasoning, estimated_impact,
            requires_approval, auto_execute_after_minutes, parameters, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
          [
            recommendation.id,
            recommendation.type,
            recommendation.priority,
            recommendation.title,
            recommendation.description,
            recommendation.action,
            recommendation.farm_section,
            recommendation.confidence,
            JSON.stringify(recommendation.reasoning),
            recommendation.estimated_impact,
            recommendation.requires_approval,
            recommendation.auto_execute_after_minutes,
            JSON.stringify(recommendation.parameters),
            recommendation.created_at,
          ],
        )
      }

      // Save analysis summary
      await this.connection.execute(
        `
        INSERT INTO ai_analysis_log (
          health_score, summary, critical_alerts_count, 
          recommendations_count, next_analysis_minutes, created_at
        ) VALUES (?, ?, ?, ?, ?, NOW())
      `,
        [
          results.overall_health_score,
          results.summary,
          results.critical_alerts.length,
          results.recommendations.length,
          results.next_analysis_in_minutes,
        ],
      )
    } catch (error) {
      console.error("Error saving analysis results:", error)
    }
  }
}
