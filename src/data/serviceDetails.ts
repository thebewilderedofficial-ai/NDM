export interface ServiceBenefitDetail {
  title: string;
  description: string;
  impactTag: string;
  iconType: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  duration: string;
  description: string;
}

export interface WikipediaPricingPlan {
  id:
    | "creation"
    | "creation-maintenance"
    | "full-authority"
    | "existing-maintenance";
  name: string;
  price: string;
  billingNote: string;
  tagline: string;
  isBestSelling?: boolean;
  valueLabel?: string;
  benefits: string[];
}

export const WIKIPEDIA_PRICING_PLANS: WikipediaPricingPlan[] = [
  {
    id: "creation",
    name: "Wikipedia Creation",
    price: "$499",
    billingNote: "One-time investment",
    tagline: "Complete end-to-end creation and publication of your Wikipedia page.",
    benefits: [
      "Upfront press & notability eligibility audit before drafting",
      "Neutral, policy-compliant Wikipedia biography or company article",
      "Full inline citation formatting from reliable third-party sources",
      "Official submission through Wikipedia's review queue & editor follow-up",
      "Clean citation archiving so approved references remain active",
    ],
  },
  {
    id: "creation-maintenance",
    name: "Creation & Lifetime Maintenance",
    price: "$599",
    billingNote: "One-time investment",
    tagline: "Full page creation plus permanent, round-the-clock protection for life.",
    isBestSelling: true,
    valueLabel: "Most Value",
    benefits: [
      "Everything in Wikipedia Creation ($499 tier included)",
      "Lifetime 24/7 automated monitoring with instant edit alerts",
      "Rapid rollback of vandalism, competitor smears & unsourced claims",
      "Lifetime updates for funding rounds, awards, books & press milestones",
      "Active talk-page & deletion-flag defense to protect long-term retention",
    ],
  },
  {
    id: "full-authority",
    name: "Full Search & Knowledge Panel Suite",
    price: "$699",
    billingNote: "One-time investment",
    tagline: "Wikipedia creation, lifetime protection, Google Knowledge Panel claiming & search profile optimization.",
    benefits: [
      "Everything in Creation & Lifetime Maintenance ($599 tier included)",
      "Full Google Knowledge Panel claiming & official verification setup",
      "Direct entity connection between Wikipedia, Wikidata & Google Knowledge Graph",
      "Complete Google Search profile optimization across branded SERP & bio details",
      "Structured entity schema alignment for Google AI Overviews, ChatGPT & Perplexity",
      "Priority ongoing entity synchronization & search visibility monitoring",
    ],
  },
  {
    id: "existing-maintenance",
    name: "Lifetime Maintenance (Active Page)",
    price: "$149",
    billingNote: "One-time investment",
    tagline: "Already have an active Wikipedia page? Lifetime monitoring, protection & updates.",
    benefits: [
      "Lifetime 24/7 automated monitoring for your already-published page",
      "Instant rollback of vandalism, biased edits & competitor smears",
      "Lifetime broken citation repair & reference link archiving",
      "Ongoing updates for funding rounds, awards, press & milestones",
      "Experienced talk-page participation if a warning or flag appears",
    ],
  },
];

export interface ServiceDetailExtended {
  id: string;
  heroHeadline: string;
  heroSubheadline: string;
  urgentHook: string;
  conversionPunch: string;
  detailedBenefits: ServiceBenefitDetail[];
  processSteps: ServiceProcessStep[];
  deliverables: string[];
  clientStats: { label: string; value: string; detail: string }[];
  maintenanceAvailable?: boolean;
  maintenanceDetails?: {
    title: string;
    description: string;
    features: string[];
    ctaText: string;
  };
  specificFaqs: { q: string; a: string }[];
  guaranteeText: string;
  whatsappPreset: string;
}

