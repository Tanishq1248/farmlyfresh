'use client'

import { TopNavbar } from "@/components/TopNavbar"
import { ProductCard } from "@/components/ProductCard"
import { ProductGrid } from "@/components/ProductGrid"
import { useStore, CartState } from "@/lib/store"
import { SearchBar } from "@/components/SearchBar"
import { RestockNotification } from "@/components/RestockNotification"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"

export default function Home() {
  const categoriesList = [
    { id: "ALL", name: "All", icon: "🧺" },
    { id: "leafy", name: "Leafy Green", icon: "🥬" },
    { id: "fruits", name: "Fruits", icon: "🍎" },
    { id: "roots", name: "Roots", icon: "🥕" },
    
  ]
  const products = useStore((state: CartState) => state.products)
  const setProducts = useStore((state: CartState) => state.setProducts)
  const supabase = createClient()
  const [activeCategory, setActiveCategory] = useState("ALL");

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase.from('products').select('*')
      if (data) {
        // Map database fields to our store's Product interface
        const mappedProducts = data.map((item: { id: number, name: string, category: string, price: number, original_price: number, image_url: string | string[], description: string, stock_quantity: number, unit: string }) => {
          let parsedImageUrl = Array.isArray(item.image_url) ? item.image_url[0] : (item.image_url || '/placeholder.png');
          if (!parsedImageUrl.startsWith('http') && !parsedImageUrl.startsWith('/')) {
            parsedImageUrl = '/placeholder.png';
          }
          return {
            id: item.id.toString(),
            name: item.name,
            category: item.category,
            price: item.price,
            originalPrice: item.original_price || undefined,
            imageUrl: parsedImageUrl,
            description: item.description,
            inStock: item.stock_quantity > 0,
            unit: item.unit || "kg"
          };
        })
        setProducts(mappedProducts)
      }
    }
    fetchProducts()
  }, [setProducts, supabase])

  return (
    <>
      <RestockNotification />
      <TopNavbar />

      <div className="hidden lg:block w-full max-w-xl mx-auto px-4 mt-6">
        <SearchBar />
      </div>

      {/* Hero Section - Edge to Edge */}
      <section className="relative w-full h-[400px] md:h-[500px] overflow-hidden group mt-6">
        <img
          src="/placeholder.png"
          alt="Fresh Daily Produce"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 text-center text-white w-full mx-auto max-w-7xl">
          <h3 className="text-sm md:text-xl font-bold tracking-[0.3em] uppercase mb-1 md:mb-2">
            Fresh Food
          </h3>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-4 leading-tight tracking-tight uppercase">
            Simply Delicious
          </h1>
          <p className="text-white/90 text-base md:text-xl font-medium mb-8 max-w-2xl">
            We supply highly quality organic products
          </p>
          <button 
            onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white text-[#5b8744] font-bold text-sm md:text-base py-3 px-8 rounded-full hover:bg-gray-100 transition-all active:scale-95 shadow-soft flex items-center gap-2 uppercase tracking-wide"
          >
            Shop Now <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <div className="px-4 py-8 lg:px-8 space-y-12 max-w-7xl mx-auto">
        {/* Banners Section */}
        <section className="grid grid-cols-2 gap-2 sm:gap-4 lg:gap-8">
          {/* Left Banner */}
          <div className="bg-[#e9f5e1] rounded-lg p-3 sm:p-6 md:p-8 flex items-center justify-between relative overflow-hidden group min-h-[160px] md:min-h-[220px]">
            <div className="relative z-10 max-w-[65%] flex flex-col items-start text-left">
              <span className="text-[#5b8744] text-[8px] sm:text-[10px] md:text-xs font-bold tracking-widest uppercase mb-1">Vegetable</span>
              <h3 className="text-sm sm:text-2xl md:text-3xl font-black text-gray-900 mb-1 sm:mb-2 uppercase leading-tight tracking-tight">Green World</h3>
              <p className="text-gray-600 text-[9px] sm:text-xs md:text-sm font-medium mb-3 sm:mb-5 italic">Get 40% OFF items.</p>
              <button className="bg-white text-gray-800 font-bold text-[9px] sm:text-xs py-1.5 px-3 sm:py-2 sm:px-5 rounded-full hover:bg-gray-50 transition-all flex items-center gap-1 sm:gap-1.5 uppercase shadow-sm">
                Learn More <ArrowRight size={12} className="text-primary sm:w-[14px] sm:h-[14px]" />
              </button>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-[45%] flex items-center justify-center opacity-90 group-hover:scale-105 transition-transform duration-500">
              <img src="/greenleafy.png" alt="Vegetables Banner" className="object-contain w-full h-full p-2 sm:p-4" />
            </div>
          </div>

          {/* Right Banner */}
          <div className="bg-[#fff3c7] rounded-lg p-3 sm:p-6 md:p-8 flex items-center justify-between relative overflow-hidden group min-h-[160px] md:min-h-[220px]">
            <div className="relative z-10 max-w-[65%] flex flex-col items-start text-left">
              <span className="text-[#b98a3b] text-[8px] sm:text-[10px] md:text-xs font-bold tracking-widest uppercase mb-1">Fresh Fruits</span>
              <h3 className="text-sm sm:text-2xl md:text-3xl font-black text-gray-900 mb-1 sm:mb-2 uppercase leading-tight tracking-tight">Healthy Food</h3>
              <p className="text-gray-600 text-[9px] sm:text-xs md:text-sm font-medium mb-3 sm:mb-5 italic">Get 60% OFF items.</p>
              <button className="bg-white text-gray-800 font-bold text-[9px] sm:text-xs py-1.5 px-3 sm:py-2 sm:px-5 rounded-full hover:bg-gray-50 transition-all flex items-center gap-1 sm:gap-1.5 uppercase shadow-sm">
                Learn More <ArrowRight size={12} className="text-primary sm:w-[14px] sm:h-[14px]" />
              </button>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-[45%] flex items-center justify-center opacity-90 group-hover:scale-105 transition-transform duration-500">
              <img src="/rightbanner.png" alt="Fruits Banner" className="object-contain w-full h-full p-2 sm:p-4" />
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="relative bg-white py-2 border-y border-gray-100 -mx-2 lg:mx-0 lg:border-x px-4 lg:rounded-xl">
          
          <div className="flex gap-6 md:gap-8 overflow-x-auto scrollbar-hide px-10 md:justify-center">
            {categoriesList.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id === 'ALL' ? 'ALL' : (activeCategory === c.id ? 'ALL' : c.id))}
                className="flex flex-col items-center justify-center gap-3 min-w-[70px] group transition-all"
              >
                <div className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-full bg-gray-50 group-hover:bg-primary/10 transition-colors text-2xl md:text-3xl ${activeCategory === c.id ? 'ring-2 ring-primary bg-primary/10' : ''}`}>
                  {c.icon}
                </div>
                <span className={`text-[10px] md:text-xs font-bold tracking-widest uppercase transition-colors ${activeCategory === c.id ? 'text-primary' : 'text-gray-500 group-hover:text-primary'}`}>
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Best Seller Section */}
        <section id="products-section">
          {/*           
          <div className="flex flex-col items-center justify-center mb-8 text-center pt-6">
            <h3 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight uppercase mb-2">
              Best Seller
            </h3>
            <span className="inline-block px-3 py-1 bg-[#86c04f] text-white text-[10px] font-bold tracking-widest uppercase mb-4">
              So you get to know me better
            </span>
          </div> */}
          <ProductGrid>
            {products
              .filter((p) => {
                if (activeCategory === "ALL") return true;
                
                const lowerName = p.name.toLowerCase();
                const lowerCategory = p.category.toLowerCase();
                
                if (activeCategory === "leafy") {
                  return lowerName.includes("leav") || lowerName.includes("spinach") || lowerName.includes("mint") || lowerName.includes("coriander") || lowerName.includes("cabbage");
                }
                if (activeCategory === "fruits") {
                  return lowerCategory === "fruits" || lowerName.includes("banana") || lowerName.includes("mango") || lowerName.includes("pomgranet");
                }
                if (activeCategory === "roots") {
                  return lowerName.includes("potato") || lowerName.includes("onion") || lowerName.includes("garlic") || lowerName.includes("ginger") || lowerName.includes("carrot") || lowerName.includes("beet");
                }
                
                return lowerCategory === activeCategory || lowerName.includes(activeCategory);
              })
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </ProductGrid>
        </section>
      </div>
    </>
  );
}
