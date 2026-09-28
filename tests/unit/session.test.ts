import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  setSession,
  getCurrentEndUser,
  getCurrentUser,
  getToken,
  clearSession,
  updateEndUserProfile,
} from "@/lib/auth";
import { browserSession } from "@/lib/session/browser-session";
const profile = { _id: "p1", email: "patient@example.test", token: "old", refreshToken: "refresh" };
let values: Map<string, string>;
beforeEach(() => {
  values = new Map();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => values.get(k) ?? null,
      setItem: (k: string, v: string) => values.set(k, v),
      removeItem: (k: string) => values.delete(k),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());
it("reads refreshed credentials from the credential store, not a stale profile copy", () => {
  setSession("old", "refresh", profile, "end-user");
  expect(browserSession.replaceTokens("old", "refresh", "new", "next")).toBe(true);
  expect(getCurrentEndUser()).toMatchObject({ token: "new", refreshToken: "next" });
});
it("late profile reads cannot restore logout or overwrite a newer token", () => {
  setSession("old", "refresh", profile, "end-user");
  clearSession();
  expect(updateEndUserProfile("old", profile)).toBeNull();
  expect(getToken()).toBeNull();
  setSession("new", "next", profile, "end-user");
  expect(updateEndUserProfile("old", profile)).toBeNull();
  expect(getToken()).toBe("new");
});
it("does not merge another patient's profile", () => {
  setSession("old", "refresh", profile, "end-user");
  expect(updateEndUserProfile("old", { _id: "p2", email: "other@example.test" })).toBeNull();
  expect(getCurrentEndUser()?._id).toBe("p1");
});
it("fails closed on malformed cached accounts", () => {
  values.set("tc_kind", "home-care");
  values.set("tc_user", JSON.stringify({ role: "super_admin" }));
  expect(getCurrentUser()).toBeNull();
});
it("storage blocked by the browser behaves as signed out", () => {
  vi.stubGlobal("window", {
    get localStorage() {
      throw new Error("Denied");
    },
  });
  expect(getToken()).toBeNull();
});
