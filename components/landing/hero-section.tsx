"use client"

import { useId, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { DateRange } from "react-day-picker"
import { AlertTriangle, Calendar as CalendarIcon, Globe, MapPin, Search, ShieldCheck, Sparkles, User } from "@/components/brand/icons"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { HERO_SEARCH_TABS } from "@/components/landing/hero-search-tabs"
import { FEATURES } from "@/lib/config/features"
import { useApp } from "@/lib/contexts/app-context"
import { cn } from "@/lib/utils"

const DEFAULT_PARTY = 2
const tabs = HERO_SEARCH_TABS.filter((t) => !t.flag || FEATURES[t.flag])

/** "Popular this week": each chip runs a search on the current tab. */
const POPULAR = [
  { label: "Lalibela for Timket", q: "Lalibela" },
  { label: "Gondar castles", q: "Gondar" },
  { label: "Bole, near the airport", q: "Bole" },
  { label: "Bahir Dar lakeside", q: "Bahir Dar" },
  { label: "Harar old city", q: "Harar" },
]

/** The mark with its mattress stretched ~10× — "we stretch our bed to reach you". */
const LONG_BED =
  "M10431.02 818.65H624.6C624.51 735.28 557.29 667.66 474.08 666.89V666.85H333.29V959.44H10431.02C10478.65 959.44 10518.15 994.92 10524.47 1040.85H333.29V1333.44H474.08V1181.63H10525.36V1333.44H10666.15V1053.78C10666.15 924.13 10560.67 818.65 10431.02 818.65Z"

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const toLabel = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })

const field =
  "flex min-w-0 flex-col gap-1 rounded-[18px] px-4 py-3 text-left transition-colors focus-within:bg-muted hover:bg-muted/60 md:px-[22px] md:py-3.5"
const fieldLabel = "flex items-center gap-2 text-[13px] font-semibold text-[#3E413A] dark:text-muted-foreground md:text-sm"
const fieldInput =
  "w-full min-w-0 border-0 bg-transparent p-0 text-lg text-foreground outline-none placeholder:text-[#8A8C84] md:text-[22px]"

