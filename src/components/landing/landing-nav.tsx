"use client";

import { useEffect, useId, useRef, useState } from "react";

type NavMenu = {
  label: string;
  items: string[];
};

const navMenus: NavMenu[] = [
  {
    label: "Resume Nexus",
    items: [
      "Resume Forge AI",
      "Resume Adapt",
      "ATS Analyzer",
      "AI based Cover-letter Builder",
      "Application Tracker",
    ],
  },
  {
    label: "Career Console",
    items: [
      "LinkedIn Optimizer",
      "Cold outreach AI",
      "Social Momentum",
      "Github/portfolio Intelligence",
      "Project Ideas",
    ],
  },
  {
    label: "Resources Studio",
    items: [
      "Resume Templates",
      "Real Resume Examples",
      "Cold Outreach Templates",
      "LinkedIn Post Templates",
      "Interview Question Banks",
      "Roadmaps",
    ],
  },
  {
    label: "Syndicate Engine",
    items: ["Syndicate pods", "Syndicate Intel", "Velocity metrics"],
  },
];

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function NavDropdown({ label, items }: NavMenu) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-[var(--nav-fg)] transition hover:bg-violet-500/10 hover:text-[var(--nav-fg-hover)] lg:px-3.5 lg:text-sm"
      >
        {label}
        <svg
          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        className={`absolute left-1/2 top-full z-[200] min-w-[15.5rem] -translate-x-1/2 pt-2 ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <ul
          id={menuId}
          role="menu"
          className={`glass-dropdown rounded-xl p-1.5 transition ${
            open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
          }`}
        >
          {items.map((item) => (
            <li key={item} role="none">
              <a
                href={`#${slugify(item)}`}
                role="menuitem"
                className="block rounded-lg px-3 py-2.5 text-sm text-[var(--nav-fg)] transition hover:bg-violet-500/10 hover:text-[var(--nav-fg-hover)]"
                onClick={() => setOpen(false)}
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-[var(--nav-fg)] transition hover:bg-violet-500/10 hover:text-[var(--nav-fg-hover)] lg:px-3.5 lg:text-sm"
    >
      {label}
    </a>
  );
}

export function LandingNav() {
  return (
    <nav className="glass-nav relative z-[60] hidden items-center justify-center gap-0.5 overflow-visible rounded-full p-1 lg:flex">
      {navMenus.map((menu) => (
        <NavDropdown key={menu.label} {...menu} />
      ))}
      <NavLink href="#pricing" label="Pricing" />
    </nav>
  );
}
