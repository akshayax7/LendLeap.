'use client'

import { AppHeader, BottomNav } from '@/components/shelf/app-header'
import { BrowseView } from '@/components/shelf/browse-view'
import { DonateView } from '@/components/shelf/donate-view'
import { LedgerView } from '@/components/shelf/ledger-view'
import { LibraryProvider, useLibrary } from '@/components/shelf/library-provider'
import { ScanView } from '@/components/shelf/scan-view'

export function LendLeapApp() {
  return (
    <LibraryProvider>
      <div className="flex min-h-dvh flex-col">
        <AppHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-28 md:pt-8 md:pb-12">
          <ActiveView />
        </main>
        <BottomNav />
      </div>
    </LibraryProvider>
  )
}

function ActiveView() {
  const { view } = useLibrary()
  switch (view) {
    case 'scan':
      return <ScanView />
    case 'donate':
      return <DonateView />
    case 'ledger':
      return <LedgerView />
    default:
      return <BrowseView />
  }
}
