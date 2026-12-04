import { getSupabasePublicConfig } from "@/lib/public-media.server";

export function getCasablancaToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new Error("Impossible de déterminer la date de Casablanca.");
  return `${year}-${month}-${day}`;
}

export class AssistantGatewayError extends Error {
  constructor(readonly statusCode: number) {
    super("Lovable AI Gateway request failed.");
    this.name = "AssistantGatewayError";
  }
}

export async function generateAssistantAnswer(
  request: Request,
  system: string,
  prompt: string,
  options: { scope: "public" | "admin"; accessToken?: string },
) {
  const config = getSupabasePublicConfig();
  if (!config) throw new Error("Configuration Supabase serveur indisponible.");
  if (options.scope === "admin" && !options.accessToken) {
    throw new Error("Session admin requise pour l’assistant.");
  }

  const response = await fetch(`${config.url.replace(/\/+$/, "")}/functions/v1/ai-chat`, {
    method: "POST",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${options.accessToken ?? config.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ scope: options.scope, system, prompt }),
    signal: request.signal,
  });

  if (!response.ok) throw new AssistantGatewayError(response.status);

  const result: unknown = await response.json().catch(() => null);
  const answer =
    typeof result === "object" &&
    result !== null &&
    "text" in result &&
    typeof result.text === "string"
      ? result.text.trim()
      : "";
  if (!answer) throw new Error("Le modèle n’a pas renvoyé de réponse.");
  return answer;
}
