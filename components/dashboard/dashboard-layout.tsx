"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { BrainCircuit, ClipboardList, LayoutDashboard, Menu, PlusSquare, Settings2, Wrench } from "lucide-react"

import { ThemeToggle } from "@/components/theme/theme-toggle"
import { LogoutButton } from "@/components/logout-button"
import { UserMenu } from "@/components/dashboard/user-menu"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/machines", label: "Machines", icon: Wrench },
  { href: "/maintenance", label: "Maintenance", icon: ClipboardList },
  { href: "/machines/add", label: "Add Machine", icon: PlusSquare },
  { href: "/ai-lab", label: "AI Lab", icon: BrainCircuit },
  { href: "/settings", label: "Settings", icon: Settings2 },
]

export function DashboardLayout({
  userEmail,
  username,
  children,
}: {
  userEmail: string
  username: string | null
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <div className="h-svh overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.08),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.08),transparent_30%)]">
      <div className="grid h-full md:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden h-svh border-r border-border/70 bg-card/80 backdrop-blur md:flex md:flex-col">
          <div className="flex min-h-0 flex-1 flex-col p-6">
            <div className="space-y-6">
            <div className="inline-flex items-center gap-3">
              <div className="size-11 overflow-hidden rounded-xl border border-primary/20 bg-primary/10 shadow-sm">
                <Image src="/site-logo.png" alt="" width={44} height={44} className="size-full object-cover" priority />
              </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-muted-foreground">Pulse Maint</p>
                  <p className="text-lg font-semibold">Control room</p>
                </div>
              </div>
            </div>
            <nav className="mt-6 flex-1 space-y-2 overflow-y-auto pr-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border/70 bg-background/80 p-2">
              <ThemeToggle />
              <div className="min-w-0 flex-1">
                <UserMenu email={userEmail} username={username} />
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 flex-col overflow-hidden">
          <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 px-4 py-3 backdrop-blur md:hidden">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-3">
                <div className="size-10 overflow-hidden rounded-xl border border-primary/20 bg-primary/10 shadow-sm">
                  <Image src="/site-logo.png" alt="" width={40} height={40} className="size-full object-cover" priority />
                </div>
                <div>
                  <p className="text-sm font-semibold">Pulse Maint</p>
                  <p className="text-xs text-muted-foreground">Industrial dashboard</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button variant="outline" size="icon-sm" onClick={() => setMobileOpen((current) => !current)} aria-label="Toggle navigation">
                  <Menu className="size-4" />
                </Button>
              </div>
            </div>
            {mobileOpen ? (
              <div className="mt-4 space-y-2">
                <UserMenu email={userEmail} username={username} compact />
                {navigation.map((item) => {
                  const Icon = item.icon
                  const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                      {item.label}
                    </Link>
                  )
                })}
                <div className="pt-2 sm:hidden">
                  <LogoutButton />
                </div>
              </div>
            ) : null}
          </header>
          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  )
}
