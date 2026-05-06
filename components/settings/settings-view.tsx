"use client"

import * as React from "react"
import { Bell, MailCheck, MonitorCog, Save, Shield, UserRound } from "lucide-react"

import { createClient } from "@/lib/client"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { useToast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { CurrentProfile } from "@/lib/profile"

function SwitchRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-xl border border-border/70 bg-background/70 p-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 rounded border-border"
      />
    </label>
  )
}

export function SettingsView({ profile }: { profile: CurrentProfile }) {
  const supabase = React.useMemo(() => createClient(), [])
  const { toast } = useToast()
  const [username, setUsername] = React.useState(profile.username ?? "")
  const [isSavingProfile, setIsSavingProfile] = React.useState(false)
  const [storedPreferences] = React.useState(() => {
    if (typeof window === "undefined") {
      return {
        emailAlerts: true,
        weeklyDigest: false,
        modelUpdates: true,
      }
    }

    try {
      const raw = window.localStorage.getItem(`settings:${profile.id}`)
      if (!raw) {
        return {
          emailAlerts: true,
          weeklyDigest: false,
          modelUpdates: true,
        }
      }

      const parsed = JSON.parse(raw) as {
        emailAlerts?: boolean
        weeklyDigest?: boolean
        modelUpdates?: boolean
      }

      return {
        emailAlerts: parsed.emailAlerts ?? true,
        weeklyDigest: parsed.weeklyDigest ?? false,
        modelUpdates: parsed.modelUpdates ?? true,
      }
    } catch {
      return {
        emailAlerts: true,
        weeklyDigest: false,
        modelUpdates: true,
      }
    }
  })
  const [emailAlerts, setEmailAlerts] = React.useState(storedPreferences.emailAlerts)
  const [weeklyDigest, setWeeklyDigest] = React.useState(storedPreferences.weeklyDigest)
  const [modelUpdates, setModelUpdates] = React.useState(storedPreferences.modelUpdates)

  React.useEffect(() => {
    window.localStorage.setItem(
      `settings:${profile.id}`,
      JSON.stringify({ emailAlerts, weeklyDigest, modelUpdates })
    )
  }, [emailAlerts, modelUpdates, profile.id, weeklyDigest])

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsSavingProfile(true)

    try {
      const { error } = await supabase.from("profiles").update({ username }).eq("id", profile.id)
      if (error) throw error

      toast({
        title: "Profile updated",
        description: "Your username was saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Could not update profile",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        tone: "error",
      })
    } finally {
      setIsSavingProfile(false)
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-4">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="size-4 text-primary" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={saveProfile}>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="settings-username">Username</Label>
                  <Input
                    id="settings-username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="plant-operator"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-email">Email</Label>
                  <Input id="settings-email" value={profile.email} disabled />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-background/70 p-4">
                  <p className="text-sm text-muted-foreground">Email confirmation</p>
                  <p className="mt-2 font-medium">
                    {profile.emailConfirmedAt
                      ? new Date(profile.emailConfirmedAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "Pending confirmation"}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background/70 p-4">
                  <p className="text-sm text-muted-foreground">Last sign-in</p>
                  <p className="mt-2 font-medium">
                    {profile.lastSignInAt
                      ? new Date(profile.lastSignInAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "Not available"}
                  </p>
                </div>
              </div>
              <Button type="submit" disabled={isSavingProfile}>
                <Save className="size-4" />
                {isSavingProfile ? "Saving..." : "Save profile"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="size-4 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <SwitchRow
              label="Critical machine alerts"
              description="Keep email notifications enabled for high-severity health or downtime events."
              checked={emailAlerts}
              onChange={setEmailAlerts}
            />
            <SwitchRow
              label="Weekly operations digest"
              description="Receive a weekly maintenance and uptime summary across your visible fleet."
              checked={weeklyDigest}
              onChange={setWeeklyDigest}
            />
            <SwitchRow
              label="Model training updates"
              description="Get notified when predictive models finish training or fail validation."
              checked={modelUpdates}
              onChange={setModelUpdates}
            />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MonitorCog className="size-4 text-primary" />
              Workspace preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background/70 p-4">
              <div>
                <p className="text-sm font-medium">Theme</p>
                <p className="mt-1 text-sm text-muted-foreground">Switch between light and dark mode for the dashboard.</p>
              </div>
              <ThemeToggle />
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Language</p>
              <p className="mt-2 font-medium">English</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">Time display</p>
              <p className="mt-2 font-medium">Localized to browser preferences</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="size-4 text-primary" />
              Account security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border/70 bg-background/70 p-4">
              <div className="flex items-center gap-2">
                <MailCheck className="size-4 text-emerald-500" />
                <p className="text-sm font-medium">Authentication managed by Supabase</p>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Password resets, email confirmation, and session handling continue to flow through your existing Supabase auth setup.
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/70 p-4 text-sm text-muted-foreground">
              More advanced features like MFA, session revocation, and organization roles can slot into this same account area later.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
