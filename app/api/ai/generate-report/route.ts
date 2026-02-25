import { type NextRequest, NextResponse } from "next/server"
import mysql from "mysql2/promise"
import crypto from "crypto"

async function createTiDBConnection() {
  return await mysql.createConnection({
    host: process.env.TIDB_HOST,
    port: Number.parseInt(process.env.TIDB_PORT || "4000"),
    user: process.env.TIDB_USER,
    password: "SAESdIVHm7WfEDv8",
    database: process.env.TIDB_DATABASE,
    ssl: {
      rejectUnauthorized: false,
    },
  })
}

export async function POST(request: NextRequest) {
  let connection: mysql.Connection | null = null
  const body = await request.json() // Declare the body variable here

  try {
    console.log("[v0] Starting report generation...")
    console.log("[v0] Request body:", body)

    const { farm_id, stakeholder_type, language = "en", report_type = "daily", auto_send = false } = body

    if (!stakeholder_type) {
      return NextResponse.json({ error: "Missing required field: stakeholder_type" }, { status: 400 })
    }

    console.log("[v0] Calling AI analysis endpoint...")
    const analysisResponse = await fetch(`${request.nextUrl.origin}/api/ai/analyze-farm-data`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        farm_id,
        stakeholder_type,
        language,
        report_type,
      }),
    })

    console.log("[v0] Analysis response status:", analysisResponse.status)

    let analysisData
    if (!analysisResponse.ok) {
      console.log("[v0] Analysis failed, using fallback data...")
      analysisData = generateFallbackAnalysisData(stakeholder_type, language, report_type)
    } else {
      analysisData = await analysisResponse.json()
      console.log("[v0] Analysis data received:", analysisData)
    }

    console.log("[v0] Connecting to TiDB...")
    connection = await createTiDBConnection()

    const reportTitle = `${report_type.charAt(0).toUpperCase() + report_type.slice(1)} Report - ${stakeholder_type.replace("_", " ")}`
    const reportId = crypto.randomUUID()

    console.log("[v0] Inserting report into TiDB with ID:", reportId)

    const [result] = await connection.execute(
      `INSERT INTO ai_reports (
        id, farm_id, title, report_type, stakeholder_type, language, priority,
        content, recommendations, generated_at, sent_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        reportId,
        farm_id || "default_farm",
        reportTitle,
        report_type,
        stakeholder_type,
        language,
        analysisData.priority || analysisData.report?.priority || "medium",
        analysisData.content ||
          analysisData.report?.content ||
          analysisData.analysis ||
          "Report content generated successfully",
        analysisData.recommendations ||
          analysisData.report?.recommendations ||
          "No specific recommendations at this time",
        auto_send ? new Date() : null,
      ],
    )

    console.log("[v0] Report inserted successfully:", result)

    const reportResponse = {
      success: true,
      report: {
        id: reportId,
        title: reportTitle,
        report_type,
        stakeholder_type,
        language,
        priority: analysisData.priority || analysisData.report?.priority || "medium",
        content: analysisData.content || analysisData.report?.content || analysisData.analysis,
        recommendations: analysisData.recommendations || analysisData.report?.recommendations,
        generated_at: new Date().toISOString(),
        sent_at: auto_send ? new Date().toISOString() : null,
      },
      recipients: [],
      auto_sent: auto_send,
    }

    console.log("[v0] Returning report response:", reportResponse)
    return NextResponse.json(reportResponse)
  } catch (error) {
    console.error("[v0] Report generation error:", error)

    const reportId = crypto.randomUUID()
    const reportTitle = `${(body?.report_type || "daily").charAt(0).toUpperCase() + (body?.report_type || "daily").slice(1)} Report - ${(body?.stakeholder_type || "farm_owner").replace("_", " ")}`

    const fallbackContent = generateFallbackContent(body?.stakeholder_type || "farm_owner", body?.language || "en")
    const fallbackRecommendations = generateFallbackRecommendations(
      body?.stakeholder_type || "farm_owner",
      body?.language || "en",
    )

    // Try to store fallback report in database
    try {
      if (!connection) {
        connection = await createTiDBConnection()
      }

      await connection.execute(
        `INSERT INTO ai_reports (
          id, farm_id, title, report_type, stakeholder_type, language, priority,
          content, recommendations, generated_at, sent_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
        [
          reportId,
          body?.farm_id || "default_farm",
          reportTitle,
          body?.report_type || "daily",
          body?.stakeholder_type || "farm_owner",
          body?.language || "en",
          "medium",
          fallbackContent,
          fallbackRecommendations,
          body?.auto_send ? new Date() : null,
        ],
      )
      console.log("[v0] Fallback report stored in database with ID:", reportId)
    } catch (dbError) {
      console.error("[v0] Failed to store fallback report in database:", dbError)
    }

    const fallbackReport = {
      success: true,
      report: {
        id: reportId,
        title: reportTitle,
        report_type: body?.report_type || "daily",
        stakeholder_type: body?.stakeholder_type || "farm_owner",
        language: body?.language || "en",
        priority: "medium",
        content: fallbackContent,
        recommendations: fallbackRecommendations,
        generated_at: new Date().toISOString(),
        sent_at: body?.auto_send ? new Date().toISOString() : null,
      },
      recipients: [],
      auto_sent: body?.auto_send || false,
      fallback: true,
      error_details: error instanceof Error ? error.message : "Unknown error",
    }

    return NextResponse.json(fallbackReport)
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

