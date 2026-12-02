'use client'

import { BookHeart, HandHeart, Library, NotebookTabs, ScanLine, type LucideIcon } from 'lucide-react'
import { useLibrary, type View } from '@/components/shelf/library-provider'
import { cn } from '@/lib/utils'

export const NAV_ITEMS: { view: View; label: string; icon: LucideIcon }[] = [
  { view: 'browse', label: 'Browse', icon: Library },
  { view: 'scan', label: 'Scan QR', icon: ScanLine },
  { view: 'donate', label: 'Donate', icon: HandHeart },
  { view: 'ledger', label: 'Ledger', icon: NotebookTabs },
]

export function AppHeader() {
  const { books, members, view, setView } = useLibrary()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 md:py-4">
        <button
          type="button"
          onClick={() => setView('browse')}
          className="flex items-center gap-2.5 rounded-xl text-left outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <BookHeart className="size-6" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-heading text-xl font-semibold text-primary">LendLeap</span>
            <span className="text-xs font-semibold text-muted-foreground">Neighborhood Micro-Library</span>
          </span>
        </button>

        <p
          className="flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-bold text-foreground sm:text-sm"
          aria-live="polite"
        >
          <span className="relative flex size-2.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-available opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-available" />
          </span>
          {books.length} Books Shared <span className="text-muted-foreground" aria-hidden="true">•</span>{' '}
          {members.length} Active Readers
        </p>

        <nav aria-label="Main" className="hidden w-full md:block">
          <ul className="flex gap-2 pt-2">
            {NAV_ITEMS.map((item) => {
              const active = view === item.view
              return (
                <li key={item.view}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setView(item.view)}
                    className={cn(
                      'flex h-12 items-center gap-2 rounded-2xl px-5 text-base font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/30',
                      active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-primary',
                    )}
                  >
                    <item.icon className="size-5" aria-hidden="true" />
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function BottomNav() {
  const { view, setView } = useLibrary()

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = view === item.view
          return (
            <li key={item.view}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setView(item.view)}
                className={cn(
                  'flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs font-bold outline-none focus-visible:bg-secondary',
                  active ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                    active && 'bg-secondary',
                  )}
                >
                  <item.icon className="size-6" aria-hidden="true" />
                </span>
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
