"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Edit2, Trash2, Tag, Loader2 } from "lucide-react";

type Offer = {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  button_text: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
  order_index: number;
};

export default function OffersAdmin() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentOffer, setCurrentOffer] = useState<Partial<Offer>>({});
  const supabase = createClient();

  // Create table if not exists visually (in real app, use migrations)
  // For safety, we wrap fetching in try-catch so it won't crash if table differs
  const fetchOffers = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("offers")
        .select("*")
        .order("order_index", { ascending: true });

      if (error) {
        if (error.code === '42P01') {
          console.error("The 'offers' table doesn't exist yet. Please create it in Supabase.");
          // Create dummy data for now
          setOffers([]);
        } else {
          console.error(error);
        }
      } else if (data) {
        setOffers(data);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleSave = async () => {
    if (!currentOffer.title || !currentOffer.subtitle) return alert("Title and Subtitle are required.");
    
    setIsLoading(true);
    let error;
    
    if (currentOffer.id) {
      const { error: updateError } = await supabase
        .from("offers")
        .update(currentOffer)
        .eq("id", currentOffer.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("offers")
        .insert([{
          ...currentOffer,
          is_active: currentOffer.is_active ?? true,
          order_index: currentOffer.order_index || offers.length,
          background_color: currentOffer.background_color || "bg-primary/20",
          text_color: currentOffer.text_color || "text-primary",
          tag: currentOffer.tag || "Special Offer",
          button_text: currentOffer.button_text || "Shop Now"
        }]);
      error = insertError;
    }

    if (error) {
       console.error(error);
       if (error.code === '42P01') {
         alert("Table 'offers' not found. Please create it in your Supabase admin panel.");
       } else {
         alert("Error saving offer: " + error.message);
       }
    } else {
      setIsEditing(false);
      fetchOffers();
    }
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this offer?")) return;
    
    setIsLoading(true);
    const { error } = await supabase.from("offers").delete().eq("id", id);
    if (error) {
      alert("Error deleting offer: " + error.message);
    } else {
      fetchOffers();
    }
    setIsLoading(false);
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">Promotional Offers</h1>
          <p className="text-sm font-medium text-text-secondary mt-1">Manage banner offers shown on the home page.</p>
        </div>
        <button
          onClick={() => {
            setCurrentOffer({});
            setIsEditing(true);
          }}
          className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-full font-bold text-sm transition-all focus:ring-4 focus:ring-primary/20 flex items-center gap-2 w-max shadow-sm active:scale-95"
        >
          <Plus size={18} strokeWidth={2.5}/>
          New Offer
        </button>
      </div>

      {isLoading && !isEditing ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : isEditing ? (
        <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-gray-100 max-w-2xl">
          <h2 className="text-xl font-bold mb-6">{currentOffer.id ? "Edit Offer" : "Create New Offer"}</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-text-secondary mb-2">Tag Line</label>
              <input
                type="text"
                placeholder="e.g. Special Offer or Hot Deal"
                value={currentOffer.tag || ""}
                onChange={e => setCurrentOffer({ ...currentOffer, tag: e.target.value })}
                className="w-full border-2 border-gray-100 focus:border-primary/50 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-text-secondary mb-2">Title</label>
              <input
                type="text"
                placeholder="e.g. Fresh Grocery Delivered Fast."
                value={currentOffer.title || ""}
                onChange={e => setCurrentOffer({ ...currentOffer, title: e.target.value })}
                className="w-full border-2 border-gray-100 focus:border-primary/50 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-text-secondary mb-2">Subtitle</label>
              <input
                type="text"
                placeholder="e.g. Up to 30% off on all items"
                value={currentOffer.subtitle || ""}
                onChange={e => setCurrentOffer({ ...currentOffer, subtitle: e.target.value })}
                className="w-full border-2 border-gray-100 focus:border-primary/50 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-bold text-text-secondary mb-2">Button Text</label>
                 <input
                   type="text"
                   placeholder="e.g. Shop Now"
                   value={currentOffer.button_text || ""}
                   onChange={e => setCurrentOffer({ ...currentOffer, button_text: e.target.value })}
                   className="w-full border-2 border-gray-100 focus:border-primary/50 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
                 />
               </div>
               <div>
                 <label className="block text-sm font-bold text-text-secondary mb-2">Status</label>
                 <select
                   value={currentOffer.is_active === false ? "false" : "true"}
                   onChange={e => setCurrentOffer({ ...currentOffer, is_active: e.target.value === "true" })}
                   className="w-full border-2 border-gray-100 focus:border-primary/50 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors bg-white"
                 >
                   <option value="true">Active</option>
                   <option value="false">Inactive</option>
                 </select>
               </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-2">Theme Class</label>
                <select
                   value={currentOffer.text_color || "text-primary"}
                   onChange={e => {
                      const color = e.target.value;
                      // Keep it simple for mapping background
                      const bgColorMap: Record<string, string> = {
                         "text-primary": "bg-primary/20",
                         "text-[#f59e0b]": "bg-[#fbbf24]/20",
                         "text-blue-500": "bg-blue-500/10",
                         "text-red-500": "bg-red-500/10",
                         "text-purple-500": "bg-purple-500/10"
                      };
                      setCurrentOffer({ ...currentOffer, text_color: color, background_color: bgColorMap[color] || "bg-gray-100" });
                   }}
                   className="w-full border-2 border-gray-100 focus:border-primary/50 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors bg-white font-mono"
                 >
                   <option value="text-primary">Green (Primary)</option>
                   <option value="text-[#f59e0b]">Orange</option>
                   <option value="text-blue-500">Blue</option>
                   <option value="text-red-500">Red</option>
                   <option value="text-purple-500">Purple</option>
                 </select>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-sm flex-1 disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save Offer"}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="bg-gray-100 hover:bg-gray-200 text-text-primary px-6 py-3 rounded-xl font-bold text-sm transition-all flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : offers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-gray-100">
           <Tag size={40} className="mx-auto mb-3 text-gray-300" />
           <p className="font-bold text-text-primary text-lg">No offers created.</p>
           <p className="text-sm text-text-secondary mt-1 mb-6">Create promotional offers to display on the main page carousel.</p>
           <p className="text-xs text-red-500 max-w-md mx-auto p-4 bg-red-50 rounded-xl text-left border border-red-100">
             <strong>Note:</strong> Ensure you have created the `offers` table in Supabase via the SQL Editor before creating offers here. 
             Columns required: `id` (uuid default gen_random_uuid()), `tag` (text), `title` (text), `subtitle` (text), 
             `button_text` (text), `background_color` (text), `text_color` (text), `is_active` (boolean default true), `order_index` (integer).
           </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                 <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${offer.background_color} ${offer.text_color}`}>
                    <Tag size={20} />
                 </div>
                 <div>
                    <h3 className="font-bold text-text-primary text-lg flex items-center gap-2">
                       {offer.title}
                       {!offer.is_active && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">Inactive</span>}
                    </h3>
                    <p className="text-sm font-medium text-text-secondary">{offer.subtitle}</p>
                 </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                 <button
                   onClick={() => {
                     setCurrentOffer(offer);
                     setIsEditing(true);
                   }}
                   className="bg-gray-50 hover:bg-gray-100 text-text-primary p-3 rounded-xl transition-colors flex-1 sm:flex-none flex justify-center"
                 >
                   <Edit2 size={18} />
                 </button>
                 <button
                   onClick={() => handleDelete(offer.id)}
                   className="bg-red-50 hover:bg-red-100 text-red-500 p-3 rounded-xl transition-colors flex-1 sm:flex-none flex justify-center"
                 >
                   <Trash2 size={18} />
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}