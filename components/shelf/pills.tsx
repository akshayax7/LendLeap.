import { cn } from '@/lib/utils'
import type { Book, BookStatus } from '@/lib/library-data'

export type LoanStatus = 'Active' | 'Returned' | 'Overdue'

const statusStyles: Record<BookStatus | LoanStatus, string> = {
  Available: 'bg-available-soft text-available',
  Borrowed: 'bg-borrowed-soft text-borrowed',
  Active: 'bg-secondary text-primary',
  Returned: 'bg-available-soft text-available',
  Overdue: 'bg-overdue-soft text-overdue',
}

export function StatusPill({ status, className }: { status: BookStatus | LoanStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold',
        statusStyles[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}

export function CategoryBadge({ book }: { book: Pick<Book, 'category' | 'grade'> }) {
  const isTextbook = book.category === 'Textbook'
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span
        className={cn(
          'rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide',
          isTextbook ? 'bg-textbook text-white' : 'bg-secondary text-primary',
        )}
      >
        {book.category}
      </span>
      <span className="rounded-md border border-border px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
        Class {book.grade}
        {isTextbook ? '' : '+'}
      </span>
    </span>
  )
}
