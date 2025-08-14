"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { AIAnalysisModal } from "@/components/ui/ai-analysis-modal"
import { parseEmailContent, formatStructuredData } from "@/lib/email-parser"
import {
  Bot,
  Mail,
  FileText,
  Calendar,
  DollarSign,
  Building,
  User,
  AlertTriangle,
  CheckCircle,
  Clock,
  Send,
  Paperclip,
  Download,
  MessageCircle,
  Zap,
  Eye,
  Brain,
} from "lucide-react"
import type { Submission, Communication } from "@/lib/db"

export default function SubmissionDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [submission, setSubmission] = useState<Submission | null>(null)
  const [communications, setCommunications] = useState<Communication[]>([])
  const [loading, setLoading] = useState(true)
  const [emailContent, setEmailContent] = useState("")
  const [emailDecision, setEmailDecision] = useState<"accept" | "decline" | "request_info">("accept")
  const [generatingEmail, setGeneratingEmail] = useState(false)
  const [analysisModal, setAnalysisModal] = useState<{ open: boolean; communication: any }>({
    open: false,
    communication: null,
  })

  useEffect(() => {
    if (id) {
      fetchSubmissionDetails()
      fetchCommunications()
    }
  }, [id])

  const fetchSubmissionDetails = async () => {
    try {
      const response = await fetch(`/api/submissions/${id}`)
      const data = await response.json()
      setSubmission(data)
    } catch (error) {
      console.error("Error fetching submission:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCommunications = async () => {
    try {
      const response = await fetch(`/api/submissions/${id}/communications`)
      if (response.ok) {
        const data = await response.json()
        setCommunications(data)
      }
    } catch (error) {
      console.error("Error fetching communications:", error)
    }
  }

  const generateEmail = async () => {
    if (!submission) return

    setGeneratingEmail(true)
    try {
      const response = await fetch(`/api/submissions/${id}/generate-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: emailDecision }),
      })

      const result = await response.json()
      if (response.ok) {
        setEmailContent(result.email)
        fetchCommunications() // Refresh communications
      } else {
        alert("Error generating email: " + result.error)
      }
    } catch (error) {
      console.error("Error generating email:", error)
      alert("Error generating email")
    } finally {
      setGeneratingEmail(false)
    }
  }

  const updateSubmissionStatus = async (newStatus: string) => {
    try {
      const response = await fetch(`/api/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        fetchSubmissionDetails()
      }
    } catch (error) {
      console.error("Error updating status:", error)
    }
  }

  const handleAnalyzeEmail = (communication: any) => {
    setAnalysisModal({ open: true, communication })
  }

  const handleAnalysisComplete = (analysis: any) => {
    // Update the communication with analysis results
    setCommunications((prev) =>
      prev.map((comm) => (comm.id === analysisModal.communication?.id ? { ...comm, ai_analysis: analysis } : comm)),
    )
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "outlook":
        return (
          <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
            <Mail className="h-3 w-3 text-white" />
          </div>
        )
      case "whatsapp":
        return (
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <MessageCircle className="h-3 w-3 text-white" />
          </div>
        )
      case "system":
        return (
          <div className="w-6 h-6 bg-gray-500 rounded flex items-center justify-center">
            <Bot className="h-3 w-3 text-white" />
          </div>
        )
      default:
        return (
          <div className="w-6 h-6 bg-gray-400 rounded flex items-center justify-center">
            <Mail className="h-3 w-3 text-white" />
          </div>
        )
    }
  }

  const getFileIcon = (type: string) => {
    if (type.includes("pdf")) return "📄"
    if (type.includes("excel") || type.includes("spreadsheet")) return "📊"
    if (type.includes("word") || type.includes("document")) return "📝"
    if (type.includes("zip")) return "🗜️"
    if (type.includes("image")) return "🖼️"
    return "📎"
  }

  const formatFileSize = (size: string) => {
    return size
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!submission) {
    return <div>Submission not found</div>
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "bound":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "declined":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "quoted":
        return <FileText className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">{submission.title}</h2>
          <div className="flex items-center space-x-2">
            <Badge variant={getPriorityColor(submission.priority) as any}>{submission.priority} priority</Badge>
            <div className="flex items-center space-x-1">
              {getStatusIcon(submission.status)}
              <span className="text-sm text-muted-foreground capitalize">{submission.status.replace("_", " ")}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => window.open(`/chat?submissionId=${id}`, '_blank')}
            className="flex items-center space-x-2"
          >
            <Brain className="h-4 w-4" />
            <span>Chat with MO</span>
          </Button>
          <Select value={submission.status} onValueChange={updateSubmissionStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_review">In Review</SelectItem>
              <SelectItem value="quoted">Quoted</SelectItem>
              <SelectItem value="bound">Bound</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
          <TabsTrigger value="communications">Communications</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Submission Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Broker</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <User className="h-4 w-4" />
                      <span>{submission.broker_name}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Line of Business</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <Building className="h-4 w-4" />
                      <span>{submission.line_of_business}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Premium Amount</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <DollarSign className="h-4 w-4" />
                      <span>${submission.premium_amount?.toLocaleString()}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Due Date</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(submission.due_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Broker Email</p>
                  <p className="mt-1">{submission.broker_email}</p>
                </div>
                
                {/* Original Email Details from Logic App */}
                {submission.extracted_data?.original_email && (
                  <>
                    <Separator />
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Bot className="h-4 w-4 text-blue-600" />
                        <p className="text-sm font-medium text-blue-600">Original Email Details</p>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Email Subject</p>
                          <p className="text-sm mt-1">{submission.extracted_data.original_email.subject}</p>
                        </div>
                        
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Email To</p>
                          <p className="text-sm mt-1">{submission.to || 'Not specified'}</p>
                        </div>
                        
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Source</p>
                          <div className="flex items-center space-x-1 mt-1">
                            <Mail className="h-3 w-3" />
                            <span className="text-sm capitalize">{submission.extracted_data.original_email.source}</span>
                          </div>
                        </div>
                        
                        {submission.extracted_data.original_email.attachments_count > 0 && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground">Attachments</p>
                            <div className="flex items-center space-x-1 mt-1">
                              <Paperclip className="h-3 w-3" />
                              <span className="text-sm">{submission.extracted_data.original_email.attachments_count} file(s)</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Risk Information */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                {submission.extracted_data ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Risk Rating</p>
                      <Badge
                        variant={
                          submission.risk_rating === "high"
                            ? "destructive"
                            : submission.risk_rating === "medium"
                              ? "default"
                              : "secondary"
                        }
                      >
                        {submission.risk_rating} risk
                      </Badge>
                    </div>
                    {Object.entries(submission.extracted_data).map(
                      ([key, value]) =>
                        key !== "ai_analysis" && (
                          <div key={key}>
                            <p className="text-sm font-medium text-muted-foreground capitalize">
                              {key.replace("_", " ")}
                            </p>
                            <p className="mt-1">{typeof value === "object" ? JSON.stringify(value) : String(value)}</p>
                          </div>
                        ),
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No risk data extracted yet</p>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Email Content Card */}
          {submission.extracted_data?.email_content && (() => {
            const parsedEmail = parseEmailContent(submission.extracted_data.email_content)
            const formattedData = formatStructuredData(parsedEmail.structuredData)
            
            return (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <span>Original Email</span>
                  </CardTitle>
                  <CardDescription>Parsed content from Logic App</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Email metadata */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">Subject</p>
                        <p className="text-sm mt-1 font-medium">{parsedEmail.subject}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">Source</p>
                        <p className="text-sm mt-1 capitalize">{submission.extracted_data.original_email?.source || 'Logic App'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">Processed</p>
                        <p className="text-sm mt-1">{new Date(submission.created_at).toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Structured Data Tab */}
                    <Tabs defaultValue="structured" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="structured">Structured Data</TabsTrigger>
                        <TabsTrigger value="clean">Clean Text</TabsTrigger>
                        <TabsTrigger value="raw">Raw Content</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="structured" className="space-y-4">
                        {formattedData ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="prose prose-sm max-w-none">
                              {formattedData.split('\n\n').map((section, index) => {
                                const lines = section.split('\n')
                                const title = lines[0]
                                const content = lines.slice(1).join('\n')
                                
                                if (title.startsWith('**') && title.endsWith(':**')) {
                                  return (
                                    <div key={index} className="mb-4">
                                      <h4 className="font-semibold text-green-800 mb-1">
                                        {title.replace(/\*\*/g, '').replace(':', '')}
                                      </h4>
                                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{content}</p>
                                    </div>
                                  )
                                }
                                return (
                                  <p key={index} className="text-sm text-gray-700 whitespace-pre-wrap mb-2">
                                    {section}
                                  </p>
                                )
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-sm text-yellow-800">No structured data could be extracted from this email.</p>
                          </div>
                        )}
                      </TabsContent>
                      
                      <TabsContent value="clean" className="space-y-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-h-96 overflow-y-auto">
                          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                            {parsedEmail.cleanText || 'No clean text available'}
                          </pre>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="raw" className="space-y-4">
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
                          <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono">
                            {parsedEmail.rawHtml || 'No raw content available'}
                          </pre>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                </CardContent>
              </Card>
            )
          })()}
          
          {/* Documents/Attachments Card */}
          {submission.documents && submission.documents.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Paperclip className="h-5 w-5 text-green-600" />
                  <span>Attachments</span>
                </CardTitle>
                <CardDescription>Files attached to the original email</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {submission.documents.map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-sm">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.size} • {doc.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-5 w-5" />
                <span>AI Analysis</span>
              </CardTitle>
              <CardDescription>AI-powered analysis of the submission documents and data</CardDescription>
            </CardHeader>
            <CardContent>
              {submission.extracted_data?.ai_analysis ? (
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded-lg">
                    {submission.extracted_data.ai_analysis}
                  </pre>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No AI Analysis Yet</h3>
                  <p className="text-muted-foreground mb-4">Run AI analysis to get insights about this submission</p>
                  <Button onClick={() => window.location.reload()}>
                    <Bot className="mr-2 h-4 w-4" />
                    Run Analysis
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communications" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Email Generator */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mail className="h-5 w-5" />
                  <span>Generate Email Response</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Decision Type</label>
                  <Select value={emailDecision} onValueChange={(value: any) => setEmailDecision(value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="accept">Accept/Interested</SelectItem>
                      <SelectItem value="decline">Decline</SelectItem>
                      <SelectItem value="request_info">Request More Info</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={generateEmail} disabled={generatingEmail} className="w-full">
                  {generatingEmail ? (
                    <>
                      <Bot className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Bot className="mr-2 h-4 w-4" />
                      Generate Email
                    </>
                  )}
                </Button>
                {emailContent && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Generated Email</label>
                    <Textarea
                      value={emailContent}
                      onChange={(e) => setEmailContent(e.target.value)}
                      rows={8}
                      className="font-mono text-sm"
                    />
                    <Button className="w-full">
                      <Send className="mr-2 h-4 w-4" />
                      Send Email
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Communications History */}
            <Card>
              <CardHeader>
                <CardTitle>Communications History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {communications.length > 0 ? (
                    communications.map((comm) => (
                      <div key={comm.id} className="border rounded-lg p-4 space-y-3">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {getSourceIcon(comm.source || comm.type)}
                            <div>
                              <Badge variant={comm.type === "system" ? "secondary" : "default"}>{comm.type}</Badge>
                              {comm.ai_analysis && (
                                <Badge variant="outline" className="ml-2 text-xs">
                                  <Zap className="h-3 w-3 mr-1" />
                                  Analyzed
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-muted-foreground">
                              {new Date(comm.created_at).toLocaleString()}
                            </span>
                            {comm.type === "email" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAnalyzeEmail(comm)}
                                className="h-6 px-2 text-xs"
                              >
                                <Bot className="h-3 w-3 mr-1" />
                                Analyze
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Subject */}
                        {comm.subject && (
                          <div>
                            <p className="font-medium text-sm">{comm.subject}</p>
                          </div>
                        )}

                        {/* Content */}
                        <div className="text-sm text-muted-foreground">
                          <div className="max-h-32 overflow-y-auto">
                            {comm.content.split("\n").map((line, index) => (
                              <p key={index} className={line.trim() === "" ? "h-2" : ""}>
                                {line}
                              </p>
                            ))}
                          </div>
                        </div>

                        {/* Attachments */}
                        {comm.attachments && comm.attachments.length > 0 && (
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1 text-xs font-medium text-muted-foreground">
                              <Paperclip className="h-3 w-3" />
                              <span>
                                {comm.attachments.length} attachment{comm.attachments.length > 1 ? "s" : ""}
                              </span>
                            </div>
                            <div className="grid gap-2">
                              {comm.attachments.map((attachment: any) => (
                                <div
                                  key={attachment.id}
                                  className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs"
                                >
                                  <div className="flex items-center space-x-2">
                                    <span className="text-base">{getFileIcon(attachment.type)}</span>
                                    <div>
                                      <div className="font-medium">{attachment.name}</div>
                                      <div className="text-muted-foreground">{formatFileSize(attachment.size)}</div>
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                      <Eye className="h-3 w-3" />
                                    </Button>
                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                      <Download className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* AI Analysis Summary */}
                        {comm.ai_analysis && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-center space-x-2 mb-2">
                              <Bot className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-800">AI Analysis Summary</span>
                            </div>
                            <div className="text-xs text-blue-700 space-y-1">
                              <div>
                                Risk Level:{" "}
                                <Badge
                                  variant={comm.ai_analysis.riskLevel === "HIGH" ? "destructive" : "default"}
                                  className="text-xs"
                                >
                                  {comm.ai_analysis.riskLevel}
                                </Badge>
                              </div>
                              <div>Confidence: {comm.ai_analysis.confidence}%</div>
                              <div>Key Insights: {comm.ai_analysis.keyInsights?.length || 0} identified</div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No communications yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Documents</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Documents Uploaded</h3>
                <p className="text-muted-foreground mb-4">Upload submission documents for AI analysis</p>
                <Button>
                  <FileText className="mr-2 h-4 w-4" />
                  Upload Documents
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* AI Analysis Modal */}
      <AIAnalysisModal
        open={analysisModal.open}
        onOpenChange={(open) => setAnalysisModal({ ...analysisModal, open })}
        communication={analysisModal.communication}
        onAnalysisComplete={handleAnalysisComplete}
      />
    </div>
  )
}
