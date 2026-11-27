/**
 * GET /api/project-doc — serves PROJECT.md.
 *
 *   ?download=1  → Content-Disposition: attachment (one-click export)
 *   otherwise    → inline markdown
 *
 * The file is read from the deployment root at request time. `PROJECT.md`
 * is explicitly included in the serverless bundle via
 * `outputFileTracingIncludes` in next.config.ts.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const download = request.nextUrl.searchParams.get("download") === "1";

  try {
    const body = await readFile(path.join(process.cwd(), "PROJECT.md"), "utf8");
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "no-store",
        ...(download
          ? { "Content-Disposition": 'attachment; filename="forge-project.md"' }
          : {}),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Project document is not available in this deployment" },
      { status: 404 },
    );
  }
}
