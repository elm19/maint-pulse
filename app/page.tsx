import { redirect } from "next/navigation"

import { createClient } from "@/lib/server"

export default async function Home() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()

  if (data?.claims?.email) {
    redirect("/protected")
  }

  redirect("/auth/login")
}
