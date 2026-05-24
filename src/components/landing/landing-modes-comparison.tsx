"use client";

import Link from "next/link";
import { useState } from "react";

type Mode = "focus" | "momentum";

const focusFeatures = [
  {
    title: "Personalized Prep",
    desc: "AI resumes, cover letters & guidance tuned to your target role",
    icon: "✦",
  },
  {
    title: "Application Tracking",
    desc: "Every application, interview, and offer — organized and visible",
    icon: "▣",
  },
  {
    title: "Interview Practice",
    desc: "Mock rounds, question banks & feedback that build real confidence",
    icon: "◎",
  },
  {
    title: "Skill Improvement",
    desc: "Roadmaps and resources so you grow a little every day",
    icon: "↗",
  },
];

const momentumFeatures = [
  {
    title: "Squad Pods",
    desc: "Join peers chasing the same goals — you're never prepping alone",
    icon: "squad",
  },
  {
    title: "Shared Opportunities",
    desc: "Jobs, referrals & internships flow through your pod in real time",
    icon: "bolt",
  },
  {
    title: "Peer Interview Prep",
    desc: "Practice together, share feedback, and level up faster",
    icon: "video",
  },
  {
    title: "Group Accountability",
    desc: "Streaks, check-ins & goals that keep everyone moving forward",
    icon: "accountability",
  },
  {
    title: "Collective Wins",
    desc: "Celebrate offers and milestones — momentum compounds",
    icon: "sparkle",
  },
];

const modeConfig = {
  focus: {
    label: "Focus Mode",
    tagline: "Deep individual preparation",
    emoji: "🎯",
    pill: "Best when you want clarity, depth & personal wins",
    cta: "Start in Focus Mode",
    features: focusFeatures,
  },
  momentum: {
    label: "Momentum Mode",
    tagline: "Collaborative placement growth",
    emoji: "🚀",
    pill: "Best when you want support, speed & shared wins",
    cta: "Start in Momentum Mode",
    features: momentumFeatures,
  },
} as const;

