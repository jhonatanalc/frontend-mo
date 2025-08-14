"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Target,
  Shield,
  BarChart3,
  TrendingUp,
  Brain,
  AlertTriangle,
  Clock,
  MapPin,
  Building,
  User,
  Mail,
  MessageCircle,
  Video,
} from "lucide-react"
import type { PrognosAISubmission } from "@/lib/prognosai-types"

interface StructuredAnalysisViewProps {
  open: boolean
  onClose: () => void
  submissionId: number
}

export function StructuredAnalysisView({ open, onClose, submissionId }: StructuredAnalysisViewProps) {
  const [submission, setSubmission] = useState<PrognosAISubmission | null>(null)

  useEffect(() => {
    if (open && submissionId) {
      // Generate mock PrognosAI submission data
      const mockSubmission: PrognosAISubmission = {
        id: submissionId,
        identificacionPrincipal: {
          asuntoCorreo: "Cotización Seguro Todo Riesgo - Complejo Oficinas Centro",
          fechaCotizacionOriginal: "2024-01-25",
          remitenteCotizacionOriginal: "mjohnson@brokers.com",
          aiInsight: "Email principal identificado correctamente con información completa del solicitante",
        },
        informacionAsegurado: {
          nombreAsegurado: "Complejo Oficinas Centro S.A.",
          tipoNegocioRiesgo: "Property All Risk",
          ocupacionDetalle: "Oficinas comerciales y espacios de coworking",
          ubicacionPrincipal: "Santiago Centro, Chile",
          numeroUbicaciones: 1,
          aiInsight: "Asegurado con perfil de riesgo estándar para sector inmobiliario comercial",
        },
        detallesTecnicosCobertura: {
          cedente: "Compañía de Seguros ABC",
          valoresDeclarados: {
            montoUF: 85000,
            montoUSD_aprox: 2500000,
          },
          limitePoliza: {
            montoCLF: 90000,
            montoUSD_aprox: 2650000,
          },
          sublimitesPrincipales: [
            {
              descripcion: "Contenidos y Mobiliario",
              montoCLF: 25000,
              montoUSD: 735000,
              detalles: "Incluye equipos de oficina, mobiliario y tecnología",
            },
            {
              descripcion: "Pérdida de Beneficios",
              montoCLF: 15000,
              montoUSD: 441000,
              detalles: "Cobertura por interrupción del negocio hasta 12 meses",
            },
            {
              descripcion: "Gastos Adicionales",
              montoCLF: 8000,
              montoUSD: 235000,
              detalles: "Gastos extraordinarios para continuidad operacional",
            },
          ],
          deduciblesPrincipales: [
            {
              descripcion: "Deducible General",
              detalles: "Aplicable a todas las coberturas excepto catástrofes naturales",
              montoUSD: 25000,
            },
            {
              descripcion: "Deducible Terremoto",
              detalles: "Deducible específico para daños por terremoto",
              montoUSD: 125000,
            },
          ],
          aiInsight: "Estructura de cobertura adecuada para el tipo de riesgo, límites acordes al mercado chileno",
        },
        antecedentesSiniestralidad: {
          historialSiniestros:
            "Sin siniestros reportados en los últimos 5 años. Historial limpio con medidas preventivas implementadas.",
          aiInsight: "Excelente historial de siniestralidad, factor positivo para la suscripción",
        },
        estructuraReaseguro: {
          solicitudReaseguroCLF: "Cuota parte 60% - Excedente 40%",
          solicitudReaseguroUSD: "Quota Share 60% - Surplus 40% (USD 1,590,000)",
          aiInsight: "Estructura de reaseguro balanceada, apropiada para el tamaño del riesgo",
        },
        documentosAdjuntos: {
          documentos: [
            "Aplicación_Seguro_Firmada.pdf",
            "Informe_Inspeccion_Edificio.pdf",
            "Estados_Financieros_2023.pdf",
            "Certificado_Bomberos.pdf",
            "Planos_Arquitectonicos.dwg",
          ],
          aiInsight: "Documentación completa y actualizada, cumple con requisitos de suscripción",
        },
        aiAnalysis: {
          riskLevel: "MEDIUM",
          confidence: 87,
          overallScore: 82,
          sentiment: "POSITIVE",
          riskFactors: [
            {
              factor: "Ubicación Geográfica",
              value: "Santiago Centro, Chile",
              risk: "Medium",
              description: "Zona urbana con buena infraestructura pero expuesta a riesgo sísmico",
            },
            {
              factor: "Tipo de Construcción",
              value: "Hormigón armado, año 1995",
              risk: "Low",
              description: "Construcción sólida con normativas antisísmicas, mantenimiento adecuado",
            },
            {
              factor: "Ocupación del Inmueble",
              value: "Oficinas comerciales",
              risk: "Low",
              description: "Uso de bajo riesgo, sin actividades industriales o peligrosas",
            },
            {
              factor: "Suma Asegurada",
              value: "USD 2,500,000",
              risk: "Medium",
              description: "Monto significativo que requiere evaluación detallada de valores",
            },
          ],
          keyInsights: [
            {
              type: "risk",
              title: "Evaluación de Riesgo Sísmico",
              description:
                "Ubicación en zona de alta actividad sísmica requiere consideración especial de deducibles y coberturas catastróficas",
              severity: "medium",
              impact: "Afecta estructura de deducibles y prima",
            },
            {
              type: "premium",
              title: "Análisis de Prima",
              description: "Prima solicitada está dentro del rango de mercado para este tipo de riesgo en Chile",
              severity: "low",
              impact: "Prima competitiva y adecuada",
            },
            {
              type: "communication",
              title: "Calidad de Información",
              description: "Documentación completa y bien estructurada facilita proceso de suscripción",
              severity: "low",
              impact: "Proceso de evaluación eficiente",
            },
            {
              type: "timeline",
              title: "Urgencia de Respuesta",
              description: "Cliente requiere respuesta en plazo estándar, sin presión temporal excesiva",
              severity: "low",
              impact: "Permite evaluación completa",
            },
          ],
          recommendations: [
            {
              priority: "High",
              action: "Inspección Técnica",
              description: "Realizar inspección in-situ para validar condiciones actuales del inmueble",
              timeframe: "7 días",
              rationale: "Verificar estado de mantención y medidas de seguridad implementadas",
            },
            {
              priority: "Medium",
              action: "Revisión de Valores",
              description: "Validar valores declarados con tasación actualizada",
              timeframe: "5 días",
              rationale: "Asegurar adecuación de suma asegurada a valor real del inmueble",
            },
            {
              priority: "Medium",
              action: "Análisis de Deducibles",
              description: "Evaluar estructura de deducibles considerando exposición sísmica",
              timeframe: "3 días",
              rationale: "Optimizar balance entre prima y retención del asegurado",
            },
            {
              priority: "Low",
              action: "Negociación de Términos",
              description: "Discutir condiciones especiales y exclusiones aplicables",
              timeframe: "10 días",
              rationale: "Personalizar cobertura según necesidades específicas del cliente",
            },
          ],
          communicationAnalysis: {
            totalMessages: 4,
            sources: ["outlook", "whatsapp"],
            lastActivity: "2 horas atrás",
            responseTime: "Promedio 3.5 horas",
            sentiment: "Profesional y colaborativo",
            urgencyLevel: "Medium",
            keyTopics: [
              "Detalles de cobertura",
              "Documentación requerida",
              "Plazos de cotización",
              "Condiciones especiales",
            ],
          },
        },
        status: "pending",
        priority: "medium",
        assigned_to: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }

      setSubmission(mockSubmission)
    }
  }, [open, submissionId])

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

  if (!submission) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl h-[95vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <span>PrognosAI Analysis - {submission.identificacionPrincipal.asuntoCorreo}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-6">
            <div className="space-y-6 py-6">
              {/* Analysis Summary Header */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium">Risk Level</span>
                    </div>
                    <Badge variant={getRiskColor(submission.aiAnalysis.riskLevel) as any} className="text-sm">
                      {submission.aiAnalysis.riskLevel}
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium">Confidence</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600">{submission.aiAnalysis.confidence}%</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Target className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium">Overall Score</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">{submission.aiAnalysis.overallScore}/100</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium">Sentiment</span>
                    </div>
                    <Badge variant="outline" className="text-sm">
                      {submission.aiAnalysis.sentiment}
                    </Badge>
                  </CardContent>
                </Card>
              </div>

              {/* 1. Principal Identification */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    <span>Principal Identification</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Email Subject</p>
                      <p className="mt-1">{submission.identificacionPrincipal.asuntoCorreo}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Original Quote Date</p>
                      <p className="mt-1">{submission.identificacionPrincipal.fechaCotizacionOriginal}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Original Sender</p>
                      <p className="mt-1">{submission.identificacionPrincipal.remitenteCotizacionOriginal}</p>
                    </div>
                  </div>
                  {submission.identificacionPrincipal.aiInsight && (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        <Brain className="inline h-4 w-4 mr-1" />
                        {submission.identificacionPrincipal.aiInsight}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* 2. Insured Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-green-600" />
                    <span>Insured Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Insured Name</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <User className="h-4 w-4" />
                        <span>{submission.informacionAsegurado.nombreAsegurado}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Business Type</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <Building className="h-4 w-4" />
                        <span>{submission.informacionAsegurado.tipoNegocioRiesgo}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Occupation Details</p>
                      <p className="mt-1">{submission.informacionAsegurado.ocupacionDetalle}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Primary Location</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <MapPin className="h-4 w-4" />
                        <span>{submission.informacionAsegurado.ubicacionPrincipal}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Number of Locations</p>
                    <p className="mt-1">{submission.informacionAsegurado.numeroUbicaciones}</p>
                  </div>
                  {submission.informacionAsegurado.aiInsight && (
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-800">
                        <Brain className="inline h-4 w-4 mr-1" />
                        {submission.informacionAsegurado.aiInsight}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* 3. Technical Coverage Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                    <span>Technical Coverage Details</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Ceding Company */}
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Ceding Company</p>
                    <p className="mt-1">{submission.detallesTecnicosCobertura.cedente}</p>
                  </div>

                  {/* Declared Values */}
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Declared Values</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-muted-foreground">UF Amount</p>
                        <p className="font-semibold">
                          {submission.detallesTecnicosCobertura.valoresDeclarados.montoUF.toLocaleString()}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-muted-foreground">USD Amount (Approx.)</p>
                        <p className="font-semibold">
                          ${submission.detallesTecnicosCobertura.valoresDeclarados.montoUSD_aprox.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Policy Limits */}
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Policy Limits</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-muted-foreground">CLF Amount</p>
                        <p className="font-semibold">
                          {submission.detallesTecnicosCobertura.limitePoliza.montoCLF.toLocaleString()}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-muted-foreground">USD Amount (Approx.)</p>
                        <p className="font-semibold">
                          ${submission.detallesTecnicosCobertura.limitePoliza.montoUSD_aprox.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Sublimits */}
                  {submission.detallesTecnicosCobertura.sublimitesPrincipales.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Principal Sublimits</p>
                      <div className="space-y-2">
                        {submission.detallesTecnicosCobertura.sublimitesPrincipales.map((sublimit, index) => (
                          <div key={index} className="p-3 border rounded">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium">{sublimit.descripcion}</p>
                                <p className="text-sm text-muted-foreground">{sublimit.detalles}</p>
                              </div>
                              <div className="text-right">
                                {sublimit.montoCLF && (
                                  <p className="text-sm">CLF: {sublimit.montoCLF.toLocaleString()}</p>
                                )}
                                {sublimit.montoUSD && (
                                  <p className="text-sm">USD: ${sublimit.montoUSD.toLocaleString()}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Deductibles */}
                  {submission.detallesTecnicosCobertura.deduciblesPrincipales.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Principal Deductibles</p>
                      <div className="space-y-2">
                        {submission.detallesTecnicosCobertura.deduciblesPrincipales.map((deductible, index) => (
                          <div key={index} className="p-3 border rounded">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium">{deductible.descripcion}</p>
                                <p className="text-sm text-muted-foreground">{deductible.detalles}</p>
                              </div>
                              {deductible.montoUSD && (
                                <div className="text-right">
                                  <p className="text-sm">USD: ${deductible.montoUSD.toLocaleString()}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {submission.detallesTecnicosCobertura.aiInsight && (
                    <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <p className="text-sm text-purple-800">
                        <Brain className="inline h-4 w-4 mr-1" />
                        {submission.detallesTecnicosCobertura.aiInsight}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Risk Factor Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <span>Risk Factor Analysis</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {submission.aiAnalysis.riskFactors.map((factor, index) => (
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

              {/* AI Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-purple-600" />
                    <span>AI Insights</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {submission.aiAnalysis.keyInsights.map((insight, index) => (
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
                    {submission.aiAnalysis.recommendations.map((rec, index) => (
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
                        <div className="text-lg font-semibold">
                          {submission.aiAnalysis.communicationAnalysis.totalMessages}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Response Time:</span>
                        <div className="text-lg font-semibold">
                          {submission.aiAnalysis.communicationAnalysis.responseTime}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Last Activity:</span>
                        <div className="text-lg font-semibold">
                          {submission.aiAnalysis.communicationAnalysis.lastActivity}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Communication Sources:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          {submission.aiAnalysis.communicationAnalysis.sources.map((source, index) => (
                            <div key={index} className="flex items-center space-x-1">
                              {getSourceIcon(source)}
                              <span className="text-sm capitalize">{source}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Sentiment:</span>
                        <div className="text-lg font-semibold">
                          {submission.aiAnalysis.communicationAnalysis.sentiment}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Key Topics:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {submission.aiAnalysis.communicationAnalysis.keyTopics.map((topic, index) => (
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

              {/* Padding at the bottom for better scroll experience */}
              <div className="h-6"></div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
