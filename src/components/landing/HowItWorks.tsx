"use client";

/**
 * HowItWorks — the voice loop, three beats on a hairline spine.
 *
 * This content really is a sequence (speak → act → done), so numbering earns
 * its place: the step number is the timestamp of the loop, not decoration.
 */

import { Mic, Wand2, Check } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Mic,
    title: "Speak",
    body: "Press F2 and talk the way you would to a teammate. “Open the launch project.” “Draft a brief on pricing.” “Add a focus block tomorrow at nine.”",
    accent: "var(--voice)",
  },
  {
    n: "02",
    icon: Wand2,
    title: "Aria acts",
    body: "Her cursor moves through the workspace — navigating, creating, scheduling, researching, writing — while she talks you through it. You watch it happen.",
    accent: "var(--violet)",
  },
  {
    n: "03",
    icon: Check,
    title: "It is done",
    body: "Real changes, saved and synced: documents written, events placed, projects set up. No tab-juggling, no forms, no busywork.",
    accent: "var(--green)",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative border-t border-border bg-background py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] lg:items-end">
          <h2 className="font-display text-[clamp(2rem,4.2vw,3.1rem)] font-black leading-[1.04] tracking-[-0.035em] text-foreground">
            Three words in.
            <br className="hidden sm:block" /> A workspace that moves itself.
          </h2>
          <p className="max-w-[40ch] text-[15px] leading-relaxed text-muted">
            The loop is short on purpose: you say the thing, Aria does the thing,
            and the change is already saved when she finishes the sentence.
          </p>
        </div>

        <ol className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.n} className="relative">
                {/* spine segment + node */}
                <div className="relative mb-7 h-6">
                  <span
                    className="absolute left-0 top-1/2 h-px w-full"
                    style={{ background: "var(--border)" }}
                  />
                  <span
                    className="absolute left-0 top-1/2 h-2 w-2 -translate-y-1/2"
                    style={{ background: s.accent }}
                  />
                  <span
                    className="absolute right-0 top-1/2 -translate-y-1/2 font-display text-[11px] font-bold tabular-nums"
                    style={{ color: "var(--muted)" }}
                  >
                    {s.n}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Icon size={17} strokeWidth={2.25} style={{ color: s.accent }} />
                  <h3 className="font-display text-xl font-bold tracking-[-0.015em] text-foreground">
                    {s.title}
                  </h3>
                </div>
                <p className="mt-3 max-w-[42ch] text-[13.5px] leading-relaxed text-muted">
                  {s.body}
                </p>

                {i < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute -right-5 top-[3.1rem] hidden text-border md:block"
                  >
                    →
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
