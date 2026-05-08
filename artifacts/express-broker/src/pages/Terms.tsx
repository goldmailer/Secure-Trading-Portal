import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { TrendingUp, ArrowLeft } from "lucide-react";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background text-foreground px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-black text-sm uppercase tracking-widest">Express Broker</span>
            </div>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Button>
          </Link>
        </div>

        <div className="prose prose-sm max-w-none">
          <h1 className="text-3xl font-black mb-2">Terms of Service</h1>
          <p className="text-muted-foreground text-sm mb-8">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

          <div className="space-y-8 text-sm leading-relaxed text-foreground/80">
            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">1. Agreement to Terms</h2>
              <p>By accessing and using the Express Broker platform ("Platform"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. Express Broker reserves the right to update these terms at any time with notice provided through the Platform.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">2. Eligibility</h2>
              <p>You must be at least 18 years of age to use Express Broker. By registering an account, you represent and warrant that you are of legal age in your jurisdiction to engage in investment activities and that you have the legal authority to agree to these terms.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">3. Investment Services</h2>
              <p>Express Broker provides a digital investment platform that allows users to deposit funds in Bitcoin and earn daily BTC returns. The daily earnings rates are based on the deposit tier as specified in the Platform. Past performance does not guarantee future results. All investments carry risk.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">4. Welcome Bonus</h2>
              <p>New users who complete their profile and add a payment card are eligible to receive a $200 (or equivalent in local currency) welcome bonus. The bonus is credited to your account balance and is subject to trading activity requirements before withdrawal. Express Broker reserves the right to modify or discontinue the bonus program.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">5. Deposits and Withdrawals</h2>
              <p>Deposits are made via Bitcoin. Withdrawals are processed via PayPal within 1-3 business days, subject to identity verification and compliance checks. Express Broker reserves the right to delay or refuse transactions that appear suspicious or violate these terms.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">6. Risk Disclosure</h2>
              <p>Cryptocurrency investments are highly volatile. The value of your investments can go down as well as up. You could lose some or all of your invested capital. Express Broker does not guarantee any specific return on investment. You should only invest money you can afford to lose.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">7. Account Security</h2>
              <p>You are responsible for maintaining the confidentiality of your account credentials. Express Broker will never ask for your password. Report any unauthorized access immediately. You are responsible for all activity that occurs under your account.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">8. Prohibited Activities</h2>
              <p>You may not use Express Broker for money laundering, fraud, market manipulation, or any illegal activity. Multiple accounts per user are prohibited. Express Broker may terminate accounts that violate these terms without notice.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">9. Limitation of Liability</h2>
              <p>Express Broker's liability to you is limited to the amount of fees paid by you in the 12 months preceding any claim. We are not liable for indirect, incidental, or consequential damages.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">10. Contact</h2>
              <p>For questions about these Terms of Service, please contact our support team through the Platform's help center.</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
