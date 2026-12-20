import { REVVED_UP_KIDS } from "../config";

export const CORE_PAGE_PATHS = [
  "/",
  "/about",
  "/programs",
  "/programs/children",
  "/programs/teens",
  "/programs/parents",
  "/programs/organizations",
  "/programs/online-safety-training-classes-lcp",
  "/programs/virtual",
  "/events",
  "/resources",
  "/contact",
  "/donate",
] as const;

export const CORE_PAGE_URLS = CORE_PAGE_PATHS.map(
  (pathname) => new URL(pathname, REVVED_UP_KIDS.canonicalOrigin).href,
);

export function isKnowledgePagePath(pathname: string): boolean {
  return (
    /^(?:\/|\/about(?:\/leadership(?:\/board-service)?)?|\/programs(?:\/(?:children|teens|parents|organizations|virtual|video|online-safety-training-classes-lcp))?|\/events(?:\/(?:shamrock(?:\/gala-sponsor)?|safety-day))?|\/donate(?:\/(?:donate-now|community-impact|circle-of-promise))?|\/give|\/resources|\/contact|\/training-descriptions|\/privacy-policy-2)$/.test(pathname) ||
    /^\/event\/(?!private(?:-|$))[a-z\d-]+$/.test(pathname)
  );
}
