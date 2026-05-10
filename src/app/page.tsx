import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plane, MapPin, Wallet, Heart, Package, Share2, ArrowRight,
  CheckCircle2, Calendar, BarChart3,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    { icon: <MapPin className="h-6 w-6" />, title: "Multi-City Itineraries", description: "Build day-wise plans across multiple destinations with smart activity scheduling." },
    { icon: <Wallet className="h-6 w-6" />, title: "Budget Intelligence", description: "Track spending by category with visual breakdowns. Get alerts when you're over budget." },
    { icon: <Heart className="h-6 w-6" />, title: "Trip Health Score", description: "Our scoring engine evaluates your trip across budget, logistics, and completeness — giving you actionable insights." },
    { icon: <Package className="h-6 w-6" />, title: "Smart Packing", description: "Categorized checklists with default templates. Never forget your essentials." },
    { icon: <Calendar className="h-6 w-6" />, title: "Day-Wise Planning", description: "Organize activities by day with time slots, costs, and duration tracking." },
    { icon: <Share2 className="h-6 w-6" />, title: "Public Sharing", description: "Generate sharable links for your itinerary. Perfect for group trips." },
  ];

  const steps = [
    { step: "01", title: "Create Your Trip", description: "Set your dates, budget, and choose a cover image." },
    { step: "02", title: "Build Your Itinerary", description: "Add cities, activities, and organize your days." },
    { step: "03", title: "Track & Optimize", description: "Monitor your budget, check your health score, and refine." },
    { step: "04", title: "Share & Go", description: "Share your plan with friends and hit the road!" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shadow-sm">
              <Plane className="h-5 w-5 text-white -rotate-45" />
            </div>
            <span className="text-lg font-bold tracking-tight">Traveloop</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login"><Button variant="ghost">Sign In</Button></Link>
            <Link href="/signup"><Button>Get Started</Button></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/5 text-primary text-sm font-medium px-4 py-2 rounded-full mb-6 border border-primary/10">
            <Heart className="h-4 w-4" /> Intelligent Trip Planning
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
            Plan Smarter Trips with{" "}
            <span className="gradient-text">Itinerary Intelligence</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Build multi-city itineraries, track budgets, get trip health insights, and share your plans — all in one beautifully designed platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="gap-2 px-8 text-base shadow-lg shadow-primary/20">
                Start Planning <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="gap-2 px-8 text-base">
                Demo Account
              </Button>
            </Link>
          </div>

          {/* Hero Visual */}
          <div className="mt-16 rounded-2xl border bg-card shadow-2xl shadow-black/5 overflow-hidden">
            <div className="bg-muted/50 px-4 py-2 border-b flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs text-muted-foreground ml-2">traveloop.vercel.app</span>
            </div>
            <div className="p-8 text-left">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="col-span-2">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">1</div>
                      <span className="text-sm font-medium">Mumbai</span>
                      <span className="text-xs text-muted-foreground">Jun 15–17</span>
                    </div>
                    <div className="space-y-2 ml-8">
                      <div className="flex items-center gap-2 text-xs"><div className="h-5 w-5 rounded bg-violet-50 flex items-center justify-center"><MapPin className="h-3 w-3 text-violet-500" /></div> Gateway of India Visit</div>
                      <div className="flex items-center gap-2 text-xs"><div className="h-5 w-5 rounded bg-amber-50 flex items-center justify-center"><BarChart3 className="h-3 w-3 text-amber-500" /></div> Street Food Tour</div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4 text-center">
                    <p className="text-3xl font-bold text-primary mb-1">82</p>
                    <p className="text-xs text-muted-foreground">Health Score</p>
                    <p className="text-xs text-primary font-medium mt-1">Balanced ✅</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Everything You Need</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">A complete travel planning toolkit, designed to help you plan smarter trips.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card key={i} className="card-hover border-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">{feature.icon}</div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">How It Works</h2>
            <p className="text-muted-foreground">Four simple steps to your perfect trip.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="flex items-start gap-4 p-6 rounded-2xl hover:bg-muted/50 transition-colors">
                <span className="text-4xl font-bold text-primary/20">{step.step}</span>
                <div>
                  <h3 className="font-semibold mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trip Health Score Showcase */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4">Key Feature</Badge>
              <h2 className="text-3xl font-bold mb-4">Trip Health Score</h2>
              <p className="text-muted-foreground mb-6">Our intelligent scoring engine evaluates your trip across four dimensions and provides actionable recommendations.</p>
              <div className="space-y-3">
                {["Budget balance & utilization", "Itinerary density & balance", "Checklist & notes completeness", "Logistics & travel feasibility"].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8 text-center">
                <svg width="140" height="140" viewBox="0 0 100 100" className="-rotate-90 mx-auto">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round" strokeDasharray="264" strokeDashoffset="40" />
                </svg>
                <p className="text-4xl font-bold text-emerald-600 -mt-20 mb-1">85</p>
                <p className="text-xs text-muted-foreground mb-4">Excellent</p>
                <div className="text-left space-y-2 mt-8">
                  <div className="flex items-center gap-2 text-xs"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Budget on track at 78% utilization</div>
                  <div className="flex items-center gap-2 text-xs"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Well-balanced activity schedule</div>
                  <div className="flex items-center gap-2 text-xs text-amber-600"><Heart className="h-3.5 w-3.5" /> Consider adding medicines to packing</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Plan Smarter?</h2>
          <p className="text-muted-foreground mb-8">Create your free account and start building your next adventure.</p>
          <Link href="/signup">
            <Button size="lg" className="gap-2 px-8 text-base shadow-lg shadow-primary/20">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
              <Plane className="h-3.5 w-3.5 text-white -rotate-45" />
            </div>
            <span className="font-bold text-sm">Traveloop</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 Traveloop. Built for Odoo × Parul University Hackathon.</p>
        </div>
      </footer>
    </div>
  );
}
