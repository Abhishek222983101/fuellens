// Adapted from 21st.dev component 18429: https://21st.dev/@educalvolpz/components/data-stream
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface DataStreamEntry {
  timestamp?: string
  text: string
  type?: "info" | "warning" | "error" | "success"
}

interface DataStreamProps extends React.HTMLAttributes<HTMLDivElement> {
  entries: DataStreamEntry[]
  title?: string
  maxVisible?: number
  streaming?: boolean
}

const typeColor: Record<string, string> = {
  info: "text-estimate",
  warning: "text-warn",
  error: "text-risk",
  success: "text-good",
}

const typeDot: Record<string, string> = {
  info: "bg-estimate",
  warning: "bg-warn",
  error: "bg-risk",
  success: "bg-good",
}

export function DataStream({
  entries,
  title = "DATA STREAM",
  maxVisible = 8,
  streaming = true,
  className,
  ...props
}: DataStreamProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const visibleCount = entries.length

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [visibleCount])

  return (
    <div
      data-slot="tron-data-stream"
      className={cn(
        "relative overflow-hidden rounded-xl border border-hairline bg-surface",
        className
      )}
      {...props}
    >

      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border/50 px-4 py-2">
        {streaming && (
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-good" />
        )}
        <span className="text-[11px] uppercase tracking-widest text-foreground">
          {title}
        </span>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground">
          {entries.length} shown
        </span>
      </div>

      {/* Entries */}
      <div
        ref={scrollRef}
        className="overflow-y-auto font-mono text-xs"
        style={{ maxHeight: maxVisible * 28 }}
      >
        {entries.slice(0, visibleCount).map((entry, i) => {
          const type = entry.type ?? "info"
          return (
            <div
              key={i}
              className="flex items-start gap-2 border-b border-border/20 px-4 py-1.5"
            >
              <div className={cn("mt-1.5 h-1 w-1 shrink-0 rounded-full", typeDot[type])} />
              {entry.timestamp && (
                <span className="shrink-0 text-muted-foreground">{entry.timestamp}</span>
              )}
              <span className={cn("leading-relaxed", typeColor[type])}>{entry.text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DataStream;

