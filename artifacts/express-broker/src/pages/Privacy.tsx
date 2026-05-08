import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { TrendingUp, ArrowLeft } from "lucide-react";

export default function Privacy() {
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
          <h1 className="text-3xl font-black mb-2">Privacy Policy</h1>
          <p className="text-muted-foreground text-sm mb-8">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

          <div className="space-y-8 text-sm leading-relaxed text-foreground/80">
            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">1. Information We Collect</h2>
              <p>We collect information you provide directly: email address, full name, date of birth, phone number, country, payment card details (stored securely), and profile pictures. We also collect technical information such as IP addresses, browser type, and usage data to improve our services.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">2. How We Use Your Information</h2>
              <p>We use your information to provide and improve our services, process transactions, send verification and notification emails, comply with legal obligations, prevent fraud, and personalize your experience. We do not sell your personal information to third parties.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">3. Data Security</h2>
              <p>We implement industry-standard security measures to protect your information. Passwords are hashed using bcrypt. Payment card details are stored with encryption. We use secure HTTPS connections for all data transmission. However, no security system is impenetrable.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">4. Email Communications</h2>
              <p>We send transactional emails including account verification codes, password reset links, and transaction notifications. These are essential service emails and cannot be opted out of while maintaining an active account. We do not send unsolicited marketing emails without your consent.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">5. Cookies and Tracking</h2>
              <p>We use session cookies to maintain your login state. These cookies are essential for the Platform to function. We do not use third-party advertising cookies. You can disable cookies in your browser settings, but this will affect Platform functionality.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">6. Data Retention</h2>
              <p>We retain your account information for as long as your account is active. Transaction records are retained for 7 years for compliance purposes. You may request account deletion, subject to our legal retention obligations.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">7. Your Rights</h2>
              <p>You have the right to access, correct, or delete your personal information. You can update most information directly in your Profile settings. For account deletion or data export requests, contact our support team.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">8. Third-Party Services</h2>
              <p>We use Resend for email delivery and PayPal for payment processing. These services have their own privacy policies. We also use the CoinGecko API for real-time Bitcoin price data. We are not responsible for the privacy practices of these third parties.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">9. Children's Privacy</h2>
              <p>Our services are not directed to individuals under 18 years of age. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us immediately.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">10. Contact Us</h2>
              <p>For questions about this Privacy Policy or to exercise your rights, contact our Privacy team through the Platform's help center or at privacy@expressbroker.com.</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
