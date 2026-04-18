import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PracticeRunner } from "@/components/app/practice-runner"

export default async function TestTakerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: test } = await supabase
    .from("test_series")
    .select("id, slug, title, duration_minutes")
    .eq("slug", slug)
    .maybeSingle()
  if (!test) notFound()

  const { data: testQs } = await supabase
    .from("test_questions")
    .select("question_id, display_order")
    .eq("test_id", test.id)
    .order("display_order")

  const qIds = (testQs ?? []).map((t) => t.question_id)
  const { data: questions } = await supabase
    .from("questions")
    .select("id, question_text, options, correct_index, solution_text, difficulty")
    .in("id", qIds)

  // Preserve display order
  const orderIndex = new Map((testQs ?? []).map((t, i) => [t.question_id, i]))
  const ordered = (questions ?? [])
    .slice()
    .sort((a, b) => (orderIndex.get(a.id) ?? 0) - (orderIndex.get(b.id) ?? 0))

  const { data: existingBookmarks } = await supabase
    .from("bookmarks")
    .select("question_id")
    .eq("user_id", user.id)
    .in("question_id", qIds)

  const bookmarkedIds = new Set((existingBookmarks ?? []).map((b) => b.question_id))

  const items = ordered.map((q) => ({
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
      mode="test"
      contextTitle={test.title}
      backHref="/tests"
      questions={items}
      testDurationSeconds={test.duration_minutes * 60}
      testAttemptCompleteHref="/analytics"
    />
  )
}
