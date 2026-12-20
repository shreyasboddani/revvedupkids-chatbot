import { describe, expect, it, vi } from "vitest";

import {
  askGroundedQuestion,
  featuredQuestion,
  interpretGroundedInteraction,
  parseModelReply,
  stripInlineCitationMarkers,
  trimToCompleteSentence,
} from "@/lib/gemini/chat";
import { REVVED_UP_KIDS } from "@/lib/config";
import { CHAT_UI_COPY } from "@/lib/chat/language";
import type { SourceManifestEntry } from "@/lib/knowledge/types";

const staffSource: SourceManifestEntry = {
  id: "office-hours",
  fileName: "manager_faq__office-hours.md",
  documentPath: "knowledge/generated/prepared/manager_faq__office-hours.md",
  title: "What are your office hours?",
  sourceType: "manager_faq",
  priority: 100,
};

function interaction(
  status: "answered" | "not_found" | "conflicting_information",
  withCitation = true,
  answer = "A supported answer.",
  citationId: string | string[] = "office-hours",
) {
  return {
    steps: [
      {
        type: "model_output",
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ status, answer }),
            annotations: withCitation
              ? (Array.isArray(citationId) ? citationId : [citationId]).map((id) => ({
                  type: "file_citation",
                  custom_metadata: { source_id: id },
                }))
              : [],
          },
        ],
      },
    ],
  };
}

