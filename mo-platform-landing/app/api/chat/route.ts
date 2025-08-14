import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { messages, submissionId } = await request.json()

    // Check if we have AI SDK configured
    const hasAIConfig = process.env.OPENAI_API_KEY || process.env.XAI_API_KEY || process.env.GROQ_API_KEY

    if (!hasAIConfig) {
      // Return mock streaming response when AI is not configured
      return new Response(
        new ReadableStream({
          start(controller) {
            const lastMessage = messages[messages.length - 1]?.content || ""

            // Generate mock response based on the user's question
            const mockResponse = generateMockResponse(lastMessage, submissionId)

            // Simulate streaming by sending chunks
            const chunks = mockResponse.split(" ")
            let index = 0

            const sendChunk = () => {
              if (index < chunks.length) {
                const chunk = chunks[index] + (index < chunks.length - 1 ? " " : "")
                controller.enqueue(new TextEncoder().encode(`0:"${chunk}"\n`))
                index++
                setTimeout(sendChunk, 50) // Simulate typing delay
              } else {
                controller.close()
              }
            }

            sendChunk()
          },
        }),
        {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "X-Vercel-AI-Data-Stream": "v1",
          },
        },
      )
    }

    // If AI is configured, use the real AI SDK
    const { streamText } = await import("ai")
    const { createChatStream } = await import("@/lib/ai")

    const result = await streamText({
      model: createChatStream(messages).model,
      system: `You are MO, an AI underwriting co-pilot for the reinsurance sector. 
      ${submissionId ? `You are analyzing submission ID ${submissionId}. Use this context to answer questions about the specific submission.` : ""}
      Help underwriters analyze submissions, answer questions about documents, 
      and provide insights for decision-making. Be concise and professional.`,
      messages,
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error("Error in chat:", error)

    // Return a simple error response that the frontend can handle
    return new Response(
      JSON.stringify({
        error: "Chat service temporarily unavailable. Please configure AI API keys or try again later.",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}

function generateMockResponse(userMessage: string, submissionId?: string): string {
  const message = userMessage.toLowerCase()

  // Context-aware responses based on submission ID
  if (submissionId) {
    if (message.includes("risk") || message.includes("assessment")) {
      return `Based on my analysis of submission ${submissionId}, I can see this is a ${getSubmissionType(submissionId)} risk. The key risk factors include the line of business, premium amount, and broker relationship. The current risk rating appears appropriate given the submission details. Would you like me to elaborate on any specific risk factors?`
    }

    if (message.includes("premium") || message.includes("price")) {
      return `For submission ${submissionId}, the requested premium appears to be in line with market standards for this type of risk. Based on the submission details, I'd recommend reviewing the coverage limits and ensuring they align with the exposure. The pricing strategy should consider the broker relationship and competitive landscape.`
    }

    if (message.includes("claim") || message.includes("history")) {
      return `Looking at submission ${submissionId}, the claims history shows some relevant patterns. I'd recommend requesting additional loss runs for the past 5 years to get a complete picture. Any recent claims should be analyzed for their impact on the current risk profile.`
    }

    if (message.includes("recommend") || message.includes("next")) {
      return `For submission ${submissionId}, I recommend the following next steps: 1) Review all submitted documentation for completeness, 2) Verify coverage limits align with exposure, 3) Consider requesting additional underwriting information if needed, 4) Evaluate the competitive landscape for pricing guidance. Would you like me to elaborate on any of these recommendations?`
    }
  }

  // General responses
  if (message.includes("hello") || message.includes("hi") || message.includes("help")) {
    return `Hello! I'm MO, your AI underwriting co-pilot. I'm here to help you analyze submissions, review documents, and provide underwriting insights. You can ask me about risk assessments, premium recommendations, claims analysis, or any other underwriting questions. How can I assist you today?`
  }

  if (message.includes("risk")) {
    return `Risk assessment is one of my core capabilities. I can help you evaluate various risk factors including geographic exposure, industry-specific risks, claims history, and coverage adequacy. For the most accurate analysis, I'd need to review the specific submission details. What particular risk aspects would you like me to focus on?`
  }

  if (message.includes("premium") || message.includes("pricing")) {
    return `Premium analysis involves multiple factors including risk exposure, market conditions, loss history, and competitive positioning. I can help you evaluate whether the requested premium is appropriate for the risk profile. Would you like me to analyze a specific submission's pricing strategy?`
  }

  if (message.includes("document") || message.includes("analysis")) {
    return `I can analyze various types of underwriting documents including applications, loss runs, financial statements, and risk surveys. My analysis focuses on extracting key risk indicators, identifying potential red flags, and highlighting areas that need additional attention. Do you have specific documents you'd like me to review?`
  }

  if (message.includes("compare") || message.includes("similar")) {
    return `Comparative analysis is valuable for underwriting decisions. I can help compare similar risks, benchmark against industry standards, and identify trends in your portfolio. This helps ensure consistent underwriting and competitive positioning. What type of comparison would be most helpful?`
  }

  // Default response
  return `I understand you're asking about "${userMessage}". As your AI underwriting co-pilot, I can help with risk assessment, premium analysis, document review, and underwriting recommendations. Could you provide more specific details about what you'd like me to analyze? For example, you could ask about specific risk factors, coverage adequacy, or competitive positioning for a particular submission.`
}

function getSubmissionType(submissionId: string): string {
  // Mock submission types based on ID
  const types = ["property", "liability", "marine", "cyber", "D&O"]
  const index = Number.parseInt(submissionId) % types.length
  return types[index]
}
