/**
 * Chat Page with Membership Integration
 * =======================================
 * Main chat interface that:
 * - Checks usage limits before sending messages
 * - Shows upgrade modal when limit is reached
 * - Refreshes membership data after each message
 * - Handles streaming responses with error handling
 */

import { useState, useEffect, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Header } from '../components/layout/Header'
import { Sidebar } from '../components/layout/Sidebar'
import { ChatWindow } from '../components/chat/ChatWindow'
import { ChatInput } from '../components/chat/ChatInput'
import { UpgradeModal } from '../components/membership/UpgradeModal'
import { useConversation } from '../hooks/useChat'
import { useAuth, useMembership } from '../context/AuthContext'
import { chatApi } from '../api/chat'
import { authApi } from '../api/auth'
import type { Message, ModelType } from '../types'
import { DEFAULT_SYSTEM_PROMPT } from '../types'

export function Chat() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [localMessages, setLocalMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [selectedModel, setSelectedModel] = useState<ModelType>('gpt-3.5-turbo')
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const { data: conversation } = useConversation(selectedId)
  const queryClient = useQueryClient()
  const { refreshMembership } = useAuth()
  const { hasReachedLimit, isAdmin } = useMembership()

  useEffect(() => {
    if (conversation) {
      setLocalMessages(conversation.messages)
    } else {
      setLocalMessages([])
    }
  }, [conversation])

  const handleSend = useCallback(async (content: string, image?: string) => {
    // Check if user can ask a question (client-side pre-check)
    if (!isAdmin && hasReachedLimit) {
      setShowUpgradeModal(true)
      return
    }

    // Double-check with server before sending
    try {
      const canAskResponse = await authApi.checkCanAsk()
      if (!canAskResponse.can_ask) {
        setShowUpgradeModal(true)
        toast.error(canAskResponse.message || 'Daily limit reached')
        await refreshMembership()
        return
      }
    } catch (error) {
      // Continue if check fails - the server will enforce limits
      console.error('Failed to check usage:', error)
    }

    // Add user message immediately
    const userMessage: Message = {
      role: 'user',
      content: content || (image ? 'What is in this image?' : ''),
      timestamp: new Date().toISOString(),
      image,
    }
    setLocalMessages((prev) => [...prev, userMessage])
    setIsStreaming(true)
    setStreamingContent('')

    try {
      await chatApi.sendMessageStream(
        {
          message: content || (image ? 'What is in this image?' : ''),
          conversation_id: selectedId || undefined,
          model: selectedModel,
          system_prompt: systemPrompt || undefined,
          image,
        },
        {
          onStart: (conversationId) => {
            if (!selectedId) {
              setSelectedId(conversationId)
            }
          },
          onChunk: (chunk) => {
            setStreamingContent((prev) => prev + chunk)
          },
          onDone: async () => {
            setStreamingContent((prev) => {
              // Add the complete assistant message
              const assistantMessage: Message = {
                role: 'assistant',
                content: prev,
                timestamp: new Date().toISOString(),
              }
              setLocalMessages((messages) => [...messages, assistantMessage])
              return ''
            })
            setIsStreaming(false)

            // Refresh membership data to update usage count
            await refreshMembership()

            // Invalidate conversations to update sidebar
            queryClient.invalidateQueries({ queryKey: ['conversations'] })
          },
          onError: async (error) => {
            // Check if it's a usage limit error (429)
            if (error?.includes('limit') || error?.includes('429')) {
              setShowUpgradeModal(true)
              // Remove the user message that wasn't processed
              setLocalMessages((prev) => prev.slice(0, -1))
            }
            toast.error(error || 'Failed to get response')
            setIsStreaming(false)
            setStreamingContent('')

            // Refresh membership to get current state
            await refreshMembership()
          },
        }
      )
    } catch (error: any) {
      // Handle 429 Too Many Requests
      if (error?.response?.status === 429) {
        setShowUpgradeModal(true)
        // Remove the user message
        setLocalMessages((prev) => prev.slice(0, -1))
        toast.error('Daily limit reached. Upgrade for more questions.')
      } else {
        toast.error('Failed to send message')
      }
      setIsStreaming(false)
      setStreamingContent('')

      // Refresh membership
      await refreshMembership()
    }
  }, [selectedId, selectedModel, systemPrompt, queryClient, hasReachedLimit, isAdmin, refreshMembership])

  return (
    <div className="h-screen flex flex-col bg-black">
      <Header
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        systemPrompt={systemPrompt}
        onSystemPromptChange={setSystemPrompt}
        isStreaming={isStreaming}
      />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar selectedId={selectedId} onSelect={setSelectedId} />
        <main className="flex-1 flex flex-col">
          <ChatWindow
            messages={localMessages}
            isLoading={isStreaming}
            streamingContent={streamingContent}
          />
          <ChatInput
            onSend={handleSend}
            isLoading={isStreaming}
            disabled={!isAdmin && hasReachedLimit}
          />
        </main>
      </div>

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  )
}
