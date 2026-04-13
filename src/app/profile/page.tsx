"use client"

import { useState } from "react"
import { Settings, User, Bell, Shield, HelpCircle, ChevronRight, LogOut, MapPin, CreditCard, Edit2, Check, X, type LucideIcon } from "lucide-react"
import Link from 'next/link'
import { useStore } from "@/lib/store"
import { useAuth } from "@/hooks/useAuth"
import { createClient } from "@/lib/supabase/client"

interface SettingItem {
  icon: LucideIcon
  label: string
  desc: string
  href: string
}

export default function ProfilePage() {
  const user = useStore(state => state.user)
  const setUser = useStore(state => state.setUser)
  const { signOut } = useAuth()
  const openAuthDialog = useStore(state => state.openAuthDialog)
  const supabase = createClient()
  
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const handleEdit = () => {
    if (user) {
      setEditName(user.full_name || "")
      setEditPhone(user.phone || "")
      setIsEditing(true)
    }
  }

  const handleSave = async () => {
    if (!user) return
    setIsSaving(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ full_name: editName, phone: editPhone })
        .eq('id', user.id)
        .select()
        .single()
        
      if (error) throw error
      
      if (data) {
        setUser(data)
      }
      setIsEditing(false)
    } catch (err) {
      console.error('Error updating profile:', err)
      alert('Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const accountSettings: SettingItem[] = [
    { icon: MapPin, label: "Delivery Addresses", desc: "Manage your saved addresses", href: "/profile/addresses" },
    { icon: CreditCard, label: "Payment Methods", desc: "Manage cards and payment options", href: "#" },
    { icon: Bell, label: "Notifications", desc: "Manage alerts and preferences", href: "#" }
  ]

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-8">
      <h1 className="text-3xl font-black text-gray-900">My Profile</h1>
      
      {!user ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-100 text-center shadow-sm">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold mb-2">Welcome to VedikaVegetable</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">Sign in to manage your orders, saved addresses, and profile details.</p>
          <div className="flex justify-center gap-4">
            <button 
              onClick={() => openAuthDialog('signin')}
              className="bg-primary text-white font-bold py-3 px-8 rounded-2xl hover:bg-primary/90 transition-colors"
            >
              Sign In
            </button>
            <button 
              onClick={() => openAuthDialog('signup')}
              className="bg-primary/10 text-primary font-bold py-3 px-8 rounded-2xl hover:bg-primary/20 transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* User Header with Edit Functionality */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative">
            <div className="flex items-center gap-6 w-full">
              <div className="w-20 h-20 bg-primary/20 shrink-0 rounded-full flex items-center justify-center text-primary font-black text-2xl">
                {user.full_name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-3 w-full max-w-sm">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full mt-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase">Phone Number</label>
                      <input 
                        type="tel" 
                        value={editPhone}
                        onChange={e => setEditPhone(e.target.value)}
                        className="w-full mt-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Add phone number"
                      />
                    </div>
                    <div className="pt-2 flex gap-3">
                      <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors"
                      >
                        {isSaving ? "Saving..." : <><Check size={16} /> Save</>}
                      </button>
                      <button 
                        onClick={() => setIsEditing(false)}
                        className="flex items-center gap-1.5 bg-gray-100 text-gray-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-gray-200 transition-colors"
                      >
                        <X size={16} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-gray-900">{user.full_name}</h2>
                    <p className="text-gray-500">{user.email}</p>
                    {user.phone ? (
                      <p className="text-sm text-gray-400 mt-1">{user.phone}</p>
                    ) : (
                      <p className="text-sm text-amber-500 mt-1 italic">No phone number added</p>
                    )}
                  </>
                )}
              </div>
            </div>
            
            {!isEditing && (
              <button 
                onClick={handleEdit}
                className="absolute top-6 right-6 sm:static sm:top-auto sm:right-auto flex items-center gap-2 text-sm font-bold text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-xl transition-colors"
              >
                <Edit2 size={16} /> Edit
              </button>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Account Settings</h3>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                {accountSettings.map((item, i) => (
                  <Link href={item.href} key={i} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600">
                      <item.icon size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 leading-none mb-1">{item.label}</h4>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <ChevronRight size={20} className="text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Actions</h3>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <button 
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-4 p-4 hover:bg-red-50 transition-colors text-left"
                >
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                    <LogOut size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-red-600 leading-none mb-1">Logout</h4>
                    <p className="text-xs text-red-400">Sign out of your account</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
