"use client";

/**
 * Features — a capability ledger.
 *
 * No card grid: one ruled list, two columns on wide screens, each row a
 * capability with its verb as the title. Rules carry the structure, so the
 * dark theme reads as ink on paper rather than a stack of boxes.
 */

import { Compass, FileText, CalendarClock, Search, Sparkles, ShieldCheck } from "lucide-react";

const features = [
  { icon: Compass, title: "Navigate by voice", body: "Jump to any project, document, team or calendar view. Aria's cursor walks there and opens it." },
  { icon: FileText, title: "Write and edit, hands-free", body: "“Draft a brief on X.” She creates the doc and types into the live editor while you watch." },
  { icon: CalendarClock, title: "Plan your time", body: "Events, tasks, goals and habits become real, synced records the moment you ask for them." },
  { icon: Search, title: "Research in the flow", body: "Ask a question out loud; the answer lands in Research without you leaving what you were doing." },
  { icon: Sparkles, title: "Sees what you see", body: "“Summarize this.” “What's on screen?” She reads the current view and answers in context." },
  { icon: ShieldCheck, title: "You stay in control", body: "Every destructive action is confirmed and every step is visible. Aria never hides what she is doing." },
];

export default function Features() {
  return (
    <section id="features" className="relative border-t border-border bg-background py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.75fr)] lg:items-end">
          <h2 className="font-display text-[clamp(2rem,4.2vw,3.1rem)] font-black leading-[1.04] tracking-[-0.035em] text-foreground">
            Everything you can do in Forge,
            <br className="hidden sm:block" /> now you can just say.
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-muted">
            One agent across documents, calendar, tasks and research. The same
            workspace you would click through — driven by a sentence.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-1 border-t border-border sm:grid-cols-2">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <li
                key={f.title}
                className={`group border-b border-border py-7 ${
                  i % 2 === 0 ? "sm:pr-10" : "sm:border-l sm:border-border sm:pl-10"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-border text-violet transition-colors group-hover:border-[color:var(--voice)] group-hover:text-[color:var(--voice)]">
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <div>
                    <h3 className="font-display text-[1.02rem] font-bold tracking-[-0.01em] text-foreground">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 max-w-[46ch] text-[13.5px] leading-relaxed text-muted">
                      {f.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
