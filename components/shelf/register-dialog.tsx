'use client'

import { useState } from 'react'
import { CheckCircle2, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PinInput } from '@/components/shelf/pin-input'
import { modalClassName } from '@/components/shelf/qr-sticker-dialog'
import { useLibrary } from '@/components/shelf/library-provider'
import type { Member } from '@/lib/library-data'

export function RegisterDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={modalClassName}>{open && <RegisterForm onDone={() => onOpenChange(false)} />}</DialogContent>
    </Dialog>
  )
}

const fieldClass = 'h-12 rounded-2xl border-2 border-input bg-white px-4 text-base focus-visible:border-primary'

function RegisterForm({ onDone }: { onDone: () => void }) {
  const { registerMember } = useLibrary()
  const [childName, setChildName] = useState('')
  const [flat, setFlat] = useState('')
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [member, setMember] = useState<Member | null>(null)

  if (member) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-available-soft text-available">
          <CheckCircle2 className="size-9" aria-hidden="true" />
        </span>
        <DialogTitle className="font-heading text-2xl">Welcome, {member.childName.split(' ')[0]}!</DialogTitle>
        <DialogDescription className="text-base">
          Reader card <strong className="font-mono text-foreground">{member.id}</strong> is ready. Use the guardian
          phone number and PIN whenever you borrow a book.
        </DialogDescription>
        <Button className="h-12 w-full rounded-2xl text-base font-bold" onClick={onDone}>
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
        if (!childName.trim()) return setError("Please enter the child's name.")
        if (phone.length !== 10) return setError('Please enter a 10-digit phone number.')
        if (pin.length !== 4) return setError('Please set a 4-digit Guardian PIN.')
        const result = registerMember({
          childName: childName.trim(),
          parentPhone: phone,
          pin,
          flat: flat.trim() || 'Resident',
        })
        if (result.error) setError(result.error)
        else if (result.member) setMember(result.member)
      }}
    >
      <DialogHeader>
        <DialogTitle className="font-heading text-2xl">Register New Reader</DialogTitle>
        <DialogDescription className="text-base">
          A parent or guardian sets a PIN to approve every loan.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="child-name" className="text-sm font-bold">
          Child&apos;s Name
        </Label>
        <Input
          id="child-name"
          value={childName}
          onChange={(e) => {
            setError(null)
            setChildName(e.target.value)
          }}
          placeholder="e.g. Riya Nair"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="member-flat" className="text-sm font-bold">
          Flat / House Number
        </Label>
        <Input
          id="member-flat"
          value={flat}
          onChange={(e) => setFlat(e.target.value)}
          placeholder="e.g. Flat 604"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="member-phone" className="text-sm font-bold">
          Parent&apos;s Phone Number
        </Label>
        <div className="flex h-12 items-center gap-2 rounded-2xl border-2 border-input bg-white px-3 focus-within:border-primary">
          <Phone className="size-5 text-muted-foreground" aria-hidden="true" />
          <span className="text-base font-semibold text-muted-foreground">+91</span>
          <Input
            id="member-phone"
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
        id="member-pin"
        label="Set 4-Digit Guardian PIN"
        value={pin}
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

      <Button type="submit" className="h-14 w-full rounded-2xl text-lg font-bold">
        Register Reader
      </Button>
    </form>
  )
}
