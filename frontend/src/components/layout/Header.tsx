/**
 * Header Component with User Identity & Membership Display
 * =========================================================
 * Displays:
 * - App branding
 * - Model selector and system prompt editor
 * - User avatar, ID, and membership tier badge
 * - Usage indicator for non-admin users
 */

import { useAuth, useMembership } from '../../context/AuthContext'
import { ModelSelector } from '../chat/ModelSelector'
import { SystemPromptEditor } from '../chat/SystemPromptEditor'
import { UsageIndicator } from '../membership/UsageIndicator'
import type { ModelType } from '../../types'

interface HeaderProps {
  selectedModel: ModelType
  onModelChange: (model: ModelType) => void
  systemPrompt: string
  onSystemPromptChange: (prompt: string) => void
  isStreaming?: boolean
}

export function Header({
  selectedModel,
  onModelChange,
  systemPrompt,
  onSystemPromptChange,
  isStreaming,
}: HeaderProps) {
  const { user, logout } = useAuth()
  const { isAdmin, tier } = useMembership()

  // Get initials for avatar
  const initials = user
    ? (user.full_name || user.email)
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  // Tier badge styling
  const tierBadge = {
    free: { label: 'Free', bg: 'bg-[#1F1F1F]', text: 'text-[#6B6B6B]' },
    pro: { label: 'Pro', bg: 'bg-white', text: 'text-black' },
    enterprise: { label: 'Enterprise', bg: 'bg-white', text: 'text-black' },
  }

  const badge = isAdmin
    ? { label: 'Admin', bg: 'bg-white', text: 'text-black' }
    : tierBadge[tier] || tierBadge.free

  return (
    <header className="bg-black border-b border-[#1F1F1F] px-4 py-3 flex items-center justify-between">
      {/* Left side: Branding and controls */}
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-white tracking-tight">Lumo</h1>
        <div className="h-5 w-px bg-[#1F1F1F]" />
        <ModelSelector
          selectedModel={selectedModel}
          onModelChange={onModelChange}
          disabled={isStreaming}
        />
        <SystemPromptEditor
          systemPrompt={systemPrompt}
          onSystemPromptChange={onSystemPromptChange}
          disabled={isStreaming}
        />
      </div>

      {/* Right side: Usage indicator and user info */}
      <div className="flex items-center gap-4">
        {/* Usage Indicator - only show for non-admin users */}
        {!isAdmin && <UsageIndicator />}

        {/* User section */}
        <div className="flex items-center gap-3 pl-4 border-l border-[#1F1F1F]">
          {/* Avatar with initials */}
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-black text-sm font-medium">
              {initials}
            </div>
            {/* Admin/tier indicator dot */}
            {isAdmin && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-white rounded-full border-2 border-black" />
            )}
          </div>

          {/* User info */}
          <div className="hidden sm:flex flex-col items-start">
            <div className="flex items-center gap-2">
              <span className="text-sm text-white font-medium">
                {user?.full_name || user?.email?.split('@')[0]}
              </span>
              {/* Tier badge */}
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${badge.bg} ${badge.text}`}>
                {badge.label}
              </span>
            </div>
            {/* User ID */}
            <span className="text-xs text-[#6B6B6B]">
              ID: {user?.id}
            </span>
          </div>

          {/* Logout button */}
          <button
            onClick={logout}
            className="ml-2 px-3 py-1.5 text-sm text-[#6B6B6B] hover:text-white transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
