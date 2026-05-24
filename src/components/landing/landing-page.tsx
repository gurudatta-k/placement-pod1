import Link from "next/link";
import { AuthProviderIcons } from "./auth-provider-icons";
import { LandingHeader } from "./landing-header";
import { LandingModesComparison } from "./landing-modes-comparison";

const liveFeatures = [
  {
    label: "Study Pods",
    title: "Form your accountability squad",
    desc: "Create pods of 4–6 peers. Share goals, weekly check-ins, and placement targets.",
    icon: "👥",
    accent: "from-violet-500/20 to-violet-600/5",
    border: "border-violet-500/20",
    dot: "bg-violet-500",
  },
  {
    label: "Shared Job Board",
    title: "Never miss a referral again",
    desc: "Post openings, internships, and deadlines your pod is targeting — all in one feed.",
    icon: "💼",
    accent: "from-orange-500/20 to-orange-600/5",
    border: "border-orange-500/20",
    dot: "bg-orange-500",
  },
  {
    label: "Application Tracker",
    title: "Pipeline from Saved to Offer",
    desc: "Kanban-style tracking per company. See where every member stands.",
    icon: "📋",
    accent: "from-emerald-500/20 to-emerald-600/5",
    border: "border-emerald-500/20",
    dot: "bg-emerald-500",
  },
  {
    label: "Resource Library",
    title: "Curate what actually helped",
    desc: "Share resume templates, interview guides, and links that got results.",
    icon: "📚",
    accent: "from-blue-500/20 to-blue-600/5",
    border: "border-blue-500/20",
    dot: "bg-blue-500",
  },
  {
    label: "Reminders",
    title: "Deadlines that stick",
    desc: "Follow-ups, application due dates, and interview prep — with notifications.",
    icon: "⏰",
    accent: "from-pink-500/20 to-pink-600/5",
    border: "border-pink-500/20",
    dot: "bg-pink-500",
  },
  {
    label: "Group Dashboard",
    title: "See pod momentum",
    desc: "Open jobs, application stats, and member progress on one dashboard.",
    icon: "📊",
    accent: "from-cyan-500/20 to-cyan-600/5",
    border: "border-cyan-500/20",
    dot: "bg-cyan-500",
  },
];

const comingSoon = [
  {
    label: "AI Career Assistant",
    title: "Your 24/7 placement coach",
    desc: "Resume ATS scoring, job matching, deadline prioritization, and pod insights.",
    icon: "✨",
    color: "violet",
    badge: "COMING SOON",
  },
  {
    label: "Mock Interviews",
    title: "Practice with real peers",
    desc: "AI-powered rounds plus peer mock interviews with ratings and experience feed.",
    icon: "🎤",
    color: "blue",
    badge: "COMING SOON",
  },
  {
    label: "Mentor Marketplace",
    title: "Learn from people who made it",
    desc: "Connect with professionals from top companies for mentoring and referrals.",
    icon: "🎓",
    color: "amber",
    badge: "COMING SOON",
  },
  {
    label: "Placement Intelligence",
    title: "Know where to aim before you apply",
    desc: "Resume analytics, placement probability, and rejection pattern insights.",
    icon: "📈",
    color: "emerald",
    badge: "COMING SOON",
  },
];

