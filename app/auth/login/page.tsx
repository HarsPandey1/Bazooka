import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LoginForm } from "@/components/auth/login-form"

export default async function LoginPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) redirect("/dashboard")

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh max-w-6xl items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <span className="font-serif text-lg leading-none">M</span>
            </div>
            <span className="font-semibold tracking-tight">Marks</span>
          </Link>
          <h1 className="mt-10 font-serif text-4xl tracking-tight">Welcome back.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Log in to continue your practice.</p>

          <div className="mt-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            New here?{" "}
            <Link href="/auth/sign-up" className="font-medium text-foreground underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
