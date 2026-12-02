'use client'

import { useState } from 'react'
import { BookOpen, Barcode, CheckCircle2, GraduationCap, Printer, ScanBarcode, Sparkles, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { QrSticker } from '@/components/shelf/qr-sticker'
import { useLibrary } from '@/components/shelf/library-provider'
import { ISBN_LOOKUP, type Book, type Category } from '@/lib/library-data'
import { cn } from '@/lib/utils'

const EMPTY_FORM = {
  isbn: '',
  title: '',
  author: '',
  category: 'Storybook' as Category,
  grade: 0,
  subject: '',
  donor: '',
  flat: '',
}

const fieldClass = 'h-12 rounded-2xl border-2 border-input bg-white px-4 text-base focus-visible:border-primary'

export function DonateView() {
  const { addBook } = useLibrary()
  const [form, setForm] = useState(EMPTY_FORM)
  const [isbnMessage, setIsbnMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<Book | null>(null)
  // Auto-fill from Open Library API
const handleIsbnLookup = async (isbn: string) => {
  const cleanIsbn = isbn.replace(/[^0-9X]/gi, '');
  const res = await fetch(`https://openlibrary.org{cleanIsbn}&format=json&jscmd=data`);
  const data = await res.json();
  const bookInfo = data[`ISBN:${cleanIsbn}`];
  
  if (bookInfo) {
    setForm((prev) => ({
  ...prev,
  title: bookInfo.title || prev.title,
  author: bookInfo.authors?.[0]?.name || prev.author,
}));
  } else {
    alert('Book not found via ISBN—please enter the title manually.');
  }
};

// Save new book to Supabase
const handleDonateSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const newBook = await addBook({
    isbn: form.isbn,
    title: form.title,
    author: form.author,
    category: form.category,
    grade: form.grade,
    subject: form.subject,
    donor: form.donor,
    flat: form.flat,
  });
  if (newBook) {
    setCreated(newBook);
    setForm(EMPTY_FORM);
  }
};
  

  const update = <K extends keyof typeof EMPTY_FORM>(key: K, value: (typeof EMPTY_FORM)[K]) => {
    setError(null)
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const autoFill = (isbn: string) => {
    const match = ISBN_LOOKUP[isbn.replace(/\D/g, '')]
    if (!match) {
      setIsbnMessage({ tone: 'error', text: 'No match found for this ISBN. Please fill the details by hand.' })
      return
    }
    setForm((prev) => ({
      ...prev,
      isbn,
      title: match.title,
      author: match.author,
      category: match.category,
      grade: match.grade ?? 0,
      subject: match.subject,
    }))
    setIsbnMessage({ tone: 'ok', text: `Found “${match.title}”. Details filled in below.` })
  }

  const simulateIsbnScan = () => {
    const isbns = Object.keys(ISBN_LOOKUP)
    const isbn = isbns[Math.floor(Math.random() * isbns.length)]
    setForm((prev) => ({ ...prev, isbn }))
    autoFill(isbn)
  }

  if (created) {
    return (
      <section aria-labelledby="donate-done" className="mx-auto flex w-full max-w-xl flex-col gap-5">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card p-6 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-available-soft text-available">
            <CheckCircle2 className="size-9" aria-hidden="true" />
          </span>
          <h1 id="donate-done" className="font-heading text-3xl font-semibold">
            Thank you, {created.donor.split(' ')[0]}!
          </h1>
          <p className="text-base text-muted-foreground">
            <strong className="text-foreground">{created.title}</strong> is now on the shelf. Print this sticker and paste
            it inside the front cover.
          </p>
        </div>
        <QrSticker book={created} className="max-w-sm shadow-sm" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Button className="h-14 rounded-2xl text-base font-bold" onClick={() => window.print()}>
            <Printer className="size-5" aria-hidden="true" />
            Print Sticker
          </Button>
          <Button
            variant="outline"
            className="h-14 rounded-2xl border-2 text-base font-bold"
            onClick={() => {
              setCreated(null)
              setForm((prev) => ({ ...EMPTY_FORM, donor: prev.donor, flat: prev.flat }))
              setIsbnMessage(null)
            }}
          >
            Donate Another Book
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="donate-heading" className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="text-center">
        <h1 id="donate-heading" className="font-heading text-3xl font-semibold sm:text-4xl">
          Donate a Book
        </h1>
        <p className="mt-2 text-base text-muted-foreground sm:text-lg">
          Outgrown a textbook or a favourite story? Pass it on to the next reader.
        </p>
      </div>

      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.title.trim() || !form.author.trim() || !form.donor.trim() || !form.flat.trim()) {
            setError('Please fill in the book title, author, your name and flat number.')
            return
          }
          if (form.category === 'Textbook' && !form.grade) {
            setError('Please choose a grade level for this textbook.')
            return
          }
          setCreated(
            addBook({
              title: form.title.trim(),
              author: form.author.trim(),
              category: form.category,
              grade: form.grade || 1,
              subject: form.subject.trim() || (form.category === 'Textbook' ? 'General' : 'Stories'),
              donor: form.donor.trim(),
              flat: form.flat.trim(),
              isbn: form.isbn || undefined,
            }),
          )
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      >
        <StepCard step={1} title="Scan or type the ISBN" hint="Optional — the barcode on the back cover.">
          <Label htmlFor="isbn" className="sr-only">
            ISBN barcode
          </Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Barcode
                className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="isbn"
                inputMode="numeric"
                placeholder="978-81-7450-..."
                value={form.isbn}
                onChange={(e) => {
                  setIsbnMessage(null)
                  update('isbn', e.target.value.replace(/[^\d-]/g, ''))
                }}
                className={cn(fieldClass, 'pl-11 font-mono')}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              aria-label="Scan ISBN barcode"
              onClick={simulateIsbnScan}
              className="size-12 rounded-2xl border-2"
            >
              <ScanBarcode className="size-6 text-primary" aria-hidden="true" />
            </Button>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={form.isbn.replace(/\D/g, '').length < 10}
            onClick={() => autoFill(form.isbn)}
            className="h-12 w-full rounded-2xl text-base font-bold"
          >
            <Wand2 className="size-5" aria-hidden="true" />
            Auto-Fill Details
          </Button>
          {isbnMessage && (
            <p
              role="status"
              className={cn(
                'rounded-xl px-3 py-2 text-sm font-semibold',
                isbnMessage.tone === 'ok' ? 'bg-available-soft text-available' : 'bg-borrowed-soft text-borrowed',
              )}
            >
              {isbnMessage.text}
            </p>
          )}
          <p className="text-xs text-muted-foreground">Try 9780143333623 or tap the scan icon for a demo.</p>
        </StepCard>

        <StepCard step={2} title="Book details">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title" className="text-sm font-bold">
              Book Title
            </Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Panchatantra Stories"
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="author" className="text-sm font-bold">
              Author
            </Label>
            <Input
              id="author"
              value={form.author}
              onChange={(e) => update('author', e.target.value)}
              placeholder="e.g. Ruskin Bond or NCERT"
              className={fieldClass}
            />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-bold">Category</legend>
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1.5">
              {(
                [
                  { value: 'Storybook', icon: BookOpen },
                  { value: 'Textbook', icon: GraduationCap },
                ] as const
              ).map(({ value, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={form.category === value}
                  onClick={() => update('category', value)}
                  className={cn(
                    'flex h-12 items-center justify-center gap-2 rounded-xl text-base font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/30',
                    form.category === value
                      ? value === 'Textbook'
                        ? 'bg-textbook text-white shadow-sm'
                        : 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {value}
                </button>
              ))}
            </div>
          </fieldset>

          {form.category === 'Textbook' && (
            <fieldset>
              <legend className="mb-2 text-sm font-bold">Grade Level</legend>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={form.grade === g}
                    aria-label={`Class ${g}`}
                    onClick={() => update('grade', g)}
                    className={cn(
                      'h-12 rounded-xl border-2 text-base font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/30',
                      form.grade === g
                        ? 'border-textbook bg-textbook-soft text-accent-foreground'
                        : 'border-border bg-white text-foreground hover:border-textbook/50',
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </StepCard>

        <StepCard step={3} title="Who is donating?">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="donor" className="text-sm font-bold">
                Donor Name
              </Label>
              <Input
                id="donor"
                autoComplete="name"
                value={form.donor}
                onChange={(e) => update('donor', e.target.value)}
                placeholder="e.g. Mrs. Sharma"
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="flat" className="text-sm font-bold">
                Flat / House Number
              </Label>
              <Input
                id="flat"
                value={form.flat}
                onChange={(e) => update('flat', e.target.value)}
                placeholder="e.g. Flat 302"
                className={fieldClass}
              />
            </div>
          </div>
        </StepCard>

        {error && (
          <p role="alert" className="rounded-2xl bg-overdue-soft px-4 py-3 text-sm font-semibold text-overdue">
            {error}
          </p>
        )}

        <Button type="submit" className="h-14 w-full rounded-2xl text-lg font-bold">
          <Sparkles className="size-5" aria-hidden="true" />
          Add Book &amp; Generate QR Sticker
        </Button>
      </form>
    </section>
  )
}

function StepCard({
  step,
  title,
  hint,
  children,
}: {
  step: number
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
          {step}
        </span>
        <div>
          <h2 className="text-lg font-extrabold">{title}</h2>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}