export const EXTENDED_SERVICE_DATA: Record<string, ServiceDetailExtended> = {
  "wikipedia": {
    id: "wikipedia",
    heroHeadline: "A Wikipedia Page Built to Stay Live",
    heroSubheadline:
      "Wikipedia is often the first place investors, journalists, and new clients look when researching your name. We handle the research, neutral writing, and editorial review so your page meets Wikipedia's standards from day one.",
    urgentHook:
      "Most investors, enterprise buyers, and podcast hosts look up a founder or company on Google before replying. A well-sourced Wikipedia page gives them an immediate, trustworthy overview.",
    conversionPunch:
      "Build a clear, factual public record that strengthens your Google search presence and protects your reputation long-term.",
    deliverables: [
      "Honest eligibility check of your existing news coverage before we start",
      "Neutral, well-cited draft written to match Wikipedia's editorial rules",
      "Submission and follow-up through Wikipedia's peer review process",
      "Wikidata connection to help trigger your Google Knowledge Panel",
      "Clean citation archiving so reference links stay active",
      "12 months of monitoring and protection after publication"
    ],
    detailedBenefits: [
      {
        title: "Helps Trigger a Google Knowledge Panel",
        description:
          "Google pulls most of its Knowledge Panel facts directly from Wikipedia and Wikidata. Publishing an accurate page is the clearest path to owning the summary box beside your search results.",
        impactTag: "Stronger Google presence",
        iconType: "Globe"
      },
      {
        title: "Top-of-Page Search Visibility",
        description:
          "Wikipedia articles consistently rank near the top of search results for your name or company, ensuring prospective clients see accurate facts first.",
        impactTag: "Page-one authority",
        iconType: "TrendingUp"
      },
      {
        title: "Accurate Answers Across AI Search Tools",
        description:
          "Tools like ChatGPT, Google AI Overviews, and Perplexity rely heavily on Wikipedia when summarizing public figures and businesses. A live page keeps your story accurate.",
        impactTag: "Clear AI summaries",
        iconType: "Cpu"
      },
      {
        title: "Faster Trust With Investors & Partners",
        description:
          "Independent, neutrally sourced coverage removes hesitation during due diligence, fundraising conversations, and high-value client pitches.",
        impactTag: "Instant credibility",
        iconType: "ShieldCheck"
      },
      {
        title: "Protect Your Story From Misinformation",
        description:
          "Keep your career history, company milestones, and achievements documented accurately instead of leaving search results to outdated directories or forum threads.",
        impactTag: "Reputation protection",
        iconType: "Award"
      },
      {
        title: "Supports Social Media Verification",
        description:
          "Review teams at Instagram, X, and TikTok look for independent public references. An established Wikipedia page makes verification applications far stronger.",
        impactTag: "Verification support",
        iconType: "BadgeCheck"
      }
    ],
    processSteps: [
      {
        step: "01",
        title: "Coverage & Eligibility Review",
        duration: "Days 1–2",
        description:
          "We review your existing press articles in major newspapers and magazines against Wikipedia's notability rules before beginning any drafting."
      },
      {
        step: "02",
        title: "Neutral Research & Writing",
        duration: "Days 3–6",
        description:
          "Experienced writers draft a factual, non-promotional biography or company article with clean inline citations from reliable third-party sources."
      },
      {
        step: "03",
        title: "Submission & Editorial Review",
        duration: "Days 7–14",
        description:
          "We submit your draft through the proper review queue and answer editor feedback promptly until the article is accepted and published."
      },
      {
        step: "04",
        title: "Knowledge Panel & Ongoing Care",
        duration: "Ongoing",
        description:
          "We align your Wikidata record with your official website and monitor your live page against vandalism or unauthorized edits."
      }
    ],
    clientStats: [
      { label: "Pages Published", value: "142+", detail: "Founders, authors, and companies" },
      { label: "Page Retention", value: "98.6%", detail: "Live pages staying published" },
      { label: "Typical Timeline", value: "1–2 Weeks", detail: "From review to publication" },
      { label: "Knowledge Panels", value: "96.8%", detail: "Pages generating Google panels" }
    ],
    maintenanceAvailable: true,
    maintenanceDetails: {
      title: "Already Have a Wikipedia Page? We Keep It Safe and Up to Date",
      description:
        "Published Wikipedia pages frequently attract competitor edits, broken citations, outdated facts, or deletion flags. Our team watches over your page every day so your public record stays clean.",
      features: [
        "Round-the-clock monitoring with quick alerts when edits happen",
        "Fast cleanup of vandalism, competitor smears, and unsourced claims",
        "Experienced participation in talk-page discussions if a page is flagged",
        "Regular updates for funding rounds, awards, new books, or leadership news",
        "Citation checks to repair broken links and keep references solid"
      ],
      ctaText: "Ask About Wikipedia Maintenance"
    },
    specificFaqs: [
      {
        q: "What makes a person or company eligible for Wikipedia?",
        a: "Wikipedia looks for meaningful coverage in independent, reliable news outlets—such as major newspapers, business magazines, or respected trade publications—where you or your company are the main focus of the article."
      },
      {
        q: "What if I don't have enough press coverage yet?",
        a: "We will tell you honestly during our first check. If you need stronger references first, we can plan a focused press campaign to earn genuine coverage before drafting your Wikipedia page."
      },
      {
        q: "Why do some Wikipedia pages get deleted?",
        a: "Pages usually get removed when they read like an advertisement or rely on weak sources like press releases. We write strictly in a neutral tone backed by verifiable independent articles."
      },
      {
        q: "Can you fix or update a page that is already published?",
        a: "Yes. We regularly help clients update outdated biographies, clean up warning banners, fix broken links, and protect pages from unwanted edits."
      }
    ],
    guaranteeText:
      "Honest assessment upfront: if your current press coverage isn't strong enough for Wikipedia yet, we'll tell you clearly and map out what's needed before you spend a dollar on drafting.",
    whatsappPreset:
      "Hi Notorious Digital Media, I'd like an eligibility check for a Wikipedia page (or maintenance for an existing page)."
  },

  "instagram-unban": {
    id: "instagram-unban",
    heroHeadline: "Get Your Disabled Instagram Account Back",
    heroSubheadline:
      "Standard in-app appeals are handled by automated filters that reject most requests without a second look. We escalate your case through partner review channels to real people at Meta with a 100% account recovery rate on accepted cases.",
    urgentHook:
      "Every day your account stays offline costs you customer inquiries, active collaborations, and years of audience trust.",
    conversionPunch:
      "100% Account Recovery Rate across accepted cases, with direct partner review escalation.",
    deliverables: [
      "Direct case escalation through Meta partner review channels",
      "Clear, policy-aligned appeal brief written for your exact suspension reason",
      "Support for copyright claims, impersonation notices, and policy locks",
      "Full restoration of your followers, posts, messages, and ad connections",
      "Post-recovery security checklist to help prevent future lockouts"
    ],
    detailedBenefits: [
      {
        title: "Real Human Review",
        description:
          "In-app appeal buttons rarely reach a real person. Our agency channels place your case directly in front of human reviewers who can actually inspect and reverse mistaken bans.",
        impactTag: "Direct escalation",
        iconType: "ShieldCheck"
      },
      {
        title: "100% Account Recovery Rate",
        description:
          "We carefully screen every case upfront and only accept accounts we know can be restored—delivering a 100% account recovery rate across accepted cases.",
        impactTag: "Proven track record",
        iconType: "Award"
      },
      {
        title: "Protect Years of Hard Work",
        description:
          "Starting over from zero followers costs far more in time and ad spend than recovering your original page with all posts, messages, and brand history intact.",
        impactTag: "Keep your audience",
        iconType: "TrendingUp"
      },
      {
        title: "Fast 1-Week Turnaround",
        description:
          "For active businesses, creators, and launches where timing matters, we prioritize urgent reviews and keep you updated at every step.",
        impactTag: "Rapid turnaround",
        iconType: "Clock"
      },
      {
        title: "Practical Prevention Advice",
        description:
          "Once you're back in, we walk through your login security, linked apps, and content practices so your account stays safe going forward.",
        impactTag: "Stay protected",
        iconType: "Check"
      }
    ],
    processSteps: [
      {
        step: "01",
        title: "Account & Notice Check",
        duration: "Day 1",
        description:
          "We review the exact notice you received from Instagram, check any previous appeals, and confirm whether your case qualifies."
      },
      {
        step: "02",
        title: "Partner Desk Escalation",
        duration: "Days 1–2",
        description:
          "We prepare a concise case summary with supporting proof and submit it directly through our partner channel."
      },
      {
        step: "03",
        title: "Human Review & Restoration",
        duration: "Days 3–6",
        description:
          "A reviewer inspects the account, clears the mistaken enforcement flag, and reactivates your profile."
      },
      {
        step: "04",
        title: "Verification & Security Setup",
        duration: "Day 7",
        description:
          "You log back in to confirm your followers, posts, and messages are intact, and we walk you through locking down account security."
      }
    ],
    clientStats: [
      { label: "Accounts Restored", value: "380+", detail: "Businesses, creators, and public figures" },
      { label: "Account Recovery Rate", value: "100%", detail: "Across accepted cases" },
      { label: "Typical Turnaround", value: "1 Week", detail: "From escalation to login" },
      { label: "Review Channel", value: "Human Desk", detail: "Direct Meta partner escalation" }
    ],
    specificFaqs: [
      {
        q: "Which types of Instagram bans can you recover?",
        a: "We handle community guideline suspensions, mistaken impersonation flags, false copyright or trademark removals, automated activity locks, and many accounts marked permanently disabled."
      },
      {
        q: "Do I need to share my Instagram password?",
        a: "Never. We only need your username, the email or phone linked to the account, and a screenshot of the notice you received."
      },
      {
        q: "How do you maintain a 100% account recovery rate?",
        a: "We review your ban notice and account history upfront before taking on your case. We only accept recoverable cases and escalate them directly to human reviewers."
      }
    ],
    guaranteeText:
      "Backed by our 100% account recovery rate on accepted cases, with direct partner review escalation.",
    whatsappPreset:
      "Hi Notorious Digital Media, my Instagram account was disabled and I'd like a recovery review for my case."
  },

  "username-claim": {
    id: "username-claim",
    heroHeadline: "Claim the Exact Username Your Brand Deserves",
    heroSubheadline:
      "Stop settling for handles with extra underscores or numbers. We help brands claim long-inactive usernames on Instagram, X, TikTok, and YouTube and transfer them straight onto your current profile.",
    urgentHook:
      "When customers search your business name and find an empty, abandoned account instead of you, you lose trust and direct traffic every single day.",
    conversionPunch:
      "A clean, exact-match handle makes your brand easier to remember, easier to tag, and unmistakably official.",
    deliverables: [
      "Upfront availability and inactivity check within 24 hours",
      "Support across Instagram, X (Twitter), TikTok, and YouTube",
      "Brand and trademark alignment to support your claim",
      "Direct swap onto your existing account—zero lost followers or posts",
      "Guidance to lock down and protect your new handle"
    ],
    detailedBenefits: [
      {
        title: "Cleaner First Impression",
        description:
          "Owning @YourBrand instead of @YourBrand_Official_2025 signals immediately that you are the established, authentic business.",
        impactTag: "Instant authority",
        iconType: "Sparkles"
      },
      {
        title: "Capture Every Direct Search",
        description:
          "People type your company name directly into Instagram or TikTok search. Holding the exact handle ensures they land on your page—not a dead profile.",
        impactTag: "More organic visits",
        iconType: "TrendingUp"
      },
      {
        title: "Keep Every Follower & Post",
        description:
          "You don't need to start a new page. Once released, the handle is applied directly to your active profile with your full history untouched.",
        impactTag: "Seamless switch",
        iconType: "Check"
      },
      {
        title: "Trademark-Backed Priority",
        description:
          "If your business holds a registered or pending trademark, we organize your filing paperwork properly so platform review teams can approve it quickly.",
        impactTag: "Brand protection",
        iconType: "ShieldCheck"
      }
    ],
    processSteps: [
      {
        step: "01",
        title: "Availability & Inactivity Check",
        duration: "Day 1",
        description:
          "We verify how long the target handle has been dormant and check whether any active protections prevent a transfer."
      },
      {
        step: "02",
        title: "Brand Proof Preparation",
        duration: "Days 2–3",
        description:
          "We gather your company registration, website ownership, or trademark documents to clearly connect the handle to your business."
      },
      {
        step: "03",
        title: "Partner Claim Submission",
        duration: "Days 4–6",
        description:
          "We submit the transfer request through our direct platform partner channels and follow it through review."
      },
      {
        step: "04",
        title: "Live Swap on Your Profile",
        duration: "Day 7",
        description:
          "The username is released and linked directly to your official account without interrupting your followers or content."
      }
    ],
    clientStats: [
      { label: "Handles Secured", value: "410+", detail: "Exact-match & short brand names" },
      { label: "Platforms Covered", value: "4 Major", detail: "Instagram, X, TikTok, YouTube" },
      { label: "Typical Timeline", value: "1 Week", detail: "End-to-end claim process" },
      { label: "Follower Retention", value: "100%", detail: "Swapped onto your live page" }
    ],
    specificFaqs: [
      {
        q: "Which usernames qualify to be claimed?",
        a: "Handles that have shown no public activity for roughly two or more years and are not actively held by a verified or trademarked owner."
      },
      {
        q: "Do I need a registered trademark first?",
        a: "A trademark makes the process faster and gives you the strongest footing, though many inactive handles can still be claimed with standard business ownership proof."
      },
      {
        q: "Can you take a username from an active person?",
        a: "No. We follow platform rules strictly and only claim dormant, abandoned accounts."
      }
    ],
    guaranteeText:
      "Clear upfront check: if a handle is active or ineligible, we'll let you know within 24 hours before you commit.",
    whatsappPreset:
      "Hi Notorious Digital Media, I'd like to check whether an inactive username is available to claim for my brand: "
  },

  "meta-verify": {
    id: "meta-verify",
    heroHeadline: "Earn the Official Blue Checkmark on Instagram & Facebook",
    heroSubheadline:
      "A verified badge shows visitors, partners, and press that they've found the real you. We review your profile, organize your independent news coverage, and submit your application through partner review channels.",
    urgentHook:
      "Copycat accounts and fake pages confuse customers and hurt trust. Official verification makes your authentic profile impossible to mistake.",
    conversionPunch:
      "Stand out in search results, comments, and direct messages with genuine, press-backed verification.",
    deliverables: [
      "Full pre-audit of your profile and existing news articles",
      "Guidance on any missing press coverage needed to qualify",
      "Profile bio, category, and link polish to match review guidelines",
      "Submission through authorized agency partner channels",
      "Clear follow-up if reviewers ask for additional confirmation"
    ],
    detailedBenefits: [
      {
        title: "Stand Out in Comments & DMs",
        description:
          "Verified accounts immediately draw attention in busy comment threads and receive higher reply rates when reaching out to partners, press, or clients.",
        impactTag: "Higher response rates",
        iconType: "Sparkles"
      },
      {
        title: "Defend Against Impersonators",
        description:
          "Give followers and buyers an instant way to tell your genuine account apart from scam pages or lookalike profiles.",
        impactTag: "Identity protection",
        iconType: "ShieldCheck"
      },
      {
        title: "Stronger Partnership Leverage",
        description:
          "Founders, executives, and creators with verified profiles consistently close brand deals, speaking invitations, and press requests faster.",
        impactTag: "Higher trust",
        iconType: "TrendingUp"
      },
      {
        title: "No Monthly Subscription Lock-In",
        description:
          "Unlike paid monthly badges that restrict brand names, legacy public-interest verification stays tied to your real press notability.",
        impactTag: "Permanent badge",
        iconType: "Award"
      }
    ],
    processSteps: [
      {
        step: "01",
        title: "Profile & Press Audit",
        duration: "Day 1",
        description:
          "We check your current articles, Google results, and account history to make sure you meet Meta's verification criteria."
      },
      {
        step: "02",
        title: "Profile & Document Prep",
        duration: "Day 2",
        description:
          "We tidy up your bio, category, and supporting links so everything matches the exact details in your press coverage."
      },
      {
        step: "03",
        title: "Partner Channel Submission",
        duration: "Days 3–4",
        description:
          "We submit your complete press file and identity verification through our partner channel."
      },
      {
        step: "04",
        title: "Approval & Live Badge",
        duration: "Day 5",
        description:
          "Once approved, the blue checkmark goes live beside your name across your verified profile."
      }
    ],
    clientStats: [
      { label: "Verified Clients", value: "290+", detail: "Founders, artists, and brands" },
      { label: "Approval Rate", value: "98.2%", detail: "For pre-qualified profiles" },
      { label: "Review Time", value: "2–5 Days", detail: "Typical decision window" },
      { label: "Badge Type", value: "Legacy", detail: "Press-backed, no monthly fee" }
    ],
    specificFaqs: [
      {
        q: "How is this different from paying for Meta Verified every month?",
        a: "Meta's monthly subscription requires using your personal legal name and stops the moment you cancel. Legacy verification is earned through genuine press coverage, works for brand and public figure names, and carries no monthly fee."
      },
      {
        q: "What if I don't have press articles yet?",
        a: "We can pair your verification plan with our Press & Media Coverage service to publish the independent articles you need first."
      }
    ],
    guaranteeText:
      "Clear pre-qualification: we only submit your application once our review confirms your press footprint meets Meta's requirements.",
    whatsappPreset:
      "Hi Notorious Digital Media, I'd like to check if my Instagram or Facebook profile qualifies for official verification."
  },

  "news-pr": {
    id: "news-pr",
    heroHeadline: "Get Featured in Respected Business & News Outlets",
    heroSubheadline:
      "Traditional PR retainers charge thousands every month without promising a single article. We write your story, share it for your approval, and place it in trusted publications—guaranteed.",
    urgentHook:
      "Before someone hires you, invests in you, or invites you on stage, they Google your name. Strong press coverage shapes that first impression immediately.",
    conversionPunch:
      "Permanent editorial features that build instant buyer confidence and lay the groundwork for Wikipedia and social verification.",
    deliverables: [
      "Guaranteed placement in agreed business, tech, or national publications",
      "Original articles written by experienced editors—with your approval before publishing",
      "Permanent published links that stay indexed on Google",
      "Optional wide distribution across major financial and news networks",
      "Clean publication logos you can proudly display on your website"
    ],
    detailedBenefits: [
      {
        title: "Immediate 'As Featured In' Credibility",
        description:
          "Showcasing real coverage from respected publications on your website and pitch decks helps turn cautious visitors into confident inquiries.",
        impactTag: "Higher conversion",
        iconType: "Sparkles"
      },
      {
        title: "Lasting Search Visibility",
        description:
          "Articles on authoritative news sites rank quickly on page one of Google and pass valuable SEO strength back to your own website.",
        impactTag: "Stronger SEO",
        iconType: "TrendingUp"
      },
      {
        title: "Opens the Door to Wikipedia & Verification",
        description:
          "Both Wikipedia editors and social media verification desks require third-party news references. Our placements give you the exact foundation needed.",
        impactTag: "Required proof",
        iconType: "Award"
      },
      {
        title: "Own Your First Page on Google",
        description:
          "Fill page one of search results with accurate, positive stories about your work instead of leaving it to outdated profiles or competitors.",
        impactTag: "Search control",
        iconType: "ShieldCheck"
      }
    ],
    processSteps: [
      {
        step: "01",
        title: "Story Angle & Interview",
        duration: "Days 1–2",
        description:
          "We talk through your goals, company milestones, and point of view to choose the strongest angles for your target outlets."
      },
      {
        step: "02",
        title: "Writing & Your Approval",
        duration: "Days 3–5",
        description:
          "Our writers craft a readable, publication-ready feature and send the full draft to you for edits and sign-off."
      },
      {
        step: "03",
        title: "Editorial Placement",
        duration: "Days 6–12",
        description:
          "We coordinate directly with partner editors to schedule and finalize your feature."
      },
      {
        step: "04",
        title: "Live Links & Brand Kit",
        duration: "Days 12–14",
        description:
          "Your story publishes live. We send you direct links, index checks, and clean media logos for your site."
      }
    ],
    clientStats: [
      { label: "Articles Published", value: "1,200+", detail: "Business, tech, and national press" },
      { label: "Partner Outlets", value: "350+", detail: "Vetted global publications" },
      { label: "Placement Promise", value: "100%", detail: "Published as agreed or refunded" },
      { label: "Draft Approval", value: "Always", detail: "Nothing publishes without your yes" }
    ],
    specificFaqs: [
      {
        q: "Are placements actually guaranteed?",
        a: "Yes. Unlike retainer PR firms that only promise outreach, we agree on exact publications upfront. If an agreed placement does not go live, you receive a full refund."
      },
      {
        q: "Can I review the article before it is published?",
        a: "Always. You review and approve every word, quote, and link before anything is sent to the editor."
      },
      {
        q: "Do the articles stay online permanently?",
        a: "Yes. Features remain permanently archived in the publication's online catalog and indexed on Google."
      }
    ],
    guaranteeText:
      "100% Placement Guarantee: we publish in the exact outlets agreed upon, or we refund you in full.",
    whatsappPreset:
      "Hi Notorious Digital Media, I'd like to see your current list of press publications and packages."
  },

  "web-development": {
    id: "web-development",
    heroHeadline: "Clean, Fast Websites Built to Win Clients",
    heroSubheadline:
      "Your website is your strongest salesperson. We design and build crisp, mobile-ready sites and client portals using modern web technology—fast to load, clear to read, and structured to convert visitors into real inquiries.",
    urgentHook:
      "Most buyers decide whether they trust a business within seconds of opening its website. A slow or dated design quietly costs you deals you never hear about.",
    conversionPunch:
      "Get a sharp, responsive site tailored to your brand—engineered for speed, clear storytelling, and effortless mobile browsing.",
    deliverables: [
      "Custom visual design tailored to your brand—never a recycled template",
      "Modern React and Next.js build for fast loading on phones and desktops",
      "Clean on-page SEO, social preview cards, sitemap, and structured data",
      "Built-in inquiry, quote, or booking flows connected to email or WhatsApp",
      "Custom domain connection, HTTPS security, and fast global hosting setup",
      "Post-launch support and full ownership of your code"
    ],
    detailedBenefits: [
      {
        title: "Fast on Every Screen",
        description:
          "No bloated page builders or heavy plugins. We write clean, modern code so pages open almost instantly on both mobile data and desktop.",
        impactTag: "Under 1s load time",
        iconType: "Cpu"
      },
      {
        title: "Designed Around Real Inquiries",
        description:
          "Clear headlines, logical page flow, and focused buttons guide visitors straight to booking a call, requesting a quote, or messaging your team.",
        impactTag: "Built to convert",
        iconType: "TrendingUp"
      },
      {
        title: "Ready for Google From Day One",
        description:
          "Every page ships with clean headings, structured schema, fast Core Web Vitals, and crisp link previews whenever your URL is shared.",
        impactTag: "Strong SEO foundation",
        iconType: "Globe"
      },
      {
        title: "Reliable Security & 100% Ownership",
        description:
          "Protected with HTTPS, modern hosting, and clean code—and once launched, you own 100% of the website, domain, and source files.",
        impactTag: "You own everything",
        iconType: "ShieldCheck"
      }
    ],
    processSteps: [
      {
        step: "01",
        title: "Discovery & Page Plan",
        duration: "Days 1–3",
        description:
          "We clarify your audience, services, and goals, then map out a clean page structure and wireframes."
      },
      {
        step: "02",
        title: "Visual Design & Copy",
        duration: "Days 4–8",
        description:
          "We craft your typography, color palette, layout, and clear human copy so every section feels intentional and polished."
      },
      {
        step: "03",
        title: "Responsive Development",
        duration: "Days 9–18",
        description:
          "We build the full site in clean React and TypeScript with smooth animations, forms, and mobile responsiveness."
      },
      {
        step: "04",
        title: "Testing, SEO & Launch",
        duration: "Days 19–21",
        description:
          "We test across phones and browsers, connect your domain and SSL certificate, verify search indexing, and hand over full access."
      }
    ],
    clientStats: [
      { label: "Sites Launched", value: "85+", detail: "Agencies, founders, and brands" },
      { label: "Speed Score", value: "98/100", detail: "Average Lighthouse performance" },
      { label: "Delivery Time", value: "2–3 Weeks", detail: "From kickoff to live launch" },
      { label: "Ownership", value: "100%", detail: "Full code & domain handover" }
    ],
    specificFaqs: [
      {
        q: "What technology do you build websites with?",
        a: "We build with modern React, Next.js, TypeScript, and Tailwind CSS so your site stays fast, secure, and easy to extend without heavy WordPress plugin issues."
      },
      {
        q: "Do you handle domain connection and hosting?",
        a: "Yes. We connect your custom domain, set up HTTPS security, configure your sitemap, and make sure everything runs smoothly live."
      },
      {
        q: "Will my site work cleanly on phones and tablets?",
        a: "Yes. Every section, button, menu, and form is tested on mobile screens first so it feels natural on iOS, Android, tablets, and large monitors."
      },
      {
        q: "Do I own the website once it's finished?",
        a: "Completely. All source code, design files, and deployment accounts belong 100% to you."
      }
    ],
    guaranteeText:
      "Clear revision rounds included until the design, copy, and mobile experience match your expectations.",
    whatsappPreset:
      "Hi Notorious Digital Media, I'd like to discuss building or upgrading a website for my business."
  }
};
