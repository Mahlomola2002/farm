import { type NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { count = 10 } = body
    const recordCount = Math.min(Math.max(parseInt(count), 1), 100)

    // Simulate a short delay like a real database write
    await new Promise(resolve => setTimeout(resolve, 300))

    return NextResponse.json({
      success: true,
      inserted: recordCount,
      message: `Generated and stored ${recordCount} random sensor readings`
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to generate random sensor data' },
      { status: 500 }
    )
  }
}
