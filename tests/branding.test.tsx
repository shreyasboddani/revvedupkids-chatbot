import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import {
  LearnAILogo,
  RevvedUpKidsLogo,
} from "@/components/branding/BrandLogos";
import { ChatPanel } from "@/components/chatbot/ChatPanel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    configurable: true,
    value: vi.fn(),
  });
});

function imageSource(image: HTMLImageElement): string {
  return `${image.getAttribute("src") || ""} ${image.getAttribute("srcset") || ""}`;
}

describe("product branding", () => {
  it("uses the supplied Revved Up Kids and LearnAI image assets", () => {
    render(
      <>
        <RevvedUpKidsLogo />
        <LearnAILogo />
      </>,
    );
    expect(
      imageSource(screen.getByAltText("Revved Up Kids") as HTMLImageElement),
    ).toContain("branding%2Frevvedupkids-logo.png");
    expect(
      imageSource(screen.getByAltText("LearnAI") as HTMLImageElement),
    ).toContain("branding%2Flearnai-logo.png");
  });

  it("opens the branded standalone chat from its lower-left launcher", () => {
    const { container } = render(<Home />);
    const sources = [...container.querySelectorAll("img")].map(imageSource);
    expect(
      sources.filter((source) => source.includes("revvedupkids-logo.png")).length,
    ).toBe(2);
    expect(screen.getByText("Chat prototype by LearnAI")).toBeDefined();
    const launcher = screen.getByRole("button", { name: "Open Revved Up Kids assistant" });
    expect(launcher.closest(".chat-widget-floating.chat-widget-bottom-left")).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(launcher);
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByRole("textbox")).toBeDefined();
  });

  it("copies the same WordPress footer snippet shown in the guide", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://revvedupkids-chatbot.vercel.app");
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<Home />);

    const snippet = '<script async src="https://revvedupkids-chatbot.vercel.app/widget-loader.js"></script>';
    expect(screen.getByLabelText("Revved Up Kids widget script").textContent).toBe(snippet);
    fireEvent.click(screen.getByRole("button", { name: "Copy widget code" }));

    expect(writeText).toHaveBeenCalledWith(snippet);
    await waitFor(() => expect(screen.getByText("Copied to clipboard.")).toBeDefined());
  });

  it("shows Revved Up Kids branding and the LearnAI mark inside the chat panel", () => {
    const { container } = render(
      <ChatPanel onMinimize={vi.fn()} onClose={vi.fn()} />,
    );
    const sources = [...container.querySelectorAll("img")].map(imageSource);
    expect(
      sources.some((source) => source.includes("revvedupkids-logo.png")),
    ).toBe(true);
    expect(
      sources.some((source) => source.includes("learnai-logo.png")),
    ).toBe(true);
  });
});
