"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { FileText, Mail, Brain, Shield, DollarSign, Target, CheckCircle, Zap, Bot } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface AnalysisProgressProps {
  open: boolean
  onComplete: () => void
  submissionTitle: string
}

const analysisStages = [
  { icon: FileText, label: "Scanning submission documents", duration: 1500 },
  { icon: Mail, label: "Processing email communications", duration: 2000 },
  { icon: Brain, label: "Running AI analysis models", duration: 2500 },
  { icon: Shield, label: "Evaluating risk factors", duration: 1800 },
  { icon: DollarSign, label: "Calculating premium recommendations", duration: 1200 },
  { icon: Target, label: "Generating actionable insights", duration: 1000 },
  { icon: CheckCircle, label: "Analysis complete", duration: 500 },
]

export function AnalysisProgress({ open, onComplete, submissionTitle }: AnalysisProgressProps) {
  const [currentStage, setCurrentStage] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (open) {
      setCurrentStage(0)
      setProgress(0)
      startAnalysis()
    }
  }, [open])

  const startAnalysis = async () => {
    for (let i = 0; i < analysisStages.length; i++) {
      setCurrentStage(i)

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

    // Complete analysis
    setTimeout(() => {
      onComplete()
    }, 1000)
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-7xl h-[95vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-blue-600" />
            <span>PrognosAI Analysis - {submissionTitle}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-6">
            <div className="space-y-6 py-6">
              <div className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-blue-200"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
                  <Brain className="absolute inset-0 m-auto h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Analyzing Submission</h3>
                <p className="text-muted-foreground">
                  PrognosAI is processing all submission data and communications...
                </p>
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
                    const isActive = index === currentStage
                    const isComplete = index < currentStage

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
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
