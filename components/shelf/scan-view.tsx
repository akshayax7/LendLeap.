'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { BookCheck, BookUp, Camera, CameraOff, Keyboard, ScanLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BorrowDialog } from '@/components/shelf/borrow-dialog'
import { ReturnDialog } from '@/components/shelf/return-dialog'
import { useLibrary } from '@/components/shelf/library-provider'
import type { Book } from '@/lib/library-data'
import { cn } from '@/lib/utils'

type CameraState = 'idle' | 'starting' | 'live' | 'error'

interface DetectedBarcode {
  rawValue: string
}
interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>
}
type BarcodeDetectorCtor = new (options: { formats: string[] }) => BarcodeDetectorLike

export function ScanView() {
  const { books, findBook } = useLibrary()
  const [cameraState, setCameraState] = useState<CameraState>('idle')
  const [cameraMessage, setCameraMessage] = useState<string | null>(null)
  const [manualId, setManualId] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)
  const [selected, setSelected] = useState<{ id: string; mode: 'borrow' | 'return' } | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const openBook = useCallback((book: Book) => {
    setSelected({ id: book.id, mode: book.status === 'Available' ? 'borrow' : 'return' })
  }, [])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraState('idle')
  }, [])

  const startCamera = async () => {
    setCameraMessage(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState('error')
      setCameraMessage('Camera is not available on this device. Use the Book ID box below.')
      return
    }
    setCameraState('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => undefined)
      }
      setCameraState('live')
      if (!('BarcodeDetector' in window)) {
        setCameraMessage('Live QR detection is not supported in this browser. Use the Book ID box or demo buttons.')
      }
    } catch {
      setCameraState('error')
      setCameraMessage('Camera permission was blocked. You can still type the Book ID printed on the sticker.')
    }
  }

  useEffect(() => {
    if (cameraState !== 'live' || !('BarcodeDetector' in window)) return
    const Detector = (window as unknown as { BarcodeDetector: BarcodeDetectorCtor }).BarcodeDetector
    const detector = new Detector({ formats: ['qr_code'] })
    let cancelled = false
    const interval = window.setInterval(async () => {
      const video = videoRef.current
      if (!video || cancelled || video.readyState < 2) return
      try {
        const codes = await detector.detect(video)
        const match = codes.map((c) => findBook(c.rawValue)).find(Boolean)
        if (match && !cancelled) {
          cancelled = true
          stopCamera()
          openBook(match)
        }
      } catch {
        // Ignore transient frame decode failures and keep scanning.
      }
    }, 500)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [cameraState, findBook, openBook, stopCamera])

  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), [])

  const simulate = (status: Book['status']) => {
    const book = books.find((b) => b.status === status)
    if (book) openBook(book)
    else setManualError(`No ${status.toLowerCase()} books to simulate right now.`)
  }

  const selectedBook = books.find((b) => b.id === selected?.id) ?? null
  const live = cameraState === 'live' || cameraState === 'starting'

  return (
    <section aria-labelledby="scan-heading" className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="text-center">
        <h1 id="scan-heading" className="font-heading text-3xl font-semibold sm:text-4xl">
          Borrow &amp; Return Hub
        </h1>
        <p className="mt-2 text-base text-muted-foreground sm:text-lg">
          Point the camera at the QR sticker inside any LendLeap book.
        </p>
      </div>

      <div className="rounded-3xl bg-foreground p-5 sm:p-6">
        <div
          className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-black/60"
          aria-label={live ? 'Camera viewfinder active' : 'Camera viewfinder'}
          role="img"
        >
          <video
            ref={videoRef}
            muted
            playsInline
            className={cn('absolute inset-0 size-full object-cover', !live && 'hidden')}
          />
          {!live && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/70">
              <ScanLine className="size-14" aria-hidden="true" />
              <p className="px-6 text-center text-sm font-semibold">Camera is off</p>
            </div>
          )}
          <div className="absolute inset-8 animate-bracket" aria-hidden="true">
            {[
              'top-0 left-0 border-t-[6px] border-l-[6px] rounded-tl-2xl',
              'top-0 right-0 border-t-[6px] border-r-[6px] rounded-tr-2xl',
              'bottom-0 left-0 border-b-[6px] border-l-[6px] rounded-bl-2xl',
              'bottom-0 right-0 border-b-[6px] border-r-[6px] rounded-br-2xl',
            ].map((pos) => (
              <span key={pos} className={cn('absolute size-12 border-textbook', pos)} />
            ))}
          </div>
          <div className="absolute inset-x-10 top-8 bottom-8" aria-hidden="true">
            <span className="animate-scan-line absolute inset-x-0 top-0 block h-1 rounded-full bg-textbook shadow-[0_0_16px_4px] shadow-textbook/60" />
          </div>
        </div>

        <Button
          onClick={live ? stopCamera : startCamera}
          aria-pressed={live}
          className={cn(
            'mt-5 h-14 w-full rounded-2xl text-lg font-bold',
            live ? 'bg-white text-foreground hover:bg-white/90' : 'bg-textbook text-white hover:bg-textbook/90',
          )}
        >
          {live ? <CameraOff className="size-6" aria-hidden="true" /> : <Camera className="size-6" aria-hidden="true" />}
          {cameraState === 'starting' ? 'Starting camera…' : live ? 'Stop Camera Scan' : 'Start Camera Scan'}
        </Button>
        {cameraMessage && (
          <p role="status" className="mt-3 text-center text-sm font-semibold text-white/80">
            {cameraMessage}
          </p>
        )}
      </div>

      <form
        className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault()
          const book = findBook(manualId)
          if (!book) {
            setManualError(`No book found with ID "${manualId.trim() || '—'}". Try SS-1001.`)
            return
          }
          setManualError(null)
          setManualId('')
          openBook(book)
        }}
      >
        <label htmlFor="manual-id" className="flex items-center gap-2 text-base font-bold">
          <Keyboard className="size-5 text-primary" aria-hidden="true" />
          Or Enter Book ID Manually
        </label>
        <div className="flex gap-2">
          <input
            id="manual-id"
            value={manualId}
            onChange={(e) => {
              setManualError(null)
              setManualId(e.target.value.toUpperCase())
            }}
            placeholder="e.g. SS-1004"
            autoCapitalize="characters"
            aria-invalid={Boolean(manualError) || undefined}
            aria-describedby={manualError ? 'manual-id-error' : undefined}
            className="h-14 min-w-0 flex-1 rounded-2xl border-2 border-input bg-white px-4 font-mono text-lg tracking-wider outline-none focus:border-primary"
          />
          <Button type="submit" className="h-14 rounded-2xl px-6 text-base font-bold">
            Find
          </Button>
        </div>
        {manualError && (
          <p id="manual-id-error" role="alert" className="text-sm font-semibold text-overdue">
            {manualError}
          </p>
        )}
      </form>

      <div className="flex flex-col gap-3">
        <p className="text-center text-xs font-bold tracking-widest text-muted-foreground uppercase">Demo simulation</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            variant="outline"
            className="h-auto min-h-14 justify-start gap-3 rounded-2xl border-2 border-available/30 bg-available-soft px-4 py-3 text-left text-base font-bold whitespace-normal text-available hover:bg-available-soft/70"
            onClick={() => simulate('Available')}
          >
            <BookCheck className="size-6 shrink-0" aria-hidden="true" />
            Simulate Scanning Available Book
          </Button>
          <Button
            variant="outline"
            className="h-auto min-h-14 justify-start gap-3 rounded-2xl border-2 border-borrowed/30 bg-borrowed-soft px-4 py-3 text-left text-base font-bold whitespace-normal text-borrowed hover:bg-borrowed-soft/70"
            onClick={() => simulate('Borrowed')}
          >
            <BookUp className="size-6 shrink-0" aria-hidden="true" />
            Simulate Scanning Borrowed Book
          </Button>
        </div>
      </div>

      <BorrowDialog book={selected?.mode === 'borrow' ? selectedBook : null} onClose={() => setSelected(null)} />
      <ReturnDialog book={selected?.mode === 'return' ? selectedBook : null} onClose={() => setSelected(null)} />
    </section>
  )
}
