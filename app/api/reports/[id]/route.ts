import { type NextRequest, NextResponse } from "next/server"
import mysql from "mysql2/promise"

const createConnection = async () => {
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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  let connection
  try {
    const reportId = params.id
    connection = await createConnection()

    const [reportResult] = await connection.execute(
      `
      SELECT 
        r.*,
        f.name as farm_name,
        f.farm_type,
        f.size_hectares
      FROM ai_reports r
      JOIN farms f ON r.farm_id = f.id
      WHERE r.id = ?
    `,
      [reportId],
    )

    const reports = reportResult as any[]
    if (!reports || reports.length === 0) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }

    const report = reports[0]

    return NextResponse.json({
      success: true,
      report: {
        ...report,
        farm_info: {
          name: report.farm_name,
          type: report.farm_type,
          size: report.size_hectares,
        },
      },
    })
  } catch (error) {
    console.error("Error fetching report:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  let connection
  try {
    const reportId = params.id
    const body = await request.json()
    const { read_at, sent_at } = body

    const updates: string[] = []
    const values: any[] = []

    if (read_at !== undefined) {
      updates.push("read_at = ?")
      values.push(read_at ? new Date(read_at).toISOString() : null)
    }

    if (sent_at !== undefined) {
      updates.push("sent_at = ?")
      values.push(sent_at ? new Date(sent_at).toISOString() : null)
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "No valid updates provided" }, { status: 400 })
    }

    connection = await createConnection()
    values.push(reportId)

    await connection.execute(
      `
      UPDATE ai_reports 
      SET ${updates.join(", ")}
      WHERE id = ?
    `,
      values,
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating report:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}
