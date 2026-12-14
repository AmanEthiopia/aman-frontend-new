"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "@/components/brand/icons"
import { CITY_IDENTITIES, getCityIdentity, type CityIdentity } from "@/components/brand/city-identity"
import { AnimatedCityArt } from "@/components/brand/city-marks"
import { getCities } from "@/lib/api/content"

function CityTile({ city, href, hidden }: { city: CityIdentity; href: string; hidden?: boolean }) {
  return (
    <Link
      href={href}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className="cc mr-3 flex w-[220px] flex-none snap-start flex-col md:mr-6 overflow-hidden rounded-[20px] bg-card shadow-[0_0_0_1px_#E4E3DC] outline-none dark:shadow-[0_0_0_1px_#24583A] sm:w-[260px] md:w-[300px] md:rounded-[24px]"
    >
      <AnimatedCityArt cityKey={city.key} markSize={96} className="h-[220px] sm:h-[260px] md:h-[300px] md:[&>svg:last-child]:size-[120px]" />
      <span className="flex flex-col gap-1 px-[18px] pb-5 pt-4 md:px-[22px] md:pb-[22px] md:pt-[18px]">
        <span className="flex items-baseline justify-between gap-2.5">
          <span className="font-display text-[22px] leading-tight md:text-[26px]">{city.name}</span>
          <span lang="am" translate="no" className="text-base font-bold md:text-lg">
            {city.amharic}
          </span>
        </span>
        <span className="text-sm text-muted-foreground">{city.line}</span>
      </span>
    </Link>
  )
}

/** "Pick a city": the row drifts on its own (hover or focus stops it); on phones it's a swipe row. */
export function CitiesSection() {
  // Backend slugs can differ from the brand keys
  const [slugs, setSlugs] = useState<Record<string, string>>({})
  const [visible, setVisible] = useState(true)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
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

  // Off screen, nothing needs to move
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const href = (key: string) => (slugs[key] ? `/cities/${slugs[key]}` : "/cities")

  return (
    <section ref={ref} data-still={!visible} aria-labelledby="cities-title" className="flex flex-col gap-6 pt-16 md:gap-7 lg:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4 px-4 md:px-[5%]">
        <div className="flex flex-col gap-2">
          <h2 id="cities-title" className="text-[30px] leading-tight md:text-[44px]">Pick a city</h2>
          <p className="text-[15px] text-muted-foreground md:text-[17px]">
            Every city has its own colour, pattern and mark.
            <span className="hidden md:inline"> Hover to stop the row.</span>
          </p>
        </div>
        <Link href="/cities" className="flex items-center gap-2 font-semibold text-primary hover:underline">
          All cities
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="mq swipe-row scroll-pl-4 overflow-x-auto pb-2 pt-1 md:overflow-hidden">
        <div className="mq-track flex w-max pl-4 pr-1 [--mq-pad:1rem] max-md:[animation:none] md:pl-[5vw] md:pr-0 md:[--mq-pad:5vw]">
          {CITY_IDENTITIES.map((c) => (
            <CityTile key={c.key} city={c} href={href(c.key)} />
          ))}
          {/* Second copy closes the loop; screen readers and phones skip it */}
          {CITY_IDENTITIES.map((c) => (
            <span key={`${c.key}-loop`} className="contents max-md:hidden">
              <CityTile city={c} href={href(c.key)} hidden />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
