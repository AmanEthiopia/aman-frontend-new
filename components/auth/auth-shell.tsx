import type { ReactNode } from "react"
import Link from "next/link"
import { AlgaAleWordmark } from "@/components/brand/alga-ale-logo"
import { CITY_IDENTITIES, CityArt } from "@/components/brand/city-identity"

// Order from the design: six cities, then a second pass so no two neighbours match
const WALL = [0, 1, 2, 3, 4, 5, 2, 0, 1, 5, 3, 4, 1, 4, 0].map((i) => CITY_IDENTITIES[i])

/** Sign-in and register: the form on a sheet over a wall of city identities. */
export function AuthShell({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-forest lg:flex-row">
      <div aria-hidden className="relative h-[34vh] min-h-56 overflow-hidden lg:h-auto lg:flex-1">
        <div className="absolute -inset-x-[12%] -top-[8%] grid origin-[50%_30%] rotate-[-6deg] grid-cols-3 gap-2.5 p-2.5 lg:gap-4">
          {WALL.map((city, i) => (
            <CityArt key={i} identity={city} markSize={56} className="aspect-[3/4] rounded-[14px] [&_img]:h-auto [&_img]:w-[42%]" />
          ))}
        </div>
      </div>
      <main className="relative z-10 -mt-8 flex flex-1 flex-col items-center rounded-t-[32px] bg-background px-6 pb-10 pt-8 lg:mt-0 lg:w-[520px] lg:flex-none lg:justify-center lg:overflow-y-auto lg:rounded-l-[32px] lg:rounded-tr-none lg:px-12">
        <div className="flex w-full max-w-[400px] flex-col gap-5">
          <Link href="/" className="w-fit" aria-label="Alga Alle home">
            <AlgaAleWordmark size={32} />
          </Link>
          <div>
            <h1 className="text-[26px] leading-tight">{title}</h1>
            {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
