interface TooltipCardProps {
  color: string
  title: string
  value: string
  detail?: string
}

/** Styled tooltip body shared by the severity charts. */
export default function TooltipCard({ color, title, value, detail }: TooltipCardProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-surface/95 px-3 py-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.95)] backdrop-blur-md">
      <p className="flex items-center gap-1.5 font-display text-[12px] font-semibold text-white">
        <span
          aria-hidden="true"
          className="size-2 rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
        />
        {title}
      </p>
      <p className="mt-1 flex items-baseline gap-1.5 text-[11.5px] text-slate-400">
        <span className="font-display text-[13px] font-semibold text-slate-100 tabular-nums">
          {value}
        </span>
        {detail && <span className="text-slate-500">{detail}</span>}
      </p>
    </div>
  )
}
