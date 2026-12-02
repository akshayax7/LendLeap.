'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { QrSticker } from '@/components/shelf/qr-sticker'
import type { Book } from '@/lib/library-data'

export const modalClassName = 'max-h-[92dvh] gap-5 overflow-y-auto rounded-2xl p-6 sm:max-w-md'

export function QrStickerDialog({ book, onClose }: { book: Book | null; onClose: () => void }) {
  return (
    <Dialog open={book !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={modalClassName}>
        {book && (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-2xl">QR Sticker Label</DialogTitle>
              <DialogDescription className="text-base">
                Print and stick this on the inside cover so neighbours can scan to borrow.
              </DialogDescription>
            </DialogHeader>
            <QrSticker book={book} />
            <Button className="h-12 w-full rounded-2xl text-base font-bold" onClick={() => window.print()}>
              <Printer className="size-5" aria-hidden="true" />
              Print Label
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
