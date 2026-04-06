'use client'
import { Search, X } from 'lucide-react'
import { forwardRef, InputHTMLAttributes, useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Product, useStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export const SearchBar = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    const products = useStore(state => state.products)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<Product[]>([])
    const [isOpen, setIsOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const router = useRouter()

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false)
        }
      }
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    useEffect(() => {
      if (query.trim()) {
        const filtered = products.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) || 
          p.category.toLowerCase().includes(query.toLowerCase())
        )
        setResults(filtered)
        setIsOpen(true)
      } else {
        setResults([])
        setIsOpen(false)
      }
    }, [query])

    const handleProductClick = (id: string) => {
      setIsOpen(false)
      setQuery('')
      router.push(`/product/${id}`)
    }

    return (
      <div ref={containerRef} className={cn("relative flex items-center w-full z-50", className)}>
        <Search className="absolute left-3 h-5 w-5 text-text-secondary" />
        <input
          ref={ref}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (query.trim()) setIsOpen(true) }}
          className="peer h-12 w-full rounded-2xl border-none outline-none border-border bg-gray-100 pl-10 pr-10 text-sm font-normal text-text-primary placeholder:text-text-secondary focus-visible:ring-1 focus-visible:ring-primary focus:bg-white transition-colors shadow-inner"
          placeholder="Search groceries..."
          {...props}
        />
        {query && (
          <button 
            type="button"
            onClick={() => {
              setQuery('')
              setIsOpen(false)
            }}
            className="absolute right-3 p-1.5 rounded-full hover:bg-gray-200 text-text-secondary transition-colors"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        )}

        {isOpen && results.length > 0 && (
          <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden py-3 max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="px-4 pb-2 text-xs font-black text-text-secondary uppercase tracking-widest bg-white">Products matching "{query}"</div>
            {results.map((product) => (
              <button
                key={product.id}
                onClick={() => handleProductClick(product.id)}
                className="w-full flex items-center gap-4 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left group"
              >
                <div className="w-12 h-12 bg-gray-50 rounded-xl overflow-hidden shrink-0 relative group-hover:scale-105 transition-transform">
                  <Image src={product.imageUrl} alt={product.name} fill className="object-cover" sizes="48px" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-[15px] font-bold text-text-primary truncate leading-tight group-hover:text-primary transition-colors">{product.name}</h4>
                  <p className="text-xs font-semibold text-text-secondary mt-0.5">{product.category}</p>
                </div>
                <div className="text-[15px] font-black text-primary">
                  ₹{product.price.toFixed(2)}
                </div>
              </button>
            ))}
          </div>
        )}
        
        {isOpen && query && results.length === 0 && (
          <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-gray-100 p-8 text-center animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
               <Search className="h-8 w-8 text-gray-300" />
            </div>
            <p className="text-base font-bold text-text-primary">No products found</p>
            <p className="text-sm font-medium text-text-secondary mt-1">Try searching for &quot;Apple&quot; or &quot;Bread&quot;</p>
          </div>
        )}
      </div>
    )
  }
)
SearchBar.displayName = 'SearchBar'