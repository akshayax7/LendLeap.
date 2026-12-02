'use client'
import { supabase } from '@/lib/supabase';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  COVER_TONES,
  INITIAL_BOOKS,
  INITIAL_LEDGER,
  INITIAL_MEMBERS,
  LOAN_DAYS,
  isoDaysFromNow,
  todayIso,
  type Book,
  type CoverTone,
  type LedgerEntry,
  type Member,
} from '@/lib/library-data'

export type View = 'browse' | 'scan' | 'donate' | 'ledger'

export const RETURN_TRUST_POINTS = 10

type NewBook = Omit<Book, 'id' | 'status' | 'coverTone'>
type NewMember = Omit<Member, 'id' | 'trustPoints'>

interface LibraryContextValue {
  view: View
  setView: (view: View) => void
  books: Book[]
  members: Member[]
  ledger: LedgerEntry[]
  findBook: (id: string) => Book | undefined
  activeLoanFor: (bookId: string) => LedgerEntry | undefined
  verifyGuardian: (phone: string, pin: string) => { member?: Member; error?: string }
  borrowBook: (bookId: string, memberId: string) => LedgerEntry
  returnBook: (bookId: string) => void
  addBook: (book: NewBook) => Book
  registerMember: (member: NewMember) => { member?: Member; error?: string }
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

const toneKeys = Object.keys(COVER_TONES) as CoverTone[]

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>('browse')
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS)
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS)
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER)

  const findBook = useCallback(
    (id: string) => {
      const normalized = id.trim().toUpperCase().replace(/^LendLeap:/, '')
      return books.find((book) => book.id === normalized)
    },
    [books],
  )

  const activeLoanFor = useCallback(
    (bookId: string) => ledger.find((entry) => entry.bookId === bookId && !entry.returnedOn),
    [ledger],
  )

  const verifyGuardian = useCallback(
    (phone: string, pin: string) => {
      const member = members.find((m) => m.parentPhone === phone)
      if (!member) return { error: 'This phone number is not registered yet. Register in the Ledger tab first.' }
      if (member.pin !== pin) return { error: 'That Guardian PIN does not match. Please try again.' }
      return { member }
    },
    [members],
  )

  const borrowBook = useCallback(
    (bookId: string, memberId: string) => {
      const book = books.find((b) => b.id === bookId)
      const member = members.find((m) => m.id === memberId)
      const entry: LedgerEntry = {
        id: `L-${Date.now().toString().slice(-5)}`,
        bookId,
        bookTitle: book?.title ?? bookId,
        memberId,
        borrowerName: member?.childName ?? 'Reader',
        flat: member?.flat ?? '',
        borrowedOn: todayIso(),
        dueOn: isoDaysFromNow(LOAN_DAYS),
      }
      const fetchAllData = useCallback(async () => {
  const { data: booksData } = await supabase.from('books').select('*');
  if (booksData) setBooks(booksData);

  const { data: ledgerData } = await supabase.from('transactions').select('*');
  if (ledgerData) setLedger(ledgerData);
}, []);

useEffect(() => {
  fetchAllData();
}, [fetchAllData]);

  const handleRegisterUser = async (name: string, phone: string, pin: string) => {
  const { error } = await supabase
    .from('users')
    .insert([{ name, phone, guardian_pin: pin }]);
  if (error) alert('Phone number already registered or invalid!');
  else alert('Reader registered! You can now borrow books.');
};

// Borrow a book using Phone + 4-digit Guardian PIN
const handleConfirmBorrow = async (bookId: string, phone: string, pin: string) => {
  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('phone', phone)
    .eq('guardian_pin', pin)
    .single();

  if (!user) {
    alert('Invalid Phone Number or 4-Digit Guardian PIN.');
    return;
  }

  await supabase.from('transactions').insert([{ book_id: bookId, user_id: user.id }]);
  await supabase.from('books').update({ status: 'borrowed' }).eq('id', bookId);
  
  alert(`Success! Book checked out to ${user.name}.`);
  fetchAllData();
};

// One-Tap Return
const handleConfirmReturn = async (bookId: string) => {
  await supabase
    .from('transactions')
    .update({ returned_at: new Date().toISOString() })
    .eq('book_id', bookId)
    .is('returned_at', null);

  await supabase.from('books').update({ status: 'available' }).eq('id', bookId);
  
  alert('Book returned! Thank you.');
  fetchAllData();
};

      setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, status: 'Borrowed' } : b)))
      setLedger((prev) => [entry, ...prev])
      return entry
    },
    [books, members],
  )

  const returnBook = useCallback(
    (bookId: string) => {
      const loan = ledger.find((entry) => entry.bookId === bookId && !entry.returnedOn)
      setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, status: 'Available' } : b)))
      setLedger((prev) =>
        prev.map((entry) =>
          entry.bookId === bookId && !entry.returnedOn ? { ...entry, returnedOn: todayIso() } : entry,
        ),
      )
      if (loan) {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === loan.memberId ? { ...m, trustPoints: m.trustPoints + RETURN_TRUST_POINTS } : m,
          ),
        )
      }
    },
    [ledger],
  )

  const addBook = useCallback(
    (input: NewBook) => {
      const nextNumber =
        Math.max(...books.map((b) => Number(b.id.replace('SS-', '')) || 1000), 1000) + 1
      const book: Book = {
        ...input,
        id: `SS-${nextNumber}`,
        status: 'Available',
        coverTone: toneKeys[nextNumber % toneKeys.length],
      }
      setBooks((prev) => [book, ...prev])
      return book
    },
    [books],
  )

  const registerMember = useCallback(
    (input: NewMember) => {
      if (members.some((m) => m.parentPhone === input.parentPhone)) {
        return { error: 'This phone number is already registered to a reader.' }
      }
      const member: Member = {
        ...input,
        id: `M-${String(members.length + 1).padStart(2, '0')}`,
        trustPoints: 0,
      }
      setMembers((prev) => [...prev, member])
      return { member }
    },
    [members],
  )

  const value = useMemo(
    () => ({
      view,
      setView,
      books,
      members,
      ledger,
      findBook,
      activeLoanFor,
      verifyGuardian,
      borrowBook,
      returnBook,
      addBook,
      registerMember,
    }),
    [view, books, members, ledger, findBook, activeLoanFor, verifyGuardian, borrowBook, returnBook, addBook, registerMember],
  )

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

export function useLibrary() {
  const ctx = useContext(LibraryContext)
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider')
  return ctx
}
