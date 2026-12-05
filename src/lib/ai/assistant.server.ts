import { GatewayError, generateResponse } from "@lovable.dev/ai-gateway";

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

export async function generateAssistantAnswer(request: Request, system: string, prompt: string) {
  const result = await generateResponse(
    {
      model: "openai/gpt-6-astra",
      instructions: system,
      input: prompt,
      max_output_tokens: 500,
      reasoning: { effort: "low" },
    },
    { signal: request.signal },
  );
  const answer = result.output
    .flatMap((item) => {
      if (item.type !== "message") return [];
      return item.content.flatMap((part) =>
        part.type === "output_text" ? [part.text] : part.type === "refusal" ? [part.refusal] : [],
      );
    })
    .join("")
    .trim();
  if (!answer) throw new Error("Le modèle n’a pas renvoyé de réponse.");
  return answer;
}

export function getAssistantErrorMetadata(error: unknown) {
  if (error instanceof GatewayError) {
    return {
      errorName: error.name,
      errorCode: error.code,
      statusCode: error.httpStatus,
    };
  }
  return { errorName: error instanceof Error ? error.name : "UnknownError" };
}
