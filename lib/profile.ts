import { createClient } from "@/lib/server"

export type CurrentProfile = {
  id: string
  email: string
  username: string | null
  emailConfirmedAt: string | null
  lastSignInAt: string | null
}

export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user?.email) {
    return null
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle()

  return {
    id: user.id,
    email: user.email,
    username:
      profile?.username ??
      (typeof user.user_metadata?.username === "string" ? user.user_metadata.username : null) ??
      null,
    emailConfirmedAt: user.email_confirmed_at ?? null,
    lastSignInAt: user.last_sign_in_at ?? null,
  }
}