describe("grounded interaction interpretation", () => {
  it("returns a supported answer with a mapped source", () => {
    const result = interpretGroundedInteraction(interaction("answered"), [
      staffSource,
    ]);
    expect(result.status).toBe("answered");
    expect(result.sources[0]?.sourceType).toBe("manager_faq");
  });

  it("never returns a third-party phone number found in retrieved material", () => {
    const outsidePhone = ["1", "800", "366", "2661"].join("-");
    const result = interpretGroundedInteraction(
      interaction(
        "answered",
        true,
        `Call the wildlife hotline at ${outsidePhone}.`,
      ),
      [staffSource],
    );

    expect(result.status).toBe("not_found");
    expect(result.answer).toContain(REVVED_UP_KIDS.contact.phone);
    expect(result.answer).not.toContain(outsidePhone);
  });

  it("allows Revved Up Kids's number when formatted with a country code", () => {
    const result = interpretGroundedInteraction(
      interaction("answered", true, "Call Revved Up Kids at +1 (678) 526-3335."),
      [staffSource],
    );

    expect(result.status).toBe("answered");
    expect(result.answer).toContain("+1 (678) 526-3335");
  });

  it("falls back when an answer has no mapped citation", () => {
    const result = interpretGroundedInteraction(
      interaction("answered", false),
      [staffSource],
    );
    expect(result.status).toBe("not_found");
    expect(result.contactRecommended).toBe(true);
    expect(result.answer).toContain("could not safely verify");
    expect(result.answer).not.toContain("available Revved Up Kids information");
  });

  it("reserves the lack-of-content wording for a confirmed not-found result", () => {
    const result = interpretGroundedInteraction(interaction("not_found"), [
      staffSource,
    ]);

    expect(result.status).toBe("not_found");
    expect(result.answer).toContain("available Revved Up Kids information");
  });

  it("localizes a confirmed not-found fallback without trusting model prose", () => {
    const result = interpretGroundedInteraction(
      interaction("not_found"),
      [staffSource],
      "es",
    );

    expect(result.status).toBe("not_found");
    expect(result.answer).toContain("No pude encontrar una respuesta confirmada");
    expect(result.answer).not.toContain("A supported answer");
  });

  it("does not describe malformed model output as missing knowledge", () => {
    const result = interpretGroundedInteraction(
      {
        steps: [
          {
            type: "model_output",
            content: [{ type: "text", text: "not valid JSON" }],
          },
        ],
      },
      [staffSource],
    );

    expect(result.status).toBe("not_found");
    expect(result.answer).toContain("could not safely verify");
    expect(result.answer).not.toContain("available Revved Up Kids information");
  });

  it("turns conflicting information into a contact fallback", () => {
    const result = interpretGroundedInteraction(
      interaction("conflicting_information"),
      [staffSource],
    );
    expect(result.status).toBe("conflicting_information");
    expect(result.contactRecommended).toBe(true);
  });

  it("uses a mocked Gemini interaction for a contextual follow-up", async () => {
    const client = {
      create: vi.fn().mockResolvedValue(interaction("answered")),
    };
    const result = await askGroundedQuestion(
      client,
      {
        message: "Who should I contact?",
        language: "auto",
        history: [
          {
            role: "user",
            content: "I registered my child for a Safety Sense session.",
          },
          {
            role: "assistant",
            content: "Revved Up Kids staff can help with a program registration question.",
          },
        ],
      },
      {
        model: "gemini-3.5-flash-lite",
        fileSearchStore: "fileSearchStores/test",
        manifest: [staffSource],
      },
    );
    expect(result.status).toBe("answered");
    expect(client.create).toHaveBeenCalledWith(
      expect.objectContaining({
        store: false,
        input: expect.arrayContaining([
          expect.objectContaining({ type: "model_output" }),
          expect.objectContaining({ type: "user_input" }),
        ]),
      }),
    );
  });

  it("retries an ungrounded follow-up once without history", async () => {
    const client = {
      create: vi
        .fn()
        .mockResolvedValueOnce(interaction("answered", false, "Uncited answer."))
        .mockResolvedValueOnce(
          interaction(
            "answered",
            true,
            "The office lists training on Saturdays.",
          ),
        ),
    };
    const result = await askGroundedQuestion(
      client,
      {
        message: "What about Saturday?",
        language: "auto",
        history: [
          {
            role: "user",
            content: "When do Revved Up Kids classes run?",
          },
          { role: "assistant", content: "Classes are allowed on Sundays only." },
        ],
      },
      {
        model: "gemini-3.5-flash-lite",
        fileSearchStore: "fileSearchStores/test",
        manifest: [staffSource],
      },
    );

    expect(result.status).toBe("answered");
    expect(result.answer).toContain("Saturdays");
    expect(client.create).toHaveBeenCalledTimes(2);
    expect(client.create.mock.calls[0]?.[0].input.at(-1)?.content[0]?.text).toBe(
      "when do revved up kids classes run on saturday?",
    );
    expect(client.create.mock.calls[1]?.[0].input).toEqual([
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text: "when do revved up kids classes run on saturday?",
          },
        ],
      },
    ]);
  });

  it("retries the bilingual suggested questions", async () => {
    for (const language of ["en", "es"] as const) {
      for (const action of CHAT_UI_COPY[language].quickActions) {
        const shouldRetry = featuredQuestion(action.question) !== undefined;
        const client = {
          create: vi.fn().mockResolvedValue(interaction("not_found")),
        };
        await askGroundedQuestion(
          client,
          { message: action.question, language, history: [] },
          {
            model: "gemini-3.5-flash-lite",
            fileSearchStore: "fileSearchStores/test",
            manifest: [staffSource],
          },
        );

        expect(client.create, `${language}: ${action.label}`).toHaveBeenCalledTimes(
          shouldRetry ? 2 : 1,
        );
        if (shouldRetry) {
          const focusedQuery = client.create.mock.calls[1]?.[0].input[0];
          expect(focusedQuery?.type, `${language}: ${action.label}`).toBe("user_input");
          expect(focusedQuery?.content[0]?.text, `${language}: ${action.label}`).toMatch(/Revved Up Kids/);
        }
      }
    }
  });

  it("retries a preset with an unrelated citation and accepts a matching program page", async () => {
    const childrenSource: SourceManifestEntry = {
      ...staffSource,
      id: "web-programs-children",
      url: "https://revvedupkids.org/programs/children",
      sourceType: "official_website",
    };
    const client = {
      create: vi.fn()
        .mockResolvedValueOnce(interaction("answered"))
        .mockResolvedValueOnce(interaction("answered", true, "Safety Sense is for ages 6 to 11.", childrenSource.id)),
    };
    const result = await askGroundedQuestion(
      client,
      { message: CHAT_UI_COPY.en.quickActions[0].question, history: [], language: "en" },
      { model: "gemini-3.5-flash-lite", fileSearchStore: "fileSearchStores/test", manifest: [staffSource, childrenSource] },
    );
    expect(client.create).toHaveBeenCalledTimes(2);
    expect(result.status).toBe("answered");
    expect(result.sources[0]?.url).toBe(childrenSource.url);
  });

  it("gives the events preset a current-calendar answer when searches cannot confirm a date", async () => {
    const eventsSource: SourceManifestEntry = {
      id: "events-guide",
      fileName: "official_reference__events-guide.md",
      documentPath: "knowledge/generated/prepared/official_reference__events-guide.md",
      title: "Finding Current Revved Up Kids Events and Programs",
      url: "https://revvedupkids.org/events",
      sourceType: "official_reference",
      priority: 90,
    };
    const client = {
      create: vi.fn().mockResolvedValue(interaction("not_found")),
    };
    const result = await askGroundedQuestion(
      client,
      {
        message: CHAT_UI_COPY.es.quickActions[4].question,
        history: [],
        language: "es",
      },
      {
        model: "gemini-3.5-flash-lite",
        fileSearchStore: "fileSearchStores/test",
        manifest: [eventsSource],
      },
    );

    expect(result.status).toBe("not_found");
    expect(result.answer).toContain("Consulta el calendario de Revved Up Kids");
    expect(result.sources[0]?.url).toBe("https://revvedupkids.org/events");
    expect(result.contactRecommended).toBe(false);
    expect(client.create).toHaveBeenCalledTimes(2);
  });

});

