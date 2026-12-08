import { CalendarCheck, ThumbsUp } from "lucide-react"
import { Search, Sparkles } from "@/components/brand/icons"
import Link from "next/link"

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
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Simple Process
          </span>
          <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">How It Works</h1>
          <p className="text-lg text-muted-foreground">
            Finding and booking your ideal stay in Ethiopia is easy with Alga Alle
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, index) => (
            <div key={item.step} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="absolute right-0 top-10 hidden h-0.5 w-full translate-x-1/2 bg-border lg:block" />
              )}

              <Link href={item.href} className="group flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <item.icon className="h-8 w-8 text-primary" />
                  </div>
                  <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {item.step}
                  </span>
                </div>
                <h2 className="mb-2 text-lg font-semibold group-hover:text-primary transition-colors">{item.title}</h2>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
