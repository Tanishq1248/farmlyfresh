'use client'

import { TopNavbar } from "@/components/TopNavbar"
import { CategoryChip } from "@/components/CategoryChip"
import { ProductCard } from "@/components/ProductCard"
import { ProductGrid } from "@/components/ProductGrid"
import { useStore, CartState } from "@/lib/store"
import { SearchBar } from "@/components/SearchBar"
import { RestockNotification } from "@/components/RestockNotification"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

export default function Home() {
  const categories = ["All", "Fruits", "Vegetables"] 
  const products = useStore((state: CartState) => state.products)
  const setProducts = useStore((state: CartState) => state.setProducts)
  const supabase = createClient()
  const [offers, setOffers] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const { data, error } = await supabase.from('offers').select('*').eq('is_active', true).order('order_index', { ascending: true });
        if (!error && data && data.length > 0) {
          setOffers(data);
        } else {
          // Fallback static offers
          setOffers([
            { id: '1', tag: 'Special Offer', title: 'Fresh Grocery<br/>Delivered Fast.', subtitle: 'Up to 30% off on all items', button_text: 'Shop Now', background_color: 'bg-primary/20', text_color: 'text-primary' },
            { id: '2', tag: 'Hot Deal', title: 'Organic Fruits<br/>Weekend Sale.', subtitle: 'Buy 1 Get 1 Free on all Berries', button_text: 'Claim Coupon', background_color: 'bg-[#fbbf24]/20', text_color: 'text-[#f59e0b]' },
            { id: '3', tag: 'Free Delivery', title: 'Unlimited<br/>Free Shipping.', subtitle: 'On orders above ₹500.00', button_text: 'Explore Items', background_color: 'bg-blue-500/10', text_color: 'text-blue-500' }
          ]);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchOffers();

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
      
      <div className="px-4 py-6 lg:px-8 space-y-8 max-w-7xl mx-auto">
        <div className="hidden lg:block w-full max-w-xl">
           <SearchBar />
        </div>

        <section className="relative w-full overflow-hidden rounded-4xl">
          <div className="flex w-max animate-marquee gap-4 pr-4 hover:[animation-play-state:paused]">
            {/* Duplicated list to create infinite seamless loop */}
            {[1, 2].map((groupIndex) => (
              <div key={groupIndex} className="flex gap-4">
                {offers?.length > 0 ? offers.map((offer) => (
                  <div key={offer.id} className={`${offer.background_color || 'bg-primary/20'} rounded-4xl p-6 lg:p-10 flex flex-col justify-center relative overflow-hidden shadow-sm w-[85vw] max-w-sm lg:max-w-xl shrink-0 group`}>
                    <div className="relative z-10">
                       <span className={`inline-block px-3 py-1 bg-white ${offer.text_color || 'text-primary'} text-[10px] font-bold tracking-wider uppercase rounded-full mb-4 shadow-sm backdrop-blur-sm bg-white/90`}>{offer.tag}</span>
                       <h2 
                          className="text-2xl md:text-3xl lg:text-4xl font-black text-text-primary mb-2 -tracking-wide leading-tight group-hover:scale-[1.02] origin-left transition-transform duration-300"
                          dangerouslySetInnerHTML={{ __html: offer.title }}
                       />
                       <p className="text-text-secondary text-sm md:text-base font-medium mb-6 opacity-90">{offer.subtitle}</p>
                       <button className={`bg-white ${offer.text_color || 'text-primary'} font-bold py-3 px-6 rounded-2xl hover:opacity-90 transition-all active:scale-95 shadow-soft border border-black/5`}>
                         {offer.button_text}
                       </button>
                    </div>
                    <div className="absolute right-0 bottom-0 w-48 h-48 bg-black/5 rounded-full blur-3xl translate-x-1/4 translate-y-1/4 z-0 group-hover:scale-150 transition-transform duration-1000" />
                  </div>
                )) : (
                  <div className="bg-gray-100 rounded-4xl p-6 lg:p-10 flex flex-col justify-center relative overflow-hidden shadow-sm w-[85vw] max-w-sm lg:max-w-xl shrink-0">
                    <p className="text-text-secondary">No offers available</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xl font-bold text-text-primary tracking-tight">Categories</h3>
             
             {/* <button className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors"></button> */}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 lg:mx-0 lg:px-0">
            {categories.map((c) => (
              <CategoryChip key={c} label={c} active={activeCategory === c} onClick={() => setActiveCategory(c)} />
            ))}
          </div>
        </section>

        <section>
           <div className="flex items-center justify-between mb-4">
             <h3 className="text-xl font-bold text-text-primary tracking-tight">
               {activeCategory === "All" ? "Trending Items" : `${activeCategory}`}
             </h3>
          </div>
          <ProductGrid>
            {products
              .filter(p => activeCategory === "All" || p.category === activeCategory)
              .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        </section>
      </div>
    </>
  );
}
