import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AccuracyBySubject } from "@/components/app/accuracy-chart"
import { ActivityChart } from "@/components/app/activity-chart"

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: attempts } = await supabase
    .from("attempts")
    .select("id, question_id, is_correct, time_taken_sec, attempted_at")
    .eq("user_id", user.id)
    .order("attempted_at", { ascending: false })
    .limit(2000)

  const qIds = Array.from(new Set((attempts ?? []).map((a) => a.question_id)))
  const { data: questions } = await supabase.from("questions").select("id, chapter_id").in("id", qIds)
  const chapterIds = Array.from(new Set((questions ?? []).map((q) => q.chapter_id)))
  const { data: chapters } = await supabase.from("chapters").select("id, subject_id").in("id", chapterIds)
  const subjectIds = Array.from(new Set((chapters ?? []).map((c) => c.subject_id)))
  const { data: subjects } = await supabase.from("subjects").select("id, name").in("id", subjectIds)

  const qToSubject = new Map<string, string>()
  for (const q of questions ?? []) {
    const c = chapters?.find((cc) => cc.id === q.chapter_id)
    if (c) qToSubject.set(q.id, c.subject_id)
  }
  const subjectName = new Map<string, string>()
  for (const s of subjects ?? []) subjectName.set(s.id, s.name)

  // Accuracy by subject
  const bySubject = new Map<string, { total: number; correct: number }>()
  for (const a of attempts ?? []) {
    const sid = qToSubject.get(a.question_id)
    if (!sid) continue
    const cur = bySubject.get(sid) ?? { total: 0, correct: 0 }
    cur.total += 1
    if (a.is_correct) cur.correct += 1
    bySubject.set(sid, cur)
  }
  const accuracyData = Array.from(bySubject.entries()).map(([sid, s]) => ({
    subject: subjectName.get(sid) ?? "—",
    accuracy: Math.round((s.correct / s.total) * 100),
    attempted: s.total,
  }))

  // Activity last 14 days
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days: { date: string; attempts: number; correct: number }[] = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    days.push({ date: key, attempts: 0, correct: 0 })
  }
  const dayMap = new Map(days.map((d) => [d.date, d]))
  for (const a of attempts ?? []) {
    const key = a.attempted_at.slice(0, 10)
    const d = dayMap.get(key)
    if (d) {
      d.attempts += 1
      if (a.is_correct) d.correct += 1
    }
  }
  const activityData = days.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { day: "numeric", month: "short" }),
    attempts: d.attempts,
    correct: d.correct,
  }))

  const total = attempts?.length ?? 0
  const correct = attempts?.filter((a) => a.is_correct).length ?? 0
  const accuracy = total ? Math.round((correct / total) * 100) : 0
  const avgTime = total
    ? Math.round((attempts ?? []).reduce((s, a) => s + (a.time_taken_sec ?? 0), 0) / total)
    : 0

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-serif text-4xl tracking-tight">Analytics</h1>
      <p className="mt-1 max-w-xl text-muted-foreground">Honest data. No streaks, no dopamine tricks.</p>

      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total attempts" value={total.toString()} />
        <Stat label="Correct" value={correct.toString()} />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Avg time / Q" value={`${avgTime}s`} />
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-serif text-xl tracking-tight">Activity (last 14 days)</h2>
          <p className="mt-1 text-sm text-muted-foreground">Attempts per day.</p>
          <div className="mt-6">
            {total === 0 ? (
              <EmptyState />
            ) : (
              <ActivityChart data={activityData} />
            )}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-serif text-xl tracking-tight">Accuracy by subject</h2>
          <p className="mt-1 text-sm text-muted-foreground">% correct across your attempts.</p>
          <div className="mt-6">
            {accuracyData.length === 0 ? (
              <EmptyState />
            ) : (
              <AccuracyBySubject data={accuracyData} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 font-serif text-3xl tracking-tight">{value}</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
      No data yet — start practicing.
    </div>
  )
}
