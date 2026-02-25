import { type NextRequest, NextResponse } from 'next/server'

const mockReports = [
  {
    id: 'report-1',
    title: 'Daily Farm Summary',
    content: 'Temperature averaged 25.3C across all sections. Soil moisture optimal.',
    stakeholder_type: 'farm_owner',
    report_type: 'daily',
    language: 'en',
    priority: 'medium',
    generated_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'report-2',
    title: 'Weekly Crop Health Report',
    content: 'All crops showing healthy growth patterns. pH levels stable at 6.8.',
    stakeholder_type: 'farm_owner',
    report_type: 'weekly',
    language: 'en',
    priority: 'high',
    generated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'report-3',
    title: 'Irrigation System Status',
    content: 'Irrigation efficiency at 92%. Recommend maintenance on Zone B2 sprinklers.',
    stakeholder_type: 'worker',
    report_type: 'daily',
    language: 'en',
    priority: 'low',
    generated_at: new Date(Date.now() - 172800000).toISOString(),
  },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get('limit') || '10')
  const type = searchParams.get('type')

  let reports = mockReports
  if (type) {
    reports = reports.filter(r => r.report_type === type)
  }

  return NextResponse.json({
    success: true,
    reports: reports.slice(0, limit)
  })
}
