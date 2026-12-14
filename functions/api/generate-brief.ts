interface PagesContext {
  request: Request;
}

function generateHeuristicsBrief(serviceId: string, details: Record<string, any>) {
  let assessment = "";
  let recommendations: string[] = [];
  let whatsappBrief = "";

  switch (serviceId) {
    case "wikipedia": {
      const name = String(details.brandName || "Brand / Individual");
      const industry = String(details.industry || "Technology & Consulting");
      const sourcesCount = String(details.sourcesCount || "Not specified");
      const hasTrademark = String(details.hasTrademark || "Not specified");

      assessment = `Wikipedia creation feasibility for "${name}" is ready for review based on your current independent coverage. We will check your sources upfront before drafting so the article meets Wikipedia's neutral editorial guidelines.`;
      recommendations = [
        "Gather links to 3–5 independent news features where you or your brand are the main subject.",
        "Keep career milestones factual and verifiable so the draft reads cleanly and neutrally.",
        "Share your official website and social profiles so we can align Wikidata for Knowledge Panel eligibility.",
      ];

      whatsappBrief =
        `*WIKIPEDIA PAGE INQUIRY*\n\n` +
        `• *Entity Name:* ${name}\n` +
        `• *Industry:* ${industry}\n` +
        `• *Press References:* ${sourcesCount}\n` +
        `• *Trademark Status:* ${hasTrademark}\n\n` +
        `Please share an eligibility check, quote, and next steps.`;
      break;
    }
    case "instagram-unban": {
      const username = String(details.username || "@client_handle");
      const followers = String(details.followers || "Not specified");
      const banReason = String(details.banReason || "Disabled Account");
      const dateBanned = String(details.dateBanned || "Recent");

      assessment = `Your recovery inquiry for "${username}" is ready for our upfront case check. Accepted cases are escalated directly to human reviewers with a 100% account recovery rate and a typical 1-week turnaround.`;
      recommendations = [
        "Take a clear screenshot of the exact suspension notice shown inside the Instagram app.",
        "Avoid submitting repeated automated in-app appeals while your case is under review.",
        "Have the original email or phone number linked to the account ready for verification.",
      ];

      whatsappBrief =
        `*INSTAGRAM ACCOUNT RECOVERY*\n\n` +
        `• *Username:* ${username}\n` +
        `• *Followers:* ${followers}\n` +
        `• *Suspension Notice:* ${banReason}\n` +
        `• *Disabled Since:* ${dateBanned}\n\n` +
        `Please review my account for direct recovery escalation.`;
      break;
    }
    case "username-claim": {
      const requested = String(details.desiredUsername || "yourbrand").replace(/^@/, "");
      const platform = String(details.platform || "Instagram");
      const status = String(details.trademarkStatus || "Not specified");
      const outline = String(details.aboutClaim || "Inactive target handle");

      assessment = `We can run a fast availability check for "@${requested}" on ${platform}. Eligible inactive handles are typically transferred directly onto your existing account within 1 week.`;
      recommendations = [
        "Share your current active account URL and official company website.",
        "Include any registered or pending trademark filing numbers if available.",
        "Confirm the target handle closely matches your established brand or public name.",
      ];

      whatsappBrief =
        `*USERNAME CLAIM INQUIRY*\n\n` +
        `• *Desired Username:* @${requested}\n` +
        `• *Platform:* ${platform}\n` +
        `• *Trademark Status:* ${status}\n` +
        `• *Notes:* ${outline}\n\n` +
        `Please check if this handle is eligible for transfer.`;
      break;
    }
    case "meta-verify": {
      const handle = String(details.handle || "@brand_handle");
      const category = String(details.category || "Public Figure / Brand");
      const pressCount = String(details.pressCount || "Not specified");

      assessment = `Your verification profile check for "${handle}" is ready. We will review your press footprint and profile consistency before submitting through partner channels.`;
      recommendations = [
        "Use a crisp, recognizable portrait or official brand logo as your profile image.",
        "Ensure your bio, name, and website link match the details cited in your press coverage.",
        "Collect links to independent news articles that feature your name or business.",
      ];

      whatsappBrief =
        `*SOCIAL VERIFICATION INQUIRY*\n\n` +
        `• *Handle:* ${handle}\n` +
        `• *Account Type:* ${category}\n` +
        `• *Press Links:* ${pressCount}\n\n` +
        `Please review my profile readiness for official verification.`;
      break;
    }
    case "news-pr": {
      const theme = String(details.storyTheme || "Brand & Founder Feature");
      const pubs = String(details.targetedPubs || "Business & Tech Publications");
      const timeline = String(details.timeline || "Within 1–2 weeks");

      assessment = `Your story angle is well suited for guaranteed editorial coverage. Our team drafts your article for your approval and publishes in agreed outlets within 1–2 weeks.`;
      recommendations = [
        "Highlight 2–3 concrete milestones, launches, or client outcomes for the article.",
        "Prepare a high-resolution headshot or brand visual for the editorial header.",
        "Let us know if you also plan to use these placements for Wikipedia or verification.",
      ];

      whatsappBrief =
        `*PRESS & MEDIA COVERAGE INQUIRY*\n\n` +
        `• *Story Angle:* ${theme}\n` +
        `• *Preferred Publications:* ${pubs}\n` +
        `• *Timeframe:* ${timeline}\n\n` +
        `Please share your current publication list and package options.`;
      break;
    }
    default: {
      assessment =
        "Your project details are ready for review. Our team will reply with a clear scope, realistic timeline, and custom quote.";
      recommendations = [
        "Share any reference websites or links that reflect your goals.",
        "Note any target launch dates or priority milestones.",
        "Send the summary directly on WhatsApp or email for the fastest response.",
      ];
      whatsappBrief = `*SERVICE INQUIRY (${serviceId})*\n\n${Object.entries(details)
        .filter(([, v]) => Boolean(v))
        .map(([k, v]) => `• *${k}:* ${String(v)}`)
        .join("\n")}`;
    }
  }

  return { assessment, recommendations, whatsappBrief };
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    const body = (await context.request.json().catch(() => null)) as {
      serviceId?: unknown;
      details?: unknown;
    } | null;

    const serviceId =
      typeof body?.serviceId === "string" ? body.serviceId.trim() : "";
    const details =
      body?.details && typeof body.details === "object" && !Array.isArray(body.details)
        ? (body.details as Record<string, unknown>)
        : {};

    if (!serviceId || serviceId.length > 64) {
      return new Response(
        JSON.stringify({ error: "Service ID is required" }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "X-Content-Type-Options": "nosniff",
          },
        }
      );
    }

    const result = generateHeuristicsBrief(serviceId, details);
    return new Response(
      JSON.stringify({
        ...result,
        isAiGenerated: false,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid request payload" }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  }
}
