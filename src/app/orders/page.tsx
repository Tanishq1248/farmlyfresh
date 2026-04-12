'use client'
import { ChevronLeft, Package, Clock, CheckCircle2, ChevronRight, XCircle, X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { createClient } from '@/lib/supabase/client'

// Dummy fallback items for UI since we are just pulling total/status from DB
const DUMMY_ORDER_ITEMS = [
  { name: 'Mixed Groceries', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&q=80' }
]

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const { user } = useStore()
  const supabase = createClient()

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
      
    if (data) {
      const formatted = data.map(o => ({
        ...o,
        id: `#ORD-${o.id.split('-')[0].toUpperCase()}`,
        date: new Date(o.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        items: o.items || DUMMY_ORDER_ITEMS,
        itemsCount: o.items ? o.items.length : 1,
        total: parseFloat(o.total_amount)
      }))
      setOrders(formatted)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12 font-sans flex justify-center relative">
      <div className="w-full max-w-3xl lg:mt-8 bg-white lg:rounded-3xl lg:shadow-[0_8px_30px_rgba(0,0,0,0.04)] lg:border border-gray-100 min-h-screen lg:min-h-0 flex flex-col overflow-hidden">

        {/* Header */}
        <header className="px-6 py-5 flex items-center bg-white sticky top-0 z-10 border-b border-gray-100 shrink-0">
          <Link href="/" className="p-2 -ml-2 rounded-full hover:bg-gray-50 text-text-primary transition-colors">
            <ChevronLeft size={24} strokeWidth={2.5} />
          </Link>
          <h1 className="text-xl font-bold text-text-primary ml-2 tracking-tight">Order History</h1>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50/50">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Package size={32} className="text-gray-300" />
              </div>
              <h2 className="text-lg font-bold text-text-primary">No orders yet</h2>
              <p className="text-sm text-text-secondary mt-1 max-w-xs">You haven&apos;t placed any orders. Start browsing our fresh groceries!</p>
              <Link href="/" className="mt-6 bg-primary text-white font-bold px-8 py-3 rounded-full hover:bg-primary-dark transition-colors shadow-soft">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                let StatusIcon = Clock
                let statusColor = "text-[#EAB308]"
                let statusBg = "bg-[#FEF9C3]"
                
                if (order.status === 'Delivered') {
                  StatusIcon = CheckCircle2
                  statusColor = "text-[#22C55E]"
                  statusBg = "bg-[#F0FDF4]"
                } else if (order.status === 'Cancelled') {
                  StatusIcon = XCircle
                  statusColor = "text-red-500"
                  statusBg = "bg-red-50"
                }

                return (
                  <div 
                    key={order.id} 
                    onClick={() => setSelectedOrder(order)}
                    className="bg-white border hover:border-primary/30 border-gray-100 rounded-3xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] transition-colors group cursor-pointer active:scale-[0.99]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="font-bold text-text-primary tracking-tight">{order.id}</p>
                        <p className="text-xs font-medium text-text-secondary mt-0.5">{order.date}</p>
                      </div>
                      
                      <div className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 ${statusBg} ${statusColor}`}>
                        <StatusIcon size={14} strokeWidth={2.5} />
                        <span className="text-[11px] font-bold uppercase tracking-wider">{order.status}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-3">
                          {order.items.slice(0, 3).map((item: any, index: number) => (
                            <div key={index} className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 overflow-hidden relative shadow-sm">
                              <Image src={item.image || '/placeholder.png'} alt={item.name} fill className="object-cover scale-110" sizes="40px" />
                            </div>
                          ))}
                        </div>
                        {order.itemsCount > 3 && (
                          <span className="text-xs font-semibold text-text-secondary ml-3 bg-gray-50 px-2 py-1 rounded-lg">
                            +{order.itemsCount - 3} items
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs font-medium text-text-secondary mb-0.5">Total</p>
                          <p className="font-bold text-[15px] text-text-primary">₹{order.total.toFixed(2)}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-text-secondary group-hover:bg-primary group-hover:text-white transition-colors">
                          <ChevronRight size={18} strokeWidth={2.5} />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md p-6 relative shadow-2xl flex flex-col max-h-[80vh]">
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-text-secondary transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="mb-6 pr-8">
              <h2 className="text-xl font-black text-text-primary tracking-tight">Order Details</h2>
              <p className="text-sm font-medium text-text-secondary mt-1 tracking-wide">{selectedOrder.id}</p>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide space-y-6">
              {/* Future DB Placeholders */}
              <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex gap-3 text-primary-dark">
                <Package className="shrink-0" />
                <p className="text-sm font-semibold leading-relaxed">
                  Detailed order tracking, courier info, and full receipt data will populate here after database integration.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-text-primary mb-3">Items Ordered</h3>
                <div className="space-y-3">
                  {selectedOrder.items.slice(0, 5).map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-100">
                      <div className="w-12 h-12 bg-white rounded-xl overflow-hidden relative shadow-sm shrink-0">
                        <Image src={item.image || '/placeholder.png'} alt={item.name} fill className="object-cover" sizes="48px" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                        <p className="text-xs text-text-secondary font-medium">Qty: {item.quantity} {item.unit || ''}</p>
                      </div>
                      <div className="text-right pr-2">
                        <p className="text-sm font-bold text-text-primary">
                          ₹{item.price ? (item.price * (item.quantity || 1)).toFixed(2) : '0.00'}
                        </p>
                      </div>
                    </div>
                  ))}
                  {selectedOrder.itemsCount > 5 && (
                    <p className="text-xs text-center font-bold text-text-secondary w-full">+ {selectedOrder.itemsCount - 5} more items</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-text-primary mb-3">Summary</h3>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary font-medium">Status</span>
                    <span className="font-bold text-text-primary">{selectedOrder.status}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary font-medium">Date</span>
                    <span className="font-bold text-text-primary">{selectedOrder.date}</span>
                  </div>
                  <hr className="border-gray-200 my-2" />
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-bold text-text-primary">Total Paid</span>
                    <span className="font-black text-lg text-primary">₹{selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-100">
               <button 
                 onClick={() => setSelectedOrder(null)}
                 className="w-full py-4 bg-gray-100 text-text-primary hover:bg-gray-200 font-bold rounded-2xl transition-colors active:scale-[0.98]"
               >
                 Close
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
