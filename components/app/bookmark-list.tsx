"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Bookmark, ChevronDown, ChevronUp, Trash2, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

type Item = {
  bookmarkId: string
  questionId: string
  questionText: string
  options: string[]
  correctIndex: number
  solutionText: string | null
  chapterName: string
  subjectName: string
}

export function BookmarkList({ items: initial }: { items: Item[] }) {
  const [items, setItems] = useState(initial)
  const [open, setOpen] = useState<string | null>(null)

  async function remove(bookmarkId: string) {
    const supabase = createClient()
    const { error } = await supabase.from("bookmarks").delete().eq("id", bookmarkId)
    if (error) {
      toast.error(error.message)
      return
    }
    setItems((prev) => prev.filter((i) => i.bookmarkId !== bookmarkId))
    toast.success("Bookmark removed")
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const isOpen = open === item.bookmarkId
        return (
          <li key={item.bookmarkId} className="rounded-xl border border-border bg-card">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : item.bookmarkId)}
              className="flex w-full items-start justify-between gap-4 p-5 text-left"
            >
              <div className="flex min-w-0 items-start gap-3">
                <Bookmark className="mt-1 size-4 shrink-0 text-accent" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {item.subjectName} · {item.chapterName}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed">{item.questionText}</p>
                </div>
              </div>
              {isOpen ? (
                <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
              )}
            </button>
            {isOpen && (
              <div className="border-t border-border p-5 pt-4">
                <ol className="space-y-2">
                  {item.options.map((opt, idx) => (
                    <li
                      key={idx}
                      className={`flex items-center gap-3 rounded-lg border p-3 text-sm ${
                        idx === item.correctIndex
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-border bg-background"
                      }`}
                    >
                      <span
                        className={`flex size-6 items-center justify-center rounded-md border text-xs ${
                          idx === item.correctIndex
                            ? "border-success/40 bg-success text-success-foreground"
                            : "border-border"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                      {idx === item.correctIndex && <CheckCircle2 className="ml-auto size-4" />}
                    </li>
                  ))}
                </ol>
                {item.solutionText && (
                  <div className="mt-4 rounded-lg bg-secondary p-4 text-sm leading-relaxed">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Solution</p>
                    {item.solutionText}
                  </div>
                )}
                <div className="mt-4 flex justify-end">
                  <Button variant="ghost" size="sm" onClick={() => remove(item.bookmarkId)}>
                    <Trash2 className="size-3.5" /> Remove bookmark
                  </Button>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
