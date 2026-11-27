import type { Metadata } from "next";
import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { ArrowLeft, Download } from "lucide-react";

export const metadata: Metadata = {
  title: "Forge — project documentation",
  description:
    "Everything about Forge: the stack, every feature, the backend, the data model and the deployment.",
};

export const dynamic = "force-dynamic";

export default async function ProjectDocPage() {
  let html = "";
  let unavailable = false;

  try {
    const raw = await readFile(path.join(process.cwd(), "PROJECT.md"), "utf8");
    html = await marked.parse(raw, { gfm: true });
  } catch {
    unavailable = true;
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={15} />
            Back to Forge
          </Link>

          <a
            href="/api/project-doc?download=1"
            className="inline-flex items-center gap-2 bg-violet px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet/90"
          >
            <Download size={15} />
            Export PROJECT.md
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-14">
        {unavailable ? (
          <p className="text-sm text-muted">
            The project document could not be read in this deployment.
          </p>
        ) : (
          <article
            className="project-doc"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </div>
    </main>
  );
}
