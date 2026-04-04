'use client'
import { useStore } from "@/lib/store";
import { ChevronLeft, Trash2, Minus, Plus, ShoppingBag, MapPin, CreditCard, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function CartPage() {
  const router = useRouter();
  const items = useStore((state) => state.items);
  const addItem = useStore((state) => state.addItem);
  const decrementItem = useStore((state) => state.decrementItem);
  const removeItem = useStore((state) => state.removeItem);
  const user = useStore((state) => state.user);

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  const deliveryFee = items.length > 0 ? 20.00 : 0;
  const discount = items.length > 0 ? 20.00 : 0;
  const total = subtotal + deliveryFee - discount;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [address, setAddress] = useState("");

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      alert("Please enter your delivery address");
      return;
    }
    if (!user) {
      alert("Please sign in to place an order");
      return;
    }
    
    setIsProcessing(true);
    try {
      const supabase = createClient();
      
      const orderPayload = {
        address,
        user_id: user.id,
        total_amount: total,
        status: 'pending',
        items: items.map(item => ({
          product_id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
      };

      const { data, error } = await supabase
        .from('orders')
        .insert([orderPayload])
        .select()
        .single();

      if (error) {
        // Create table implicitly using an API call? No, just throw
        // If 'orders' table does not exist, we just catch the error and show the alert
        throw error;
      }
      
      setOrderSuccess(true);
      // Clear cart here ideally, but store.ts doesn't have a clearCart method yet.
      items.forEach(item => {
        removeItem(item.id);
      });
      
      setTimeout(() => {
        router.push('/orders');
      }, 2000);
      
    } catch (err: any) {
      console.error(err);
      alert(`Failed to place order: ${err.message || 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f9f4] lg:bg-gray-50 flex justify-center lg:py-8 lg:pb-0 z-[100] relative lg:px-4">
      <div className="w-full max-w-5xl bg-white lg:rounded-[2rem] lg:shadow-soft min-h-screen lg:min-h-0 flex flex-col relative overflow-hidden ring-1 ring-gray-100">
        
        {/* Header */}
        <header className="px-6 py-5 flex items-center justify-between bg-white z-10 sticky top-0 border-b border-gray-50/50">
          <button 
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-full hover:bg-gray-50 text-text-primary transition-colors cursor-pointer"
          >
            <ChevronLeft size={24} strokeWidth={2.5} />
          </button>
          
          <h1 className="text-xl font-black text-text-primary tracking-tight">Shopping Cart</h1>
          
          <div className="relative p-2 bg-gray-50 rounded-full flex items-center justify-center">
            <ShoppingBag size={20} className="text-text-primary" />
            <span className="absolute -top-1 -right-1 bg-white border border-gray-100 text-text-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
              {cartCount < 10 ? `0${cartCount}` : cartCount}
            </span>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 bg-[#f9faf9] lg:bg-transparent px-6">
            <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
              <ShoppingBag size={40} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-bold text-text-primary mb-2">Cart is Empty</h2>
            <p className="text-text-secondary font-medium mb-8 text-center max-w-[250px]">Looks like you haven't added anything to your cart yet.</p>
            <Link href="/" className="bg-primary text-white font-bold px-8 py-3.5 rounded-2xl hover:bg-primary-dark transition-colors shadow-soft shadow-primary/20 active:scale-95">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto overflow-x-hidden bg-[#f9faf9] lg:bg-white flex flex-col lg:flex-row">
            
            {/* Left Column: Items */}
            <div className="flex-1 px-6 pt-6 lg:pb-8 lg:border-r border-gray-50/80 lg:bg-[#f9faf9]/50">
              
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-text-primary text-lg">Your Items</h2>
                <span className="text-sm font-bold text-text-secondary bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">{items.length} Products</span>
              </div>
              
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="bg-white border-2 border-white lg:border-gray-50 shadow-[0_2px_16px_rgba(0,0,0,0.03)] rounded-[1.5rem] p-3 pl-4 flex gap-4 h-[110px] relative items-center transition-all hover:border-gray-100 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] group">
                    {/* Image */}
                    <div className="w-[76px] h-[76px] bg-[#f8f9fa] rounded-xl flex items-center justify-center relative overflow-hidden shrink-0 shadow-inner">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover scale-105 group-hover:scale-110 transition-transform duration-500" sizes="100px" />
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 flex flex-col justify-center gap-1.5 h-full py-1">
                      <div className="pr-8">
                        <h3 className="text-[15px] font-bold text-text-primary line-clamp-1 leading-tight">{item.name}</h3>
                        <p className="text-[12px] font-semibold text-text-secondary mt-0.5">${item.price.toFixed(2)} / {item.category === 'Meat' ? 'KG' : 'Unit'}</p>
                      </div>

                      <div className="flex items-center justify-between w-full mt-1">
                        {/* Quantity Selector */}
                        <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-1.5 py-1.5 border border-gray-100 shadow-inner">
                          <button onClick={() => decrementItem(item.id)} className="text-text-secondary hover:text-text-primary bg-white shadow-sm w-6 h-6 flex items-center justify-center rounded-lg transition-colors active:scale-90"><Minus size={14} strokeWidth={3} /></button>
                          <span className="text-[12px] font-bold text-text-primary min-w-[24px] text-center">{item.quantity}</span>
                          <button onClick={() => addItem(item)} className="text-text-secondary hover:text-text-primary bg-white shadow-sm w-6 h-6 flex items-center justify-center rounded-lg transition-colors active:scale-90"><Plus size={14} strokeWidth={3} /></button>
                        </div>

                        {/* Total Product Price */}
                        <span className="font-bold text-[15px] text-text-primary pr-2">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-50 opacity-0 group-hover:opacity-100 hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-all active:scale-90"
                    >
                      <Trash2 size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="w-full lg:w-[380px] bg-white px-6 pt-8 pb-32 lg:pb-8 flex flex-col">
              <h2 className="font-bold text-text-primary text-lg mb-6">Order Summary</h2>

              {/* Promo Code */}
              <div className="flex items-center gap-2 bg-gray-50/50 border border-gray-100 p-1.5 pl-5 rounded-2xl mb-8 transition-colors focus-within:border-primary/30 focus-within:bg-white">
                <input type="text" placeholder="Promo Code" className="flex-1 bg-transparent border-none focus:outline-none text-[14px] placeholder:text-gray-400 font-bold text-text-primary" />
                <button className="bg-text-primary text-white font-bold text-[12px] px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 hover:bg-black">
                  Apply
                </button>
              </div>

              {/* Price Details */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-text-secondary font-medium">Subtotal</span>
                  <span className="font-bold text-text-primary">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-text-secondary font-medium">Delivery</span>
                  <span className="font-bold text-text-primary">${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-text-secondary font-medium">Discount</span>
                  <span className="font-bold text-emerald-500">-${discount.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="pt-4 border-t border-dashed border-gray-200 mb-8">
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary font-bold">Total Amount</span>
                  <span className="font-black text-2xl text-primary">${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-auto hidden lg:block">
                <button 
                  onClick={() => setIsDialogOpen(true)}
                  className="flex items-center justify-center w-full py-4 bg-primary text-white font-bold text-[16px] rounded-2xl hover:bg-primary-dark transition-all active:scale-[0.98] shadow-soft shadow-primary/20 gap-2"
                >
                  Proceed to Checkout <ChevronLeft size={18} className="rotate-180" />
                </button>
              </div>
            </div>

          </div>
        )}

        {/* Mobile Checkout Button Fixed Bottom */}
        {items.length > 0 && (
          <div className="lg:hidden fixed bottom-0 w-full left-0 bg-white p-5 px-6 border-t border-gray-100 shadow-[0_-10px_40px_rgba(0,0,0,0.04)] z-20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-text-secondary">Total Price</span>
              <span className="text-xl font-black text-primary">${total.toFixed(2)}</span>
            </div>
            <button 
              onClick={() => setIsDialogOpen(true)}
              className="flex items-center justify-center w-full py-3.5 bg-primary text-white font-bold text-[16px] rounded-2xl hover:bg-primary-dark transition-all active:scale-[0.98] shadow-soft shadow-primary/20"
            >
              Place Order
            </button>
          </div>
        )}
      </div>

      {/* Checkout Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-[200] flex items-end lg:items-center justify-center p-0 lg:p-4 bg-gray-900/40 backdrop-blur-sm transition-all" onClick={() => setIsDialogOpen(false)}>
          <div 
            className="bg-white rounded-t-[2.5rem] lg:rounded-[2rem] p-6 lg:p-8 w-full max-w-md shadow-2xl relative overflow-y-auto max-h-[92vh] animate-in slide-in-from-bottom-8 lg:slide-in-from-bottom-0 lg:fade-in lg:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile drag indicator */}
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 lg:hidden"></div>
            
            {orderSuccess ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={40} className="text-emerald-500" />
                </div>
                <h2 className="text-2xl font-black text-text-primary mb-2">Order Confirmed!</h2>
                <p className="text-text-secondary font-medium">Your farm fresh items are on the way.</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-black text-text-primary">Confirm Order</h2>
                  <button onClick={() => setIsDialogOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 text-text-secondary transition-colors">
                    <Minus size={16} className="rotate-45" />
                  </button>
                </div>

                <div className="space-y-5 mb-8">
                  <div>
                     <label className="text-sm font-bold text-text-secondary mb-2 flex items-center gap-2">
                       <MapPin size={16} /> Delivery Address
                     </label>
                     <textarea 
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Enter full delivery address..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm font-medium text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none h-24"
                     />
                  </div>

                  <div>
                     <label className="text-sm font-bold text-text-secondary mb-2 flex items-center gap-2">
                       <CreditCard size={16} /> Payment Method
                     </label>
                     <div className="w-full bg-emerald-50 border-2 border-emerald-500/20 rounded-xl p-4 flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                             <span className="text-emerald-600 font-black text-xs">$$</span>
                           </div>
                           <span className="font-bold text-emerald-800 text-sm">Cash on Delivery</span>
                        </div>
                        <div className="w-5 h-5 rounded-full border-4 border-emerald-500 bg-white"></div>
                     </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsDialogOpen(false)} 
                    className="flex-1 py-3.5 bg-gray-50 text-text-primary font-bold rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handlePlaceOrder} 
                    disabled={isProcessing}
                    className="flex-1 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-all shadow-soft shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isProcessing ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      `Pay $${total.toFixed(2)}`
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}