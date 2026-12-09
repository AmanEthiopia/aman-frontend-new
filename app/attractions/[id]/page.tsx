"use client"

import { useMoney } from "@/lib/hooks/use-money"
import type React from "react"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { TrustBadge } from "@/components/shared/trust-badge"
import { FloatingAIAssistant } from "@/components/ai/floating-assistant"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getAttractionBySlug, getAttractions } from "@/lib/api/content"
import { APIError } from "@/lib/api/client"
import { getMediaUrl } from "@/lib/utils/media"
import { addRecentlyViewed } from "@/lib/utils/recently-viewed"
import type { Attraction } from "@/lib/api/content"
import { Phone, Mail, ArrowLeft, AlertCircle, Clock, Banknote, Users, Star } from "lucide-react"
import { Globe, Heart } from "@/components/brand/icons"
import { Skeleton } from "@/components/ui/skeleton"
import { useApp } from "@/lib/contexts/app-context"
import { AddToItineraryButton } from "@/components/itinerary/add-to-itinerary-button"
import { ReviewsSection } from "@/components/reviews/reviews-section"
import { LocationMap } from "@/components/location/location-map"
import { ShareButton } from "@/components/shared/share-button"

export default function AttractionDetailPage() {
  const money = useMoney()
  const params = useParams()
  const slug = params.id as string
  const [attraction, setAttraction] = useState<Attraction | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toggleSavedItem, isItemSaved } = useApp()

  useEffect(() => {
    async function loadAttraction() {
      setLoading(true)
      setError(null)

      try {
        // Try to fetch by slug first
        const data = await getAttractionBySlug(slug)
        setAttraction(data)
        addRecentlyViewed({
          id: data.id,
          type: "attraction",
          name: data.name,
          imageUrl: data.photo_url || "",
          slug: data.slug,
          location: data.address || data.city_name || "",
        })
      } catch (err) {
        // Fallback to search if direct slug fails
        try {
          const attractionsData = await getAttractions({ search: slug })
          const found = attractionsData.find((a: Attraction) => 
            a.slug === slug || a.id === slug || a.name?.toLowerCase().includes(slug.toLowerCase())
          )
          
          if (found) {
            setAttraction(found)
            return
          }
        } catch {}
        
        // If both methods fail, show error
        if (err instanceof APIError) {
          setError(err.message)
        } else {
          setError("Failed to load attraction details. Please try again.")
        }
      } finally {
        setLoading(false)
      }
    }

    loadAttraction()
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <div className="px-4 md:px-[5%] py-8">
            <Skeleton className="mb-4 h-6 w-32" />
            <Skeleton className="mb-4 h-[400px] w-full rounded-xl" />
            <div className="grid gap-8 lg:grid-cols-3">
              <Skeleton className="h-96 lg:col-span-2" />
              <Skeleton className="h-96" />
            </div>
          </div>
        </main>
        <Footer className="mt-16 lg:mt-24" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <div className="px-4 md:px-[5%] py-12">
            <Link href="/attractions" className="mb-6 flex items-center gap-2 text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" />
              Back to Attractions
            </Link>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        </main>
        <Footer className="mt-16 lg:mt-24" />
      </div>
    )
  }

  if (!attraction) return null

  const isSaved = isItemSaved(`attraction-${attraction.id}`)

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="px-4 md:px-[5%] py-8">
          {/* Breadcrumb */}
          <Link href="/attractions" className="mb-6 flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" />
            Back to Attractions
          </Link>

          {/* Header with Title and Actions */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold">{attraction.name}</h1>
              {attraction.category && (
                <p className="mt-2 text-lg text-muted-foreground capitalize">{attraction.category}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => toggleSavedItem(`attraction-${attraction.id}`)}
              >
                <Heart className={`h-4 w-4 ${isSaved ? "fill-current text-red-500" : ""}`} />
              </Button>
              <ShareButton title={attraction.name} />
              <AddToItineraryButton
                itemType="attraction"
                itemId={attraction.id}
                itemName={attraction.name}
              />
            </div>
          </div>

{/* Main Content Grid */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2">
              {/* Hero Image */}
              <div className="mb-8 overflow-hidden rounded-xl">
                <img
                  src={getMediaUrl(attraction.photo_url) || "/placeholder.svg?height=400&width=800&query=attraction"}
                  alt={attraction.name}
                  className="h-96 w-full object-cover"
                />
              </div>

              {/* Description */}
              {attraction.description && (
                <Card className="mb-8">
                  <CardContent className="pt-6">
                    <h2 className="mb-4 text-xl font-semibold">About</h2>
                    <p className="whitespace-pre-line text-muted-foreground">{attraction.description}</p>
                  </CardContent>
                </Card>
              )}

              {/* Key Information */}
              <div className="mb-8 grid gap-4 md:grid-cols-2">
                {attraction.entry_fee && (
                  <Card>
                    <CardContent className="flex items-center gap-4 pt-6">
                      <Banknote className="h-8 w-8 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Entry Fee</p>
                        <p className="text-lg font-semibold">{money(attraction.entry_fee)}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {attraction.best_time_to_visit && (
                  <Card>
                    <CardContent className="flex items-center gap-4 pt-6">
                      <Clock className="h-8 w-8 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Best Time</p>
                        <p className="text-lg font-semibold">{attraction.best_time_to_visit}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Right Column - Booking Card */}
            <div>
              <Card className="sticky top-20">
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold">{attraction.address || attraction.city_name || "Not specified"}</p>
                    </div>
                    {attraction.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-5 w-5 fill-adey text-adey" />
                        <span className="font-semibold">{attraction.rating}</span>
                      </div>
                    )}
                  </div>

                  <div className="mb-6 space-y-2 border-t pt-4">
                    {attraction.contact_phone && (
                      <a href={`tel:${attraction.contact_phone}`} className="flex items-center gap-2 text-primary hover:underline">
                        <Phone className="h-4 w-4" />
                        {attraction.contact_phone}
                      </a>
                    )}
                    {attraction.contact_email && (
                      <a href={`mailto:${attraction.contact_email}`} className="flex items-center gap-2 text-primary hover:underline">
                        <Mail className="h-4 w-4" />
                        {attraction.contact_email}
                      </a>
                    )}
                    {attraction.website && (
                      <a href={attraction.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                        <Globe className="h-4 w-4" />
                        Website
                      </a>
                    )}
                  </div>

                  {attraction.entry_fee && (
                    <div className="mb-4 rounded-lg bg-muted/60 p-3 text-sm">
                      <p className="font-medium flex items-center gap-1.5">
                        <Banknote className="h-4 w-4 text-primary" />
                        Entry Fee: {money(attraction.entry_fee)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Payment or ticket may be required at the venue.
                      </p>
                    </div>
                  )}
                  <Link href="/itinerary">
                    <Button variant="outline" className="w-full mb-2" size="lg">
                      Plan Visit
                    </Button>
                  </Link>
                  <AddToItineraryButton
                    itemType="attraction"
                    itemId={attraction.id}
                    itemName={attraction.name}
                    variant="default"
                    size="lg"
                    className="w-full"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Location */}
            {((attraction as any).latitude != null && (attraction as any).longitude != null) && (
              <div className="lg:col-span-2 mt-8">
                <h2 className="mb-3 text-xl font-semibold">Location</h2>
                <LocationMap
                  latitude={(attraction as any).latitude}
                  longitude={(attraction as any).longitude}
                  name={attraction.name}
                  address={[attraction.address, attraction.city_name].filter(Boolean).join(", ")}
                />
              </div>
            )}

            {/* Reviews Section */}
            <div className="lg:col-span-2 mt-8">
              <ReviewsSection
                contentType="attraction"
                contentId={attraction.id}
                averageRating={attraction.rating || 0}
                reviewCount={attraction.review_count || 0}
              />
            </div>
          </div>
        </div>
      </main>
      <FloatingAIAssistant />
      <Footer className="mt-16 lg:mt-24" />
    </div>
  )
}
