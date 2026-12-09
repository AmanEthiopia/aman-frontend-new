import { CalendarCheck, ThumbsUp } from "lucide-react"
import { Search, Sparkles } from "@/components/brand/icons"
import Link from "next/link"
import { IconTile, PageHero, pageX } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Discover",
    description: "Browse hotels, restaurants, transport, guides and experiences across Ethiopia, with prices in birr.",
    href: "/hotels",
  },
  {
    icon: Sparkles,
    step: "02",
    title: "Plan with AI",
    description: "Use our AI assistant to get personalized recommendations and build your perfect trip.",
    href: "/planner",
  },
  {
    icon: CalendarCheck,
    step: "03",
    title: "Request Booking",
    description: "Send your dates straight to the provider. They confirm, and you arrange payment with them.",
    href: "/experiences",
  },
  {
    icon: ThumbsUp,
    step: "04",
    title: "Travel with Trust",
    description: "Message your provider any time, call our 24/7 line if something goes wrong, and leave a review after.",
    href: "/safety",
  },
]

export function HowItWorksSection() {
  return (
    <>
      <PageHero eyebrow="Simple process" title="How it works">
        <p>Finding and booking your stay in Ethiopia is easy with Alga Alle.</p>
      </PageHero>
      <section className={cn("pt-6", pageX)}>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => (
            <li key={item.step}>
              <Link
                href={item.href}
                className="group flex h-full flex-col gap-3 rounded-3xl bg-muted p-6 transition-colors hover:bg-mint-soft/60 md:p-8 dark:hover:bg-forest"
              >
                <div className="flex items-center justify-between">
                  <IconTile icon={item.icon} />
                  <span className="font-display text-4xl text-primary/30">{item.step}</span>
                </div>
                <h2 className="mt-1 font-sans text-xl font-semibold group-hover:text-primary">{item.title}</h2>
                <p className="leading-relaxed text-muted-foreground">{item.description}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
