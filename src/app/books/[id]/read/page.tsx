import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import PDFViewer from '@/components/reader/PDFViewer'

interface ReadPageProps {
  params: { id: string }
}

export default async function BookReaderPage({ params }: ReadPageProps) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userRole = (session?.user as any)?.role

  const book = await prisma.book.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      title: true,
      author: true,
      isFree: true,
      pdfFile: true,
      allowDownload: true,
      pages: true,
      isPublished: true,
    },
  })

  if (!book || !book.isPublished || !book.pdfFile) {
    redirect('/books')
  }

  // Access check
  let hasAccess = false

  if (userRole === 'admin' || book.isFree) {
    hasAccess = true
  } else if (userId) {
    const purchase = await prisma.orderItem.findFirst({
      where: {
        bookId: book.id,
        order: { userId, status: 'paid' },
      },
    })
    const inLibrary = await prisma.libraryItem.findUnique({
      where: { userId_bookId: { userId, bookId: book.id } },
    })
    if (purchase || inLibrary) {
      hasAccess = true
    }
  }

  if (!hasAccess) {
    redirect(`/books/${book.id}?error=unauthorized`)
  }

  // Get last read page if available
  let lastPage = 1
  if (userId) {
    const history = await prisma.readingHistory.findUnique({
      where: { userId_bookId: { userId, bookId: book.id } },
    })
    if (history) {
      lastPage = history.currentPage
    }
  }

  // Increment read count
  await prisma.book.update({
    where: { id: book.id },
    data: { readCount: { increment: 1 } },
  }).catch(() => {})

  return (
    <div className="min-h-screen bg-dark p-2 sm:p-4">
      <PDFViewer
        bookId={book.id}
        title={book.title}
        author={book.author}
        pdfUrl={book.pdfFile}
        initialPage={lastPage}
        totalPages={book.pages || 1}
        allowDownload={book.allowDownload}
      />
    </div>
  )
}
