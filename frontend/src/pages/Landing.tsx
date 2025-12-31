import { useState } from 'react'
import { LoginForm } from '../components/auth/LoginForm'
import { RegisterForm } from '../components/auth/RegisterForm'

export function Landing() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')

  return (
    <div className="min-h-screen bg-black">
      <div className="min-h-screen flex">
        {/* Left Panel - Branding */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-16 xl:px-24 border-r border-[#1F1F1F]">
          <div className="max-w-md">
            {/* Logo */}
            <div className="mb-12">
              <h1 className="text-5xl font-bold text-white tracking-tight">Lumo</h1>
              <p className="text-[#6B6B6B] mt-3 text-lg">Think clearly. Learn deeply.</p>
            </div>

            {/* Features */}
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg border border-[#1F1F1F] flex items-center justify-center">
                  <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Multiple AI Models</p>
                  <p className="text-[#6B6B6B] text-sm">GPT-4, GPT-3.5, and more</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg border border-[#1F1F1F] flex items-center justify-center">
                  <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Real-time Streaming</p>
                  <p className="text-[#6B6B6B] text-sm">Instant responses as they generate</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg border border-[#1F1F1F] flex items-center justify-center">
                  <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Custom System Prompts</p>
                  <p className="text-[#6B6B6B] text-sm">Tailor AI behavior to your needs</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Auth */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-black">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-10">
              <h1 className="text-4xl font-bold text-white tracking-tight">Lumo</h1>
              <p className="text-[#6B6B6B] mt-2">Think clearly. Learn deeply.</p>
            </div>

            {/* Auth Card */}
            <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-8">
              {/* Tabs */}
              <div className="flex gap-8 mb-8 border-b border-[#1F1F1F]">
                <button
                  onClick={() => setActiveTab('login')}
                  className={`pb-3 text-sm font-medium transition-colors relative ${
                    activeTab === 'login'
                      ? 'text-white'
                      : 'text-[#6B6B6B] hover:text-[#A1A1A1]'
                  }`}
                >
                  Sign In
                  {activeTab === 'login' && (
                    <span className="absolute bottom-0 left-0 right-0 h-px bg-white" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('register')}
                  className={`pb-3 text-sm font-medium transition-colors relative ${
                    activeTab === 'register'
                      ? 'text-white'
                      : 'text-[#6B6B6B] hover:text-[#A1A1A1]'
                  }`}
                >
                  Create Account
                  {activeTab === 'register' && (
                    <span className="absolute bottom-0 left-0 right-0 h-px bg-white" />
                  )}
                </button>
              </div>

              {/* Forms */}
              {activeTab === 'login' ? <LoginForm /> : <RegisterForm />}
            </div>

            {/* Footer */}
            <p className="text-center text-[#6B6B6B] text-xs mt-8">
              By continuing, you agree to our Terms of Service
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
