import { neon } from "@neondatabase/serverless"
import { mockDashboardData, mockSubmissions, mockCommunications } from "./mock-data"

// Check if we have a database URL, otherwise use mock data
const databaseUrl = process.env.DATABASE_URL
const useMockData = !databaseUrl

export const sql = databaseUrl ? neon(databaseUrl) : null

export type User = {
  id: number
  email: string
  name: string
  role: string
  company: string
  created_at: string
  updated_at: string
}

export type Submission = {
  id: number
  title: string
  broker_name: string
  broker_email: string
  line_of_business: string
  premium_amount: number
  status: "pending" | "in_review" | "quoted" | "bound" | "declined"
  priority: "low" | "medium" | "high"
  risk_rating: "low" | "medium" | "high"
  communication_sources?: string[]
  extracted_data: any
  documents: any[]
  created_at: string
  updated_at: string
  assigned_to: number
  due_date: string
}

export type Communication = {
  id: number
  submission_id: number
  type: "email" | "note" | "system" | "whatsapp"
  source?: "outlook" | "whatsapp" | "system" | "teams"
  from_email?: string
  to_email?: string
  subject?: string
  content: string
  attachments?: Array<{
    id: number
    name: string
    size: string
    type: string
    url: string
  }>
  metadata?: any
  ai_analysis?: any
  created_at: string
}

// Database functions that use mock data when DB is not available
export async function getDashboardData() {
  if (useMockData) {
    return mockDashboardData
  }

  if (!sql) throw new Error("Database not configured")

  // Real database queries here
  const statusCounts = await sql`
    SELECT status, COUNT(*)::int as count
    FROM submissions
    GROUP BY status
  `

  const priorityCounts = await sql`
    SELECT priority, COUNT(*)::int as count
    FROM submissions
    GROUP BY priority
  `

  const recentSubmissions = await sql`
    SELECT s.*, u.name as assigned_name
    FROM submissions s
    LEFT JOIN users u ON s.assigned_to = u.id
    ORDER BY s.created_at DESC
    LIMIT 10
  `

  const monthlyTrends = await sql`
    SELECT 
      DATE_TRUNC('month', created_at)::date as month,
      COUNT(*)::int as submissions,
      COALESCE(AVG(premium_amount), 0)::numeric as avg_premium
    FROM submissions
    WHERE created_at >= CURRENT_DATE - INTERVAL '12 months'
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY month DESC
    LIMIT 6
  `

  const totalSubmissionsResult = await sql`SELECT COUNT(*)::int as count FROM submissions`
  const totalPremiumResult = await sql`
    SELECT COALESCE(SUM(premium_amount), 0)::numeric as total 
    FROM submissions 
    WHERE status = 'bound'
  `
  const avgProcessingTimeResult = await sql`
    SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/3600), 0)::numeric as avg_hours
    FROM submissions 
    WHERE status IN ('quoted', 'bound', 'declined')
  `

  return {
    statusCounts: statusCounts.map((row) => ({ status: row.status, count: row.count })),
    priorityCounts: priorityCounts.map((row) => ({ priority: row.priority, count: row.count })),
    recentSubmissions: recentSubmissions.map((row) => ({
      ...row,
      premium_amount: Number(row.premium_amount || 0),
    })),
    monthlyTrends: monthlyTrends.map((row) => ({
      month: row.month,
      submissions: row.submissions,
      avg_premium: Number(row.avg_premium || 0),
    })),
    metrics: {
      totalSubmissions: totalSubmissionsResult[0]?.count || 0,
      totalPremium: Number(totalPremiumResult[0]?.total || 0),
      avgProcessingTime: Math.round(Number(avgProcessingTimeResult[0]?.avg_hours || 0)),
    },
  }
}

export async function getSubmissions(filters: { status?: string; priority?: string } = {}) {
  if (useMockData) {
    let filtered = mockSubmissions
    if (filters.status && filters.status !== "all") {
      filtered = filtered.filter((s) => s.status === filters.status)
    }
    if (filters.priority && filters.priority !== "all") {
      filtered = filtered.filter((s) => s.priority === filters.priority)
    }
    return filtered
  }

  if (!sql) throw new Error("Database not configured")

  let query = `
    SELECT s.*, u.name as assigned_name 
    FROM submissions s 
    LEFT JOIN users u ON s.assigned_to = u.id
    WHERE 1=1
  `

  const params: any[] = []

  if (filters.status) {
    query += ` AND s.status = $${params.length + 1}`
    params.push(filters.status)
  }

  if (filters.priority) {
    query += ` AND s.priority = $${params.length + 1}`
    params.push(filters.priority)
  }

  query += ` ORDER BY s.created_at DESC`

  return await sql(query, params)
}

export async function getSubmissionById(id: number) {
  if (useMockData) {
    return mockSubmissions.find((s) => s.id === id) || null
  }

  if (!sql) throw new Error("Database not configured")

  const result = await sql`
    SELECT s.*, u.name as assigned_name 
    FROM submissions s 
    LEFT JOIN users u ON s.assigned_to = u.id
    WHERE s.id = ${id}
  `

  return result[0] || null
}

export async function getCommunications(submissionId: number) {
  if (useMockData) {
    return mockCommunications.filter((c) => c.submission_id === submissionId)
  }

  if (!sql) throw new Error("Database not configured")

  return await sql`
    SELECT * FROM communications 
    WHERE submission_id = ${submissionId}
    ORDER BY created_at DESC
  `
}

export async function updateSubmission(id: number, updates: Partial<Submission>) {
  if (useMockData) {
    const index = mockSubmissions.findIndex((s) => s.id === id)
    if (index !== -1) {
      mockSubmissions[index] = { ...mockSubmissions[index], ...updates }
      return mockSubmissions[index]
    }
    return null
  }

  if (!sql) throw new Error("Database not configured")

  const updateFields = Object.keys(updates)
    .map((key, index) => `${key} = $${index + 2}`)
    .join(", ")

  const values = [id, ...Object.values(updates)]

  const result = await sql(
    `UPDATE submissions SET ${updateFields}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
    values,
  )

  return result[0] || null
}

export async function testConnection() {
  if (useMockData) {
    return { connected: false, usingMockData: true }
  }

  if (!sql) {
    return { connected: false, usingMockData: false }
  }

  try {
    const result = await sql`SELECT 1 as test`
    return { connected: result.length > 0, usingMockData: false }
  } catch (error) {
    console.error("Database connection failed:", error)
    return { connected: false, usingMockData: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}
