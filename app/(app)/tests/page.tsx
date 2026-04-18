import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ArrowRight, Clock, ListChecks } from "lucide-react"

export default async function TestsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("exam_track").eq("id", user.id).maybeSingle()
  const track = profile?.exam_track ?? "jee"

  const { data: tests } = await supabase
    .from("test_series")
    .select("id, slug, title, exam_track, duration_minutes, total_questions, description, subject_id")
    .eq("exam_track", track)
    .order("title")

  const subjectIds = Array.from(new Set((tests ?? []).map((t) => t.subject_id).filter(Boolean) as string[]))
  const { data: subjects } = await supabase.from("subjects").select("id, name").in("id", subjectIds)
  const subjectName = new Map<string, string>()
  for (const s of subjects ?? []) subjectName.set(s.id, s.name)

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <p className="text-sm text-muted-foreground">{track.toUpperCase()} · Mocks</p>
      <h1 className="mt-1 font-serif text-4xl tracking-tight">Test series</h1>
      <p className="mt-1 max-w-xl text-muted-foreground">
        Timed mocks that mirror the real exam. Review every attempt afterwards.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {(tests ?? []).map((t) => (
          <Link
            key={t.id}
            href={`/tests/${t.slug}`}
            className="group rounded-xl border border-border bg-card p-6 transition hover:border-foreground/30"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground">
                  {t.subject_id ? subjectName.get(t.subject_id) : "Mixed"}
                </span>
                <h3 className="mt-3 font-serif text-2xl tracking-tight">{t.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
            </div>
            <div className="mt-6 flex items-center gap-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" /> {t.duration_minutes} min
              </span>
              <span className="flex items-center gap-1.5">
                <ListChecks className="size-3.5" /> {t.total_questions} questions
              </span>
            </div>
          </Link>
        ))}
        {(tests ?? []).length === 0 && (
          <p className="col-span-full text-sm text-muted-foreground">No tests available yet for your track.</p>
        )}
      </div>
    </div>
  )
}
