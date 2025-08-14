import { NextResponse } from "next/server"
import { testConnection } from "@/lib/db"

export async function GET() {
  try {
    const connectionStatus = await testConnection()

    // Check AI configuration
    const aiConfig = {
      openai: !!process.env.OPENAI_API_KEY,
      xai: !!process.env.XAI_API_KEY,
      groq: !!process.env.GROQ_API_KEY,
      hasAnyAI: !!(process.env.OPENAI_API_KEY || process.env.XAI_API_KEY || process.env.GROQ_API_KEY),
    }

    return NextResponse.json({
      status: "ok",
      database: connectionStatus,
      ai: aiConfig,
      timestamp: new Date().toISOString(),
      message: connectionStatus.usingMockData
        ? "Using demo data - configure DATABASE_URL to connect to real database"
        : connectionStatus.connected
          ? "Database connected successfully"
          : "Database connection failed",
      aiMessage: aiConfig.hasAnyAI
        ? "AI services configured and available"
        : "AI services in demo mode - configure API keys for full functionality",
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
