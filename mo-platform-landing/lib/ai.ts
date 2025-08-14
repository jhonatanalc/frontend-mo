export const model = null // Will be set when AI SDK is properly configured

export async function analyzeSubmission(documentContent: string, submissionData: any) {
  // Check if AI is configured
  if (!process.env.OPENAI_API_KEY && !process.env.XAI_API_KEY && !process.env.GROQ_API_KEY) {
    throw new Error("AI SDK not configured")
  }

  try {
    const { generateText } = await import("ai")
    const { openai } = await import("@ai-sdk/openai")

    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: `You are MO, an AI underwriting co-pilot for the reinsurance sector. 
      Analyze the provided submission document and extract key underwriting data points.
      Focus on risk assessment, premium recommendations, and any red flags.`,
      prompt: `Analyze this submission:
      
      Document Content: ${documentContent}
      
      Submission Data: ${JSON.stringify(submissionData, null, 2)}
      
      Please provide:
      1. Risk Assessment (Low/Medium/High)
      2. Key Risk Factors
      3. Premium Recommendation
      4. Any concerns or red flags
      5. Recommended next steps`,
    })

    return text
  } catch (error) {
    throw new Error("AI analysis failed: " + (error instanceof Error ? error.message : "Unknown error"))
  }
}

export async function generateEmailResponse(submissionData: any, decision: "accept" | "decline" | "request_info") {
  // Check if AI is configured
  if (!process.env.OPENAI_API_KEY && !process.env.XAI_API_KEY && !process.env.GROQ_API_KEY) {
    throw new Error("AI SDK not configured")
  }

  try {
    const { generateText } = await import("ai")
    const { openai } = await import("@ai-sdk/openai")

    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: `You are MO, an AI assistant that helps underwriters communicate with brokers. 
      Generate professional, context-aware email responses based on underwriting decisions.`,
      prompt: `Generate an email response for this submission:
      
      Submission: ${submissionData.title}
      Broker: ${submissionData.broker_name}
      Decision: ${decision}
      Line of Business: ${submissionData.line_of_business}
      Premium: $${submissionData.premium_amount?.toLocaleString()}
      
      ${decision === "decline" ? "Provide a professional decline with general reasoning." : ""}
      ${decision === "accept" ? "Provide a positive response indicating interest to proceed." : ""}
      ${decision === "request_info" ? "Request additional information needed for underwriting." : ""}
      
      Keep it professional and concise.`,
    })

    return text
  } catch (error) {
    throw new Error("AI email generation failed: " + (error instanceof Error ? error.message : "Unknown error"))
  }
}

export function createChatStream(messages: any[]) {
  // This function is only called when AI is properly configured
  const { streamText } = require("ai")
  const { openai } = require("@ai-sdk/openai")

  return streamText({
    model: openai("gpt-4o"),
    system: `You are MO, an AI underwriting co-pilot. You help underwriters analyze submissions, 
    answer questions about documents, and provide insights for decision-making. 
    Be concise, professional, and focus on actionable insights.`,
    messages,
  })
}
