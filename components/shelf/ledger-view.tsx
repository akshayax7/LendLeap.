'use client'

import { useMemo, useState } from 'react'
import { Medal, Search, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusPill, type LoanStatus } from '@/components/shelf/pills'
import { RegisterDialog } from '@/components/shelf/register-dialog'
import { useLibrary } from '@/components/shelf/library-provider'
import { formatDate, todayIso, type LedgerEntry } from '@/lib/library-data'
import { cn } from '@/lib/utils'

const MEDAL_STYLES = [
  'bg-textbook text-white',
  'bg-[#9ca3af] text-white',
  'bg-[#b4643c] text-white',
]

function loanStatus(entry: LedgerEntry, today: string): LoanStatus {
  if (entry.returnedOn) return 'Returned'
  return entry.dueOn < today ? 'Overdue' : 'Active'
}

const STATUS_FILTERS: ('All' | LoanStatus)[] = ['All', 'Active', 'Overdue', 'Returned']

export function LedgerView() {
  const { books, members, ledger } = useLibrary()
  const [registerOpen, setRegisterOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All')
  const today = todayIso()

  const donors = useMemo(() => {
    const counts = new Map<string, { name: string; flat: string; count: number }>()
    for (const book of books) {
      const key = `${book.donor}|${book.flat}`
      const current = counts.get(key) ?? { name: book.donor, flat: book.flat, count: 0 }
      current.count += 1
      counts.set(key, current)
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [books])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ledger
      .map((entry) => ({ entry, status: loanStatus(entry, today) }))
      .filter(({ entry, status }) => {
        if (statusFilter !== 'All' && status !== statusFilter) return false
        if (!q) return true
        return [entry.bookTitle, entry.borrowerName, entry.flat].some((f) => f.toLowerCase().includes(q))
      })
  }, [ledger, query, statusFilter, today])

  const counts = useMemo(() => {
    const result = { Active: 0, Overdue: 0, Returned: 0 }
    for (const entry of ledger) result[loanStatus(entry, today)] += 1
    return result
  }, [ledger, today])

  return (
    <section aria-labelledby="ledger-heading" className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 rounded-3xl bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h1 id="ledger-heading" className="font-heading text-3xl font-semibold sm:text-4xl">
            Community Ledger
          </h1>
          <p className="mt-1 text-base text-primary-foreground/80">
            {members.length} registered readers · {counts.Active} active loans · {counts.Overdue} overdue
          </p>
        </div>
        <Button
          onClick={() => setRegisterOpen(true)}
          className="h-14 rounded-2xl bg-textbook px-6 text-base font-bold text-white hover:bg-textbook/90"
        >
          <UserPlus className="size-5" aria-hidden="true" />
          Register New Reader / Guardian
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl font-semibold">Top Neighborhood Donors</h2>
        <ol className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {donors.slice(0, 6).map((donor, index) => (
            <li
              key={`${donor.name}-${donor.flat}`}
              className="flex min-w-56 shrink-0 snap-start items-center gap-3 rounded-2xl border border-border bg-card p-4"
            >
              <span
                className={cn(
                  'flex size-12 shrink-0 items-center justify-center rounded-full',
                  MEDAL_STYLES[index] ?? 'bg-secondary text-primary',
                )}
              >
                {index < 3 ? (
                  <Medal className="size-6" aria-label={['Gold', 'Silver', 'Bronze'][index] + ' medal'} />
                ) : (
                  <span className="text-base font-bold">#{index + 1}</span>
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-base font-extrabold">{donor.name}</p>
                <p className="text-sm text-muted-foreground">
                  {donor.flat} · <strong className="text-primary">{donor.count} books</strong>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-heading text-2xl font-semibold">Live Lending Ledger</h2>
          <div className="flex h-12 items-center gap-2 rounded-2xl border-2 border-border bg-white px-4 focus-within:border-primary sm:w-80">
            <Search className="size-5 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="ledger-search" className="sr-only">
              Search ledger
            </label>
            <input
              id="ledger-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search book, reader or flat..."
              className="h-full w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div role="group" aria-label="Filter by status" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                'h-12 shrink-0 rounded-full border-2 px-5 text-sm font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/30',
                statusFilter === s
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-white text-foreground hover:border-primary/40',
              )}
            >
              {s}
              {s !== 'All' && <span className="ml-1.5 opacity-70">{counts[s]}</span>}
            </button>
          ))}
        </div>

        {rows.length === 0 ? (
          <p className="rounded-3xl border-2 border-dashed border-border bg-white px-6 py-10 text-center font-semibold text-muted-foreground">
            No ledger entries match.
          </p>
        ) : (
          <>
            <ul className="flex flex-col gap-3 md:hidden">
              {rows.map(({ entry, status }) => (
                <li key={entry.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-base leading-snug font-extrabold">{entry.bookTitle}</p>
                    <StatusPill status={status} className="shrink-0" />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {entry.borrowerName} · {entry.flat}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-xl bg-muted px-3 py-2">
                      <dt className="text-xs font-semibold text-muted-foreground">Borrowed</dt>
                      <dd className="font-bold">{formatDate(entry.borrowedOn)}</dd>
                    </div>
                    <div
                      className={cn(
                        'rounded-xl px-3 py-2',
                        status === 'Overdue' ? 'bg-overdue-soft text-overdue' : 'bg-muted',
                      )}
                    >
                      <dt className="text-xs font-semibold opacity-80">Due</dt>
                      <dd className="font-bold">{formatDate(entry.dueOn)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Lending ledger</caption>
                <thead className="bg-muted text-xs font-bold tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-4">Book Title</th>
                    <th scope="col" className="px-5 py-4">Borrower</th>
                    <th scope="col" className="px-5 py-4">Borrowed</th>
                    <th scope="col" className="px-5 py-4">Due Date</th>
                    <th scope="col" className="px-5 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map(({ entry, status }) => (
                    <tr key={entry.id} className="hover:bg-muted/40">
                      <td className="px-5 py-4 text-base font-bold">{entry.bookTitle}</td>
                      <td className="px-5 py-4">
                        <span className="font-semibold">{entry.borrowerName}</span>
                        <span className="block text-xs text-muted-foreground">{entry.flat}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">{formatDate(entry.borrowedOn)}</td>
                      <td
                        className={cn(
                          'px-5 py-4 whitespace-nowrap',
                          status === 'Overdue' && 'font-bold text-overdue',
                        )}
                      >
                        {formatDate(entry.dueOn)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusPill status={status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <RegisterDialog open={registerOpen} onOpenChange={setRegisterOpen} />
    </section>
  )
}
