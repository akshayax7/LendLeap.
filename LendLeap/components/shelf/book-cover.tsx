import { BookOpen, GraduationCap } from 'lucide-react'
import { COVER_TONES, type Book } from '@/lib/library-data'
import { cn } from '@/lib/utils'

export function BookCover({ book, className }: { book: Book; className?: string }) {
  const tone = COVER_TONES[book.coverTone]
  const Icon = book.category === 'Textbook' ? GraduationCap : BookOpen

  return (
    <div
      aria-hidden="true"
      className={cn('relative flex aspect-[3/4] w-full overflow-hidden rounded-xl shadow-sm', className)}
      style={{ backgroundColor: tone.bg, color: tone.ink }}
    >
      <div className="w-3 shrink-0" style={{ backgroundColor: tone.spine }} />
      <div className="flex flex-1 flex-col justify-between p-3">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest opacity-80">
          <span>{book.category === 'Textbook' ? book.subject : 'Story'}</span>
          <Icon className="size-4" />
        </div>
        <p className="font-heading text-sm leading-tight font-semibold text-balance line-clamp-4 sm:text-base">
          {book.title}
        </p>
        <div className="h-px w-10 opacity-50" style={{ backgroundColor: tone.ink }} />
      </div>
    </div>
  )
}
