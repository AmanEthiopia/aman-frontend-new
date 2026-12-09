"use client"

import Link from "next/link"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import {
  Building2,
  Users,
  Clock,
  CreditCard,
  FileText,
  CheckCircle2,
  Mail,
  Star,
  BarChart3,
  Scale,
  Calculator,
  TrendingUp,
  Briefcase,
  ExternalLink,
  Lock,
} from "lucide-react"
import { Globe, Shield, ArrowRight, AlertTriangle, MessageCircle } from "@/components/brand/icons"
import { Button } from "@/components/ui/button"
import { CardGrid, ForestBand, InfoCard, PageHero, PageSection, cta } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { submitInquiry } from "@/lib/api/inquiries"
import { friendlyError } from "@/lib/utils/errors"

// ─── Data ─────────────────────────────────────────────────────────────────────

const marketEntryServices = [
  {
    icon: BarChart3,
    title: "Local Market Analysis",
    description: "Deep-dive research into Ethiopia's travel and hospitality landscape — competitor mapping, demand hotspots, pricing benchmarks, and growth opportunities tailored to your sector.",
  },
  {
    icon: FileText,
    title: "Documentation & Registration",
    description: "End-to-end support for business registration, operating licenses, and permit applications. We know the exact requirements and can fast-track the process.",
  },
  {
    icon: Scale,
    title: "Legal & Compliance",
    description: "Navigate Ethiopian commercial law, foreign investment regulations, tax obligations, and sector-specific compliance requirements with expert local guidance.",
  },
  {
    icon: Calculator,
    title: "Cost & Financial Modeling",
    description: "Transparent cost projections covering setup, staffing, operations, and regulatory fees. Build a realistic financial model before committing capital.",
  },
  {
    icon: AlertTriangle,
    title: "Risk Assessment",
    description: "Honest risk profiling across regulatory, operational, political, and market dimensions — with mitigation strategies based on real on-the-ground experience.",
  },
  {
    icon: TrendingUp,
    title: "Scaling Strategy",
    description: "Once you're established, we help you grow — through partnerships, platform integration, and access to our network of verified operators across Ethiopia.",
  },
]

const enterpriseFeatures = [
  {
    icon: Shield,
    title: "Priority Verification",
    description: "Fast-track verification for corporate and diplomatic accounts",
  },
  {
    icon: Users,
    title: "Team Management",
    description: "Manage bookings for your entire team from one dashboard",
  },
  {
    icon: CreditCard,
    title: "Centralized Billing",
    description: "Consolidated invoicing and expense management",
  },
  {
    icon: Clock,
    title: "24/7 Priority Support",
    description: "Dedicated support line for business travelers",
  },
  {
    icon: FileText,
    title: "Compliance Reports",
    description: "Travel policy compliance and detailed reporting",
  },
  {
    icon: Globe,
    title: "Negotiated Rates",
    description: "Access to corporate rates and exclusive deals",
  },
]

const privateStaySteps = [
  { title: "Tell us what you need", description: "Send the form below. Only our team reads your request." },
  { title: "Get a plan and a price", description: "We contact you and agree who may know what, before anything is booked." },
  { title: "We arrange the stay", description: "We book and settle the details with the provider, so you don't have to share them yourself." },
]

const testimonials = [
  {
    name: "African Development Bank",
    role: "Travel Coordinator",
    quote:
      "Alga Alle has transformed how we manage travel for our 200+ staff. The centralized booking and compliance features are invaluable.",
    rating: 5,
  },
  {
    name: "UN Ethiopia Office",
    role: "Operations Manager",
    quote: "The security checks and 24/7 support give us confidence when booking accommodations across Ethiopia.",
    rating: 5,
  },
]

const founders = [
  {
    name: "Mulubrhan Legesse",
    role: "Co-Founder & CEO",
    bio: "Builder of Alga Alle. Passionate about unlocking Ethiopia's business potential through technology.",
    linkedin: "https://www.linkedin.com/in/mulubrhan-legesse/",
    email: "legesse.mulubrhan@gmail.com",
    whatsapp: "+251708029422",
    initials: "ML",
  },
  {
    name: "Fitsum Getachew",
    role: "Co-Founder",
    bio: "Driving partnerships and growth at Alga Alle. Committed to bridging Ethiopian opportunity with global capital.",
    linkedin: "https://www.linkedin.com/in/fitsum-getachew/",
    email: "fitsumgetachewtola@gmail.com",
    whatsapp: "+251709192541",
    initials: "FG",
  },
]

// ─── Page ──────────────────────────────────────────────────────────────────────

const stats = [
  { value: "15+", label: "Markets served" },
  { value: "40+", label: "Organizations" },
  { value: "6", label: "Advisory services" },
  { value: "24/7", label: "Dedicated support" },
]

