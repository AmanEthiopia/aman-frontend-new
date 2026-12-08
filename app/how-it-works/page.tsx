import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Footer } from "@/components/ui/footer"
import { Header } from "@/components/ui/header"
import { HowItWorksSection } from "@/components/landing/how-it-works-section"

export const metadata = {
  title: "How it works | Alga Alle",
  description: "How to find, plan and book a stay, trip, guide or driver in Ethiopia with Alga Alle.",
}

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <HowItWorksSection />
        <section className="border-t border-border py-12">
          <div className="container mx-auto flex flex-col items-center gap-5 px-4 text-center">
            <p className="text-muted-foreground">Still have a question, or want to list your own place?</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/help">Visit the Help Center</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/host">How it works for hosts</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
