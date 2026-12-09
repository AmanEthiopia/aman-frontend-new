import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import Link from "next/link"
import { PageHero, pageX } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"

export const metadata = {
  title: "Terms of Service — Alga Alle",
  description: "The terms governing your use of the Alga Alle travel platform.",
}

export default function TermsOfServicePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact eyebrow="Legal" title="Terms of Service">
          <p className="text-muted-foreground">Last updated: December 2026 &nbsp;·&nbsp; Alga Alle, a Yichalal Family Initiative</p>
        </PageHero>

        <section className={cn("pt-12 lg:pt-16", pageX)}>
          <div>
            <div className="max-w-3xl space-y-12 text-base leading-relaxed text-muted-foreground">

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">1. Agreement to Terms</h2>
                <p>
                  By accessing or using the Alga Alle platform (website, mobile, or any associated service), you
                  agree to be bound by these Terms of Service. If you do not agree, please do not use our
                  platform. These terms apply to all visitors, registered users, and providers.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">2. Eligibility & Account Security</h2>
                <ul className="space-y-2">
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      You must be <strong className="text-foreground">18 years of age or older</strong> to create
                      an account or make a booking on Alga Alle.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      You are responsible for maintaining the confidentiality of your login credentials and for all
                      activity that occurs under your account.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      You agree to provide accurate, current, and complete contact information and to keep it
                      up to date.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      You must notify us immediately at{" "}
                      <a href="mailto:team@algalle.com" className="text-primary hover:underline">
                        team@algalle.com
                      </a>{" "}
                      if you suspect unauthorised access to your account.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">3. Platform Role & Third-Party Providers</h2>
                <p>
                  Alga Alle acts as a <strong className="text-foreground">trusted digital companion and booking
                  facilitator</strong>. We connect you with third-party hotels, tour operators, restaurants,
                  and transport providers — but we do not directly own or operate these physical services.
                </p>
                <p className="mt-3">
                  We review listings with photo checks and manual reviews carried out
                  by our team. However, we cannot guarantee the actions of individual third-party providers after
                  a booking is confirmed. Alga Alle is <strong className="text-foreground">not liable</strong> for
                  any losses, delays, personal injury, property damage, or service disruptions caused by
                  third-party providers.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">4. Bookings & Payments</h2>
                <ul className="space-y-2">
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      All bookings are subject to the specific cancellation and refund policies set by the
                      individual provider (hotel, tour operator, or transport service).
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      Alga Alle facilitates payment via{" "}
                      <strong className="text-foreground">Telebirr, CBE Birr</strong> (local) and{" "}
                      <strong className="text-foreground">Stripe</strong> (international). By completing a payment,
                      you agree to the terms of the relevant payment processor.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      Alga Alle is not liable for immediate refunds where a dispute arises with the physical
                      provider. However, our team helps you sort it out: use{" "}
                      <strong className="text-foreground">Report a problem</strong> on your booking, or ask us to
                      step into your conversation with the provider.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      Prices displayed on the platform are inclusive of all applicable fees unless stated
                      otherwise. Prices are set and paid in Ethiopian birr (ETB). Amounts shown in US dollars are estimates.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">5. Concierge Satisfaction Guarantee</h2>
                <p>
                  Our concierge service comes with a promise: full satisfaction or your money back. This is how it
                  works.
                </p>
                <ul className="mt-2 space-y-2">
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Before we book anything, we agree a plan and a price with you in writing. That plan is what we promise to deliver.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>If we don&apos;t deliver what we agreed, tell us within 7 days of the end of your trip at <a href="mailto:team@algalle.com" className="text-primary hover:underline">team@algalle.com</a>. We reply within 14 days.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>If we fell short, we refund the concierge fee you paid us, in full or in part, depending on how much of the plan we missed.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>The guarantee covers our fee. Charges paid to hotels and other providers follow their own cancellation and refund policies, though we will help you claim from them.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>It doesn&apos;t cover changes you ask for after the plan is agreed, or problems outside our control, such as weather, travel disruption, or government action.</span></li>
                </ul>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">6. User Conduct</h2>
                <p>You agree not to:</p>
                <ul className="mt-2 space-y-2">
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Use the platform for any unlawful purpose or in violation of Ethiopian law.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Post false, misleading, or fraudulent reviews or listings.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Attempt to circumvent the platform to deal directly with providers to avoid fees.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Scrape, crawl, or automate access to the platform without written consent.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Harass, threaten, or harm other users or providers.</span></li>
                </ul>
                <p className="mt-3">
                  Violations may result in immediate account suspension and, where applicable, referral to
                  relevant authorities.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">7. Intellectual Property</h2>
                <p>
                  All content on the Alga Alle platform — including logos, text, graphics, UI design, and software
                  — is the property of Alga Alle / Yichalal Family Initiative and is protected under applicable
                  copyright and trademark law. You may not reproduce, redistribute, or create derivative works
                  without prior written consent.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">8. AI Travel Planner</h2>
                <p>
                  Our AI Travel Planner provides suggestions based on your stated preferences and available
                  platform data. AI-generated recommendations are for informational purposes only. Alga Alle
                  does not guarantee the accuracy of AI-generated content and recommends verifying critical
                  travel details (visa requirements, safety conditions, operating hours) independently.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">9. Limitation of Liability</h2>
                <p>
                  To the fullest extent permitted by applicable law, Alga Alle and the Yichalal Family Initiative
                  are not liable for indirect, incidental, consequential, or punitive damages arising from your
                  use of the platform or any third-party service booked through it. Our total liability for any
                  direct claim shall not exceed the amount you paid for the specific booking in dispute.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">10. Governing Law</h2>
                <p>
                  These Terms are governed by and construed in accordance with the laws of the Federal Democratic
                  Republic of Ethiopia. Any disputes shall first be raised with our team, who will try to
                  resolve them, and thereafter in the competent courts of Addis Ababa.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">11. Changes to These Terms</h2>
                <p>
                  We reserve the right to update these Terms at any time. Continued use of the platform after
                  changes are posted constitutes your acceptance of the revised Terms. We will notify registered
                  users of material changes by email.
                </p>
              </div>

              <div className="rounded-2xl bg-muted p-5">
                <p>
                  Questions about these terms?{" "}
                  <a href="mailto:legal@algalle.com" className="text-primary hover:underline">
                    legal@algalle.com
                  </a>
                </p>
              </div>

              <div className="flex flex-wrap gap-4 border-t border-border pt-8">
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                <span className="text-border">·</span>
                <Link href="/safety" className="text-primary hover:underline">Safety Guidelines</Link>
                <span className="text-border">·</span>
                <Link href="/about" className="text-primary hover:underline">About Alga Alle</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer className="mt-20 lg:mt-28" />
    </div>
  )
}
