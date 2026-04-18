import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppSidebar } from "@/components/app/sidebar"
import { AppTopbar } from "@/components/app/topbar"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, exam_track")
    .eq("id", user.id)
    .maybeSingle()

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh max-w-[1400px]">
        <AppSidebar fullName={profile?.full_name ?? user.email ?? ""} examTrack={profile?.exam_track ?? "jee"} />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopbar fullName={profile?.full_name ?? user.email ?? ""} examTrack={profile?.exam_track ?? "jee"} />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  )
}
