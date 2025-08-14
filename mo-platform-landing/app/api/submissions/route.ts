import { type NextRequest, NextResponse } from "next/server"
import { getSubmissions, sql, type Submission } from "@/lib/db"
import { fetchEmailsFromBackend, transformEmailToSubmission } from "@/lib/email-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const search = searchParams.get("search") || ""

    const filters: { status?: string; priority?: string } = {}
    if (status && status !== "all") filters.status = status
    if (priority && priority !== "all") filters.priority = priority

    // Try to fetch emails from mo-backend first
    let submissions: Submission[] = []
    
    try {
      console.log('Fetching emails from mo-backend...')
      const emails = await fetchEmailsFromBackend(1, 50, search)
      
      if (emails && emails.length > 0) {
        console.log(`Found ${emails.length} emails, transforming to submissions...`)
        submissions = emails.map((email, index) => transformEmailToSubmission(email, index))
        
        // Apply status and priority filters to email-based submissions
        if (filters.status) {
          submissions = submissions.filter(sub => sub.status === filters.status)
        }
        if (filters.priority) {
          submissions = submissions.filter(sub => sub.priority === filters.priority)
        }
        
        console.log(`Returning ${submissions.length} email-based submissions`)
      } else {
        console.log('No emails found, falling back to mock data')
        // Fallback to mock data when no emails available
        submissions = await getSubmissions(filters)
      }
    } catch (emailError) {
      console.error('Error fetching emails, falling back to mock data:', emailError)
      // Fallback to mock data when email service is unavailable
      submissions = await getSubmissions(filters)
    }

    return NextResponse.json(submissions)
  } catch (error) {
    console.error("Error fetching submissions:", error)
    return NextResponse.json({ error: "Failed to fetch submissions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      broker_name,
      broker_email,
      line_of_business,
      premium_amount,
      priority = "medium",
      assigned_to,
      due_date,
    } = body

    const result = await sql`
      INSERT INTO submissions (
        title, broker_name, broker_email, line_of_business, 
        premium_amount, priority, assigned_to, due_date
      ) VALUES (
        ${title}, ${broker_name}, ${broker_email}, ${line_of_business},
        ${premium_amount}, ${priority}, ${assigned_to}, ${due_date}
      ) RETURNING *
    `

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("Error creating submission:", error)
    return NextResponse.json({ error: "Failed to create submission" }, { status: 500 })
  }
}
