"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Timer, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export type PracticeQuestion = {
  id: string
  questionText: string
  options: string[]
  correctIndex: number
  solutionText: string | null
  difficulty?: string | null
  bookmarked?: boolean
}

type Mode = "practice" | "test"

type Answer = {
  questionId: string
  selectedIndex: number | null
  isCorrect: boolean
  timeTakenSec: number
}

export function PracticeRunner({
  mode,
  contextTitle,
  backHref,
  questions,
  testDurationSeconds,
  testAttemptCompleteHref,
}: {
  mode: Mode
  contextTitle: string
  backHref: string
  questions: PracticeQuestion[]
  testDurationSeconds?: number
  testAttemptCompleteHref?: string
}) {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [bookmarkedSet, setBookmarkedSet] = useState<Set<string>>(
    () => new Set(questions.filter((q) => q.bookmarked).map((q) => q.id)),
  )
  const [finished, setFinished] = useState(false)

  const [qSeconds, setQSeconds] = useState(0)
  const [testSecondsLeft, setTestSecondsLeft] = useState(testDurationSeconds ?? 0)

  const startedAtRef = useRef<number>(Date.now())

  const current = questions[index]
  const total = questions.length

  // Per-question timer resets each question
  useEffect(() => {
    if (finished) return
    startedAtRef.current = Date.now()
    setQSeconds(0)
    const t = setInterval(() => setQSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [index, finished])

  // Global test countdown
  useEffect(() => {
    if (mode !== "test" || finished) return
    if (testSecondsLeft <= 0) {
      handleFinish()
      return
    }
    const t = setInterval(() => setTestSecondsLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, testSecondsLeft, finished])

  const handleSubmit = useCallback(
    async (chosen?: number) => {
      if (!current) return
      const finalChoice = chosen ?? selected
      if (finalChoice === null) return
      setSubmitted(true)
      const isCorrect = finalChoice === current.correctIndex
      const timeTakenSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
      const newAnswer: Answer = { questionId: current.id, selectedIndex: finalChoice, isCorrect, timeTakenSec }
      setAnswers((prev) => [...prev.filter((a) => a.questionId !== current.id), newAnswer])

      // Persist attempt immediately in practice mode
      if (mode === "practice") {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (user) {
          await supabase.from("attempts").insert({
            user_id: user.id,
            question_id: current.id,
            selected_index: finalChoice,
            is_correct: isCorrect,
            time_taken_sec: timeTakenSec,
          })
        }
      }
    },
    [current, selected, mode],
  )

  const handleNext = useCallback(() => {
    if (index < total - 1) {
      setIndex((i) => i + 1)
      setSelected(null)
      setSubmitted(false)
    } else {
      handleFinish()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, total])

  async function handleFinish() {
    if (mode === "test") {
      // Persist all answered questions as attempts in one shot
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user && answers.length > 0) {
        await supabase.from("attempts").insert(
          answers.map((a) => ({
            user_id: user.id,
            question_id: a.questionId,
            selected_index: a.selectedIndex,
            is_correct: a.isCorrect,
            time_taken_sec: a.timeTakenSec,
          })),
        )
      }
    }
    setFinished(true)
  }

  async function toggleBookmark(questionId: string) {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    const isBookmarked = bookmarkedSet.has(questionId)
    if (isBookmarked) {
      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", user.id)
        .eq("question_id", questionId)
      if (!error) {
        setBookmarkedSet((prev) => {
          const next = new Set(prev)
          next.delete(questionId)
          return next
        })
        toast.success("Bookmark removed")
      }
    } else {
      const { error } = await supabase.from("bookmarks").insert({ user_id: user.id, question_id: questionId })
      if (!error) {
        setBookmarkedSet((prev) => new Set(prev).add(questionId))
        toast.success("Saved to bookmarks")
      }
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished || !current) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return

      if (!submitted) {
        // 1-4 or A-D
        const keyMap: Record<string, number> = {
          "1": 0, "2": 1, "3": 2, "4": 3,
          a: 0, b: 1, c: 2, d: 3,
          A: 0, B: 1, C: 2, D: 3,
        }
        if (keyMap[e.key] !== undefined && keyMap[e.key] < current.options.length) {
          setSelected(keyMap[e.key])
          e.preventDefault()
        }
        if (e.key === "Enter" && selected !== null) {
          handleSubmit()
          e.preventDefault()
        }
      } else {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
          handleNext()
          e.preventDefault()
        }
        if (e.key === "b" || e.key === "B") {
          toggleBookmark(current.id)
          e.preventDefault()
        }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, selected, current, finished])

  const stats = useMemo(() => {
    const correct = answers.filter((a) => a.isCorrect).length
    const total = answers.length
    return { correct, total, accuracy: total ? Math.round((correct / total) * 100) : 0 }
  }, [answers])

  if (!current) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-center">
        <div>
          <h1 className="font-serif text-3xl tracking-tight">No questions here yet</h1>
          <Button asChild className="mt-4">
            <Link href={backHref}>Back</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (finished) {
    const correct = answers.filter((a) => a.isCorrect).length
    const totalAnswered = answers.length
    const percent = totalAnswered ? Math.round((correct / totalAnswered) * 100) : 0
    return (
      <div className="min-h-dvh bg-background">
        <div className="mx-auto max-w-2xl px-6 py-20 text-center">
          <p className="text-sm text-muted-foreground">{contextTitle}</p>
          <h1 className="mt-2 font-serif text-5xl tracking-tight">Session complete.</h1>
          <div className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">Score</p>
              <p className="mt-2 font-serif text-3xl tracking-tight">
                {correct}/{total}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">Accuracy</p>
              <p className="mt-2 font-serif text-3xl tracking-tight">{percent}%</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">Skipped</p>
              <p className="mt-2 font-serif text-3xl tracking-tight">{total - totalAnswered}</p>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild variant="outline">
              <Link href={backHref}>Back</Link>
            </Button>
            <Button asChild>
              <Link href={testAttemptCompleteHref ?? "/analytics"}>See analytics</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const isBookmarked = bookmarkedSet.has(current.id)

  return (
    <div className="min-h-dvh bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-6 py-4">
          <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Exit
          </Link>
          <div className="flex items-center gap-4">
            {mode === "test" && (
              <span className="flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1 font-mono text-sm">
                <Timer className="size-3.5" /> {formatMMSS(testSecondsLeft)}
              </span>
            )}
            {mode === "practice" && (
              <span className="flex items-center gap-1.5 font-mono text-sm text-muted-foreground">
                <Timer className="size-3.5" /> {formatMMSS(qSeconds)}
              </span>
            )}
            <span className="font-mono text-xs text-muted-foreground">
              {index + 1} / {total}
            </span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-0.5 bg-secondary">
          <div
            className="h-full bg-accent transition-all"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </header>

      {/* Question */}
      <main className="mx-auto max-w-3xl px-6 pb-32 pt-10">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{contextTitle}</span>
          {current.difficulty && (
            <span className="rounded-md bg-secondary px-2 py-1 capitalize">{current.difficulty}</span>
          )}
        </div>
        <h1 className="mt-4 text-2xl leading-relaxed tracking-tight md:text-3xl">{current.questionText}</h1>

        <ol className="mt-10 space-y-3">
          {current.options.map((opt, i) => {
            const isSelected = selected === i
            const isCorrect = submitted && i === current.correctIndex
            const isWrongPick = submitted && isSelected && i !== current.correctIndex
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={submitted}
                  onClick={() => !submitted && setSelected(i)}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-xl border p-4 text-left text-base transition",
                    !submitted && "hover:border-foreground/40",
                    isSelected && !submitted && "border-foreground bg-foreground/[0.04] ring-2 ring-accent/40",
                    !isSelected && !submitted && "border-border bg-card",
                    isCorrect && "border-success/40 bg-success/10 text-success",
                    isWrongPick && "border-destructive/40 bg-destructive/10 text-destructive",
                    submitted && !isCorrect && !isWrongPick && "border-border bg-card text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-md border text-sm font-medium",
                      isSelected && !submitted && "border-foreground bg-foreground text-background",
                      isCorrect && "border-success/40 bg-success text-success-foreground",
                      isWrongPick && "border-destructive/40 bg-destructive text-destructive-foreground",
                      !isSelected && !submitted && "border-border bg-background text-muted-foreground",
                      submitted && !isCorrect && !isWrongPick && "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {isCorrect && <CheckCircle2 className="size-5" />}
                  {isWrongPick && <X className="size-5" />}
                </button>
              </li>
            )
          })}
        </ol>

        {/* Solution */}
        {submitted && mode === "practice" && current.solutionText && (
          <div className="mt-8 rounded-xl border border-border bg-secondary p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Solution</p>
            <p className="mt-2 text-sm leading-relaxed">{current.solutionText}</p>
          </div>
        )}
      </main>

      {/* Action bar */}
      <footer className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => toggleBookmark(current.id)}>
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="size-4 text-accent" /> Saved
                </>
              ) : (
                <>
                  <Bookmark className="size-4" /> Bookmark
                </>
              )}
            </Button>
            <span className="hidden text-xs text-muted-foreground md:inline">
              Press <Kbd>B</Kbd> to bookmark
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!submitted ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelected(null)
                    handleNext()
                  }}
                >
                  Skip
                </Button>
                <Button onClick={() => handleSubmit()} disabled={selected === null}>
                  Submit <Kbd className="ml-2">Enter</Kbd>
                </Button>
              </>
            ) : (
              <Button onClick={handleNext}>
                {index < total - 1 ? "Next question" : "Finish"} <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

function formatMMSS(total: number) {
  const m = Math.floor(Math.max(0, total) / 60)
  const s = Math.max(0, total) % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}
