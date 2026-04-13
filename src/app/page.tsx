import { TopNavbar } from "@/components/TopNavbar"
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"
import Image from "next/image"
import dynamic from "next/dynamic"
import { createClient } from "@supabase/supabase-js"
import { StoreInitializer } from "@/components/StoreInitializer"
import HomePageClient from "./HomePageClient"

// Use supabase-js directly for server fetching without auth context overhead if not needed, 
// or use @supabase/ssr. We'll use a direct anonymous fetch for public products.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function Home() {
  // Fetch early, fetch once (Server-side)
  const { data } = await supabase.from('products').select('*');
  
  let mappedProducts = [];
  if (data) {
    mappedProducts = data.map((item: any) => {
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
    });
  }

  return (
    <>
      <StoreInitializer products={mappedProducts} />
      <HomePageClient />
    </>
  );
}