const securityPoints = [
  "Our team reviews listings; the Verified badge shows which have passed",
  "24/7 emergency support line for all business travelers",
  "Secure communication channels with property hosts",
  "Real-time location sharing during emergencies",
  "Compliance with international travel safety standards",
]

const contactLink = "flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"

export default function BusinessPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [privateStay, setPrivateStay] = useState(false)
  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    org_type: "",
    phone: "",
    travelers: "",
    message: "",
    company_website: "", // honeypot
  })

  // Booking pages and settings link straight to the private stay form
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("service") === "private-stay") setPrivateStay(true)
  }, [])

  const setField = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async () => {
    setFormError(null)
    if (!form.name.trim() || !form.email.trim()) {
      setFormError("Please enter your name and email.")
      return
    }
    if (privateStay && !form.message.trim()) {
      setFormError("Please tell us what you need.")
      return
    }
    setSubmitting(true)
    try {
      await submitInquiry({ ...form, inquiry_type: privateStay ? "private_stay" : "business" })
      setSubmitted(true)
    } catch (err) {
      setFormError(friendlyError(err, "We couldn't send your inquiry. Please try again or email us directly."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          eyebrow="For organizations & diplomats"
          title="Business & diplomat services"
          actions={
            <>
              <a href="#contact" className={cn(cta.base, cta.forest)}>
                <Briefcase className="size-5" />
                Start a conversation
              </a>
              <a href="#advisory" className={cn(cta.base, cta.outline, "border-forest/30")}>
                View services
                <ArrowRight className="size-5" />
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
            Whether you&apos;re expanding into Ethiopia, managing a diplomatic mission, or coordinating enterprise
            travel — Alga Alle provides the advisory, compliance, and logistics support to get it done right.
          </p>
        </PageHero>

        <PageSection
          id="advisory"
          title="Market entry advisory"
          lead="Ethiopia is one of Africa's fastest-growing economies — but navigating its regulatory environment requires local expertise. We've done it. Let us guide you."
        >
          <CardGrid>
            {marketEntryServices.map((service) => (
              <InfoCard key={service.title} icon={service.icon} title={service.title}>
                {service.description}
              </InfoCard>
            ))}
          </CardGrid>
          <a href="#contact" className={cn(cta.base, cta.forest, "mt-8")}>
            Request a market entry brief
            <ArrowRight className="size-4" />
          </a>
        </PageSection>

        {/* Premium: private stays arranged by our team */}
        <section
          id="private-stays"
          className="mx-4 mt-16 scroll-mt-24 rounded-3xl bg-forest px-6 py-12 text-white md:mx-[5%] md:px-14 md:py-16 lg:mt-20"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-mint">Premium service</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-[44px]">Private stays, arranged by our team</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-mint-soft">
              For diplomats, executives and anyone who doesn&apos;t want their place and dates known. Ask the Alga Alle
              team to arrange your stay and look after your privacy from start to finish.
            </p>
          </div>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {privateStaySteps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 rounded-2xl bg-white/[0.06] p-6">
                <span className="text-4xl font-semibold leading-none text-mint/60">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="leading-relaxed text-mint-soft">{step.description}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-4">
            <a href="#contact" onClick={() => setPrivateStay(true)} className={cn(cta.base, cta.light)}>
              <Lock className="size-5" />
              Request a private stay
            </a>
            <p className="max-w-2xl text-sm text-mint-soft">
              A hotel may have to register its guests by law. We tell you about this before you decide.
            </p>
          </div>
        </section>

        <PageSection
          title="Enterprise travel management"
          lead="Streamlined tools for organizations managing travel across Ethiopia."
        >
          <CardGrid>
            {enterpriseFeatures.map((feature) => (
              <InfoCard key={feature.title} icon={feature.icon} title={feature.title}>
                {feature.description}
              </InfoCard>
            ))}
          </CardGrid>
        </PageSection>

        <PageSection>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">Security first</p>
              <h2 className="mt-2 text-3xl leading-tight md:text-4xl">Trusted by leading organizations</h2>
              <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">
                Alga Alle arranges accommodation with enhanced security for diplomatic missions, international
                organizations, and corporate travelers.
              </p>
              <ul className="mt-6 flex flex-col gap-3">
                {securityPoints.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4">
              {testimonials.map((t) => (
                <figure key={t.name} className="rounded-3xl bg-muted p-6 md:p-8">
                  <div className="mb-3 flex items-center gap-1" aria-label={`${t.rating} out of 5`}>
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="size-4 fill-adey text-adey" />
                    ))}
                  </div>
                  <blockquote className="text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-4">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </PageSection>

        <PageSection
          title="Talk directly with the founders"
          lead="Business and diplomatic inquiries are reviewed personally. Reach out — we respond within one business day."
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
                  <a href={`mailto:${f.email}`} className={contactLink}>
                    <Mail className="size-4 shrink-0" />
                    {f.email}
                  </a>
                  <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className={contactLink}>
                    <ExternalLink className="size-4 shrink-0" />
                    LinkedIn Profile
                  </a>
                  <a
                    href={`https://wa.me/${f.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={contactLink}
                  >
                    <MessageCircle className="size-4 shrink-0 text-[#25D366]" />
                    WhatsApp: {f.whatsapp}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </PageSection>

        <PageSection id="contact">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
            <div className="flex flex-col gap-3">
              <h2 className="text-3xl leading-tight md:text-4xl">
                {privateStay ? "Request a private stay" : "Submit an inquiry"}
              </h2>
              <p className="text-[17px] leading-relaxed text-muted-foreground">
                {privateStay
                  ? "We contact you with a plan and a price before anything is booked."
                  : "Tell us about your organization's needs and we'll prepare a tailored briefing."}
              </p>
            </div>
            <div className="flex flex-col gap-4 rounded-3xl bg-muted p-6 md:p-8 [&_input]:bg-card [&_textarea]:bg-card">

              {submitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-primary" />
                  <p className="font-semibold text-lg">{privateStay ? "We have your request" : "Thank you — inquiry received!"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {privateStay
                      ? "We contact you with a plan and a price. Nothing is booked until you agree."
                      : "Our team will respond within 24 hours."}
                  </p>
                </div>
              ) : (
                <>
                  {formError && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                  )}
                  {/* Honeypot — visually hidden, ignored by humans, filled by bots */}
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={form.company_website}
                    onChange={setField("company_website")}
                    className="hidden"
                  />
                  <div className="space-y-2">
                    <Label htmlFor="service">What is it about?</Label>
                    <select
                      id="service"
                      value={privateStay ? "private" : "business"}
                      onChange={(e) => setPrivateStay(e.target.value === "private")}
                      className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="business">Business services</option>
                      <option value="private">A private stay (premium)</option>
                    </select>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Your Name</Label>
                      <Input id="name" placeholder="John Smith" value={form.name} onChange={setField("name")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">{privateStay ? "Email" : "Work Email"}</Label>
                      <Input id="email" type="email" placeholder="john@organization.org" value={form.email} onChange={setField("email")} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="org">Organization{privateStay && " (optional)"}</Label>
                      <Input id="org" placeholder="Organization name" value={form.organization} onChange={setField("organization")} />
                    </div>
                    {privateStay ? (
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone (optional)</Label>
                        <Input id="phone" type="tel" maxLength={40} placeholder="+251 911 000 000" value={form.phone} onChange={setField("phone")} />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="type">Organization Type</Label>
                        <select id="type" value={form.org_type} onChange={setField("org_type")} className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                          <option value="">Select type...</option>
                          <option value="corporate">Corporate / Business</option>
                          <option value="diplomatic">Diplomatic Mission</option>
                          <option value="ngo">NGO / Non-Profit</option>
                          <option value="government">Government Agency</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    )}
                  </div>
                  {!privateStay && (
                    <div className="space-y-2">
                      <Label htmlFor="travelers">Estimated Monthly Travelers</Label>
                      <select id="travelers" value={form.travelers} onChange={setField("travelers")} className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                        <option value="">Select range...</option>
                        <option value="1-10">1–10 travelers</option>
                        <option value="11-50">11–50 travelers</option>
                        <option value="51-200">51–200 travelers</option>
                        <option value="200+">200+ travelers</option>
                      </select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="message">Tell us about your needs</Label>
                    <Textarea
                      id="message"
                      placeholder={privateStay
                        ? "Where and when, how many people, and what must stay private"
                        : "Describe your travel requirements, expansion goals, destinations, and any specific needs..."}
                      className="min-h-[100px]"
                      value={form.message}
                      onChange={setField("message")}
                    />
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending…</>
                    ) : (
                      <>{privateStay ? <Lock className="mr-2 h-5 w-5" /> : <Mail className="mr-2 h-5 w-5" />} {privateStay ? "Send request" : "Submit Inquiry"}</>
                    )}
                  </Button>
                  <p className="text-center text-sm text-muted-foreground">
                    {privateStay ? "Only our team reads this." : "Our team will respond within 24 hours"}
                  </p>
                </>
              )}
            </div>
          </div>
        </PageSection>

        <ForestBand
          title="Also listing your services on Alga Alle?"
          actions={
            <Link href="/host" className={cn(cta.base, cta.light)}>
              Partner with us
              <ArrowRight className="size-4" />
            </Link>
          }
        >
          <p>Hotels, guides, and transport providers can list on our platform separately from the advisory program.</p>
        </ForestBand>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
