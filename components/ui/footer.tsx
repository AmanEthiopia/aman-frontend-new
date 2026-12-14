import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { ShieldCheck } from "@/components/brand/icons"
import { AlgaAleLockup } from "@/components/brand/alga-ale-logo"
import { cn } from "@/lib/utils"
import { MobileTabBar } from "@/components/ui/mobile-tab-bar"

const columns = [
  {
    title: "Discover",
    links: [
      ["Hotels & Stays", "/hotels"],
      ["Restaurants", "/restaurants"],
      ["Transport", "/transport"],
      ["Experiences", "/experiences"],
      ["Cities Guide", "/cities"],
      ["AI Travel Planner", "/planner"],
      ["Premium Concierge", "/concierge"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About Us", "/about"],
      ["How It Works", "/how-it-works"],
      ["Testimonials", "/testimonials"],
      ["Contact", "/contact"],
      ["Partner With Us", "/host"],
      ["Help Center", "/help"],
      ["FAQ", "/help#faq"],
      ["For Business & Diplomats", "/business"],
    ],
  },
]

const family = [
  ["Yichalal", "https://www.yichalal.ai/"],
  ["Yichalal Global Edu", "https://global.edu.yichalal.ai/"],
]

/** `tabBar`: the phone bottom tabs ride along with the footer on public pages. */
export function Footer({ className, tabBar = true }: { className?: string; tabBar?: boolean }) {
  return (
    <footer
      className={cn(
        "flex flex-col gap-12 bg-forest px-4 pb-8 pt-16 text-white md:px-[5%]",
        tabBar && "max-md:pb-[calc(96px+env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {tabBar && <MobileTabBar />}
      <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="flex max-w-[420px] flex-col gap-[18px] sm:col-span-2 lg:col-span-1">
          <Link href="/" className="w-fit max-w-full">
            <AlgaAleLockup variant="full" surface="dark" height={40} className="h-auto" />
          </Link>
          <p className="text-[15px] leading-relaxed text-mint-soft">
            A Yichalal Family Initiative, connecting locals, diaspora and foreign travellers with hotels, experiences and
            transport across Ethiopia.
          </p>
          <div className="flex gap-2.5 rounded-[14px] bg-forest-raised px-4 py-3.5 text-sm leading-normal">
            <ShieldCheck className="mt-0.5 size-[18px] shrink-0 text-mint" />
            <p>
              <b>If something goes wrong</b>
              <br />
              <span className="text-mint-soft">If a booking fails, changes, or feels unsafe, Alga Alle steps in.</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#BFE3C4]">
            Part of the Yichalal family
            {family.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-white hover:underline">
                {label}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-col gap-2.5 text-sm text-mint-soft">
            <h3 className="mb-1 text-[15px] font-semibold text-white">{col.title}</h3>
            {col.links.map(([label, href]) => (
              <Link key={href} href={href} className="w-fit hover:text-white hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        ))}

        <div className="flex flex-col gap-2.5 text-sm text-mint-soft">
          <h3 className="mb-1 text-[15px] font-semibold text-white">Safety &amp; Support</h3>
          <p>
            <b className="text-white">24/7 Support</b>
            <br />
            <a href="tel:+251708029422" className="hover:text-white hover:underline">+251 708 029 422</a>
          </p>
          <p>
            <b className="text-white">Emergency</b>
            <br />
            Police 991 · Ambulance 907
          </p>
          <a href="mailto:team@algalle.com" className="w-fit hover:text-white hover:underline">team@algalle.com</a>
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-4 border-t border-[#24583A] pt-6 text-[13px] text-[#BFE3C4]">
        <p>&copy; {new Date().getFullYear()} Alga Alle. A Yichalal Family Initiative. All rights reserved.</p>
        <div className="flex flex-wrap gap-5">
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          <Link href="/safety" className="hover:text-white">Safety Guidelines</Link>
        </div>
      </div>
    </footer>
  )
}
