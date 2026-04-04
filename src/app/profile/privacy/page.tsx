import { ChevronLeft, Shield, Lock, Eye, Key } from 'lucide-react'
import Link from 'next/link'

export default function PrivacySecurityPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12 font-sans flex justify-center">
      <div className="w-full max-w-3xl lg:mt-8 bg-white lg:rounded-3xl lg:shadow-soft lg:border border-gray-100 flex flex-col">
        {/* Header */}
        <header className="px-6 py-5 flex items-center bg-white sticky top-0 z-10 border-b border-gray-100">
          <Link href="/profile" className="p-2 -ml-2 rounded-full hover:bg-gray-50 text-text-primary transition-colors">
            <ChevronLeft size={24} strokeWidth={2.5} />
          </Link>
          <h1 className="text-xl font-bold text-text-primary ml-2 tracking-tight">Privacy & Security</h1>
        </header>

        <div className="p-4 sm:p-6 space-y-6">
          <div className="bg-primary/5 border border-primary/20 rounded-[2rem] p-6 text-center space-y-3">
             <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
               <Shield size={32} />
             </div>
             <h2 className="text-lg font-bold text-text-primary">Your data is safe with us</h2>
             <p className="text-sm font-medium text-text-secondary leading-relaxed max-w-md mx-auto">
               We use state-of-the-art encryption to keep your personal information and payment details completely secure.
             </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider px-2">Security Options</h3>
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <label className="flex items-center justify-between p-5 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary">
                      <Lock size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">Two-Factor Authentication</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">Add an extra layer of security</p>
                    </div>
                 </div>
                 <div className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                 </div>
              </label>

              <button className="w-full flex items-center justify-between p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors text-left">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary">
                      <Key size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">Change Password</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">Update your account password</p>
                    </div>
                 </div>
              </button>

               <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary">
                      <Eye size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">Data Visibility</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">Manage what information is shared</p>
                    </div>
                 </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}