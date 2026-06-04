"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  FileText,
  Inbox,
  LogOut,
  Mail,
  Settings,
  Sparkles,
  UserRound,
  Users
} from "lucide-react";
import { clearSession } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/resumes", label: "Resumes", icon: FileText },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/matches", label: "Matches", icon: Sparkles },
  { href: "/applications", label: "Applications", icon: Inbox },
  { href: "/gmail", label: "Gmail", icon: Mail },
  { href: "/recruiters", label: "Recruiters", icon: Users },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary text-sm font-bold text-white">
              GA
            </span>
            <span className="text-sm font-semibold sm:text-base">Global AutoApply AI</span>
          </Link>
          <Button
            variant="ghost"
            onClick={() => {
              clearSession();
              router.push("/login");
            }}
            title="Log out"
          >
            <LogOut size={18} />
          </Button>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <nav className="grid grid-cols-2 gap-2 lg:block lg:space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted transition hover:bg-white hover:text-foreground",
                  active && "bg-white text-foreground shadow-sm"
                )}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <main>{children}</main>
      </div>
    </div>
  );
}
