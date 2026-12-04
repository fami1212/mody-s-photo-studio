const AI_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/responses";
const AI_MODEL = "openai/gpt-6-astra";
const MAX_REQUEST_SIZE = 100_000;

type RequestScope = "public" | "admin";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function getAssistantText(value: unknown) {
  if (!isRecord(value)) return "";
  if (typeof value["output_text"] === "string") return value["output_text"].trim();
  if (!Array.isArray(value["output"])) return "";

  return value["output"]
    .filter(isRecord)
    .flatMap((item) => (Array.isArray(item["content"]) ? item["content"] : []))
    .filter(isRecord)
    .filter((part) => part["type"] === "output_text" && typeof part["text"] === "string")
    .map((part) => (typeof part["text"] === "string" ? part["text"] : ""))
    .join("")
    .trim();
}

async function verifyAdmin(request: Request, supabaseUrl: string, publicKey: string) {
  const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token || token.split(".").length !== 3) {
    return new Response("Session admin requise.", { status: 401 });
  }

  const headers = {
    apikey: publicKey,
    Authorization: `Bearer ${token}`,
  };
  const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers });
  if (userResponse.status === 401 || userResponse.status === 403) {
    return new Response("Session admin invalide.", { status: 401 });
  }
  if (!userResponse.ok) {
    console.error("[ai-chat] Admin authentication failed", {
      statusCode: userResponse.status,
    });
    return new Response("Vérification du compte administrateur impossible.", { status: 503 });
  }

  const user: unknown = await userResponse.json().catch(() => null);
  if (!isRecord(user) || typeof user["id"] !== "string") {
    return new Response("Session admin invalide.", { status: 401 });
  }

  const rolesUrl = new URL(`${supabaseUrl}/rest/v1/user_roles`);
  rolesUrl.searchParams.set("select", "role");
  rolesUrl.searchParams.set("user_id", `eq.${user["id"]}`);
  rolesUrl.searchParams.set("role", "eq.admin");
  const roleResponse = await fetch(rolesUrl, { headers });
  if (!roleResponse.ok) {
    console.error("[ai-chat] Admin role lookup failed", {
      statusCode: roleResponse.status,
    });
    return new Response("Vérification du compte administrateur impossible.", { status: 503 });
  }

  const roles: unknown = await roleResponse.json().catch(() => null);
  if (!Array.isArray(roles) || !roles.some((role) => isRecord(role) && role["role"] === "admin")) {
    return new Response("Accès administrateur refusé.", { status: 403 });
  }
  return null;
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Méthode non autorisée.", { status: 405 });

  const rawBody = await request.text();
  if (rawBody.length > MAX_REQUEST_SIZE)
    return new Response("Requête trop volumineuse.", { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return new Response("Requête JSON invalide.", { status: 400 });
  }

  if (
    !isRecord(body) ||
    (body["scope"] !== "public" && body["scope"] !== "admin") ||
    typeof body["system"] !== "string" ||
    body["system"].length === 0 ||
    body["system"].length > 80_000 ||
    typeof body["prompt"] !== "string" ||
    body["prompt"].length === 0 ||
    body["prompt"].length > 20_000
  ) {
    return new Response("Requête invalide.", { status: 400 });
  }
  const scope = body["scope"] as RequestScope;

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publicKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if (!supabaseUrl || !publicKey) {
    console.error("[ai-chat] Supabase function environment is incomplete");
    return new Response("Configuration IA indisponible.", { status: 503 });
  }

  if (scope === "admin") {
    const adminError = await verifyAdmin(request, supabaseUrl, publicKey);
    if (adminError) return adminError;
  }

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) {
    console.error("[ai-chat] Lovable AI Gateway key is unavailable");
    return new Response("Configuration IA indisponible.", { status: 503 });
  }

  let gatewayResponse: Response;
  try {
    gatewayResponse = await fetch(AI_GATEWAY_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        instructions: body["system"],
        input: body["prompt"],
        max_output_tokens: 500,
        reasoning: { effort: "low" },
        store: false,
      }),
      signal: request.signal,
    });
  } catch (error) {
    console.error("[ai-chat] Gateway request failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return new Response("Le fournisseur IA est momentanément indisponible.", { status: 502 });
  }

  if (!gatewayResponse.ok) {
    console.error("[ai-chat] Gateway returned an error", {
      statusCode: gatewayResponse.status,
    });
    return new Response("Le fournisseur IA est momentanément indisponible.", {
      status: gatewayResponse.status,
    });
  }

  const result: unknown = await gatewayResponse.json().catch(() => null);
  const text = getAssistantText(result);
  if (!text) {
    console.error("[ai-chat] Gateway returned no text");
    return new Response("Le fournisseur IA n’a pas renvoyé de texte.", { status: 502 });
  }

  return jsonResponse({ text });
});
