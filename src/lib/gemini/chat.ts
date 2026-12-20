import { z } from "zod";

import { MAX_ASSISTANT_ANSWER_LENGTH } from "@/lib/chat/limits";
import {
  contactFallback,
  sourceVerificationFallback,
} from "@/lib/contact-fallback";
import { REVVED_UP_KIDS } from "@/lib/config";
import { resolveFileCitations } from "@/lib/gemini/citations";
import type { FileCitationAnnotation } from "@/lib/gemini/citations";
import {
  buildInteractionInput,
  buildSystemInstruction,
} from "@/lib/gemini/prompts";
import { containsNonOrganizationPhoneNumber } from "@/lib/security/phone-numbers";
import type {
  ChatSource,
  ChatResponse,
  SourceManifestEntry,
} from "@/lib/knowledge/types";
import type { ChatRequest } from "@/lib/security/input-validation";
import { CHAT_UI_COPY, type ChatLanguagePreference } from "@/lib/chat/language";
import { focusConversationalQuery } from "@/lib/chat/local-response";

const modelPayloadSchema = z.object({
  status: z.enum(["answered", "not_found", "conflicting_information"]),
  answer: z.string().trim().min(1).max(MAX_ASSISTANT_ANSWER_LENGTH),
});

// Headroom over the prompt's word targets: bullets, bold text, and citation
// handling consume tokens, and the old 224/384 caps cut live answers off
// mid-sentence. Answer length is governed by the prompt, not these caps.
const SIMPLE_RESPONSE_TOKEN_LIMIT = 512;
const COMPLEX_RESPONSE_TOKEN_LIMIT = 768;
const SIMPLE_RETRIEVAL_RESULT_LIMIT = 4;
const FOLLOW_UP_RETRIEVAL_RESULT_LIMIT = 5;
const COMPLEX_RETRIEVAL_RESULT_LIMIT = 7;
function normalizeForMatching(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/\s+/g, " ").trim();
}

const QUICK_ACTION_TOPICS = new Map(
  (["en", "es"] as const).flatMap((language) =>
    CHAT_UI_COPY[language].quickActions.map((action) =>
      [normalizeForMatching(action.question), action.topic] as const,
    ),
  ),
);

export function featuredQuestion(message: string) {
  return QUICK_ACTION_TOPICS.get(normalizeForMatching(message));
}

export function isQuickActionQuestion(message: string): boolean {
  return featuredQuestion(message) !== undefined;
}

function isComplexRequest(request: ChatRequest): boolean {
  const wordCount = request.message.trim().split(/\s+/).filter(Boolean).length;
  return (
    request.message.length > 140 ||
    wordCount > 22 ||
    request.message.includes("\n") ||
    (request.message.match(/\?/g)?.length ?? 0) > 1
  );
}

export function responseTokenLimit(request: ChatRequest): number {
  return isComplexRequest(request) || isQuickActionQuestion(request.message)
    ? COMPLEX_RESPONSE_TOKEN_LIMIT
    : SIMPLE_RESPONSE_TOKEN_LIMIT;
}

export function retrievalResultLimit(request: ChatRequest): number {
  if (isComplexRequest(request) || isQuickActionQuestion(request.message)) {
    return COMPLEX_RETRIEVAL_RESULT_LIMIT;
  }
  return request.history.length > 0
    ? FOLLOW_UP_RETRIEVAL_RESULT_LIMIT
    : SIMPLE_RETRIEVAL_RESULT_LIMIT;
}

interface TextBlock {
  type: "text";
  text: string;
  annotations?: FileCitationAnnotation[];
}

interface InteractionStep {
  type: string;
  content?: TextBlock[];
}

export interface GroundedInteraction {
  status?: string;
  steps: InteractionStep[];
}

