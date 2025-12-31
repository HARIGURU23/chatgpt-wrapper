/**
 * Auth Context with Membership Support
 * =====================================
 * Provides user authentication state and membership information.
 * Includes helper functions for checking admin status and usage limits.
 */

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import type { User, MembershipInfo } from '../types'
import { authApi } from '../api/auth'

// Admin email for unlimited access
const ADMIN_EMAILS = ['harivinayagam23@gmail.com']

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  membership: MembershipInfo | null
  isAdmin: boolean
  login: (token: string) => void
  logout: () => void
  refreshMembership: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [membership, setMembership] = useState<MembershipInfo | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [isLoading, setIsLoading] = useState(true)

  // Check if user is admin based on email
  const isAdmin = user ? ADMIN_EMAILS.includes(user.email.toLowerCase()) : false

  // Fetch user profile
  const fetchUser = useCallback(async () => {
    try {
      const userData = await authApi.getProfile()
      setUser(userData)
      return userData
    } catch (error) {
      localStorage.removeItem('token')
      setToken(null)
      setUser(null)
      throw error
    }
  }, [])

  // Fetch membership info
  const fetchMembership = useCallback(async () => {
    try {
      const membershipData = await authApi.getMembership()
      setMembership(membershipData)
      return membershipData
    } catch (error) {
      console.error('Failed to fetch membership:', error)
      throw error
    }
  }, [])

  // Initial load
  useEffect(() => {
    if (token) {
      Promise.all([fetchUser(), fetchMembership()])
        .catch(() => {
          // Error handled in fetchUser
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [token, fetchUser, fetchMembership])

  const login = (newToken: string) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setMembership(null)
  }

  // Refresh membership data (call after sending a message)
  const refreshMembership = useCallback(async () => {
    if (token) {
      await fetchMembership()
    }
  }, [token, fetchMembership])

  // Refresh user data
  const refreshUser = useCallback(async () => {
    if (token) {
      await fetchUser()
    }
  }, [token, fetchUser])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        membership,
        isAdmin,
        login,
        logout,
        refreshMembership,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

/**
 * Helper hook for membership checks.
 * Returns formatted display values for UI components.
 */
export function useMembership() {
  const { membership, isAdmin, user } = useAuth()

  // Format remaining questions for display
  const remainingDisplay = membership
    ? membership.questions_remaining === -1
      ? 'Unlimited'
      : `${membership.questions_remaining}`
    : '—'

  // Format daily limit for display
  const limitDisplay = membership
    ? membership.daily_limit === -1
      ? 'Unlimited'
      : `${membership.daily_limit}/day`
    : '—'

  // Calculate usage percentage (0-100)
  const usagePercent = membership
    ? membership.daily_limit === -1
      ? 0
      : Math.round((membership.questions_used_today / membership.daily_limit) * 100)
    : 0

  // Check if user is running low on questions
  const isLow = membership
    ? !isAdmin && membership.questions_remaining !== -1 && membership.questions_remaining <= 3
    : false

  // Check if user has reached limit
  const hasReachedLimit = membership ? !membership.can_ask_question : false

  return {
    membership,
    isAdmin,
    remainingDisplay,
    limitDisplay,
    usagePercent,
    isLow,
    hasReachedLimit,
    tier: membership?.tier || 'free',
    userId: user?.id,
  }
}
