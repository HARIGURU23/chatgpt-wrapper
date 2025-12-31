import { useState, FormEvent } from 'react'
import { useRegister } from '../../hooks/useAuth'

export function RegisterForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const registerMutation = useRegister()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    registerMutation.mutate({ email, password, full_name: fullName || undefined })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-[#A1A1A1] mb-2">
          Full Name <span className="text-[#6B6B6B]">(optional)</span>
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="John Doe"
          className="w-full px-4 py-3 bg-black border border-[#1F1F1F] rounded-lg text-white placeholder-[#6B6B6B] focus:outline-none focus:border-white transition-colors"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#A1A1A1] mb-2">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          className="w-full px-4 py-3 bg-black border border-[#1F1F1F] rounded-lg text-white placeholder-[#6B6B6B] focus:outline-none focus:border-white transition-colors"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#A1A1A1] mb-2">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min. 6 characters"
          required
          minLength={6}
          className="w-full px-4 py-3 bg-black border border-[#1F1F1F] rounded-lg text-white placeholder-[#6B6B6B] focus:outline-none focus:border-white transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="w-full py-3 px-4 bg-white text-black font-medium rounded-lg hover:bg-[#E5E5E5] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {registerMutation.isPending ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Creating account...
          </span>
        ) : (
          'Create Account'
        )}
      </button>
    </form>
  )
}
