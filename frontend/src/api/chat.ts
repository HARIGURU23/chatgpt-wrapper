import { apiClient } from './client'
import type { ChatRequest, ChatResponse, Conversation, ConversationListItem } from '../types'

export interface StreamCallbacks {
  onStart: (conversationId: number) => void
  onChunk: (chunk: string) => void
  onDone: () => void
  onError: (error: string) => void
}

export const chatApi = {
  sendMessage: async (data: ChatRequest): Promise<ChatResponse> => {
    const response = await apiClient.post('/chat/', data)
    return response.data
  },

  sendMessageStream: async (data: ChatRequest, callbacks: StreamCallbacks): Promise<void> => {
    const token = localStorage.getItem('token')
    const baseUrl = import.meta.env.VITE_API_URL || '/api/v1'

    const response = await fetch(`${baseUrl}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error('Failed to send message')
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('No response body')
    }

    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value)
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))

            switch (data.type) {
              case 'start':
                callbacks.onStart(data.conversation_id)
                break
              case 'chunk':
                callbacks.onChunk(data.content)
                break
              case 'done':
                callbacks.onDone()
                break
              case 'error':
                callbacks.onError(data.message)
                break
            }
          } catch {
            // Ignore JSON parse errors for incomplete chunks
          }
        }
      }
    }
  },

  getConversations: async (): Promise<ConversationListItem[]> => {
    const response = await apiClient.get('/chat/conversations')
    return response.data
  },

  getConversation: async (id: number): Promise<Conversation> => {
    const response = await apiClient.get(`/chat/conversations/${id}`)
    return response.data
  },

  createConversation: async (title: string = 'New Chat'): Promise<Conversation> => {
    const response = await apiClient.post('/chat/conversations', { title })
    return response.data
  },

  deleteConversation: async (id: number): Promise<void> => {
    await apiClient.delete(`/chat/conversations/${id}`)
  },
}
