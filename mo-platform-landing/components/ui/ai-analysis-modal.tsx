"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Bot,
  Brain,
  FileText,
  CheckCircle,
  TrendingUp,
  DollarSign,
  Clock,
  Shield,
  Target,
  Zap,
  Mail,
  MessageCircle,
  Video,
  AlertTriangle,
  Eye,
  Download,
  User,
  Building,
} from "lucide-react"
import { parseEmailContent, extractStructuredData } from "@/lib/email-parser"

interface AIAnalysisModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  submission?: any
  communication?: any
  onAnalysisComplete: (analysis: any) => void
}

export function AIAnalysisModal({ open, onOpenChange, submission, communication, onAnalysisComplete }: AIAnalysisModalProps) {
  // Use submission if provided, otherwise create a temporary submission from communication
  const analysisTarget = submission || (communication ? {
    id: communication.submission_id,
    title: communication.subject || 'Email Communication',
    extracted_data: {
      email_content: communication.content,
      original_email: {
        subject: communication.subject,
        body: communication.content,
        source: communication.source || 'email'
      }
    },
    communications: [communication]
  } : null)
  const [analysisStage, setAnalysisStage] = useState(0)
  const [progress, setProgress] = useState(0)
  const [analysis, setAnalysis] = useState<any>(null)
  const [showEmailView, setShowEmailView] = useState(false)

  const analysisStages = [
    { icon: FileText, label: "Scanning submission documents", duration: 1500 },
    { icon: Mail, label: "Processing email communications", duration: 2000 },
    { icon: Brain, label: "Running AI analysis models", duration: 2500 },
    { icon: Shield, label: "Evaluating risk factors", duration: 1800 },
    { icon: DollarSign, label: "Calculating premium recommendations", duration: 1200 },
    { icon: Target, label: "Generating actionable insights", duration: 1000 },
    { icon: CheckCircle, label: "Analysis complete", duration: 500 },
  ]

  useEffect(() => {
    if (open && analysisTarget) {
      setAnalysisStage(0)
      setProgress(0)
      setAnalysis(null)
      setShowEmailView(false)
      startAnalysis()
    }
  }, [open, analysisTarget])

  const startAnalysis = async () => {
    for (let i = 0; i < analysisStages.length; i++) {
      setAnalysisStage(i)

      // Animate progress for current stage
      const stageDuration = analysisStages[i].duration
      const steps = 20
      const stepDuration = stageDuration / steps

      for (let step = 0; step <= steps; step++) {
        const stageProgress = (step / steps) * 100
        const totalProgress = (i * 100 + stageProgress) / analysisStages.length
        setProgress(totalProgress)
        await new Promise((resolve) => setTimeout(resolve, stepDuration))
      }
    }

    // Generate comprehensive analysis
    const comprehensiveAnalysis = generateComprehensiveAnalysis(analysisTarget)
    setAnalysis(comprehensiveAnalysis)
    onAnalysisComplete(comprehensiveAnalysis)

    // Auto-transition to email view after a brief pause
    setTimeout(() => {
      setShowEmailView(true)
    }, 1000)
  }

  const extractInsuredInfo = (target: any) => {
    // Get email content from different possible sources
    let emailContent = ''
    
    // Priority order for getting email content:
    // 1. Direct communication content (when analyzing individual communication)
    if (target && target.content) {
      emailContent = target.content
    }
    // 2. From submission's extracted_data
    else if (target && target.extracted_data) {
      emailContent = target.extracted_data.email_content || 
                    target.extracted_data.original_email?.body || 
                    target.extracted_data.full_content || ''
    }
    // 3. From communications array (first email)
    else if (target && target.communications && target.communications.length > 0) {
      const emailComm = target.communications.find(c => c.type === 'email')
      if (emailComm) {
        emailContent = emailComm.content || ''
      }
    }

    console.log('🔍 Email content being analyzed:', emailContent?.substring(0, 200) + '...')
    
    // Use the email parser to extract structured data
    let structuredData = {}
    try {
      if (emailContent) {
        const parsedEmail = parseEmailContent(emailContent)
        structuredData = parsedEmail.structuredData
        console.log('📊 Parsed structured data:', structuredData)
      }
    } catch (error) {
      console.error('Error parsing email content:', error)
      // Fallback to direct extraction
      structuredData = extractStructuredData(emailContent)
    }

    const result = {
      insuredName: structuredData.INSURED || 'Not specified in email',
      businessType: structuredData.TYPE || 'Not specified in email',
      occupationDetails: structuredData.OCCUPANCY ? 
        structuredData.OCCUPANCY.substring(0, 300) + (structuredData.OCCUPANCY.length > 300 ? '...' : '') : 
        'Not specified in email',
      primaryLocation: structuredData.LOCATION || structuredData.MAIN_LOCATION || 'Not specified in email',
      numberOfLocations: structuredData.NUMBER_OF_LOCATIONS || 'Not specified in email',
      cedent: structuredData.CEDENT || 'Not specified in email',
      declaredValues: structuredData.DECLARED_VALUES || 'Not specified in email',
      policyLimit: structuredData.POLICY_LIMIT || 'Not specified in email'
    }

    console.log('📊 Final extracted insured info:', result)
    return result
  }

  const generateComprehensiveAnalysis = (sub: any) => {
    const isHighRisk = sub.priority === "high" || sub.risk_rating === "high"
    const hasMultipleSources = sub.communication_sources?.length > 1
    
    // Extract insured information from the submission/communication
    const insuredInfo = extractInsuredInfo(sub)

    return {
      riskLevel: isHighRisk ? "HIGH" : sub.risk_rating?.toUpperCase() || "MEDIUM",
      confidence: Math.floor(Math.random() * 15) + 85,
      sentiment: sub.status === "quoted" ? "POSITIVE" : sub.status === "declined" ? "NEGATIVE" : "NEUTRAL",
      overallScore: Math.floor(Math.random() * 20) + 75,

      keyInsights: [
        {
          type: "risk",
          title: "Risk Assessment",
          description: isHighRisk
            ? `Elevated risk profile detected. ${sub.line_of_business} line shows increased exposure factors.`
            : `Standard risk profile for ${sub.line_of_business}. Risk factors within acceptable parameters.`,
          severity: isHighRisk ? "high" : "medium",
          impact: "Critical for underwriting decision",
        },
        {
          type: "communication",
          title: "Communication Analysis",
          description: hasMultipleSources
            ? `Multi-channel communication detected across ${sub.communication_sources?.length} platforms. High broker engagement.`
            : "Single communication channel. Standard broker interaction pattern.",
          severity: hasMultipleSources ? "low" : "medium",
          impact: "Affects relationship scoring",
        },
        {
          type: "premium",
          title: "Premium Analysis",
          description: `Requested premium of $${sub.premium_amount?.toLocaleString()} ${
            sub.premium_amount > 1000000 ? "is above market average" : "aligns with market standards"
          } for this risk class.`,
          severity: sub.premium_amount > 1500000 ? "high" : "medium",
          impact: "Direct impact on profitability",
        },
        {
          type: "timeline",
          title: "Timeline Assessment",
          description: `Due date is ${Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days away. ${
            Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) < 3
              ? "Urgent response required."
              : "Adequate time for thorough review."
          }`,
          severity:
            Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) < 3 ? "high" : "low",
          impact: "Affects competitive positioning",
        },
      ],

      riskFactors: [
        {
          factor: "Line of Business",
          value: sub.line_of_business,
          risk: sub.line_of_business === "Liability" ? "High" : sub.line_of_business === "Property" ? "Medium" : "Low",
          description: `${sub.line_of_business} coverage typically ${
            sub.line_of_business === "Liability"
              ? "carries higher liability exposure"
              : sub.line_of_business === "Property"
                ? "has moderate risk factors"
                : "presents lower risk profile"
          }`,
        },
        {
          factor: "Premium Size",
          value: `$${sub.premium_amount?.toLocaleString()}`,
          risk: sub.premium_amount > 1500000 ? "High" : sub.premium_amount > 500000 ? "Medium" : "Low",
          description: `Large premium indicates ${sub.premium_amount > 1500000 ? "significant exposure requiring careful evaluation" : "standard commercial risk"}`,
        },
        {
          factor: "Broker Relationship",
          value: sub.broker_name,
          risk: "Low",
          description: "Established broker with good submission quality and communication patterns",
        },
        {
          factor: "Response Timeline",
          value: `${Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days`,
          risk: Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) < 3 ? "High" : "Low",
          description:
            Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) < 3
              ? "Tight deadline may impact thorough evaluation"
              : "Sufficient time for comprehensive review",
        },
      ],

      recommendations: [
        {
          priority: "High",
          action: "Document Review",
          description: "Complete thorough review of all submitted documentation",
          timeframe: "24 hours",
          rationale: "Essential for accurate risk assessment",
        },
        {
          priority: isHighRisk ? "High" : "Medium",
          action: "Risk Assessment",
          description: isHighRisk
            ? "Escalate to senior underwriter for detailed risk evaluation"
            : "Proceed with standard risk assessment protocols",
          timeframe: "48 hours",
          rationale: `${sub.line_of_business} line requires ${isHighRisk ? "enhanced" : "standard"} evaluation`,
        },
        {
          priority: "Medium",
          action: "Broker Communication",
          description: "Schedule follow-up call to clarify coverage requirements and address questions",
          timeframe: "72 hours",
          rationale: "Maintain strong broker relationship and ensure clear understanding",
        },
        {
          priority: sub.premium_amount > 1000000 ? "High" : "Low",
          action: "Premium Validation",
          description: "Validate premium adequacy against exposure and market conditions",
          timeframe: "48 hours",
          rationale: "Ensure competitive positioning while maintaining profitability",
        },
      ],

      communicationAnalysis: {
        totalMessages: Math.floor(Math.random() * 5) + 2,
        sources: sub.communication_sources || ["outlook"],
        lastActivity: "2 hours ago",
        responseTime: "Average 4.2 hours",
        sentiment: "Professional and collaborative",
        urgencyLevel: sub.priority === "high" ? "High" : "Medium",
        keyTopics: [
          "Coverage requirements",
          "Premium discussion",
          "Documentation requests",
          sub.line_of_business === "Property"
            ? "Property details"
            : sub.line_of_business === "Liability"
              ? "Liability limits"
              : "Risk specifics",
        ],
      },

      emailDetails: {
        subject: `Re: ${sub.title} - Quote Request`,
        from: sub.broker_email,
        to: "underwriter@mga.com",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        content: sub.extracted_data?.email_content || sub.extracted_data?.original_email?.body || generateEmailContent(sub),
        attachments: generateAttachments(sub),
        analysisScore: Math.floor(Math.random() * 20) + 80,
        keyPoints: [
          "Client seeking comprehensive coverage",
          "Flexible on premium within reason",
          "Established relationship with current carrier",
          "Looking for improved service levels",
        ],
        originalEmailContent: sub.extracted_data?.email_content || sub.extracted_data?.original_email?.body || 'No email content available',
      },

      // Add extracted insured information
      insuredInformation: insuredInfo,
    }
  }

  const generateEmailContent = (sub: any) => {
    return `Dear Underwriting Team,

I hope this email finds you well. I'm writing to follow up on our ${sub.line_of_business.toLowerCase()} submission for ${sub.title}.

Our client is seeking comprehensive coverage with the following key requirements:
- Premium budget: $${sub.premium_amount?.toLocaleString()}
- Coverage effective date: ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
- Policy term: 12 months

The client has been with their current carrier for several years but is looking to make a change due to service concerns and competitive pricing needs. They value:
- Responsive claims handling
- Competitive premium rates  
- Strong financial ratings
- Excellent customer service

I've attached all relevant documentation including:
- Completed application
- Loss runs (5 years)
- Financial statements
- Risk management procedures

Please let me know if you need any additional information to move forward with the quotation process. The client is hoping to make a decision within the next ${Math.ceil((new Date(sub.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days.

Thank you for your time and consideration. I look forward to working with you on this opportunity.

Best regards,
${sub.broker_name}
Senior Broker
${sub.broker_name.split(" ")[1]} Insurance Services
${sub.broker_email}
Phone: (555) 123-4567`
  }

  const generateAttachments = (sub: any) => {
    const baseAttachments = [
      {
        id: 1,
        name: `${sub.line_of_business}_Application.pdf`,
        size: "2.4 MB",
        type: "application/pdf",
        analysisResult: "Complete application with all required fields",
      },
      {
        id: 2,
        name: "Loss_Runs_5_Years.xlsx",
        size: "156 KB",
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        analysisResult: "Clean loss history with minor claims only",
      },
      {
        id: 3,
        name: "Financial_Statements.pdf",
        size: "890 KB",
        type: "application/pdf",
        analysisResult: "Strong financial position, stable revenue growth",
      },
    ]

    if (sub.line_of_business === "Property") {
      baseAttachments.push({
        id: 4,
        name: "Property_Inspection_Report.pdf",
        size: "3.2 MB",
        type: "application/pdf",
        analysisResult: "Recent inspection shows good maintenance and safety measures",
      })
    }

    return baseAttachments
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "outlook":
        return <Mail className="h-4 w-4 text-blue-600" />
      case "whatsapp":
        return <MessageCircle className="h-4 w-4 text-green-600" />
      case "teams":
        return <Video className="h-4 w-4 text-purple-600" />
      default:
        return <Mail className="h-4 w-4 text-gray-600" />
    }
  }

  const getRiskColor = (level: string) => {
    switch (level?.toLowerCase()) {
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "low":
        return "text-green-600 bg-green-50 border-green-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getFileIcon = (type: string) => {
    if (type.includes("pdf")) return "📄"
    if (type.includes("excel") || type.includes("spreadsheet")) return "📊"
    if (type.includes("word") || type.includes("document")) return "📝"
    return "📎"
  }

  if (!analysisTarget) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-blue-600" />
            <span>AI Analysis - {analysisTarget?.title || 'Communication Analysis'}</span>
          </DialogTitle>
        </DialogHeader>

        {!showEmailView ? (
          <div className="space-y-6 py-6">
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-blue-200"></div>
                <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
                <Bot className="absolute inset-0 m-auto h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Analyzing Submission</h3>
              <p className="text-muted-foreground">MO is processing all submission data and communications...</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Analysis Progress</span>
                <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-3" />

              <div className="space-y-3">
                {analysisStages.map((stage, index) => {
                  const StageIcon = stage.icon
                  const isActive = index === analysisStage
                  const isComplete = index < analysisStage

                  return (
                    <div
                      key={index}
                      className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                        isActive
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : isComplete
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "text-muted-foreground border border-gray-200"
                      }`}
                    >
                      <div
                        className={`p-2 rounded-full ${
                          isActive ? "bg-blue-200" : isComplete ? "bg-green-200" : "bg-gray-200"
                        }`}
                      >
                        <StageIcon className={`h-4 w-4 ${isActive ? "animate-pulse" : ""}`} />
                      </div>
                      <span className="text-sm font-medium flex-1">{stage.label}</span>
                      {isActive && <Zap className="h-4 w-4 animate-pulse ml-auto" />}
                      {isComplete && <CheckCircle className="h-4 w-4 ml-auto" />}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <ScrollArea className="h-[80vh]">
            <div className="space-y-6 py-4">
              {/* Analysis Summary Header */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium">Risk Level</span>
                    </div>
                    <Badge variant={getRiskColor(analysis.riskLevel) as any} className="text-sm">
                      {analysis.riskLevel}
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium">Confidence</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600">{analysis.confidence}%</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Target className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium">Overall Score</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">{analysis.overallScore}/100</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium">Sentiment</span>
                    </div>
                    <Badge variant="outline" className="text-sm">
                      {analysis.sentiment}
                    </Badge>
                  </CardContent>
                </Card>
              </div>

              {/* Principal Identification & Insured Information */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Principal Identification */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="h-5 w-5 text-blue-600" />
                      <span>Principal Identification</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Cedent</span>
                      <div className="text-base font-semibold mt-1">{analysis.insuredInformation.cedent}</div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Declared Values</span>
                      <div className="text-base mt-1">{analysis.insuredInformation.declaredValues}</div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Policy Limit</span>
                      <div className="text-base mt-1">{analysis.insuredInformation.policyLimit}</div>
                    </div>
                  </CardContent>
                </Card>

                {/* Insured Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Building className="h-5 w-5 text-green-600" />
                      <span>Insured Information</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Insured Name</span>
                      <div className="text-base font-semibold mt-1">{analysis.insuredInformation.insuredName}</div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Business Type</span>
                      <div className="text-base mt-1">{analysis.insuredInformation.businessType}</div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Occupation Details</span>
                      <div className="text-base mt-1">{analysis.insuredInformation.occupationDetails}</div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Primary Location</span>
                      <div className="text-base mt-1">{analysis.insuredInformation.primaryLocation}</div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Number of Locations</span>
                      <div className="text-base font-semibold mt-1">{analysis.insuredInformation.numberOfLocations}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Email Content Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <span>Email Communication Analysis</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Email Header */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">From:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <User className="h-4 w-4" />
                          <span>{analysis.emailDetails.from}</span>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">Subject:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <Mail className="h-4 w-4" />
                          <span>{analysis.emailDetails.subject}</span>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">Received:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <Clock className="h-4 w-4" />
                          <span>{new Date(analysis.emailDetails.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">Analysis Score:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <TrendingUp className="h-4 w-4" />
                          <span className="font-semibold text-green-600">
                            {analysis.emailDetails.analysisScore}/100
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Email Content */}
                  <div>
                    <h4 className="font-medium mb-2">Email Content:</h4>
                    <div className="bg-white border rounded-lg p-4 max-h-64 overflow-y-auto">
                      <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                        {analysis.emailDetails.content}
                      </pre>
                    </div>
                  </div>

                  {/* Parsed Email Content */}
                  <div>
                    <h4 className="font-medium mb-2 flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-purple-600" />
                      <span>Email Content Analysis:</span>
                      <Badge variant="outline" className="text-xs">
                        {analysis.emailDetails.originalEmailContent !== 'No email content available' && 
                         analysis.emailDetails.originalEmailContent.length > 0 ? 'From Logic App' : 'Mock Data'}
                      </Badge>
                    </h4>
                    
                    <Tabs defaultValue="clean" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="clean">Clean Text</TabsTrigger>
                        <TabsTrigger value="raw">Raw Content</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="clean">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-h-64 overflow-y-auto">
                          <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                            {(() => {
                              try {
                                const parsedEmail = parseEmailContent(analysis.emailDetails.originalEmailContent)
                                return parsedEmail.cleanText || 'No clean text available'
                              } catch (error) {
                                return analysis.emailDetails.originalEmailContent || 'No email content available'
                              }
                            })()}
                          </pre>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="raw">
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-64 overflow-y-auto">
                          <pre className="whitespace-pre-wrap text-xs text-gray-700 font-mono">
                            {analysis.emailDetails.originalEmailContent || 'No email content available'}
                          </pre>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Key Points Identified:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {analysis.emailDetails.keyPoints.map((point: string, index: number) => (
                        <div key={index} className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Attachments Analysis */}
                  <div>
                    <h4 className="font-medium mb-2">Attachments Analysis:</h4>
                    <div className="space-y-2">
                      {analysis.emailDetails.attachments.map((attachment: any) => (
                        <div
                          key={attachment.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded border"
                        >
                          <div className="flex items-center space-x-3">
                            <span className="text-lg">{getFileIcon(attachment.type)}</span>
                            <div>
                              <div className="font-medium text-sm">{attachment.name}</div>
                              <div className="text-xs text-muted-foreground">{attachment.size}</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="text-xs text-green-600 max-w-xs">{attachment.analysisResult}</div>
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
                </CardContent>
              </Card>

              {/* Risk Factors */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <span>Risk Factor Analysis</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.riskFactors.map((factor: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{factor.factor}</h4>
                          <Badge variant={getRiskColor(factor.risk) as any}>{factor.risk} Risk</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mb-2">
                          <strong>Value:</strong> {factor.value}
                        </div>
                        <p className="text-sm">{factor.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Key Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-purple-600" />
                    <span>AI Insights</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.keyInsights.map((insight: any, index: number) => (
                      <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(insight.severity)}`}>
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium">{insight.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {insight.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm mb-2">{insight.description}</p>
                        <div className="text-xs font-medium opacity-75">Impact: {insight.impact}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5 text-green-600" />
                    <span>Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.recommendations.map((rec: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{rec.action}</h4>
                          <div className="flex items-center space-x-2">
                            <Badge
                              variant={
                                rec.priority === "High"
                                  ? "destructive"
                                  : rec.priority === "Medium"
                                    ? "default"
                                    : "secondary"
                              }
                            >
                              {rec.priority}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {rec.timeframe}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
                        <div className="text-xs text-gray-600">
                          <strong>Rationale:</strong> {rec.rationale}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Communication Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageCircle className="h-5 w-5 text-blue-600" />
                    <span>Communication Summary</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Total Messages:</span>
                        <div className="text-lg font-semibold">{analysis.communicationAnalysis.totalMessages}</div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Response Time:</span>
                        <div className="text-lg font-semibold">{analysis.communicationAnalysis.responseTime}</div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Last Activity:</span>
                        <div className="text-lg font-semibold">{analysis.communicationAnalysis.lastActivity}</div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Communication Sources:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          {analysis.communicationAnalysis.sources.map((source: string, index: number) => (
                            <div key={index} className="flex items-center space-x-1">
                              {getSourceIcon(source)}
                              <span className="text-sm capitalize">{source}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Sentiment:</span>
                        <div className="text-lg font-semibold">{analysis.communicationAnalysis.sentiment}</div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Key Topics:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {analysis.communicationAnalysis.keyTopics.map((topic: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  )
}
