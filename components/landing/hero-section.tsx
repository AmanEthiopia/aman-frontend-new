"use client"

import { useEffect, useId, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { DateRange } from "react-day-picker"
import { ArrowRight, Calendar as CalendarIcon, MapPin, Search, ShieldCheck, Sparkles, User } from "@/components/brand/icons"
import { CITY_IDENTITIES, CityArt, getCityIdentity } from "@/components/brand/city-identity"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { HERO_SEARCH_TABS } from "@/components/landing/hero-search-tabs"
import { getCities } from "@/lib/api/content"
import { FEATURES } from "@/lib/config/features"
import { useApp } from "@/lib/contexts/app-context"
import { cn } from "@/lib/utils"

const DEFAULT_PARTY = 2
const tabs = HERO_SEARCH_TABS.filter((t) => !t.flag || FEATURES[t.flag])
const poster = CITY_IDENTITIES[1] // Lalibela

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const toLabel = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })

const field = "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-2.5 md:basis-[150px] text-left focus-within:bg-muted"
const fieldLabel = "block text-[13px] font-semibold"
const fieldInput = "w-full min-w-0 border-0 bg-transparent p-0 text-[15px] outline-none placeholder:text-muted-foreground"

export function HeroSection() {
  const router = useRouter()
  const { setIsAIAssistantOpen } = useApp()
  const ids = useId()
  const [tabIndex, setTabIndex] = useState(0)
  const [where, setWhere] = useState("")
  const [range, setRange] = useState<DateRange | undefined>()
  const [when, setWhen] = useState("")
  const [party, setParty] = useState(DEFAULT_PARTY)
  // The backend's slug for the poster city may differ from the brand key
  const [posterHref, setPosterHref] = useState("/cities")
  const tab = tabs[tabIndex] ?? tabs[0]

  useEffect(() => {
    getCities()
      .then((cities) => {
        const match = cities.find((c) => getCityIdentity(c.slug)?.key === poster.key)
        if (match) setPosterHref(`/cities/${match.slug}`)
      })
      .catch(() => {})
  }, [])

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (where.trim()) params.set("search", where.trim())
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

  const rangeLabel = range?.from ? `${toLabel(range.from)}${range.to ? ` – ${toLabel(range.to)}` : ""}` : ""

  return (
    <section className="flex flex-col items-stretch gap-6 px-4 pt-4 md:px-[5%] lg:flex-row lg:gap-8 lg:pt-6">
      <div className="flex min-w-0 flex-col gap-6 rounded-3xl bg-muted p-6 md:p-10 lg:flex-[2.3] lg:gap-7 lg:p-14">
        <h1 className="max-w-[22ch] text-balance text-[clamp(34px,4vw,56px)] leading-[1.06]">
          Trusted stays &amp; local intelligence for Ethiopia.
        </h1>
        <p className="max-w-[560px] text-[17px] leading-relaxed md:text-lg">
          Hotels, restaurants, transport and experiences, from budget stays to luxury retreats, found with local
          expertise.
        </p>

        <div role="tablist" aria-label="Search category" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-card p-1 [scrollbar-width:none]">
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
                  "flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors md:px-[18px]",
                  selected ? "bg-forest text-white dark:bg-mint dark:text-forest" : "hover:text-primary",
                )}
              >
                <t.icon className="size-[18px]" />
                {t.label}
              </button>
            )
          })}
        </div>

        <form onSubmit={submitSearch} className="flex flex-col gap-1 rounded-[22px] bg-card p-2 md:flex-row md:flex-wrap md:items-center">
          <label className={field}>
            <MapPin className="size-5 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className={fieldLabel}>{tab.where}</span>
              <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder={tab.whereHint} className={fieldInput} />
            </span>
          </label>

          {tab.whenType === "range" ? (
            <Popover>
              <PopoverTrigger className={cn(field, "cursor-pointer outline-none focus-visible:bg-muted")}>
                <CalendarIcon className="size-5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className={fieldLabel}>{tab.when}</span>
                  <span className={cn("block truncate text-[15px]", !rangeLabel && "text-muted-foreground")}>{rangeLabel || tab.whenHint}</span>
                </span>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-2">
                <Calendar mode="range" selected={range} onSelect={setRange} disabled={{ before: new Date() }} />
              </PopoverContent>
            </Popover>
          ) : (
            <label className={field}>
              <CalendarIcon className="size-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className={fieldLabel}>{tab.when}</span>
                <input key={tab.whenType} type={tab.whenType} value={when} onChange={(e) => setWhen(e.target.value)} className={fieldInput} />
              </span>
            </label>
          )}

          <label className={field} htmlFor={`${ids}-party`}>
            <User className="size-5 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className={fieldLabel}>{tab.who}</span>
              <select id={`${ids}-party`} value={party} onChange={(e) => setParty(Number(e.target.value))} className={cn(fieldInput, "cursor-pointer appearance-none")}>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? tab.whoUnit.replace(/s$/, "").replace(/^people$/, "person") : tab.whoUnit}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <button type="submit" className="flex items-center justify-center gap-2 rounded-[16px] bg-primary px-[26px] py-[17px] font-semibold text-primary-foreground transition-colors hover:bg-[#24792F] dark:hover:bg-primary/90">
            <Search className="size-[18px]" />
            {tab.cta}
          </button>
        </form>

        <div className="flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-medium">
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-[18px] text-primary" />
            Look for the Verified badge
          </span>
          {FEATURES.AI_PLANNER ? (
            <Link href="/planner" className="flex items-center gap-2 font-semibold text-accent-foreground hover:underline">
              <Sparkles className="size-[18px] text-primary" />
              Not sure where to go? Ask our AI planner →
            </Link>
          ) : (
            <button type="button" onClick={() => setIsAIAssistantOpen(true)} className="flex items-center gap-2 font-semibold text-accent-foreground hover:underline">
              <Sparkles className="size-[18px] text-primary" />
              Not sure where to go? Ask our AI →
            </button>
          )}
        </div>
      </div>

      <Link href={posterHref} className="flex min-w-0 flex-col overflow-hidden rounded-3xl text-white lg:flex-1">
        <CityArt identity={poster} markSize={170} className="min-h-[260px] flex-1 lg:min-h-[340px]" />
        <span className="flex flex-col gap-1.5 px-7 py-6" style={{ backgroundColor: poster.panel }}>
          <span lang="am" className="text-[40px] font-extrabold leading-tight">{poster.amharic}</span>
          <span className="leading-normal">{poster.line}</span>
          <span className="mt-1 flex items-center gap-2 text-[15px] font-semibold">
            Stays in {poster.name}
            <ArrowRight className="size-4" />
          </span>
        </span>
      </Link>
    </section>
  )
}
