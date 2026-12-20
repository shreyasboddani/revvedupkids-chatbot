import type { ChatLanguagePreference } from "@/lib/chat/language";
import { REVVED_UP_KIDS } from "@/lib/config";
import type { ChatResponse } from "@/lib/knowledge/types";

const DISCLOSURE =
  /\b(?:i(?: am|'m) (?:in (?:immediate )?danger|being (?:abused|threatened|trafficked))|(?:someone|he|she|they) (?:is |are |has been )?(?:hurt(?:ing)?|abus(?:ing|ed)|threaten(?:ing|ed)|stalk(?:ing|ed)) me|my (?:child|kid|daughter|son) (?:is being|was|has been) (?:abused|assaulted|trafficked))\b|\b(?:estoy en peligro|alguien me (?:lastimó|está amenazando|está haciendo daño)|(?:mi hij[oa]) (?:sufrió abuso|está siendo maltratad[oa]))\b/i;

export function personalSafetyResponse(
  message: string,
  language: ChatLanguagePreference,
): ChatResponse | undefined {
  const disclosure = message.normalize("NFKC").replace(/’/g, "'").match(DISCLOSURE);
  if (!disclosure) return undefined;
  const spanish = language === "es" || (language === "auto" && /^(?:estoy|alguien|mi )/i.test(disclosure[0]));
  return {
    status: "sensitive_information",
    answer: spanish
      ? "Si hay peligro inmediato, llama a los servicios de emergencia de tu localidad. Si eres menor, díselo a un adulto de confianza. Puedes consultar los recursos de Revved Up Kids para encontrar ayuda. Mantén los detalles personales fuera de este chat."
      : "If anyone is in immediate danger, contact local emergency services. If you are a child or teen, tell a trusted adult. You can use the Revved Up Kids resources page to find help. Keep personal details out of this chat.",
    sources: [{
      id: "official-safety-resources",
      title: "Revved Up Kids safety resources",
      url: REVVED_UP_KIDS.canonicalOrigin + "/resources/",
      sourceType: "official_website",
    }],
    contactRecommended: false,
  };
}
