"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Compass, Gauge, Radar, Settings, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";
import { cx } from "@/components/ui";
import { useRunStore } from "@/lib/run-store";

const LINKS = [
  { href: "/", label: "Feed", icon: Zap },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/runs", label: "Runs", icon: Activity },
  { href: "/telemetry", label: "Telemetry", icon: Gauge },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Nav() {
  const path = usePathname();
  const { state } = useRunStore();
  const active = Object.values(state.runs).filter((r) => r.status === "running" || r.status === "gated" || r.status.includes("paused")).length;

  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="bg-warning/15 py-0.5 text-center text-[11px] font-medium tracking-wide text-warning">
        MOCK DATA — no real fetching, no agents, nothing is written
      </div>
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Radar className="size-5 text-primary" />
          dupdated
        </Link>
        <nav className="flex items-center gap-0.5">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const on = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cx(
                  "relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm",
                  on ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
                {href === "/runs" && active > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                    {active}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
