"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

const config = {
  attempts: { label: "Attempts", color: "var(--chart-2)" },
  correct: { label: "Correct", color: "var(--chart-3)" },
} satisfies ChartConfig

export function ActivityChart({
  data,
}: {
  data: { date: string; attempts: number; correct: number }[]
}) {
  return (
    <ChartContainer config={config} className="h-64 w-full">
      <AreaChart data={data} margin={{ left: -12, right: 8 }}>
        <defs>
          <linearGradient id="gAttempts" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-attempts)" stopOpacity={0.4} />
            <stop offset="100%" stopColor="var(--color-attempts)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gCorrect" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-correct)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--color-correct)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="attempts" stroke="var(--color-attempts)" fill="url(#gAttempts)" strokeWidth={2} />
        <Area type="monotone" dataKey="correct" stroke="var(--color-correct)" fill="url(#gCorrect)" strokeWidth={2} />
      </AreaChart>
    </ChartContainer>
  )
}
