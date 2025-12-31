/**
 * Type Definitions for Lumo
 * ==========================
 * Includes user, membership, and chat related types.
 */

// ============================================================================
// Membership Types
// ============================================================================

export type MembershipTier = 'free' | 'pro' | 'enterprise'

export interface MembershipInfo {
  tier: MembershipTier
  is_admin: boolean // True if user has unlimited access
  daily_limit: number // -1 for unlimited
  questions_used_today: number
  questions_remaining: number // -1 for unlimited
  total_questions_asked: number
  can_ask_question: boolean
  expires_at: string | null
}

export interface UsageCheckResponse {
  can_ask: boolean
  questions_remaining: number // -1 for unlimited
  daily_limit: number // -1 for unlimited
  is_admin: boolean
  membership_tier: MembershipTier
  message: string | null
}

// Membership tier display info
export const MEMBERSHIP_TIERS = {
  free: { name: 'Free', limit: 10, color: '#6B6B6B' },
  pro: { name: 'Pro', limit: 100, color: '#FFFFFF' },
  enterprise: { name: 'Enterprise', limit: 500, color: '#FFFFFF' },
} as const

// ============================================================================
// User Types
// ============================================================================

export interface User {
  id: number
  email: string
  full_name: string | null
  is_active: boolean
  created_at: string
  // Membership fields
  membership_tier: MembershipTier
  questions_used_today: number
  total_questions_asked: number
}

// ============================================================================
// Chat Types
// ============================================================================

export interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  image?: string // Base64 encoded image data URL
}

export interface Conversation {
  id: number
  title: string
  messages: Message[]
  created_at: string
  updated_at: string
}

export interface ConversationListItem {
  id: number
  title: string
  created_at: string
  updated_at: string
}

export interface ChatRequest {
  message: string
  conversation_id?: number
  model?: ModelType
  system_prompt?: string
  image?: string // Base64 encoded image data URL
}

export interface ChatResponse {
  message: string
  conversation_id: number
}

// ============================================================================
// Auth Types
// ============================================================================

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  full_name?: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
}

// ============================================================================
// Model Types
// ============================================================================

export type ModelType =
  | 'gpt-4'
  | 'gpt-4-turbo'
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gpt-3.5-turbo'

export interface ModelOption {
  id: ModelType
  name: string
  description: string
}

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gpt-4o', name: 'GPT-4o', description: 'Most capable model, best for complex tasks' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: 'Fast and affordable' },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', description: 'GPT-4 with improved performance' },
  { id: 'gpt-4', name: 'GPT-4', description: 'Original GPT-4 model' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: 'Fast and cost-effective' },
]

export const DEFAULT_SYSTEM_PROMPT = 'You are a helpful assistant.'

export const SYSTEM_PROMPT_PRESETS = [
  { name: 'Default', prompt: 'You are a helpful assistant.' },
  { name: 'Coding Expert', prompt: 'You are an expert software developer. Provide clear, well-documented code with explanations. Follow best practices and suggest improvements when appropriate.' },
  { name: 'Creative Writer', prompt: 'You are a creative writing assistant. Help with storytelling, poetry, and creative content. Be imaginative and engaging while maintaining coherent narratives.' },
  { name: 'Technical Explainer', prompt: 'You are a technical educator. Explain complex concepts in simple terms, use analogies, and break down topics step by step. Aim for clarity and understanding.' },
  { name: 'Concise Responder', prompt: 'You are a concise assistant. Provide brief, direct answers without unnecessary elaboration. Get straight to the point.' },
]
