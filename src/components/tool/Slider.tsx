interface SliderProps {
  label: string
  /** The value as people read it, e.g. "85%". */
  text: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

/** A labelled range input with its value written out. */
export function Slider({ label, text, onChange, ...range }: SliderProps) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
        {label}
        <span className="font-mono text-foreground tabular-nums">{text}</span>
      </span>
      <input type="range" {...range} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="block w-full accent-[var(--brand-2)]" />
    </label>
  )
}
