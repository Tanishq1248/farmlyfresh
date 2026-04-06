import { notFound } from "next/navigation";
import ProductClientView from "./ProductClientView";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  const { data: productData, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', resolvedParams.id)
    .single();

  if (error || !productData) {
    notFound();
  }

  const product = {
    id: productData.id.toString(),
    name: productData.name,
    category: productData.category,
    price: productData.price,
    imageUrl: (() => {
      const url = Array.isArray(productData.image_url) ? productData.image_url[0] : (productData.image_url || '/placeholder.png')
      return url.startsWith('http') || url.startsWith('/') ? url : '/placeholder.png'
    })(),
    description: productData.description,
    inStock: productData.stock_quantity > 0
  };

  return <ProductClientView product={product} />;
}