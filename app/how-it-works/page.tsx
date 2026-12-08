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
        <section id="order" className="border-t border-border py-12">
          <div className="container mx-auto max-w-3xl px-4">
            <h2 className="text-2xl font-bold">How we choose what you see first</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
              <li>
                <strong className="text-foreground">Featured</strong> listings come first. Their providers paid for that
                place, and we accept only listings we verified. They always carry the &ldquo;Featured&rdquo; label.
              </li>
              <li>
                After them come verified listings with the best guest ratings. Many good reviews count more than one
                perfect score. If you&apos;re signed in, cities you saved or booked get a small lift.
              </li>
              <li>If you sort by price, rating or distance, payment changes nothing. The AI planner never looks at it.</li>
            </ul>
          </div>
        </section>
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
