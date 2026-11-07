'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Message {
  id: string
  name: string
  email: string
  subject: string
  message: string
  reply: string | null
  repliedAt: Date | string | null
  isRead: boolean
  createdAt: Date | string
}

export default function MessagesManager({ initialMessages }: { initialMessages: Message[] }) {
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [replyText, setReplyText] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)

  const toggleReadStatus = async (msg: Message) => {
    try {
      const res = await fetch(`/api/contact/${msg.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !msg.isRead }),
      })

      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
        )
        if (selectedMessage?.id === msg.id) {
          setSelectedMessage({ ...selectedMessage, isRead: !msg.isRead })
        }
        toast.success(!msg.isRead ? 'تم تحديد الرسالة كمقروءة' : 'تم تحديد الرسالة كغير مقروءة')
        router.refresh()
      }
    } catch {
      toast.error('حدث خطأ أثناء التحديث')
    }
  }

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMessage || !replyText.trim()) {
      toast.error('يرجى كتابة نص الرد')
      return
    }

    setIsSubmittingReply(true)
    try {
      const res = await fetch(`/api/contact/${selectedMessage.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: replyText.trim() }),
      })

      const data = await res.json()
      if (data.success) {
        const updatedMsg = {
          ...selectedMessage,
          reply: replyText.trim(),
          repliedAt: new Date(),
          isRead: true,
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === selectedMessage.id ? updatedMsg : m))
        )
        setSelectedMessage(updatedMsg)
        toast.success('تم إرسال الرد بنجاح وهيظهر للمستخدم على الموقع فوراً!')
        router.refresh()
      } else {
        toast.error(data.error || 'فشل إرسال الرد')
      }
    } catch {
      toast.error('حدث خطأ في الاتصال')
    } finally {
      setIsSubmittingReply(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return

    try {
      const res = await fetch(`/api/contact/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id))
        if (selectedMessage?.id === id) {
          setSelectedMessage(null)
          setReplyText('')
        }
        toast.success('تم حذف الرسالة بنجاح')
        router.refresh()
      }
    } catch {
      toast.error('فشل في حذف الرسالة')
    }
  }

  const handleSelectMessage = (msg: Message) => {
    setSelectedMessage(msg)
    setReplyText(msg.reply || '')
    if (!msg.isRead) {
      toggleReadStatus(msg)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Messages List */}
      <div className="lg:col-span-5 space-y-3">
        {messages.length === 0 ? (
          <div className="glass p-12 rounded-3xl border border-white/5 text-center text-xs text-gray-400">
            <span className="text-4xl mb-2 block">📭</span>
            لا توجد أي رسائل واردة حالياً.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => handleSelectMessage(msg)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                selectedMessage?.id === msg.id
                  ? 'bg-primary/20 border-primary/40 shadow-purple'
                  : 'glass border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  {!msg.isRead && (
                    <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                  )}
                  <h3 className="font-bold text-white text-xs line-clamp-1">{msg.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  {msg.reply && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      تم الرد ✓
                    </span>
                  )}
                  <span className="text-[10px] text-gray-400">{formatDate(msg.createdAt)}</span>
                </div>
              </div>
              <p className="text-primary-300 font-medium text-xs mb-1 line-clamp-1">{msg.subject}</p>
              <p className="text-gray-400 text-[11px] line-clamp-2">{msg.message}</p>
            </div>
          ))
        )}
      </div>

      {/* Message Details Preview & Reply Box */}
      <div className="lg:col-span-7">
        {selectedMessage ? (
          <div className="glass p-6 sm:p-8 rounded-3xl border border-white/5 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg font-black text-white mb-1">{selectedMessage.subject}</h2>
                <div className="text-xs text-gray-400 space-x-2 space-x-reverse">
                  <span>من: <b className="text-white">{selectedMessage.name}</b></span>
                  <span>•</span>
                  <span className="text-primary-300">{selectedMessage.email}</span>
                  <span>•</span>
                  <span>{formatDate(selectedMessage.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleReadStatus(selectedMessage)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-gray-300 transition-colors"
                >
                  {selectedMessage.isRead ? 'تحديد كغير مقروء 📩' : 'تحديد كمقروء ✅'}
                </button>
                <button
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs transition-colors"
                  title="حذف الرسالة"
                >
                  🗑️
                </button>
              </div>
            </div>

            {/* User message */}
            <div>
              <span className="text-xs text-gray-400 font-semibold block mb-2">رسالة المستخدم:</span>
              <div className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed p-4 bg-dark-50/70 rounded-2xl border border-white/5">
                {selectedMessage.message}
              </div>
            </div>

            {/* Previous reply status if exists */}
            {selectedMessage.reply && (
              <div className="p-4 bg-emerald-950/20 rounded-2xl border border-emerald-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-400">الرد الحالي المعروض للمستخدم:</span>
                  {selectedMessage.repliedAt && (
                    <span className="text-[10px] text-gray-400">
                      {formatDate(selectedMessage.repliedAt)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.reply}
                </p>
              </div>
            )}

            {/* Direct On-Site Reply Form */}
            <form onSubmit={handleSendReply} className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-white">
                {selectedMessage.reply ? 'تعديل الرد على الموقع:' : 'اكتب الرد الذي سيظهر للمستخدم في حسابه على الموقع:'}
              </label>
              <textarea
                rows={3}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="اكتب ردك هنا وسيظهر للمستخدم فوراً في صفحة رسائله على الموقع..."
                className="input-dark text-sm w-full"
              />
              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  disabled={isSubmittingReply}
                  className="btn-primary text-xs px-6 py-2.5 rounded-xl font-bold inline-flex items-center gap-2 shadow-purple disabled:opacity-50"
                >
                  <span>💬</span>
                  <span>{isSubmittingReply ? 'جاري الإرسال...' : selectedMessage.reply ? 'تحديث الرد على الموقع' : 'إرسال الرد على الموقع'}</span>
                </button>

                <span className="text-[11px] text-gray-500">
                  سيتمكن المستخدم من رؤية هذا الرد مباشرة في ملفه الشخصي وصفحة التواصل
                </span>
              </div>
            </form>
          </div>
        ) : (
          <div className="glass p-16 rounded-3xl border border-white/5 text-center text-xs text-gray-400 flex flex-col items-center justify-center min-h-[300px]">
            <span className="text-5xl mb-3 block opacity-60">📬</span>
            <p className="font-semibold text-gray-300 mb-1">اختر رسالة من القائمة لعرض تفاصيلها</p>
            <p className="text-gray-500 text-[11px]">يمكنك قراءة استفسارات المستخدمين والرد عليها مباشرة داخل الموقع.</p>
          </div>
        )}
      </div>
    </div>
  )
}
