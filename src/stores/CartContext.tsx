import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import type { CartItem } from '../types'

const CART_KEY = 'smartbuy-cart'

interface CartContextValue {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productId: string, color?: string, size?: string) => void
  updateQuantity: (productId: string, quantity: number, color?: string, size?: string) => void
  clearCart: () => void
  totalItems: number
  subtotal: number
  isCartOpen: boolean
  openCart: () => void
  closeCart: () => void
  lastAddedItem: CartItem | null
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

function sameItem(a: CartItem, productId: string, color?: string, size?: string) {
  return a.product_id === productId && a.color === color && a.size === size
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_KEY)
      if (stored) setItems(JSON.parse(stored))
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items])

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => sameItem(i, item.product_id, item.color, item.size))
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(updated[idx].quantity + item.quantity, item.max_stock),
        }
        return updated
      }
      return [...prev, item]
    })
    setLastAddedItem(item)
    setIsCartOpen(true)
    setTimeout(() => setLastAddedItem(null), 2000)
  }, [])

  const removeItem = useCallback((productId: string, color?: string, size?: string) => {
    setItems((prev) => prev.filter((i) => !sameItem(i, productId, color, size)))
  }, [])

  const updateQuantity = useCallback((productId: string, quantity: number, color?: string, size?: string) => {
    setItems((prev) =>
      prev.map((i) =>
        sameItem(i, productId, color, size)
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.max_stock)) }
          : i
      )
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        lastAddedItem,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
