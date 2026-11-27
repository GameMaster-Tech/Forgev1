"use client";

/**
 * CTASection — the close.
 *
 * One lamp, one sentence, one action. It bookends the hero so the page ends
 * on the same ink ground it started on.
 */

import Link from "next/link";
import { ArrowRight, Mic } from "lucide-react";

const INK = "#07070D";
const PARCHMENT = "#F3EFE6";
const LAMP = "#E9B96A";
const RULE = "rgba(233,185,106,0.20)";

export default function CTASection() {
  return (
    <section className="relative overflow-hidden border-t" style={{ background: INK, borderColor: RULE }}>
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[26rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px]"
        style={{ background: "radial-gradient(circle, rgba(233,185,106,0.18), transparent 65%)" }}
      />

      <div className="relative mx-auto max-w-3xl px-6 py-24 text-center">
        <span className="mb-7 inline-flex h-px w-12" style={{ background: LAMP }} />

        <h2
          className="font-display text-[clamp(2.2rem,5.4vw,3.8rem)] font-black leading-[1] tracking-[-0.04em]"
          style={{ color: PARCHMENT }}
        >
          Stop clicking.
          <br />
          <span style={{ color: LAMP }}>Start saying.</span>
        </h2>

        <p
          className="mx-auto mt-6 max-w-[42ch] text-[1.02rem] leading-relaxed"
          style={{ color: "rgba(243,239,230,0.58)" }}
        >
          Your workspace, driven by your voice. Set it up in seconds — Aria takes
          it from there.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/auth/signup"
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 text-[15px] font-semibold transition-transform active:scale-[0.99]"
            style={{ background: LAMP, color: INK }}
          >
            <Mic size={16} strokeWidth={2.5} />
            Get started free
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-[15px] transition-colors hover:bg-white/[0.04]"
            style={{ border: `1px solid ${RULE}`, color: "rgba(243,239,230,0.8)" }}
          >
            Read the project doc
          </Link>
        </div>
      </div>
    </section>
  );
}
