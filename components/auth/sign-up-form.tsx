"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export function SignUpForm() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [track, setTrack] = useState<"jee" | "neet">("jee")
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName,
          exam_track: track,
        },
      },
    })
    setLoading(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Account created. Check your email to confirm.")
    router.push("/auth/sign-up-success")
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input
          id="name"
          type="text"
          placeholder="Priya Sharma"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@school.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">At least 6 characters.</p>
      </div>

      <div className="space-y-2">
        <Label>I&apos;m preparing for</Label>
        <div className="grid grid-cols-2 gap-3">
          {(["jee", "neet"] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTrack(t)}
              className={cn(
                "rounded-lg border p-4 text-left transition",
                track === t
                  ? "border-foreground bg-foreground/[0.03] ring-2 ring-accent/50"
                  : "border-border bg-card hover:border-foreground/40",
              )}
            >
              <div className="font-serif text-2xl tracking-tight">{t.toUpperCase()}</div>
              <div className="text-xs text-muted-foreground">
                {t === "jee" ? "Engineering entrance" : "Medical entrance"}
              </div>
            </button>
          ))}
        </div>
      </div>

      <Button type="submit" className="w-full h-11" disabled={loading}>
        {loading ? (
          <>
            <Spinner className="size-4" /> Creating
          </>
        ) : (
          "Create account"
        )}
      </Button>
    </form>
  )
}