export function HeroSection() {
  const router = useRouter()
  const { setIsAIAssistantOpen } = useApp()
  const ids = useId()
  const [tabIndex, setTabIndex] = useState(0)
  const [where, setWhere] = useState("")
  const [range, setRange] = useState<DateRange | undefined>()
  const [when, setWhen] = useState("")
  const [party, setParty] = useState(DEFAULT_PARTY)
  const tab = tabs[tabIndex] ?? tabs[0]

  const go = (search: string) => {
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    if (tab.whenType === "range") {
      if (range?.from) params.set("check_in", toISO(range.from))
      if (range?.to) params.set("check_out", toISO(range.to))
    } else if (when) {
      params.set("date", when)
    }
    if (party !== DEFAULT_PARTY) params.set("guests", String(party))
    const qs = params.toString()
    router.push(qs ? `${tab.route}?${qs}` : tab.route)
  }

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    go(where)
  }

  const rangeLabel = range?.from ? `${toLabel(range.from)}${range.to ? ` – ${toLabel(range.to)}` : ""}` : ""
  const partyUnit = (n: number) =>
    n === 1 ? tab.whoUnit.replace(/s$/, "").replace(/^people$/, "person") : tab.whoUnit

  const planner = FEATURES.AI_PLANNER ? (
    <Link href="/planner" className="flex items-center gap-2.5 font-semibold text-forest hover:underline dark:text-mint">
      <Sparkles className="size-[22px] text-primary" />
      Not sure yet? Ask the AI Planner
    </Link>
  ) : (
    <button type="button" onClick={() => setIsAIAssistantOpen(true)} className="flex items-center gap-2.5 font-semibold text-forest hover:underline dark:text-mint">
      <Sparkles className="size-[22px] text-primary" />
      Not sure yet? Ask our AI
    </button>
  )

  return (
    <section className="px-3 pt-3 sm:px-4 md:px-[5%] md:pt-8">
      <div className="flex flex-col gap-5 overflow-hidden rounded-[24px] bg-paper px-5 pt-8 dark:bg-secondary md:gap-[30px] md:rounded-[32px] md:px-10 md:pt-14 lg:px-16 lg:pt-[72px]">
        <h1 className="max-w-[980px] text-balance text-[clamp(34px,5.2vw,76px)] leading-[1.02]">
          Book a bed anywhere in Ethiopia.
        </h1>
        <p className="max-w-[620px] text-[16px] leading-relaxed text-[#3E413A] dark:text-muted-foreground md:text-[19px]">
          Tell us where and when. Places with the Verified badge have been checked by our team, and every price shows in
          birr or dollars.
        </p>

        {/* Phones: four tiles, like the app. Larger screens: pills. */}
        <div role="tablist" aria-label="What are you booking?" className="grid grid-cols-4 gap-2 md:flex md:flex-wrap">
          {tabs.map((t, i) => {
            const selected = i === tabIndex
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setTabIndex(i)
                  setWhen("")
                }}
                className={cn(
                  "seg group flex flex-col items-center gap-1.5 text-[12px] font-semibold md:flex-row md:gap-2 md:rounded-full md:px-[22px] md:py-3 md:text-base",
                  selected
                    ? "text-foreground md:bg-forest md:text-white md:dark:bg-mint md:dark:text-forest"
                    : "text-muted-foreground md:bg-card md:text-foreground md:hover:text-primary",
                )}
              >
                <span
                  className={cn(
                    "flex size-[52px] items-center justify-center rounded-2xl transition-colors md:size-auto md:rounded-none md:bg-transparent",
                    selected ? "bg-forest text-white dark:bg-mint dark:text-forest" : "bg-card text-primary",
                  )}
                >
                  <t.icon className="size-6 md:size-[18px]" />
                </span>
                <span className="text-center leading-tight md:whitespace-nowrap">
                  <span className="md:hidden">{t.label.replace(" & Stays", "")}</span>
                  <span className="hidden md:inline">{t.label}</span>
                </span>
              </button>
            )
          })}
        </div>

        <form
          onSubmit={submitSearch}
          role="search"
          className="flex flex-col gap-1 rounded-[20px] bg-card p-2 shadow-[0_1px_0_#E4E3DC] md:flex-row md:flex-wrap md:items-stretch md:gap-1.5 md:rounded-[24px] md:p-2.5"
        >
          <label className={cn(field, "md:flex-[2_1_280px]")}>
            <span className={fieldLabel}>
              <MapPin className="size-4 text-primary md:hidden" />
              {tab.where}
            </span>
            <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder={tab.whereHint} enterKeyHint="search" className={fieldInput} />
          </label>

          <span aria-hidden className="mx-4 h-px bg-border md:hidden" />

          {tab.whenType === "range" ? (
            <Popover>
              <PopoverTrigger className={cn(field, "cursor-pointer outline-none focus-visible:bg-muted md:flex-[1_1_170px]")}>
                <span className={fieldLabel}>
                  <CalendarIcon className="size-4 text-primary md:hidden" />
                  {tab.when}
                </span>
                <span className={cn(fieldInput, "block truncate", !rangeLabel && "text-[#8A8C84]")}>{rangeLabel || tab.whenHint}</span>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-2">
                <Calendar mode="range" selected={range} onSelect={setRange} disabled={{ before: new Date() }} />
              </PopoverContent>
            </Popover>
          ) : (
            <label className={cn(field, "md:flex-[1_1_170px]")}>
              <span className={fieldLabel}>
                <CalendarIcon className="size-4 text-primary md:hidden" />
                {tab.when}
              </span>
              <input key={tab.whenType} type={tab.whenType} value={when} onChange={(e) => setWhen(e.target.value)} className={cn(fieldInput, "md:text-lg")} />
            </label>
          )}

          <span aria-hidden className="mx-4 h-px bg-border md:hidden" />

          <label className={cn(field, "md:flex-[1_1_150px]")} htmlFor={`${ids}-party`}>
            <span className={fieldLabel}>
              <User className="size-4 text-primary md:hidden" />
              {tab.who}
            </span>
            <select
              id={`${ids}-party`}
              value={party}
              onChange={(e) => setParty(Number(e.target.value))}
              className={cn(fieldInput, "cursor-pointer appearance-none")}
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {partyUnit(n)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="go mt-1 flex min-h-14 flex-none items-center justify-center gap-2.5 rounded-[16px] bg-primary px-[34px] text-[17px] font-semibold text-primary-foreground hover:bg-[#1E6B2A] dark:hover:bg-primary/90 md:mt-0 md:min-h-[72px] md:rounded-[18px] md:text-lg"
          >
            <Search className="size-[22px]" />
            {tab.cta}
          </button>
        </form>

        <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center">
          <span className="text-[14px] font-semibold md:mr-1 md:text-[15px]">Popular this week</span>
          <div className="swipe-row -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {POPULAR.map((p) => (
              <button
                key={p.q}
                type="button"
                onClick={() => go(p.q)}
                className="chip shrink-0 rounded-full bg-card px-4 py-2.5 text-[14px] hover:bg-[#EAF4EB] dark:hover:bg-accent md:text-[15px]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 text-[14px] font-medium sm:grid-cols-2 md:flex md:flex-wrap md:gap-7 md:text-[15px]">
          <span className="flex items-center gap-2.5">
            <ShieldCheck className="size-[22px] text-primary" />
            Look for the Verified badge
          </span>
          <span className="flex items-center gap-2.5">
            <Globe className="size-[22px] text-primary" />
            Birr or dollars, your choice
          </span>
          <a href="tel:+251708029422" className="flex items-center gap-2.5 hover:underline">
            <AlertTriangle className="size-[22px] text-primary" />
            24/7 support, +251 708 029 422
          </a>
          {planner}
        </div>

        {/* The bed stretches out from its headboard along the bottom of the card */}
        <div aria-hidden className="-mx-5 mt-2 h-14 overflow-hidden opacity-90 md:-mx-10 md:mt-[18px] md:h-[88px] lg:-mx-16 lg:h-[120px]">
          <svg viewBox="333 666 10334 668" width="100%" preserveAspectRatio="xMinYMax meet" className="hero-bed block">
            <path className="fill-[#CFE6D3] dark:fill-[#24583A]" d={LONG_BED} />
          </svg>
        </div>
      </div>
    </section>
  )
}
