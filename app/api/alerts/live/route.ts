import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    })

    const { searchParams } = new URL(request.url)
    const farmId = searchParams.get("farm_id")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const includeResolved = searchParams.get("include_resolved") === "true"

    if (!farmId) {
      return NextResponse.json({ error: "farm_id is required" }, { status: 400 })
    }

    let query = supabase
      .from("alerts")
      .select("*")
      .eq("farm_id", farmId)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (!includeResolved) {
      query = query.eq("is_resolved", false)
    }

    const { data: alerts, error } = await query

    if (error) {
      console.error("Error fetching alerts:", error)
      return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      alerts: alerts || [],
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Live alerts error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
