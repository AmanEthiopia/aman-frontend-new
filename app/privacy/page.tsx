import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { PrivateServiceLink } from "@/components/booking/private-stay"
import Link from "next/link"
import { PageHero, pageX } from "@/components/shared/page-blocks"
import { cn } from "@/lib/utils"

export const metadata = {
  title: "Privacy Policy — Alga Alle",
  description: "How Alga Alle collects, uses, and protects your personal data.",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageHero compact eyebrow="Legal" title="Privacy Policy">
          <p className="text-muted-foreground">Last updated: December 2026 &nbsp;·&nbsp; Alga Alle, a Yichalal Family Initiative</p>
        </PageHero>

        <section className={cn("pt-12 lg:pt-16", pageX)}>
          <div>
            <div className="max-w-3xl space-y-12 text-base leading-relaxed text-muted-foreground">

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">1. Who We Are</h2>
                <p>
                  Alga Alle (አልጋ አለ) is a travel and local intelligence platform operated by the Yichalal Family
                  Initiative. We connect locals, diaspora, and foreign travelers with hotels, experiences,
                  and transport across Ethiopia. References to <strong className="text-foreground">"Alga Alle," "we," "us,"</strong> or{" "}
                  <strong className="text-foreground">"our"</strong> in this policy refer to this entity.
                </p>
                <p className="mt-2">
                  For questions about this policy, contact us at{" "}
                  <a href="mailto:privacy@algalle.com" className="text-primary hover:underline">
                    privacy@algalle.com
                  </a>
                  .
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">2. What Data We Collect</h2>
                <ul className="space-y-2">
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Account Information:</strong> Name, email address, phone
                      number, and password when you register a profile.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Travel Preferences:</strong> Budget, travel dates,
                      interests, dietary restrictions, and accessibility needs used to power our AI Travel Planner.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Booking History:</strong> Records of hotels, experiences,
                      and transport you have booked or inquired about through the platform.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Payment Data:</strong> We do not store raw card numbers.
                      Payments are processed via Telebirr, CBE Birr, or Stripe. We retain transaction references
                      and amounts for booking records.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Usage Data:</strong> Pages visited, search queries, and
                      interaction patterns, collected via cookies and analytics to improve the platform.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">3. How We Use Your Data</h2>
                <ul className="space-y-2">
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>To process and confirm bookings with providers.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>To power our AI Travel Planner with personalized itineraries and recommendations.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>To send transactional communications (booking confirmations, reminders, support).</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      To improve platform safety and quality through anonymous aggregated analytics.
                    </span>
                  </li>
                </ul>
                <p className="mt-3 rounded-2xl bg-muted p-5 text-foreground">
                  <strong>We will never sell your personal data to third-party advertisers.</strong> Your data is
                  used solely to serve you on the Alga Alle platform.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">4. Data Sharing</h2>
                <p>
                  We share minimal data with third parties only as required to operate the service:
                </p>
                <ul className="mt-2 space-y-2">
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Providers:</strong> Your name and booking details
                      are shared with the hotel, tour operator, or transport provider you book. They get your email
                      and phone once they confirm. For a private stay, see below.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Payment Processors:</strong> Stripe, Telebirr, and CBE
                      Birr receive payment details under their own privacy policies.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="text-foreground">Legal Obligations:</strong> We may disclose data when
                      required by Ethiopian law or a competent legal authority.
                    </span>
                  </li>
                </ul>
              </div>

              <div id="private-stays">
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">Private Stays</h2>
                <p>You can make one booking private, or all of them in Settings → Security &amp; Privacy. Then:</p>
                <ul className="mt-2 space-y-2">
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>The provider sees “Private guest” instead of your name, email and phone, and never your companions’ names.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>For a confirmed booking, the provider can open your name to check you in, from the day before arrival to the day after departure. We record each time and notify you, and you see the list on your booking.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Your name is hidden in your reviews and in messages with providers, and no booking detail goes to Telegram.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>After the stay, the provider can’t open your name any more. It stays in our own booking records.</span></li>
                </ul>
                <p className="mt-2">
                  A few authorised people at Alga Alle can open your name to look after you. We record it, and you see
                  it on your booking. Technical staff can reach our database to run the service. The law may require a hotel to register its guests or require us to disclose data.
                </p>
                <p className="mt-2">
                  If you pay a provider by telebirr or bank transfer, the payment usually shows them your name.
                </p>
                <p className="mt-2">
                  Our team can also arrange the whole stay for you.{" "}
                  <PrivateServiceLink>Ask for a private stay</PrivateServiceLink>. Only our team reads your request.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">5. Data Retention</h2>
                <p>
                  We retain your account data for as long as your account is active, or as required by applicable
                  law. We keep booking records, with the guest&apos;s name and contact details, for at least 5 years for
                  financial compliance. This includes private stays, and it continues after you delete your account.
                  You can delete your account in Settings, or by emailing{" "}
                  <a href="mailto:privacy@algalle.com" className="text-primary hover:underline">
                    privacy@algalle.com
                  </a>
                  .
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">6. Your Rights</h2>
                <p>
                  We follow Ethiopia&apos;s{" "}
                  <strong className="text-foreground">Personal Data Protection Proclamation No. 1321/2024</strong>.
                  If you live in the European Union or the UK, the GDPR also protects you. You have the right to:
                </p>
                <ul className="mt-2 space-y-2">
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Access the personal data we hold about you.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Request correction of inaccurate data.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Request deletion of data we don’t have to keep, such as your profile, reviews and messages.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Object to or restrict how we process your data.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Receive a portable copy of your data.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Withdraw your consent at any time, where we rely on it. This doesn&apos;t affect what we did before you withdrew it.</span></li>
                  <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Complain to the Ethiopian Communications Authority, which oversees data protection in Ethiopia.</span></li>
                </ul>
                <p className="mt-2">
                  If a data breach puts your personal data at risk, we report it to the Ethiopian Communications
                  Authority within 72 hours and tell you without delay.
                </p>
                <p className="mt-2">
                  Submit requests to{" "}
                  <a href="mailto:privacy@algalle.com" className="text-primary hover:underline">
                    privacy@algalle.com
                  </a>
                  . We respond within 30 days.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">7. Cookies</h2>
                <p>
                  We use essential cookies to keep you signed in and functional cookies to remember your language
                  and currency preferences. Analytics cookies (aggregated, anonymised) help us improve the
                  platform. You may disable non-essential cookies in your browser settings.
                </p>
              </div>

              <div>
                <h2 className="mb-4 text-2xl leading-tight text-foreground md:text-[28px]">8. Changes to This Policy</h2>
                <p>
                  We may update this policy from time to time. We will notify registered users by email for material
                  changes. The "Last updated" date at the top of this page reflects the most recent revision.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 border-t border-border pt-8">
                <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>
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
