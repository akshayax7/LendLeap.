export type Category = 'Storybook' | 'Textbook'
export type BookStatus = 'Available' | 'Borrowed'
export type GradeBand = 'all' | '1-4' | '5-8' | '9-12'

export interface Book {
  id: string
  title: string
  author: string
  category: Category
  subject: string
  grade: number
  donor: string
  flat: string
  status: BookStatus
  coverTone: CoverTone
  isbn?: string
}

export interface Member {
  id: string
  childName: string
  parentPhone: string
  pin: string
  flat: string
  trustPoints: number
}

export interface LedgerEntry {
  id: string
  bookId: string
  bookTitle: string
  memberId: string
  borrowerName: string
  flat: string
  borrowedOn: string
  dueOn: string
  returnedOn?: string
}

export type CoverTone = 'forest' | 'amber' | 'rose' | 'sky' | 'plum' | 'sand' | 'teal' | 'brick'

export const COVER_TONES: Record<CoverTone, { bg: string; spine: string; ink: string }> = {
  forest: { bg: '#2d6a4f', spine: '#1b4332', ink: '#fdfcf8' },
  amber: { bg: '#f2b544', spine: '#c27c0e', ink: '#3b2604' },
  rose: { bg: '#e8a0a8', spine: '#b9505e', ink: '#3d1117' },
  sky: { bg: '#8ec5d6', spine: '#3d7f94', ink: '#0e2b35' },
  plum: { bg: '#7b5a8c', spine: '#4e3460', ink: '#fbf6fd' },
  sand: { bg: '#e9dcc0', spine: '#b9a173', ink: '#3a2e17' },
  teal: { bg: '#3f9c8f', spine: '#22675d', ink: '#f3fbf9' },
  brick: { bg: '#c0583d', spine: '#87341f', ink: '#fff6f2' },
}

export const LOAN_DAYS = 14
const DAY = 24 * 60 * 60 * 1000

