import { type NextRequest, NextResponse } from "next/server"
import { getCommunications } from "@/lib/db"
import { fetchEmailsFromBackend } from "@/lib/email-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    
    // First try to get from email-based data
    try {
      const emails = await fetchEmailsFromBackend(1, 100)
      const email = emails.find(e => e.id === id)
      
      if (email) {
        // Create communication from the email data
        const communication = {
          id: email.id,
          submission_id: id,
          type: "email" as const,
          source: email.source === 'Azure Logic App' ? "outlook" as const : "system" as const,
          from_email: email.to, // Assuming 'to' contains sender info
          to_email: "underwriter@mga.com",
          subject: email.subject,
          content: email.body,
          attachments: email.attachments?.map((att, index) => ({
            id: index + 1,
            name: att.name,
            size: `${(att.size / 1024).toFixed(1)} KB`,
            type: att.type,
            url: `#attachment-${index}`
          })) || [],
          metadata: {
            source: email.source,
            extractedData: email.extractedData
          },
          created_at: email.timestamp
        }
        
        console.log(`Created communication from email ${id}:`, {
          subject: communication.subject,
          hasContent: !!communication.content,
          contentLength: communication.content?.length || 0,
          source: communication.source,
          attachmentsCount: communication.attachments?.length || 0
        })
        
        return NextResponse.json([communication])
      }
    } catch (emailError) {
      console.log('Email service unavailable, falling back to mock data')
    }
    
    // Fallback to mock data
    const communications = await getCommunications(id)
    return NextResponse.json(communications)
  } catch (error) {
    console.error("Error fetching communications:", error)
    return NextResponse.json({ error: "Failed to fetch communications" }, { status: 500 })
  }
}
