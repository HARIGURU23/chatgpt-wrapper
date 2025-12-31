/**
 * Upgrade Modal Component
 * ========================
 * Displayed when user has reached their daily limit.
 * Shows upgrade options and current plan info.
 * Follows the monochrome design spec.
 */

import { MEMBERSHIP_TIERS } from '../../types'
import { useMembership } from '../../context/AuthContext'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
}

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
  const { tier, membership } = useMembership()

  if (!isOpen) return null

  const currentTier = MEMBERSHIP_TIERS[tier] || MEMBERSHIP_TIERS.free

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#6B6B6B] hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl border border-[#1F1F1F] flex items-center justify-center">
            <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Daily Limit Reached</h2>
          <p className="text-[#6B6B6B] text-sm">
            You've used all {currentTier.limit} questions for today.
            Upgrade your plan for more.
          </p>
        </div>

        {/* Current usage */}
        <div className="bg-black border border-[#1F1F1F] rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#A1A1A1] text-sm">Current Plan</span>
            <span className="text-white font-medium">{currentTier.name}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#A1A1A1] text-sm">Daily Limit</span>
            <span className="text-white">{currentTier.limit} questions</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#A1A1A1] text-sm">Used Today</span>
            <span className="text-white">{membership?.questions_used_today || 0}</span>
          </div>
        </div>

        {/* Upgrade options */}
        <div className="space-y-3 mb-6">
          {/* Pro plan */}
          {tier === 'free' && (
            <div className="bg-[#111111] border border-[#1F1F1F] rounded-lg p-4 hover:border-white/20 transition-colors cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-white font-medium">Pro</h3>
                  <p className="text-[#6B6B6B] text-sm">100 questions/day</p>
                </div>
                <span className="text-white font-medium">$9/mo</span>
              </div>
            </div>
          )}

          {/* Enterprise plan */}
          {(tier === 'free' || tier === 'pro') && (
            <div className="bg-[#111111] border border-[#1F1F1F] rounded-lg p-4 hover:border-white/20 transition-colors cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-white font-medium">Enterprise</h3>
                  <p className="text-[#6B6B6B] text-sm">500 questions/day</p>
                </div>
                <span className="text-white font-medium">$29/mo</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer note */}
        <p className="text-center text-[#6B6B6B] text-xs">
          Your limit resets daily at midnight UTC.
          <br />
          Contact support for custom enterprise plans.
        </p>

        {/* Close button */}
        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 text-sm text-[#A1A1A1] hover:text-white transition-colors"
        >
          Maybe later
        </button>
      </div>
    </div>
  )
}
