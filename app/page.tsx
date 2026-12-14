import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { HeroSection } from "@/components/landing/hero-section"
import { CitiesSection } from "@/components/landing/cities-section"
import { PlacesFeedSection } from "@/components/landing/places-feed-section"
import { TrustSection } from "@/components/landing/trust-section"
import { PlannerConciergeSection } from "@/components/landing/planner-concierge-section"
import { FloatingAIAssistant } from "@/components/ai/floating-assistant"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <CitiesSection />
        <PlacesFeedSection />
        <TrustSection />
        <PlannerConciergeSection />
      </main>
      <Footer className="mt-20 lg:mt-28" />
      <FloatingAIAssistant />
    </div>
  )
}
