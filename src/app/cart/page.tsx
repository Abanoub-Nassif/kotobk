'use client'

import React from 'react'
import MainLayout from '@/components/layout/MainLayout'
import { useCart } from '@/hooks/useCart'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { formatPrice } from '@/lib/utils'

export default function CartPage() {
  const { state: cart, removeItem, clearCart } = useCart()

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-white mb-1">سلة المشتريات 🛒</h1>
            <p className="text-gray-400 text-xs">راجع الكتب التي ترغب بشرائها قبل إتمام الدفع</p>
          </div>
          {cart.items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              تفريغ السلة
            </button>
          )}
        </div>

        {cart.items.length === 0 ? (
          <div className="glass p-12 sm:p-16 rounded-3xl border border-white/5 text-center">
            <span className="text-6xl mb-4 block">🛒</span>
            <h2 className="text-xl font-bold text-white mb-2">سلتك فارغة</h2>
            <p className="text-gray-400 text-xs max-w-sm mx-auto mb-6">
              لم تقم بإضافة أي كتاب مدفوع إلى سلة المشتريات بعد.
            </p>
            <Link href="/books" className="btn-primary text-xs px-8 py-3.5 rounded-xl font-bold inline-block">
              استكشف الكتب الآن
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Items List */}
            <div className="md:col-span-2 space-y-4">
              {cart.items.map(item => (
                <div
                  key={item.id}
                  className="glass p-4 rounded-2xl border border-white/5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-20 rounded-xl overflow-hidden glass bg-dark-50 shrink-0">
                      {item.cover ? (
                        <ImageWithFallback
                          src={item.cover}
                          alt={item.title}
                          className="object-cover"
                          fallback={<span className="text-2xl">📘</span>}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">📘</div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm line-clamp-1 mb-1">{item.title}</h3>
                      <p className="text-gray-400 text-xs mb-1">{item.author}</p>
                      <span className="text-gold font-bold text-xs">{formatPrice(item.price)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors text-sm"
                    title="حذف من السلة"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="glass p-6 rounded-3xl border border-primary/20 shadow-purple h-fit">
              <h2 className="font-bold text-white text-base mb-4 pb-3 border-b border-white/5">
                ملخص الطلب
              </h2>

              <div className="space-y-2.5 text-xs text-gray-300 mb-6">
                <div className="flex justify-between">
                  <span>عدد الكتب</span>
                  <span>{cart.items.length}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-white pt-3 border-t border-white/5">
                  <span>المجموع الإجمالي</span>
                  <span className="text-gold">{formatPrice(cart.total)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="btn-gold w-full py-3.5 rounded-xl font-bold text-xs block text-center shadow-purple"
              >
                متابعة إتمام الشراء ←
              </Link>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
