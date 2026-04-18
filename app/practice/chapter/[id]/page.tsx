import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PracticeRunner } from "@/components/app/practice-runner"

export default async function PracticeChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: chapter } = await supabase
    .from("chapters")
    .select("id, slug, name, subject_id")
    .eq("id", id)
    .maybeSingle()
  if (!chapter) notFound()

  const { data: subject } = await supabase.from("subjects").select("id, slug, name").eq("id", chapter.subject_id).maybeSingle()

  const { data: questions } = await supabase
    .from("questions")
    .select("id, question_text, options, correct_index, solution_text, difficulty")
    .eq("chapter_id", chapter.id)
    .order("created_at")

  const { data: existingBookmarks } = await supabase
    .from("bookmarks")
    .select("question_id")
    .eq("user_id", user.id)
    .in("question_id", (questions ?? []).map((q) => q.id))

  const bookmarkedIds = new Set((existingBookmarks ?? []).map((b) => b.question_id))

  const items = (questions ?? []).map((q) => ({
    id: q.id,
    questionText: q.question_text,
    options: (q.options as string[]) ?? [],
    correctIndex: q.correct_index,
    solutionText: q.solution_text,
    difficulty: q.difficulty,
    bookmarked: bookmarkedIds.has(q.id),
  }))

  return (
    <PracticeRunner
      mode="practice"
      contextTitle={`${subject?.name ?? ""} · ${chapter.name}`}
      backHref={subject ? `/subjects/${subject.slug}` : "/subjects"}
      questions={items}
    />
  )
}
