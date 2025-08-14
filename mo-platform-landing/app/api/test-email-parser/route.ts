import { NextResponse } from "next/server"
import { parseEmailContent, formatStructuredData } from "@/lib/email-parser"

export async function POST(request: Request) {
  try {
    const { emailContent } = await request.json()
    
    if (!emailContent) {
      return NextResponse.json({
        error: "No email content provided"
      }, { status: 400 })
    }

    // Parse the email content
    const parsedEmail = parseEmailContent(emailContent)
    const formattedData = formatStructuredData(parsedEmail.structuredData)
    
    return NextResponse.json({
      success: true,
      parsed: {
        subject: parsedEmail.subject,
        hasCleanText: !!parsedEmail.cleanText,
        cleanTextLength: parsedEmail.cleanText?.length || 0,
        cleanTextPreview: parsedEmail.cleanText?.substring(0, 300) + '...',
        structuredDataKeys: Object.keys(parsedEmail.structuredData),
        structuredData: parsedEmail.structuredData,
        formattedData: formattedData,
        rawHtmlLength: parsedEmail.rawHtml?.length || 0
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// For testing purposes, provide a GET endpoint with sample data
export async function GET() {
  const sampleEmailContent = `{"subject":"prueba de allan","body":"<html><head>\\r\\n<meta http-equiv=\\"Content-Type\\" content=\\"text/html; charset=utf-8\\"></head><body><div dir=\\"ltr\\"><table border=\\"0\\" cellspacing=\\"0\\" cellpadding=\\"0\\" style=\\"border-collapse:collapse\\"><tbody><tr><td width=\\"135\\" valign=\\"top\\" style=\\"width:126.8pt; border:1pt solid windowtext; padding:0cm 5.4pt\\"><p class=\\"MsoNormal\\" style=\\"line-height:13.65px\\"><span style=\\"color:rgb(31,78,121)\\">TYPE<u></u><u></u></span></p></td><td width=\\"335\\" valign=\\"top\\" style=\\"width:12cm; border-top:1pt solid windowtext; border-right:1pt solid windowtext; border-bottom:1pt solid windowtext; border-left:none; padding:0cm 5.4pt\\"><p class=\\"MsoNormal\\" style=\\"line-height:13.65px\\"><font color=\\"#1f4e79\\">Marine</font></p></td></tr><tr><td width=\\"135\\" valign=\\"top\\" style=\\"width:126.8pt; border-right:1pt solid windowtext; border-bottom:1pt solid windowtext; border-left:1pt solid windowtext; border-top:none; padding:0cm 5.4pt\\"><p class=\\"MsoNormal\\" style=\\"line-height:13.65px\\"><span style=\\"color:rgb(31,78,121)\\">INSURED<u></u><u></u></span></p></td><td width=\\"335\\" valign=\\"top\\" style=\\"width:12cm; border-top:none; border-left:none; border-bottom:1pt solid windowtext; border-right:1pt solid windowtext; padding:0cm 5.4pt\\"><p class=\\"MsoNormal\\" style=\\"line-height:13.65px\\"><font color=\\"#1f4e79\\">Hospital Militar de Santiago</font></p></td></tr><tr><td width=\\"135\\" valign=\\"top\\" style=\\"width:126.8pt; border-right:1pt solid windowtext; border-bottom:1pt solid windowtext; border-left:1pt solid windowtext; border-top:none; padding:0cm 5.4pt\\"><p class=\\"MsoNormal\\" style=\\"line-height:13.65px\\"><span style=\\"color:rgb(31,78,121)\\">OCCUPANCY<u></u><u></u></span></p></td><td width=\\"335\\" valign=\\"top\\" style=\\"width:12cm; border-top:none; border-left:none; border-bottom:1pt solid windowtext; border-right:1pt solid windowtext; padding:0cm 5.4pt\\"><p class=\\"MsoNormal\\" style=\\"line-height:13.65px\\"><font color=\\"#1f4e79\\">The Military Hospital of Santiago, officially known as \\"Hospital Militar de Santiago,\\" is a major medical facility operated by the Chilean Army. Located in Santiago, Chile.</font></p></td></tr></tbody></table></div></body></html>"}`
  
  try {
    const parsedEmail = parseEmailContent(sampleEmailContent)
    const formattedData = formatStructuredData(parsedEmail.structuredData)
    
    return NextResponse.json({
      success: true,
      sampleData: sampleEmailContent,
      parsed: {
        subject: parsedEmail.subject,
        cleanText: parsedEmail.cleanText,
        structuredData: parsedEmail.structuredData,
        formattedData: formattedData
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}