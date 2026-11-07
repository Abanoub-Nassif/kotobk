import { prisma } from '@/lib/prisma'
import MessagesManager from './MessagesManager'

export const dynamic = 'force-dynamic'

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  }).catch(() => [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">رسائل اتصل بنا 📬</h1>
          <p className="text-gray-400 text-xs">استفسارات ورسائل زوار وقراء الموقع الواردة من صفحة اتصل بنا</p>
        </div>
      </div>

      <MessagesManager initialMessages={messages} />
    </div>
  )
}
