import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { Phone, Users, Eye, Lock } from "lucide-react"
import { Shield, AlertTriangle, MapPin } from "@/components/brand/icons"
import Link from "next/link"
import { CardGrid, ForestBand, InfoCard, PageHero, PageSection, cta } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"

export const metadata = {
  title: "Safety Guidelines — Alga Alle",
  description: "How Alga Alle keeps travelers safe and what to do in an emergency.",
}

const guidelines = [
  {
    icon: Shield,
    title: "Look for the Verified badge",
    description:
      "Our team reviews hotels, restaurants and transport providers one by one. The Verified badge appears only on listings that have passed that review — check for it before you book.",
  },
  {
    icon: Eye,
    title: "Photo checks",
    description:
      "We compare provider photos with reviews and other sources to catch misrepresentation. If photos don't match what guests report, we hold the listing until it is checked again.",
  },
  {
    icon: Lock,
    title: "Private stays",
    description:
      "Don't want your place and dates known? Choose \"Keep my identity private\" when you book. The provider sees \"Private guest\" and can open your name only around check-in. We record it and tell you each time.",
  },
  {
    icon: MapPin,
    title: "Know your location",
    description:
      "Save the address and emergency contacts for your accommodation before arrival. Share your itinerary with a trusted person at home. Use our AI Travel Planner's area safety notes for neighbourhood-level guidance.",
  },
  {
    icon: Users,
    title: "Trust your gut",
    description:
      "If a situation feels unsafe — at an accommodation, during transport, or on a tour — remove yourself immediately. No booking is worth your personal safety. Call our 24/7 support line and we will help.",
  },
  {
    icon: AlertTriangle,
    title: "Report issues straight away",
    description:
      "If a provider behaves in a way that feels unsafe, illegal, or very different from their listing, use the Report button or email safety@algalle.com. Your report helps protect future travelers.",
  },
]

const emergency = [
  { label: "Police", number: "991", tel: "991" },
  { label: "Ambulance", number: "907", tel: "907" },
  { label: "24/7 support", number: "+251 708 029 422", tel: "+251708029422" },
]

const responsibilities = [
  "Read provider listings, policies and reviews before booking.",
  "Hold appropriate travel insurance for your trip to Ethiopia.",
  "Check current travel advisories issued by your home country's government.",
  "Respect local customs, laws and the natural environment of Ethiopia.",
]

export default function SafetyGuidelinesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          eyebrow="Your safety"
          title="Safety guidelines"
          aside={
            <div className="flex w-full flex-col justify-between gap-6 rounded-3xl bg-forest p-6 text-white md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-[14px] bg-destructive text-white">
                  <Phone className="size-6" />
                </span>
                <p className="text-xl font-semibold">In an emergency</p>
              </div>
              <ul className="flex flex-col divide-y divide-white/15">
                {emergency.map((e) => (
                  <li key={e.label} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="text-mint-soft">{e.label}</span>
                    <a href={`tel:${e.tel}`} className={cn("whitespace-nowrap font-semibold tabular-nums hover:text-mint", e.number.length > 4 ? "text-lg" : "text-2xl")}>
                      {e.number}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-mint-soft">
                In a life-threatening emergency, always contact local authorities first.
              </p>
            </div>
          }
        >
          <p className="text-muted-foreground">
            Alga Alle is built on trust. Here is how we protect you — and how you can stay safe while travelling in
            Ethiopia.
          </p>
        </PageHero>

        <PageSection title="How we look out for you">
          <CardGrid>
            {guidelines.map((item) => (
              <InfoCard key={item.title} icon={item.icon} title={item.title}>
                {item.description}
              </InfoCard>
            ))}
          </CardGrid>
        </PageSection>

        <PageSection
          narrow
          title="Your part"
          lead="Travel always carries some personal responsibility. We ask every traveler to:"
        >
          <ul className="flex flex-col gap-3 text-[17px] leading-relaxed">
            {responsibilities.map((r) => (
              <li key={r} className="flex gap-3">
                <span className="mt-2.5 size-2 shrink-0 rounded-full bg-primary" />
                <span>{r}</span>
              </li>
            ))}
            <li className="flex gap-3">
              <span className="mt-2.5 size-2 shrink-0 rounded-full bg-primary" />
              <span>
                Report any safety concerns promptly to{" "}
                <a href="mailto:safety@algalle.com" className="font-medium text-primary hover:underline">
                  safety@algalle.com
                </a>
                .
              </span>
            </li>
          </ul>
        </PageSection>

        <ForestBand
          title="The Alga Alle safety promise."
          actions={
            <>
              <a href="mailto:safety@algalle.com" className={cn(cta.base, cta.light)}>
                safety@algalle.com
              </a>
              <a href="tel:+251708029422" className={cn(cta.base, cta.outline)}>
                +251 708 029 422
              </a>
            </>
          }
        >
          <p>
            If a booking fails, a provider behaves dishonestly, or something goes wrong through no fault of yours,{" "}
            <strong className="text-white">Alga Alle steps in</strong>. Report a problem from your booking or the listing page, and our team
            investigates, mediates with the provider and, where possible, arranges a refund or an alternative. You are never alone
            on your journey.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link href="/privacy" className="underline-offset-4 hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="underline-offset-4 hover:underline">Terms of Service</Link>
            <Link href="/about" className="underline-offset-4 hover:underline">About Alga Alle</Link>
          </p>
        </ForestBand>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
