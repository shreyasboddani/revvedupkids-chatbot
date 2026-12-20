import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

import {
  extractWebsiteSource,
  isAllowedByRobots,
  describeError,
  isCrawlableUrl,
  isRetryableStatus,
  parseApprovedRemovalUrls,
  parseRetryAfterMs,
  parseRobotsTxt,
  summarizeFailureReasons,
} from "../scripts/crawl-website";
import {
  containsNonOrganizationPhoneNumber,
  redactNonOrganizationPhoneNumbers,
} from "@/lib/security/phone-numbers";

import { isValidWidgetUrl } from "@/lib/widget/url-validation";
import { parseEmbedPresentation } from "@/lib/widget/presentation";

describe("widget and crawler boundaries", () => {
  it("keeps indexed contact numbers limited to Revved Up Kids's official number", () => {
    const outsidePhone = ["1", "800", "366", "2661"].join("-");
    expect(containsNonOrganizationPhoneNumber("Call Revved Up Kids at 678-526-3335.")).toBe(
      false,
    );
    expect(containsNonOrganizationPhoneNumber(`Wildlife hotline: ${outsidePhone}`)).toBe(
      true,
    );
    expect(redactNonOrganizationPhoneNumbers(`Wildlife hotline: ${outsidePhone}`)).toBe(
      "Wildlife hotline: [phone number omitted]",
    );
  });

  it("redacts outside phone numbers from the daily crawl before indexing", () => {
    const outsidePhone = ["1", "800", "366", "2661"].join("-");
    const source = extractWebsiteSource(
      `<html><head><title>Wildlife advice</title></head><body><main><h1>Wildlife advice at Revved Up Kids</h1><p>For additional help with injured wildlife, contact the hotline at ${outsidePhone}. Revved Up Kids can provide confirmed visitor information and conservation guidance.</p></main></body></html>`,
      "https://revvedupkids.org/resources",
      "2026-09-22T00:00:00.000Z",
    );

    expect(source?.text).toContain("[phone number omitted]");
    expect(containsNonOrganizationPhoneNumber(source?.text ?? "")).toBe(false);
  });

  it("validates widget URLs and requires HTTPS outside localhost", () => {
    expect(isValidWidgetUrl("https://revvedupkids-chatbot.vercel.app/embed")).toBe(
      true,
    );
    expect(isValidWidgetUrl("http://localhost:3000/embed")).toBe(true);
    expect(isValidWidgetUrl("http://example.com/embed")).toBe(false);
    expect(isValidWidgetUrl("javascript:alert(1)")).toBe(false);
  });

  it("constrains embed options to an allowlist", () => {
    expect(
      parseEmbedPresentation({
        theme: "url(javascript:bad)",
        launcher: "anything",
        position: "center",
      }),
    ).toEqual({
      theme: "light",
      launcherVisible: false,
      position: "bottom-left",
    });
  });

  it("uses the local Revved Up Kids logo in the framework-independent launcher", () => {
    const loader = readFileSync("public/widget-loader.js", "utf8");
    expect(loader).toContain("/branding/revvedupkids-logo.png");
    expect(loader).toContain('logoImage.alt = ""');
    expect(loader).toContain("chatbotUrl.origin !== scriptUrl.origin");
    expect(loader).toContain('resizeButton.addEventListener("pointerdown"');
    expect(loader).toContain('resizeButton.addEventListener("keydown"');
    expect(loader).toContain(".el-resize{display:none}");
    expect(loader).toContain('script.getAttribute("data-prompt")');
    expect(loader).toContain('script.getAttribute("data-prompt-text")');
    expect(loader).toContain('iframe.loading = "eager"');
    expect(loader).toContain("Loading Revved Up Kids assistant");
    expect(loader).toContain('panel.setAttribute("data-ready", "true")');
    expect(loader).toContain('"revvedupkids-chatbot:close"');
    expect(loader).toContain("event.source !== iframe.contentWindow");
    expect(loader).toContain("event.origin !== chatbotUrl.origin");
    expect(loader).toContain("revvedupkids-chatbot-nudge-seen");
    expect(loader).toContain("nudgeText.textContent = promptText");
    expect(loader).toContain('nudgeAction.addEventListener("click"');
    expect(loader).toContain('nudgeClose.addEventListener("click"');
  });

  it("keeps the crawler on public Revved Up Kids HTML routes", () => {
    expect(
      isCrawlableUrl("https://revvedupkids.org/programs/children/?utm_source=x"),
    ).toBe(true);
    expect(isCrawlableUrl("https://revvedupkids.org/wp-admin/")).toBe(false);
    expect(isCrawlableUrl("https://example.com/visit/hiking-trails")).toBe(
      false,
    );
    expect(isCrawlableUrl("https://revvedupkids.org/brochure.pdf")).toBe(false);
  });

  it("honors robots allow rules over shorter disallow rules", () => {
    const rules = parseRobotsTxt(
      "User-agent: *\nDisallow: /private\nAllow: /private/public\n",
    );
    expect(
      isAllowedByRobots("https://revvedupkids.org/private/page", rules),
    ).toBe(false);
    expect(
      isAllowedByRobots("https://revvedupkids.org/private/public/info", rules),
    ).toBe(true);
  });

  it("excludes private events and gated video pages", () => {
    expect(isCrawlableUrl("https://revvedupkids.org/event/public-example/")).toBe(true);
    expect(isCrawlableUrl("https://revvedupkids.org/event/private-example/")).toBe(false);
    expect(isCrawlableUrl("https://revvedupkids.org/programs/video/rukkids-terms/")).toBe(false);
  });

  it("rejects malformed and duplicate removal approvals", () => {
    expect(() => parseApprovedRemovalUrls({ canonicalUrls: "not-an-array" })).toThrow(
      "canonicalUrls array",
    );
    expect(() =>
      parseApprovedRemovalUrls({
        canonicalUrls: [
          "https://revvedupkids.org/contact",
          "https://revvedupkids.org/contact/",
        ],
      }),
    ).toThrow("Duplicate approved removal");
  });
});

