import { type Tab } from "@/features/reports/view-types";
import type { SessionWindow } from "@/features/reports/contracts";
export const CUSTOM_LABEL = "Select a Range";

export const RANGES: { label: string; session: SessionWindow }[] = [
  { label: "Last 24 Hours", session: 0 },
  { label: "7 Days", session: 1 },
  { label: "30 Days", session: 2 },
  { label: "90 Days", session: 3 },
  { label: "1 Year", session: 4 },
  { label: CUSTOM_LABEL, session: 3 },
];

export const TAB_LABEL: Record<Tab, string> = {
  standard: "Standard",
  advanced: "Advanced",
  faa: "FAA",
};

export function resolveReportRange(rangeLabel: string, start: string, end: string) {
  const customDays = (() => {
    if (rangeLabel !== CUSTOM_LABEL || !start || !end) return undefined;
    const ms = new Date(end).getTime() - new Date(start).getTime();
    if (!Number.isFinite(ms)) return undefined;
    return Math.max(1, Math.round(ms / 86_400_000) + 1);
  })();
  const session: SessionWindow = (() => {
    if (rangeLabel === CUSTOM_LABEL) {
      const d = customDays ?? 90;
      if (d <= 1) return 0;
      if (d <= 7) return 1;
      if (d <= 30) return 2;
      if (d <= 90) return 3;
      return 4;
    }
    return RANGES.find((r) => r.label === rangeLabel)?.session ?? 3;
  })();
  const requestedDays = (() => {
    if (rangeLabel === CUSTOM_LABEL) return customDays;
    switch (session) {
      case 0:
        return 1;
      case 1:
        return 7;
      case 2:
        return 30;
      case 3:
        return 90;
      case 4:
        return 365;
      default:
        return undefined;
    }
  })();

  return { session, requestedDays };
}
