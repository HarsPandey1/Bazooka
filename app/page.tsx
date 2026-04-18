import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import {
  ArrowRight,
  Atom,
  BookMarked,
  BarChart3,
  CheckCircle2,
  FlaskConical,
  Leaf,
  Sigma,
  Timer,
} from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) redirect("/dashboard")

  return (
    <div className="min-h-dvh bg-background">
      {/* Top bar */}
      <header className="border-b border-border/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <span className="font-serif text-lg leading-none">M</span>
            </div>
            <span className="font-semibold tracking-tight">Marks</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#tracks" className="hover:text-foreground">
              Exam tracks
            </a>
            <a href="#how" className="hover:text-foreground">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/sign-up">
                Get started <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" />
              Built for JEE &amp; NEET aspirants
            </div>
            <h1 className="font-serif text-5xl leading-[1.05] tracking-tight text-balance md:text-7xl">
              The new way to <em className="text-accent not-italic">practice</em> &amp; learn.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty leading-relaxed">
              Thousands of exam-grade questions. Chapter-wise drills, full-length mocks, bookmarks and sharp analytics —
              all in one calm, focused workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 px-6">
                <Link href="/auth/sign-up">
                  Start practicing free <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 bg-transparent">
                <Link href="/auth/login">I already have an account</Link>
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success" /> Free to start
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success" /> No credit card
              </div>
            </div>
          </div>

          {/* Hero visual: mock MCQ card */}
          <div className="md:col-span-5">
            <div className="relative">
              <div className="absolute -left-6 -top-6 hidden size-32 rounded-full bg-accent/30 blur-3xl md:block" />
              <div className="absolute -bottom-8 -right-4 hidden size-40 rounded-full bg-primary/10 blur-3xl md:block" />
              <div className="relative rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="rounded-md bg-secondary px-2 py-1">Physics · Kinematics</span>
                  <span className="flex items-center gap-1.5">
                    <Timer className="size-3.5" /> 00:42
                  </span>
                </div>
                <p className="mt-4 text-base leading-relaxed">
                  A car accelerates uniformly from rest and reaches 20 m/s in 4 s. What is its acceleration?
                </p>
                <div className="mt-5 space-y-2">
                  {[
                    { label: "2.5 m/s²", state: "idle" },
                    { label: "4 m/s²", state: "idle" },
                    { label: "5 m/s²", state: "correct" },
                    { label: "10 m/s²", state: "idle" },
                  ].map((opt, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-3 rounded-lg border p-3 text-sm transition ${
                        opt.state === "correct"
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-border bg-background"
                      }`}
                    >
                      <span
                        className={`flex size-6 items-center justify-center rounded-md border text-xs font-medium ${
                          opt.state === "correct"
                            ? "border-success/40 bg-success text-success-foreground"
                            : "border-border bg-card text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{opt.label}</span>
                      {opt.state === "correct" && <CheckCircle2 className="ml-auto size-4" />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section id="tracks" className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-accent">Two tracks, one workspace</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight">Choose your exam</h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Whether you&apos;re targeting an engineering seat or a medical seat, your practice plan adapts to the exam
              you care about.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <TrackCard
              title="JEE"
              subtitle="Engineering entrance"
              subjects={[
                { icon: Atom, name: "Physics" },
                { icon: FlaskConical, name: "Chemistry" },
                { icon: Sigma, name: "Mathematics" },
              ]}
            />
            <TrackCard
              title="NEET"
              subtitle="Medical entrance"
              subjects={[
                { icon: Atom, name: "Physics" },
                { icon: FlaskConical, name: "Chemistry" },
                { icon: Leaf, name: "Biology" },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-medium text-accent">Built to focus</p>
        <h2 className="mt-2 max-w-2xl font-serif text-4xl tracking-tight text-balance">
          Everything you need for serious prep. Nothing you don&apos;t.
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Feature
            icon={Timer}
            title="Distraction-free practice"
            body="A clean MCQ interface with keyboard shortcuts, per-question timer and instant solutions."
          />
          <Feature
            icon={BookMarked}
            title="Bookmarks that stick"
            body="Save tricky questions to revisit before an exam. Review them in a focused deck any time."
          />
          <Feature
            icon={BarChart3}
            title="Honest analytics"
            body="See accuracy by subject, time spent, and where you&rsquo;re improving — no vanity metrics."
          />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid gap-10 md:grid-cols-3">
            {[
              { n: "01", t: "Pick your track", d: "Choose JEE or NEET. You can switch any time from settings." },
              {
                n: "02",
                t: "Practice by chapter",
                d: "Drill chapter-wise sets, reveal solutions, and bookmark what&rsquo;s hard.",
              },
              { n: "03", t: "Take full mocks", d: "Timed tests that mirror the real paper. Review like a scientist." },
            ].map((s) => (
              <div key={s.n}>
                <div className="font-mono text-sm text-accent">{s.n}</div>
                <h3 className="mt-3 font-serif text-2xl tracking-tight">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h2 className="mx-auto max-w-2xl font-serif text-4xl tracking-tight text-balance md:text-5xl">
          Start the practice habit your rank deserves.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
          Free forever for core practice. Create an account in seconds.
        </p>
        <Button asChild size="lg" className="mt-8 h-12 px-8">
          <Link href="/auth/sign-up">
            Create your account <ArrowRight className="ml-1.5 size-4" />
          </Link>
        </Button>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Marks</span>
          <span>Made for JEE &amp; NEET aspirants.</span>
        </div>
      </footer>
    </div>
  )
}

function TrackCard({
  title,
  subtitle,
  subjects,
}: {
  title: string
  subtitle: string
  subjects: { icon: React.ComponentType<{ className?: string }>; name: string }[]
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-3xl tracking-tight">{title}</h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent-foreground">Live</span>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {subjects.map(({ icon: Icon, name }) => (
          <span
            key={name}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm"
          >
            <Icon className="size-3.5 text-muted-foreground" />
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}

function Feature({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  body: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex size-10 items-center justify-center rounded-lg bg-accent/20 text-accent-foreground">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
