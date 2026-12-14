interface PagesContext {
  env: {
    GEMINI_API_KEY?: string;
  };
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  return new Response(
    JSON.stringify({
      whatsappNumber: "+919103908189",
      agencyEmail: "notoriousdigitalmedia@gmail.com",
      hasGemini: Boolean(context.env?.GEMINI_API_KEY),
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}
