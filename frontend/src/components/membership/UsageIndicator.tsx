/**
 * Usage Indicator Component
 * ==========================
 * Displays remaining questions and usage progress.
 * Shows warning when user is running low on questions.
 * Hidden for admin users (unlimited access).
 */

import { useMembership } from '../../context/AuthContext'

export function UsageIndicator() {
  const { remainingDisplay, limitDisplay, usagePercent, isLow, hasReachedLimit } = useMembership()

  // Don't render if no membership data
  if (remainingDisplay === '—') return null

  // Calculate progress bar color based on usage
  const getProgressColor = () => {
    if (hasReachedLimit) return 'bg-red-500'
    if (isLow) return 'bg-yellow-500'
    return 'bg-white'
  }

  return (
    <div className="flex items-center gap-3">
      {/* Usage stats */}
      <div className="flex flex-col items-end">
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-medium ${hasReachedLimit ? 'text-red-400' : isLow ? 'text-yellow-400' : 'text-white'}`}>
            {remainingDisplay}
          </span>
          <span className="text-xs text-[#6B6B6B]">left</span>
        </div>
        <span className="text-[10px] text-[#6B6B6B]">{limitDisplay}</span>
      </div>

      {/* Progress bar */}
      <div className="w-16 h-1.5 bg-[#1F1F1F] rounded-full overflow-hidden">
        <div
          className={`h-full ${getProgressColor()} transition-all duration-300`}
          style={{ width: `${Math.min(usagePercent, 100)}%` }}
        />
      </div>
    </div>
  )
}
