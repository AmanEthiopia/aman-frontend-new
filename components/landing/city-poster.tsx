"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Pause, Play } from "lucide-react"
import { ArrowRight } from "@/components/brand/icons"
import { CITY_IDENTITIES, CityArt, getCityIdentity } from "@/components/brand/city-identity"
import { getCities } from "@/lib/api/content"
import { cn } from "@/lib/utils"

const SLIDE_MS = 5000
const count = CITY_IDENTITIES.length

/** Home hero card: the brand cities slide in one by one, all the same size. */
export function CityPoster({ className }: { className?: string }) {
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: -1 })
  const [playing, setPlaying] = useState(true)
  const [held, setHeld] = useState(false)
  // Backend slugs can differ from the brand keys
  const [slugs, setSlugs] = useState<Record<string, string>>({})

  const show = (next: number) =>
    setSlide((s) => (next === s.current ? s : { current: next, previous: s.current }))

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false)
    getCities()
      .then((cities) => {
        const found: Record<string, string> = {}
        for (const city of cities) {
          const key = getCityIdentity(city.slug)?.key
          if (key) found[key] = city.slug
        }
        setSlugs(found)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!playing || held) return
    const timer = setTimeout(
      () => setSlide((s) => ({ current: (s.current + 1) % count, previous: s.current })),
      SLIDE_MS,
    )
    return () => clearTimeout(timer)
  }, [playing, held, current])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Cities to visit"
      className={cn("relative grid min-w-0 overflow-hidden rounded-3xl text-white", className)}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
    >
      {CITY_IDENTITIES.map((city, i) => {
        const active = i === current
        return (
          <Link
            key={city.key}
            href={slugs[city.key] ? `/cities/${slugs[city.key]}` : "/cities"}
            inert={!active}
            className={cn(
              "flex min-w-0 flex-col [grid-area:1/1]",
              // The new city slides in over the one before it
              active && "z-10 transition-transform duration-700 ease-out motion-reduce:transition-none",
              !active && i !== previous && "invisible translate-x-full",
            )}
          >
            <CityArt identity={city} markSize={170} className="min-h-[260px] flex-1 lg:min-h-[340px]" />
            <span className="flex flex-col gap-1.5 px-7 pb-14 pt-6" style={{ backgroundColor: city.panel }}>
              <span lang="am" className="text-[40px] font-extrabold leading-tight">{city.amharic}</span>
              <span className="min-h-[3em] leading-normal">{city.about}</span>
              <span className="mt-1 flex items-center gap-2 text-[15px] font-semibold">
                Stays in {city.name}
                <ArrowRight className="size-4" />
              </span>
            </span>
          </Link>
        )
      })}

      <div className="absolute inset-x-5 bottom-3 z-20 flex items-center justify-between">
        <div className="flex">
          {CITY_IDENTITIES.map((city, i) => (
            <button
              key={city.key}
              type="button"
              aria-label={`Show ${city.name}`}
              aria-current={i === current}
              onClick={() => show(i)}
              className="flex h-8 items-center px-1"
            >
              <span className={cn("h-2 rounded-full bg-white transition-all", i === current ? "w-6" : "w-2 opacity-50")} />
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={playing ? "Pause the city slideshow" : "Play the city slideshow"}
          onClick={() => setPlaying((p) => !p)}
          className="flex size-8 items-center justify-center rounded-full hover:bg-white/15"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
    </section>
  )
}
