import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Mail } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh max-w-6xl items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent/20">
            <Mail className="size-6 text-accent-foreground" />
          </div>
          <h1 className="mt-6 font-serif text-3xl tracking-tight">Check your email</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We sent you a confirmation link. Click it to verify your account, then log in.
          </p>
          <Button asChild className="mt-6">
            <Link href="/auth/login">Back to login</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