export interface GroundedInteractionClient {
  create(params: {
    model: string;
    input: ReturnType<typeof buildInteractionInput>;
    system_instruction: string;
    store: false;
    tools: Array<{
      type: "file_search";
      file_search_store_names: string[];
      top_k: number;
    }>;
    generation_config: {
      max_output_tokens: number;
      thinking_level: "minimal";
    };
  }): Promise<GroundedInteraction>;
}

export function buildGroundedInteractionParams(
  request: ChatRequest,
  model: string,
  fileSearchStore: string,
  currentDate?: string,
) {
  return {
    model,
    input: buildInteractionInput(request),
    system_instruction: buildSystemInstruction(currentDate, request.language),
    store: false as const,
    generation_config: {
      max_output_tokens: responseTokenLimit(request),
      thinking_level: "minimal" as const,
    },
    tools: [
      {
        type: "file_search" as const,
        file_search_store_names: [fileSearchStore],
        top_k: retrievalResultLimit(request),
      },
    ],
    // Deliberately no JSON response_format: Gemini File Search returns no
    // citation annotations when a structured-output schema is requested on
    // multi-part questions, which made every correct answer look unverifiable.
    // Plain text keeps the annotations; see parseModelReply for the markers.
  };
}

type ModelReply = z.infer<typeof modelPayloadSchema>;

