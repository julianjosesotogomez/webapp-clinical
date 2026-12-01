"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Home, LogOut, Stethoscope, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { productName } from "@/shared/brand";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Inicio", icon: Home },
  { href: "/dashboard/leads", label: "Leads", icon: ClipboardList },
  { href: "/dashboard/patients", label: "Pacientes", icon: Users },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Stethoscope className="size-4.5" />
      </span>
      <span className="text-sm font-semibold tracking-tight text-foreground">
        {productName}
      </span>
    </div>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4" />
      {item.label}
    </Link>
  );
}

/**
 * Desktop-first console chrome: a fixed sidebar (tablet + PC) and a top bar.
 * On phones the sidebar collapses and the nav folds into the top bar.
 */
export function DashboardShell({
  email,
  onLogout,
  children,
}: {
  email: string;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The dashboard home matches only its exact path, so it isn't "active" on every /dashboard/* page.
  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex flex-1">
      {/* Sidebar — tablet and up. */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-14 items-center border-b border-border px-4">
          <BrandMark />
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {NAV.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} />
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <p className="truncate px-3 pb-2 text-xs text-muted-foreground" title={email}>
            {email}
          </p>
          <Button variant="outline" size="sm" className="w-full" onClick={onLogout}>
            <LogOut data-icon="inline-start" />
            Cerrar sesión
          </Button>
        </div>
      </aside>

      {/* Main column. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-6">
          {/* Brand shows in the bar only on phones (sidebar hidden there). */}
          <div className="md:hidden">
            <BrandMark />
          </div>

          {/* Inline nav for phones. */}
          <nav className="flex items-center gap-1 md:hidden">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg",
                    isActive(item.href)
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                  title={item.label}
                >
                  <Icon className="size-4" />
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">{email}</span>
            <Button
              variant="outline"
              size="sm"
              className="md:hidden"
              onClick={onLogout}
              aria-label="Cerrar sesión"
            >
              <LogOut />
            </Button>
          </div>
        </header>

        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
