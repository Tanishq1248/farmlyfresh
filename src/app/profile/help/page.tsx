import { ChevronLeft, HelpCircle, MessageSquare, Headphones, FileText } from 'lucide-react'
import Link from 'next/link'

const FAQS = [
  {
    q: "How do I track my order?",
    a: "You can track your order status in real-time by visiting the Orders tab from the bottom navigation and selecting your active order."
  },
  {
    q: "What is the return policy?",
    a: "If you receive damaged or wrong items, report it within 24 hours of delivery from the Help Center for a full refund or replacement."
  },
  {
    q: "Can I modify my order after paying?",
    a: "Unfortunately, once an order is marked as 'Processing' or 'Pickup', it can no longer be modified. You may cancel if it's still 'Accepted'."
  }
]

export default function HelpSupportPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12 font-sans flex justify-center">
      <div className="w-full max-w-3xl lg:mt-8 bg-white lg:rounded-3xl lg:shadow-soft lg:border border-gray-100 flex flex-col">
        {/* Header */}
        <header className="px-6 py-5 flex items-center bg-white sticky top-0 z-10 border-b border-gray-100">
          <Link href="/profile" className="p-2 -ml-2 rounded-full hover:bg-gray-50 text-text-primary transition-colors">
            <ChevronLeft size={24} strokeWidth={2.5} />
          </Link>
          <h1 className="text-xl font-bold text-text-primary ml-2 tracking-tight">Help & Support</h1>
        </header>

        <div className="p-4 sm:p-6 space-y-6">
          
          {/* Quick Contact Options */}
          <div className="grid grid-cols-2 gap-4">
             <button className="bg-primary/5 hover:bg-primary/10 border-2 border-primary/20 rounded-[2rem] p-6 text-center space-y-3 transition-colors active:scale-95 flex flex-col items-center justify-center">
               <div className="w-12 h-12 bg-white shadow-sm rounded-full flex items-center justify-center text-primary mx-auto">
                 <MessageSquare size={24} />
               </div>
               <h3 className="font-bold text-text-primary text-sm sm:text-base">Live Chat</h3>
               <p className="text-xs font-medium text-text-secondary hidden sm:block">Instant agent support</p>
             </button>
             
             <button className="bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 rounded-[2rem] p-6 text-center space-y-3 transition-colors active:scale-95 flex flex-col items-center justify-center">
               <div className="w-12 h-12 bg-white shadow-sm rounded-full flex items-center justify-center text-text-secondary mx-auto">
                 <Headphones size={24} />
               </div>
               <h3 className="font-bold text-text-primary text-sm sm:text-base">Call Support</h3>
               <p className="text-xs font-medium text-text-secondary hidden sm:block">1-800-FARM-FRESH</p>
             </button>
          </div>

          <hr className="border-gray-100 border-2 rounded-full" />

          {/* FAQs */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider px-2 flex items-center gap-2">
               <FileText size={16} /> Frequently Asked Questions
            </h3>
            
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col gap-px bg-gray-50">
              {FAQS.map((faq, i) => (
                <div key={i} className="bg-white p-5 cursor-pointer hover:bg-gray-50 transition-colors">
                   <div className="flex gap-4">
                      <div className="w-6 h-6 flex items-center justify-center bg-gray-100 text-text-secondary font-bold rounded-lg shrink-0 mt-0.5 text-xs">
                        Q
                      </div>
                      <div>
                        <h4 className="text-[15px] font-bold text-text-primary mb-2">{faq.q}</h4>
                        <p className="text-sm font-medium text-text-secondary leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                          {faq.a}
                        </p>
                      </div>
                   </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-4 py-4 border-2 border-border text-text-primary font-bold rounded-2xl hover:bg-gray-50 transition-colors shadow-sm active:scale-[0.98]">
               View all FAQs
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}