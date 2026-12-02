'use client'

import { useState } from 'react'
import { CalendarClock, CheckCircle2, Info, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BookCover } from '@/components/shelf/book-cover'
import { CategoryBadge } from '@/components/shelf/pills'
import { PinInput } from '@/components/shelf/pin-input'
import { modalClassName } from '@/components/shelf/qr-sticker-dialog'
import { useLibrary } from '@/components/shelf/library-provider'
import { LOAN_DAYS, formatDate, isoDaysFromNow, type Book, type LedgerEntry } from '@/lib/library-data'

export function BorrowDialog({ book, onClose }: { book: Book | null; onClose: () => void }) {
  return (
    <Dialog open={book !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={modalClassName}>
        {book && <BorrowForm key={book.id} book={book} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function BorrowForm({ book, onClose }: { book: Book; onClose: () => void }) {
  const { verifyGuardian, borrowBook } = useLibrary()
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loan, setLoan] = useState<LedgerEntry | null>(null)
  const dueDate = isoDaysFromNow(LOAN_DAYS)
  const canSubmit = phone.length === 10 && pin.length === 4

  if (loan) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-available-soft text-available">
          <CheckCircle2 className="size-9" aria-hidden="true" />
        </div>
        <DialogTitle className="font-heading text-2xl">Happy reading, {loan.borrowerName.split(' ')[0]}!</DialogTitle>
        <DialogDescription className="text-base">
          <strong className="text-foreground">{book.title}</strong> is yours until{' '}
          <strong className="text-foreground">{formatDate(loan.dueOn)}</strong>. We&apos;ll keep it in the ledger.
        </DialogDescription>
        <Button className="h-12 w-full rounded-2xl text-base font-bold" onClick={onClose}>
          Done
        </Button>
      </div>
    )
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (!canSubmit) return
        const result = verifyGuardian(phone, pin)
        if (!result.member) {
          setError(result.error ?? 'Could not verify guardian.')
          return
        }
        setLoan(borrowBook(book.id, result.member.id))
      }}
    >
      <DialogHeader>
        <DialogTitle className="font-heading text-2xl">Borrow this book</DialogTitle>
        <DialogDescription className="text-base">A guardian confirms every loan. It&apos;s always free.</DialogDescription>
      </DialogHeader>

      <div className="flex gap-4 rounded-2xl border border-border bg-muted/50 p-3">
        <BookCover book={book} className="w-20 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="font-heading text-lg leading-snug font-semibold">{book.title}</p>
          <p className="text-sm text-muted-foreground">{book.author}</p>
          <CategoryBadge book={book} />
          <p className="font-mono text-xs text-muted-foreground">{book.id}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="borrow-phone" className="text-sm font-bold">
          Parent&apos;s Phone Number
        </Label>
        <div className="flex h-12 items-center gap-2 rounded-2xl border-2 border-input bg-white px-3 focus-within:border-primary">
          <Phone className="size-5 text-muted-foreground" aria-hidden="true" />
          <span className="text-base font-semibold text-muted-foreground">+91</span>
          <Input
            id="borrow-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            value={phone}
            onChange={(e) => {
              setError(null)
              setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
            }}
            className="h-full border-0 bg-transparent px-0 text-lg shadow-none focus-visible:ring-0"
          />
        </div>
      </div>

      <PinInput
        id="borrow-pin"
        label="4-Digit Guardian PIN"
        value={pin}
        invalid={Boolean(error)}
        onChange={(v) => {
          setError(null)
          setPin(v)
        }}
      />

      {error && (
        <p role="alert" className="rounded-xl bg-overdue-soft px-3 py-2 text-sm font-semibold text-overdue">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 rounded-2xl bg-accent px-4 py-3 text-accent-foreground">
        <CalendarClock className="size-6 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide">Return by ({LOAN_DAYS} days)</p>
          <p className="text-lg font-bold">{formatDate(dueDate)}</p>
        </div>
      </div>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Demo guardian: 9876543210 with PIN 1234
      </p>

      <Button type="submit" disabled={!canSubmit} className="h-14 w-full rounded-2xl text-lg font-bold">
        Confirm Borrow (Free)
      </Button>
    </form>
  )
}
