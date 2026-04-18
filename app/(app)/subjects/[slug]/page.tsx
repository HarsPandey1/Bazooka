import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ArrowLeft, ArrowRight, Play } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function SubjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: subject } = await supabase
    .from("subjects")
    .select("id, slug, name")
    .eq("slug", slug)
    .maybeSingle()
  if (!subject) notFound()

  const { data: chapters } = await supabase
    .from("chapters")
    .select("id, slug, name, display_order")
    .eq("subject_id", subject.id)
    .order("display_order")

  // Attempts per chapter for this user
  const chapterIds = (chapters ?? []).map((c) => c.id)
  const { data: questions } = await supabase.from("questions").select("id, chapter_id").in("chapter_id", chapterIds)
  const qToChapter = new Map<string, string>()
  const questionCountByChapter = new Map<string, number>()
  for (const q of questions ?? []) {
    qToChapter.set(q.id, q.chapter_id)
    questionCountByChapter.set(q.chapter_id, (questionCountByChapter.get(q.chapter_id) ?? 0) + 1)
  }

  const { data: attempts } = await supabase
    .from("attempts")
    .select("id, question_id, is_correct")
    .eq("user_id", user.id)
    .in("question_id", Array.from(qToChapter.keys()))

  const attemptsByChapter = new Map<string, { total: number; correct: number }>()
  for (const a of attempts ?? []) {
    const ch = qToChapter.get(a.question_id)
    if (!ch) continue
    const cur = attemptsByChapter.get(ch) ?? { total: 0, correct: 0 }
    cur.total += 1
    if (a.is_correct) cur.correct += 1
    attemptsByChapter.set(ch, cur)
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <Link
        href="/subjects"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All subjects
      </Link>
      <h1 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">{subject.name}</h1>
      <p className="mt-2 text-muted-foreground">{chapters?.length ?? 0} chapters</p>

      <ul className="mt-10 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {(chapters ?? []).map((c, idx) => {
          const stats = attemptsByChapter.get(c.id)
          const qCount = questionCountByChapter.get(c.id) ?? 0
          return (
            <li key={c.id} className="flex items-center justify-between gap-4 px-6 py-5">
              <div className="flex min-w-0 items-center gap-4">
                <span className="w-8 shrink-0 font-mono text-xs text-muted-foreground">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-medium">{c.name}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {qCount} questions
                    {stats ? ` · ${stats.total} attempted · ${Math.round((stats.correct / stats.total) * 100)}%` : ""}
                  </p>
                </div>
              </div>
              <Button asChild size="sm" variant="outline" disabled={qCount === 0}>
                <Link href={`/practice/chapter/${c.id}`}>
                  <Play className="size-3.5" /> Practice <ArrowRight className="ml-1 size-3.5" />
                </Link>
              </Button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
