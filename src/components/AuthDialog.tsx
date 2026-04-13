'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import { X, Mail, Lock, User as UserIcon, Phone, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'

export const AuthDialog = () => {
  const isOpen = useStore(state => state.isAuthDialogOpen)
  const authMode = useStore(state => state.authMode)
  const closeDialog = useStore(state => state.closeAuthDialog)
  const openAuthDialog = useStore(state => state.openAuthDialog)
  const { signIn, signUp, getSessionUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [token, setToken] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [usePhone, setUsePhone] = useState(false) // Toggle between Email and Phone
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  // Track global auth state continuously
  useEffect(() => {
    getSessionUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      getSessionUser()
    })

    // Auto-open dialog if URL asks for auth
    if (typeof window !== 'undefined' && window.location.search.includes('auth=required')) {
      openAuthDialog('signin')
    }

    return () => subscription.unsubscribe()
  }, [])

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      setError(null)
      setEmail('')
      setPassword('')
      setUsername('')
      setPhone('')
      setToken('')
      setOtpSent(false)
    }
  }, [isOpen, authMode])

  if (!isOpen) return null

  // Supabase Auth Handlers
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${location.origin}/profile/settings`
        })
        if (error) throw error
        setError("Password reset instructions sent to your email!")
      } else if (authMode === 'signup') {
        const result = await signUp(email, password, username, phone)
        if (result.error) throw new Error(result.error)
        
        // Clear auth=required from URL if present
        if (window.location.search.includes('auth=required')) {
          window.history.replaceState({}, '', window.location.pathname)
        }
        
        closeDialog()
      } else {
        const result = await signIn(email, password)
        if (result.error) throw new Error(result.error)
        
        // Clear auth=required from URL if present
        if (window.location.search.includes('auth=required')) {
          window.history.replaceState({}, '', window.location.pathname)
        }
        
        closeDialog()
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(String(err))
      }
    } finally {
      setLoading(false)
    }
  }

  const handlePhoneAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          phone,
        })
        if (error) throw error
        setOtpSent(true)
        setError("An OTP has been sent to your phone! (Note: Ensure Supabase SMS provider is configured)")
      } else {
        const { error, data } = await supabase.auth.verifyOtp({
          phone,
          token,
          type: 'sms',
        })
        if (error) throw error
        if (data.session) {
          closeDialog()
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(String(err))
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${location.origin}/auth/callback` // Note: requires route setup
        }
      })
      if (error) throw error
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(String(err))
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeDialog}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header Tab Picker */}
        <div className="flex relative items-center justify-between p-1 mt-4 mx-6 bg-gray-50 rounded-2xl shadow-inner">
          <button 
            onClick={() => { openAuthDialog('signin'); setUsePhone(false) }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 ${authMode === 'signin' ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Sign In
          </button>
          <button 
             onClick={() => { openAuthDialog('signup'); setUsePhone(false) }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 ${authMode === 'signup' ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Sign Up
          </button>
          
          {/* Animated Tab Background */}
          <motion.div 
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm z-0"
            animate={{ left: authMode === 'signin' ? '4px' : 'calc(50%)' }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
        </div>

        <button 
           onClick={closeDialog}
           className="absolute top-4 right-4 p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors z-20"
        >
          <X size={20} />
        </button>

        {/* Content Scroll Area */}
        <div className="overflow-y-auto px-8 pb-8 pt-6 no-scrollbar">
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm font-medium rounded-xl flex items-start gap-3">
               <AlertCircle size={18} className="shrink-0 mt-0.5" />
               <p>{error}</p>
            </div>
          )}

          {/* Core Form */}
          <form onSubmit={usePhone ? handlePhoneAuth : handleEmailAuth} className="space-y-4">
            
            {/* Conditional Username for Sign Up only (Email path) */}
            {authMode === 'signup' && !usePhone && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider pl-1">Username</label>
                <div className="relative">
                  <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="johndoe"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 text-text-primary text-sm font-semibold rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/10 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Path */}
            {!usePhone ? (
               <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider pl-1">Email</label>
                    <div className="relative">
                      <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        required
                        placeholder="hello@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 text-text-primary text-sm font-semibold rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/10 transition-all"
                      />
                    </div>
                  </div>

                  {authMode !== 'reset' && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-text-secondary uppercase tracking-wider pl-1">Password</label>
                        {authMode === 'signin' && (
                          <button type="button" onClick={() => openAuthDialog('reset')} className="text-xs font-bold text-primary hover:text-primary-dark transition-colors">Forgot?</button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="password"
                          required
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-100 text-text-primary text-sm font-semibold rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/10 transition-all"
                        />
                      </div>
                    </div>
                  )}
               </>
            ) : (
               /* Phone Path */
               <div className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider pl-1">Phone Number</label>
                    <div className="relative">
                      <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="tel"
                        required
                        disabled={otpSent}
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 text-text-primary text-sm font-semibold rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/10 transition-all disabled:opacity-50"
                      />
                    </div>
                    {!otpSent && <p className="text-[10px] text-text-secondary pl-1 mt-1 font-medium">We&apos;ll send you a one-time OTP login code.</p>}
                 </div>

                 {otpSent && (
                   <div className="space-y-1">
                     <label className="text-xs font-bold text-text-secondary uppercase tracking-wider pl-1">OTP Token</label>
                     <div className="relative">
                       <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                       <input
                         type="text"
                         required
                         placeholder="123456"
                         value={token}
                         onChange={(e) => setToken(e.target.value)}
                         className="w-full bg-gray-50 border border-gray-100 text-text-primary text-sm font-semibold rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/10 transition-all"
                       />
                     </div>
                   </div>
                 )}
               </div>
            )}

            <button
               type="submit"
               disabled={loading}
               className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-2xl transition-all shadow-sm active:scale-[0.98] mt-6 disabled:opacity-70 disabled:active:scale-100"
            >
               {loading ? 'Processing...' : (usePhone ? (otpSent ? 'Verify OTP' : 'Send Login Code') : (authMode === 'signin' ? 'Sign In' : (authMode === 'signup' ? 'Create Account' : 'Send Reset Link')))}
            </button>
          </form>

          {/* Connect Dividers */}
          <div className="flex items-center gap-4 my-8">
             <div className="h-px bg-gray-100 flex-1" />
             <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Or continue with</span>
             <div className="h-px bg-gray-100 flex-1" />
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-2 gap-3">
             <button 
               onClick={handleGoogleLogin}
               className="flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 active:scale-95 transition-all text-sm font-bold text-text-primary shadow-sm"
             >
                <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google
             </button>

             <button 
               onClick={() => setUsePhone(!usePhone)}
               className="flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 active:scale-95 transition-all text-sm font-bold text-text-primary shadow-sm"
             >
                {usePhone ? (
                  <><Mail size={18} className="text-gray-600" /> Email</>
                ) : (
                  <><Phone size={18} className="text-gray-600" /> Number</>
                )}
             </button>
          </div>
          
        </div>
      </motion.div>
    </div>
  )
}
