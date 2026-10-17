import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import type { Product } from '../types'

interface WishlistContextValue {
  wishlistIds: Set<string>
  toggleWishlist: (product: Product) => void
  isInWishlist: (productId: string) => boolean
  loading: boolean
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined)

const LOCAL_KEY = 'smartbuy-wishlist'

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) {
      try {
        const stored = localStorage.getItem(LOCAL_KEY)
        if (stored) setWishlistIds(new Set(JSON.parse(stored)))
      } catch {
        // ignore
      }
      return
    }
    setLoading(true)
    supabase
      .from('wishlists')
      .select('product_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setWishlistIds(new Set(data.map((d) => d.product_id)))
        setLoading(false)
      })
  }, [user])

  useEffect(() => {
    if (!user) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify([...wishlistIds]))
    }
  }, [wishlistIds, user])

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistIds((prev) => {
        const next = new Set(prev)
        if (next.has(product.id)) {
          next.delete(product.id)
        } else {
          next.add(product.id)
        }
        if (user) {
          if (next.has(product.id)) {
            supabase.from('wishlists').insert({ user_id: user.id, product_id: product.id }).then(() => {})
          } else {
            supabase
              .from('wishlists')
              .delete()
              .eq('user_id', user.id)
              .eq('product_id', product.id)
              .then(() => {})
          }
        }
        return next
      })
    },
    [user]
  )

  const isInWishlist = useCallback((productId: string) => wishlistIds.has(productId), [wishlistIds])

  return (
    <WishlistContext.Provider value={{ wishlistIds, toggleWishlist, isInWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
