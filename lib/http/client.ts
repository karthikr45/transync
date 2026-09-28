import { API_BASE_URL } from "@/lib/env";
import { browserSession } from "@/lib/session/browser-session";
import { createHttpClient } from "./create-client";
export type { FetchOptions } from "./create-client";
export { qs } from "./query";

// Composition root: the transport itself has no dependency on browser storage or routing.
export const apiFetch = createHttpClient({
  baseUrl: API_BASE_URL,
  session: browserSession,
  onSessionExpired: () => {
    if (typeof window !== "undefined")
      window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  },
});
