"use client";
import { providerDashboardApi } from "@/features/provider/dashboard/api";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/http/errors";

import type { ProviderDashboardResult } from "@/features/provider/dashboard/contracts";

export function useProviderDashboardModel() {
  const [data, setData] = useState<ProviderDashboardResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  async function load() {
    setLoading(true);
    setError(null);
    try {
      setData(await providerDashboardApi.providerDashboard());
    } catch (err) {
      setError((err as ApiError).message || "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  const m = data?.metrics;
  return { data, loading, error, load, m };
}
