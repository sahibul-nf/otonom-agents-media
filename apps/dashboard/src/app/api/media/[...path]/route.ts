import {NextRequest, NextResponse} from "next/server";
import {demoResponse} from "@/lib/demo/fixtures";
import {DEMO_HINT, DEMO_MODE} from "@/lib/demo-mode";

const API_BASE = process.env.MEDIA_ENGINE_API_BASE || "http://127.0.0.1:8765";

type Params = {
  params: Promise<{path: string[]}>;
};

function offlineMessage(cause: unknown): string {
  const detail = cause instanceof Error ? cause.message : String(cause || "");
  const lower = detail.toLowerCase();
  if (lower.includes("econnrefused") || lower.includes("fetch failed") || lower.includes("network")) {
    return `Media engine API is offline at ${API_BASE}. Start it with npm run dev (or restart media-engine).`;
  }
  return `Could not reach media engine at ${API_BASE}: ${detail || "network error"}. If the backend is up, check MEDIA_ENGINE_API_BASE.`;
}

async function forward(request: NextRequest, {params}: Params) {
  const {path} = await params;
  const url = new URL(request.url);
  // Demo Mode never contacts the engine: sample data for reads, refusal for writes.
  if (DEMO_MODE) {
    if (request.method !== "GET") return NextResponse.json({error: DEMO_HINT}, {status: 403});
    const sample = demoResponse(path.join("/"), url.searchParams);
    if (sample === undefined) return NextResponse.json({error: "Not available in Demo Mode."}, {status: 404});
    return NextResponse.json(sample);
  }
  const upstream = new URL(`/api/${path.join("/")}${url.search}`, API_BASE);
  const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();
  const requestHeaders = new Headers();
  const requestContentType = request.headers.get("Content-Type");
  const range = request.headers.get("Range");
  if (requestContentType) requestHeaders.set("Content-Type", requestContentType);
  if (range) requestHeaders.set("Range", range);
  let response: Response;
  try {
    response = await fetch(upstream, {
      method: request.method,
      headers: requestHeaders,
      body,
      cache: "no-store",
    });
  } catch (cause) {
    return NextResponse.json({error: offlineMessage(cause)}, {status: 503});
  }
  const responseContentType = response.headers.get("Content-Type") || "";
  if (responseContentType.includes("application/json")) {
    const text = await response.text();
    if (!text.trim()) {
      return NextResponse.json(
        {error: `Media engine returned an empty response for /api/${path.join("/")}.`},
        {status: response.status || 502},
      );
    }
    try {
      return NextResponse.json(JSON.parse(text), {status: response.status});
    } catch {
      return NextResponse.json(
        {error: `Media engine returned invalid JSON for /api/${path.join("/")}.`, raw: text.slice(0, 500)},
        {status: response.status >= 400 ? response.status : 502},
      );
    }
  }
  const mediaRequest = path[0] === "artifact";
  if (!mediaRequest && response.status >= 400) {
    const raw = await response.text();
    // Prefer upstream body when it already looks like JSON with an error field.
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && "error" in parsed) {
        return NextResponse.json(parsed, {status: response.status});
      }
    } catch {
      // fall through
    }
    return NextResponse.json(
      {
        error: `Media engine /api/${path.join("/")} returned ${response.status}.`,
        raw: raw.slice(0, 500),
      },
      {status: response.status},
    );
  }
  const passthroughHeaders = new Headers();
  if (responseContentType) passthroughHeaders.set("Content-Type", responseContentType);
  for (const header of ["Accept-Ranges", "Content-Length", "Content-Range", "Content-Disposition"]) {
    const value = response.headers.get(header);
    if (value) passthroughHeaders.set(header, value);
  }
  return new NextResponse(await response.arrayBuffer(), {
    status: response.status,
    headers: passthroughHeaders,
  });
}

export const GET = forward;
export const POST = forward;
