// PrognosAI Data Model Types
// Based on the detailed JSON structure for AI Analysis

export interface PrognosAISubmission {
  id: number
  // Principal Identification
  identificacionPrincipal: {
    asuntoCorreo: string
    fechaCotizacionOriginal: string // YYYY-MM-DD format
    remitenteCotizacionOriginal: string
    aiInsight?: string
  }

  // Insured Information
  informacionAsegurado: {
    nombreAsegurado: string
    tipoNegocioRiesgo: string // e.g., "Property All Risk"
    ocupacionDetalle: string
    ubicacionPrincipal: string
    numeroUbicaciones: number
    aiInsight?: string
  }

  // Technical Coverage Details
  detallesTecnicosCobertura: {
    cedente: string
    valoresDeclarados: {
      montoUF: number
      montoUSD_aprox: number
    }
    limitePoliza: {
      montoCLF: number
      montoUSD_aprox: number
    }
    sublimitesPrincipales: Array<{
      descripcion: string
      montoCLF?: number
      montoUSD?: number
      detalles: string
    }>
    deduciblesPrincipales: Array<{
      descripcion: string
      detalles: string
      montoUSD?: number
    }>
    aiInsight?: string
  }

  // Claims History
  antecedentesSiniestralidad: {
    historialSiniestros: string
    aiInsight?: string
  }

  // Reinsurance Structure
  estructuraReaseguro: {
    solicitudReaseguroCLF: string
    solicitudReaseguroUSD: string
    aiInsight?: string
  }

  // Attached Documents
  documentosAdjuntos: {
    documentos: string[]
    aiInsight?: string
  }

  // AI Analysis Results
  aiAnalysis: {
    riskLevel: "HIGH" | "MEDIUM" | "LOW"
    confidence: number // 0-100
    overallScore: number // 0-100
    sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE"

    // Risk Factor Analysis
    riskFactors: Array<{
      factor: string
      value: string
      risk: "High" | "Medium" | "Low"
      description: string
    }>

    // AI Insights
    keyInsights: Array<{
      type: "risk" | "communication" | "premium" | "timeline"
      title: string
      description: string
      severity: "high" | "medium" | "low"
      impact: string
    }>

    // Recommendations
    recommendations: Array<{
      priority: "High" | "Medium" | "Low"
      action: string
      description: string
      timeframe: string
      rationale: string
    }>

    // Communication Analysis
    communicationAnalysis: {
      totalMessages: number
      sources: string[]
      lastActivity: string
      responseTime: string
      sentiment: string
      urgencyLevel: "High" | "Medium" | "Low"
      keyTopics: string[]
    }
  }

  // Standard submission fields
  status: "pending" | "in_review" | "quoted" | "bound" | "declined"
  priority: "high" | "medium" | "low"
  assigned_to?: number
  created_at: string
  updated_at: string
  due_date: string
}

export interface BusinessRule {
  id: number
  lineOfBusiness: "Property" | "Financial Lines" | "Marine"
  subLine?: string
  parameter: string
  acceptableRange: {
    min?: number
    max?: number
    values?: string[]
  }
  weight: number // Importance weight 0-100
  exclusionRule?: boolean
  toleranceLevel: {
    excellent: number // >90%
    good: number // 70-90%
    poor: number // <50%
  }
  created_by: number
  created_at: string
  updated_at: string
  version: number
}

export interface AppetiteConfiguration {
  id: number
  lineOfBusiness: "Property" | "Financial Lines" | "Marine"
  isActive: boolean
  rules: BusinessRule[]
  thresholds: {
    autoApproval: number // Overall score threshold
    priorityReview: number
    suggestedDecline: number
  }
  created_by: number
  created_at: string
  updated_at: string
  version: number
}

export interface PrognosAIAnalysisProgress {
  stage: number
  totalStages: number
  currentStage: {
    icon: string
    label: string
    duration: number
  }
  progress: number // 0-100
  isComplete: boolean
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  submissionId?: number
  timestamp: string
  context?: {
    dataReference?: string
    documentReference?: string
    analysisReference?: string
  }
}
