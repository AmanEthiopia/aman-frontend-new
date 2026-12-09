import Link from "next/link"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { CardGrid, ForestBand, IconTile, InfoCard, PageHero, PageSection, cta } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"
import {
  Users,
  TrendingUp,
  Star,
  Briefcase,
  Building2,
  Plane,
  HandshakeIcon,
  Mail,
  ExternalLink,
} from "lucide-react"
import { Globe, Shield, ArrowRight, MapPin, MessageCircle } from "@/components/brand/icons"

// ─── Data ─────────────────────────────────────────────────────────────────────

const benefits = [
  {
    icon: Globe,
    title: "Reach Global Travelers",
    body: "Connect with thousands of international visitors, diplomats, and business travelers who use Alga Alle as their trusted platform for discovering and booking services across Ethiopia.",
  },
  {
    icon: TrendingUp,
    title: "Grow Your Revenue",
    body: "Our platform handles discovery, booking logistics, and payment processing — so you focus on delivering great experiences while we bring you qualified bookings.",
  },
  {
    icon: Shield,
    title: "Verified & Trusted",
    body: "Our team reviews every partner. Listings that pass carry the Verified badge, a sign of quality travelers look for.",
  },
  {
    icon: Users,
    title: "Dedicated Support",
    body: "You get a direct line to our team. From onboarding to ongoing optimization, we help you present your service in the best possible light.",
  },
  {
    icon: Star,
    title: "Reviews & Reputation",
    body: "Build a review profile that compounds over time. Travelers trust peer reviews — and our review system is designed to be fair and transparent.",
  },
  {
    icon: Briefcase,
    title: "Tools Built for Providers",
    body: "Manage bookings, view earnings, assign resources, and communicate with guests — all from a single, purpose-built provider dashboard.",
  },
]

const partnerTypes = [
  {
    icon: Building2,
    title: "Hotels & Lodges",
    description: "From boutique guesthouses to luxury resorts — list your property, manage room availability in real-time, and reach travelers who are actively planning their stay in Ethiopia.",
  },
  {
    icon: Plane,
    title: "Tour Operators & Guides",
    description: "Offer curated multi-day trips or private guided experiences. Our platform handles departure scheduling, seat management, and group bookings end-to-end.",
  },
  {
    icon: HandshakeIcon,
    title: "Diplomatic & Corporate Travel",
    description: "Provide reliable, vetted transport, accommodation, and concierge services for embassies, international organizations, and corporate delegations visiting Ethiopia.",
  },
  {
    icon: MapPin,
    title: "Transport & Drivers",
    description: "Register your vehicles and drivers, set your services and pricing, and accept bookings for airport transfers, city tours, intercity routes, and more.",
  },
]

const founders = [
  {
    name: "Mulubrhan Legesse",
    role: "Co-Founder & CEO",
    bio: "Builder of Alga Alle. Passionate about unlocking Ethiopia's tourism potential through technology.",
    linkedin: "https://www.linkedin.com/in/mulubrhan-legesse/",
    portfolio: "https://v0-mulubrhan.vercel.app/",
    email: "legesse.mulubrhan@gmail.com",
    whatsapp: "+251708029422",
    initials: "ML",
  },
  {
    name: "Fitsum Getachew",
    role: "Co-Founder",
    bio: "Driving partnerships and growth at Alga Alle. Committed to creating world-class travel experiences rooted in Ethiopian culture.",
    linkedin: "https://www.linkedin.com/in/fitsum-getachew/",
    portfolio: "",
    email: "fitsumgetachewtola@gmail.com",
    whatsapp: "+251709192541",
    initials: "FG",
  },
]

// ─── Page ──────────────────────────────────────────────────────────────────────

const stats = [
  { value: "500+", label: "Active travelers" },
  { value: "50+", label: "Listed properties" },
  { value: "4.8★", label: "Average rating" },
  { value: "24/7", label: "Support" },
]

const steps = [
  { title: "Create your provider account", body: "Sign up as a provider and complete your profile. No subscription fee to get started." },
  { title: "List your services", body: "Add your hotel, tour, driver service, or guide profile with photos, pricing, and availability." },
  { title: "Get reviewed", body: "Our team reviews your listing. Once it passes, it carries the Alga Alle Verified badge." },
  { title: "Accept bookings & get paid", body: "Receive booking requests, confirm them from your dashboard, and receive payouts directly." },
]

const linkClass = "flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"

