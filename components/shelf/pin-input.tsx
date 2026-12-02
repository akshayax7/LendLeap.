'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface PinInputProps {
  value: string
  onChange: (value: string) => void
  label: string
  id: string
  invalid?: boolean
}

const LENGTH = 4

export function PinInput({ value, onChange, label, id, invalid }: PinInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '')

  const focus = (index: number) => refs.current[Math.max(0, Math.min(LENGTH - 1, index))]?.focus()

  const setDigit = (index: number, digit: string) => {
    const next = digits.slice()
    next[index] = digit
    onChange(next.join('').slice(0, LENGTH))
  }

  return (
    <fieldset>
      <legend id={`${id}-label`} className="mb-2 text-sm font-bold text-foreground">
        {label}
      </legend>
      <div className="flex gap-3" role="group" aria-labelledby={`${id}-label`}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el
            }}
            id={index === 0 ? id : undefined}
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            value={digit}
            aria-label={`PIN digit ${index + 1} of ${LENGTH}`}
            aria-invalid={invalid || undefined}
            className={cn(
              'size-14 rounded-2xl border-2 border-input bg-white text-center text-2xl font-bold text-foreground outline-none transition-colors focus:border-primary focus:ring-4 focus:ring-primary/15 sm:size-16',
              digit && 'border-primary/60 bg-secondary/40',
              invalid && 'border-overdue focus:border-overdue focus:ring-overdue/15',
            )}
            onChange={(e) => {
              const char = e.target.value.replace(/\D/g, '').slice(-1)
              if (!char) return
              setDigit(index, char)
              focus(index + 1)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace') {
                e.preventDefault()
                if (digits[index]) {
                  setDigit(index, '')
                } else if (index > 0) {
                  setDigit(index - 1, '')
                  focus(index - 1)
                }
              } else if (e.key === 'ArrowLeft') {
                focus(index - 1)
              } else if (e.key === 'ArrowRight') {
                focus(index + 1)
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
              if (!pasted) return
              e.preventDefault()
              onChange(pasted)
              focus(pasted.length)
            }}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
    </fieldset>
  )
}
