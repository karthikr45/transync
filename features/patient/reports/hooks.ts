"use client";
import { usePatientProfile } from "@/features/identity/hooks/use-patient-profile";
import { reportsApi } from "@/features/reports/api";

import { useCallback, useEffect, useRef, useState } from "react";

import { type Tab } from "@/features/reports/view-types";
import { ApiError } from "@/lib/http/errors";

import { formatDate } from "@/lib/format";
import { getLocale } from "@/lib/i18n";
import { getTimeZoneName, getTimeZoneOffset } from "@/lib/timezone";

import type {
  GeneratePdfDto,
  ParameterResult,
  ReportBySessionResult,
  ReportType,
} from "@/features/reports/contracts";
import { fromReportBySessionResult, mergeParameterIntoVM } from "@/lib/report-vm";
import { CUSTOM_LABEL, resolveReportRange } from "./model";

export function usePatientReportsModel() {
  const { user, ready } = usePatientProfile();
  const [rangeLabel, setRangeLabel] = useState("90 Days");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [showRangeModal, setShowRangeModal] = useState(false);
  const [data, setData] = useState<ReportBySessionResult | null>(null);
  const [parameters, setParameters] = useState<ParameterResult | null>(null);
  const [tab, setTab] = useState<Tab>("standard");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!downloadMenuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (!downloadMenuRef.current?.contains(e.target as Node)) setDownloadMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [downloadMenuOpen]);

  const { session, requestedDays } = resolveReportRange(rangeLabel, start, end);
  const pending = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    if (!user?.email || !user.deviceId) return;
    setLoading(true);
    setData(null);
    setParameters(null);
    setError(null);
    try {
      const [r, p] = await Promise.allSettled([
        reportsApi.reportBySession(
          {
            email: user.email,
            deviceId: user.deviceId,
            session,
            timeZone: getTimeZoneOffset(),
            timeZoneName: getTimeZoneName(),
            startDate: start || undefined,
            endDate: end || undefined,
          },
          controller.signal,
        ),
        reportsApi.getParameter({ email: user.email, deviceId: user.deviceId }, controller.signal),
      ]);
      if (controller.signal.aborted) return;
      if (r.status === "fulfilled") setData(r.value);
      else throw r.reason;
      // Parameter failures should not blank the report — show an empty
      // settings block in that case.
      setParameters(p.status === "fulfilled" ? p.value : null);
    } catch (e) {
      if (!controller.signal.aborted) setError((e as ApiError).message || "Failed to load report.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [user, session, start, end]);
  useEffect(() => {
    void load();
    return () => pending.current?.abort();
  }, [load]);
  function buildPdfDto(): GeneratePdfDto | null {
    if (!user?.email || !user.deviceId) return null;
    const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || user?.email || "";
    return {
      email: user.email,
      deviceId: user.deviceId,
      session,
      name: fullName,
      provider: user.provider,
      timeZone: getTimeZoneOffset(),
      timeZoneName: getTimeZoneName(),
      language: getLocale(),
      type: tab.toUpperCase() as ReportType,
      startDate: start || undefined,
      endDate: end || undefined,
    };
  }
  async function viewPdf(dailyLog: boolean) {
    const dto = buildPdfDto();
    if (!dto) return;
    setDownloadMenuOpen(false);
    // Open while the click still has browser activation; awaiting the API
    // first can cause the browser to block the PDF tab as a popup.
    const pdfWindow = window.open("about:blank", "_blank");
    if (!pdfWindow) {
      setError("Allow popups for this site to view the PDF.");
      return;
    }
    pdfWindow.opener = null;
    setDownloading(true);
    setError(null);
    try {
      const url = dailyLog
        ? await reportsApi.getReportWithDailyLog(dto)
        : await reportsApi.generatePdf(dto);
      const pdfUrl = new URL(url);
      if (pdfUrl.protocol !== "https:" && pdfUrl.protocol !== "http:") {
        throw new Error("The server returned an invalid PDF URL.");
      }
      pdfWindow.location.replace(pdfUrl.href);
    } catch (e) {
      pdfWindow.close();
      setError((e as ApiError).message || "Failed to generate PDF.");
    } finally {
      setDownloading(false);
    }
  }
  function handleRangeSelect(label: string) {
    if (label === CUSTOM_LABEL) {
      // Open the modal; keep rangeLabel untouched so the dropdown
      // snaps back to its previous value if the user cancels.
      setShowRangeModal(true);
      return;
    }
    setStart("");
    setEnd("");
    setRangeLabel(label);
  }
  function applyCustomRange(s: string, e: string) {
    setStart(s);
    setEnd(e);
    setRangeLabel(CUSTOM_LABEL);
    setShowRangeModal(false);
  }
  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || user?.email || "";
  const vm =
    data && user
      ? mergeParameterIntoVM(
          fromReportBySessionResult(data, {
            name: fullName,
            email: user.email,
            deviceSerial: user.deviceId,
            provider: user.provider,
            lastSyncDate: user.lastSyncDate,
            totalDaysOverride: requestedDays,
            datesOfReportOverride:
              rangeLabel === CUSTOM_LABEL && start && end
                ? `${formatDate(start)} to ${formatDate(end)}`
                : undefined,
          }),
          parameters,
        )
      : null;
  const customActive = rangeLabel === CUSTOM_LABEL && start && end;
  return {
    user,
    ready,
    rangeLabel,
    start,
    end,
    showRangeModal,
    setShowRangeModal,
    tab,
    setTab,
    loading,
    downloading,
    downloadMenuOpen,
    setDownloadMenuOpen,
    error,
    downloadMenuRef,
    load,
    viewPdf,
    handleRangeSelect,
    applyCustomRange,
    vm,
    customActive,
  };
}

export function useRangeModalModel({
  initialStart,
  initialEnd,
  onCancel,
  onSubmit,
}: {
  initialStart: string;
  initialEnd: string;
  onCancel: () => void;
  onSubmit: (start: string, end: string) => void;
}) {
  const [s, setS] = useState(initialStart);
  const [e, setE] = useState(initialEnd);
  const [err, setErr] = useState<string | null>(null);
  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!s || !e) {
      setErr("Both start and end dates are required.");
      return;
    }
    if (e < s) {
      setErr("End date can't be before start date.");
      return;
    }
    onSubmit(s, e);
  }
  const today = new Date().toISOString().slice(0, 10);
  return { s, setS, e, setE, err, handleSubmit, today };
}
