'use client'

import { useMemo, useState } from 'react'
import { ChevronDown, QrCode, Search, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BookCover } from '@/components/shelf/book-cover'
import { BorrowDialog } from '@/components/shelf/borrow-dialog'
import { CategoryBadge, StatusPill } from '@/components/shelf/pills'
import { QrStickerDialog } from '@/components/shelf/qr-sticker-dialog'
import { ReturnDialog } from '@/components/shelf/return-dialog'
import { useLibrary } from '@/components/shelf/library-provider'
import { gradeInBand, type Book, type GradeBand } from '@/lib/library-data'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'Storybook' | 'Textbook' | 'available'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'Storybook', label: 'Storybooks' },
  { value: 'Textbook', label: 'Textbooks' },
  { value: 'available', label: 'Available Only' },
]

const GRADES: { value: GradeBand; label: string }[] = [
  { value: 'all', label: 'All Grades' },
  { value: '1-4', label: 'Class 1–4' },
  { value: '5-8', label: 'Class 5–8' },
  { value: '9-12', label: 'Class 9–12' },
]

export function BrowseView() {
  const { books } = useLibrary()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [grade, setGrade] = useState<GradeBand>('all')
  const [qrBookId, setQrBookId] = useState<string | null>(null)
  const [actionBookId, setActionBookId] = useState<{ id: string; mode: 'borrow' | 'return' } | null>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return books.filter((book) => {
      if (q && ![book.title, book.author, book.subject].some((field) => field.toLowerCase().includes(q))) return false
      if (filter === 'available' && book.status !== 'Available') return false
      if ((filter === 'Storybook' || filter === 'Textbook') && book.category !== filter) return false
      return gradeInBand(book.grade, grade)
    })
  }, [books, query, filter, grade])

  const byId = (id: string | undefined) => books.find((b) => b.id === id) ?? null
  const availableCount = books.filter((b) => b.status === 'Available').length

  return (
    <section aria-labelledby="browse-heading" className="flex flex-col gap-6">
      <div className="rounded-3xl bg-primary px-5 py-6 text-primary-foreground sm:px-8 sm:py-8">
        <h1 id="browse-heading" className="font-heading text-3xl font-semibold text-balance sm:text-4xl">
          Find your next read, right downstairs.
        </h1>
        <p className="mt-2 max-w-xl text-base text-primary-foreground/80 sm:text-lg">
          {availableCount} books are on the clubhouse shelf today — storybooks, NCERT textbooks and more, all free to
          borrow.
        </p>
        <label htmlFor="catalog-search" className="sr-only">
          Search catalog
        </label>
        <div className="mt-5 flex h-14 items-center gap-3 rounded-2xl bg-white px-4 text-foreground shadow-sm focus-within:ring-4 focus-within:ring-textbook/40">
          <Search className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by book title, author, or subject..."
            className="h-full w-full bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-lg"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter books"
          className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'h-12 shrink-0 rounded-full border-2 px-5 text-sm font-bold whitespace-nowrap transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/30',
                filter === f.value
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-white text-foreground hover:border-primary/40',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <label htmlFor="grade-filter" className="sr-only">
            Grade level
          </label>
          <select
            id="grade-filter"
            value={grade}
            onChange={(e) => setGrade(e.target.value as GradeBand)}
            className="h-12 w-full appearance-none rounded-2xl border-2 border-border bg-white pr-11 pl-4 text-sm font-bold text-foreground outline-none focus-visible:border-primary sm:w-48"
          >
            {GRADES.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </div>

      <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
        Showing {results.length} of {books.length} books
      </p>

      {results.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-border bg-white px-6 py-14 text-center">
          <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-heading text-xl font-semibold">No books match that search</p>
          <Button
            variant="outline"
            className="h-12 rounded-2xl px-5 text-base font-bold"
            onClick={() => {
              setQuery('')
              setFilter('all')
              setGrade('all')
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {results.map((book) => (
            <li key={book.id}>
              <BookCard
                book={book}
                onShowQr={() => setQrBookId(book.id)}
                onAction={() =>
                  setActionBookId({ id: book.id, mode: book.status === 'Available' ? 'borrow' : 'return' })
                }
              />
            </li>
          ))}
        </ul>
      )}

      <QrStickerDialog book={byId(qrBookId ?? undefined)} onClose={() => setQrBookId(null)} />
      <BorrowDialog
        book={actionBookId?.mode === 'borrow' ? byId(actionBookId.id) : null}
        onClose={() => setActionBookId(null)}
      />
      <ReturnDialog
        book={actionBookId?.mode === 'return' ? byId(actionBookId.id) : null}
        onClose={() => setActionBookId(null)}
      />
    </section>
  )
}

function BookCard({ book, onShowQr, onAction }: { book: Book; onShowQr: () => void; onAction: () => void }) {
  const available = book.status === 'Available'
  return (
    <article className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs transition-shadow hover:shadow-md sm:p-4">
      <div className="relative">
        <BookCover book={book} />
        <button
          type="button"
          onClick={onShowQr}
          aria-label={`View QR sticker for ${book.title}`}
          className="absolute top-2 right-2 flex size-12 items-center justify-center rounded-2xl bg-white/95 text-primary shadow-sm outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <QrCode className="size-6" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <StatusPill status={book.status} className="self-start" />
        <h2 className="text-base leading-snug font-extrabold text-foreground line-clamp-2 sm:text-lg">{book.title}</h2>
        <p className="text-sm text-muted-foreground">{book.author}</p>
        <CategoryBadge book={book} />
        <p className="mt-auto pt-1 text-xs font-semibold text-muted-foreground">Donated by {book.flat}</p>
      </div>
      <Button
        variant={available ? 'default' : 'outline'}
        className="h-12 w-full rounded-2xl text-sm font-bold sm:text-base"
        onClick={onAction}
      >
        {available ? 'Borrow' : 'Return'}
      </Button>
    </article>
  )
}
