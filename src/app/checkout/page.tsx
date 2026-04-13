'use client'
import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { formatQuantity } from '@/lib/utils'
import { ChevronLeft, MoreVertical, Check, Package, ShoppingBag, Truck, MapPin, Trash2, Minus, Plus, AlertCircle, Smartphone, Banknote, Store } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { IndianAddress, PUNE_AREAS, INDIAN_STATES, formatIndianAddress, validateIndianAddress } from '@/types/address'

const STEPS = []


const DEFAULT_ADDRESSES: Record<string, IndianAddress> = {}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DBAddress = any

export default function CheckoutPage() {
  const router = useRouter()
  const supabase = createClient()
  const { items, addItem, decrementItem, removeItem, clearCart, user, openAuthDialog } = useStore()
  
  const [selectedAddress, setSelectedAddress] = useState('custom')
  const [addresses, setAddresses] = useState<DBAddress[]>([])
  
  useEffect(() => {
    if (user) {
      const fetchAddresses = async () => {
        const { data } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .order('is_default', { ascending: false })
          
        if (data && data.length > 0) {
          setAddresses(data)
          setSelectedAddress(data[0].id)
        }
      }
      fetchAddresses()
    }
  }, [user, supabase])

  const [customAddress, setCustomAddress] = useState<IndianAddress>({
    fullName: '',
    phone: '',
    area: 'Magarpatta City',
    buildingNumber: '',
    street: '',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: ''
  })
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [selectedPayment, setSelectedPayment] = useState('upi')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  
  // Set current active step for the UI tracker (e.g., 4 = Out for delivery)
  const currentStep = 4

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const deliveryFee = items.length > 0 ? 20.00 : 0
  const discount = items.length > 0 ? 20.00 : 0
  const total = subtotal + deliveryFee - discount

  const handlePlaceOrder = async () => {
    if (!user) {
      openAuthDialog('signin')
      return
    }

    if (items.length === 0) {
      alert("Your cart is empty!")
      return
    }

    let addressToUse: IndianAddress | null = null
    
    if (selectedAddress === 'custom') {
      addressToUse = customAddress
    } else {
      const found = addresses.find(a => a.id === selectedAddress)
      if (found) {
        addressToUse = {
          fullName: found.full_name,
          phone: found.phone,
          buildingNumber: found.building_number,
          street: found.street,
          area: found.area,
          city: found.city,
          state: found.state,
          postalCode: found.postal_code
        }
      }
    }

    if (!addressToUse) {
      alert("Please select or provide a shipping address.")
      return
    }

    // Validate address
    const validation = validateIndianAddress(addressToUse)
    if (!validation.valid) {
      setFormErrors(validation.errors)
      alert("Please fix address errors:\n" + validation.errors.join('\n'))
      return
    }

    setIsPlacingOrder(true)
    try {
      const confirmationCode = Math.floor(1000 + Math.random() * 9000).toString()
      const formatted = formatIndianAddress(addressToUse)
      const dataToSave = { ...addressToUse, confirmationCode }
      const finalAddressString = `${formatted.full}\nConfirmation Code: ${confirmationCode}`
      
      const { error } = await supabase.from('orders').insert({
        user_id: user.id,
        status: 'pending',
        total_amount: total,
        shipping_address: finalAddressString,
        shipping_address_data: JSON.stringify(dataToSave),
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          unit: item.unit || "kg",
          image: item.imageUrl || '/placeholder.png'
        }))
      })
      
      if (error) {
        console.error("Insert error:", error)
        // If shipping_address_data column doesn't exist, try without it
        if (error.message?.includes('shipping_address_data') || error.code === 'PGRST204' || error.message?.includes('schema cache')) {
          const { error: retryError } = await supabase.from('orders').insert({
            user_id: user.id,
            status: 'pending',
            total_amount: total,
            shipping_address: finalAddressString
          })
          if (retryError) throw retryError
        } else {
          throw error
        }
      }

      if (selectedAddress === 'custom') {
        const { error: addressError } = await supabase.from('addresses').insert({
          user_id: user.id,
          full_name: addressToUse.fullName,
          phone: addressToUse.phone,
          building_number: addressToUse.buildingNumber,
          street: addressToUse.street,
          area: addressToUse.area,
          city: addressToUse.city,
          state: addressToUse.state,
          postal_code: addressToUse.postalCode,
          is_default: addresses.length === 0, // Make primary if first address
        })
        if (addressError) console.error("Error saving new address:", addressError)
      }

      alert(`Order placed successfully!\nYour confirmation code is: ${confirmationCode}`)
      clearCart()
      router.push('/orders')
    } catch (err) {
      console.error(err)
      alert("Failed to place order.")
    } finally {
      setIsPlacingOrder(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6F9F0] to-[#CFF5E7] pb-24 lg:pb-12 text-text-primary font-sans">
      <div className="max-w-5xl mx-auto pt-6 lg:pt-12 px-4 lg:px-8">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <button 
            onClick={() => router.back()}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
          >
            <ChevronLeft size={20} className="text-text-primary" />
          </button>
          <h1 className="text-xl font-bold tracking-tight">Checkout</h1>
          <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm hover:scale-105 transition-transform">
            <MoreVertical size={20} className="text-text-primary" />
          </button>
        </header>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (Tracker & Address) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Shipping Address */}
            <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
               <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><MapPin size={20} className="text-[#22C55E]" /> Shipping Address</h3>
               
               {formErrors.length > 0 && (
                 <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3">
                   <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                   <div>
                     <p className="font-bold text-red-700 text-sm">Address errors:</p>
                     <ul className="text-xs text-red-600 mt-1 space-y-1">
                       {formErrors.map((err, idx) => <li key={idx}>• {err}</li>)}
                     </ul>
                   </div>
                 </div>
               )}

               <div className="space-y-3">
                 {/* Saved Addresses */}
                 {addresses.map((addr) => {
                   const formatted = formatIndianAddress({ 
                     fullName: addr.full_name, phone: addr.phone, buildingNumber: addr.building_number, 
                     street: addr.street, area: addr.area, city: addr.city, state: addr.state, postalCode: addr.postal_code 
                   })
                   return (
                     <label key={addr.id} className={`block border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedAddress === addr.id ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                       <div className="flex items-start justify-between">
                         <div className="flex flex-col flex-1">
                           <span className="font-bold text-sm flex items-center gap-2">
                             {addr.is_default ? '⭐ Default Address' : '📍 Saved Address'}
                           </span>
                           <span className="text-xs text-text-secondary mt-1">{formatted.short}</span>
                           <span className="text-[10px] text-gray-400 mt-1">{addr.phone} - {addr.full_name}</span>
                         </div>
                         <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedAddress === addr.id ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                           {selectedAddress === addr.id && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                         </div>
                       </div>
                       <input type="radio" className="hidden" name="address" checked={selectedAddress === addr.id} onChange={() => { setSelectedAddress(addr.id); setFormErrors([]) }} />
                     </label>
                   )
                 })}

                 {/* Custom Address Option */}
                 <label className={`block border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedAddress === 'custom' ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                   <div className="flex items-start justify-between mb-3">
                     <span className="font-bold text-sm">➕ Add New Address</span>
                     <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedAddress === 'custom' ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                       {selectedAddress === 'custom' && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                     </div>
                   </div>
                   <input type="radio" className="hidden" name="address" checked={selectedAddress === 'custom'} onChange={() => { setSelectedAddress('custom'); setFormErrors([]) }} />

                   {selectedAddress === 'custom' && (
                     <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-gray-200">
                       {/* Full Name */}
                       <input
                         type="text"
                         placeholder="Full Name"
                         value={customAddress.fullName}
                         onChange={(e) => setCustomAddress({...customAddress, fullName: e.target.value})}
                         className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       />
                       
                       {/* Phone */}
                       <input
                         type="tel"
                         placeholder="Phone (10 digits)"
                         value={customAddress.phone}
                         onChange={(e) => setCustomAddress({...customAddress, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                         className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       />
                       
                       {/* Building Number */}
                       <input
                         type="text"
                         placeholder="House No. / Building Name"
                         value={customAddress.buildingNumber}
                         onChange={(e) => setCustomAddress({...customAddress, buildingNumber: e.target.value})}
                         className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       />
                       
                       {/* Street */}
                       <input
                         type="text"
                         placeholder="Street / Road Name"
                         value={customAddress.street}
                         onChange={(e) => setCustomAddress({...customAddress, street: e.target.value})}
                         className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       />
                       
                       {/* Area/Locality */}
                       <select
                         value={customAddress.area}
                         onChange={(e) => setCustomAddress({...customAddress, area: e.target.value})}
                         className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       >
                         {PUNE_AREAS.map(area => (
                           <option key={area} value={area}>{area}</option>
                         ))}
                       </select>
                       
                       {/* PIN Code */}
                       <input
                         type="text"
                         placeholder="PIN Code (6 digits)"
                         value={customAddress.postalCode}
                         onChange={(e) => setCustomAddress({...customAddress, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                         className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       />
                       
                       {/* State */}
                       <select
                         value={customAddress.state}
                         onChange={(e) => setCustomAddress({...customAddress, state: e.target.value})}
                         className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                       >
                         {INDIAN_STATES.map(state => (
                           <option key={state} value={state}>{state}</option>
                         ))}
                       </select>
                     </div>
                   )}
                 </label>
               </div>
            </div>

          </div>

          {/* Right Column (Payment, Order, Summary) */}
          <div className="lg:col-span-5 space-y-6 pb-32 lg:pb-0">
            
            {/* Payment Method */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
               <h3 className="font-bold text-lg mb-4">Choose payment Method</h3>
               <div className="space-y-3">
                 {[
                   { id: 'upi', title: 'Any UPI App', desc: 'Google Pay, PhonePe, Paytm', icon: <Smartphone size={20} className="text-[#22C55E]" /> },
                   { id: 'cod', title: 'Cash on delivery', desc: 'Pay when you receive', icon: <Banknote size={20} className="text-[#EAB308]" /> },
                   { id: 'pickup', title: 'Take directly from shop', desc: 'Pay at the store', icon: <Store size={20} className="text-blue-500" /> }
                 ].map((method) => (
                   <label key={method.id} className={`flex items-center justify-between border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedPayment === method.id ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100 hover:border-gray-200'}`}>
                     <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-50 flex items-center justify-center">
                          {method.icon}
                       </div>
                       <div>
                         <span className="font-bold text-sm block">{method.title}</span>
                         <span className="text-xs text-text-secondary mt-0.5">{method.desc}</span>
                       </div>
                     </div>
                     <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPayment === method.id ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                       {selectedPayment === method.id && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                     </div>
                     <input type="radio" className="hidden" name="payment" checked={selectedPayment === method.id} onChange={() => setSelectedPayment(method.id)} />
                   </label>
                 ))}
               </div>
            </div>

            {/* Your Order */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
               <h3 className="font-bold text-lg mb-4">Your Order</h3>
               <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                 {items.length === 0 ? (
                   <p className="text-sm border border-dashed border-gray-200 text-center py-6 text-text-secondary rounded-xl bg-gray-50">Empty cart!</p>
                 ) : items.map(item => (
                   <div key={item.id} className="flex gap-4 items-center bg-white border border-gray-100 rounded-2xl p-3 shadow-sm hover:border-gray-200 transition-colors relative">
                     <div className="w-[72px] h-[72px] bg-gray-50 rounded-xl overflow-hidden relative shrink-0">
                       <Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover scale-110" sizes="72px"/>
                     </div>
                     <div className="flex-1">
                       <h4 className="text-sm font-bold truncate pr-6">{item.name}</h4>
                       <p className="text-xs text-text-secondary mt-0.5 mb-2">{formatQuantity(item.unit, item.quantity)}</p>
                       <div className="flex items-center justify-between">
                         <span className="font-bold text-sm text-text-primary">₹{(item.price * item.quantity).toFixed(2)}</span>
                         
                         <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-1.5 py-1">
                            <button onClick={() => decrementItem(item.id)} className="w-5 h-5 rounded hover:bg-white flex items-center justify-center shadow-sm text-text-secondary"><Minus size={12}/></button>
                            <span className="text-[11px] font-bold w-4 text-center">{item.quantity}</span>
                            <button onClick={() => addItem(item)} className="w-5 h-5 rounded bg-[#22C55E] text-white flex items-center justify-center shadow-sm"><Plus size={12}/></button>
                         </div>
                       </div>
                     </div>
                     <button title='dnt' onClick={() => removeItem(item.id)} className="absolute top-3 right-3 text-red-400 hover:text-red-500 bg-red-50 p-1.5 rounded-full transition-colors">
                        <Trash2 size={12} />
                     </button>
                   </div>
                 ))}
               </div>
            </div>

            {/* Subtotals & CTA */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hidden lg:block">
              <div className="space-y-3 text-sm">
                 <div className="flex justify-between items-center text-text-secondary"><span className="font-medium">Subtotal:</span><span className="font-bold text-[#EAB308]">₹{subtotal.toFixed(2)}</span></div>
                 <div className="flex justify-between items-center text-text-secondary"><span className="font-medium">Delivery:</span><span className="font-bold text-[#EAB308]">₹{deliveryFee.toFixed(2)}</span></div>
                 <div className="flex justify-between items-center text-text-secondary"><span className="font-medium">Discount:</span><span className="font-bold text-emerald-500">-₹{discount.toFixed(2)}</span></div>
                 <hr className="border-gray-100" />
                 <div className="flex justify-between items-center"><span className="font-bold">Total:</span><span className="font-black text-xl text-[#22C55E]">₹{total.toFixed(2)}</span></div>
              </div>
              <button 
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder || items.length === 0}
                className="w-full mt-6 py-4 bg-[#22C55E] text-white font-bold rounded-2xl shadow-lg shadow-green-500/30 hover:bg-[#16A34A] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPlacingOrder ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Sticky CTA */}
      <div className="fixed bottom-0 left-0 w-full bg-white rounded-t-[2rem] p-6 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.08)] lg:hidden z-50">
         <div className="flex justify-between items-center mb-4">
            <span className="font-bold text-gray-500">Total:</span>
            <span className="font-black text-xl text-[#22C55E]">₹{total.toFixed(2)}</span>
         </div>
         <button 
            onClick={handlePlaceOrder}
            disabled={isPlacingOrder || items.length === 0}
            className="w-full py-4 bg-[#22C55E] text-white font-bold rounded-xl shadow-lg shadow-green-500/30 hover:bg-[#16A34A] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
         >
            {isPlacingOrder ? 'Processing...' : 'Place Order'}
         </button>
      </div>

    </div>
  )
}