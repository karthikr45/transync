"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { identityApi } from "../api";
import type { EndUser } from "../contracts";
import { getCurrentEndUser, getToken, updateEndUserProfile } from "@/lib/auth";

/** Shared profile refresh for dashboard, reports and account screens. */
export function usePatientProfile() {
  const [user, setUser] = useState<EndUser | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const cached = getCurrentEndUser();
    const token = getToken();
    setUser(cached);
    setReady(true);
    setError(null);
    if (!cached) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const fresh = await identityApi.getByEmail(cached.email, controller.signal);
      if (controller.signal.aborted) return;
      const merged = updateEndUserProfile(token, fresh);
      setUser(merged ?? getCurrentEndUser());
    } catch (error) {
      if (!controller.signal.aborted)
        setError(error instanceof Error ? error.message : "Could not refresh profile.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
    return () => pending.current?.abort();
  }, [load]);
  return { user, ready, loading, error, setError, load };
}
