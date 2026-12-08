import { AlgaAleMark } from "@/components/brand/alga-ale-logo"
import { Search, ShieldCheck, Sparkles, User } from "@/components/brand/icons"

// Copy stays inside what the product does today: listings can go live before
// they are verified, so nothing here may claim every listing has been visited.
const points = [
  { icon: ShieldCheck, title: "A badge that means something", text: "Our team reviews listings one by one. The Verified badge only appears once a place has passed." },
  { icon: Search, title: "Transparent pricing", text: "Providers set clear prices in birr or dollars, and you pay them directly." },
  { icon: Sparkles, title: "AI-powered planning", text: "Trip plans built around your budget, from the places listed here." },
  { icon: User, title: "Local expertise", text: "Area guides and safety notes for the cities you’re heading to." },
]

export function TrustSection() {
  return (
    <section className="mx-4 mt-20 flex flex-col gap-11 rounded-3xl bg-forest px-6 py-12 text-white md:mx-[5%] md:px-14 md:py-16 lg:mt-28">
      <div className="flex flex-wrap items-end justify-between gap-10">
        <h2 className="max-w-[620px] text-3xl leading-tight md:text-[44px]">Trust, transparency and technology.</h2>
        <AlgaAleMark size={128} tone="mint" title={null} className="hidden sm:block" />
      </div>
      <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
        {points.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex flex-col gap-2.5">
            <span className="flex size-12 items-center justify-center rounded-[14px] bg-[#2A8836]">
              <Icon className="size-6" />
            </span>
            <h3 className="mt-1.5 text-xl font-semibold">{title}</h3>
            <p className="leading-relaxed text-mint-soft">{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
