'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'

interface CartItem {
  id: string
  title: string
  author: string
  cover: string | null
  price: number
}

interface CartState {
  items: CartItem[]
  total: number
}

type CartAction =
  | { type: 'ADD_ITEM'; item: CartItem }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; items: CartItem[] }

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const exists = state.items.find(i => i.id === action.item.id)
      if (exists) return state
      const items = [...state.items, action.item]
      return { items, total: items.reduce((s, i) => s + i.price, 0) }
    }
    case 'REMOVE_ITEM': {
      const items = state.items.filter(i => i.id !== action.id)
      return { items, total: items.reduce((s, i) => s + i.price, 0) }
    }
    case 'CLEAR_CART':
      return { items: [], total: 0 }
    case 'LOAD_CART': {
      const items = action.items
      return { items, total: items.reduce((s, i) => s + i.price, 0) }
    }
    default:
      return state
  }
}

const CartContext = createContext<{
  state: CartState
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  clearCart: () => void
  isInCart: (id: string) => boolean
} | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0 })

  useEffect(() => {
    const saved = localStorage.getItem('kotobk_cart')
    if (saved) {
      dispatch({ type: 'LOAD_CART', items: JSON.parse(saved) })
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('kotobk_cart', JSON.stringify(state.items))
  }, [state.items])

  const addItem = (item: CartItem) => dispatch({ type: 'ADD_ITEM', item })
  const removeItem = (id: string) => dispatch({ type: 'REMOVE_ITEM', id })
  const clearCart = () => dispatch({ type: 'CLEAR_CART' })
  const isInCart = (id: string) => state.items.some(i => i.id === id)

  return (
    <CartContext.Provider value={{ state, addItem, removeItem, clearCart, isInCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}
