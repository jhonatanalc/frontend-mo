import { type NextRequest, NextResponse } from "next/server"
import { getSubmissionById, updateSubmission } from "@/lib/db"
import { analyzeSubmission } from "@/lib/ai"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const submission = await getSubmissionById(id)

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    // Simulate document content
    const documentContent = `
      Submission: ${submission.title}
      Line of Business: ${submission.line_of_business}
      Premium: $${submission.premium_amount}
      Broker: ${submission.broker_name}
      Extracted Data: ${JSON.stringify(submission.extracted_data)}
    `

    // Analyze with AI (if AI SDK is configured)
    let analysis = "AI analysis not available - please configure AI SDK with API keys"

    try {
      analysis = await analyzeSubmission(documentContent, submission)
    } catch (aiError) {
      console.log("AI analysis failed, using mock analysis:", aiError)
      analysis = `Mock AI Analysis for ${submission.title}:

Risk Assessment: ${submission.risk_rating?.toUpperCase() || "MEDIUM"}

Key Risk Factors:
- Line of business: ${submission.line_of_business}
- Premium amount: $${submission.premium_amount?.toLocaleString()}
- Broker relationship: ${submission.broker_name}

Premium Recommendation: 
Current request of $${submission.premium_amount?.toLocaleString()} appears reasonable for this risk profile.

Recommended Next Steps:
1. Review additional documentation
2. Verify coverage limits
3. Confirm underwriting guidelines compliance`
    }

    // Update submission with analysis
    const updatedSubmission = await updateSubmission(id, {
      extracted_data: {
        ...submission.extracted_data,
        ai_analysis: analysis,
      },
    })

    return NextResponse.json({ analysis, submission: updatedSubmission })
  } catch (error) {
    console.error("Error analyzing submission:", error)
    return NextResponse.json({ error: "Failed to analyze submission" }, { status: 500 })
  }
}
