"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { ArrowRight } from "@/components/brand/icons"
import { BedPlaceholder } from "@/components/brand/bed-loader"
import { CITY_IDENTITIES, getCityIdentity } from "@/components/brand/city-identity"
import { CityCard } from "@/components/shared/city-card"
import { citySummary } from "@/lib/utils/city-summary"
import { Skeleton } from "@/components/ui/skeleton"
import { getCities, type City } from "@/lib/api/content"
import { searchHotels } from "@/lib/api/hotels"
import { getRestaurantsPaginated } from "@/lib/api/restaurants"
import { getExperiencesPaginated } from "@/lib/api/experiences"

// Live counts for each city
interface CityCounts {
  hotels: number
  restaurants: number
  experiences: number
  loading: boolean
}

export function CitiesSection() {
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(true)
  const [liveCounts, setLiveCounts] = useState<Record<string, CityCounts>>({})

  // Fetch live counts for a single city using the same APIs as listing pages
  const fetchCityCounts = useCallback(async (city: City) => {
    const citySlug = city.slug
    
    // Initialize with loading state and backend counts as fallback
    setLiveCounts(prev => ({
      ...prev,
      [citySlug]: {
        hotels: city.hotels_count || 0,
        restaurants: city.restaurants_count || 0,
        experiences: city.experiences_count || 0,
        loading: true,
      }
    }))

    try {
      // Fetch from paginated endpoints to get accurate total counts
      const [hotelsRes, restaurantsRes, experiencesRes] = await Promise.all([
        searchHotels({ city: citySlug }).catch(() => ({ count: 0 })),
        getRestaurantsPaginated({ city: citySlug }).catch(() => ({ count: 0 })),
        getExperiencesPaginated({ city: citySlug }).catch(() => ({ count: 0 })),
      ])

      setLiveCounts(prev => ({
        ...prev,
        [citySlug]: {
          hotels: hotelsRes.count ?? city.hotels_count ?? 0,
          restaurants: restaurantsRes.count ?? city.restaurants_count ?? 0,
          experiences: experiencesRes.count ?? city.experiences_count ?? 0,
          loading: false,
        }
      }))
    } catch {
      // Keep backend counts if live fetch fails
      setLiveCounts(prev => ({
        ...prev,
        [citySlug]: {
          ...prev[citySlug],
          loading: false,
        }
      }))
    }
  }, [])

  useEffect(() => {
    async function loadCities() {
      try {
        const data = await getCities()
        // The six cities with a brand identity lead, in brand order; other popular cities fill any gap
        const branded = CITY_IDENTITIES.flatMap((i) => data.find((c) => getCityIdentity(c.slug)?.key === i.key) ?? [])
        const rest = data.filter((c) => c.is_popular && !branded.includes(c))
        const displayCities = [...branded, ...rest].slice(0, 6)
        setCities(displayCities)
        
        // Fetch live counts for each city in parallel
        displayCities.forEach(city => fetchCityCounts(city))
      } catch (err) {
        // Silent fail - cities just won't show
      } finally {
        setLoading(false)
      }
    }
    loadCities()
  }, [fetchCityCounts])

  return (
    <section className="flex flex-col gap-7 px-4 pt-20 md:px-[5%] lg:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl md:text-[40px] md:leading-tight">Featured cities</h2>
          <p className="text-[17px] text-muted-foreground">Each city has its own colour, pattern and mark.</p>
        </div>
        <Link href="/cities" className="flex items-center gap-2 font-semibold text-primary hover:underline">
          View all cities
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="flex aspect-[4/3] items-center justify-center rounded-xl">
              <BedPlaceholder />
            </Skeleton>
          ))}
        </div>
      ) : cities.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">No cities available yet</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((city) => {
            const c = liveCounts[city.slug]
            return (
              <CityCard
                key={city.id}
                city={city}
                summary={c && !c.loading ? citySummary(c) : null}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
