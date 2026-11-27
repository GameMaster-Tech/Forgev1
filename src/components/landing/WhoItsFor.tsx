"use client";

/**
 * WhoItsFor — a quote-led index.
 *
 * The personas are evidence, not feature cards, so they are set as an index:
 * a hairline over each entry, the name, what they are doing when they talk to
 * Aria, and the sentence they would actually say.
 */

import { PenLine, Rocket, Microscope, GraduationCap, Layers, Hand } from "lucide-react";

const personas = [
  { icon: Rocket, title: "Founders", use: "Moving fast, hands full", quote: "Set up a project, draft the brief, block my focus time — while I keep thinking." },
  { icon: PenLine, title: "Writers", use: "Staying in the flow", quote: "I talk the outline; Aria writes it into the doc as I go." },
  { icon: Microscope, title: "Researchers", use: "Asking instead of digging", quote: "“Pull sources on X” — and it's open before I finish the sentence." },
  { icon: GraduationCap, title: "Students", use: "Blank page to draft", quote: "“Make a doc on the French Revolution” and it's already writing." },
  { icon: Layers, title: "PMs and operators", use: "Planning out loud", quote: "Goals, tasks and a calendar that fills itself — by voice." },
  { icon: Hand, title: "Anyone hands-busy", use: "Cooking, commuting, pacing", quote: "I never touch the keyboard. I just say what I need." },
];

export default function WhoItsFor() {
  return (
    <section className="relative border-t border-border bg-background py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)] lg:items-end">
          <h2 className="font-display text-[clamp(2rem,4.2vw,3.1rem)] font-black leading-[1.04] tracking-[-0.035em] text-foreground">
            For everyone who would rather talk than click.
          </h2>
          <p className="max-w-[38ch] text-[15px] leading-relaxed text-muted">
            Same workspace, different hands. Six ways people already use Aria
            while their attention is somewhere else.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {personas.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="border-t border-border pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[1.02rem] font-bold tracking-[-0.01em] text-foreground">
                    {p.title}
                  </h3>
                  <Icon size={15} strokeWidth={2} className="text-muted" />
                </div>
                <p className="mt-1 text-[12px] text-muted">{p.use}</p>
                <blockquote className="mt-3 border-l-2 pl-3 text-[12.8px] leading-relaxed text-muted" style={{ borderColor: "var(--voice)" }}>
                  “{p.quote}”
                </blockquote>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
