import { Footer } from "@/components/ui/footer"
import { Header } from "@/components/ui/header"
import { TestimonialsSection } from "@/components/landing/testimonials-section"

export const metadata = {
  title: "Testimonials | Alga Alle",
  description: "Reviews from travelers who booked with Alga Alle, and a place to share your own.",
}

export default function TestimonialsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <TestimonialsSection />
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
