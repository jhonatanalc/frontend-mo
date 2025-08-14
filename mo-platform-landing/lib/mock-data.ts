export const mockDashboardData = {
  statusCounts: [
    { status: "pending", count: 8 },
    { status: "in_review", count: 5 },
    { status: "quoted", count: 7 },
    { status: "bound", count: 12 },
    { status: "declined", count: 3 },
  ],
  priorityCounts: [
    { priority: "high", count: 6 },
    { priority: "medium", count: 18 },
    { priority: "low", count: 11 },
  ],
  recentSubmissions: [
    {
      id: 1,
      title: "Commercial Property - Downtown Office Complex",
      broker_name: "Michael Johnson",
      broker_email: "mjohnson@brokers.com",
      line_of_business: "Property",
      premium_amount: 2500000,
      status: "pending",
      priority: "high",
      risk_rating: "medium",
      communication_sources: ["outlook", "whatsapp"],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      assigned_to: 1,
      due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      riskAppetiteMatch: 85,
      aiAnalysisAvailable: true,
    },
    {
      id: 2,
      title: "Marine Cargo - Electronics Shipment",
      broker_name: "Sarah Wilson",
      broker_email: "swilson@maritime.com",
      line_of_business: "Marine",
      premium_amount: 750000,
      status: "in_review",
      priority: "medium",
      risk_rating: "low",
      communication_sources: ["outlook"],
      created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      assigned_to: 2,
      due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      riskAppetiteMatch: 92,
      aiAnalysisAvailable: false,
    },
    {
      id: 3,
      title: "Liability Coverage - Manufacturing Plant",
      broker_name: "Robert Chen",
      broker_email: "rchen@industrial.com",
      line_of_business: "Liability",
      premium_amount: 1200000,
      status: "quoted",
      priority: "high",
      risk_rating: "high",
      communication_sources: ["outlook", "whatsapp", "teams"],
      created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      assigned_to: 1,
      due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      riskAppetiteMatch: 67,
      aiAnalysisAvailable: true,
    },
    {
      id: 4,
      title: "Cyber Insurance - Financial Services",
      broker_name: "Lisa Anderson",
      broker_email: "landerson@cyber.com",
      line_of_business: "Cyber",
      premium_amount: 850000,
      status: "bound",
      priority: "medium",
      risk_rating: "medium",
      communication_sources: ["outlook"],
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      assigned_to: 1,
      due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      riskAppetiteMatch: 78,
      aiAnalysisAvailable: true,
    },
    {
      id: 5,
      title: "D&O Coverage - Healthcare Provider",
      broker_name: "James Miller",
      broker_email: "jmiller@healthcare.com",
      line_of_business: "D&O",
      premium_amount: 1800000,
      status: "pending",
      priority: "high",
      risk_rating: "medium",
      communication_sources: ["whatsapp", "teams"],
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      assigned_to: 2,
      due_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      riskAppetiteMatch: 73,
      aiAnalysisAvailable: false,
    },
  ],
  monthlyTrends: [
    { month: "2024-01-01", submissions: 45, avg_premium: 1250000 },
    { month: "2024-02-01", submissions: 52, avg_premium: 1180000 },
    { month: "2024-03-01", submissions: 48, avg_premium: 1320000 },
    { month: "2024-04-01", submissions: 61, avg_premium: 1450000 },
    { month: "2024-05-01", submissions: 58, avg_premium: 1380000 },
    { month: "2024-06-01", submissions: 67, avg_premium: 1520000 },
  ],
  metrics: {
    totalSubmissions: 35,
    totalPremium: 18500000,
    avgProcessingTime: 4,
  },
}

