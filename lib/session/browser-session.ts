import {
  accountUserSchema,
  endUserSchema,
  type EndUserProfile,
} from "@/features/identity/contracts";
import type { SessionPort } from "./port";
import type { AccountUser, EndUser } from "@/features/identity/contracts";

export type UserKind = "home-care" | "end-user";

const TOKEN_KEY = "tc_at";
const REFRESH_KEY = "tc_rt";
const USER_KEY = "tc_user";
const KIND_KEY = "tc_kind";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function setSession(
  token: string,
  refreshToken: string,
  user: AccountUser | EndUser,
  kind: UserKind,
): void {
  const s = storage();
  if (!s) return;
  s.setItem(TOKEN_KEY, token);
  s.setItem(REFRESH_KEY, refreshToken);
  s.setItem(USER_KEY, JSON.stringify(user));
  s.setItem(KIND_KEY, kind);
}

export function clearSession(): void {
  const s = storage();
  if (!s) return;
  for (const k of [TOKEN_KEY, REFRESH_KEY, USER_KEY, KIND_KEY]) s.removeItem(k);
}

export function getToken(): string | null {
  return storage()?.getItem(TOKEN_KEY) ?? null;
}

export function getRefreshToken(): string | null {
  return storage()?.getItem(REFRESH_KEY) ?? null;
}

export function getUserKind(): UserKind | null {
  const v = storage()?.getItem(KIND_KEY);
  return v === "home-care" || v === "end-user" ? v : null;
}

export function getCurrentUser(): AccountUser | null {
  if (getUserKind() !== "home-care") return null;
  const raw = storage()?.getItem(USER_KEY);
  if (!raw) return null;
  try {
    const parsed = accountUserSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function getCurrentEndUser(): EndUser | null {
  if (getUserKind() !== "end-user") return null;
  const raw = storage()?.getItem(USER_KEY);
  if (!raw) return null;
  try {
    const parsed = endUserSchema.safeParse(JSON.parse(raw));
    return parsed.success
      ? { ...parsed.data, token: getToken() ?? "", refreshToken: getRefreshToken() ?? "" }
      : null;
  } catch {
    return null;
  }
}

export function destinationForUser(user: AccountUser): string {
  if (user.role === "super_admin") return "/admin/dashboard";
  // Institutions and clinicians have no userType of their own (only HCP/monitor
  // organisation accounts do); their role alone identifies them, regardless of
  // whether the parent organisation is an HCP or an authorized monitor.
  if (user.role === "institution" || user.role === "clinician") return "/provider/dashboard";
  if (user.userType === "home_care_provider") return "/provider/dashboard";
  return "/monitor/dashboard";
}

/** The signed-in session's portal route, or null if nobody is signed in. */
export function currentSessionDestination(): string | null {
  const kind = getUserKind();
  if (kind === "home-care") {
    const user = getCurrentUser();
    return user ? destinationForUser(user) : null;
  }
  if (kind === "end-user") {
    return getCurrentEndUser() ? "/patient/dashboard" : null;
  }
  return null;
}

export function logout(): void {
  clearSession();
  if (typeof window !== "undefined") window.location.assign("/login");
}

export const browserSession: SessionPort = {
  accessToken: getToken,
  refreshToken: getRefreshToken,
  clear: clearSession,
  replaceTokens(expectedAccess, expectedRefresh, access, refresh) {
    if (getToken() !== expectedAccess || getRefreshToken() !== expectedRefresh) return false;
    const kind = getUserKind();
    const user = kind === "home-care" ? getCurrentUser() : getCurrentEndUser();
    if (!kind || !user) return false;
    setSession(access, refresh, user, kind);
    return true;
  },
};

/** A late profile response must not restore logout, another user, or old credentials. */
export function updateEndUserProfile(
  expectedToken: string | null,
  profile: EndUserProfile,
): EndUser | null {
  const current = getCurrentEndUser();
  if (!current || !expectedToken || getToken() !== expectedToken || current._id !== profile._id)
    return null;
  const merged = { ...current, ...profile, deviceId: profile.deviceId || current.deviceId };
  setSession(current.token, current.refreshToken, merged, "end-user");
  return merged;
}
