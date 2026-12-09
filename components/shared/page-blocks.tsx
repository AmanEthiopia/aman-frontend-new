import type { ComponentType, ReactNode } from "react"
import { AlgaAleMark } from "@/components/brand/alga-ale-logo"
import { cn } from "@/lib/utils"

/*
 * The building blocks of the landing page, for every other page: a rounded Paper
 * panel for the top of the page, Paper cards with a green icon tile, and a Forest
 * band. Pages keep the 5% side margin of the landing page.
 */

/** Side margins and spacing between blocks, as on the landing page. */
export const pageX = "px-4 md:px-[5%]"

export function PageHero({
  eyebrow,
  title,
  amharic,
  children,
  actions,
  aside,
  tone = "paper",
  compact,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  /** Shown after the title in Ethiopic */
  amharic?: string
  /** The lead paragraph, or anything else under the title */
  children?: ReactNode
  actions?: ReactNode
  /** A panel beside the text on wide screens */
  aside?: ReactNode
  tone?: "paper" | "forest"
  /** For list pages: less padding and a smaller title */
  compact?: boolean
  className?: string
}) {
  const forest = tone === "forest"
  return (
    <section className={cn("flex flex-col gap-6 pt-4 lg:flex-row lg:gap-8 lg:pt-6", pageX, className)}>
      <div
        className={cn(
          "flex min-w-0 flex-col gap-5 rounded-3xl p-6 md:p-10 lg:flex-[2.3]",
          !compact && "lg:p-14",
          forest ? "bg-forest text-white" : "bg-muted",
        )}
      >
        {eyebrow && (
          <p className={cn("text-sm font-semibold uppercase tracking-wide", forest ? "text-mint" : "text-primary")}>
            {eyebrow}
          </p>
        )}
        <h1
          className={cn(
            "max-w-[22ch] text-balance leading-[1.06]",
            compact ? "text-[clamp(30px,3.4vw,44px)]" : "text-[clamp(32px,4vw,52px)]",
          )}
        >
          {title}
          {amharic && (
            <span lang="am" className={cn("ml-3 font-normal", forest ? "text-mint" : "text-primary")}>
              {amharic}
            </span>
          )}
        </h1>
        {children && (
          <div className={cn("max-w-[620px] text-[17px] leading-relaxed md:text-lg", forest && "text-mint-soft")}>
            {children}
          </div>
        )}
        {actions && <div className="mt-1 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {aside && <div className="flex min-w-0 lg:flex-1">{aside}</div>}
    </section>
  )
}

export function PageSection({
  id,
  title,
  lead,
  children,
  narrow,
  className,
}: {
  id?: string
  title?: ReactNode
  lead?: ReactNode
  children?: ReactNode
  /** Keeps long text at a readable width */
  narrow?: boolean
  className?: string
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 pt-16 lg:pt-20", pageX, className)}>
      <div className={cn(narrow && "max-w-3xl")}>
        {(title || lead) && (
          <div className="mb-8 flex flex-col gap-2">
            {title && <h2 className="text-3xl leading-tight md:text-4xl">{title}</h2>}
            {lead && <p className="max-w-[640px] text-[17px] leading-relaxed text-muted-foreground">{lead}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

type Icon = ComponentType<{ className?: string }>

/** The green square behind an icon. */
export function IconTile({ icon: Icon, className }: { icon: Icon; className?: string }) {
  return (
    <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-[#2A8836] text-white", className)}>
      <Icon className="size-6" />
    </span>
  )
}

/** A Paper card, optionally with an icon tile and a title. */
export function InfoCard({
  icon,
  title,
  children,
  className,
}: {
  icon?: Icon
  title?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-3xl bg-muted p-6 md:p-8", className)}>
      {icon && <IconTile icon={icon} />}
      {title && <h3 className="mt-1 text-xl font-semibold">{title}</h3>}
      {children && <div className="leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  )
}

export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</div>
}

/** The Forest band that closes a page, like "Trust, transparency and technology". */
export function ForestBand({
  title,
  children,
  actions,
  className,
}: {
  title: ReactNode
  children?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "mx-4 mt-16 flex flex-col gap-8 rounded-3xl bg-forest px-6 py-12 text-white md:mx-[5%] md:px-14 md:py-16 lg:mt-20",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-10">
        <div className="flex max-w-[640px] flex-col gap-4">
          <h2 className="text-3xl leading-tight md:text-[44px]">{title}</h2>
          {children && <div className="text-[17px] leading-relaxed text-mint-soft">{children}</div>}
        </div>
        <AlgaAleMark size={112} tone="mint" title={null} className="hidden sm:block" />
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </section>
  )
}

/** Call-to-action links, styled as on the landing page. */
export const cta = {
  base: "inline-flex w-fit items-center gap-2 rounded-md px-[22px] py-3.5 font-semibold transition-opacity hover:opacity-90",
  forest: "bg-forest text-white dark:bg-mint dark:text-forest",
  green: "bg-[#2A8836] text-white",
  light: "bg-white text-forest",
  outline: "border border-current",
}
