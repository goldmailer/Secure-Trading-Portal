import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp, Shield, Zap, Globe, Lock, ChevronRight,
  Star, CheckCircle, ArrowRight, Bitcoin, BarChart3, DollarSign
} from "lucide-react";

const features = [
  {
    icon: Bitcoin,
    title: "Daily BTC Earnings",
    desc: "Earn Bitcoin daily based on your deposit tier. From 0.0005 BTC to 0.01 BTC per day."
  },
  {
    icon: Shield,
    title: "Bank-Grade Security",
    desc: "Your funds and personal data are protected with military-grade encryption and two-factor authentication."
  },
  {
    icon: Globe,
    title: "50+ Countries",
    desc: "Available across North America, Europe, and Eastern Europe with local currency support."
  },
  {
    icon: Zap,
    title: "Instant Setup",
    desc: "Create your account, verify your identity, and claim your $200 welcome bonus in minutes."
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Track your portfolio performance, earnings history, and market data from one dashboard."
  },
  {
    icon: Lock,
    title: "Regulated Platform",
    desc: "Express Broker operates under strict financial regulations to ensure your investments are safe."
  },
];

const tiers = [
  { deposit: "$50+", btc: "0.0005 BTC/day" },
  { deposit: "$100+", btc: "0.001 BTC/day" },
  { deposit: "$200+", btc: "0.002 BTC/day" },
  { deposit: "$500+", btc: "0.005 BTC/day" },
  { deposit: "$1,000+", btc: "0.01 BTC/day" },
];

const steps = [
  { n: "01", title: "Create Account", desc: "Sign up with your email, verify with our 6-digit code." },
  { n: "02", title: "Complete Profile", desc: "Enter your personal details and claim your $200 welcome bonus." },
  { n: "03", title: "Deposit Funds", desc: "Send Bitcoin to your dedicated address and start earning." },
  { n: "04", title: "Earn Daily", desc: "Watch your BTC balance grow every day automatically." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-sm uppercase tracking-widest">Express Broker</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
            <a href="#earnings" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Earnings</a>
            <Link href="/terms"><span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Terms</span></Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" data-testid="button-login">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" data-testid="button-register">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5 pointer-events-none" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative max-w-5xl mx-auto text-center">
          <Badge className="mb-6 bg-secondary/10 text-secondary border-secondary/20 px-4 py-1.5">
            <Star className="w-3 h-3 mr-1.5" />
            Trusted by 50,000+ Investors Worldwide
          </Badge>
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-6 leading-[1.05]">
            Grow Your Wealth<br />
            <span className="text-gradient">Every Single Day</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Express Broker delivers daily Bitcoin earnings on your deposits — from 0.0005 BTC to 0.01 BTC per day. Claim your $200 welcome bonus when you join.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/register">
              <Button size="lg" className="gap-2 px-8 h-12 text-base font-semibold" data-testid="button-hero-cta">
                Start Earning Now
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>

          {/* Stats bar */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-xl mx-auto">
            {[
              { label: "Daily BTC Earned", value: "2.4 BTC" },
              { label: "Active Investors", value: "50K+" },
              { label: "Countries", value: "50+" },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-black text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Welcome bonus banner */}
      <section className="py-8 bg-gradient-to-r from-accent/20 via-accent/10 to-accent/20 border-y border-accent/20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-lg font-semibold text-foreground">
            <span className="text-gradient-gold font-black text-2xl">$200 Welcome Bonus</span> — Credited automatically when you complete your profile
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4" variant="outline">Platform Features</Badge>
            <h2 className="text-4xl font-black tracking-tight mb-4">Everything You Need to Invest</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              A complete investment platform built for serious investors who want consistent returns.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="group bg-card border border-card-border rounded-xl p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4" variant="outline">Simple Process</Badge>
            <h2 className="text-4xl font-black tracking-tight mb-4">Start Earning in 4 Steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ n, title, desc }) => (
              <div key={n} className="relative bg-card border border-card-border rounded-xl p-6">
                <div className="text-5xl font-black text-primary/10 mb-3">{n}</div>
                <h3 className="font-bold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/register">
              <Button size="lg" className="gap-2 px-8" data-testid="button-steps-cta">
                Open Your Account <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Earnings tiers */}
      <section id="earnings" className="py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4" variant="outline">Earnings Structure</Badge>
            <h2 className="text-4xl font-black tracking-tight mb-4">Daily BTC Earning Rates</h2>
            <p className="text-lg text-muted-foreground">The more you deposit, the more you earn every day.</p>
          </div>
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
            <div className="grid grid-cols-2 bg-muted/50 px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              <span>Deposit Amount</span>
              <span className="text-right">Daily BTC Earnings</span>
            </div>
            {tiers.map(({ deposit, btc }, i) => (
              <div key={deposit} className={`grid grid-cols-2 px-6 py-4 border-b border-border last:border-0 ${i === tiers.length - 1 ? "bg-primary/5" : ""}`}>
                <span className="font-semibold text-foreground">{deposit}</span>
                <span className="text-right font-bold text-secondary">{btc}</span>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-4">
            Earnings are calculated in real-time based on the current BTC market rate.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-black mb-4">Ready to Start Earning?</h2>
          <p className="text-xl text-primary-foreground/80 mb-10">
            Join thousands of investors already earning daily BTC returns with Express Broker.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="gap-2 px-8 text-base font-semibold" data-testid="button-final-cta">
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 border-t border-border bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <span className="font-bold uppercase tracking-widest text-sm">Express Broker</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/terms"><span className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</span></Link>
              <Link href="/privacy"><span className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span></Link>
              <Link href="/register"><span className="hover:text-foreground cursor-pointer transition-colors">Get Started</span></Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-center text-xs text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Express Broker. All rights reserved. Trading involves risk. Past performance does not guarantee future results.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
