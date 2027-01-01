import { SUIT_CHAR, isRed, type Card } from './deck'

export function Face({ c, small }: { c: Card; small?: boolean }) {
  const joker = c.suit === 'J'
  return (
    <div
      className={`relative flex shrink-0 flex-col items-center justify-between rounded-lg border bg-white p-1 font-mono shadow-sm ${small ? 'h-20 w-14 text-sm' : 'h-36 w-24 text-xl'} ${joker ? 'text-purple-700' : isRed(c) ? 'text-red-600' : 'text-neutral-900'}`}
      role="img"
      aria-label={joker ? 'Joker' : `${c.rank} ${SUIT_CHAR[c.suit]}`}
    >
      <span className="self-start leading-none">{joker ? '★' : c.rank}</span>
      <span className={small ? 'text-2xl' : 'text-5xl'}>{joker ? '🃏' : SUIT_CHAR[c.suit]}</span>
      <span className="rotate-180 self-end leading-none">{joker ? '★' : c.rank}</span>
    </div>
  )
}
export const Back = ({ small }: { small?: boolean }) => (
  <div className={`shrink-0 rounded-lg border bg-gradient-brand shadow-sm ${small ? 'h-20 w-14' : 'h-36 w-24'}`} aria-hidden />
)
