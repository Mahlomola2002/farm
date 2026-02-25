import { type NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title = 'Farm Monitoring Report',
      stakeholder_type = 'farm_owner',
      report_type = 'daily',
      language = 'en',
      priority = 'medium'
    } = body

    await new Promise(resolve => setTimeout(resolve, 500))

    const content = [
      'Farm Performance Summary',
      '',
      `Report Type: ${report_type}`,
      `Stakeholder: ${stakeholder_type}`,
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'Sensor Data Analysis:',
      `- Average Temperature: ${(20 + Math.random() * 10).toFixed(1)} C`,
      `- Average Soil Moisture: ${(35 + Math.random() * 25).toFixed(1)}%`,
      `- Average Light Exposure: ${Math.floor(600 + Math.random() * 800)} lux`,
      `- Average Humidity: ${(50 + Math.random() * 25).toFixed(1)}%`,
      `- Average pH Level: ${(6.2 + Math.random() * 1.2).toFixed(2)}`,
      '',
      'Key Insights:',
      '1. Soil moisture levels are within optimal range for current crops.',
      '2. Temperature fluctuations detected in the east field overnight.',
      '3. Light exposure is consistent across all greenhouse sections.',
      '',
      'Recommendations:',
      '1. Increase irrigation in Section B2 by 10% this week.',
      '2. Monitor east field temperature sensors for calibration issues.',
      '3. Consider adjusting ventilation in Greenhouse A during peak hours.',
    ].join('\n')

    return NextResponse.json({
      success: true,
      reportId: `report-${Date.now()}`,
      title,
      content,
      report_type,
      stakeholder_type,
      priority,
      generated_at: new Date().toISOString(),
      message: 'Report generated successfully'
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to generate report' },
      { status: 500 }
    )
  }
}
