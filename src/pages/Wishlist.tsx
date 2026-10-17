import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'
import { useWishlist } from '../stores/WishlistContext'
import { useAuth } from '../stores/AuthContext'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { Heart } from 'lucide-react'

export default function Wishlist() {
  const { wishlistIds } = useWishlist()
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (wishlistIds.size === 0) { setProducts([]); setLoading(false); return }
    supabase.from('products').select('*').in('id', [...wishlistIds]).eq('is_active', true).then(({ data }) => {
      setProducts((data ?? []) as Product[])
      setLoading(false)
    })
  }, [wishlistIds])

  return (
    <div className="container-app py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">My Wishlist</h1>
      <p className="mt-1 text-sm text-gray-500">{products.length} item(s) saved</p>

      <div className="mt-8">
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : products.length === 0 ? (
          <EmptyState icon={Heart} title="Your wishlist is empty" description="Save items you love by clicking the heart icon" action={<Link to="/shop" className="btn-primary">Discover Products</Link>} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
