import { cn } from "@/lib/utils"

export interface Stat {
  value: string
  label: string
  /** A first-year goal rather than something we have reached */
  goal?: boolean
}

/** The Forest number panel beside a page title. Goals are marked as goals. */
export function StatsPanel({ stats }: { stats: Stat[] }) {
  const hasGoals = stats.some((s) => s.goal)
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-3xl bg-forest text-white">
      <div className="grid flex-1 grid-cols-2 gap-px bg-white/15">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col justify-center gap-1 bg-forest p-6 md:p-8">
            <p className={cn("text-[40px] font-semibold leading-none", stat.goal ? "text-adey" : "text-mint")}>
              {stat.value}
            </p>
            <p className="text-sm text-mint-soft">
              {stat.label}
              {stat.goal && <span className="sr-only"> (first-year goal)</span>}
            </p>
          </div>
        ))}
      </div>
      {hasGoals && (
        <p className="flex items-center gap-2 border-t border-white/15 px-6 py-4 text-sm text-mint-soft md:px-8">
          <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-adey" />
          Yellow numbers are our goals for our first year.
        </p>
      )}
    </div>
  )
}
