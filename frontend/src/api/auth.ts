/**
 * Auth and User API Client
 * =========================
 * Includes authentication, user profile, and membership endpoints.
 */

import { apiClient } from './client'
import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  User,
  MembershipInfo,
  UsageCheckResponse,
} from '../types'

export const authApi = {
  /**
   * Login with email and password.
   * Returns JWT access token.
   */
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const formData = new URLSearchParams()
    formData.append('username', credentials.email)
    formData.append('password', credentials.password)

    const response = await apiClient.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    return response.data
  },

  /**
   * Register a new user account.
   */
  register: async (data: RegisterData): Promise<User> => {
    const response = await apiClient.post('/auth/register', data)
    return response.data
  },

  /**
   * Get current user's profile.
   * Includes basic membership info.
   */
  getProfile: async (): Promise<User> => {
    const response = await apiClient.get('/users/me')
    return response.data
  },

  /**
   * Get detailed membership information.
   * Includes usage limits, remaining questions, and admin status.
   */
  getMembership: async (): Promise<MembershipInfo> => {
    const response = await apiClient.get('/users/me/membership')
    return response.data
  },

  /**
   * Quick check if user can ask a question.
   * Returns detailed usage info and any warning messages.
   */
  checkCanAsk: async (): Promise<UsageCheckResponse> => {
    const response = await apiClient.get('/users/me/can-ask')
    return response.data
  },
}
