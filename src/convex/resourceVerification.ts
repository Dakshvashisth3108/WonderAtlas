"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";

interface VerificationResult {
  url: string;
  isValid: boolean;
  relevanceScore: number;
  title: string;
  verified_date: string;
  reason?: string;
}

const NICHE_KEYWORDS: Record<string, { primary: string[]; secondary: string[]; exclude: string[] }> = {
  "astrophotography": {
    primary: ["astrophotography", "star trail", "night sky", "long exposure"],
    secondary: ["RAW editing", "hiking", "photography"],
    exclude: ["portrait", "studio", "indoor"]
  },
  "generative art": {
    primary: ["generative", "algorithm", "creative coding", "art"],
    secondary: ["processing", "p5.js", "visualization"],
    exclude: ["commercial", "advertising"]
  },
  "biohacking": {
    primary: ["biohacking", "biology", "DIY", "experiment"],
    secondary: ["genetics", "lab", "science"],
    exclude: ["medical", "pharmaceutical"]
  }
};

function calculateRelevanceScore(
  title: string,
  description: string,
  niche: string,
  keywords: string[]
): number {
  const content = `${title} ${description}`.toLowerCase();
  let score = 0;

  const nicheKeywords = NICHE_KEYWORDS[niche.toLowerCase()] || {
    primary: keywords,
    secondary: [],
    exclude: []
  };

  // Check primary keywords (40 points each)
  nicheKeywords.primary.forEach(keyword => {
    if (content.includes(keyword.toLowerCase())) score += 40;
  });

  // Check secondary keywords (20 points each)
  nicheKeywords.secondary.forEach(keyword => {
    if (content.includes(keyword.toLowerCase())) score += 20;
  });

  // Check for excluded keywords (penalty)
  nicheKeywords.exclude.forEach(keyword => {
    if (content.includes(keyword.toLowerCase())) score -= 30;
  });

  // Normalize to 0-100
  return Math.max(0, Math.min(100, score));
}

async function verifyUrl(url: string): Promise<{ isValid: boolean; title: string; description: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, {
        method: "HEAD",
        redirect: "follow",
        signal: controller.signal,
      }).catch(() => fetch(url, { signal: controller.signal }));

      if (!response.ok) {
        return { isValid: false, title: "", description: "" };
      }

      // For valid URLs, try to get metadata
      const htmlResponse = await fetch(url, { signal: controller.signal });
      const html = await htmlResponse.text();

      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);

      const title = titleMatch ? titleMatch[1] : "";
      const description = descMatch ? descMatch[1] : "";

      return { isValid: true, title, description };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    return { isValid: false, title: "", description: "" };
  }
}

export const verifyResource = action({
  args: {
    url: v.string(),
    title: v.string(),
    description: v.string(),
    niche: v.string(),
    keywords: v.array(v.string()),
  },
  handler: async (ctx, args): Promise<VerificationResult> => {
    const { isValid, title: pageTitle, description: pageDesc } = await verifyUrl(args.url);

    if (!isValid) {
      return {
        url: args.url,
        isValid: false,
        relevanceScore: 0,
        title: args.title,
        verified_date: new Date().toISOString().split("T")[0],
        reason: "URL verification failed or resource unavailable",
      };
    }

    const relevanceScore = calculateRelevanceScore(
      pageTitle || args.title,
      pageDesc || args.description,
      args.niche,
      args.keywords
    );

    return {
      url: args.url,
      isValid: true,
      relevanceScore,
      title: args.title,
      verified_date: new Date().toISOString().split("T")[0],
    };
  },
});

export const verifyResources = action({
  args: {
    resources: v.array(v.object({
      type: v.string(),
      title: v.string(),
      url: v.string(),
      description: v.string(),
    })),
    niche: v.string(),
    keywords: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const verifiedResources = await Promise.all(
      args.resources.map(async (resource) => {
        const { isValid, title: pageTitle, description: pageDesc } = await verifyUrl(resource.url);

        if (!isValid) {
          return {
            url: resource.url,
            isValid: false,
            relevanceScore: 0,
            title: resource.title,
            verified_date: new Date().toISOString().split("T")[0],
            reason: "URL verification failed or resource unavailable",
          };
        }

        const relevanceScore = calculateRelevanceScore(
          pageTitle || resource.title,
          pageDesc || resource.description,
          args.niche,
          args.keywords
        );

        return {
          url: resource.url,
          isValid: true,
          relevanceScore,
          title: resource.title,
          verified_date: new Date().toISOString().split("T")[0],
        };
      })
    );

    // Filter resources: main resources need 80+, complementary need 70+
    return verifiedResources.filter(resource => {
      if (!resource.isValid) return false;
      const threshold = resource.title.includes("course") || resource.title.includes("tutorial") ? 80 : 70;
      return resource.relevanceScore >= threshold;
    });
  },
});
