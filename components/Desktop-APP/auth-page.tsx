"use client"

import React, { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { useTheme } from "@/components/Desktop-APP/theme-context"

type AuthView = "magic" | "password" | "forgot" | "sso"

function Logo({ isDark }: { isDark: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
        <img src="/stopwatch-black.png" alt="Virtual Tracker" className="w-6 h-6" />
      </div>
      <span className={`font-bold text-lg tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}>
        Virtual Tracker
      </span>
    </div>
  )
}

function AuthLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="text-[#2563eb] hover:underline font-medium text-sm">
      {children}
    </button>
  )
}

function BlueBtn({ children, onClick, type = "button", disabled = false }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-3.5 rounded-lg font-semibold text-sm text-white transition-all ${
        disabled ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'
      }`}
      style={{ background: "linear-gradient(90deg, #29b6f6, #1e88e5)" }}
    >
      {children}
    </button>
  )
}

function GoogleBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-center gap-2 rounded-md py-3 px-4 text-sm font-medium transition-colors border ${
        useTheme().isDark 
          ? 'border-slate-700 bg-slate-800 text-white hover:bg-slate-700' 
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
      }`}
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
      </svg>
      Sign in with Google
    </button>
  )
}

function AppleBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-center gap-2 rounded-md py-3 px-4 text-sm font-medium transition-colors border ${
        useTheme().isDark 
          ? 'border-slate-700 bg-slate-800 text-white hover:bg-slate-700' 
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
      }`}
    >
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
      </svg>
      Sign in with Apple
    </button>
  )
}

function MagicLinkView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const [email, setEmail] = useState("")
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a2035]">Sign in to Virtual Tracker</h1>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Work Email<span className="text-red-500 ml-0.5">*</span>
        </label>
        <input 
          type="email" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          placeholder="Enter your work email" 
          className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 transition-all" 
        />
      </div>
      <BlueBtn>Log in</BlueBtn>
      <div className="text-center">
        <button onClick={() => onSwitch("password")} className="text-sm text-slate-500 hover:text-slate-700">
          Log in with email and password
        </button>
      </div>
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Need an account?{" "}
        <AuthLink onClick={() => {}}>Get started</AuthLink>
      </p>
    </div>
  )
}

