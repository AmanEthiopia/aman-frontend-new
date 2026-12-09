import Link from "next/link"
import { ForestBand, PageSection, cta } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"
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
        <PageSection id="order" title="How we choose what you see first" narrow>
          <ul className="space-y-4 text-[17px] leading-relaxed text-muted-foreground">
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
        </PageSection>
        <ForestBand
          title="Still have a question?"
          actions={
            <>
              <Link href="/help" className={cn(cta.base, cta.light)}>Visit the Help Center</Link>
              <Link href="/host" className={cn(cta.base, cta.outline)}>How it works for hosts</Link>
            </>
          }
        >
          Or want to list your own place? We&apos;re here to help.
        </ForestBand>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
