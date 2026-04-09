"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, MapPin, Plus, Edit2, Trash2, Check } from "lucide-react"
import Link from 'next/link'
import { useStore } from "@/lib/store"
import { useAuth } from "@/hooks/useAuth"
import { createClient } from "@/lib/supabase/client"
import { IndianAddress, PUNE_AREAS, INDIAN_STATES, formatIndianAddress, validateIndianAddress } from "@/types/address"

export default function AddressesPage() {
  const user = useStore(state => state.user)
  const openAuthDialog = useStore(state => state.openAuthDialog)
  const supabase = createClient()
  
  const [addresses, setAddresses] = useState<IndianAddress[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState<IndianAddress>({
    fullName: '',
    phone: '',
    area: 'Magarpatta City',
    buildingNumber: '',
    street: '',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: ''
  })

  useEffect(() => {
    if (!user) return
    fetchAddresses()
  }, [user])

  const fetchAddresses = async () => {
    if (!user) return
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      if (data) {
        const mappedData: IndianAddress[] = data.map((d: any) => ({
          id: d.id,
          fullName: d.full_name,
          phone: d.phone,
          area: d.area,
          buildingNumber: d.building_number,
          street: d.street,
          city: d.city,
          state: d.state,
          postalCode: d.postal_code,
          isDefault: d.is_default
        }))
        setAddresses(mappedData)
      } else {
        setAddresses([])
      }
    } catch (err) {
      if (err instanceof Error) {
        console.error('Error fetching addresses:', err.message);
      } else {
        console.error('Error fetching addresses:', err);
      }
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      fullName: '',
      phone: '',
      area: 'Magarpatta City',
      buildingNumber: '',
      street: '',
      city: 'Pune',
      state: 'Maharashtra',
      postalCode: ''
    })
    setFormErrors([])
    setEditingId(null)
    setIsAdding(false)
  }

  const handleSave = async () => {
    const validation = validateIndianAddress(formData)
    if (!validation.valid) {
      setFormErrors(validation.errors)
      return
    }

    setIsSaving(true)
    try {
      const dbData = {
        full_name: formData.fullName,
        phone: formData.phone,
        area: formData.area,
        building_number: formData.buildingNumber,
        street: formData.street,
        city: formData.city,
        state: formData.state,
        postal_code: formData.postalCode
      }

      if (editingId) {
        // Update existing address
        const { error } = await supabase
          .from('addresses')
          .update(dbData)
          .eq('id', editingId)
          .eq('user_id', user?.id)
        
        if (error) throw error
      } else {
        // Create new address
        // Make default if it's the first address
        const isDefault = addresses.length === 0;
        
        const { error } = await supabase
          .from('addresses')
          .insert([{
            user_id: user?.id,
            ...dbData,
            is_default: isDefault
          }])
        
        if (error) throw error
      }

      await fetchAddresses()
      resetForm()
    } catch (err) {
      console.error('Error saving address:', err)
      alert('Failed to save address')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this address?')) return
    
    try {
      const { error } = await supabase
        .from('addresses')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id)
      
      if (error) throw error
      await fetchAddresses()
    } catch (err) {
      console.error('Error deleting address:', err)
      alert('Failed to delete address')
    }
  }

  const handleEdit = (address: IndianAddress) => {
    setFormData(address)
    setEditingId(address.id || null)
    setIsAdding(true)
    setFormErrors([])
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12">
        <div className="max-w-3xl mx-auto p-4">
          <Link href="/profile" className="inline-flex items-center gap-2 text-primary font-bold mb-6">
            <ChevronLeft size={20} /> Back
          </Link>
          <div className="bg-white p-8 rounded-3xl text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">Sign in Required</h2>
            <p className="text-gray-500 mb-6">Please sign in to manage your delivery addresses.</p>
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
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12">
      <div className="max-w-3xl mx-auto p-4 lg:p-8">
        {/* Header */}
        <Link href="/profile" className="inline-flex items-center gap-2 text-primary font-bold mb-6">
          <ChevronLeft size={20} /> Back to Profile
        </Link>
        
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Delivery Addresses</h1>
            <p className="text-gray-500 mt-1">Manage your saved addresses</p>
          </div>
          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-2xl hover:bg-primary/90 transition-colors active:scale-95"
            >
              <Plus size={18} /> Add New
            </button>
          )}
        </div>

        {/* Add/Edit Form */}
        {isAdding && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="text-lg font-bold mb-4">{editingId ? 'Edit Address' : 'Add New Address'}</h2>
            
            {formErrors.length > 0 && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="font-bold text-red-700 text-sm mb-2">Please fix these errors:</p>
                <ul className="text-xs text-red-600 space-y-1">
                  {formErrors.map((err, idx) => <li key={idx}>• {err}</li>)}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Phone */}
              <div className="col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                  placeholder="10 digit mobile number"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Building Number */}
              <div className="col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">House No. / Building Name</label>
                <input
                  type="text"
                  value={formData.buildingNumber}
                  onChange={(e) => setFormData({...formData, buildingNumber: e.target.value})}
                  placeholder="e.g. Apt 302, Sunset Residency"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Street */}
              <div className="col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Street / Road Name</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({...formData, street: e.target.value})}
                  placeholder="e.g. Baner Road"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Area/Locality */}
              <div className="col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Area / Locality</label>
                <select
                  value={formData.area}
                  onChange={(e) => setFormData({...formData, area: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {PUNE_AREAS.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              {/* PIN Code */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">PIN Code</label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({...formData, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                  placeholder="6 digit PIN"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* State */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">State</label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {INDIAN_STATES.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-100">
              <button
                onClick={resetForm}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors active:scale-95 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : <><Check size={18} /> {editingId ? 'Update' : 'Save'} Address</>}
              </button>
            </div>
          </div>
        )}

        {/* Addresses List */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading addresses...</div>
        ) : addresses.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
            <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">No addresses yet</h3>
            <p className="text-gray-500 mb-6">Add your first delivery address to get started</p>
            <button
              onClick={() => setIsAdding(true)}
              className="inline-flex items-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-2xl hover:bg-primary/90 transition-colors active:scale-95"
            >
              <Plus size={18} /> Add Address
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((address) => {
              const formatted = formatIndianAddress(address)
              return (
                <div key={address.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-2">{address.fullName}</h3>
                      <p className="text-sm text-gray-600 whitespace-pre-line mb-3">{formatted.short}</p>
                      <div className="space-y-1 text-xs text-gray-500">
                        <p><strong>Phone:</strong> {address.phone}</p>
                        <p><strong>City:</strong> {address.city}, {address.state}</p>
                        <p><strong>PIN:</strong> {address.postalCode}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(address)}
                        className="p-3 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors active:scale-95"
                        title="Edit address"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => address.id && handleDelete(address.id)}
                        className="p-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-colors active:scale-95"
                        title="Delete address"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
