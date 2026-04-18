import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Atom, BarChart3, BookMarked, FlaskConical, Leaf, Sigma, ArrowRight, Clock, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const SUBJECT_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  physics: Atom,
  chemistry: FlaskConical,
  mathematics: Sigma,
  biology: Leaf,
}

const SUBJECT_TINT: Record<string, string> = {
  physics: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  chemistry: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  mathematics: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  biology: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, exam_track")
    .eq("id", user.id)
    .maybeSingle()

  const track = profile?.exam_track ?? "jee"
  const firstName = (profile?.full_name ?? "").split(" ")[0] || "there"

  // Subjects for this track (include "both")
  const { data: subjects } = await supabase
    .from("subjects")
    .select("id, slug, name, exam_track, display_order")
    .in("exam_track", [track, "both"])
    .order("display_order")

  // Chapters count per subject
  const subjectIds = (subjects ?? []).map((s) => s.id)
  const { data: chapters } = await supabase.from("chapters").select("id, subject_id").in("subject_id", subjectIds)
  const chapterCounts = new Map<string, number>()
  for (const c of chapters ?? []) chapterCounts.set(c.subject_id, (chapterCounts.get(c.subject_id) ?? 0) + 1)

  // Stats
  const { data: attempts } = await supabase
    .from("attempts")
    .select("id, is_correct, attempted_at, time_taken_sec, question_id")
    .eq("user_id", user.id)
    .order("attempted_at", { ascending: false })
    .limit(500)

  const total = attempts?.length ?? 0
  const correct = attempts?.filter((a) => a.is_correct).length ?? 0
  const accuracy = total ? Math.round((correct / total) * 100) : 0
  const totalTimeMin = attempts ? Math.round(attempts.reduce((sum, a) => sum + (a.time_taken_sec ?? 0), 0) / 60) : 0

  const { count: bookmarkCount } = await supabase
    .from("bookmarks")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="mt-1 font-serif text-4xl tracking-tight md:text-5xl">Hey {firstName}.</h1>
          <p className="mt-1 text-muted-foreground">Let&apos;s get some practice in.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/subjects">
            Browse all subjects <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>

      {/* Stat row */}
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Questions solved" value={total.toString()} icon={CheckCircle2} />
        <Stat label="Accuracy" value={`${accuracy}%`} icon={BarChart3} />
        <Stat label="Time practiced" value={`${totalTimeMin}m`} icon={Clock} />
        <Stat label="Bookmarks" value={(bookmarkCount ?? 0).toString()} icon={BookMarked} />
      </div>

      {/* Subjects */}
      <div className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl tracking-tight">Your subjects</h2>
          <span className="text-xs text-muted-foreground">{track.toUpperCase()} syllabus</span>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(subjects ?? []).map((s) => {
            const Icon = SUBJECT_ICON[s.slug] ?? Atom
            const tint = SUBJECT_TINT[s.slug] ?? "bg-secondary text-secondary-foreground"
            const chapterCount = chapterCounts.get(s.id) ?? 0
            return (
              <Link
                key={s.id}
                href={`/subjects/${s.slug}`}
                className="group rounded-xl border border-border bg-card p-5 transition hover:border-foreground/30"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex size-10 items-center justify-center rounded-lg ${tint}`}>
                    <Icon className="size-5" />
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
                <h3 className="mt-4 font-serif text-2xl tracking-tight">{s.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{chapterCount} chapters</p>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent activity */}
      <div className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Recent activity</h2>
        {total === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
            <p className="text-muted-foreground">No attempts yet. Pick a chapter and dive in.</p>
            <Button asChild className="mt-4">
              <Link href="/subjects">Start your first session</Link>
            </Button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {(attempts ?? []).slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex size-8 items-center justify-center rounded-md ${
                      a.is_correct ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {a.is_correct ? "✓" : "×"}
                  </span>
                  <div>
                    <p className="text-sm">{a.is_correct ? "Correct" : "Incorrect"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(a.attempted_at).toLocaleString("en-US", {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{a.time_taken_sec}s</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs">{label}</span>
        <Icon className="size-4" />
      </div>
      <p className="mt-3 font-serif text-3xl tracking-tight">{value}</p>
    </div>
  )
}
