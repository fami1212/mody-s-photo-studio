const DEFAULT_LOVABLE_ORIGIN = "https://mody-lens-and-light.lovable.app";
const MAX_PROXY_BODY_BYTES = 256_000;

const FORWARDED_REQUEST_HEADERS = ["accept", "authorization", "content-type"] as const;
const FORWARDED_RESPONSE_HEADERS = [
  "cache-control",
  "content-type",
  "x-lovable-aig-run-id",
  "x-vercel-ai-ui-message-stream",
] as const;

export function shouldUseLovableAiProxy(request: Request) {
  const host = request.headers.get("host") ?? new URL(request.url).host;
  return process.env["VERCEL"] === "1" || host.toLowerCase().endsWith(".vercel.app");
}

export async function proxyAiRequestToLovable(request: Request, path: string) {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_PROXY_BODY_BYTES) {
    return new Response("Conversation trop volumineuse.", { status: 413 });
  }

  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_PROXY_BODY_BYTES) {
    return new Response("Conversation trop volumineuse.", { status: 413 });
  }

  const configuredOrigin = process.env["LOVABLE_AI_PROXY_ORIGIN"];
  const origin = configuredOrigin || DEFAULT_LOVABLE_ORIGIN;
  let target: URL;
  try {
    target = new URL(path, origin);
  } catch {
    return new Response("Service IA indisponible.", { status: 503 });
  }
  if (target.protocol !== "https:") {
    return new Response("Service IA indisponible.", { status: 503 });
  }

  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(target, {
      method: "POST",
      headers,
      body,
      redirect: "manual",
      signal: request.signal,
    });
    const responseHeaders = new Headers();
    for (const name of FORWARDED_RESPONSE_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("[ai-proxy] Lovable request failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return new Response("Service IA temporairement indisponible.", { status: 502 });
  }
}