describe("crawler retry policy", () => {
  it("retries rate limiting, transient blocking, and server errors only", () => {
    for (const status of [403, 408, 429, 500, 502, 503]) {
      expect(isRetryableStatus(status)).toBe(true);
    }
    for (const status of [200, 301, 404, 410]) {
      expect(isRetryableStatus(status)).toBe(false);
    }
  });

  it("parses Retry-After seconds and dates", () => {
    expect(parseRetryAfterMs(null)).toBeUndefined();
    expect(parseRetryAfterMs("5")).toBe(5000);
    expect(parseRetryAfterMs("not a date")).toBeUndefined();
    const future = new Date(Date.now() + 10_000).toUTCString();
    expect(parseRetryAfterMs(future)).toBeGreaterThan(0);
  });
});

describe("crawler failure reporting", () => {
  it("groups failed pages by reason, most common first", () => {
    expect(
      summarizeFailureReasons([
        { url: "https://revvedupkids.org/a/", reason: "HTTP 403" },
        { url: "https://revvedupkids.org/b/", reason: "HTTP 429" },
        { url: "https://revvedupkids.org/c/", reason: "HTTP 403" },
      ]),
    ).toEqual([
      { reason: "HTTP 403", count: 2 },
      { reason: "HTTP 429", count: 1 },
    ]);
  });

  it("includes the network cause behind a failed fetch", () => {
    const cause = Object.assign(new Error("socket hang up"), { code: "ECONNRESET" });
    expect(describeError(new TypeError("fetch failed", { cause }))).toBe(
      "fetch failed (ECONNRESET: socket hang up)",
    );
    const abort = Object.assign(new Error("aborted"), { name: "AbortError" });
    expect(describeError(abort)).toMatch(/^Timed out after/);
  });
});
