"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { TrendingUp, Clock, DollarSign, FileText, CheckCircle, XCircle, Database, AlertCircle } from "lucide-react"
import Link from "next/link"

interface DashboardData {
  statusCounts: Array<{ status: string; count: number }>
  priorityCounts: Array<{ priority: string; count: number }>
  recentSubmissions: Array<any>
  monthlyTrends: Array<{ month: string; submissions: number; avg_premium: number }>
  metrics: {
    totalSubmissions: number
    totalPremium: number
    avgProcessingTime: number
  }
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usingMockData, setUsingMockData] = useState(false)

  useEffect(() => {
    fetchDashboardData()
    checkDatabaseStatus()
  }, [])

  const checkDatabaseStatus = async () => {
    try {
      const response = await fetch("/api/health")
      const health = await response.json()
      setUsingMockData(health.database?.usingMockData || false)
    } catch (error) {
      console.error("Error checking database status:", error)
    }
  }

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/analytics/dashboard")

      if (!response.ok) {
        const errorText = await response.text()
        console.error("API Error:", errorText)
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const dashboardData = await response.json()

      if (dashboardData.error) {
        console.error("Dashboard API Error:", dashboardData.error, dashboardData.details)
        throw new Error(dashboardData.error)
      }

      setData(dashboardData)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      setError(error instanceof Error ? error.message : "Unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (error) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-red-500 mb-4">
              <AlertCircle className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Error Loading Dashboard</h3>
            <p className="text-muted-foreground text-center mb-4">{error}</p>
            <Button
              onClick={() => {
                setError(null)
                setLoading(true)
                fetchDashboardData()
              }}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!data) {
    return <div>Error loading dashboard data</div>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "bound":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "declined":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "quoted":
        return <FileText className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      case "low":
        return "secondary"
      default:
        return "default"
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href="/submissions">View All Submissions</Link>
          </Button>
        </div>
      </div>

      {/* Mock Data Warning */}
      {usingMockData && (
        <Alert>
          <Database className="h-4 w-4" />
          <AlertDescription>
            Currently using demo data. Configure your DATABASE_URL environment variable to connect to a real database.
            <Link href="/api/health" className="ml-2 underline">
              Check system status
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.metrics.totalSubmissions}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Premium</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(data.metrics.totalPremium / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Processing Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.metrics.avgProcessingTime}h</div>
            <p className="text-xs text-muted-foreground">-15% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hit Ratio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68%</div>
            <p className="text-xs text-muted-foreground">+3% from last month</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="submissions">Recent Submissions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Status Distribution */}
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Submission Status Distribution</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <div className="space-y-4">
                  {data.statusCounts.map((item) => (
                    <div key={item.status} className="flex items-center">
                      {getStatusIcon(item.status)}
                      <div className="ml-2 space-y-1 flex-1">
                        <p className="text-sm font-medium leading-none capitalize">{item.status.replace("_", " ")}</p>
                        <Progress value={(item.count / data.metrics.totalSubmissions) * 100} className="h-2" />
                      </div>
                      <div className="ml-auto font-medium">{item.count}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Priority Distribution */}
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Priority Distribution</CardTitle>
                <CardDescription>Current submission priorities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.priorityCounts.map((item) => (
                    <div key={item.priority} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant={getPriorityColor(item.priority) as any}>{item.priority}</Badge>
                      </div>
                      <div className="font-medium">{item.count}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="submissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Submissions</CardTitle>
              <CardDescription>Latest submissions requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.recentSubmissions.map((submission) => (
                  <div key={submission.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{submission.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {submission.broker_name} • {submission.line_of_business}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getPriorityColor(submission.priority) as any}>{submission.priority}</Badge>
                      <Badge variant="outline">{submission.status}</Badge>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/submissions/${submission.id}`}>View</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>Submission volume and premium trends over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.monthlyTrends.map((trend, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">
                        {new Date(trend.month).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">{trend.submissions} submissions</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(trend.avg_premium / 1000).toFixed(0)}K</p>
                      <p className="text-sm text-muted-foreground">Avg Premium</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