function PasswordView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const { login } = useAuth()
  const { isDark } = useTheme()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setTimeout(() => {
      login()
    }, 1500)
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#1a2035]">Sign in to Virtual Tracker</h1>
      <form onSubmit={handleSignIn} className="space-y-5">
        <div className="space-y-1">
          <label 
            htmlFor="email" 
            className="block text-xs font-semibold text-slate-500 uppercase tracking-wider"
          >
            Email Address<span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`block w-full rounded-lg border py-3 px-4 focus:outline-none focus:ring-2 sm:text-sm ${
              isDark 
                ? 'bg-slate-700 border-slate-600 text-white placeholder:text-gray-400 focus:ring-blue-500' 
                : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-blue-500'
            }`}
            placeholder="your.email@example.com"
            required
          />
        </div>
        
        <div className="space-y-1">
          <label 
            htmlFor="password" 
            className="block text-xs font-semibold text-slate-500 uppercase tracking-wider"
          >
            Password<span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative rounded-md shadow-sm transition-all duration-300">
            <input
              type={showPw ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`block w-full rounded-lg border py-3 px-4 pr-10 focus:outline-none focus:ring-2 sm:text-sm ${
                isDark 
                  ? 'bg-slate-700 border-slate-600 text-white placeholder:text-gray-400 focus:ring-blue-500' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-blue-500'
              }`}
              placeholder="Enter password"
              required
            />
            <button
              type="button"
              className={`absolute inset-y-0 right-0 flex items-center pr-3 ${
                isDark ? 'text-gray-300' : 'text-gray-500'
              }`}
              onClick={() => setShowPw(!showPw)}
            >
              {showPw ? (
                <EyeOff size={18} className="hover:text-gray-700 transition-colors" />
              ) : (
                <Eye size={18} className="hover:text-gray-700 transition-colors" />
              )}
            </button>
          </div>
        </div>
        
        <div className="flex justify-end">
          <AuthLink onClick={() => onSwitch("forgot")}>Forgot the password?</AuthLink>
        </div>
        
        <BlueBtn type="submit" disabled={isLoading}>
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Signing in...
            </span>
          ) : (
            "Sign in"
          )}
        </BlueBtn>
        
        <div className="relative flex items-center py-2">
          <div className={`flex-grow border-t ${isDark ? 'border-slate-700' : 'border-gray-300'}`}></div>
          <span className={`flex-shrink mx-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>OR</span>
          <div className={`flex-grow border-t ${isDark ? 'border-slate-700' : 'border-gray-300'}`}></div>
        </div>
        
        <GoogleBtn onClick={() => login()} />
        <AppleBtn onClick={() => login()} />
        
        <div className="text-center">
          <AuthLink onClick={() => onSwitch("sso")}>Log in with SSO</AuthLink>
        </div>
        <div className="text-center">
          <button onClick={() => onSwitch("magic")} className="text-sm text-slate-500 hover:text-slate-700">
            Log in with work email
          </button>
        </div>
      </form>
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <AuthLink onClick={() => {}}>Get started</AuthLink>
      </p>
    </div>
  )
}

function SSOView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const [domain, setDomain] = useState("")
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a2035]">Log in with SSO</h1>
      <p className="text-sm text-slate-500">Enter your work email or SSO domain and we'll redirect you to your identity provider.</p>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Work Email or Domain<span className="text-red-500 ml-0.5">*</span>
        </label>
        <input 
          type="text" 
          value={domain} 
          onChange={e => setDomain(e.target.value)} 
          placeholder="you@company.com or company.com" 
          className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 transition-all" 
        />
      </div>
      <BlueBtn>Continue with SSO</BlueBtn>
      <div className="text-center">
        <button 
          onClick={() => onSwitch("password")} 
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mx-auto"
        >
          <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M10 3L5 8l5 5" />
          </svg>
          Back to sign in
        </button>
      </div>
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Need an account?{" "}
        <AuthLink onClick={() => {}}>Get started</AuthLink>
      </p>
    </div>
  )
}

function ForgotView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const [email, setEmail] = useState("")
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a2035]">Forgot your password?</h1>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Work Email<span className="text-red-500 ml-0.5">*</span>
        </label>
        <input 
          type="email" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          placeholder="Enter email" 
          className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 transition-all" 
        />
      </div>
      <BlueBtn>Send instructions</BlueBtn>
      <div className="text-center">
        <button 
          onClick={() => onSwitch("password")} 
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mx-auto"
        >
          <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M10 3L5 8l5 5" />
          </svg>
          Back to sign in
        </button>
      </div>
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Need an account?{" "}
        <AuthLink onClick={() => {}}>Join Virtual Tracker for free</AuthLink>
      </p>
    </div>
  )
}

const AnimatedSignIn: React.FC = () => {
  const { isDark } = useTheme()
  const { isLoggedIn, login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [view, setView] = useState<AuthView>("password")
  
  const [formVisible, setFormVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    setTimeout(() => setFormVisible(true), 300)
  }, [])

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setTimeout(() => {
      login()
    }, 1500)
  }

  if (!mounted) return null

  const viewContent = (
    <>
      {view === "magic"    && <MagicLinkView onSwitch={setView} />}
      {view === "password" && <PasswordView  onSwitch={setView} />}
      {view === "forgot"   && <ForgotView    onSwitch={setView} />}
      {view === "sso"      && <SSOView       onSwitch={setView} />}
    </>
  )

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 ${isDark ? 'bg-slate-900' : 'bg-[#e8f4ef]'}`}>
      <div className="flex min-h-screen items-center justify-center p-4 md:p-0">
        <div className={`w-full max-w-6xl overflow-hidden rounded-2xl transition-all duration-500 ${
          isDark ? 'bg-slate-800 shadow-xl shadow-slate-700/20' : 'bg-white shadow-xl shadow-gray-200'
        } ${formVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
          
          <button 
            onClick={() => {}}
            className={`absolute right-4 top-4 rounded-full p-2 transition-colors z-10 ${
              isDark 
                ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {isDark ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>
            )}
          </button>

          <div className="flex flex-col md:flex-row">
            <div className="hidden md:block w-full md:w-3/5 bg-gray-100 p-6 animate-fade-in">
              <div className="grid grid-cols-2 grid-rows-3 gap-4 h-full overflow-hidden">
                <div className="overflow-hidden rounded-xl">
                  <img 
                    src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d" 
                    alt="Person working" 
                    className="w-full h-full object-cover"
                    style={{ opacity: 0.9 }}
                  />
                </div>
                
                <div 
                  className={`rounded-xl flex flex-col justify-center items-center p-6 text-white ${
                    isDark ? 'bg-orange-600' : 'bg-orange-500'
                  }`}
                  style={{
                    transform: formVisible ? 'translateY(0)' : 'translateY(20px)',
                    opacity: formVisible ? 1 : 0,
                    transition: 'transform 0.6s ease-out, opacity 0.6s ease-out',
                    transitionDelay: '0.2s',
                  }}
                >
                  <h2 className="text-5xl font-bold mb-2">41%</h2>
                  <p className="text-center text-sm">of recruiters say entry-level positions are the hardest to fill.</p>
                </div>
                
                <div className="overflow-hidden rounded-xl">
                  <img 
                    src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158" 
                    alt="Person at computer" 
                    className="w-full h-full object-cover"
                    style={{ opacity: 0.9 }}
                  />
                </div>
                
                <div className="overflow-hidden rounded-xl">
                  <img 
                    src="https://images.unsplash.com/photo-1605810230434-7631ac76ec81" 
                    alt="Office space" 
                    className="w-full h-full object-cover"
                    style={{ opacity: 0.9 }}
                  />
                </div>
                
                <div 
                  className={`rounded-xl flex flex-col justify-center items-center p-6 text-white ${
                    isDark ? 'bg-green-600' : 'bg-green-500'
                  }`}
                  style={{
                    transform: formVisible ? 'translateY(0)' : 'translateY(20px)',
                    opacity: formVisible ? 1 : 0,
                    transition: 'transform 0.6s ease-out, opacity 0.6s ease-out',
                    transitionDelay: '0.4s',
                  }}
                >
                  <h2 className="text-5xl font-bold mb-2">76%</h2>
                  <p className="text-center text-sm">of hiring managers admit attracting the right job candidates is their greatest challenge.</p>
                </div>
                
                <div className="overflow-hidden rounded-xl">
                  <img 
                    src="https://images.unsplash.com/photo-1498050108023-c5249f4df085" 
                    alt="Desk setup" 
                    className="w-full h-full object-cover"
                    style={{ opacity: 0.9 }}
                  />
                </div>
              </div>
            </div>
            
            <div 
              className={`w-full md:w-2/5 p-8 md:p-12 ${
                isDark ? 'bg-slate-800 text-white' : 'bg-white text-gray-900'
              }`}
              style={{
                transform: formVisible ? 'translateX(0)' : 'translateX(20px)',
                opacity: formVisible ? 1 : 0,
                transition: 'transform 0.6s ease-out, opacity 0.6s ease-out'
              }}
            >
              <div className="flex justify-end mb-6">
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Don't have an account? 
                  <a 
                    href="#" 
                    className={`ml-1 font-medium ${
                      isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'
                    }`}
                  >
                    Sign up
                  </a>
                </p>
              </div>

              <div className="mb-8">
                <div className="flex justify-start mb-6">
                  <Logo isDark={isDark} />
                </div>
                {viewContent}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedSignIn;
