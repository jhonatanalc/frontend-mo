// Service to fetch emails from mo-backend and transform to submissions
export type EmailData = {
  id: number
  subject: string
  to: string
  body: string
  attachments: Array<{name: string, size: number, type: string}>
  extractedData: any
  timestamp: string
  source: string
  documentProcessing?: {
    status: 'not_started' | 'processing' | 'completed' | 'failed'
    startTime?: string
    endTime?: string
    filesCount?: number
    results?: Array<{filename: string, status: string, result?: any, error?: string}>
    successCount?: number
    errorCount?: number
    error?: string
  }
}

export type EmailApiResponse = {
  success: boolean
  data: EmailData[]
  pagination: {
    current: number
    total: number
    count: number
    totalEmails: number
  }
  message: string
}

const EMAIL_API_BASE_URL = process.env.EMAIL_API_URL || 'http://localhost:3000/api'

export async function fetchEmailsFromBackend(page = 1, limit = 50, search = ''): Promise<EmailData[]> {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })
    
    if (search) {
      params.append('search', search)
    }

    const response = await fetch(`${EMAIL_API_BASE_URL}/emails?${params}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      // Add cache and timeout for production
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result: EmailApiResponse = await response.json()
    
    if (!result.success) {
      throw new Error(result.message || 'Failed to fetch emails')
    }

    return result.data || []
  } catch (error) {
    console.error('Error fetching emails from backend:', error)
    // Return empty array instead of throwing to allow fallback to mock data
    return []
  }
}

export function transformEmailToSubmission(email: EmailData, index: number): import('./db').Submission {
  // Extract basic info from email
  const isFromLogicApp = email.source === 'Azure Logic App'
  const hasAttachments = email.attachments && email.attachments.length > 0
  
  // Try to extract business info from email body or subject
  const subject = email.subject || 'Email Submission'
  const brokerEmail = extractEmailFromTo(email.to)
  // Extract sender name from email body or use email as fallback
  const brokerName = extractSenderNameFromEmail(email) || extractNameFromEmail(brokerEmail) || generateBrokerName(index)
  
  // Determine line of business from subject/body keywords
  const lineOfBusiness = detectLineOfBusiness(email.subject, email.body)
  
  // Generate realistic premium amount based on line of business
  const premiumAmount = generatePremiumAmount(lineOfBusiness)
  
  // Determine priority based on email content and attachments
  const priority = determinePriority(email, hasAttachments)
  
  // Set status based on source and age
  const status = determineStatus(email, isFromLogicApp)
  
  // Generate due date (3-7 days from created date)
  const createdDate = new Date(email.timestamp)
  const dueDate = new Date(createdDate)
  dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 5) + 3)

  return {
    id: email.id,
    title: subject,
    broker_name: brokerName,
    broker_email: brokerEmail,
    line_of_business: lineOfBusiness,
    premium_amount: premiumAmount,
    status: status,
    priority: priority,
    risk_rating: priority, // Use same as priority for now
    communication_sources: isFromLogicApp ? ['outlook'] : ['system'],
    extracted_data: {
      original_email: {
        subject: email.subject,
        body: email.body,
        source: email.source,
        attachments_count: email.attachments?.length || 0,
        full_content: email.body // Include full email content for analysis
      },
      logic_app_data: email.extractedData,
      email_content: email.body, // Direct access to email content
      document_processing: email.documentProcessing // Include document processing status
    },
    documents: transformAttachmentsToDocuments(email.attachments),
    created_at: email.timestamp,
    updated_at: email.timestamp,
    assigned_to: Math.floor(Math.random() * 3) + 1, // Random assignment to user 1, 2, or 3
    due_date: dueDate.toISOString()
  }
}

function extractEmailFromTo(to: string): string {
  if (!to) return 'unknown@email.com'
  
  // If it's already an email, return it
  if (to.includes('@')) return to
  
  // Otherwise generate a plausible email
  return `${to.toLowerCase().replace(/\s+/g, '.')}@company.com`
}

function extractSenderNameFromEmail(email: EmailData): string | null {
  // Try to extract sender name from email body content
  const body = email.body?.toLowerCase() || ''
  
  // Look for common email signature patterns
  const namePatterns = [
    /from:\s*([^<\r\n]+)/i,
    /sent by:\s*([^<\r\n]+)/i,
    /sender:\s*([^<\r\n]+)/i,
    /regards,?\s*([^<\r\n]+)/i,
    /sincerely,?\s*([^<\r\n]+)/i,
    /best,?\s*([^<\r\n]+)/i,
  ]
  
  for (const pattern of namePatterns) {
    const match = email.body?.match(pattern)
    if (match && match[1]) {
      const name = match[1].trim().replace(/[<>]/g, '')
      if (name.length > 1 && name.length < 50) {
        return name
      }
    }
  }
  
  // If no name found in signature, try to extract from email address
  return null
}

function extractNameFromEmail(email: string): string {
  const localPart = email.split('@')[0]
  return localPart
    .split(/[._-]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function generateBrokerName(index: number): string {
  const names = [
    'Joss Martinez', 'Lalo Rodriguez', 'Ana García', 'Carlos López',
    'María Silva', 'David Chen', 'Sarah Johnson', 'Michael Brown'
  ]
  return names[index % names.length]
}

function detectLineOfBusiness(subject: string, body: string): string {
  const text = `${subject} ${body}`.toLowerCase()
  
  if (text.includes('property') || text.includes('building') || text.includes('real estate')) {
    return 'Property'
  }
  if (text.includes('marine') || text.includes('cargo') || text.includes('ship')) {
    return 'Marine'
  }
  if (text.includes('liability') || text.includes('manufacturing') || text.includes('plant')) {
    return 'Liability'
  }
  if (text.includes('cyber') || text.includes('data') || text.includes('security')) {
    return 'Cyber'
  }
  if (text.includes('d&o') || text.includes('directors') || text.includes('officers')) {
    return 'D&O'
  }
  if (text.includes('auto') || text.includes('vehicle') || text.includes('fleet')) {
    return 'Auto'
  }
  if (text.includes('health') || text.includes('medical') || text.includes('healthcare')) {
    return 'Health'
  }
  
  // Default based on common patterns
  const businesses = ['Property', 'Marine', 'Liability', 'Cyber', 'Auto', 'Health']
  return businesses[Math.floor(Math.random() * businesses.length)]
}

function generatePremiumAmount(lineOfBusiness: string): number {
  const ranges = {
    'Property': [500000, 3000000],
    'Marine': [300000, 1500000],
    'Liability': [800000, 2500000],
    'Cyber': [400000, 1200000],
    'D&O': [1000000, 5000000],
    'Auto': [200000, 800000],
    'Health': [600000, 2000000]
  }
  
  const range = ranges[lineOfBusiness] || [250000, 1000000]
  const min = range[0]
  const max = range[1]
  
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function determinePriority(email: EmailData, hasAttachments: boolean): 'low' | 'medium' | 'high' {
  const text = `${email.subject} ${email.body}`.toLowerCase()
  
  // High priority indicators
  if (text.includes('urgent') || text.includes('asap') || text.includes('immediate') || 
      text.includes('priority') || hasAttachments) {
    return 'high'
  }
  
  // Low priority indicators
  if (text.includes('fyi') || text.includes('information') || text.includes('update')) {
    return 'low'
  }
  
  return 'medium'
}

function determineStatus(email: EmailData, isFromLogicApp: boolean): 'pending' | 'in_review' | 'quoted' | 'bound' | 'declined' {
  // Recent emails are usually pending
  const emailAge = Date.now() - new Date(email.timestamp).getTime()
  const daysSinceEmail = emailAge / (1000 * 60 * 60 * 24)
  
  if (daysSinceEmail < 1) return 'pending'
  if (daysSinceEmail < 2) return 'in_review'
  
  // Random status for older emails
  const statuses: ('quoted' | 'bound' | 'declined')[] = ['quoted', 'bound', 'declined']
  return Math.random() < 0.8 ? 'quoted' : statuses[Math.floor(Math.random() * statuses.length)]
}

function transformAttachmentsToDocuments(attachments: EmailData['attachments']): any[] {
  if (!attachments || attachments.length === 0) return []
  
  return attachments.map((att, index) => ({
    id: index + 1,
    name: att.name,
    size: `${(att.size / 1024).toFixed(1)} KB`,
    type: att.type,
    url: `#attachment-${index}`, // Placeholder URL
    uploaded_at: new Date().toISOString()
  }))
}