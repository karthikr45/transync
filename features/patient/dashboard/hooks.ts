"use client";
import { usePatientProfile } from "@/features/identity/hooks/use-patient-profile";
import { reportsApi } from "@/features/reports/api";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ApiError } from "@/lib/http/errors";

import { getTimeZoneName, getTimeZoneOffset } from "@/lib/timezone";
import type {
  DataBySessionResult,
  LastSyncResult,
  SessionQuery,
  SessionWindow,
} from "@/features/reports/contracts";

import { normaliseBarChart, Charts, EMPTY_CHARTS } from "./model";

export function usePatientDashboardModel() {
  const { user, ready } = usePatientProfile();
  const [session, setSessionWindow] = useState<SessionWindow>(1);
  const [data, setData] = useState<DataBySessionResult | null>(null);
  const [sync, setSync] = useState<LastSyncResult | null>(null);
  const [charts, setCharts] = useState<Charts>(EMPTY_CHARTS);
  const [loading, setLoading] = useState(false);
  const [chartsLoading, setChartsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const baseQuery = useMemo<SessionQuery | null>(() => {
    if (!user?.email || !user?.deviceId) return null;
    return {
      email: user.email,
      deviceId: user.deviceId,
      session,
      timeZone: getTimeZoneOffset(),
      timeZoneName: getTimeZoneName(),
    };
  }, [user, session]);
  const pending = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    if (!baseQuery) return;
    setLoading(true);
    setData(null);
    setChartsLoading(true);
    setSync(null);
    setCharts(EMPTY_CHARTS);
    setError(null);
    try {
      const [d, s] = await Promise.allSettled([
        reportsApi.getDataBySession(baseQuery, controller.signal),
        reportsApi.getLastSyncDate(
          { email: baseQuery.email, deviceId: baseQuery.deviceId },
          controller.signal,
        ),
      ]);
      if (controller.signal.aborted) return;
      if (d.status === "fulfilled") setData(d.value);
      else throw d.reason;
      if (s.status === "fulfilled") setSync(s.value);
    } catch (e) {
      if (!controller.signal.aborted) setError((e as ApiError).message || "Failed to load data.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }

    // Fire all five trend charts in parallel; failures degrade to empty arrays.
    try {
      const [usage, leak, ahi, sleep, mask] = await Promise.allSettled([
        reportsApi.getAverageTime(baseQuery, controller.signal),
        reportsApi.getAverageLeak(baseQuery, controller.signal),
        reportsApi.getAverageAHI(baseQuery, controller.signal),
        reportsApi.getAverageSleepScore(baseQuery, controller.signal),
        reportsApi.getAverageMaskRemoved(baseQuery, controller.signal),
      ]);
      if (controller.signal.aborted) return;
      setCharts({
        usage: usage.status === "fulfilled" ? normaliseBarChart(usage.value) : [],
        leak: leak.status === "fulfilled" ? normaliseBarChart(leak.value) : [],
        ahi: ahi.status === "fulfilled" ? normaliseBarChart(ahi.value) : [],
        sleep: sleep.status === "fulfilled" ? normaliseBarChart(sleep.value) : [],
        mask: mask.status === "fulfilled" ? normaliseBarChart(mask.value) : [],
      });
    } finally {
      if (!controller.signal.aborted) setChartsLoading(false);
    }
  }, [baseQuery]);
  useEffect(() => {
    void load();
    return () => pending.current?.abort();
  }, [load]);
  const first = user?.firstName || user?.email.split("@")[0] || "";
  return {
    user,
    ready,
    session,
    setSessionWindow,
    data,
    sync,
    charts,
    loading,
    chartsLoading,
    error,
    load,
    first,
  };
}
