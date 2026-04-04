'use client'

import { TopNavbar } from "@/components/TopNavbar"
import { CategoryChip } from "@/components/CategoryChip"
import { ProductCard } from "@/components/ProductCard"
import { ProductGrid } from "@/components/ProductGrid"
import { useStore, CartState } from "@/lib/store"
import { SearchBar } from "@/components/SearchBar"
import { RestockNotification } from "@/components/RestockNotification"
import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export default function Home() {
  const categories = ["All", "Fruits", "Vegetables", "Dairy", "Bakery", "Meat"] 
  const products = useStore((state: CartState) => state.products)
  const setProducts = useStore((state: CartState) => state.setProducts)
  const supabase = createClient()

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase.from('products').select('*')
      if (data) {
        // Map database fields to our store's Product interface
        const mappedProducts = data.map((item: { id: number, name: string, category: string, price: number, image_url: string | string[], description: string, stock_quantity: number, unit: string }) => {
          let parsedImageUrl = Array.isArray(item.image_url) ? item.image_url[0] : (item.image_url || '/placeholder.png');
          if (!parsedImageUrl.startsWith('http') && !parsedImageUrl.startsWith('/')) {
            parsedImageUrl = '/placeholder.png';
          }
          return {
            id: item.id.toString(),
            name: item.name,
            category: item.category,
            price: item.price,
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
          <div className="flex w-max animate-marquee gap-4 pr-4">
            {/* Duplicated list to create infinite seamless loop */}
            {[1, 2].map((groupIndex) => (
              <div key={groupIndex} className="flex gap-4">
                {/* Banner 1 */}
                <div className="bg-primary/20 rounded-4xl p-6 lg:p-10 flex flex-col justify-center relative overflow-hidden shadow-sm w-[85vw] max-w-sm lg:max-w-xl shrink-0">
                  <div className="relative z-10">
                     <span className="inline-block px-3 py-1 bg-white text-primary text-[10px] font-bold tracking-wider uppercase rounded-full mb-4 shadow-sm">Special Offer</span>
                     <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-text-primary mb-2 -tracking-wide leading-tight">Fresh Grocery<br/>Delivered Fast.</h2>
                     <p className="text-text-secondary text-sm md:text-base font-medium mb-6 opacity-90">Up to 30% off on all items</p>
                     <button className="bg-primary text-white font-bold py-3 px-6 rounded-2xl hover:bg-primary-dark transition-all active:scale-95 shadow-soft">Shop Now</button>
                  </div>
                  <div className="absolute right-0 bottom-0 w-48 h-48 bg-primary/30 rounded-full blur-3xl translate-x-1/4 translate-y-1/4 z-0" />
                </div>

                {/* Banner 2 */}
                <div className="bg-[#fbbf24]/20 rounded-4xl p-6 lg:p-10 flex flex-col justify-center relative overflow-hidden shadow-sm w-[85vw] max-w-sm lg:max-w-xl shrink-0">
                  <div className="relative z-10">
                     <span className="inline-block px-3 py-1 bg-white text-[#f59e0b] text-[10px] font-bold tracking-wider uppercase rounded-full mb-4 shadow-sm">Hot Deal</span>
                     <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-text-primary mb-2 -tracking-wide leading-tight">Organic Fruits<br/>Weekend Sale.</h2>
                     <p className="text-text-secondary text-sm md:text-base font-medium mb-6 opacity-90">Buy 1 Get 1 Free on all Berries</p>
                     <button className="bg-[#f59e0b] text-white font-bold py-3 px-6 rounded-2xl hover:bg-[#fbbf24] transition-all active:scale-95 shadow-soft">Claim Coupon</button>
                  </div>
                  <div className="absolute left-0 top-0 w-48 h-48 bg-[#fbbf24]/30 rounded-full blur-3xl -translate-x-1/4 -translate-y-1/4 z-0" />
                </div>

                {/* Banner 3 */}
                <div className="bg-blue-500/10 rounded-4xl p-6 lg:p-10 flex flex-col justify-center relative overflow-hidden shadow-sm w-[85vw] max-w-sm lg:max-w-xl shrink-0">
                  <div className="relative z-10">
                     <span className="inline-block px-3 py-1 bg-white text-blue-500 text-[10px] font-bold tracking-wider uppercase rounded-full mb-4 shadow-sm">Free Delivery</span>
                     <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-text-primary mb-2 -tracking-wide leading-tight">Unlimited<br/>Free Shipping.</h2>
                     <p className="text-text-secondary text-sm md:text-base font-medium mb-6 opacity-90">On orders above ₹50.00</p>
                     <button className="bg-blue-500 text-white font-bold py-3 px-6 rounded-2xl hover:bg-blue-600 transition-all active:scale-95 shadow-soft">Explore Items</button>
                  </div>
                  <div className="absolute right-0 top-0 w-56 h-56 bg-blue-500/20 rounded-full blur-3xl translate-x-1/4 -translate-y-1/4 z-0" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xl font-bold text-text-primary tracking-tight">Categories</h3>
             <button className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors">See All</button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 lg:mx-0 lg:px-0">
            {categories.map((c, i) => (
              <CategoryChip key={c} label={c} active={i === 0} />
            ))}
          </div>
        </section>

        <section>
           <div className="flex items-center justify-between mb-4">
             <h3 className="text-xl font-bold text-text-primary tracking-tight">Trending Items</h3>
          </div>
          <ProductGrid>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        </section>
      </div>
    </>
  );
}
