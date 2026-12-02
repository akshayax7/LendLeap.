'use client'

import { useState } from 'react'
import { CheckCircle2, Sparkles, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { BookCover } from '@/components/shelf/book-cover'
import { StatusPill } from '@/components/shelf/pills'
import { modalClassName } from '@/components/shelf/qr-sticker-dialog'
import { RETURN_TRUST_POINTS, useLibrary } from '@/components/shelf/library-provider'
import { formatDate, todayIso, type Book, type LedgerEntry } from '@/lib/library-data'

export function ReturnDialog({ book, onClose }: { book: Book | null; onClose: () => void }) {
  return (
    <Dialog open={book !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={modalClassName}>
        {book && <ReturnPanel key={book.id} book={book} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function ReturnPanel({ book, onClose }: { book: Book; onClose: () => void }) {
  const { activeLoanFor, returnBook } = useLibrary()
  const [completedLoan, setCompletedLoan] = useState<LedgerEntry | null>(null)
  const loan = completedLoan ?? activeLoanFor(book.id)

  if (completedLoan) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-available-soft text-available">
          <CheckCircle2 className="size-9" aria-hidden="true" />
        </div>
        <DialogTitle className="font-heading text-2xl">Thank you for returning!</DialogTitle>
        <DialogDescription className="text-base">
          <strong className="text-foreground">{book.title}</strong> is back on the shelf.{' '}
          {completedLoan.borrowerName.split(' ')[0]} earned{' '}
          <strong className="text-textbook">+{RETURN_TRUST_POINTS} Trust Points</strong>.
        </DialogDescription>
        <Button className="h-12 w-full rounded-2xl text-base font-bold" onClick={onClose}>
          Done
        </Button>
      </div>
    )
  }

  const overdue = loan ? loan.dueOn < todayIso() : false

  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="font-heading text-2xl">Return this book</DialogTitle>
        <DialogDescription className="text-base">Place the book back on the shelf after confirming.</DialogDescription>
      </DialogHeader>

      <div className="flex gap-4 rounded-2xl border border-border bg-muted/50 p-3">
        <BookCover book={book} className="w-20 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="font-heading text-lg leading-snug font-semibold">{book.title}</p>
          <p className="text-sm text-muted-foreground">{book.author}</p>
          <StatusPill status={overdue ? 'Overdue' : 'Borrowed'} />
        </div>
      </div>

      {loan && (
        <dl className="grid grid-cols-2 gap-3">
          <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-border p-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
              <User className="size-5" aria-hidden="true" />
            </span>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Borrowed by</dt>
              <dd className="text-base font-bold">
                {loan.borrowerName} <span className="font-medium text-muted-foreground">· {loan.flat}</span>
              </dd>
            </div>
          </div>
          <div className="rounded-2xl border border-border p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Borrowed on</dt>
            <dd className="text-base font-bold">{formatDate(loan.borrowedOn)}</dd>
          </div>
          <div className={overdue ? 'rounded-2xl bg-overdue-soft p-3 text-overdue' : 'rounded-2xl bg-accent p-3 text-accent-foreground'}>
            <dt className="text-xs font-semibold uppercase tracking-wide">Due date</dt>
            <dd className="text-base font-bold">{formatDate(loan.dueOn)}</dd>
          </div>
        </dl>
      )}

      <div className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-textbook/50 bg-textbook-soft px-4 py-3 text-base font-bold text-accent-foreground">
        <Sparkles className="size-5 text-textbook" aria-hidden="true" />+{RETURN_TRUST_POINTS} Trust Points on return
      </div>

      <Button
        className="h-14 w-full rounded-2xl text-lg font-bold"
        onClick={() => {
          if (!loan) return
          setCompletedLoan(loan)
          returnBook(book.id)
        }}
      >
        Confirm One-Tap Return
      </Button>
    </div>
  )
}
