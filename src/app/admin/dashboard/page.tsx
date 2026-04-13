"use client";

import {
  Search,
  Bell,
  IndianRupee,
  Users,
  Package,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DashboardOverview() {
  const [statsData, setStatsData] = useState({
    totalRevenue: 0,
    activeCustomers: 0,
    totalProducts: 0,
    conversionRate: 0,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [chartBars, setChartBars] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [chartAmounts, setChartAmounts] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // 1. Total Revenue & Chart Data from Orders
        const { data: orders } = await supabase.from('orders').select('total_amount, created_at, user_id');
        
        let revenue = 0;
        const dailyTotals = [0, 0, 0, 0, 0, 0, 0]; // Mon to Sun
        const uniqueCustomers = new Set();
        
        if (orders) {
          orders.forEach(order => {
             const amt = parseFloat(order.total_amount) || 0;
             revenue += amt;
             if (order.user_id) uniqueCustomers.add(order.user_id);
             
             // Chart logic: Group by day of week
             const date = new Date(order.created_at);
             // getDay() is 0 (Sun) to 6 (Sat). We want 0=Mon, 6=Sun
             const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
             
             // Check if within the last 7 days for "This Week"
             const now = new Date();
             const diffTime = Math.abs(now.getTime() - date.getTime());
             const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
             if (diffDays <= 7) {
                dailyTotals[dayIndex] += amt;
             }
          });
        }
        
        const maxDaily = Math.max(...dailyTotals, 1);
        const bars = dailyTotals.map(t => Math.max((t / maxDaily) * 100, 2)); // min height 2% just for visibility if 0
        
        // If all amounts are exactly 0, drop the chart bars to 0.
        if (maxDaily === 1 && dailyTotals.every(t => t === 0)) {
           setChartBars([0,0,0,0,0,0,0]);
        } else {
           setChartBars(bars);
        }
        setChartAmounts(dailyTotals);
        
        // 2. Active Customers
        const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        
        // 3. Total Products
        const { data: products, count: productCount } = await supabase.from('products').select('*', { count: 'exact' });
        
        // 4. Top Products (Fallback to real products with 0 sales)
        const productsList = products?.slice(0, 4).map(p => ({
           id: p.id,
           name: p.name,
           sales: "0",
           amount: "₹0.00",
           img: p.image_url && typeof p.image_url === 'string' && p.image_url.startsWith('http') ? p.image_url : '/placeholder.png'
        })) || [];
        
        setTopProducts(productsList);

        setStatsData({
          totalRevenue: revenue,
          activeCustomers: userCount || uniqueCustomers.size,
          totalProducts: productCount || 0,
          conversionRate: 0, // Cannot track conversion rate correctly without analytics
        });
        
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      }
    }
    
    fetchDashboardData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = [
    { title: "Total Revenue", value: `₹${statsData.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, diff: "0.0%", isPositive: true, icon: IndianRupee, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Active Customers", value: statsData.activeCustomers.toLocaleString('en-IN'), diff: "0.0%", isPositive: true, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Total Products", value: statsData.totalProducts.toLocaleString('en-IN'), diff: "0.0%", isPositive: true, icon: Package, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Conversion Rate", value: `${statsData.conversionRate.toFixed(2)}%`, diff: "0.0%", isPositive: false, icon: TrendingUp, color: "text-orange-500", bg: "bg-orange-50" },
  ];

  return (
    <main className="flex-1 flex flex-col h-full px-4 lg:px-8 py-6 w-full">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F8F9FA] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Dashboard Overview
          </h1>
          <p className="text-sm text-gray-500 font-medium">
            Welcome back! Here&apos;s what&apos;s happening with your store today.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input type="text" placeholder="Search..." className="pl-9 pr-4 py-2 text-sm w-64 bg-white border border-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm" />
          </div>
          <button className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-900 shadow-sm border border-gray-100 relative"><Bell size={18} /><span className="absolute top-1.5 right-2 w-1.5 h-1.5 bg-red-500 rounded-full" /></button>
          <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
            <Image src="https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff" alt="Admin" width={36} height={36} className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm" unoptimized />
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold text-gray-500">{stat.title}</p>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${stat.bg}`}>
                <stat.icon size={14} className={stat.color} strokeWidth={2.5} />
              </div>
            </div>
            <div className="flex items-end gap-3 mt-1">
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-0.5 mb-1 ${stat.isPositive ? "bg-[#EBFBF0] text-emerald-600" : "bg-red-50 text-red-500"}`}>
                {stat.isPositive ? <ArrowUpRight size={10} strokeWidth={3} /> : <ArrowDownRight size={10} strokeWidth={3} />}
                {stat.diff}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts/Lists Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20 lg:pb-0">
        
        {/* Sales Chart Mockup */}
        <div className="hover:shadow-soft transition-all lg:col-span-2 bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex flex-col">
           <div className="flex items-center justify-between mb-6">
             <h2 className="text-lg font-bold text-gray-900">Sales Overview</h2>
             <select className="text-sm font-semibold bg-gray-50 border-none rounded-lg px-3 py-1.5 outline-none text-gray-600 focus:ring-2 focus:ring-primary/20">
                <option>This Week</option>
                <option>This Month</option>
                <option>This Year</option>
             </select>
           </div>
           
           <div className="flex-1 flex items-end justify-between gap-2 lg:gap-4 h-56 mt-auto pt-4 relative border-b border-gray-100 pb-2">
             {/* Background Horizontal Guide Lines */}
             <div className="absolute left-0 top-0 h-full w-full flex flex-col justify-between z-0">
                {[1,2,3,4,5].map(i => <div key={i} className="w-full border-t border-gray-100 border-dashed" />)}
             </div>
             
             {/* Fake bar chart bars */}
             {chartBars.map((h, i) => (
                <div key={i} className="w-full max-w-12.5 bg-primary/10 rounded-t-lg relative group z-10 flex items-end justify-center hover:bg-primary/20 transition-all cursor-pointer h-full">
                   <div 
                     className="w-full bg-primary rounded-t-lg transition-all duration-500 ease-out flex items-end justify-center pb-2" 
                     style={{height: `${h}%`}}
                   >
                     <div className="absolute -top-8 bg-gray-900 text-white text-xs font-bold px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm z-50 whitespace-nowrap">
                        ₹{chartAmounts[i]}
                     </div>
                   </div>
                </div>
             ))}
           </div>
           {/* Chart Labels */}
           <div className="flex items-center justify-between gap-2 lg:gap-4 mt-3 px-2 lg:px-5 text-[11px] uppercase tracking-wider font-bold text-gray-400">
              <span className="text-center w-full max-w-12.5">Mon</span>
              <span className="text-center w-full max-w-[50px]">Tue</span>
              <span className="text-center w-full max-w-[50px]">Wed</span>
              <span className="text-center w-full max-w-[50px]">Thu</span>
              <span className="text-center w-full max-w-[50px]">Fri</span>
              <span className="text-center w-full max-w-[50px]">Sat</span>
              <span className="text-center w-full max-w-12.5">Sun</span>
           </div>
        </div>

        {/* Top Products List */}
        <div className="hover:shadow-soft transition-all bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex flex-col">
           <div className="flex items-center justify-between mb-6">
             <h2 className="text-lg font-bold text-gray-900">Top Products</h2>
             <button className="p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-900 transition-colors rounded-lg active:scale-95">
                <MoreHorizontal size={18} />
             </button>
           </div>
           
           <div className="flex flex-col gap-5">
              {topProducts.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-sm">No products found</div>
              ) : topProducts.map((p, i) => (
                <div key={p.id || i} className="flex items-center gap-3 group cursor-pointer p-2 -m-2 rounded-xl hover:bg-gray-50 transition-colors">
                   <div className="relative w-12 h-12">
                     <Image src={p.img || '/placeholder.png'} alt={p.name || 'Product'} fill unoptimized className="rounded-xl object-cover border border-gray-100 shadow-sm" sizes="48px" />
                   </div>
                   <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm group-hover:text-primary transition-colors">{p.name}</h4>
                      <p className="text-[11px] text-gray-500 font-semibold mt-0.5">{p.sales} sales</p>
                   </div>
                   <div className="text-right">
                      <p className="font-bold text-gray-900 text-sm">{p.amount}</p>
                   </div>
                </div>
              ))}
           </div>
           
           <button className="w-full mt-8 py-3 bg-[#EBFBF0] rounded-xl text-sm font-bold text-primary hover:bg-primary hover:text-white transition-colors active:scale-95 shadow-sm">
              View All Products
           </button>
        </div>

      </div>
    </main>
  );
}