describe("plain-text model replies", () => {
  function plain(text: string, withCitation = true) {
    return {
      steps: [
        {
          type: "model_output",
          content: [
            {
              type: "text" as const,
              text,
              annotations: withCitation
                ? [{ type: "file_citation", file_name: staffSource.fileName }]
                : [],
            },
          ],
        },
      ],
    };
  }

  it("answers from an unmarked plain-text reply with citations", () => {
    const result = interpretGroundedInteraction(
      plain("We are open Wednesday through Saturday."),
      [staffSource],
    );
    expect(result.status).toBe("answered");
    expect(result.answer).toBe("We are open Wednesday through Saturday.");
    expect(result.sources[0]?.id).toBe("office-hours");
  });

  it("maps the [NOT_FOUND] and [CONFLICT] markers to their statuses", () => {
    expect(parseModelReply("[NOT_FOUND] No confirmed answer.")).toEqual({
      status: "not_found",
      answer: "No confirmed answer.",
    });
    expect(parseModelReply("  [conflict]\nSources disagree.")).toEqual({
      status: "conflicting_information",
      answer: "Sources disagree.",
    });
    const result = interpretGroundedInteraction(
      plain("[NOT_FOUND] No confirmed answer."),
      [staffSource],
    );
    expect(result.status).toBe("not_found");
    expect(result.answer).toContain(REVVED_UP_KIDS.contact.phone);
  });

  it("still accepts the legacy JSON envelope", () => {
    expect(parseModelReply('{"status":"answered","answer":"Hi."}')).toEqual({
      status: "answered",
      answer: "Hi.",
    });
  });

  it("does not trust an uncited plain-text answer", () => {
    const result = interpretGroundedInteraction(
      plain("We are open every day.", false),
      [staffSource],
    );
    expect(result.status).toBe("not_found");
    expect(result.sources.some((source) => source.id === "office-hours")).toBe(false);
  });

  it("rejects empty replies", () => {
    expect(parseModelReply("   ")).toBeUndefined();
  });
});

describe("reply cleanup", () => {
  it("removes inline chunk citation markers, including a dangling one", () => {
    expect(stripInlineCitationMarkers("Trails open at 7 AM [1.1, 1.4]. Dogs are allowed [2]."))
      .toBe("Trails open at 7 AM. Dogs are allowed.");
    expect(stripInlineCitationMarkers("Leashed dogs are welcome [1.1, 1.4"))
      .toBe("Leashed dogs are welcome");
    expect(stripInlineCitationMarkers("Admission is $10 per person.")).toBe("Admission is $10 per person.");
  });

  it("trims a token-capped reply back to the last complete sentence or line", () => {
    expect(trimToCompleteSentence("Trails open daily. The center is open Wednesday. *(Note: This"))
      .toBe("Trails open daily. The center is open Wednesday.");
    expect(trimToCompleteSentence("Trails:\n* Geiger Trail: 0.4 miles\n* Ed Dodd Loop: 0.64 mi\n* Bridge"))
      .toBe("Trails:\n* Geiger Trail: 0.4 miles\n* Ed Dodd Loop: 0.64 mi");
    expect(trimToCompleteSentence("No boundary here at all")).toBe("No boundary here at all");
  });

  it("trims only when Gemini reports the reply as incomplete", () => {
    const cut = {
      status: "incomplete",
      steps: [{ type: "model_output", content: [{ type: "text" as const,
        text: "We are open Wednesday through Saturday. Closed Sunday–",
        annotations: [{ type: "file_citation", file_name: staffSource.fileName }] }] }],
    };
    expect(interpretGroundedInteraction(cut, [staffSource]).answer).toBe("We are open Wednesday through Saturday.");
    expect(interpretGroundedInteraction({ ...cut, status: "completed" }, [staffSource]).answer)
      .toBe("We are open Wednesday through Saturday. Closed Sunday–");
  });
});
