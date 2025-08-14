// Service for document processing and chat functionality
const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const AGENTIC_RAG_URL = process.env.NEXT_PUBLIC_AGENTIC_RAG_URL || 'http://localhost:8058';

export type DocumentProcessingStatus = {
  emailId: number;
  subject: string;
  attachments: Array<{name: string, size: number, type: string}>;
  documentProcessing: {
    status: 'not_started' | 'processing' | 'completed' | 'failed';
    startTime?: string;
    endTime?: string;
    filesCount?: number;
    results?: Array<{filename: string, status: string, result?: any, error?: string}>;
    successCount?: number;
    errorCount?: number;
    error?: string;
  };
  documentsAvailable: boolean;
  documentsCount: number;
  canChat: boolean;
};

export type ChatResponse = {
  message: string;
  session_id: string;
  sources: any[];
  tools_used: any[];
  metadata: any;
  emailContext?: {
    emailId: number;
    subject: string;
    attachments: Array<{name: string, size: number, type: string}>;
  };
};

export async function getDocumentStatus(emailId: number): Promise<DocumentProcessingStatus | null> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/emails/${emailId}/documents`, {
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || 'Failed to get document status');
    }

    return result.data;
  } catch (error) {
    console.error('Error fetching document status:', error);
    return null;
  }
}

export async function chatWithDocuments(
  emailId: number, 
  message: string, 
  sessionId?: string
): Promise<ChatResponse | null> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/emails/${emailId}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || 'Failed to chat with documents');
    }

    return result.data;
  } catch (error) {
    console.error('Error chatting with documents:', error);
    return null;
  }
}

export function getDocumentProcessingStatusColor(status: string): string {
  switch (status) {
    case 'completed':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'processing':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'failed':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'not_started':
      return 'text-gray-600 bg-gray-50 border-gray-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function getDocumentProcessingStatusText(status: string): string {
  switch (status) {
    case 'completed':
      return 'Processed';
    case 'processing':
      return 'Processing...';
    case 'failed':
      return 'Failed';
    case 'not_started':
      return 'Not Started';
    default:
      return 'Unknown';
  }
}

export function getDocumentProcessingIcon(status: string): string {
  switch (status) {
    case 'completed':
      return '✓';
    case 'processing':
      return '⟳';
    case 'failed':
      return '✗';
    case 'not_started':
      return '○';
    default:
      return '?';
  }
}

// Direct RAG Chat (bypasses mo-backend)
export async function chatWithRAG(message: string, sessionId?: string): Promise<ChatResponse | null> {
  try {
    const response = await fetch(`${AGENTIC_RAG_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId,
        search_type: 'hybrid'
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error chatting with RAG:', error);
    return null;
  }
}

// Health check for RAG service
export async function checkRAGHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${AGENTIC_RAG_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.ok;
  } catch (error) {
    console.error('RAG health check failed:', error);
    return false;
  }
}