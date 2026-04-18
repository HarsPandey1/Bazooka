"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, BookMarked, Home, Library, ListChecks } from "lucide-react"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/subjects", label: "Subjects", icon: Library },
  { href: "/tests", label: "Test series", icon: ListChecks },
  { href: "/bookmarks", label: "Bookmarks", icon: BookMarked },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
]

export function AppSidebar({ fullName, examTrack }: { fullName: string; examTrack: string }) {
  const pathname = usePathname()
  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card/30 md:flex md:flex-col">
      <div className="flex items-center gap-2 px-6 py-5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <span className="font-serif text-lg leading-none">M</span>
          </div>
          <span className="font-semibold tracking-tight">Marks</span>
        </Link>
      </div>

      <div className="mx-4 mb-6 rounded-lg border border-border bg-background p-3">
        <p className="text-xs text-muted-foreground">Exam track</p>
        <p className="mt-1 font-serif text-2xl tracking-tight">{examTrack.toUpperCase()}</p>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {nav.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition",
                active
                  ? "bg-foreground/[0.06] font-medium text-foreground"
                  : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto p-4">
        <div className="rounded-lg border border-border bg-background p-3">
          <p className="text-xs text-muted-foreground">Signed in as</p>
          <p className="truncate text-sm font-medium">{fullName}</p>
          <form action="/auth/sign-out" method="post" className="mt-3">
            <button
              type="submit"
              className="w-full rounded-md border border-border bg-card px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  )
}
