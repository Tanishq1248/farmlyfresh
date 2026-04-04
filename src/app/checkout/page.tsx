'use client'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import { ChevronLeft, MoreVertical, Check, Package, ShoppingBag, Truck, MapPin, Trash2, Minus, Plus } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const STEPS = [
  { id: 1, label: 'Accepted' },
  { id: 2, label: 'Processing' },
  { id: 3, label: 'Pickup' },
  { id: 4, label: 'Out for delivery' },
  { id: 5, label: 'Delivered' },
]

export default function CheckoutPage() {
  const router = useRouter()
  const supabase = createClient()
  const { items, addItem, decrementItem, removeItem, clearCart, user, openAuthDialog } = useStore()
  
  const [selectedAddress, setSelectedAddress] = useState('home')
  const [customAddress, setCustomAddress] = useState('')
  const [selectedPayment, setSelectedPayment] = useState('paypal')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  
  // Set current active step for the UI tracker (e.g., 4 = Out for delivery)
  const currentStep = 4

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const deliveryFee = 10.00
  const total = subtotal + deliveryFee

  const handlePlaceOrder = async () => {
    if (!user) {
      openAuthDialog('signin')
      return
    }

    if (items.length === 0) {
      alert("Your cart is empty!")
      return
    }

    let finalAddress = ""
    if (selectedAddress === 'home') finalAddress = "Rda.de sant pere.35, Example 08010 Barcelona, Spain"
    else if (selectedAddress === 'office') finalAddress = "Carrera de la llibertat 12, Office 4B Barcelona, Spain"
    else finalAddress = customAddress

    if (!finalAddress.trim()) {
      alert("Please provide a shipping address.")
      return
    }

    setIsPlacingOrder(true)
    try {
      const { error } = await supabase.from('orders').insert({
        user_id: user.id,
        status: 'pending',
        total_amount: total,
        shipping_address: finalAddress
      })
      
      if (error) throw error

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
            
            {/* Step Tracker Card */}
            <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
               <div className="flex items-center justify-between mb-8">
                 <div>
                   <h2 className="text-lg font-bold">Out For delivery</h2>
                   <p className="text-sm text-text-secondary mt-1">Arriving at 12:45</p>
                 </div>
                 <div className="text-right">
                   <h2 className="text-lg font-bold">2045</h2>
                   <p className="text-sm text-text-secondary mt-1">Your code</p>
                 </div>
               </div>

               {/* Horizontal Step Tracker UI */}
               <div className="relative w-full max-w-md mx-auto pt-4 pb-8">
                 {/* Background Line */}
                 <div className="absolute top-[22px] left-0 w-full h-[3px] bg-gray-100 rounded-full -z-10"></div>
                 
                 {/* Active Progress Line */}
                 <div 
                   className="absolute top-[22px] left-0 h-[3px] bg-[#22C55E] rounded-full -z-10 transition-all duration-1000 ease-in-out"
                   style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
                 ></div>

                 <div className="flex justify-between items-start">
                   {STEPS.map((step, idx) => {
                     const isCompleted = step.id < currentStep
                     const isActive = step.id === currentStep
                     const isUpcoming = step.id > currentStep

                     return (
                       <div key={step.id} className="flex flex-col items-center relative gap-3 w-16">
                         <div className={`w-[26px] h-[26px] rounded-full flex items-center justify-center transition-all duration-500 bg-white
                           ${isCompleted ? 'bg-[#22C55E] ring-2 ring-[#22C55E] ring-offset-2 scale-100' : ''}
                           ${isActive ? 'bg-[#22C55E] ring-4 ring-[#22C55E]/30 scale-125 shadow-lg shadow-green-500/40 pulsing-dot' : ''}
                           ${isUpcoming ? 'border-2 border-gray-200 bg-gray-50' : ''}
                         `}>
                           {isCompleted && <Check size={14} className="text-white" strokeWidth={3} />}
                           {isActive && <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>}
                           {isUpcoming && <div className="w-2 h-2 bg-gray-200 rounded-full"></div>}
                         </div>
                         <span className={`text-[10px] sm:text-xs font-bold text-center absolute -bottom-6 w-20 
                           ${isActive ? 'text-[#22C55E]' : isCompleted ? 'text-text-primary' : 'text-gray-400'}
                         `}>
                           {step.label}
                         </span>
                       </div>
                     )
                   })}
                 </div>
               </div>

               <hr className="my-6 border-gray-100" />
               
               {/* Driver Info Fake Section */}
               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden">
                      <Image src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&q=80" alt="Driver" width={48} height={48} className="object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">James Wiliams</p>
                      <p className="text-xs text-text-secondary mt-0.5">Coming to you <span className="text-[#fbbf24]">★</span> 4.8</p>
                    </div>
                 </div>
                 <div className="flex gap-2">
                   <button className="w-10 h-10 rounded-full bg-[#E6F9F0] text-[#22C55E] flex items-center justify-center"><Package size={18} /></button>
                   <button className="w-10 h-10 rounded-full bg-[#E6F9F0] text-[#22C55E] flex items-center justify-center"><Truck size={18} /></button>
                 </div>
               </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
               <h3 className="font-bold text-lg mb-4">Shipping address</h3>
               <div className="space-y-3">
                 <label className={`block border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedAddress === 'home' ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                   <div className="flex items-start justify-between">
                     <div className="flex flex-col">
                       <span className="font-bold text-sm">Home</span>
                       <span className="text-xs text-text-secondary mt-1 max-w-[200px]">Rda.de sant pere.35, Example 08010 Barcelona, Spain</span>
                     </div>
                     <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${selectedAddress === 'home' ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                       {selectedAddress === 'home' && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                     </div>
                   </div>
                   <input type="radio" className="hidden" name="address" checked={selectedAddress === 'home'} onChange={() => setSelectedAddress('home')} />
                 </label>
                 
                 <label className={`block border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedAddress === 'office' ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                   <div className="flex items-start justify-between">
                     <div className="flex flex-col">
                       <span className="font-bold text-sm">Office</span>
                       <span className="text-xs text-text-secondary mt-1 max-w-[200px]">Carrera de la llibertat 12, Office 4B Barcelona, Spain</span>
                     </div>
                     <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${selectedAddress === 'office' ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                       {selectedAddress === 'office' && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                     </div>
                   </div>
                   <input type="radio" className="hidden" name="address" checked={selectedAddress === 'office'} onChange={() => setSelectedAddress('office')} />
                 </label>

                 <label className={`block border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedAddress === 'custom' ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                   <div className="flex items-start justify-between">
                     <div className="flex flex-col w-full pr-4">
                       <span className="font-bold text-sm">Other Address</span>
                       {selectedAddress === 'custom' ? (
                         <textarea 
                            value={customAddress}
                            onChange={(e) => setCustomAddress(e.target.value)}
                            placeholder="Enter your full address"
                            className="mt-2 w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                            rows={3}
                         />
                       ) : (
                         <span className="text-xs text-text-secondary mt-1 max-w-[200px] truncate">{customAddress || 'Add a custom address'}</span>
                       )}
                     </div>
                     <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 shrink-0 ${selectedAddress === 'custom' ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                       {selectedAddress === 'custom' && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                     </div>
                   </div>
                   <input type="radio" className="hidden" name="address" checked={selectedAddress === 'custom'} onChange={() => setSelectedAddress('custom')} />
                 </label>
               </div>
            </div>

          </div>

          {/* Right Column (Payment, Order, Summary) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Payment Method */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
               <h3 className="font-bold text-lg mb-4">Choose payment Method</h3>
               <label className={`flex items-center justify-between border-2 rounded-2xl p-4 cursor-pointer transition-all ${selectedPayment === 'paypal' ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-gray-100'}`}>
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center p-2">
                      <Image src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" width={24} height={24} />
                   </div>
                   <div>
                     <span className="font-bold text-sm block">Paypal</span>
                     <span className="text-xs text-text-secondary flex gap-1 items-center tracking-widest mt-0.5">**** **** 4336 2478</span>
                   </div>
                 </div>
                 <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPayment === 'paypal' ? 'border-[#22C55E]' : 'border-gray-300'}`}>
                   {selectedPayment === 'paypal' && <div className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></div>}
                 </div>
                 <input type="radio" className="hidden" name="payment" checked={selectedPayment === 'paypal'} onChange={() => setSelectedPayment('paypal')} />
               </label>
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
                       <Image src={item.imageUrl} alt={item.name} fill className="object-cover scale-110" sizes="72px"/>
                     </div>
                     <div className="flex-1">
                       <h4 className="text-sm font-bold truncate pr-6">{item.name}</h4>
                       <p className="text-xs text-text-secondary mt-0.5 mb-2">{item.category}</p>
                       <div className="flex items-center justify-between">
                         <span className="font-bold text-sm text-text-primary">${item.price.toFixed(2)}</span>
                         
                         <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-1.5 py-1">
                            <button onClick={() => decrementItem(item.id)} className="w-5 h-5 rounded hover:bg-white flex items-center justify-center shadow-sm text-text-secondary"><Minus size={12}/></button>
                            <span className="text-[11px] font-bold w-4 text-center">{item.quantity}</span>
                            <button onClick={() => addItem(item)} className="w-5 h-5 rounded bg-[#22C55E] text-white flex items-center justify-center shadow-sm"><Plus size={12}/></button>
                         </div>
                       </div>
                     </div>
                     <button onClick={() => removeItem(item.id)} className="absolute top-3 right-3 text-red-400 hover:text-red-500 bg-red-50 p-1.5 rounded-full transition-colors">
                        <Trash2 size={12} />
                     </button>
                   </div>
                 ))}
               </div>
            </div>

            {/* Subtotals & CTA */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hidden lg:block">
              <div className="space-y-3 text-sm">
                 <div className="flex justify-between items-center text-text-secondary"><span className="font-medium">Subtotal:</span><span className="font-bold text-[#EAB308]">${subtotal.toFixed(2)}</span></div>
                 <div className="flex justify-between items-center text-text-secondary"><span className="font-medium">Delivery:</span><span className="font-bold text-[#EAB308]">${deliveryFee.toFixed(2)}</span></div>
                 <hr className="border-gray-100 my-2" />
                 <div className="flex justify-between items-center"><span className="font-bold">Total:</span><span className="font-black text-xl text-[#22C55E]">${total.toFixed(2)}</span></div>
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
      <div className="fixed bottom-0 left-0 w-full bg-white rounded-t-[2rem] p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.08)] lg:hidden z-50">
         <div className="flex justify-between items-center mb-4">
            <span className="font-bold text-gray-500">Total:</span>
            <span className="font-black text-xl text-[#22C55E]">${total.toFixed(2)}</span>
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