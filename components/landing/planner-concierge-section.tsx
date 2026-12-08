import Link from "next/link"
import { FEATURES } from "@/lib/config/features"

const cta = "w-fit rounded-md px-[22px] py-3.5 font-semibold text-white transition-opacity hover:opacity-90"

export function PlannerConciergeSection() {
  return (
    <section className="flex flex-col gap-6 px-4 pt-20 md:px-[5%] lg:flex-row lg:pt-28">
      {FEATURES.AI_PLANNER && (
        <div className="flex min-w-0 flex-col gap-[18px] rounded-3xl bg-muted p-6 md:p-12 lg:flex-[1.2]">
          <h2 className="text-3xl leading-tight md:text-4xl">Plan the whole trip in one message.</h2>
          <p className="text-[17px] leading-relaxed">
            Tell the AI planner your days and budget. It answers from the stays, drivers and guides listed on Alga Alle.
          </p>
          {/* Illustrative exchange, not a real conversation */}
          <p className="mt-1.5 self-end rounded-[18px] rounded-br-md bg-card px-[18px] py-3.5">Three days in Addis under a set budget</p>
          <p className="max-w-[88%] rounded-[18px] rounded-bl-md bg-[#2A8836] px-[18px] py-3.5 leading-normal text-white">
            Two nights in a Bole guesthouse, a driver for day two and a coffee ceremony in Piassa. Here is the plan.
          </p>
          <Link href="/planner" className={`${cta} mt-1.5 bg-forest dark:bg-mint dark:text-forest`}>
            Open the AI Planner
          </Link>
        </div>
      )}
      <div className="flex min-w-0 flex-col justify-between gap-8 rounded-3xl bg-adey p-6 text-ink md:p-12 lg:flex-1">
        <div className="flex flex-col gap-3.5">
          <h2 className="text-3xl leading-tight md:text-4xl">Premium Concierge</h2>
          <p className="text-[17px] leading-relaxed">
            Tell us what you need and our team arranges it. For business travellers, delegations and diplomats.
          </p>
        </div>
        <Link href="/concierge" className={`${cta} bg-ink`}>
          Request a concierge
        </Link>
      </div>
    </section>
  )
}
