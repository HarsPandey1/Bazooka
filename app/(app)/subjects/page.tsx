import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Atom, FlaskConical, Leaf, Sigma, ArrowRight } from "lucide-react"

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

export default async function SubjectsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("exam_track").eq("id", user.id).maybeSingle()
  const track = profile?.exam_track ?? "jee"

  const { data: subjects } = await supabase
    .from("subjects")
    .select("id, slug, name, exam_track, display_order")
    .in("exam_track", [track, "both"])
    .order("display_order")

  const subjectIds = (subjects ?? []).map((s) => s.id)
  const { data: chapters } = await supabase.from("chapters").select("id, subject_id").in("subject_id", subjectIds)
  const chapterCounts = new Map<string, number>()
  for (const c of chapters ?? []) chapterCounts.set(c.subject_id, (chapterCounts.get(c.subject_id) ?? 0) + 1)

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <p className="text-sm text-muted-foreground">{track.toUpperCase()} · Syllabus</p>
      <h1 className="mt-1 font-serif text-4xl tracking-tight">Subjects</h1>
      <p className="mt-1 max-w-xl text-muted-foreground">
        Pick a subject to see its chapters, then start a focused practice session.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {(subjects ?? []).map((s) => {
          const Icon = SUBJECT_ICON[s.slug] ?? Atom
          const tint = SUBJECT_TINT[s.slug] ?? "bg-secondary text-secondary-foreground"
          return (
            <Link
              key={s.id}
              href={`/subjects/${s.slug}`}
              className="group flex items-start justify-between rounded-xl border border-border bg-card p-6 transition hover:border-foreground/30"
            >
              <div>
                <div className={`flex size-11 items-center justify-center rounded-lg ${tint}`}>
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 font-serif text-3xl tracking-tight">{s.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{chapterCounts.get(s.id) ?? 0} chapters</p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
            </Link>
          )
        })}
      </div>
    </div>
  )
}
