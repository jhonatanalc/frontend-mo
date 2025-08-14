"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Brain, Send, User, Loader2, FileText } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { chatWithDocuments, chatWithRAG, checkRAGHealth } from "@/lib/document-service"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  sources?: any[]
  emailContext?: {
    emailId: number
    subject: string
    attachments: Array<{name: string, size: number, type: string}>
  }
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>("")
  const [ragHealthy, setRagHealthy] = useState<boolean>(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const submissionId = searchParams.get("submission")
  const chatType = searchParams.get("type") // "documents" for document chat

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Check RAG health and initialize session
  useEffect(() => {
    const initRAG = async () => {
      const healthy = await checkRAGHealth()
      setRagHealthy(healthy)
      
      // Generate session ID
      const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      setSessionId(newSessionId)
    }
    
    initRAG()
  }, [])

  // Initial greeting message
  useEffect(() => {
    if (messages.length === 0) {
      const greeting: Message = {
        id: "initial",
        role: "assistant",
        content: ragHealthy 
          ? (submissionId && chatType === 'documents'
              ? `Hello! I'm MO, your AI underwriting co-pilot. I can analyze the documents from submission ${submissionId} using advanced RAG (Retrieval Augmented Generation) technology. I have access to the processed documents and can answer specific questions about their contents, extract key information, and provide insights. What would you like to know about the documents?`
              : submissionId 
              ? `Hello! I'm MO, your AI underwriting co-pilot. I see you're working on submission ${submissionId}. I can help you analyze this submission, answer questions about the documents, assess risks, and provide recommendations. What would you like to know?`
              : "Hello! I'm MO, your AI underwriting co-pilot powered by local RAG technology. I'm here to help you analyze documents, provide underwriting insights, and answer questions based on processed documents. How can I assist you today?")
          : "Hello! I'm MO, your AI underwriting co-pilot. The RAG service is currently unavailable. Please make sure the agentic-rag service is running on port 8058.",
        timestamp: new Date()
      }
      setMessages([greeting])
    }
  }, [submissionId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      // Check if RAG is healthy before proceeding
      if (!ragHealthy) {
        throw new Error('RAG service is not available. Please ensure the agentic-rag service is running.');
      }

      // Try direct RAG chat first
      const ragResponse = await chatWithRAG(input.trim(), sessionId);
      
      if (ragResponse) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: ragResponse.message,
          timestamp: new Date(),
          sources: ragResponse.tools_used || []
        };

        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
        return;
      }

      // Fallback: If this is a document chat, use the document chat API via backend
      if (chatType === 'documents' && submissionId) {
        const chatResponse = await chatWithDocuments(
          parseInt(submissionId), 
          input.trim()
        );

        if (chatResponse) {
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: chatResponse.message,
            timestamp: new Date(),
            sources: chatResponse.sources,
            emailContext: chatResponse.emailContext
          };

          setMessages(prev => [...prev, assistantMessage]);
        } else {
          throw new Error('Failed to get response from document chat service');
        }

        setIsLoading(false);
        return;
      }

      // Regular chat flow
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })),
          submissionId
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No response body")

      let assistantMessage = ""
      const assistantId = (Date.now() + 1).toString()

      // Add empty assistant message that we'll update
      setMessages(prev => [...prev, {
        id: assistantId,
        role: "assistant",
        content: "",
        timestamp: new Date()
      }])

      const decoder = new TextDecoder()
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split("\n")
        
        for (const line of lines) {
          if (line.startsWith('0:"') && line.endsWith('"')) {
            const content = line.slice(3, -1)
            assistantMessage += content
            
            // Update the assistant message in real-time
            setMessages(prev => prev.map(msg => 
              msg.id === assistantId 
                ? { ...msg, content: assistantMessage }
                : msg
            ))
          }
        }
      }
    } catch (error) {
      console.error("Error in chat:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I apologize, but I'm experiencing technical difficulties. Please try again later.",
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MO - AI Underwriting Co-pilot</h1>
                <p className="text-sm text-gray-500">
                  {submissionId && chatType === 'documents' 
                    ? `Document Analysis for Submission ${submissionId}` 
                    : submissionId 
                    ? `Analyzing Submission ${submissionId}` 
                    : "Ready to assist with underwriting analysis"}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {submissionId && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  Submission {submissionId}
                </Badge>
              )}
              {chatType === 'documents' && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  <FileText className="h-3 w-3 mr-1" />
                  Document Chat
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <Avatar className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600">
                  <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white text-xs">
                    MO
                  </AvatarFallback>
                </Avatar>
              )}
              <Card className={`max-w-2xl ${message.role === "user" ? "bg-blue-600 text-white" : "bg-white"}`}>
                <CardContent className="p-4">
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  
                  {/* Show sources and email context for document chat responses */}
                  {message.role === "assistant" && message.emailContext && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2">
                        <FileText className="h-3 w-3" />
                        <span>Source: {message.emailContext.subject}</span>
                      </div>
                      {message.emailContext.attachments.length > 0 && (
                        <div className="text-xs text-gray-500">
                          Documents analyzed: {message.emailContext.attachments.map(att => att.name).join(", ")}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <p className={`text-xs mt-2 ${message.role === "user" ? "text-blue-100" : "text-gray-500"}`}>
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </CardContent>
              </Card>
              {message.role === "user" && (
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gray-300">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start space-x-3">
              <Avatar className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600">
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white text-xs">
                  MO
                </AvatarFallback>
              </Avatar>
              <Card className="bg-white">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <p className="text-sm text-gray-600">MO is thinking...</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex space-x-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                chatType === 'documents' && submissionId
                  ? `Ask about the documents in submission ${submissionId}...`
                  : submissionId 
                  ? `Ask MO about submission ${submissionId}...` 
                  : "Ask MO about underwriting, risk analysis, or any submission..."
              }
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={!input.trim() || isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <div className="mt-2 flex flex-wrap gap-2">
            {submissionId ? (
              <>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setInput("What are the key risk factors for this submission?")}
                  disabled={isLoading}
                >
                  Risk Assessment
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setInput("Is the requested premium appropriate for this risk?")}
                  disabled={isLoading}
                >
                  Premium Analysis
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setInput("What additional information do we need?")}
                  disabled={isLoading}
                >
                  Next Steps
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setInput("How do you analyze risk factors?")}
                  disabled={isLoading}
                >
                  Risk Analysis
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setInput("What makes a good underwriting decision?")}
                  disabled={isLoading}
                >
                  Underwriting Tips
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setInput("Help me review documents")}
                  disabled={isLoading}
                >
                  Document Review
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}