// Email content parsing utilities

export interface ParsedEmailContent {
  subject: string
  body: string
  cleanText: string
  structuredData: {
    [key: string]: string
  }
  rawHtml: string
}

export function parseEmailContent(emailContent: string): ParsedEmailContent {
  try {
    // First try to parse as JSON (from Logic App format)
    const parsed = JSON.parse(emailContent)
    
    return {
      subject: parsed.subject || 'No Subject',
      body: parsed.body || '',
      cleanText: cleanHTMLContent(parsed.body || ''),
      structuredData: extractStructuredData(parsed.body || ''),
      rawHtml: parsed.body || ''
    }
  } catch (error) {
    // If not JSON, treat as direct content
    return {
      subject: 'Email Content',
      body: emailContent,
      cleanText: cleanHTMLContent(emailContent),
      structuredData: extractStructuredData(emailContent),
      rawHtml: emailContent
    }
  }
}

export function cleanHTMLContent(htmlContent: string): string {
  if (!htmlContent) return ''
  
  // Remove HTML tags and decode entities
  let cleaned = htmlContent
    // Remove script and style tags completely
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    // Convert common HTML entities
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // Convert line breaks
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/td>/gi, '\t')
    .replace(/<\/tr>/gi, '\n')
    // Remove all remaining HTML tags
    .replace(/<[^>]*>/g, '')
    // Clean up whitespace
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n\s*\n\s*\n/g, '\n\n') // Multiple line breaks to double
    .replace(/^\s+|\s+$/g, '') // Trim
    .replace(/\t+/g, '\t') // Multiple tabs to single
  
  return cleaned
}

export function extractStructuredData(content: string): { [key: string]: string } {
  const data: { [key: string]: string } = {}
  
  if (!content) return data
  
  // Clean the content first
  const cleanContent = cleanHTMLContent(content)
  
  // Define extraction patterns for common insurance fields
  const patterns = [
    // Basic patterns
    { key: 'TYPE', patterns: [/TYPE\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Business Type\s*[:\-]?\s*(.+?)(?:\n|$)/i] },
    { key: 'INSURED', patterns: [/INSURED\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Insured Name\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Client\s*[:\-]?\s*(.+?)(?:\n|$)/i] },
    { key: 'OCCUPANCY', patterns: [/OCCUPANCY\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i, /Occupation\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i] },
    { key: 'LOCATION', patterns: [/LOCATION\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Primary Location\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Address\s*[:\-]?\s*(.+?)(?:\n|$)/i] },
    { key: 'NUMBER_OF_LOCATIONS', patterns: [/NUMBER OF LOCATIONS\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Locations\s*[:\-]?\s*(\d+)/i] },
    { key: 'CEDENT', patterns: [/CEDENT\s*[:\-]?\s*(.+?)(?:\n|$)/i, /Broker\s*[:\-]?\s*(.+?)(?:\n|$)/i] },
    { key: 'DECLARED_VALUES', patterns: [/DECLARED VALUES\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i, /Insured Value\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i] },
    { key: 'POLICY_LIMIT', patterns: [/POLICY LIMIT\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i, /Coverage Limit\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i] },
    { key: 'MAIN_LOCATION', patterns: [/Main Location\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i] },
    { key: 'MAIN_DEDUCTIBLE', patterns: [/MAIN DEDUCTIBLE\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i] },
    { key: 'LOSS_RECORD', patterns: [/Loss Record\s*[:\-]?\s*([\s\S]*?)(?=\n[A-Z]+\s*[:\-]|\n\n|$)/i] }
  ]
  
  // Extract data using patterns
  patterns.forEach(({ key, patterns: patternList }) => {
    for (const pattern of patternList) {
      const match = cleanContent.match(pattern)
      if (match && match[1]) {
        data[key] = match[1].trim().replace(/\n+/g, ' ').replace(/\s+/g, ' ')
        break
      }
    }
  })
  
  return data
}

export function formatStructuredData(data: { [key: string]: string }): string {
  if (Object.keys(data).length === 0) {
    return ''
  }
  
  let formatted = ''
  
  // Order the fields in a logical way
  const fieldOrder = [
    'TYPE', 'INSURED', 'OCCUPANCY', 'LOCATION', 'MAIN_LOCATION', 
    'NUMBER_OF_LOCATIONS', 'CEDENT', 'DECLARED_VALUES', 'POLICY_LIMIT',
    'MAIN_DEDUCTIBLE', 'LOSS_RECORD'
  ]
  
  const fieldLabels: { [key: string]: string } = {
    'TYPE': 'Business Type',
    'INSURED': 'Insured Name',
    'OCCUPANCY': 'Occupation Details',
    'LOCATION': 'Location',
    'MAIN_LOCATION': 'Main Location',
    'NUMBER_OF_LOCATIONS': 'Number of Locations',
    'CEDENT': 'Cedent',
    'DECLARED_VALUES': 'Declared Values',
    'POLICY_LIMIT': 'Policy Limit',
    'MAIN_DEDUCTIBLE': 'Main Deductible',
    'LOSS_RECORD': 'Loss Record'
  }
  
  fieldOrder.forEach(key => {
    if (data[key]) {
      const label = fieldLabels[key] || key.replace(/_/g, ' ')
      formatted += `**${label}:**\n${data[key]}\n\n`
    }
  })
  
  // Add any remaining fields not in the order
  Object.keys(data).forEach(key => {
    if (!fieldOrder.includes(key)) {
      const label = fieldLabels[key] || key.replace(/_/g, ' ')
      formatted += `**${label}:**\n${data[key]}\n\n`
    }
  })
  
  return formatted.trim()
}