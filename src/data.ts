import { Service } from "./types";

export const SERVICES_DATA: Service[] = [
  {
    id: "wikipedia",
    title: "Wikipedia Page Creation",
    tagline: "Publish and protect your official Wikipedia page",
    description:
      "We research, write, and submit neutral Wikipedia articles for founders, public figures, and companies—and look after existing pages so they stay accurate and live.",
    benefits: [
      "Helps trigger an official Google Knowledge Panel",
      "Written in clear, neutral encyclopedic language",
      "Full source review before a single word is drafted",
      "Includes round-the-clock protection for live pages"
    ],
    badge: "Wikipedia & Search",
    iconName: "Globe",
    featured: true,
    difficulty: "Custom Scope",
    avgTimeline: "1–2 Weeks",
    startingPrice: "Custom Quote",
    gradient: "from-blue-600 to-blue-500",
    glowColor: "rgba(37, 99, 235, 0.16)",
    fields: [
      {
        name: "brandName",
        label: "Your Name or Company Name",
        placeholder: "e.g., Jordan Patel, Northstar Studio",
        type: "text"
      },
      {
        name: "industry",
        label: "Industry or Field",
        placeholder: "e.g., Software, Real Estate, Music, Finance",
        type: "text"
      },
      {
        name: "sourcesCount",
        label: "Independent news articles published about you",
        placeholder: "Select an option",
        type: "select",
        options: [
          "None yet",
          "1 to 3 news articles",
          "4 to 8 news articles",
          "More than 8 news articles"
        ]
      },
      {
        name: "hasTrademark",
        label: "Do you hold a registered trademark?",
        placeholder: "Select an option",
        type: "select",
        options: [
          "Yes, registered trademark",
          "Application pending",
          "No trademark yet"
        ]
      },
      {
        name: "briefOutline",
        label: "Key milestones or background",
        placeholder: "Share your background, notable work, or existing Wikipedia page link if you need maintenance...",
        type: "textarea"
      }
    ]
  },
  {
    id: "instagram-unban",
    title: "Instagram Account Recovery",
    tagline: "Restore banned, disabled, or locked accounts",
    description:
      "We route your recovery case directly to human reviewers at Meta so you don't get stuck in automated appeal loops, backed by our 100% account recovery rate on accepted cases.",
    benefits: [
      "Direct human review instead of automated appeal forms",
      "100% account recovery rate across accepted cases",
      "Resolves false copyright, impersonation, and policy locks",
      "Full restoration of followers, posts, messages, and ad access"
    ],
    badge: "Account Recovery",
    iconName: "ShieldCheck",
    featured: true,
    difficulty: "100% Recovery Rate",
    avgTimeline: "1 Week",
    startingPrice: "Custom Quote",
    gradient: "from-rose-600 to-rose-500",
    glowColor: "rgba(225, 29, 72, 0.14)",
    fields: [
      {
        name: "username",
        label: "Instagram Username",
        placeholder: "e.g., @yourbrand",
        type: "text"
      },
      {
        name: "followers",
        label: "Approximate Follower Count",
        placeholder: "e.g., 45,000",
        type: "text"
      },
      {
        name: "banReason",
        label: "Reason shown for the suspension",
        placeholder: "Select an option",
        type: "select",
        options: [
          "Copyright or trademark notice",
          "Impersonation notice",
          "Community guidelines or terms notice",
          "Unusual activity or engagement notice",
          "Disabled without a clear reason"
        ]
      },
      {
        name: "dateBanned",
        label: "When was the account disabled?",
        placeholder: "e.g., 5 days ago",
        type: "text"
      },
      {
        name: "history",
        label: "Any previous appeals?",
        placeholder: "Let us know if you already appealed in the app or worked with another agency...",
        type: "textarea"
      }
    ]
  },
  {
    id: "username-claim",
    title: "Username Claims",
    tagline: "Secure inactive handles that match your brand",
    description:
      "Replace clunky handles with your exact brand name. We transfer long-inactive usernames on Instagram, X, TikTok, and YouTube directly to your existing account.",
    benefits: [
      "Keep all your current followers, posts, and messages",
      "Stop losing customers to abandoned lookalike pages",
      "Available for Instagram, X, TikTok, and YouTube",
      "Fast upfront check before you commit"
    ],
    badge: "Brand Handles",
    iconName: "AtSign",
    featured: true,
    difficulty: "High Success",
    avgTimeline: "1 Week",
    startingPrice: "Custom Quote",
    gradient: "from-sky-600 to-cyan-600",
    glowColor: "rgba(2, 132, 199, 0.14)",
    fields: [
      {
        name: "desiredUsername",
        label: "Username You Want",
        placeholder: "e.g., northstar (without the @)",
        type: "text"
      },
      {
        name: "platform",
        label: "Platform",
        placeholder: "Select a platform",
        type: "select",
        options: ["Instagram", "X (Twitter)", "TikTok", "YouTube"]
      },
      {
        name: "trademarkStatus",
        label: "Trademark Status",
        placeholder: "Select an option",
        type: "select",
        options: [
          "Yes, I own a registered trademark",
          "Trademark application is pending",
          "No registered trademark"
        ]
      },
      {
        name: "aboutClaim",
        label: "Notes on the target handle",
        placeholder: "e.g., 0 posts, no activity since 2019, blank profile picture...",
        type: "textarea"
      }
    ]
  },
  {
    id: "meta-verify",
    title: "Social Verification",
    tagline: "Earn the official blue checkmark on Instagram and Facebook",
    description:
      "We prepare your public profile, organize your press links, and submit a complete application through partner review channels for permanent verification.",
    benefits: [
      "Complete profile cleanup and press review before submission",
      "Submitted through direct agency partner channels",
      "Protects your audience from impersonators and fake pages",
      "No monthly subscription required for legacy verification"
    ],
    badge: "Verification",
    iconName: "BadgeCheck",
    featured: false,
    difficulty: "Guaranteed",
    avgTimeline: "2–5 Days",
    startingPrice: "Custom Quote",
    gradient: "from-blue-600 to-sky-500",
    glowColor: "rgba(14, 165, 233, 0.14)",
    fields: [
      {
        name: "handle",
        label: "Account Username",
        placeholder: "e.g., @yourbrand",
        type: "text"
      },
      {
        name: "category",
        label: "Account Type",
        placeholder: "Select an option",
        type: "select",
        options: [
          "Founder, Executive, or Public Figure",
          "Company or Startup",
          "Artist, Musician, or Creator",
          "Media Outlet or Publisher"
        ]
      },
      {
        name: "pressCount",
        label: "Existing press links (optional)",
        placeholder: "Paste links to up to 3 articles written about you or your company",
        type: "textarea"
      }
    ]
  },
  {
    id: "news-pr",
    title: "Press & Media Coverage",
    tagline: "Get featured in trusted business and national publications",
    description:
      "Our editorial team writes your story and places it in respected news outlets—strengthening what people find when they search your name on Google.",
    benefits: [
      "Guaranteed publication with full draft approval first",
      "Permanent articles in well-known business and tech media",
      "Builds the independent coverage needed for Wikipedia",
      "Improves first-page search results and buyer trust"
    ],
    badge: "Press & PR",
    iconName: "Newspaper",
    featured: false,
    difficulty: "Guaranteed",
    avgTimeline: "1–2 Weeks",
    startingPrice: "Custom Packages",
    gradient: "from-amber-600 to-amber-500",
    glowColor: "rgba(217, 119, 6, 0.14)",
    fields: [
      {
        name: "storyTheme",
        label: "What story or milestone would you like to share?",
        placeholder: "e.g., Company launch, funding news, founder profile, industry commentary...",
        type: "textarea"
      },
      {
        name: "targetedPubs",
        label: "Preferred Publications",
        placeholder: "e.g., Business magazines, technology blogs, national news...",
        type: "text"
      },
      {
        name: "timeline",
        label: "Target Timeframe",
        placeholder: "Select a timeframe",
        type: "select",
        options: ["Within 1–2 weeks", "Within 3–5 weeks", "Ongoing PR campaign"]
      }
    ]
  },
  {
    id: "web-development",
    title: "Custom Websites",
    tagline: "Fast, modern websites built to win clients",
    description:
      "We design and build clean, responsive websites and client portals for founders and companies—engineered for fast load times, clear messaging, and strong search visibility.",
    benefits: [
      "Responsive design tailored for desktop, tablet, and phone",
      "Clean code built for fast loading and search visibility",
      "Custom contact, booking, and quote flows that convert",
      "Full domain, security, and launch support included"
    ],
    badge: "Web Design",
    iconName: "Code2",
    featured: false,
    difficulty: "Custom Scope",
    avgTimeline: "2–4 Weeks",
    startingPrice: "Custom Quote",
    gradient: "from-emerald-600 to-teal-600",
    glowColor: "rgba(5, 150, 105, 0.14)",
    fields: [
      {
        name: "projectType",
        label: "What are you looking to build?",
        placeholder: "Select a project type",
        type: "select",
        options: [
          "Company or Agency Website",
          "Custom Web App or Client Portal",
          "Product Launch or Sales Page",
          "Online Storefront"
        ]
      },
      {
        name: "brandName",
        label: "Company or Brand Name",
        placeholder: "e.g., Northstar Capital",
        type: "text"
      },
      {
        name: "currentWebsite",
        label: "Current Website URL (if redesigning)",
        placeholder: "e.g., https://yourcompany.com",
        type: "text"
      },
      {
        name: "requirements",
        label: "Goals and key features",
        placeholder: "Tell us what your site needs to accomplish and any sites whose style you admire...",
        type: "textarea"
      },
      {
        name: "targetLaunch",
        label: "Desired Launch Window",
        placeholder: "Select a timeline",
        type: "select",
        options: ["Within 2 weeks", "3 to 6 weeks", "Flexible / planning ahead"]
      }
    ]
  }
];
