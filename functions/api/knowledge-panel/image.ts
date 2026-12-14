import {
  ALLOWED_IMAGE_MIME_TYPES,
  BROWSER_USER_AGENT,
  WIKI_USER_AGENT,
  fetchWithTimeout,
  isAllowedImageUrl,
} from "../../../lib/knowledgePanelCore";

interface PagesContext {
  request: Request;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const reqUrl = new URL(context.request.url);
  const rawUrl = (reqUrl.searchParams.get("url") || "").trim();
  const initialUrl = isAllowedImageUrl(rawUrl);

  if (!initialUrl) {
    return new Response(null, { status: 400 });
  }

  try {
    let currentUrl: URL = initialUrl;
    let upstream: Response | null = null;

    for (let hop = 0; hop < 4; hop++) {
      const isWikimedia = currentUrl.hostname.endsWith("wikimedia.org");
      upstream = await fetchWithTimeout(
        currentUrl.toString(),
        {
          headers: {
            "User-Agent": isWikimedia ? WIKI_USER_AGENT : BROWSER_USER_AGENT,
            Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8",
          },
          redirect: "manual",
        },
        5500
      );

      if (
        upstream.status >= 300 &&
        upstream.status < 400 &&
        upstream.headers.get("location")
      ) {
        const nextUrl = new URL(
          upstream.headers.get("location")!,
          currentUrl
        ).toString();
        const validatedNext = isAllowedImageUrl(nextUrl);
        if (!validatedNext) {
          return new Response(null, { status: 403 });
        }
        currentUrl = validatedNext;
        continue;
      }
      break;
    }

    if (!upstream || !upstream.ok) {
      return new Response(null, { status: 404 });
    }

    const rawContentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(rawContentType)) {
      return new Response(null, { status: 415 });
    }

    const contentLength = Number(upstream.headers.get("content-length") || "0");
    if (contentLength > 3 * 1024 * 1024) {
      return new Response(null, { status: 413 });
    }

    const arrayBuffer = await upstream.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > 3 * 1024 * 1024) {
      return new Response(null, { status: 404 });
    }

    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": rawContentType,
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