const colorMap: Record<string, { icon: string; badge: string; glow: string }> = {
  violet: {
    icon: "bg-violet-500/15 text-violet-700 ring-violet-500/25 dark:bg-violet-500/20 dark:text-violet-300 dark:ring-violet-500/30",
    badge: "bg-violet-500/15 text-violet-700 border-violet-500/25 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/30",
    glow: "shadow-violet-500/10",
  },
  blue: {
    icon: "bg-blue-500/15 text-blue-700 ring-blue-500/25 dark:bg-blue-500/20 dark:text-blue-300 dark:ring-blue-500/30",
    badge: "bg-blue-500/15 text-blue-700 border-blue-500/25 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/30",
    glow: "shadow-blue-500/10",
  },
  amber: {
    icon: "bg-amber-500/15 text-amber-700 ring-amber-500/25 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-500/30",
    badge: "bg-amber-500/15 text-amber-700 border-amber-500/25 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30",
    glow: "shadow-amber-500/10",
  },
  emerald: {
    icon: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-500/30",
    badge: "bg-emerald-500/15 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30",
    glow: "shadow-emerald-500/10",
  },
};

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--page-bg)] text-[var(--page-fg)] transition-colors duration-300">
      <div className="pointer-events-none fixed inset-0">
        <div
          className="absolute -left-32 top-10 h-[520px] w-[520px] rounded-full blur-[140px]"
          style={{ backgroundColor: "var(--blob-violet)" }}
        />
        <div
          className="absolute -right-32 top-1/4 h-[480px] w-[480px] rounded-full blur-[140px]"
          style={{ backgroundColor: "var(--blob-cyan)" }}
        />
        <div
          className="absolute bottom-0 left-1/2 h-80 w-[800px] -translate-x-1/2 rounded-full blur-[120px]"
          style={{ backgroundColor: "var(--blob-indigo)" }}
        />
      </div>

      <LandingHeader />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4">
        <section className="relative overflow-hidden pt-4 text-center sm:pt-6">
          <div
            className="landing-hero-glow pointer-events-none absolute left-1/2 top-[32%] h-[220px] w-[min(100%,480px)] -translate-x-1/2 -translate-y-1/2 blur-[100px]"
            aria-hidden
          />
          <div className="relative mx-auto max-w-3xl">
            <div className="glass-chip mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400/90 sm:mb-3">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500/70" />
              Modern career preparation
            </div>
            <h1 className="text-3xl font-bold leading-[1.1] tracking-tighter sm:text-5xl lg:text-6xl">
              <span className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-500 bg-clip-text text-transparent dark:from-white dark:via-white dark:to-slate-400">
                Prep smarter.
              </span>
              <br />
              <span className="bg-[linear-gradient(to_right,#6d28d9,#0891b2,#7c3aed)] bg-clip-text text-transparent dark:bg-[linear-gradient(to_right,#b69eff,#a3e6f5,#7bf0ff)]">
                Land together.
              </span>
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-base font-medium leading-snug tracking-tight text-[var(--hero-subtext)] antialiased sm:mt-3 sm:text-lg">
              A collaborative workspace for resumes, applications, interview prep, and placement
              momentum.
            </p>
            <div className="relative mt-4 flex flex-col items-center justify-center gap-2 sm:mt-5 sm:flex-row sm:gap-3">
              <Link
                href="/signup"
                className="btn-primary relative w-full rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] sm:w-auto sm:px-8 sm:py-3.5 sm:text-base"
              >
                Get started — it&apos;s free
              </Link>
              <Link
                href="/login"
                className="glass-chip w-full rounded-xl px-6 py-3 text-sm font-semibold text-[var(--page-fg)] transition hover:scale-[1.02] sm:w-auto sm:px-8 sm:py-3.5 sm:text-base"
              >
                Sign in
              </Link>
            </div>
            <AuthProviderIcons />
          </div>
        </section>

        <LandingModesComparison />
      </div>

      <section id="features" className="relative z-10 mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Available today
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Start prepping right now</h2>
          <p className="mt-2 text-[var(--muted-fg)]">No waiting list. Everything below is live and free.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liveFeatures.map((f) => (
            <div
              key={f.label}
              className={`group rounded-2xl border ${f.border} bg-gradient-to-br ${f.accent} p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30`}
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/10 text-lg dark:bg-black/30">
                  {f.icon}
                </span>
                <span className={`h-2 w-2 rounded-full ${f.dot}`} />
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-fg)]">
                  {f.label}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-[var(--page-fg)]">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-fg)]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="roadmap" className="relative z-10 mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            On the roadmap
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">What&apos;s coming next</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {comingSoon.map((f) => {
            const c = colorMap[f.color];
            return (
              <div
                key={f.label}
                className={`relative overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--card-surface-alt)] p-6 shadow-xl ${c.glow}`}
              >
                <span
                  className={`absolute right-4 top-4 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${c.badge}`}
                >
                  {f.badge}
                </span>
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-xl ring-1 ${c.icon}`}
                >
                  {f.icon}
                </div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-fg)]">
                  {f.label}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-[var(--page-fg)]">{f.title}</h3>
                <p className="mt-2 text-sm text-[var(--muted-fg)]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="pricing" className="relative z-10 mx-auto max-w-4xl scroll-mt-28 px-4 py-16">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            Pricing
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Simple plans for every pod</h2>
          <p className="mx-auto mt-3 max-w-lg text-[var(--muted-fg)]">
            Start free with your group. Upgrade when you need more AI credits and syndicate features.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass-nav rounded-2xl p-6 text-center sm:text-left">
            <h3 className="text-lg font-semibold text-[var(--page-fg)]">Free</h3>
            <p className="mt-1 text-3xl font-bold text-[var(--page-fg)]">$0</p>
            <p className="mt-2 text-sm text-[var(--muted-fg)]">
              Pods, shared jobs, application tracking, and group dashboards.
            </p>
          </div>
          <div className="glass-nav rounded-2xl border-violet-500/30 p-6 text-center sm:text-left">
            <h3 className="text-lg font-semibold text-[var(--page-fg)]">Pro</h3>
            <p className="mt-1 text-3xl font-bold text-[var(--page-fg)]">Coming soon</p>
            <p className="mt-2 text-sm text-[var(--muted-fg)]">
              Full Resume Nexus, Career Console, and Syndicate Engine access.
            </p>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-4xl px-4 py-16">
        <div className="glass-nav rounded-3xl p-10 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            <span className="bg-gradient-to-r from-violet-700 to-indigo-600 bg-clip-text text-transparent dark:from-violet-300 dark:to-pink-300">
              Why students choose Placement Pod
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[var(--muted-fg)]">
            Prepping alone is inefficient. Prepping in the wrong group is worse. Placement Pod
            fixes both — with shared accountability and tools that actually ship.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="btn-primary rounded-xl px-8 py-3.5 text-sm font-semibold text-white"
            >
              Get started free
            </Link>
            <Link
              href="/login"
              className="glass-chip rounded-xl px-8 py-3.5 text-sm font-semibold text-[var(--page-fg)] transition hover:scale-[1.02]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-[var(--footer-border)] py-8 text-center text-sm text-[var(--muted-fg)]">
        © {new Date().getFullYear()} Placement Pod · Built for career groups everywhere
      </footer>
    </div>
  );
}
