"use client";

import {
  Search,
  Bell,
  Package,
  CheckCircle2,
  Clock,
  XCircle,
  Truck,
  Eye,
  TrendingUp,
  CreditCard,
  Calendar,
  MapPin,
  Phone,
  User
} from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { IndianAddress, formatIndianAddress } from "@/types/address";

export default function AdminOrders() {
  const supabase = createClient();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Fetch orders with all fields
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        setOrders([]);
      } else if (data) {
        // Fetch profile data separately for each unique user_id
        const userIds = [...new Set(data.map(o => o.user_id))];
        
        if (userIds.length > 0) {
          const { data: profiles, error: profileError } = await supabase
            .from('profiles')
            .select('id, full_name, email')
            .in('id', userIds);
          
          if (profileError) {
            console.warn('Warning fetching profiles:', profileError);
          }
          
          // Merge profiles with orders
          const profileMap = profiles ? profiles.reduce((acc: any, p: any) => {
            acc[p.id] = p;
            return acc;
          }, {}) : {};
          
          const ordersWithProfiles = data.map(order => ({
            ...order,
            profiles: profileMap[order.user_id] || { full_name: 'Guest User', email: 'N/A' }
          }));
          
          setOrders(ordersWithProfiles);
        } else {
          setOrders(data);
        }
      }
    } catch (err) {
      console.error('Exception in fetchOrders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      // Refresh local state to reflect change immediately rather than refetching all
      setOrders(orders.map(order => order.id === id ? { ...order, status: newStatus } : order));
    } else {
      alert("Failed updating order status: " + error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold leading-none border border-emerald-100 whitespace-nowrap"><CheckCircle2 size={12} strokeWidth={3}/> Delivered</span>;
      case "processing":
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold leading-none border border-blue-100 whitespace-nowrap"><Clock size={12} strokeWidth={3}/> Processing</span>;
      case "shipped":
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-xs font-bold leading-none border border-purple-100 whitespace-nowrap"><Truck size={12} strokeWidth={3}/> Shipped</span>;
      case "cancelled":
      default:
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold leading-none border border-red-100 whitespace-nowrap"><XCircle size={12} strokeWidth={3}/> Cancelled</span>;
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full px-4 lg:px-8 py-6 w-full">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F8F9FA] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Orders Management
          </h1>
          <p className="text-sm text-gray-500 font-medium">
            Monitor and update customer order statuses from Supabase.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search order ID..."
              className="pl-9 pr-4 py-2 text-sm w-64 bg-white border border-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm transition-shadow"
            />
          </div>
          <button className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-900 shadow-sm border border-gray-100 transition-colors relative">
            <Bell size={18} />
             <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
          </button>
          <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
            <Image
              src="https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff"
              alt="Admin"
              width={36}
              height={36}
              className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm"
              unoptimized
            />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex flex-col flex-1 overflow-hidden min-h-125">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Package size={18} className="text-primary" />
            Recent Orders ({orders.length})
          </h2>
          <div className="flex items-center gap-2 text-sm">
             <button className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-semibold text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">Export CSV</button>
             <button className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-semibold text-gray-600 hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-1"><Calendar size={14}/> Filter</button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="flex-1 overflow-x-auto w-full">
          {loading ? (
             <div className="flex items-center justify-center p-12 h-64 text-gray-400 font-medium">Fetching orders from Supabase...</div>
          ) : orders.length === 0 ? (
             <div className="flex flex-col items-center justify-center p-12 h-64 text-center text-gray-500 bg-gray-50/50">
               <Package size={48} className="mb-4 text-gray-300" strokeWidth={1} />
               <p className="text-lg font-bold text-gray-900 mb-1">No orders found.</p>
               <p className="text-sm">Wait for customers to place orders on the app.</p>
             </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-275">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-bold bg-gray-50/30">
                  <th className="px-6 py-4 rounded-tl-xl whitespace-nowrap">Order ID</th>
                  <th className="px-6 py-4 whitespace-nowrap">Customer</th>
                  <th className="px-6 py-4 whitespace-nowrap">Shipping Address</th>
                  <th className="px-6 py-4 whitespace-nowrap">Date</th>
                  <th className="px-6 py-4 whitespace-nowrap">Amount</th>
                  <th className="px-6 py-4 whitespace-nowrap">Status</th>
                  <th className="px-6 py-4 text-right rounded-tr-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm font-medium">
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded">#{order.id.split('-')[0].toUpperCase()}</span>
                    </td>
                    <td className="px-6 py-4">
                       <div 
                         className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 -ml-2 rounded-lg transition-colors"
                         onClick={() => setSelectedOrder(order)}
                       >
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                             {order.profiles?.full_name?.charAt(0) || '?'}
                          </div>
                          <div>
                             <p className="font-bold text-gray-900 leading-none">{order.profiles?.full_name || 'Guest User'}</p>
                             <p className="text-[11px] text-gray-500 mt-1">{order.profiles?.email || 'N/A'}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-semibold text-xs">
                       <p className="max-w-xs truncate hover:text-clip" title={order.shipping_address || 'No address'}>
                         {order.shipping_address ? order.shipping_address.split('\n')[0] : 'No address provided'}
                       </p>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-semibold text-xs whitespace-nowrap">
                       {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                       <span className="font-bold text-gray-900">₹{parseFloat(order.total_amount).toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex items-center justify-end gap-2">
                           <select
              
                             value={order.status}
                             onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                             className="text-xs font-semibold bg-white border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm hover:border-gray-300 transition-colors cursor-pointer"
                           >
                             <option value="pending">Pending</option>
                             <option value="processing">Processing</option>
                             <option value="shipped">Shipped</option>
                             <option value="delivered">Delivered</option>
                             <option value="cancelled">Cancelled</option>
                           </select>
                           <button 
                             onClick={() => setSelectedOrder(order)}
                             className="p-1.5 text-gray-400 hover:bg-white hover:text-primary rounded-lg transition-colors ring-1 ring-transparent hover:ring-gray-200 hover:shadow-sm active:scale-95"
                             title="View Details"
                           >
                             <Eye size={16} strokeWidth={2.5}/>
                           </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Order Details Modal Placeholder (Optional functionality enhancement) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-200 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4">
          <div className="bg-white rounded-4xl w-full max-w-lg shadow-xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
             <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white/90 backdrop-blur-xl z-10">
               <div>
                 <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">Order Details <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">#{selectedOrder.id.split('-')[0].toUpperCase()}</span></h3>
               </div>
               <button onClick={() => setSelectedOrder(null)} className="p-2 bg-gray-50 text-gray-500 hover:text-gray-900 rounded-full font-bold active:scale-95 transition-all">✕</button>
             </div>
             
             <div className="p-6 space-y-6">
                <div>
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Customer Information</h4>
                   <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-4">
                       <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shadow-inner">
                          {selectedOrder.profiles?.full_name?.charAt(0) || '?'}
                       </div>
                       <div>
                          <p className="font-bold text-gray-900">{selectedOrder.profiles?.full_name || 'Guest User'}</p>
                          <p className="text-sm text-gray-500 font-medium">{selectedOrder.profiles?.email}</p>
                       </div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><CreditCard size={14}/> Payment</h4>
                      <p className="font-bold text-gray-900">₹{parseFloat(selectedOrder.total_amount).toFixed(2)}</p>
                      <p className="text-xs font-bold text-emerald-600 mt-0.5">Paid via Card</p>
                   </div>
                   <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><TrendingUp size={14}/> Status</h4>
                      <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
                   </div>
                </div>

                <div>
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5"><MapPin size={14}/> Shipping Address</h4>
                   <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Full Address</p>
                        <p className="text-sm font-semibold text-gray-700 leading-relaxed whitespace-pre-line">
                          {selectedOrder.shipping_address || 'No address provided'}
                        </p>
                      </div>
                      
                      {(() => {
                        let addressData = null;
                        
                        // Try to parse if it's a JSON string
                        if (selectedOrder.shipping_address_data) {
                          if (typeof selectedOrder.shipping_address_data === 'string') {
                            try {
                              addressData = JSON.parse(selectedOrder.shipping_address_data);
                            } catch (e) {
                              addressData = selectedOrder.shipping_address_data;
                            }
                          } else {
                            addressData = selectedOrder.shipping_address_data;
                          }
                        }
                        
                        return addressData ? (
                          <div className="border-t border-gray-200 pt-3">
                            <div className="grid grid-cols-2 gap-3">
                              {/* Name & Phone */}
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1"><User size={12} className="inline mr-1" />Name</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.fullName}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1"><Phone size={12} className="inline mr-1" />Contact</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.phone}</p>
                              </div>
                              
                              {/* Area & Building */}
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Area/Locality</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.area}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Building</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.buildingNumber}</p>
                              </div>
                              
                              {/* Street & City */}
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Street</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.street}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">City</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.city}</p>
                              </div>
                              
                              {/* PIN Code & State */}
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">PIN Code</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.postalCode}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">State</p>
                                <p className="text-sm font-semibold text-gray-700">{addressData.state}</p>
                              </div>
                            </div>
                          </div>
                        ) : null;
                      })()}
                   </div>
                </div>

                {selectedOrder.items && selectedOrder.items.length > 0 && (
                   <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5"><Package size={14}/> Ordered Items</h4>
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3 max-h-60 overflow-y-auto custom-scrollbar">
                         {selectedOrder.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-gray-100/50">
                               <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gray-50 rounded-xl overflow-hidden relative shadow-sm shrink-0 border border-gray-100">
                                     <Image src={item.image || '/placeholder.png'} alt={item.name} fill className="object-cover" sizes="48px" />
                                  </div>
                                  <div>
                                     <p className="font-bold text-gray-900 text-sm leading-tight">{item.name}</p>
                                     <p className="text-xs font-semibold text-gray-500 mt-0.5">Qty: {item.quantity} {item.unit || ''}</p>
                                  </div>
                               </div>
                               <div className="text-right pl-2">
                                  <p className="font-bold text-gray-900 leading-tight">₹{item.price ? (item.price * (item.quantity || 1)).toFixed(2) : '0.00'}</p>
                                  {item.price && item.quantity > 1 && (
                                     <p className="text-[10px] font-semibold text-gray-400">₹{item.price}/{item.unit || 'unit'}</p>
                                  )}
                               </div>
                            </div>
                         ))}
                      </div>
                   </div>
                )}
             </div>

             <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                 <button onClick={() => setSelectedOrder(null)} className="px-6 py-2.5 bg-gray-900 text-white font-bold text-sm rounded-xl shadow-sm hover:bg-gray-800 transition-colors active:scale-95">Close</button>
             </div>
          </div>
        </div>
      )}
    </main>
  );
}