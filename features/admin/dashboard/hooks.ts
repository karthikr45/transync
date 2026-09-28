"use client";
import { adminDashboardApi } from "@/features/admin/dashboard/api";
import { approvalsApi } from "@/features/admin/approvals/api";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/http/errors";

import type {
  AdminActivityEntry,
  AdminDashboardResult,
  MarketsResponse,
} from "@/features/admin/dashboard/contracts";
import type { AccountUser } from "@/features/identity/contracts";

export function useSuperAdminDashboardModel() {
  const [metrics, setMetrics] = useState<AdminDashboardResult | null>(null);
  const [pending, setPending] = useState<AccountUser[]>([]);
  const [activity, setActivity] = useState<AdminActivityEntry[]>([]);
  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [m, p, a, mk] = await Promise.allSettled([
        adminDashboardApi.adminDashboard(),
        approvalsApi.listPending(),
        adminDashboardApi.adminRecentActivity({ limit: 8 }),
        adminDashboardApi.markets(),
      ]);
      if (m.status === "fulfilled") setMetrics(m.value);
      else throw m.reason;
      if (p.status === "fulfilled") setPending(p.value);
      if (a.status === "fulfilled") setActivity(a.value.activity);
      if (mk.status === "fulfilled") setMarkets(mk.value);
    } catch (e) {
      setError((e as ApiError).message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return { metrics, pending, activity, markets, loading, error, load };
}
