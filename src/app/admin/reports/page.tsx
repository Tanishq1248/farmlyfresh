"use client";

import {
  Search,
  Bell,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Star,
  Eye,
} from "lucide-react";
import Image from "next/image";

export default function ReportsDashboard() {
  const feedbacks = [
    { id: 1, user: "Sarah Jenkins", rating: 5, comment: "Amazing fresh produce, fast delivery!", date: "Today, 10:23 AM", status: "Positive" },
    { id: 2, user: "Michael Chang", rating: 4, comment: "Good quality, but apples were slightly bruised.", date: "Yesterday, 2:14 PM", status: "Neutral" },
    { id: 3, user: "Emma Watson", rating: 5, comment: "Love the new organic section! My kids are obsessed.", date: "Apr 1, 2026", status: "Positive" },
    { id: 4, user: "David Miller", rating: 2, comment: "Delivery was 1 hour late.", date: "Mar 29, 2026", status: "Negative" },
  ];

  return (
    <main className="flex-1 flex flex-col h-full px-4 lg:px-8 py-6 w-full">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F8F9FA] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Reports & Feedbacks
          </h1>
          <p className="text-sm text-gray-500 font-medium">
            Monitor customer satisfaction and store performance.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input type="text" placeholder="Search feedbacks..." className="pl-9 pr-4 py-2 text-sm w-64 bg-white border border-gray-100 rounded-full focus:outline-none shadow-sm" />
          </div>
          <button className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-900 shadow-sm border border-gray-100"><Bell size={18} /></button>
          <Image src="https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff" alt="Admin" width={36} height={36} className="w-9 h-9 rounded-full ml-2 border-2 border-white shadow-sm" unoptimized />
        </div>
      </header>

      {/* Feedbacks Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
         <div className="bg-white p-5 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex items-center justify-between">
           <div>
             <p className="text-xs font-semibold text-gray-500">Total Reviews</p>
             <h3 className="text-2xl font-bold text-gray-900 mt-1">1,204</h3>
           </div>
           <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><MessageSquare size={20} /></div>
         </div>
         <div className="bg-white p-5 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex items-center justify-between">
           <div>
             <p className="text-xs font-semibold text-gray-500">Average Rating</p>
             <h3 className="text-2xl font-bold text-gray-900 mt-1">4.8/5</h3>
           </div>
           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center"><Star className="fill-emerald-600" size={20} /></div>
         </div>
         <div className="bg-white p-5 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex items-center justify-between">
           <div>
             <p className="text-xs font-semibold text-gray-500">Negative Reports</p>
             <h3 className="text-2xl font-bold text-red-600 mt-1">14</h3>
           </div>
           <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center"><ThumbsDown size={20} /></div>
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex flex-col flex-1 overflow-hidden min-h-[500px]">
        <div className="p-6 border-b border-gray-50">
          <h2 className="text-lg font-bold text-gray-900">Recent Customer Feedbacks</h2>
        </div>

        <div className="divide-y divide-gray-50">
           {feedbacks.map((fb) => (
             <div key={fb.id} className="p-6 hover:bg-gray-50/50 transition-colors group flex gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex-shrink-0 flex items-center justify-center font-bold text-primary text-sm shadow-inner">
                  {fb.user.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                     <div>
                       <h4 className="text-sm font-bold text-gray-900">{fb.user}</h4>
                       <div className="flex items-center gap-1 mt-1 text-emerald-500">
                         {[...Array(5)].map((_, i) => (
                            <Star key={i} size={12} className={i < fb.rating ? "fill-emerald-500" : "fill-gray-200 text-gray-200"} />
                         ))}
                       </div>
                     </div>
                     <span className="text-[11px] font-semibold text-gray-400">{fb.date}</span>
                  </div>
                  <p className="mt-3 text-sm text-gray-600 font-medium leading-relaxed bg-gray-50/80 p-3 rounded-xl border border-gray-100">{fb.comment}</p>
                  
                  <div className="mt-3 flex items-center gap-3">
                     <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        fb.status === "Positive" ? "bg-emerald-50 text-emerald-600" :
                        fb.status === "Negative" ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-600"
                     }`}>{fb.status}</span>

                     <button className="text-[11px] font-bold text-primary hover:text-primary-dark group-hover:underline ml-auto flex items-center gap-1">
                       <Eye size={12} /> View Order Details
                     </button>
                  </div>
                </div>
             </div>
           ))}
        </div>
      </div>
    </main>
  );
}
