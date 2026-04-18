"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, BookMarked, Home, Library, ListChecks, Menu } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/subjects", label: "Subjects", icon: Library },
  { href: "/tests", label: "Test series", icon: ListChecks },
  { href: "/bookmarks", label: "Bookmarks", icon: BookMarked },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
]

export function AppTopbar({ fullName, examTrack }: { fullName: string; examTrack: string }) {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle className="text-left">Marks</SheetTitle>
              <SheetDescription className="text-left">
                {fullName} · {examTrack.toUpperCase()}
              </SheetDescription>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-1 px-2">
              {nav.map((item) => {
                const active =
                  pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm",
                      active ? "bg-foreground/[0.06] font-medium" : "text-muted-foreground",
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <form action="/auth/sign-out" method="post" className="mt-6 px-2">
              <button
                type="submit"
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground"
              >
                Sign out
              </button>
            </form>
          </SheetContent>
        </Sheet>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <span className="font-serif text-sm leading-none">M</span>
          </div>
          <span className="font-semibold tracking-tight">Marks</span>
        </div>
        <span className="rounded-md bg-secondary px-2 py-1 text-xs">{examTrack.toUpperCase()}</span>
      </div>
    </header>
  )
}
