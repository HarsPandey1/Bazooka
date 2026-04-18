import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SignUpForm } from "@/components/auth/sign-up-form"

export default async function SignUpPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) redirect("/dashboard")

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh max-w-6xl items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <span className="font-serif text-lg leading-none">M</span>
            </div>
            <span className="font-semibold tracking-tight">Marks</span>
          </Link>
          <h1 className="mt-10 font-serif text-4xl tracking-tight">Create your account.</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Start practicing in under a minute. Pick your exam track below.
          </p>

          <div className="mt-8">
            <SignUpForm />
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-medium text-foreground underline-offset-4 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
