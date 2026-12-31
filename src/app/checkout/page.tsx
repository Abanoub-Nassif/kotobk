'use client'

import React, { useState } from 'react'
import MainLayout from '@/components/layout/MainLayout'
import { useCart } from '@/hooks/useCart'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'
import { CreditCard, Lock, ShoppingCart, Smartphone, Store } from 'lucide-react'

export default function CheckoutPage() {
  const { data: session, status } = useSession()
  const { state: cart, clearCart } = useCart()
  const router = useRouter()

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'fawry' | 'wallet'>('card')
  const [loading, setLoading] = useState(false)

  if (status === 'unauthenticated') {
    return (
      <MainLayout>
<div className="max-w-md mx-auto px-4 py-20 text-center">
<div className="glass p-8 rounded-3xl border border-black/[0.06]">
<Lock className="w-4 h-4" strokeWidth={1.75} />
<h2 className="text-xl font-bold text-ink mb-2">تسجيل الدخول مطلوب</h2>
<p className="text-ink-muted text-xs mb-6">يرجى تسجيل الدخول أو إنشاء حساب لإتمام عملية الشراء وحفظ الكتب في مكتبتك.</p>
<Link href="/auth/login?callbackUrl=/checkout" className="btn-primary w-full py-3 rounded-xl font-bold text-xs block">
              تسجيل الدخول الآن
            </Link>
</div>
</div>
</MainLayout>
    )
  }

  if (cart.items.length === 0) {
    return (
      <MainLayout>
<div className="max-w-md mx-auto px-4 py-20 text-center">
<div className="glass p-8 rounded-3xl border border-black/[0.06]">
<ShoppingCart className="w-4 h-4" strokeWidth={1.75} />
<h2 className="text-xl font-bold text-ink mb-2">سلتك فارغة</h2>
<p className="text-ink-muted text-xs mb-6">لا توجد كتب للشراء في سلة مشترياتك.</p>
<Link href="/books" className="btn-primary px-6 py-2.5 rounded-xl font-bold text-xs inline-block">
              تصفح الكتب
            </Link>
</div>
</div>
</MainLayout>
    )
  }

  const handleCheckout = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookIds: cart.items.map(i => i.id),
          paymentMethod,
        }),
      })

      const data = await res.json()

      if (data.success) {
        clearCart()
        toast.success(data.data.message || 'تمت عملية الشراء بنجاح!')
        router.push(`/payment/success?orderNumber=${data.data.orderNumber}`)
      } else {
        toast.error(data.error || 'حدث خطأ أثناء معالجة الدفع')
      }
    } catch {
      toast.error('فشل الاتصال بنظام الدفع')
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
<div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
<div className="mb-8">
<h1 className="text-3xl font-black text-ink mb-1">إتمام الشراء والدفع <CreditCard className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">اختر وسيلة الدفع المناسبة وأكمل طلبك بأمان تام</p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Payment Methods */}
          <div className="md:col-span-2 space-y-6">
<div className="glass p-6 rounded-3xl border border-black/[0.06]">
<h2 className="text-sm font-bold text-ink mb-4">اختر طريقة الدفع (مصر والعالم العربي):</h2>
<div className="space-y-3">
                {/* Credit Card */}
                <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'card' ? 'border-primary bg-primary/10 shadow-purple' : 'border-black/[0.06] hover:border-black/[0.08]'
                }`}>
<div className="flex items-center gap-3">
<input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="text-primary focus:ring-0"
                    />
<div>
<span className="text-ink font-bold text-xs block">بطاقة بنكية (فيزا / ماستركارد / ميزة)</span>
<span className="text-ink-muted text-[11px]">دفع فوري وآمن ومشفر بالكامل</span>
</div>
</div>
<CreditCard className="w-4 h-4" strokeWidth={1.75} />
</label>

                {/* Fawry */}
                <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'fawry' ? 'border-primary bg-primary/10 shadow-purple' : 'border-black/[0.06] hover:border-black/[0.08]'
                }`}>
<div className="flex items-center gap-3">
<input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'fawry'}
                      onChange={() => setPaymentMethod('fawry')}
                      className="text-primary focus:ring-0"
                    />
<div>
<span className="text-ink font-bold text-xs block">فوري Pay (كود دفع فوري)</span>
<span className="text-ink-muted text-[11px]">ادفع من أي نقطة فوري في مصر</span>
</div>
</div>
<Store className="w-4 h-4" strokeWidth={1.75} />
</label>

                {/* Mobile Wallet */}
                <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'wallet' ? 'border-primary bg-primary/10 shadow-purple' : 'border-black/[0.06] hover:border-black/[0.08]'
                }`}>
<div className="flex items-center gap-3">
<input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'wallet'}
                      onChange={() => setPaymentMethod('wallet')}
                      className="text-primary focus:ring-0"
                    />
<div>
<span className="text-ink font-bold text-xs block">المحافظ الإلكترونية (فودافون كاش، اتصالات، أورنج، وي)</span>
<span className="text-ink-muted text-[11px]">الدفع عبر رقم المحفظة في ثوانٍ</span>
</div>
</div>
<Smartphone className="w-4 h-4" strokeWidth={1.75} />
</label>
</div>
</div>

            {/* Buyer Info */}
            <div className="glass p-6 rounded-3xl border border-black/[0.06] text-xs text-ink-muted">
<span className="font-bold text-ink block mb-2">بيانات المشتري:</span>
<p>الاسم: {session?.user?.name}</p>
<p>البريد الإلكتروني: {session?.user?.email}</p>
<p className="text-ink-faint text-[11px] mt-2">ستتم إضافة الكتب تلقائياً لحسابك بعد إتمام العملية.</p>
</div>
</div>

          {/* Order Summary & Finalize */}
          <div className="glass p-6 rounded-3xl border border-primary/20 shadow-purple h-fit">
<h2 className="font-bold text-ink text-base mb-4 pb-3 border-b border-black/[0.06]">
              مراجعة الطلب
            </h2>
<div className="space-y-3 mb-6">
              {cart.items.map(item => (
                <div key={item.id} className="flex justify-between text-xs">
<span className="text-ink-muted line-clamp-1">{item.title}</span>
<span className="text-gold font-semibold shrink-0 mr-2">{formatPrice(item.price)}</span>
</div>
              ))}
            </div>
<div className="border-t border-black/[0.06] pt-3 mb-6">
<div className="flex justify-between font-bold text-sm text-ink">
<span>المبلغ الكلي</span>
<span className="text-gold">{formatPrice(cart.total)}</span>
</div>
</div>
<button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-gold w-full py-3.5 rounded-xl font-bold text-xs block text-center shadow-purple disabled:opacity-50"
            >
              {loading ? 'جاري التحقق والتأكيد...' : 'تأكيد الدفع وإتمام الطلب'}
            </button>
</div>
</div>
</div>
</MainLayout>
  )
}
