import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { BookmarkList } from "@/components/app/bookmark-list"

export default async function BookmarksPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("id, question_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const qIds = (bookmarks ?? []).map((b) => b.question_id)
  const { data: questions } = await supabase
    .from("questions")
    .select("id, question_text, options, correct_index, solution_text, chapter_id")
    .in("id", qIds)

  const chapterIds = Array.from(new Set((questions ?? []).map((q) => q.chapter_id)))
  const { data: chapters } = await supabase.from("chapters").select("id, name, subject_id").in("id", chapterIds)
  const subjectIds = Array.from(new Set((chapters ?? []).map((c) => c.subject_id)))
  const { data: subjects } = await supabase.from("subjects").select("id, name").in("id", subjectIds)

  const chapterMap = new Map<string, { name: string; subjectName: string }>()
  for (const c of chapters ?? []) {
    const subj = subjects?.find((s) => s.id === c.subject_id)
    chapterMap.set(c.id, { name: c.name, subjectName: subj?.name ?? "" })
  }

  const items = (bookmarks ?? []).map((b) => {
    const q = questions?.find((qq) => qq.id === b.question_id)
    const ch = q ? chapterMap.get(q.chapter_id) : undefined
    return {
      bookmarkId: b.id,
      questionId: b.question_id,
      questionText: q?.question_text ?? "",
      options: (q?.options as string[] | undefined) ?? [],
      correctIndex: q?.correct_index ?? 0,
      solutionText: q?.solution_text ?? null,
      chapterName: ch?.name ?? "",
      subjectName: ch?.subjectName ?? "",
    }
  })

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-serif text-4xl tracking-tight">Bookmarks</h1>
      <p className="mt-1 max-w-xl text-muted-foreground">Questions you saved for a second look. Review when you need.</p>
      {items.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
          <p className="text-muted-foreground">You haven&apos;t bookmarked any questions yet.</p>
          <Link
            href="/subjects"
            className="mt-4 inline-flex text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Start a practice session
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <BookmarkList items={items} />
        </div>
      )}
    </div>
  )
}
