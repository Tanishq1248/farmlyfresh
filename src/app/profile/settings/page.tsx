import { ChevronLeft, Globe, Palette, MonitorSmartphone, Volume2, CreditCard, Download } from 'lucide-react'
import Link from 'next/link'

export default function AppSettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12 font-sans flex justify-center">
      <div className="w-full max-w-3xl lg:mt-8 bg-white lg:rounded-3xl lg:shadow-soft lg:border border-gray-100 flex flex-col">
        {/* Header */}
        <header className="px-6 py-5 flex items-center bg-white sticky top-0 z-10 border-b border-gray-100">
          <Link href="/profile" className="p-2 -ml-2 rounded-full hover:bg-gray-50 text-text-primary transition-colors">
            <ChevronLeft size={24} strokeWidth={2.5} />
          </Link>
          <h1 className="text-xl font-bold text-text-primary ml-2 tracking-tight">App Settings</h1>
        </header>

        <div className="p-4 sm:p-6 space-y-8">
          
          {/* General Preferences */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider px-2">General</h3>
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col divide-y divide-gray-50">
              
              <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary shrink-0">
                      <Globe size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">Language</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">English (US)</p>
                    </div>
                 </div>
                 <span className="text-primary font-bold text-sm tracking-wide">Change</span>
              </button>

              <label className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary shrink-0">
                      <Palette size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">App Theme</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">Use device system settings</p>
                    </div>
                 </div>
                 <div className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                 </div>
              </label>

              <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary shrink-0">
                      <Volume2 size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">Notification Sounds</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">Ding logic and delivery alerts</p>
                    </div>
                 </div>
                 <ChevronLeft size={20} className="text-gray-300 rotate-180 shrink-0" />
              </button>

            </div>
          </div>

          <hr className="border-gray-100 border-[1.5px] rounded-full" />

          {/* Checkout & Cache */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider px-2">Cache & Data</h3>
            
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col divide-y divide-gray-50">
              <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left group">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-text-secondary shrink-0 group-active:scale-95 transition-transform">
                      <CreditCard size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-text-primary">Clear Default Cards</h4>
                      <p className="text-xs font-medium text-text-secondary mt-0.5">Remove pre-saved payment details</p>
                    </div>
                 </div>
              </button>

              <button className="w-full flex items-center justify-between p-5 hover:bg-red-50 transition-colors text-left group">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                      <Download size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-red-600">Clear Local Cache</h4>
                      <p className="text-xs font-medium text-red-400 mt-0.5">Frees up 245 MB of storage space</p>
                    </div>
                 </div>
              </button>
            </div>
            
            <p className="text-xs text-center text-text-secondary font-medium tracking-wide pt-4 opacity-60">FarmFresh Grocery App — Version 2.0.4</p>
          </div>

        </div>
      </div>
    </div>
  )
}