export const mockSubmissions = [
  {
    id: 1,
    title: "Commercial Property - Downtown Office Complex",
    broker_name: "Michael Johnson",
    broker_email: "mjohnson@brokers.com",
    line_of_business: "Property",
    premium_amount: 2500000,
    status: "pending" as const,
    priority: "high" as const,
    risk_rating: "medium" as const,
    communication_sources: ["outlook", "whatsapp"],
    extracted_data: {
      nombreAsegurado: "Downtown Office Complex LLC",
      property_type: "Commercial Office",
      location: "Downtown",
      year_built: 1995,
      square_footage: 150000,
      sprinkler_system: true,
      claims_history: [{ date: "2022-03-15", amount: 45000, type: "Water Damage" }],
    },
    documents: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 1,
    due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    title: "Marine Cargo - Electronics Shipment",
    broker_name: "Sarah Wilson",
    broker_email: "swilson@maritime.com",
    line_of_business: "Marine",
    premium_amount: 750000,
    status: "in_review" as const,
    priority: "medium" as const,
    risk_rating: "low" as const,
    communication_sources: ["outlook"],
    extracted_data: {
      nombreAsegurado: "TechCargo International",
      cargo_type: "Electronics",
      route: "Shanghai to Los Angeles",
      vessel_type: "Container Ship",
      transit_time: "14 days",
      packaging: "Standard Container",
    },
    documents: [],
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 2,
    due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    title: "Liability Coverage - Manufacturing Plant",
    broker_name: "Robert Chen",
    broker_email: "rchen@industrial.com",
    line_of_business: "Liability",
    premium_amount: 1200000,
    status: "quoted" as const,
    priority: "high" as const,
    risk_rating: "high" as const,
    communication_sources: ["outlook", "whatsapp", "teams"],
    extracted_data: {
      nombreAsegurado: "Industrial Manufacturing Corp",
      industry: "Manufacturing",
      employees: 250,
      annual_revenue: 50000000,
      safety_record: "Good",
      previous_claims: 2,
      ai_analysis: `Risk Assessment: HIGH

Key Risk Factors:
- Manufacturing operations with 250 employees present elevated liability exposure
- Annual revenue of $50M indicates significant business operations requiring comprehensive coverage
- Previous claims history shows 2 incidents, suggesting active risk management needed

Premium Recommendation: $1,200,000 (Current request)
- Recommended premium aligns with industry standards for this risk profile
- Consider 10% increase due to claims history and employee count

Red Flags:
- High employee count increases workers compensation exposure
- Manufacturing industry inherently carries higher liability risks
- Previous claims indicate ongoing risk factors

Recommended Next Steps:
1. Request detailed safety protocols and training programs
2. Review workers compensation coverage adequacy
3. Obtain recent safety inspection reports
4. Consider requiring additional safety measures as policy condition`,
    },
    documents: [],
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 1,
    due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 4,
    title: "Cyber Insurance - Financial Services",
    broker_name: "Lisa Anderson",
    broker_email: "landerson@cyber.com",
    line_of_business: "Cyber",
    premium_amount: 850000,
    status: "bound" as const,
    priority: "medium" as const,
    risk_rating: "medium" as const,
    communication_sources: ["outlook"],
    extracted_data: {
      nombreAsegurado: "SecureFinance Solutions",
      industry: "Financial Services",
      employees: 150,
      annual_revenue: 25000000,
      data_sensitivity: "High",
      security_measures: "Advanced",
    },
    documents: [],
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 1,
    due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 5,
    title: "D&O Coverage - Healthcare Provider",
    broker_name: "James Miller",
    broker_email: "jmiller@healthcare.com",
    line_of_business: "D&O",
    premium_amount: 1800000,
    status: "pending" as const,
    priority: "high" as const,
    risk_rating: "medium" as const,
    communication_sources: ["whatsapp", "teams"],
    extracted_data: {
      nombreAsegurado: "HealthCare Partners Group",
      industry: "Healthcare",
      employees: 500,
      annual_revenue: 75000000,
      board_size: 12,
      governance_score: "Good",
    },
    documents: [],
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 2,
    due_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export const mockCommunications = [
  {
    id: 1,
    submission_id: 1,
    type: "email" as const,
    source: "outlook" as const,
    from_email: "mjohnson@brokers.com",
    to_email: "john.doe@mga.com",
    subject: "Re: Commercial Property Quote Request - Downtown Office Complex",
    content: `Hi John,

I hope this email finds you well. I'm following up on our commercial property submission for the downtown office complex.

Please find attached the updated building inspection report and loss runs for the property. The building has been recently renovated and includes:

- Updated fire suppression systems
- New HVAC system installed in 2023
- Enhanced security measures
- Recent structural improvements

The client is looking for comprehensive coverage and is flexible on the premium within reason. They have been with their current carrier for 5 years but are looking to switch due to service issues.

Let me know if you need any additional information to move forward with the quote.

Best regards,
Michael Johnson
Senior Broker
Johnson & Associates Insurance`,
    attachments: [
      {
        id: 1,
        name: "Building_Inspection_Report_2024.pdf",
        size: "2.4 MB",
        type: "application/pdf",
        url: "#",
      },
      {
        id: 2,
        name: "Loss_Runs_5_Years.xlsx",
        size: "156 KB",
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        url: "#",
      },
      {
        id: 3,
        name: "Property_Photos.zip",
        size: "8.7 MB",
        type: "application/zip",
        url: "#",
      },
    ],
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    submission_id: 1,
    type: "whatsapp" as const,
    source: "whatsapp" as const,
    from_email: "mjohnson@brokers.com",
    to_email: "john.doe@mga.com",
    subject: "Quick update on downtown property",
    content: `Hi John! 👋

Quick update on the downtown office complex submission. The client just confirmed they can provide the additional documentation you requested.

They're also asking if we can expedite the quote process as they have a board meeting next week where they need to present the insurance options.

Can we schedule a quick call tomorrow to discuss? 📞

Thanks!
Mike`,
    attachments: [],
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    submission_id: 1,
    type: "system" as const,
    source: "system" as const,
    subject: "AI Analysis Complete",
    content: "Document analysis completed. Risk assessment: MEDIUM. Recommended premium adjustment: +5%",
    attachments: [],
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 4,
    submission_id: 3,
    type: "email" as const,
    source: "outlook" as const,
    from_email: "john.doe@mga.com",
    to_email: "rchen@industrial.com",
    subject: "Quote Ready - Manufacturing Plant Liability Coverage",
    content: `Dear Robert,

Thank you for your submission regarding liability coverage for your manufacturing plant.

We are pleased to provide the attached quote for your manufacturing plant liability coverage. After thorough review of your submission, we can offer competitive terms.

Quote Summary:
- General Liability: $2,000,000 per occurrence
- Products Liability: $1,000,000 aggregate
- Professional Liability: $500,000 per claim
- Annual Premium: $1,200,000

This quote is valid for 30 days and includes the enhanced coverage options we discussed.

Please review and let us know if you have any questions.

Best regards,
John Doe
Senior Underwriter
MGA Insurance`,
    attachments: [
      {
        id: 4,
        name: "Manufacturing_Plant_Quote.pdf",
        size: "1.2 MB",
        type: "application/pdf",
        url: "#",
      },
      {
        id: 5,
        name: "Coverage_Details.docx",
        size: "245 KB",
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        url: "#",
      },
    ],
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
]
