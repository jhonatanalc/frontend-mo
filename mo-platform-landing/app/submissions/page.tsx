"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { Label } from "@/components/ui/label"
import { CommunicationSourceIcons } from "@/components/ui/communication-source-icons"
import { AnalysisProgress } from "@/components/prognosai/analysis-progress"
import {
  Search,
  Filter,
  Eye,
  MessageSquare,
  Bot,
  Calendar,
  DollarSign,
  Building,
  User,
  Clock,
  AlertCircle,
  CheckCircle,
  SlidersHorizontal,
  Shield,
} from "lucide-react"
import Link from "next/link"
import type { Submission } from "@/lib/db"
import { StructuredAnalysisView } from "@/components/prognosai/structured-analysis-view"
import { getDocumentProcessingStatusColor, getDocumentProcessingStatusText, getDocumentProcessingIcon } from "@/lib/document-service"

// Enhanced submission interface with new fields
interface EnhancedSubmission extends Submission {
  riskAppetiteMatch: number
  aiAnalysisAvailable: boolean
  sourceIcons: string[]
  assignedUnderwriter: string
  actionDueDate: string
  insuredName: string
  declaredValueUSD: number
  quoteDate: string
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<EnhancedSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewSubmissionDialog, setShowNewSubmissionDialog] = useState(false)
  const [showAnalysisProgress, setShowAnalysisProgress] = useState(false)
  const [selectedSubmissionForAnalysis, setSelectedSubmissionForAnalysis] = useState<EnhancedSubmission | null>(null)
  const [showStructuredAnalysis, setShowStructuredAnalysis] = useState(false)

  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [lineOfBusinessFilter, setLineOfBusinessFilter] = useState("all")
  const [assignedUnderwriterFilter, setAssignedUnderwriterFilter] = useState("all")
  const [brokerFilter, setBrokerFilter] = useState("all")
  const [riskAppetiteRange, setRiskAppetiteRange] = useState([0, 100])
  const [sortBy, setSortBy] = useState("date_newest")
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})

  useEffect(() => {
    fetchSubmissions()
  }, [statusFilter, priorityFilter, lineOfBusinessFilter, assignedUnderwriterFilter, brokerFilter])

  const fetchSubmissions = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== "all") params.append("status", statusFilter)
      if (priorityFilter !== "all") params.append("priority", priorityFilter)

      const response = await fetch(`/api/submissions?${params}`)
      const data = await response.json()

      // Enhance submissions with additional data
      const enhancedData: EnhancedSubmission[] = data.map((submission: Submission) => ({
        ...submission,
        riskAppetiteMatch: Math.floor(Math.random() * 40) + 60, // Mock data: 60-100%
        aiAnalysisAvailable: Math.random() > 0.5,
        sourceIcons: submission.communication_sources || ["outlook"],
        assignedUnderwriter: getAssignedUnderwriter(submission.assigned_to),
        actionDueDate: submission.due_date,
        insuredName: extractInsuredName(submission),
        declaredValueUSD: submission.premium_amount || 0,
        quoteDate: submission.created_at,
      }))

      setSubmissions(enhancedData)
    } catch (error) {
      console.error("Error fetching submissions:", error)
    } finally {
      setLoading(false)
    }
  }

  const getAssignedUnderwriter = (assignedTo: number | undefined) => {
    const underwriters = {
      1: "Joss Martinez",
      2: "Lalo Rodriguez",
      3: "Camila Torres",
      4: "Ivón Silva",
      5: "John Smith",
    }
    return underwriters[assignedTo as keyof typeof underwriters] || "Unassigned"
  }

  const extractInsuredName = (submission: Submission) => {
    if (submission.extracted_data?.nombreAsegurado) {
      return submission.extracted_data.nombreAsegurado
    }
    // Extract from title or use broker name as fallback
    return submission.title.split(" - ")[0] || submission.broker_name
  }

  const filteredAndSortedSubmissions = submissions
    .filter((submission) => {
      // Text search
      const searchMatch =
        searchTerm === "" ||
        submission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.broker_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.insuredName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.line_of_business.toLowerCase().includes(searchTerm.toLowerCase())

      // Risk appetite range
      const riskMatch =
        submission.riskAppetiteMatch >= riskAppetiteRange[0] && submission.riskAppetiteMatch <= riskAppetiteRange[1]

      // Date range
      const dateMatch =
        !dateRange.from ||
        !dateRange.to ||
        (new Date(submission.quoteDate) >= dateRange.from && new Date(submission.quoteDate) <= dateRange.to)

      return searchMatch && riskMatch && dateMatch
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date_newest":
          return new Date(b.quoteDate).getTime() - new Date(a.quoteDate).getTime()
        case "date_oldest":
          return new Date(a.quoteDate).getTime() - new Date(b.quoteDate).getTime()
        case "risk_highest":
          return b.riskAppetiteMatch - a.riskAppetiteMatch
        case "risk_lowest":
          return a.riskAppetiteMatch - b.riskAppetiteMatch
        case "value_highest":
          return b.declaredValueUSD - a.declaredValueUSD
        case "value_lowest":
          return a.declaredValueUSD - b.declaredValueUSD
        case "priority":
          const priorityOrder = { high: 3, medium: 2, low: 1 }
          return (
            priorityOrder[b.priority as keyof typeof priorityOrder] -
            priorityOrder[a.priority as keyof typeof priorityOrder]
          )
        default:
          return 0
      }
    })

  const analyzeSubmission = (submission: EnhancedSubmission) => {
    setSelectedSubmissionForAnalysis(submission)
    setShowAnalysisProgress(true)
  }

  const handleAnalysisComplete = () => {
    setShowAnalysisProgress(false)
    setShowStructuredAnalysis(true)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "bound":
        return "default"
      case "quoted":
        return "secondary"
      case "declined":
        return "destructive"
      case "in_review":
        return "default"
      default:
        return "outline"
    }
  }

  const getRiskAppetiteColor = (match: number) => {
    if (match >= 80) return "text-green-600 bg-green-50 border-green-200"
    if (match >= 60) return "text-yellow-600 bg-yellow-50 border-yellow-200"
    return "text-red-600 bg-red-50 border-red-200"
  }

  const getRiskAppetiteIcon = (match: number) => {
    if (match >= 80) return <CheckCircle className="h-4 w-4" />
    if (match >= 60) return <AlertCircle className="h-4 w-4" />
    return <AlertCircle className="h-4 w-4" />
  }

  const uniqueBrokers = [...new Set(submissions.map((s) => s.broker_name))]
  const uniqueUnderwriters = [...new Set(submissions.map((s) => s.assignedUnderwriter))]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto max-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">Submissions Management</h2>
          <p className="text-muted-foreground">
            Centralized dashboard for managing incoming submissions with AI-powered insights
          </p>
        </div>
        <div className="flex items-center space-x-2"></div>
      </div>

      {/* Enhanced Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <SlidersHorizontal className="h-5 w-5" />
            <span>Advanced Filters & Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* First Row - Search and Basic Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search submissions, insured names, brokers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_review">In Review</SelectItem>
                  <SelectItem value="quoted">Quoted</SelectItem>
                  <SelectItem value="bound">Bound</SelectItem>
                  <SelectItem value="declined">Declined</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Second Row - Advanced Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <Select value={lineOfBusinessFilter} onValueChange={setLineOfBusinessFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Line of Business" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Lines</SelectItem>
                  <SelectItem value="Property">Property</SelectItem>
                  <SelectItem value="Marine">Marine</SelectItem>
                  <SelectItem value="Liability">Liability</SelectItem>
                  <SelectItem value="Cyber">Cyber</SelectItem>
                  <SelectItem value="D&O">D&O</SelectItem>
                </SelectContent>
              </Select>
              <Select value={assignedUnderwriterFilter} onValueChange={setAssignedUnderwriterFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Assigned Underwriter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Underwriters</SelectItem>
                  {uniqueUnderwriters.map((underwriter) => (
                    <SelectItem key={underwriter} value={underwriter}>
                      {underwriter}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={brokerFilter} onValueChange={setBrokerFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Broker/Sender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brokers</SelectItem>
                  {uniqueBrokers.map((broker) => (
                    <SelectItem key={broker} value={broker}>
                      {broker}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date_newest">Date (Newest)</SelectItem>
                  <SelectItem value="date_oldest">Date (Oldest)</SelectItem>
                  <SelectItem value="risk_highest">Risk Match (Highest)</SelectItem>
                  <SelectItem value="risk_lowest">Risk Match (Lowest)</SelectItem>
                  <SelectItem value="value_highest">Value (Highest)</SelectItem>
                  <SelectItem value="value_lowest">Value (Lowest)</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Third Row - Risk Appetite Range and Date Range */}
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="flex-1 space-y-2">
                <Label className="text-sm font-medium">
                  Risk Appetite Match: {riskAppetiteRange[0]}% - {riskAppetiteRange[1]}%
                </Label>
                <Slider
                  value={riskAppetiteRange}
                  onValueChange={setRiskAppetiteRange}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Quote Date Range</Label>
                <DatePickerWithRange date={dateRange} setDate={setDateRange} />
              </div>
            </div>

            {/* Results Summary */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {filteredAndSortedSubmissions.length} of {submissions.length} submissions
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("")
                  setStatusFilter("all")
                  setPriorityFilter("all")
                  setLineOfBusinessFilter("all")
                  setAssignedUnderwriterFilter("all")
                  setBrokerFilter("all")
                  setRiskAppetiteRange([0, 100])
                  setDateRange({})
                  setSortBy("date_newest")
                }}
              >
                Clear All Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Submissions Cards */}
      <div className="grid gap-4 pb-6">
        {filteredAndSortedSubmissions.map((submission) => (
          <Card
            key={submission.id}
            className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-4 flex-1">
                  {/* Header Row */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-gray-900">{submission.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Building className="h-4 w-4" />
                          <span className="font-medium">{submission.insuredName}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <User className="h-4 w-4" />
                          <span>{submission.assignedUnderwriter}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getPriorityColor(submission.priority) as any}>{submission.priority}</Badge>
                      <Badge variant={getStatusColor(submission.status) as any}>
                        {submission.status.replace("_", " ")}
                      </Badge>
                      {submission.aiAnalysisAvailable && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          <Bot className="h-3 w-3 mr-1" />
                          AI Analysis Available
                        </Badge>
                      )}
                      {/* Document Processing Status Badge */}
                      {submission.extracted_data?.document_processing && (
                        <Badge 
                          variant="outline" 
                          className={`border ${getDocumentProcessingStatusColor(submission.extracted_data.document_processing.status)}`}
                        >
                          <span className="mr-1">
                            {getDocumentProcessingIcon(submission.extracted_data.document_processing.status)}
                          </span>
                          {getDocumentProcessingStatusText(submission.extracted_data.document_processing.status)}
                          {submission.extracted_data.document_processing.successCount > 0 && (
                            <span className="ml-1">
                              ({submission.extracted_data.document_processing.successCount} docs)
                            </span>
                          )}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Key Information Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Line of Business</p>
                      <div className="flex items-center space-x-1">
                        <Shield className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium">{submission.line_of_business}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Declared Value</p>
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium">${submission.declaredValueUSD.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Quote Date</p>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4 text-gray-600" />
                        <span className="text-sm">{new Date(submission.quoteDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Due Date</p>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4 text-orange-600" />
                        <span className="text-sm">{new Date(submission.actionDueDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Risk Appetite Match & Source Icons */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-medium text-muted-foreground">Sources:</span>
                        <CommunicationSourceIcons sources={submission.sourceIcons} size="sm" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => analyzeSubmission(submission)}
                        className="bg-gradient-to-r from-purple-50 to-blue-50 hover:from-purple-100 hover:to-blue-100"
                      >
                        <Bot className="mr-2 h-4 w-4" />
                        Analyze
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/submissions/${submission.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </Button>
                      {/* Document Chat Button - only show if documents are processed */}
                      {submission.extracted_data?.document_processing?.status === 'completed' && 
                       submission.extracted_data?.document_processing?.successCount > 0 ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          asChild
                          className="bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 border-green-200"
                        >
                          <Link href={`/chat?submission=${submission.id}&type=documents`}>
                            <MessageSquare className="mr-2 h-4 w-4 text-green-600" />
                            Chat with Docs
                          </Link>
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/chat?submission=${submission.id}`}>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Chat
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAndSortedSubmissions.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Filter className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No submissions found</h3>
            <p className="text-muted-foreground text-center">
              Try adjusting your search criteria or filters to find submissions.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Analysis Progress Modal */}
      {selectedSubmissionForAnalysis && showAnalysisProgress && (
        <AnalysisProgress
          open={showAnalysisProgress}
          onComplete={handleAnalysisComplete}
          submissionTitle={selectedSubmissionForAnalysis.title}
        />
      )}
      {selectedSubmissionForAnalysis && showStructuredAnalysis && (
        <StructuredAnalysisView
          open={showStructuredAnalysis}
          onClose={() => setShowStructuredAnalysis(false)}
          submissionId={selectedSubmissionForAnalysis.id}
        />
      )}
    </div>
  )
}
