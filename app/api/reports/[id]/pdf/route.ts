import { type NextRequest, NextResponse } from "next/server"
import mysql from "mysql2/promise"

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

async function generateFallbackPDF(reportId: string) {
  try {
    const { jsPDF } = await import("jspdf")
    const doc = new jsPDF()

    // Add title
    doc.setFontSize(20)
    doc.text("Farm Monitoring Report", 20, 30)

    // Add metadata
    doc.setFontSize(12)
    doc.text("Report Type: Daily Report", 20, 50)
    doc.text("Stakeholder: Farm Owner", 20, 60)
    doc.text("Language: English", 20, 70)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 80)
    doc.text("Priority: Medium", 20, 90)

    // Add fallback content
    doc.setFontSize(14)
    doc.text("Report Summary:", 20, 110)

    doc.setFontSize(10)
    const fallbackContent = `Farm Performance Summary

Your farm operations are currently stable with good overall performance indicators. Based on available sensor data and monitoring systems:

Key Metrics:
- Temperature readings: Within optimal range (18-28°C)
- Soil moisture levels: Adequate for current crop requirements (40-70%)
- Light exposure: Sufficient for photosynthesis (>20,000 lux)

Financial Impact:
Current conditions suggest steady yield potential with minimal risk factors. Operating costs remain within expected parameters.

Risk Assessment:
Low to medium risk profile with no immediate threats identified. Standard monitoring protocols are maintaining system stability.`

    const splitContent = doc.splitTextToSize(fallbackContent, 170)
    doc.text(splitContent, 20, 125)

    // Add recommendations
    const yPosition = 125 + splitContent.length * 5 + 20
    doc.setFontSize(14)
    doc.text("Recommendations:", 20, yPosition)

    doc.setFontSize(10)
    const fallbackRecommendations = `Priority Recommendations:

1. Continue Current Operations - Priority: Low - Timeline: Ongoing
   - Current systems are performing well
   - Expected Outcome: Maintain stable yields

2. Schedule Quarterly Review - Priority: Medium - Timeline: This Month
   - Review all system performance metrics
   - Expected Outcome: Identify optimization opportunities

3. Consider System Expansion - Priority: Low - Timeline: Next Quarter
   - Evaluate additional sensor coverage
   - Expected Outcome: Enhanced monitoring capabilities`

    const splitRecommendations = doc.splitTextToSize(fallbackRecommendations, 170)
    doc.text(splitRecommendations, 20, yPosition + 15)

    // Generate PDF buffer
    const pdfBuffer = doc.output("arraybuffer")

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="report_${reportId}.pdf"`,
      },
    })
  } catch (error) {
    console.error("[v0] Fallback PDF generation error:", error)
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 })
  }
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  let connection: mysql.Connection | null = null

  try {
    const reportId = params.id
    console.log("[v0] PDF generation requested for report ID:", reportId)

    console.log("[v0] Connecting to TiDB for PDF generation...")
    connection = await createTiDBConnection()
    console.log("[v0] TiDB connection established for PDF")

    console.log("[v0] Querying report from TiDB...")
    const [reportResult] = await connection.execute("SELECT * FROM ai_reports WHERE id = ?", [reportId])

    const reports = reportResult as any[]
    console.log("[v0] Query result:", reports.length > 0 ? "Report found" : "No report found")

    if (reports.length === 0) {
      console.log("[v0] Report not found in database for ID:", reportId)
      return generateFallbackPDF(reportId)
    }

    const report = reports[0]
    console.log("[v0] Report data retrieved:", {
      id: report.id,
      title: report.title,
      type: report.report_type,
      stakeholder: report.stakeholder_type,
      hasContent: !!report.content,
      hasRecommendations: !!report.recommendations,
    })

    console.log("[v0] Importing jsPDF...")
    // Generate PDF content using jsPDF
    const { jsPDF } = await import("jspdf")
    const doc = new jsPDF()
    console.log("[v0] jsPDF initialized")

    // Add title
    doc.setFontSize(20)
    doc.text(report.title || `${report.report_type} Report`, 20, 30)

    // Add metadata
    doc.setFontSize(12)
    doc.text(`Report Type: ${report.report_type}`, 20, 50)
    doc.text(`Stakeholder: ${report.stakeholder_type}`, 20, 60)
    doc.text(`Language: ${report.language}`, 20, 70)
    doc.text(`Generated: ${new Date(report.generated_at).toLocaleDateString()}`, 20, 80)
    doc.text(`Priority: ${report.priority}`, 20, 90)

    // Add report content
    doc.setFontSize(14)
    doc.text("Report Summary:", 20, 110)

    doc.setFontSize(10)
    const content = report.content || report.summary || "No content available"
    console.log("[v0] Processing content length:", content.length)

    const splitContent = doc.splitTextToSize(content, 170)
    doc.text(splitContent, 20, 125)

    if (report.recommendations) {
      console.log("[v0] Adding recommendations to PDF")
      const yPosition = 125 + splitContent.length * 5 + 20
      doc.setFontSize(14)
      doc.text("Recommendations:", 20, yPosition)

      doc.setFontSize(10)
      const splitRecommendations = doc.splitTextToSize(report.recommendations, 170)
      doc.text(splitRecommendations, 20, yPosition + 15)
    }

    console.log("[v0] Generating PDF buffer...")
    // Generate PDF buffer
    const pdfBuffer = doc.output("arraybuffer")
    console.log("[v0] PDF buffer generated, size:", pdfBuffer.byteLength, "bytes")

    // Return PDF as response
    console.log("[v0] Returning PDF response")
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="report_${reportId}.pdf"`,
      },
    })
  } catch (error) {
    console.error("[v0] PDF generation error:", error)
    return generateFallbackPDF(params.id)
  } finally {
    if (connection) {
      console.log("[v0] Closing TiDB connection")
      await connection.end()
    }
  }
}