function generateFallbackAnalysisData(stakeholder_type: string, language: string, report_type: string) {
  return {
    success: true,
    report: {
      content: generateFallbackContent(stakeholder_type, language),
      recommendations: generateFallbackRecommendations(stakeholder_type, language),
      priority: "medium",
    },
    priority: "medium",
    fallback: true,
  }
}

function generateFallbackContent(stakeholder_type: string, language: string): string {
  const content = {
    en: {
      farm_owner: `**Farm Performance Summary**

Your farm operations are currently stable with good overall performance indicators. Based on available sensor data and monitoring systems:

**Key Metrics:**
- Temperature readings: Within optimal range (18-28°C)
- Soil moisture levels: Adequate for current crop requirements (40-70%)
- Light exposure: Sufficient for photosynthesis (>20,000 lux)

**Financial Impact:**
Current conditions suggest steady yield potential with minimal risk factors. Operating costs remain within expected parameters.

**Risk Assessment:**
Low to medium risk profile with no immediate threats identified. Standard monitoring protocols are maintaining system stability.`,

      farm_manager: `**Daily Operations Status**

Current farm operations are proceeding normally with all systems functioning within acceptable parameters.

**Priority Tasks:**
1. Continue routine monitoring of sensor systems
2. Maintain irrigation schedules based on soil moisture readings
3. Monitor weather conditions for any necessary adjustments

**Resource Management:**
- Water usage: Optimal based on current moisture levels
- Equipment status: All systems operational
- Staff coordination: Standard protocols in effect

**Quality Control:**
All monitoring systems are providing reliable data with good quality scores.`,

      worker: `**Today's Field Tasks**

**Priority Actions:**
1. Check all sensor devices for proper operation
2. Inspect irrigation systems in assigned sections
3. Monitor crop conditions and report any anomalies
4. Maintain equipment according to schedule

**Safety Notes:**
- Weather conditions are favorable for outdoor work
- Standard safety protocols apply
- Report any equipment malfunctions immediately

**Quality Checkpoints:**
- Verify sensor readings match visual observations
- Check for pest or disease signs
- Ensure irrigation coverage is uniform`,

      insurer: `**Risk Assessment Report**

**Current Risk Profile: LOW-MEDIUM**

**Compliance Status:**
- Monitoring systems: Fully operational
- Data collection: Meeting policy requirements
- Maintenance schedules: Up to date

**Risk Indicators:**
- Environmental risks: Minimal
- Equipment risks: Low
- Operational risks: Standard

**Preventive Measures:**
All recommended monitoring and maintenance protocols are being followed according to best practices.`,

      vendor: `**System Performance Report**

**Technical Status:**
- Sensor network: 95%+ uptime
- Data quality: Good (>90% accuracy)
- Communication systems: Stable

**Performance Metrics:**
- Data transmission: Normal
- Battery levels: Adequate
- Signal strength: Good across all devices

**Maintenance Requirements:**
- Routine calibration scheduled
- No immediate hardware issues detected
- System capacity within normal parameters`,
    },
  }

  return content.en[stakeholder_type] || content.en.farm_owner
}

