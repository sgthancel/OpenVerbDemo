import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DEMO_DATABASE_URL!)

export interface DemoExecution {
  id?: string
  session_id: string
  user_command: string
  provider: string
  actions: any
  execution_results?: any
  status: "success" | "error"
  error?: string
  execution_time_ms?: number
  user_agent?: string
  ip_address?: string
}

export async function logDemoExecution(execution: DemoExecution) {
  try {
    const result = await sql`
      INSERT INTO demo_executions (
        session_id,
        user_command,
        provider,
        actions,
        execution_results,
        status,
        error,
        execution_time_ms,
        user_agent,
        ip_address
      ) VALUES (
        ${execution.session_id},
        ${execution.user_command},
        ${execution.provider},
        ${JSON.stringify(execution.actions)},
        ${execution.execution_results ? JSON.stringify(execution.execution_results) : null},
        ${execution.status},
        ${execution.error || null},
        ${execution.execution_time_ms || null},
        ${execution.user_agent || null},
        ${execution.ip_address || null}
      )
      RETURNING id, created_at
    `
    return result[0]
  } catch (error) {
    console.error("[v0] Failed to log demo execution to database:", error)
    // Don't throw - we don't want database logging to break the demo
    return null
  }
}

export async function getDemoExecutionStats() {
  try {
    const stats = await sql`
      SELECT * FROM demo_execution_stats
      LIMIT 30
    `
    return stats
  } catch (error) {
    console.error("[v0] Failed to get demo execution stats:", error)
    return []
  }
}
