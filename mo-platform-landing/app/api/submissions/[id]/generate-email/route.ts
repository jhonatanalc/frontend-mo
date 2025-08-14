import { type NextRequest, NextResponse } from "next/server"
import { getSubmissionById } from "@/lib/db"
import { generateEmailResponse } from "@/lib/ai"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const { decision } = await request.json()

    const submission = await getSubmissionById(id)

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    // Generate email with AI (if configured) or use mock
    let emailContent = ""

    try {
      emailContent = await generateEmailResponse(submission, decision)
    } catch (aiError) {
      console.log("AI email generation failed, using mock email:", aiError)

      // Mock email generation based on decision
      const mockEmails = {
        accept: `Dear ${submission.broker_name},

Thank you for your submission regarding "${submission.title}".

After reviewing the details, we are pleased to inform you that we are interested in providing coverage for this risk. The submission shows good risk characteristics and aligns with our underwriting appetite.

Next Steps:
- We will prepare a formal quote within 2 business days
- Please provide any additional documentation if requested
- Our underwriting team may contact you for clarification on specific details

We appreciate your business and look forward to working with you on this opportunity.

Best regards,
MO Platform Underwriting Team`,

        decline: `Dear ${submission.broker_name},

Thank you for your submission regarding "${submission.title}".

After careful review of the submission details, we regret to inform you that we are unable to provide coverage for this risk at this time. This decision is based on our current underwriting guidelines and risk appetite.

We appreciate the opportunity to review this submission and hope to work with you on future opportunities that better align with our coverage criteria.

Best regards,
MO Platform Underwriting Team`,

        request_info: `Dear ${submission.broker_name},

Thank you for your submission regarding "${submission.title}".

We have completed our initial review and are interested in moving forward. However, we require additional information to complete our underwriting assessment:

Required Information:
- Recent loss runs (past 5 years)
- Current property valuations
- Risk management procedures documentation
- Additional policy details as discussed

Please provide the requested information at your earliest convenience so we can proceed with the quotation process.

Best regards,
MO Platform Underwriting Team`,
      }

      emailContent = mockEmails[decision as keyof typeof mockEmails] || mockEmails.request_info
    }

    return NextResponse.json({
      email: emailContent,
      communication: {
        id: Date.now(),
        submission_id: id,
        type: "email",
        to_email: submission.broker_email,
        subject: `Re: ${submission.title}`,
        content: emailContent,
        metadata: { decision, status: "draft" },
        created_at: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("Error generating email:", error)
    return NextResponse.json({ error: "Failed to generate email" }, { status: 500 })
  }
}
