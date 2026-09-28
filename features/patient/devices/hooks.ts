"use client";
import { reportsApi } from "@/features/reports/api";

import { useCallback, useEffect, useState } from "react";

import { ApiError } from "@/lib/http/errors";
import { getCurrentEndUser } from "@/lib/auth";

import type { LastSyncResult } from "@/features/reports/contracts";

export function usePatientDevicesModel() {
  const [user, setUser] = useState<ReturnType<typeof getCurrentEndUser>>(null);
  const [sync, setSync] = useState<LastSyncResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setUser(getCurrentEndUser());
  }, []);
  const load = useCallback(async () => {
    if (!user?.email || !user.deviceId) return;
    setLoading(true);
    setError(null);
    try {
      const r = await reportsApi.getLastSyncDate({ email: user.email, deviceId: user.deviceId });
      setSync(r);
    } catch (e) {
      setError((e as ApiError).message || "Failed to load device info.");
    } finally {
      setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    load();
  }, [load]);
  return { user, sync, loading, error, load };
}
