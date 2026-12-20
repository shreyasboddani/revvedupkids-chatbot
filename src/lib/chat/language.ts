import { REVVED_UP_KIDS } from "@/lib/config";

export const CHAT_LANGUAGE_PREFERENCES = ["auto", "en", "es"] as const;

export type ChatLanguagePreference =
  (typeof CHAT_LANGUAGE_PREFERENCES)[number];
export type ChatUiLanguage = "en" | "es";

export function isChatLanguagePreference(
  value: unknown,
): value is ChatLanguagePreference {
  return (
    typeof value === "string" &&
    (CHAT_LANGUAGE_PREFERENCES as readonly string[]).includes(value)
  );
}

export function chatUiLanguage(
  preference: ChatLanguagePreference,
): ChatUiLanguage {
  return preference === "es" ? "es" : "en";
}

export const CHAT_UI_COPY = {
  en: {
    assistant: "Program Assistant",
    officialInformation: "Official Revved Up Kids information",
    prototypeBy: "Prototype technology by",
    today: "Today",
    welcome:
      "Hi! I can help you find Revved Up Kids programs, public events, and ways to book training. What would you like to know?",
    languageSelector: "Response language",
    languageLabel: "Language",
    languageAuto: "Auto",
    languageEnglish: "English",
    languageSpanish: "Español",
    restart: "Restart conversation",
    minimize: "Minimize chat",
    close: "Close chat",
    typing: "Searching the Revved Up Kids website",
    privacy:
      "Gemini processes chat questions. Keep personal details and safety incidents out of this chat.",
    inputLabel: "Ask the Revved Up Kids Assistant",
    inputPlaceholder: "Ask about classes, bookings, or events…",
    send: "Send message",
    groundingNote: "Answers require a confirmed official source.",
    suggestedQuestions: "Suggested questions",
    sources: "Sources",
    officialSources: "Official Revved Up Kids sources",
    viewSource: "View on the Revved Up Kids website",
    assistantMessage: "Assistant message",
    userMessage: "Your message",
    invalidLong:
      "That message is too long to send. Please shorten it and try again.",
    invalidMessage:
      "The chat control could not read that message. Please type your question in the message box and try again.",
    unavailable:
      `The Revved Up Kids Assistant is temporarily unavailable. Please try again in a moment. If you still need help, call ${REVVED_UP_KIDS.contact.phone} or use the contact page.`,
    sensitiveReplacement: "Private details were removed from the conversation.",
    resize:
      "Resize chat. Drag the corner, or use arrow keys while focused.",
    quickActions: [
      {
        topic: "children",
        label: "Classes for children",
        question: "What safety classes are available for children, and what ages are they for?",
      },
      {
        topic: "teens",
        label: "Classes for teens",
        question: "What safety and self-defense programs are available for teens?",
      },
      {
        topic: "online",
        label: "Online safety",
        question: "What is Protected While Connected, and who is it for?",
      },
      {
        topic: "schools",
        label: "Book group training",
        question: "How can my school or organization book a group training?",
      },
      {
        topic: "events",
        label: "Public events",
        question: "Where can I find upcoming public classes and events?",
      },
      {
        topic: "parents",
        label: "Classes for parents",
        question: "What safety programs are available for parents and caregivers?",
      },
    ],
  },
  es: {
    assistant: "Asistente de programas",
    officialInformation: "Información oficial de Revved Up Kids",
    prototypeBy: "Tecnología prototipo de",
    today: "Hoy",
    welcome:
      "¡Hola! Puedo ayudarte a encontrar programas y eventos públicos de Revved Up Kids y a solicitar una capacitación. ¿Qué te gustaría saber?",
    languageSelector: "Idioma de respuesta",
    languageLabel: "Idioma",
    languageAuto: "Auto",
    languageEnglish: "English",
    languageSpanish: "Español",
    restart: "Reiniciar conversación",
    minimize: "Minimizar chat",
    close: "Cerrar chat",
    typing: "Consultando el sitio web de Revved Up Kids",
    privacy:
      "Gemini procesa las preguntas del chat. No compartas datos personales ni detalles de incidentes.",
    inputLabel: "Pregúntale al asistente de programas de Revved Up Kids",
    inputPlaceholder: "Pregunta sobre clases, reservas o eventos…",
    send: "Enviar mensaje",
    groundingNote: "Las respuestas requieren una fuente oficial confirmada.",
    suggestedQuestions: "Preguntas sugeridas",
    sources: "Fuentes",
    officialSources: "Fuentes oficiales de Revved Up Kids",
    viewSource: "Ver en el sitio web de Revved Up Kids",
    assistantMessage: "Mensaje del asistente",
    userMessage: "Tu mensaje",
    invalidLong:
      "Ese mensaje es demasiado largo. Acórtalo e inténtalo de nuevo.",
    invalidMessage:
      "El chat no pudo leer ese mensaje. Escribe tu pregunta en el cuadro e inténtalo de nuevo.",
    unavailable:
      `El asistente de programas de Revved Up Kids no está disponible temporalmente. Inténtalo de nuevo en un momento. Si aún necesitas ayuda, llama al ${REVVED_UP_KIDS.contact.phone} o usa la página de contacto.`,
    sensitiveReplacement: "Se retiraron los datos privados de la conversación.",
    resize:
      "Cambiar el tamaño del chat. Arrastra la esquina o usa las flechas del teclado.",
    quickActions: [
      {
        topic: "children",
        label: "Clases para niños",
        question: "¿Qué clases de seguridad hay para niños y para qué edades son?",
      },
      {
        topic: "teens",
        label: "Clases para adolescentes",
        question: "¿Qué programas de seguridad y defensa personal hay para adolescentes?",
      },
      {
        topic: "online",
        label: "Seguridad en internet",
        question: "¿Qué es Protected While Connected y a quién va dirigido?",
      },
      {
        topic: "schools",
        label: "Solicitar capacitación",
        question: "¿Cómo puede mi escuela u organización solicitar una capacitación grupal?",
      },
      {
        topic: "events",
        label: "Eventos públicos",
        question: "¿Dónde puedo encontrar clases y eventos públicos próximos?",
      },
      {
        topic: "parents",
        label: "Clases para familias",
        question: "¿Qué programas de seguridad hay para padres y cuidadores?",
      },
    ],
  },
} as const;
