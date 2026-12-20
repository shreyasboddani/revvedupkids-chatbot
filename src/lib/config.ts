import {
  APPROVED_REVVED_UP_KIDS_HOSTS,
  canonicalizeRevvedUpKidsUrl,
  isApprovedWebsiteUrl,
} from "@/lib/security/source-url";

export const REVVED_UP_KIDS = {
  canonicalOrigin: "https://revvedupkids.org",
  allowedHosts: APPROVED_REVVED_UP_KIDS_HOSTS,
  contact: {
    phone: "678-526-3335",
    url: "https://revvedupkids.org/contact/",
  },
} as const;

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export interface RuntimeConfig {
  apiKey?: string;
  fileSearchStore?: string;
  model: string;
  siteUrl: string;
}

export function getRuntimeConfig(): RuntimeConfig {
  return {
    apiKey: process.env.GEMINI_API_KEY?.trim() || undefined,
    fileSearchStore:
      process.env.GEMINI_FILE_SEARCH_STORE?.trim() || undefined,
    model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    siteUrl:
      process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      "https://revvedupkids-chatbot.vercel.app",
  };
}

export { canonicalizeRevvedUpKidsUrl, isApprovedWebsiteUrl };
