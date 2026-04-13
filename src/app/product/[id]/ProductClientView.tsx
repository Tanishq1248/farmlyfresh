'use client'
import { Product, useStore } from "@/lib/store";
import Image from "next/image";
import { ArrowLeft, ShoppingBasket, Clock, MapPin, Heart, Star, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatQuantity } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function ProductClientView({ product: initialProduct }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useStore((state) => state.addItem);
  const products = useStore((state) => state.products);
  const cartItems = useStore((state) => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const product = products.find(p => p.id === initialProduct.id) || initialProduct;
  const router = useRouter();
  
  const originalPrice = product.originalPrice && product.originalPrice > product.price 
    ? product.originalPrice 
    : product.price;

  const discountPercent = originalPrice > product.price 
    ? Math.round(((originalPrice - product.price) / originalPrice) * 100) 
    : 0;
  
  const isFavorite = useStore(state => state.favorites.includes(product.id));
  const toggleFavorite = useStore(state => state.toggleFavorite);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [reviews, setReviews] = useState<any[]>([]);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const supabase = createClient();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('*, profiles(full_name)')
      .eq('product_id', product.id)
      .order('created_at', { ascending: false });
    
    if (data) setReviews(data);
  };

  useEffect(() => {
    fetchReviews();
  }, [product.id]);

  const submitReview = async () => {
    setSubmittingReview(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      alert("You must be logged in to leave a review.");
      setSubmittingReview(false);
      return;
    }

    const { error } = await supabase.from('reviews').insert({
      product_id: product.id,
      user_id: session.user.id,
      rating: newRating,
      comment: newComment
    });

    if (error) {
      alert("Failed to submit review: " + error.message);
    } else {
      setNewComment("");
      setNewRating(5);
      setIsWritingReview(false);
      fetchReviews();
    }
    setSubmittingReview(false);
  };

  const multipliers = [1, 2, 3, 4, 5];

  return (
    <div className="bg-[#f5f7f6] text-[#2c2f2f] min-h-[100dvh] font-body pb-24 md:pb-0">
      {/* Top AppBar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-[#f5f7f6]/80 dark:bg-zinc-900/80 backdrop-blur-xl flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="text-[#006b15] dark:text-[#81ec7a] hover:opacity-80 transition-opacity active:scale-95 transition-transform duration-200">
            <ArrowLeft strokeWidth={2.5} className="w-6 h-6" />
          </button>
        </div>
        <div className="flex items-center gap-4">
           {/* Keeping Favorite button for app integration */}
           <button onClick={() => toggleFavorite(product.id)} className="hover:opacity-80 transition-opacity active:scale-95">
             <Heart className={`w-6 h-6 transition-colors ${isFavorite ? 'text-red-500 fill-red-500' : 'text-[#006b15] dark:text-[#81ec7a]'}`} />
           </button>
           <button onClick={() => router.push('/cart')} className="relative text-[#006b15] dark:text-[#81ec7a] hover:opacity-80 transition-opacity active:scale-95">
             <ShoppingCart strokeWidth={2.5} className="w-6 h-6" />
             {cartCount > 0 && (
               <span className="absolute -top-1.5 -right-1.5 bg-[#FF6B6B] text-white text-[10px] font-extrabold w-[18px] h-[18px] rounded-full flex items-center justify-center shadow-sm">
                 {cartCount}
               </span>
             )}
           </button>
        </div>
      </header>

      <main className="pt-[72px] max-w-4xl mx-auto">
        {/* Hero Image Section */}
        <section className="relative bg-white md:bg-[#eff1f0] overflow-hidden md:rounded-b-[3rem] px-4 pt-4 md:px-0 md:pt-0">
          <div className="aspect-square md:aspect-[16/9] w-full relative bg-[#eff1f0] rounded-[2rem] md:rounded-none">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              unoptimized
              className="w-full h-full object-contain md:object-cover p-8 md:p-0 mix-blend-multiply md:mix-blend-normal pointer-events-none"
              sizes="(max-width: 1024px) 100vw, 1024px"
              priority
            />
            {/* Freshness Badge */}
            <div className="absolute bottom-6 left-6 z-10">
              <span className="bg-[#dfe6c1] text-[#4e5539] px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest shadow-sm">
                Farm Fresh Daily
              </span>
            </div>
          </div>
        </section>

        {/* Product Content Container */}
        <div className="px-6 py-8 space-y-8">
          {/* Header & Rating */}
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#2c2f2f] leading-tight font-headline">{product.name}</h1>
              <div className="flex items-center bg-[#8ffb87]/30 px-2 py-1 rounded-lg">
                <Star className="text-[#006b15] w-4 h-4 fill-[#006b15]" />
                <span className="ml-1 font-bold text-sm text-[#006012]">
                  {reviews.length > 0
                    ? (reviews.reduce((a, c) => a + c.rating, 0) / reviews.length).toFixed(1)
                    : "4.8"}
                </span>
              </div>
            </div>
            <p className="text-[#595c5c] text-sm font-medium">{product.category || "Fresh Produce"}</p>
            <div className="pt-2">
              <span className="text-[#595c5c] text-xs underline cursor-pointer">
                {reviews.length > 0 ? `${reviews.length} Verified Reviews` : "128 Verified Reviews"}
              </span>
            </div>
          </div>

          {/* Pricing & Weight */}
          <div className="flex items-baseline gap-4">
            <div className="flex flex-col">
              <span className="text-3xl font-black text-[#006b15] tracking-tighter">₹{(product.price * quantity).toFixed(2)}</span>
              {discountPercent > 0 && <span className="text-[#595c5c] line-through text-sm">₹{(originalPrice * quantity).toFixed(2)}</span>}
            </div>
            {discountPercent > 0 && (
              <div className="ml-auto bg-[#8ffb87] text-[#006012] px-3 py-1 rounded-full text-xs font-bold">
                SAVE {discountPercent}%
              </div>
            )}
          </div>

          {/* Weight/Quantity Selector */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#595c5c]">Select Quantity</h3>
            <div className="flex flex-wrap gap-3">
              {multipliers.map((m) => (
                <button
                  key={m}
                  onClick={() => setQuantity(m)}
                  className={`px-6 py-3 rounded-2xl font-bold transition-all ${
                    quantity === m
                      ? "bg-[#006b15] text-[#d1ffc6] shadow-[0_8px_24px_rgba(0,107,21,0.2)]"
                      : "bg-[#d9dedd] text-[#595c5c] hover:bg-[#dfe3e2]"
                  }`}
                >
                  {formatQuantity(product.unit, m)}
                </button>
              ))}
            </div>
          </div>

          {/* New Action Buttons Section */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={() => {
                for (let i = 0; i < quantity; i++) {
                  addItem(product);
                }
              }}
              className="flex-1 h-14 rounded-full bg-[#8ffb87] text-[#006012] font-extrabold flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <ShoppingBasket strokeWidth={2.5} className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">ADD TO CART</span>
            </button>
            <button 
              onClick={() => {
                for (let i = 0; i < quantity; i++) {
                  addItem(product);
                }
                router.push('/checkout');
              }}
              className="flex-1 h-14 rounded-full bg-gradient-to-br from-[#006b15] to-[#005d11] text-[#d1ffc6] font-extrabold flex items-center justify-center transition-all active:scale-95 shadow-lg shadow-[#006b15]/20"
            >
              BUY NOW
            </button>
          </div>

          {/* Product Description (Editorial Layout) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <div className="space-y-3">
              <h3 className="text-lg font-bold font-headline">Description</h3>
              <p className="text-[#595c5c] text-sm leading-relaxed">
                {product.description || "Hand-picked at the peak of ripeness from our sustainable farms. Perfect for your daily diet or quick healthy snacks."}
              </p>
            </div>
            
            <div className="bg-[#eff1f0] p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-3">
                <Clock className="text-[#006b15] w-6 h-6" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#595c5c]">Arriving in</p>
                  <p className="text-sm font-bold">18 Mins</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="text-[#006b15] w-6 h-6" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#595c5c]">Origin</p>
                  <p className="text-sm font-bold">Local Organic Farms</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Reviews List */}
          <div className="pt-8 space-y-6">
            <div className="flex items-center justify-between">
               <h3 className="text-lg font-bold font-headline">Ratings & Reviews</h3>
               <button 
                  onClick={() => setIsWritingReview(!isWritingReview)}
                  className="text-xs font-bold text-[#006b15] tracking-wider uppercase"
                >
                  {isWritingReview ? "Cancel" : "Write Review"}
                </button>
            </div>

            {isWritingReview && (
              <div className="space-y-4 bg-[#eff1f0] p-6 rounded-2xl">
                <div>
                  <p className="text-sm font-bold text-[#2c2f2f] mb-2">Rating</p>
                  <div className="flex items-center gap-1 cursor-pointer">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        onClick={() => setNewRating(star)}
                        className={`w-6 h-6 ${star <= newRating ? "fill-[#006b15] text-[#006b15]" : "fill-[#d9dedd] text-[#d9dedd]"}`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2c2f2f] mb-2">Your Review</p>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={4}
                    className="w-full border-2 border-[#d9dedd] rounded-xl p-3 text-sm focus:outline-none focus:border-[#006b15] bg-white resize-none"
                    placeholder="What did you like or dislike?"
                  />
                </div>
                <button
                  onClick={submitReview}
                  disabled={submittingReview}
                  className="w-full py-3 bg-[#006b15] text-[#d1ffc6] font-bold rounded-xl hover:opacity-90 transition-opacity text-sm disabled:opacity-50"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            )}

            <div className="space-y-6 pb-20">
              {reviews.length === 0 ? (
                <p className="text-[#595c5c] text-sm py-4 border-t border-[#d9dedd]">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((review: any) => (
                  <div key={review.id} className="border-t border-[#d9dedd] pt-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#e6e9e8] text-[#595c5c] rounded-full flex items-center justify-center font-bold">
                          {review.profiles?.full_name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#2c2f2f]">{review.profiles?.full_name || "Anonymous User"}</p>
                          <p className="text-[10px] font-medium text-[#595c5c] uppercase tracking-wider">Verified Buyer</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[#595c5c]">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <p className="text-sm text-[#595c5c] leading-relaxed">
                      {review.comment}
                    </p>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < review.rating ? "fill-[#006b15] text-[#006b15]" : "fill-[#d9dedd] text-[#d9dedd]"}`} />
                      ))}
                      <span className="text-xs font-bold ml-1 text-[#595c5c]">{review.rating}.0</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