// Plain-text File Search replies can carry bracketed chunk references such as
// "[1.1, 1.4]". Citations are shown from annotations, so drop them (including
// a dangling one left by a token cutoff).
export function stripInlineCitationMarkers(text: string): string {
  return text
    .replace(/\s*\[\d+(?:\.\d+)*(?:\s*,\s*\d+(?:\.\d+)*)*\s*,?\s*(?:\]|$)/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

// When Gemini hits the output-token cap the reply stops mid-sentence. Cut it
// back to the last complete sentence or bullet line so visitors never see a
// fragment; keep the text as-is if that would discard most of it.
export function trimToCompleteSentence(text: string): string {
  const trimmed = text.trim();
  let cut = -1;
  for (const match of trimmed.matchAll(/[.!?](?:\*\*|\*|\)|")*(?=\s|$)/g)) {
    cut = (match.index ?? 0) + match[0].length;
  }
  // A line before a later line break is complete even without punctuation
  // (common for bullet lists).
  cut = Math.max(cut, trimmed.lastIndexOf("\n"));
  if (cut < trimmed.length * 0.4) return trimmed;
  return trimmed.slice(0, cut).trim();
}

const REPLY_MARKER = /^\s*\[(NOT_FOUND|CONFLICT)\]\s*/i;

// Accepts the plain-text reply protocol ("[NOT_FOUND] ...", "[CONFLICT] ...",
// or an unmarked answer) and, for compatibility, the older JSON envelope.
export function parseModelReply(text: string): ModelReply | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("{")) {
    try {
      return modelPayloadSchema.parse(JSON.parse(trimmed));
    } catch {
      // Fall through and treat it as plain text.
    }
  }

  const marker = REPLY_MARKER.exec(trimmed);
  const body = stripInlineCitationMarkers(
    marker ? trimmed.slice(marker[0].length) : trimmed,
  );
  const status = marker
    ? marker[1].toUpperCase() === "NOT_FOUND"
      ? "not_found"
      : "conflicting_information"
    : "answered";
  const parsed = modelPayloadSchema.safeParse({
    status,
    answer: body || trimmed,
  });
  return parsed.success ? parsed.data : undefined;
}

export function interpretGroundedInteraction(
  interaction: GroundedInteraction,
  manifest: SourceManifestEntry[],
  language: ChatLanguagePreference = "auto",
): ChatResponse {
  const textBlocks = interaction.steps.flatMap((step) =>
    step.type === "model_output" ? (step.content ?? []) : [],
  );
  const text = textBlocks.map((block) => block.text).join("").trim();
  const annotations = textBlocks.flatMap((block) => block.annotations ?? []);
  const sources = resolveFileCitations(annotations, manifest);

  const reply = parseModelReply(text);
  if (!reply) return sourceVerificationFallback(undefined, language);
  const parsed =
    interaction.status === "incomplete"
      ? { ...reply, answer: trimToCompleteSentence(reply.answer) }
      : reply;

  if (parsed.status === "conflicting_information") {
    return contactFallback(
      "conflicting_information",
      sources,
      language,
    );
  }
  if (parsed.status === "not_found") {
    return contactFallback("not_found", undefined, language);
  }
  if (sources.length === 0) {
    return sourceVerificationFallback(undefined, language);
  }
  if (containsNonOrganizationPhoneNumber(parsed.answer)) {
    return sourceVerificationFallback(sources, language);
  }

  return {
    status: "answered",
    answer: parsed.answer,
    sources,
    contactRecommended: false,
  };
}

const FEATURED_SOURCE_PATHS = {
  children: /^\/programs\/children$/,
  teens: /^\/programs\/teens$/,
  online: /^\/programs\/(?:online-safety-training-classes-lcp|children|teens|virtual)$/,
  schools: /^\/(?:contact|programs\/(?:organizations|children|teens))$/,
  events: /^\/(?:events(?:\/(?:shamrock|safety-day))?|event\/[^/]+)$/,
  parents: /^\/programs\/parents$/,
};

function hasFeaturedSource(
  topic: keyof typeof FEATURED_SOURCE_PATHS,
  response: ChatResponse,
): boolean {
  return response.sources.some((source) =>
    source.url && FEATURED_SOURCE_PATHS[topic].test(new URL(source.url).pathname.replace(/\/$/, "")),
  );
}

function eventsCalendarFallback(
  manifest: SourceManifestEntry[],
  language: ChatLanguagePreference,
): ChatResponse {
  const entry = manifest.find((source) => source.url === `${REVVED_UP_KIDS.canonicalOrigin}/events`);
  if (!entry?.url) return sourceVerificationFallback(undefined, language);
  const source: ChatSource = {
    id: entry.id,
    title: entry.title,
    url: entry.url,
    sourceType: entry.sourceType,
  };
  return {
    status: "not_found",
    answer: language === "es"
      ? "Consulta el calendario de Revved Up Kids para ver las clases y eventos públicos disponibles."
      : "Check the Revved Up Kids calendar for current public classes and events.",
    sources: [source],
    contactRecommended: false,
  };
}

export async function askGroundedQuestion(
  client: GroundedInteractionClient,
  request: ChatRequest,
  options: {
    model: string;
    fileSearchStore: string;
    manifest: SourceManifestEntry[];
  },
): Promise<ChatResponse> {
  const groundedRequest: ChatRequest = {
    ...request,
    message: focusConversationalQuery(request.message, request.history),
  };
  const ask = async (query: ChatRequest) => interpretGroundedInteraction(
    await client.create(buildGroundedInteractionParams(query, options.model, options.fileSearchStore)),
    options.manifest,
    request.language,
  );
  const category = request.history.length === 0 ? featuredQuestion(request.message) : undefined;
  const response = await ask(groundedRequest);
  const needsRetry = (result: ChatResponse) => result.status === "not_found" ||
    (result.status === "answered" && category !== undefined && !hasFeaturedSource(category, result));
  if (!needsRetry(response)) return response;

  if (request.history.length > 0 || category) {
    // A second turn without history requires fresh File Search citations.
    // Preserve the exact question for a first-turn retry.
    try {
      const retry = await ask({
        ...groundedRequest,
        history: [],
        message: request.history.length
          ? groundedRequest.message
          : `Search the official Revved Up Kids website to answer: ${request.message}`,
      });
      if (!needsRetry(retry)) return retry;
    } catch {
      // Keep the original fallback if the second search is unavailable.
    }
  }

  if (category === "events") {
    return eventsCalendarFallback(options.manifest, request.language);
  }
  return response.status === "answered"
    ? sourceVerificationFallback(undefined, request.language)
    : response;
}
