'use client'
import { Product, useStore } from "@/lib/store";
import Image from "next/image";
import { ShoppingCart, Star, Heart, Search, User, ChevronDown, Check, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ProductClientView({ product: initialProduct }: { product: Product }) {
  const [quantity, setQuantity] = useState(4);
  const [selectedWeight, setSelectedWeight] = useState("500 g");
  const [activeTab, setActiveTab] = useState("Rating & Reviews");
  const addItem = useStore((state) => state.addItem);
  const products = useStore((state) => state.products);
  const product = products.find(p => p.id === initialProduct.id) || initialProduct;
  
  const isFavorite = useStore(state => state.favorites.includes(product.id));
  const toggleFavorite = useStore(state => state.toggleFavorite);

  const [reviews, setReviews] = useState<any[]>([]);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchReviews();
  }, [product.id]);

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('*, profiles(full_name)')
      .eq('product_id', product.id)
      .order('created_at', { ascending: false });
    
    if (data) setReviews(data);
  };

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

  const weights = ["500 g", "1 Kg", "2 Kg", "5 Kg"];
  
  // Dummy thumbnails (repeating main image for mockup)
  const thumbnails = [product.imageUrl, product.imageUrl, product.imageUrl];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center">
      {/* Top Header Mockup based on image */}
      <header className="w-full bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-8 py-4 sticky top-0 z-40 shadow-sm max-w-7xl">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/" className="text-xl sm:text-2xl font-black text-primary tracking-tight">grocero</Link>
          <div className="hidden xl:flex items-center bg-gray-50 rounded-full px-4 py-2 border border-gray-200 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all w-96">
             <div className="flex items-center gap-2 pr-4 border-r border-gray-200">
               <span className="text-sm font-medium text-text-primary whitespace-nowrap">All Categories</span>
               <ChevronDown size={14} className="text-text-secondary" />
             </div>
             <input type="text" placeholder="Search for products..." className="bg-transparent border-none focus:outline-none text-sm px-4 w-full text-text-primary placeholder:text-gray-400" />
             <Search size={18} className="text-text-secondary" />
          </div>
        </div>
        
        <div className="hidden lg:flex lg:gap-6 xl:gap-8 items-center text-sm font-medium text-text-secondary">
           <Link href="/" className="hover:text-primary transition-colors">Home</Link>
           <Link href="/shop" className="text-text-primary border-b-2 border-primary pb-1">Shop</Link>
           <Link href="/fruits" className="hover:text-primary transition-colors">Fruits</Link>
           <Link href="/vegetables" className="hover:text-primary transition-colors">Vegetables</Link>
           <Link href="/beverages" className="hover:text-primary transition-colors">Beverages</Link>
           <Link href="/about" className="hover:text-primary transition-colors">About us</Link>
           <Link href="/blogs" className="hover:text-primary transition-colors">Blogs</Link>
        </div>

        <div className="flex items-center gap-4 text-text-secondary">
          <button onClick={() => toggleFavorite(product.id)} className="hover:text-primary transition-colors">
            <Heart size={20} strokeWidth={2} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-red-500 hover:text-red-600" : ""} />
          </button>
          <Link href="/cart" className="hover:text-primary transition-colors"><ShoppingCart size={20} strokeWidth={2}/></Link>
          <Link href="/profile" className="hover:text-primary transition-colors"><User size={20} strokeWidth={2}/></Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl px-4 py-6 sm:py-8 flex flex-col gap-8 sm:gap-12 bg-white sm:mt-8 rounded-none sm:rounded-3xl shadow-sm mb-12">
        
        {/* Breadcrumb Header */}
        <div className="text-center space-y-1 sm:space-y-2 mt-2 sm:mt-4">
           <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Shop</h1>
           <p className="text-xs sm:text-sm font-medium text-text-secondary">
             <Link href="/" className="hover:text-primary">Home</Link> / Shop
           </p>
        </div>

        {/* Product Top Section */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 lg:px-8 mt-4">
           {/* Left: Images */}
           <div className="flex flex-col gap-4">
              <div className="aspect-square w-full bg-gray-50 rounded-2xl border-2 border-gray-100 flex items-center justify-center relative overflow-hidden p-4 sm:p-8">
                 <Image src={product.imageUrl} alt={product.name} fill className="object-contain scale-90" priority />
              </div>
              <div className="flex gap-4">
                {thumbnails.map((img, i) => (
                  <button key={i} className={`aspect-square w-24 bg-gray-50 rounded-xl flex items-center justify-center relative overflow-hidden border-2 transition-all ${i === 0 ? 'border-primary' : 'border-gray-100 hover:border-gray-300'}`}>
                    <Image src={img} alt={`Thumbnail ${i}`} fill className="object-contain scale-75" />
                  </button>
                ))}
              </div>
           </div>

           {/* Right: Product Info */}
           <div className="flex flex-col justify-center gap-6">
              <div className="space-y-1">
                 <p className="text-xs sm:text-sm font-semibold text-primary/70">{product.category || "Fruits"}</p>
                 <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">{product.name}</h2>
                    {product.inStock ? (
                      <span className="bg-[#e6f4ea] text-primary text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 rounded-full flex items-center gap-1">
                         In Stock
                      </span>
                    ) : (
                      <span className="bg-red-50 text-red-500 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                         Out of Stock
                      </span>
                    )}
                 </div>
              </div>

              <div className="flex items-center gap-4">
                 <span className="text-2xl font-bold text-text-primary">${product.price.toFixed(2)}</span>
                 <span className="text-xl font-semibold text-text-secondary line-through opacity-60">${(product.price * 1.25).toFixed(2)}</span>
              </div>

              <p className="text-text-secondary text-sm leading-relaxed max-w-md">
                 Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore.
              </p>

              <div className="space-y-3">
                 <h3 className="text-sm font-bold text-text-primary">Weight</h3>
                 <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                   {weights.map((w) => (
                     <button
                       key={w}
                       onClick={() => setSelectedWeight(w)}
                       className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${
                         selectedWeight === w 
                         ? 'bg-primary text-white border-primary shadow-sm' 
                         : 'bg-white text-text-secondary border-gray-200 hover:border-gray-300 hover:text-text-primary'
                       }`}
                     >
                       {w}
                     </button>
                   ))}
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 mt-6">
                 {/* Quantity Selector */}
                 <div className="flex items-center justify-between w-full sm:w-36 border border-gray-200 rounded-full px-6 sm:px-4 py-3 sm:py-2 bg-white opacity-90 shrink-0">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-text-secondary hover:text-text-primary transition-colors p-1" disabled={!product.inStock}><Minus size={16} strokeWidth={3}/></button>
                    <span className="font-bold text-sm text-text-primary w-8 text-center">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="text-text-primary hover:text-primary transition-colors p-1" disabled={!product.inStock}><Plus size={16} strokeWidth={3}/></button>
                 </div>

                 {/* Add to Cart Check */}
                 {!product.inStock ? (
                   <div className="text-sm font-bold text-red-500 bg-red-50 px-6 py-3.5 rounded-full flex items-center justify-center w-full">
                     Currently Unavailable
                   </div>
                 ) : (
                   <div className="flex flex-col sm:flex-row gap-3 w-full">
                     <button 
                      onClick={() => {
                        for (let i = 0; i < quantity; i++) {
                          addItem(product);
                        }
                      }}
                      className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3.5 sm:py-3 rounded-full font-bold text-sm transition-all shadow-sm active:scale-95"
                     >
                        <ShoppingCart size={18} />
                        Add to cart
                     </button>

                     <button className="flex-1 flex items-center justify-center bg-[#fbbf24] hover:bg-[#f59e0b] text-text-primary px-8 py-3.5 sm:py-3 rounded-full font-bold text-sm transition-all shadow-sm active:scale-95">
                        Buy now
                     </button>
                   </div>
                 )}
              </div>
           </div>
        </div>

        <hr className="border-gray-100 mt-2" />

        {/* Bottom Section: Reviews & Details */}
        <div className="lg:px-8 grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16 pb-8 lg:pb-12">
          {/* Left Column: Rating Summary & Tabs */}
          <div className="space-y-6 lg:space-y-8">
             <div className="flex items-center gap-4 sm:gap-8 border-b border-gray-200 overflow-x-auto whitespace-nowrap min-w-0 pr-4 pb-1">
               {['Rating & Reviews', 'Description'].map(tab => (
                 <button
                   key={tab}
                   onClick={() => setActiveTab(tab)}
                   className={`pb-3 text-sm sm:text-base font-bold transition-all relative ${
                     activeTab === tab 
                     ? 'text-text-primary' 
                     : 'text-text-secondary hover:text-text-primary'
                   }`}
                 >
                   {tab}
                   {activeTab === tab && (
                     <span className="absolute bottom-0 left-0 w-full h-0.5 bg-text-primary rounded-t-full"></span>
                   )}
                 </button>
               ))}
             </div>

             {activeTab === 'Rating & Reviews' && (
               <div className="flex flex-col gap-6">
                 <div>
                   <div className="flex items-end gap-2 mb-1">
                     <span className="text-4xl font-black text-text-primary">4.5</span>
                     <span className="text-sm font-bold text-text-secondary pb-1">out of 5</span>
                   </div>
                   <div className="flex items-center gap-1 mb-2">
                     {[1,2,3,4].map(star => <Star key={star} size={16} className="fill-[#fbbf24] text-[#fbbf24]" />)}
                     <Star size={16} className="fill-gray-200 text-gray-200" />
                   </div>
                   <span className="text-xs font-medium text-text-secondary tracking-wide">(245 Review)</span>
                 </div>

                 <div className="space-y-3">
                   {[
                     { stars: 5, pct: '70%', val: '70' },
                     { stars: 4, pct: '20%', val: '20' },
                     { stars: 3, pct: '5%', val: '5' },
                     { stars: 2, pct: '3%', val: '3' },
                     { stars: 1, pct: '2%', val: '2' },
                   ].map((bar) => (
                     <div key={bar.stars} className="flex items-center gap-4">
                       <span className="text-xs font-bold text-text-secondary w-10">{bar.stars} Star</span>
                       <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#fbbf24] rounded-full" style={{ width: bar.pct }}></div>
                       </div>
                     </div>
                   ))}
                 </div>

                 <div className="pt-6 border-t border-gray-100">
                    <h4 className="font-bold text-text-primary text-lg mb-2">Review this product</h4>
                    <p className="text-xs font-medium text-text-secondary mb-4">Share your thoughts with other customers</p>
                    <button 
                      onClick={() => setIsWritingReview(!isWritingReview)}
                      className="w-full py-3 border-2 border-text-primary text-text-primary font-bold rounded-full hover:bg-gray-50 transition-colors text-sm"
                    >
                      {isWritingReview ? "Cancel Review" : "Write a customer review"}
                    </button>
                    
                    {isWritingReview && (
                      <div className="mt-4 space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div>
                          <p className="text-sm font-bold text-gray-700 mb-2">Rating</p>
                          <div className="flex items-center gap-1 cursor-pointer">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                onClick={() => setNewRating(star)}
                                size={24}
                                className={star <= newRating ? "fill-[#fbbf24] text-[#fbbf24]" : "fill-gray-200 text-gray-200"}
                              />
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-700 mb-2">Your Review</p>
                          <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            rows={4}
                            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white resize-none shadow-sm"
                            placeholder="What did you like or dislike?"
                          />
                        </div>
                        <button
                          onClick={submitReview}
                          disabled={submittingReview}
                          className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors text-sm shadow-sm disabled:opacity-50"
                        >
                          {submittingReview ? "Submitting..." : "Submit Review"}
                        </button>
                      </div>
                    )}
                 </div>
               </div>
             )}
          </div>

          {/* Right Column: Review List */}
          {activeTab === 'Rating & Reviews' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-6">
                 {reviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                       <Star size={40} className="mx-auto mb-3 text-gray-300" />
                       <p className="font-medium">No reviews yet.</p>
                       <p className="text-sm">Be the first to review this product!</p>
                    </div>
                 ) : (
                   reviews.map((review: any) => (
                     <div key={review.id} className="border-b border-gray-100 pb-6 space-y-3">
                       <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500 relative">
                             {review.profiles?.full_name?.charAt(0) || "U"}
                           </div>
                           <div>
                             <p className="text-sm font-bold text-text-primary">{review.profiles?.full_name || "Anonymous User"}</p>
                             <p className="text-[10px] font-medium text-text-secondary uppercase tracking-wider">Certified Buyer</p>
                           </div>
                         </div>
                         <span className="text-xs font-medium text-text-secondary">
                           {new Date(review.created_at).toLocaleDateString()}
                         </span>
                       </div>
                       
                       <p className="text-xs font-medium text-text-secondary leading-relaxed opacity-90 break-words">
                         {review.comment}
                       </p>
                       <div className="flex items-center gap-1">
                         {[...Array(5)].map((_, i) => (
                           <Star key={i} size={12} className={i < review.rating ? "fill-[#fbbf24] text-[#fbbf24]" : "fill-gray-200 text-gray-200"} />
                         ))}
                         <span className="text-xs font-bold ml-1 text-text-secondary">{review.rating}.0</span>
                       </div>
                     </div>
                   ))
                 )}
                 {/* Removing mock reviews for live DB usage */}
              </div>
            </div>
          )}

          {activeTab === 'Description' && (
             <div className="text-sm font-medium text-text-secondary leading-relaxed space-y-4">
                <p>{product.description}</p>
                <p>Enjoy the authentic taste of freshly picked produce, grown with care to ensure the highest standards of quality. These are perfectly suited for your daily diet or quick snacks, providing a healthy burst of natural vitamins.</p>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}