export function isoDaysFromNow(days: number, from: Date = new Date()) {
  const date = new Date(from.getTime() + days * DAY)
  return date.toISOString().slice(0, 10)
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function gradeInBand(grade: number, band: GradeBand) {
  if (band === 'all') return true
  const [min, max] = band.split('-').map(Number)
  return grade >= min && grade <= max
}

export const INITIAL_BOOKS: Book[] = [
  { id: 'SS-1001', title: 'Panchatantra: The Monkey and the Crocodile', author: 'Vishnu Sharma', category: 'Storybook', subject: 'Folk Tales', grade: 2, donor: 'Mrs. Sharma', flat: 'Flat 302', status: 'Available', coverTone: 'forest' },
  { id: 'SS-1002', title: 'NCERT Mathematics — Class 6', author: 'NCERT', category: 'Textbook', subject: 'Mathematics', grade: 6, donor: 'Mr. Iyer', flat: 'Flat 401', status: 'Borrowed', coverTone: 'sky', isbn: '9788174506351' },
  { id: 'SS-1003', title: 'Malgudi Days', author: 'R.K. Narayan', category: 'Storybook', subject: 'Short Stories', grade: 7, donor: 'Dr. Menon', flat: 'Flat 105', status: 'Available', coverTone: 'sand' },
  { id: 'SS-1004', title: 'NCERT Science — Class 8', author: 'NCERT', category: 'Textbook', subject: 'Science', grade: 8, donor: 'Mrs. Sharma', flat: 'Flat 302', status: 'Available', coverTone: 'teal', isbn: '9788174508089' },
  { id: 'SS-1005', title: 'Tenali Raman Stories', author: 'Traditional', category: 'Storybook', subject: 'Folk Tales', grade: 3, donor: 'Kapoor Family', flat: 'Flat 208', status: 'Borrowed', coverTone: 'amber' },
  { id: 'SS-1006', title: 'NCERT Physics Part I — Class 11', author: 'NCERT', category: 'Textbook', subject: 'Physics', grade: 11, donor: 'Mr. Iyer', flat: 'Flat 401', status: 'Available', coverTone: 'plum', isbn: '9788174505637' },
  { id: 'SS-1007', title: 'Rusty and the Leopard', author: 'Ruskin Bond', category: 'Storybook', subject: 'Adventure', grade: 5, donor: 'Ms. D’Souza', flat: 'Flat 512', status: 'Available', coverTone: 'brick' },
  { id: 'SS-1008', title: 'NCERT Hindi Vasant — Class 7', author: 'NCERT', category: 'Textbook', subject: 'Hindi', grade: 7, donor: 'Gupta Family', flat: 'Flat 110', status: 'Borrowed', coverTone: 'rose' },
  { id: 'SS-1009', title: 'Akbar & Birbal: Witty Tales', author: 'Traditional', category: 'Storybook', subject: 'Folk Tales', grade: 4, donor: 'Mrs. Sharma', flat: 'Flat 302', status: 'Available', coverTone: 'teal' },
  { id: 'SS-1010', title: 'NCERT Marigold English — Class 3', author: 'NCERT', category: 'Textbook', subject: 'English', grade: 3, donor: 'Dr. Menon', flat: 'Flat 105', status: 'Available', coverTone: 'amber', isbn: '9788174505019' },
  { id: 'SS-1011', title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', category: 'Storybook', subject: 'Biography', grade: 9, donor: 'Mr. Iyer', flat: 'Flat 401', status: 'Available', coverTone: 'forest' },
  { id: 'SS-1012', title: 'NCERT Chemistry — Class 12', author: 'NCERT', category: 'Textbook', subject: 'Chemistry', grade: 12, donor: 'Kapoor Family', flat: 'Flat 208', status: 'Available', coverTone: 'brick', isbn: '9788174506443' },
  { id: 'SS-1013', title: 'Jataka Tales: The Wise Parrot', author: 'Traditional', category: 'Storybook', subject: 'Folk Tales', grade: 1, donor: 'Ms. D’Souza', flat: 'Flat 512', status: 'Borrowed', coverTone: 'sky' },
  { id: 'SS-1014', title: 'NCERT Social Science — Class 9', author: 'NCERT', category: 'Textbook', subject: 'History', grade: 9, donor: 'Mrs. Sharma', flat: 'Flat 302', status: 'Available', coverTone: 'sand', isbn: '9788174506726' },
  { id: 'SS-1015', title: 'Grandma’s Bag of Stories', author: 'Sudha Murty', category: 'Storybook', subject: 'Family Stories', grade: 4, donor: 'Gupta Family', flat: 'Flat 110', status: 'Available', coverTone: 'rose' },
  { id: 'SS-1016', title: 'NCERT Mathematics — Class 10', author: 'NCERT', category: 'Textbook', subject: 'Mathematics', grade: 10, donor: 'Dr. Menon', flat: 'Flat 105', status: 'Borrowed', coverTone: 'forest', isbn: '9788174506344' },
]

export const INITIAL_MEMBERS: Member[] = [
  { id: 'M-01', childName: 'Aarav Sharma', parentPhone: '9876543210', pin: '1234', flat: 'Flat 302', trustPoints: 80 },
  { id: 'M-02', childName: 'Diya Iyer', parentPhone: '9820012345', pin: '4321', flat: 'Flat 401', trustPoints: 120 },
  { id: 'M-03', childName: 'Kabir Kapoor', parentPhone: '9811198111', pin: '2580', flat: 'Flat 208', trustPoints: 40 },
  { id: 'M-04', childName: 'Ananya Menon', parentPhone: '9845067890', pin: '1111', flat: 'Flat 105', trustPoints: 60 },
  { id: 'M-05', childName: 'Ishaan Gupta', parentPhone: '9930099300', pin: '7777', flat: 'Flat 110', trustPoints: 30 },
  { id: 'M-06', childName: 'Meera D’Souza', parentPhone: '9765432109', pin: '0000', flat: 'Flat 512', trustPoints: 90 },
]

export const INITIAL_LEDGER: LedgerEntry[] = [
  { id: 'L-501', bookId: 'SS-1002', bookTitle: 'NCERT Mathematics — Class 6', memberId: 'M-01', borrowerName: 'Aarav Sharma', flat: 'Flat 302', borrowedOn: isoDaysFromNow(-5), dueOn: isoDaysFromNow(9) },
  { id: 'L-502', bookId: 'SS-1005', bookTitle: 'Tenali Raman Stories', memberId: 'M-04', borrowerName: 'Ananya Menon', flat: 'Flat 105', borrowedOn: isoDaysFromNow(-18), dueOn: isoDaysFromNow(-4) },
  { id: 'L-503', bookId: 'SS-1008', bookTitle: 'NCERT Hindi Vasant — Class 7', memberId: 'M-03', borrowerName: 'Kabir Kapoor', flat: 'Flat 208', borrowedOn: isoDaysFromNow(-2), dueOn: isoDaysFromNow(12) },
  { id: 'L-504', bookId: 'SS-1013', bookTitle: 'Jataka Tales: The Wise Parrot', memberId: 'M-05', borrowerName: 'Ishaan Gupta', flat: 'Flat 110', borrowedOn: isoDaysFromNow(-10), dueOn: isoDaysFromNow(4) },
  { id: 'L-505', bookId: 'SS-1016', bookTitle: 'NCERT Mathematics — Class 10', memberId: 'M-02', borrowerName: 'Diya Iyer', flat: 'Flat 401', borrowedOn: isoDaysFromNow(-16), dueOn: isoDaysFromNow(-2) },
  { id: 'L-498', bookId: 'SS-1003', bookTitle: 'Malgudi Days', memberId: 'M-06', borrowerName: 'Meera D’Souza', flat: 'Flat 512', borrowedOn: isoDaysFromNow(-25), dueOn: isoDaysFromNow(-11), returnedOn: isoDaysFromNow(-13) },
  { id: 'L-497', bookId: 'SS-1001', bookTitle: 'Panchatantra: The Monkey and the Crocodile', memberId: 'M-05', borrowerName: 'Ishaan Gupta', flat: 'Flat 110', borrowedOn: isoDaysFromNow(-30), dueOn: isoDaysFromNow(-16), returnedOn: isoDaysFromNow(-19) },
  { id: 'L-496', bookId: 'SS-1004', bookTitle: 'NCERT Science — Class 8', memberId: 'M-02', borrowerName: 'Diya Iyer', flat: 'Flat 401', borrowedOn: isoDaysFromNow(-40), dueOn: isoDaysFromNow(-26), returnedOn: isoDaysFromNow(-28) },
]

export const ISBN_LOOKUP: Record<string, { title: string; author: string; category: Category; grade?: number; subject: string }> = {
  '9788174507211': { title: 'NCERT Geography: Contemporary India — Class 10', author: 'NCERT', category: 'Textbook', grade: 10, subject: 'Geography' },
  '9780143333623': { title: 'The Blue Umbrella', author: 'Ruskin Bond', category: 'Storybook', grade: 5, subject: 'Short Stories' },
  '9788174504937': { title: 'NCERT Math-Magic — Class 4', author: 'NCERT', category: 'Textbook', grade: 4, subject: 'Mathematics' },
  '9780143333449': { title: 'How I Taught My Grandmother to Read', author: 'Sudha Murty', category: 'Storybook', grade: 6, subject: 'Family Stories' },
  '9788174506221': { title: 'NCERT Biology — Class 11', author: 'NCERT', category: 'Textbook', grade: 11, subject: 'Biology' },
}
