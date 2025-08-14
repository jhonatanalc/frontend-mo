import { type NextRequest, NextResponse } from "next/server"
import { getDashboardData } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const data = await getDashboardData()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching dashboard analytics:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch analytics",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
