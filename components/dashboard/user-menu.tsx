"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronDown, LogOut, Settings2, UserCircle2 } from "lucide-react"

import { LogoutButton } from "@/components/logout-button"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function getInitials(username: string | null, email: string) {
  const seed = username?.trim() || email.split("@")[0]
  return seed
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export function UserMenu({
  email,
  username,
  compact = false,
}: {
  email: string
  username: string | null
  compact?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const initials = getInitials(username, email)
  const displayName = username || email.split("@")[0]

  React.useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    window.addEventListener("mousedown", onPointerDown)
    return () => window.removeEventListener("mousedown", onPointerDown)
  }, [])

  return (
    <div className={cn("relative", compact ? "w-full" : "")} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-left transition-colors hover:bg-muted/70",
          compact ? "max-w-none" : ""
        )}
      >
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-sm font-semibold text-primary">
          {initials || "PM"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{displayName}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open ? "rotate-180" : "")} />
      </button>

      {open ? (
        <div className="absolute right-0 bottom-[calc(100%+0.75rem)] z-40 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border/70 bg-card/95 p-2 shadow-xl shadow-black/10 backdrop-blur">
          <div className="rounded-xl bg-background/70 p-3">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/12 text-sm font-semibold text-primary">
                {initials || "PM"}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">{displayName}</p>
                <p className="truncate text-sm text-muted-foreground">{email}</p>
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <Link
              href="/protected/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              <UserCircle2 className="size-4 text-muted-foreground" />
              Profile settings
            </Link>
            <Link
              href="/protected/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              <Settings2 className="size-4 text-muted-foreground" />
              Preferences
            </Link>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
            <Button asChild variant="ghost" size="sm">
              <Link href="/protected/settings" onClick={() => setOpen(false)}>
                Account
              </Link>
            </Button>
            <LogoutButton variant="destructive" size="sm" icon={<LogOut className="size-4" />} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
