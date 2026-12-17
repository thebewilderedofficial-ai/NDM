import {
  READINESS_RESPONSE_SCHEMA,
  buildGeminiReadinessPrompt,
  mergeGeminiReadinessResult,
  normalizeCategory,
  runWikipediaReadinessCheck,
} from "../../../lib/wikipediaReadinessCore";

interface PagesContext {
  request: Request;
  env?: {
    GEMINI_API_KEY?: string;
    GOOGLE_KG_API_KEY?: string;
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=120" : "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function handleReadinessRequest(
  rawQuery: string,
  rawCategory: string | null,
  env?: PagesContext["env"]
): Promise<Response> {
  const query = rawQuery.trim();
  if (query.length < 2) {
    return jsonResponse(
      { error: "Please enter at least 2 characters to check." },
      400
    );
  }
  if (query.length > 100) {
    return jsonResponse(
      { error: "Search query must be under 100 characters." },
      400
    );
  }

  const category = normalizeCategory(rawCategory);

  try {
    const report = await runWikipediaReadinessCheck({
      query,
      category,
      googleKgApiKey: env?.GOOGLE_KG_API_KEY,
    });

    const geminiApiKey = (env?.GEMINI_API_KEY || "").trim();
    if (geminiApiKey) {
      try {
        const prompt = buildGeminiReadinessPrompt({
          query: report.query,
          category: report.category,
          wikipedia: report.wikipedia,
          knowledgePanel: report.knowledgePanel,
          newsCoverage: report.newsCoverage,
        });

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3200);
        try {
          const geminiRes = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/interactions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": geminiApiKey,
                "User-Agent": "aistudio-build",
              },
              body: JSON.stringify({
                model: "gemini-4-hydrogen",
                input: prompt,
                store: false,
                response_format: {
                  type: "text",
                  mime_type: "application/json",
                  schema: READINESS_RESPONSE_SCHEMA,
                },
              }),
              signal: controller.signal,
            }
          );

          if (geminiRes.ok) {
            const payload: any = await geminiRes.json();
            const outputText =
              typeof payload?.output_text === "string"
                ? payload.output_text
                : Array.isArray(payload?.outputs)
                ? payload.outputs.find(
                    (part: any) =>
                      part?.type === "text" && typeof part?.text === "string"
                  )?.text
                : null;

            report.readiness = mergeGeminiReadinessResult(
              report.readiness,
              outputText
            );
          }
        } finally {
          clearTimeout(timer);
        }
      } catch {
        // Fall back seamlessly to deterministic live signal readiness evaluation
      }
    }

    return jsonResponse(report, 200);
  } catch (err) {
    console.error("Cloudflare Wikipedia readiness error:", err);
    return jsonResponse(
      {
        error:
          "Could not complete the live search check right now. Please try again in a moment.",
      },
      502
    );
  }
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  return handleReadinessRequest(
    url.searchParams.get("q") || "",
    url.searchParams.get("category"),
    context.env
  );
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const body = (await context.request.json().catch(() => null)) as {
    query?: unknown;
    category?: unknown;
  } | null;

  return handleReadinessRequest(
    typeof body?.query === "string" ? body.query : "",
    typeof body?.category === "string" ? body.category : null,
    context.env
  );
}
