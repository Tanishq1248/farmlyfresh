"use client";

import {
  Search,
  Bell,
  Package,
  Plus,
  Image as ImageIcon,
  Trash2
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  stock_quantity: number;
  unit: string;
}

export default function InventoryDashboard() {
  const supabase = createClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    name: "", category: "Fruits", price: "", description: "", stock_quantity: "0", unit: "kg"
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setProducts(data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const initFetch = async () => {
      await fetchProducts();
    };
    initFetch();
  }, [fetchProducts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let imageUrl = '/placeholder.png';

    if (imageFile) {
      const fileExt = imageFile.name?.split('.').pop() || 'png';
      const fileName = `${Math.random()}.${fileExt}`;
      
      // Attempt to automatically create the bucket in case it doesn't exist yet
      // Note: This often fails due to RLS, so we ignore errors here and rely on the upload error if the bucket is truly missing.
      await supabase.storage.createBucket('products', { public: true });

      const { data: uploadData, error: uploadError } = await supabase.storage.from('products').upload(fileName, imageFile, {
        cacheControl: '3600',
        upsert: false
      });
      
      if (uploadError) {
        alert(`Storage RLS Error: ${uploadError.message}\n\nYou must configure Supabase Storage Policies:\n1. Go to Storage -> products bucket -> Policies\n2. Click "New Policy" -> "For Insert"\n3. Set policy name to "Allow public uploads"\n4. Set Target Roles to "public"\n5. Leave check expression empty/true.`);
        return;
      }
      
      if (uploadData) {
        const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(fileName);
        imageUrl = publicUrl;
      }
    }

    const { error } = await supabase.from('products').insert([{
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      description: formData.description,
      image_url: imageUrl,
      stock_quantity: parseInt(formData.stock_quantity),
      unit: formData.unit
    }]);

    if (!error) {
      setIsModalOpen(false);
      setFormData({ name: "", category: "Fruits", price: "", description: "", stock_quantity: "0", unit: "kg" });
      setImageFile(null);
      fetchProducts();
    } else {
      alert("Failed saving product: " + error.message);
    }
  };

  const deleteProduct = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await supabase.from('products').delete().eq('id', id);
      fetchProducts();
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full px-4 lg:px-8 py-6 w-full">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F8F9FA] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Inventory Management
          </h1>
          <p className="text-sm text-gray-500 font-medium">
            Manage your store&apos;s products, stock, and pricing from Supabase.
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
              placeholder="Search products..."
              className="pl-9 pr-4 py-2 text-sm w-64 bg-white border border-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
            />
          </div>
          <button title="Notifications" className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-900 shadow-sm border border-gray-100 transition-colors relative">
            <Bell size={18} />
          </button>

          <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
            <Image
              src="https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff"
              alt="Admin"
              width={36}
              height={36}
              className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm"
            />
          </div>
        </div>
      </header>
      {/* Main Container */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-gray-50 flex flex-col flex-1 overflow-hidden min-h-125">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-gray-900">Products Reference</h2>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors shadow-sm active:scale-95"
          >
            <Plus size={16} strokeWidth={2.5}/> Add Product
          </button>
        </div>

        {/* Inventory List or Empty State */}
        {loading ? (
           <div className="flex-1 flex flex-col items-center justify-center p-12 text-gray-400">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-gray-500 bg-gray-50/50">
            <Package size={48} className="mb-4 text-gray-300" strokeWidth={1} />
            <p className="text-lg font-bold text-gray-900 mb-1">Your inventory is empty here.</p>
            <p className="text-sm">Click &quot;Add Product&quot; to add new groceries.</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
             <table className="w-full text-left border-collapse min-w-200">
                <thead>
                   <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-bold bg-transparent">
                      <th className="px-6 py-4">Product Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Stock</th>
                      <th className="px-6 py-4 text-right">Action</th>
                   </tr>
                </thead>
                <tbody className="text-sm font-medium">
                   {products.map((row) => {
                      let imgSrc = Array.isArray(row.image_url) ? row.image_url[0] : (row.image_url || '/placeholder.png');
                      if (!imgSrc.startsWith('http') && !imgSrc.startsWith('/')) {
                        imgSrc = '/placeholder.png';
                      }
                      return (
                      <tr key={row.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group relative">
                         <td className="px-6 py-4 flex items-center gap-3">
                            <div className="relative w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                               <Image src={imgSrc} alt="" fill className="w-full h-full object-cover" sizes="40px" />
                            </div>
                            <div>
                               <p className="font-bold text-gray-900 text-sm leading-tight">{row.name}</p>
                               <p className="text-[11px] text-gray-500 font-semibold mt-0.5 truncate max-w-xs">{row.description}</p>
                            </div>
                         </td>
                         <td className="px-6 py-4"><span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold text-gray-600">{row.category}</span></td>
                           <td className="px-6 py-4 font-bold text-gray-900">${row.price.toFixed(2)} <span className="text-gray-500 font-medium text-xs">/ {row.unit || 'unit'}</span></td>
                         <td className="px-6 py-4"><span className={`font-bold ${row.stock_quantity > 0 ? "text-emerald-600" : "text-red-500"}`}>{row.stock_quantity} Units</span></td>
                         <td className="px-6 py-4 text-right">
                           <button title="Delete product" onClick={() => deleteProduct(row.id)} className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors ring-1 ring-transparent hover:ring-red-200 active:scale-95">
                              <Trash2 size={18} />
                           </button>
                         </td>
                      </tr>
                   )})}
                </tbody>
             </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-200 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4">
          <div className="bg-white rounded-4xl w-full max-w-lg shadow-xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
             <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-xl z-10">
               <div>
                 <h3 className="text-lg font-bold text-gray-900">Add New Product</h3>
                 <p className="text-xs text-gray-500 font-medium">Synced with Supabase Inventory</p>
               </div>
               <button onClick={() => setIsModalOpen(false)} className="p-2 bg-gray-50 text-gray-500 hover:text-gray-900 rounded-full font-bold active:scale-95 transition-all">✕</button>
             </div>
             
             <form className="p-6 space-y-4" onSubmit={handleSubmit}>
               <div>
                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Name</label>
                 <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Organic Apples" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 transition-colors" />
               </div>

<div className="grid grid-cols-3 gap-4">
                   <div>
                     <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                     <select id="category" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 text-gray-700">
                       <option>Fruits</option>
                       <option>Vegetables</option>
                       <option>Dairy</option>
                       <option>Bakery</option>
                       <option>Meat</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price ($)</label>
                     <input required type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} placeholder="0.00" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 transition-colors" />
                   </div>
                   <div>
                     <label htmlFor="unit" className="block text-sm font-semibold text-gray-700 mb-1.5">Unit</label>
                     <select id="unit" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 text-gray-700">
                       <option value="kg">kg</option>
                       <option value="dozen">dozen</option>
                       <option value="units">units</option>
                       <option value="gm">gm</option>
                       <option value="liter">liter</option>
                       <option value="bunch">bunch</option>
                       <option value="piece">piece</option>
                     </select>
                 </div>
               </div>

               <div>
                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                 <textarea required rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Describe the product..." className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 transition-colors resize-none" />
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-2">
                   <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Image</label>
                   <div className="relative flex items-center w-full">
                     <ImageIcon size={16} className="absolute left-3 text-gray-400" />
                     <input 
                        type="file" 
                        accept="image/*" 
                        aria-label="Product image"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setImageFile(e.target.files[0]);
                          }
                        }} 
                        className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 transition-colors file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" 
                      />
                   </div>
                 </div>
                 <div className="col-span-2">
                   <label className="block text-sm font-semibold text-gray-700 mb-1.5">Stock Quantity</label>
                   <input required type="number" value={formData.stock_quantity} onChange={(e) => setFormData({...formData, stock_quantity: e.target.value})} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white bg-gray-50 transition-colors" />
                 </div>
               </div>

               <div className="pt-4 border-t border-gray-100 flex gap-3">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-gray-50 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-100 transition-colors active:scale-95">Cancel</button>
                 <button type="submit" className="flex-1 py-3 bg-primary text-white font-bold text-sm rounded-xl shadow-sm hover:bg-primary-dark transition-colors active:scale-95">Save Product</button>
               </div>
             </form>
          </div>
        </div>
      )}
    </main>
  );
}