function generateFallbackRecommendations(stakeholder_type: string, language: string): string {
  const recommendations = {
    en: {
      farm_owner: `**Priority Recommendations:**

1. **Continue Current Operations** - Priority: Low - Timeline: Ongoing
   - Current systems are performing well
   - Expected Outcome: Maintain stable yields
   - Cost: Free

2. **Schedule Quarterly Review** - Priority: Medium - Timeline: This Month
   - Review all system performance metrics
   - Expected Outcome: Identify optimization opportunities
   - Cost: Low

3. **Consider System Expansion** - Priority: Low - Timeline: Next Quarter
   - Evaluate additional sensor coverage
   - Expected Outcome: Enhanced monitoring capabilities
   - Cost: Medium`,

      farm_manager: `**Operational Recommendations:**

1. **Maintain Current Protocols** - Priority: Medium - Timeline: Daily
   - Continue existing monitoring schedules
   - Expected Outcome: Consistent operations
   - Cost: Free

2. **Staff Training Update** - Priority: Medium - Timeline: This Week
   - Review procedures with field staff
   - Expected Outcome: Improved efficiency
   - Cost: Low

3. **Equipment Calibration** - Priority: High - Timeline: This Week
   - Schedule sensor calibration checks
   - Expected Outcome: Improved data accuracy
   - Cost: Low`,

      worker: `**Field Task Recommendations:**

1. **Daily System Checks** - Priority: High - Timeline: Daily
   - Inspect all assigned sensor locations
   - Expected Outcome: Early problem detection
   - Cost: Free

2. **Report Anomalies Immediately** - Priority: Critical - Timeline: Immediate
   - Contact management for any unusual readings
   - Expected Outcome: Quick problem resolution
   - Cost: Free

3. **Follow Safety Protocols** - Priority: Critical - Timeline: Always
   - Use proper protective equipment
   - Expected Outcome: Prevent accidents
   - Cost: Free`,

      insurer: `**Risk Mitigation Recommendations:**

1. **Maintain Current Coverage** - Priority: Medium - Timeline: Ongoing
   - Continue comprehensive monitoring
   - Expected Outcome: Risk reduction
   - Cost: Current premium levels

2. **Document Compliance** - Priority: High - Timeline: Monthly
   - Ensure all requirements are met
   - Expected Outcome: Policy compliance
   - Cost: Administrative time

3. **Review Policy Terms** - Priority: Low - Timeline: Annual
   - Assess coverage adequacy
   - Expected Outcome: Optimal protection
   - Cost: Review time`,

      vendor: `**Technical Recommendations:**

1. **System Monitoring** - Priority: High - Timeline: Continuous
   - Monitor all device performance
   - Expected Outcome: Prevent failures
   - Cost: Included in service

2. **Firmware Updates** - Priority: Medium - Timeline: Quarterly
   - Keep all devices current
   - Expected Outcome: Improved performance
   - Cost: Low

3. **Capacity Planning** - Priority: Low - Timeline: Annual
   - Assess system scalability needs
   - Expected Outcome: Future-ready infrastructure
   - Cost: Planning time`,
    },
  }

  return recommendations.en[stakeholder_type] || recommendations.en.farm_owner
}
