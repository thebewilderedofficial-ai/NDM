import { runKnowledgePanelSearch } from "../../../lib/knowledgePanelCore";

interface PagesContext {
  request: Request;
  env: {
    GOOGLE_KG_API_KEY?: string;
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=120",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const rawQuery = (url.searchParams.get("q") || "").trim();
  const rawFilter = (url.searchParams.get("type") || "all").trim().toLowerCase();
  const rawLimit = parseInt(url.searchParams.get("limit") || "8", 10);

  if (!rawQuery || rawQuery.length < 2) {
    return jsonResponse(
      { error: "Please enter at least 2 characters to search." },
      400
    );
  }

  if (rawQuery.length > 120) {
    return jsonResponse(
      { error: "Search query is too long. Please use under 120 characters." },
      400
    );
  }

  try {
    const payload = await runKnowledgePanelSearch({
      query: rawQuery,
      filter: rawFilter,
      limit: Number.isFinite(rawLimit) ? rawLimit : 8,
      googleKgApiKey: context.env?.GOOGLE_KG_API_KEY,
      proxyImages: true,
    });
    return jsonResponse(payload, 200);
  } catch (err) {
    console.error("Cloudflare Knowledge Panel lookup error:", err);
    return jsonResponse(
      {
        error:
          "Could not reach the Knowledge Graph database right now. Please try again in a moment.",
      },
      502
    );
  }
}
