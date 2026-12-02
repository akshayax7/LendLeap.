import { QRCodeSVG } from 'qrcode.react'
import { Library } from 'lucide-react'
import type { Book } from '@/lib/library-data'
import { cn } from '@/lib/utils'

export function QrSticker({ book, className }: { book: Book; className?: string }) {
  return (
    <div
      className={cn(
        'print-area mx-auto w-full max-w-xs rounded-2xl border-2 border-dashed border-primary/40 bg-white p-5 text-center',
        className,
      )}
    >
      <div className="flex items-center justify-center gap-2 text-primary">
        <Library className="size-5" aria-hidden="true" />
        <span className="font-heading text-lg font-semibold">LendLeap</span>
      </div>
      <p className="text-xs text-muted-foreground">Neighborhood Micro-Library</p>
      <div className="my-4 flex justify-center">
        <QRCodeSVG
          value={`LendLeap:${book.id}`}
          size={168}
          level="M"
          fgColor="#1b4332"
          bgColor="#ffffff"
          title={`QR code for ${book.title}, ID ${book.id}`}
        />
      </div>
      <p className="font-mono text-xl font-bold tracking-widest text-foreground">{book.id}</p>
      <p className="mt-1 line-clamp-2 text-sm font-semibold text-foreground">{book.title}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        Donated by {book.donor} · {book.flat}
      </p>
      <p className="mt-3 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-primary">
        Scan to borrow free · Return in 14 days
      </p>
    </div>
  )
}