export default function PartnerWithUsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          eyebrow="For hotels, guides & transport"
          title="Partner with Alga Alle"
          actions={
            <>
              <Link href="/register?role=provider" className={cn(cta.base, cta.forest)}>
                Become a partner
                <ArrowRight className="size-5" />
              </Link>
              <a href="#contact" className={cn(cta.base, cta.outline, "border-forest/30")}>
                Talk to our team
              </a>
            </>
          }
          aside={
            <div className="grid w-full grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/15 text-white">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col justify-center gap-1 bg-forest p-6 md:p-8">
                  <p className="text-[40px] font-semibold leading-none text-mint">{stat.value}</p>
                  <p className="text-sm text-mint-soft">{stat.label}</p>
                </div>
              ))}
            </div>
          }
        >
          <p className="text-muted-foreground">
            Join Ethiopia&apos;s fastest-growing travel platform. Reach thousands of travelers, manage bookings
            effortlessly, and grow your business with tools built for Ethiopian hospitality providers.
          </p>
        </PageHero>

        <PageSection title="Who we partner with" lead="From boutique hotels to diplomatic travel coordinators.">
          <CardGrid className="lg:grid-cols-4">
            {partnerTypes.map((type) => (
              <InfoCard key={type.title} icon={type.icon} title={type.title}>
                {type.description}
              </InfoCard>
            ))}
          </CardGrid>
        </PageSection>

        <PageSection title="Why partner with Alga Alle?" lead="Built by Ethiopians, for the world.">
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <div key={b.title} className="flex gap-4">
                <IconTile icon={b.icon} />
                <div>
                  <h3 className="text-lg font-semibold">{b.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{b.body}</p>
                </div>
              </div>
            ))}
          </div>
        </PageSection>

        <PageSection title="How it works" lead="Get listed and accepting bookings in minutes.">
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item, i) => (
              <li key={item.title} className="flex flex-col gap-3 rounded-3xl bg-muted p-6 md:p-8">
                <span className="text-5xl font-semibold leading-none text-primary/25">0{i + 1}</span>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ol>
          <Link href="/register?role=provider" className={cn(cta.base, cta.forest, "mt-8")}>
            Start your application
            <ArrowRight className="size-5" />
          </Link>
        </PageSection>

        <PageSection
          id="contact"
          title="Talk to the founders"
          lead="We personally review every partnership inquiry. Reach out directly — we respond fast."
        >
          <div className="grid gap-6 md:grid-cols-2">
            {founders.map((f) => (
              <div key={f.name} className="flex flex-col gap-5 rounded-3xl bg-muted p-6 md:p-8">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 items-center justify-center rounded-full bg-forest text-xl font-semibold text-mint">
                    {f.initials}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{f.name}</h3>
                    <p className="text-sm font-medium text-primary">{f.role}</p>
                  </div>
                </div>
                <p className="leading-relaxed text-muted-foreground">{f.bio}</p>
                <div className="flex flex-col gap-2">
                  {f.email && (
                    <a href={`mailto:${f.email}`} className={linkClass}>
                      <Mail className="size-4 shrink-0" />
                      {f.email}
                    </a>
                  )}
                  {f.linkedin && (
                    <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      <ExternalLink className="size-4 shrink-0" />
                      LinkedIn Profile
                    </a>
                  )}
                  {f.whatsapp && (
                    <a
                      href={`https://wa.me/${f.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      <MessageCircle className="size-4 shrink-0 text-[#25D366]" />
                      WhatsApp: {f.whatsapp}
                    </a>
                  )}
                  {f.portfolio && (
                    <a href={f.portfolio} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      <Globe className="size-4 shrink-0" />
                      Portfolio
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Prefer a formal introduction? Ask us for our digital business card.
          </p>
        </PageSection>

        <PageSection>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-adey/25 p-6 md:flex-row md:items-center md:p-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-forest dark:text-adey">Expanding to Ethiopia?</p>
              <h2 className="mt-2 text-2xl leading-tight md:text-3xl">Looking for business or diplomatic services?</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                From market entry advisory and document support to premium concierge packages for executives and
                diplomatic delegations — we have a dedicated offering for organizations.
              </p>
            </div>
            <Link href="/business" className={cn(cta.base, cta.forest, "shrink-0")}>
              Business &amp; Diplomats
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </PageSection>

        <ForestBand
          title="Ready to join Alga Alle?"
          actions={
            <>
              <Link href="/register?role=provider" className={cn(cta.base, cta.light)}>
                Get listed today
              </Link>
              <a href="#contact" className={cn(cta.base, cta.outline)}>
                Contact the team
              </a>
            </>
          }
        >
          <p>
            Hundreds of travelers discover Ethiopian hotels, tours, and experiences on our platform every month. Make
            sure yours is among them.
          </p>
        </ForestBand>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
