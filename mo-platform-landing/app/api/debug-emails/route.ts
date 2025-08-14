import { NextResponse } from "next/server"
import { fetchEmailsFromBackend } from "@/lib/email-service"

export async function GET() {
  try {
    // Fetch emails from backend to see what we're receiving
    const emails = await fetchEmailsFromBackend(1, 10)
    
    return NextResponse.json({
      success: true,
      emailCount: emails.length,
      emails: emails.map(email => ({
        id: email.id,
        subject: email.subject,
        source: email.source,
        hasBody: !!email.body,
        bodyPreview: email.body ? email.body.substring(0, 200) + '...' : 'No body',
        bodyLength: email.body ? email.body.length : 0,
        extractedData: email.extractedData,
        attachmentsCount: email.attachments?.length || 0
      }))
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      usingMockData: true
    })
  }
}