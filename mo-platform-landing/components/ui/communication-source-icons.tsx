"use client"

import { Mail, MessageCircle, Video, Bot } from "lucide-react"

interface CommunicationSourceIconsProps {
  sources: string[]
  size?: "sm" | "md" | "lg"
  className?: string
}

export function CommunicationSourceIcons({ sources, size = "sm", className = "" }: CommunicationSourceIconsProps) {
  const getIconSize = () => {
    switch (size) {
      case "sm":
        return "h-3 w-3"
      case "md":
        return "h-4 w-4"
      case "lg":
        return "h-5 w-5"
      default:
        return "h-3 w-3"
    }
  }

  const getContainerSize = () => {
    switch (size) {
      case "sm":
        return "w-5 h-5"
      case "md":
        return "w-6 h-6"
      case "lg":
        return "w-7 h-7"
      default:
        return "w-5 h-5"
    }
  }

  const getSourceIcon = (source: string) => {
    const iconClass = getIconSize()
    const containerClass = `${getContainerSize()} rounded flex items-center justify-center`

    switch (source) {
      case "outlook":
        return (
          <div className={`${containerClass} bg-blue-600`} title="Outlook">
            <Mail className={`${iconClass} text-white`} />
          </div>
        )
      case "whatsapp":
        return (
          <div className={`${containerClass} bg-green-500 rounded-full`} title="WhatsApp">
            <MessageCircle className={`${iconClass} text-white`} />
          </div>
        )
      case "teams":
        return (
          <div className={`${containerClass} bg-purple-600`} title="Microsoft Teams">
            <Video className={`${iconClass} text-white`} />
          </div>
        )
      case "system":
        return (
          <div className={`${containerClass} bg-gray-500`} title="System">
            <Bot className={`${iconClass} text-white`} />
          </div>
        )
      default:
        return (
          <div className={`${containerClass} bg-gray-400`} title="Unknown">
            <Mail className={`${iconClass} text-white`} />
          </div>
        )
    }
  }

  if (!sources || sources.length === 0) {
    return null
  }

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {sources.slice(0, 3).map((source, index) => (
        <div key={`${source}-${index}`} className="relative">
          {getSourceIcon(source)}
        </div>
      ))}
      {sources.length > 3 && (
        <div className={`${getContainerSize()} rounded bg-gray-200 flex items-center justify-center`}>
          <span className="text-xs font-medium text-gray-600">+{sources.length - 3}</span>
        </div>
      )}
    </div>
  )
}
