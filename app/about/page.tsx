import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { Users, Building2 } from "lucide-react"
import { Shield, Heart, Globe, Sparkles } from "@/components/brand/icons"
import Link from "next/link"
import { CardGrid, ForestBand, InfoCard, PageHero, PageSection, cta } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"

const values = [
  {
    icon: Shield,
    title: "Trust & Verification",
    description:
      "Our team reviews listings one by one, and the Verified badge appears only once a place has passed. Report anything that doesn't match what you were promised.",
  },
  {
    icon: Heart,
    title: "Local Expertise",
    description:
      "We combine deep local knowledge with modern technology to provide the most relevant and helpful recommendations for Ethiopia.",
  },
  {
    icon: Globe,
    title: "Ethiopian Pride",
    description:
      "We're proud to showcase the beauty and hospitality of Ethiopia to locals, diaspora, and international travelers alike.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "We work closely with local hotels, tour operators, and businesses to build a thriving ecosystem that benefits everyone.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Intelligence",
    description:
      "Our AI Travel Planner learns your preferences to deliver personalized itineraries, safety notes, and honest recommendations.",
  },
  {
    icon: Building2,
    title: "Yichalal Family",
    description:
      "Alga Alle is a proud initiative of the Yichalal Family — committed to building trusted digital infrastructure for Ethiopia.",
  },
]

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          eyebrow="A Yichalal Family Initiative"
          title="About Alga Alle"
          amharic="አልጋ አለ"
          aside={
            <div className="flex w-full flex-col justify-end gap-3 rounded-3xl bg-forest p-6 text-white md:p-10">
              <p lang="am" className="font-display text-5xl leading-none text-mint md:text-6xl">አልጋ አለ</p>
              <p className="text-lg font-semibold">&ldquo;There is a bed.&rdquo;</p>
              <p className="leading-relaxed text-mint-soft">A warm, ready place for you, wherever you travel in Ethiopia.</p>
            </div>
          }
        >
          <p>Travel and local intelligence: Ethiopia&apos;s trust-first platform for hotels, restaurants, experiences and transport.</p>
        </PageHero>

        <PageSection title="Our story" narrow>
          <div className="space-y-4 text-[17px] leading-relaxed text-muted-foreground">
            <p>
              Alga Alle (አልጋ አለ), &ldquo;there is a bed&rdquo;, was born from a simple but persistent frustration:
              finding reliable travel information in Ethiopia was harder than it should be. Whether you&apos;re a local
              planning a getaway, a member of the diaspora visiting family, or discovering Ethiopia for the first time,
              the lack of clear, trustworthy information made every booking feel like a gamble.
            </p>
            <p>
              As a Yichalal Family Initiative, we set out to change that. Alga Alle connects locals, diaspora and foreign
              travellers with hotels, experiences and transport across Ethiopia. Our team reviews listings one by one,
              and an AI travel planner helps make every trip simpler, safer and more memorable.
            </p>
            <p>
              Starting in Addis Ababa and growing across the country, we&apos;re showcasing the hospitality Ethiopia has
              to offer: from guesthouses in Lalibela to luxury hotels in the capital, restaurants, and cultural tours.
            </p>
          </div>
        </PageSection>

        <PageSection title="Our values">
          <CardGrid>
            {values.map((value) => (
              <InfoCard key={value.title} icon={value.icon} title={value.title}>
                {value.description}
              </InfoCard>
            ))}
          </CardGrid>
        </PageSection>

        <ForestBand
          title="Get in touch."
          actions={
            <>
              <a href="mailto:team@algalle.com" className={cn(cta.base, cta.light)}>team@algalle.com</a>
              <a href="tel:+251708029422" className={cn(cta.base, cta.outline)}>+251 708 029 422</a>
              <Link href="/privacy" className={cn(cta.base, "px-2 underline-offset-4 hover:underline")}>Privacy</Link>
              <Link href="/terms" className={cn(cta.base, "px-2 underline-offset-4 hover:underline")}>Terms</Link>
              <Link href="/safety" className={cn(cta.base, "px-2 underline-offset-4 hover:underline")}>Safety</Link>
            </>
          }
        >
          Questions, suggestions, or want to partner with us? We&apos;d love to hear from you. Our policies explain how we
          operate and protect your data.
        </ForestBand>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