function FeatureIcon({ name, className }: { name: string; className?: string }) {
  const cn = className ?? "h-4 w-4";

  switch (name) {
    case "squad":
      return (
        <svg className={cn} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="7" cy="7" r="2.5" />
          <circle cx="13" cy="7" r="2.5" />
          <path d="M3 16c0-2.2 1.8-4 4-4M13 12c2.2 0 4 1.8 4 4" strokeLinecap="round" />
        </svg>
      );
    case "bolt":
      return (
        <svg className={cn} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M11 2 5 11h4l-1 7 6-9h-4l1-7z" />
        </svg>
      );
    case "video":
      return (
        <svg className={cn} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <rect x="2" y="5" width="11" height="10" rx="2" />
          <path d="M13 8l5-3v10l-5-3V8z" strokeLinejoin="round" />
        </svg>
      );
    case "accountability":
      return (
        <svg className={cn} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="10" cy="7" r="3" />
          <path d="M4 17c0-3.3 2.7-6 6-6s6 2.7 6 6" strokeLinecap="round" />
          <path d="M14 4l2 2 3-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "sparkle":
      return (
        <svg className={cn} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M10 2l1.2 4.2L15 7l-3.8 1.2L10 13l-1.2-4.8L5 7l3.8-.8L10 2zm6 9l.8 2.8L19 14l-2.2.7L14 17l-.7-2.5L11 14l2.2-.5L16 11zM4 11l.6 2.2L7 14l-2 .6L4 17l-.6-2.2L1 14l2-.4L4 11z" />
        </svg>
      );
    default:
      return <span className="text-sm">{name}</span>;
  }
}

function ModeSwitcher({
  active,
  onChange,
}: {
  active: Mode;
  onChange: (mode: Mode) => void;
}) {
  const [hovered, setHovered] = useState<Mode | null>(null);

  return (
    <div
      className="mode-switch-track glass-nav relative mx-auto mt-5 flex max-w-md rounded-full p-1 sm:mt-6"
      role="tablist"
      aria-label="Preparation mode"
    >
      <span
        aria-hidden
        className={`mode-switch-glow pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full blur-xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:animate-none ${
          active === "focus" ? "bg-violet-500/55" : "translate-x-[calc(100%+4px)] bg-emerald-500/55"
        }`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none ${
          active === "focus"
            ? "mode-switch-slider-focus"
            : "translate-x-[calc(100%+4px)] mode-switch-slider-momentum"
        }`}
      />
      {(Object.keys(modeConfig) as Mode[]).map((mode) => {
        const cfg = modeConfig[mode];
        const selected = active === mode;
        const isHover = hovered === mode && !selected;

        return (
          <button
            key={mode}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(mode)}
            onMouseEnter={() => setHovered(mode)}
            onMouseLeave={() => setHovered(null)}
            className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
              selected
                ? "text-white"
                : isHover
                  ? "scale-[1.03] text-[var(--page-fg)]"
                  : "text-[var(--muted-fg)] hover:text-[var(--page-fg)]"
            }`}
          >
            <span
              className={`text-base transition-transform duration-300 ${
                selected ? "scale-110" : isHover ? "scale-125 -translate-y-0.5" : ""
              }`}
              aria-hidden
            >
              {cfg.emoji}
            </span>
            <span className={selected ? "drop-shadow-sm" : ""}>{cfg.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function SwapArrowIcon({
  className,
  active,
}: {
  className?: string;
  active: Mode;
}) {
  const isFocus = active === "focus";

  return (
    <span
      className={`inline-flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none ${
        isFocus ? "" : "-scale-x-100"
      }`}
      aria-hidden
    >
      <svg
        className={`${className ?? ""} mode-orb-direction`}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 8H3M3 8L6 5M3 8L6 11" />
      </svg>
    </span>
  );
}

function SwapOrb({
  active,
  onToggle,
}: {
  active: Mode;
  onToggle: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  const [ripple, setRipple] = useState(0);
  const isFocus = active === "focus";
  const nextLabel = isFocus ? "Momentum" : "Focus";

  function handleClick() {
    setRipple((k) => k + 1);
    onToggle();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      aria-label={`Switch to ${nextLabel} mode`}
      className={`swap-orb-btn group relative z-30 mx-auto flex h-[4.75rem] w-[4.75rem] shrink-0 items-center justify-center outline-none transition-transform duration-300 sm:h-[5.25rem] sm:w-[5.25rem] ${
          pressed ? "scale-95" : "hover:scale-[1.06] active:scale-95"
        } focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page-bg)] motion-reduce:hover:scale-100 ${
          isFocus ? "focus-visible:ring-violet-400" : "focus-visible:ring-emerald-400"
        }`}
      >
        {/* Outer glow bloom */}
        <span
          aria-hidden
          className={`mode-orb-pulse absolute -inset-2 rounded-full blur-2xl transition-colors duration-700 ${
            isFocus ? "bg-violet-500/35" : "bg-emerald-500/35"
          }`}
        />

        {/* Rotating dashed ring */}
        <span
          aria-hidden
          className={`mode-orb-ring absolute -inset-1.5 rounded-full border border-dashed transition-colors duration-700 sm:-inset-2 ${
            isFocus
              ? "border-violet-300/40 group-hover:border-violet-200/55"
              : "border-emerald-300/40 group-hover:border-emerald-200/55"
          }`}
        />

        {/* Orbiting particles — left & right */}
        <span aria-hidden className="mode-orb-orbit pointer-events-none absolute inset-0">
          <span
            className={`absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full shadow-sm transition-colors duration-700 ${
              isFocus ? "bg-violet-200/90 shadow-violet-400/50" : "bg-emerald-200/90 shadow-emerald-400/50"
            }`}
          />
        </span>
        <span
          aria-hidden
          className="mode-orb-orbit-reverse pointer-events-none absolute inset-0"
        >
          <span
            className={`absolute right-0 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full transition-colors duration-700 ${
              isFocus ? "bg-indigo-300/80" : "bg-teal-300/80"
            }`}
          />
        </span>

        {/* Click ripple */}
        {ripple > 0 && (
          <span
            key={ripple}
            aria-hidden
            className={`mode-orb-ripple pointer-events-none absolute inset-0 rounded-full border-2 ${
              isFocus ? "border-violet-300/60" : "border-emerald-300/60"
            }`}
          />
        )}

        {/* Core orb — leans toward the active mode side during switch */}
        <span
          aria-hidden
          className={`mode-orb-face relative flex h-[3.25rem] w-[3.25rem] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none sm:h-[3.75rem] sm:w-[3.75rem] ${
            isFocus ? "mode-orb-face-focus" : "mode-orb-face-momentum"
          }`}
        >
          <span
            className={`mode-orb-float relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-white/25 transition-all duration-700 ${
              isFocus ? "mode-orb-core-focus mode-orb-float-focus" : "mode-orb-core-momentum mode-orb-float-momentum"
            } ${pressed ? "brightness-105" : "group-hover:brightness-105"}`}
          >
            <span
              className={`mode-orb-shimmer pointer-events-none absolute inset-0 opacity-35 transition-opacity duration-500 group-hover:opacity-50 ${
                isFocus
                  ? "bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.45),transparent)]"
                  : "bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.4),transparent)]"
              }`}
            />
            <span className="relative flex items-center justify-center text-white">
              <SwapArrowIcon active={active} className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
          </span>
        </span>
    </button>
  );
}

function ModeCard({
  mode,
  active,
  hoveredFeature,
  onSelect,
  onFeatureHover,
}: {
  mode: Mode;
  active: Mode;
  hoveredFeature: number | null;
  onSelect: () => void;
  onFeatureHover: (index: number | null) => void;
}) {
  const cfg = modeConfig[mode];
  const isActive = active === mode;
  const isFocus = mode === "focus";

  return (
    <article
      role="tabpanel"
      aria-hidden={!isActive}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      className={`group relative flex h-full cursor-pointer flex-col rounded-2xl border p-5 outline-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-6 ${
        isActive
          ? isFocus
            ? "z-10 scale-[1.03] border-violet-500/50 bg-gradient-to-br from-violet-500/12 via-transparent to-indigo-500/8 ring-2 ring-violet-500/25 mode-card-shadow-focus"
            : "z-10 scale-[1.03] border-emerald-500/50 bg-gradient-to-br from-emerald-500/12 via-transparent to-teal-500/8 ring-2 ring-emerald-500/25 mode-card-shadow-momentum"
          : "glass-nav z-0 scale-[0.97] opacity-55 hover:scale-[1.01] hover:opacity-80"
      } ${!isActive && isFocus ? "hover:border-violet-500/20 hover:shadow-[0_12px_40px_-16px_rgba(139,92,246,0.35)]" : ""} ${
        !isActive && !isFocus ? "hover:border-emerald-500/20 hover:shadow-[0_12px_40px_-16px_rgba(16,185,129,0.35)]" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 text-left">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl transition-all duration-500 ${
              isActive ? "scale-110" : "group-hover:scale-105"
            } ${
              isFocus
                ? "bg-violet-500/15 ring-1 ring-violet-500/30"
                : "bg-emerald-500/15 ring-1 ring-emerald-500/30"
            }`}
          >
            {cfg.emoji}
          </span>
          <div>
            <h3 className="text-xl font-bold text-[var(--page-fg)]">{cfg.label}</h3>
            <p
              className={`mt-0.5 text-sm font-medium transition-colors duration-500 ${
                isFocus
                  ? "text-violet-600 dark:text-violet-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {cfg.tagline}
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors duration-500 ${
            isActive
              ? isFocus
                ? "bg-violet-500/30 text-violet-200"
                : "bg-emerald-500/30 text-emerald-200"
              : "bg-white/5 text-[var(--muted-fg)] ring-1 ring-white/10"
          }`}
        >
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <ul
        className={`mt-4 space-y-2 text-left transition-all duration-500 ${
          isActive ? "opacity-100" : "opacity-60"
        }`}
      >
        {cfg.features.map((f, i) => (
          <li
            key={f.title}
            onMouseEnter={() => isActive && onFeatureHover(i)}
            onMouseLeave={() => onFeatureHover(null)}
            className={`flex gap-2.5 rounded-lg px-2 py-1.5 transition-all duration-300 ${
              isActive && hoveredFeature === i
                ? isFocus
                  ? "translate-x-0.5 bg-violet-500/10"
                  : "translate-x-0.5 bg-emerald-500/10"
                : ""
            }`}
          >
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 ${
                isActive && hoveredFeature === i ? "scale-110" : ""
              } ${
                isFocus
                  ? "bg-violet-500/10 text-violet-500 ring-1 ring-violet-500/20 dark:text-violet-300"
                  : "bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/25 dark:text-emerald-300"
              }`}
            >
              {isFocus ? (
                <span className="text-sm">{f.icon}</span>
              ) : (
                <FeatureIcon name={f.icon} />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--page-fg)]">{f.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted-fg)]">{f.desc}</p>
            </div>
          </li>
        ))}
      </ul>

      <p
        className={`mt-4 rounded-lg border px-4 py-2.5 text-center text-sm font-medium transition-all duration-500 ${
          isFocus
            ? "border-violet-500/20 bg-violet-500/8 text-violet-300/90"
            : "border-emerald-500/20 bg-emerald-500/8 text-emerald-300/90"
        }`}
      >
        {cfg.pill}
      </p>

      <Link
        href="/signup"
        onClick={(e) => e.stopPropagation()}
        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white transition-all duration-700 hover:scale-[1.02] ${
          isActive
            ? isFocus
              ? "btn-primary opacity-100 shadow-lg"
              : "bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 opacity-100 shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:via-emerald-500 hover:to-teal-500"
            : "pointer-events-none h-0 overflow-hidden opacity-0"
        }`}
        tabIndex={isActive ? 0 : -1}
        aria-hidden={!isActive}
      >
        {cfg.cta}
        <span aria-hidden>→</span>
      </Link>
    </article>
  );
}

export function LandingModesComparison() {
  const [active, setActive] = useState<Mode>("focus");
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const toggleMode = () => setActive((m) => (m === "focus" ? "momentum" : "focus"));

  return (
    <section
      id="modes"
      className="relative scroll-mt-24 overflow-hidden pb-2 pt-6 sm:pt-8"
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-24 bottom-0 transition-[opacity,background] duration-1000 ease-in-out motion-reduce:transition-none ${
          active === "focus" ? "mode-ambient-focus" : "mode-ambient-momentum"
        }`}
        style={{ animation: "mode-ambient-shift 8s ease-in-out infinite" }}
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="glass-chip mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
          <span
            className={`h-1.5 w-1.5 animate-pulse rounded-full transition-colors duration-700 ${
              active === "focus" ? "bg-violet-500" : "bg-emerald-500"
            }`}
          />
          Pick your prep style
        </p>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          <span className="text-[var(--page-fg)]">Two ways to prepare. One goal: </span>
          <span className="bg-[linear-gradient(to_right,#7c3aed,#0891b2,#6366f1)] bg-clip-text text-transparent">
            get placed.
          </span>
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted-fg)]">
          Click a card or the center orb to switch — watch your workspace adapt.
        </p>
      </div>

      <ModeSwitcher
        active={active}
        onChange={(mode) => {
          setActive(mode);
          setHoveredFeature(null);
        }}
      />

      {/* Focus ⇄ Orb ⇄ Momentum */}
      <div className="relative mt-6 sm:mt-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-5 xl:gap-6">
          <ModeCard
            mode="focus"
            active={active}
            hoveredFeature={hoveredFeature}
            onSelect={() => {
              setActive("focus");
              setHoveredFeature(null);
            }}
            onFeatureHover={setHoveredFeature}
          />

          <div className="relative z-20 flex items-center justify-center lg:min-h-full lg:self-center">
            <SwapOrb active={active} onToggle={toggleMode} />
          </div>

          <ModeCard
            mode="momentum"
            active={active}
            hoveredFeature={hoveredFeature}
            onSelect={() => {
              setActive("momentum");
              setHoveredFeature(null);
            }}
            onFeatureHover={setHoveredFeature}
          />
        </div>
      </div>

      <p className="relative mt-6 text-center text-sm text-[var(--muted-fg)] sm:mt-8">
        Not sure yet?{" "}
        <Link
          href="/signup"
          className={`font-semibold transition-colors duration-500 hover:underline ${
            active === "focus"
              ? "text-violet-600 dark:text-violet-400"
              : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          Start free
        </Link>{" "}
        — explore both modes inside your workspace.
      </p>
    </section>
  );
}
