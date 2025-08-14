import { type NextRequest, NextResponse } from "next/server"
import { getSubmissionById, updateSubmission } from "@/lib/db"
import { fetchEmailsFromBackend, transformEmailToSubmission } from "@/lib/email-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    
    // First try to get from email-based submissions
    try {
      const emails = await fetchEmailsFromBackend(1, 100) // Get more emails to find the right one
      const email = emails.find(e => e.id === id)
      
      if (email) {
        const submission = transformEmailToSubmission(email, 0)
        console.log(`Found email-based submission ${id}:`, {
          title: submission.title,
          hasExtractedData: !!submission.extracted_data,
          hasEmailContent: !!submission.extracted_data?.email_content,
          contentLength: submission.extracted_data?.email_content?.length || 0
        })
        return NextResponse.json(submission)
      }
    } catch (emailError) {
      console.log('Email service unavailable, falling back to mock data')
    }
    
    // Fallback to mock data
    const submission = await getSubmissionById(id)

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    return NextResponse.json(submission)
  } catch (error) {
    console.error("Error fetching submission:", error)
    return NextResponse.json({ error: "Failed to fetch submission" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()

    const result = await updateSubmission(id, body)

    if (!result) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error updating submission:", error)
    return NextResponse.json({ error: "Failed to update submission" }, { status: 500 })
  }
}
