import mysql from "mysql2/promise"

// TiDB connection configuration
const tidbConfig = {
  host: process.env.TIDB_HOST,
  port: Number.parseInt(process.env.TIDB_PORT || "4000"),
  user: process.env.TIDB_USER,
  password: "SAESdIVHm7WfEDv8",
  database: process.env.TIDB_DATABASE,
  ssl: {
    rejectUnauthorized: false,
  },
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000,
}

// Create connection pool for better performance
const pool = mysql.createPool({
  ...tidbConfig,
  connectionLimit: 10,
  queueLimit: 0,
})

export async function getTiDBConnection() {
  try {
    const connection = await pool.getConnection()
    return connection
  } catch (error) {
    console.error("TiDB connection error:", error)
    throw new Error("Failed to connect to TiDB Cloud")
  }
}

export function createConnection() {
  return pool
}

export { pool as tidbPool }
