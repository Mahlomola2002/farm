import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    })

    const alertId = params.id

    const { data: alert, error } = await supabase
      .from("alerts")
      .update({
        is_resolved: true,
        resolved_at: new Date().toISOString(),
      })
      .eq("id", alertId)
      .select()
      .single()

    if (error) {
      console.error("Error resolving alert:", error)
      return NextResponse.json({ error: "Failed to resolve alert" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      alert,
    })
  } catch (error) {
    console.error("Resolve alert error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
