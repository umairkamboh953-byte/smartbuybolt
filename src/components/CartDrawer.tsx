import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, Trash2, ShoppingBag, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../stores/CartContext'
import { useWishlist } from '../stores/WishlistContext'
import { formatPKR } from '../lib/utils'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'

export default function CartDrawer() {
  const { items, isCartOpen, closeCart, updateQuantity, removeItem, subtotal } = useCart()
  const { toggleWishlist } = useWishlist()

  const moveToWishlist = async (item: typeof items[0]) => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('id', item.product_id)
      .maybeSingle()
    if (data) {
      toggleWishlist(data as Product)
      removeItem(item.product_id, item.color, item.size)
    }
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50"
            onClick={closeCart}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <ShoppingBag className="h-5 w-5 text-brand-600" />
                Shopping Cart
              </h2>
              <button onClick={closeCart} className="p-2 text-gray-500 hover:text-gray-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                  <ShoppingBag className="h-10 w-10 text-gray-300" />
                </div>
                <p className="text-center text-gray-500">Your cart is empty</p>
                <Link to="/shop" onClick={closeCart} className="btn-primary">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-3">
                    {items.map((item) => (
                      <motion.div
                        key={`${item.product_id}-${item.color}-${item.size}`}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex gap-3 rounded-2xl border border-gray-100 p-3"
                      >
                        <Link to={`/product/${item.slug}`} onClick={closeCart} className="shrink-0">
                          <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover" loading="lazy" />
                        </Link>
                        <div className="flex flex-1 flex-col">
                          <Link to={`/product/${item.slug}`} onClick={closeCart} className="text-sm font-semibold text-gray-900 hover:text-brand-600 line-clamp-1">
                            {item.name}
                          </Link>
                          {(item.color || item.size) && (
                            <p className="mt-0.5 text-xs text-gray-500">
                              {[item.color, item.size].filter(Boolean).join(' / ')}
                            </p>
                          )}
                          <p className="mt-1 text-sm font-bold text-brand-600">{formatPKR(item.price)}</p>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-full border border-gray-200">
                              <button
                                onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.color, item.size)}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.color, item.size)}
                                disabled={item.quantity >= item.max_stock}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => moveToWishlist(item)}
                                className="p-1.5 text-gray-400 hover:text-accent-500"
                                title="Move to wishlist"
                              >
                                <Heart className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => removeItem(item.product_id, item.color, item.size)}
                                className="p-1.5 text-gray-400 hover:text-error-500"
                                title="Remove"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm text-gray-600">Subtotal</span>
                    <span className="text-lg font-bold">{formatPKR(subtotal)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link to="/cart" onClick={closeCart} className="btn-secondary flex-1">
                      View Cart
                    </Link>
                    <Link to="/checkout" onClick={closeCart} className="btn-primary flex-1">
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
