import type { Mode } from "./directory-config";
import type { WorkflowArea } from "../domain/types";
export type DeviceTab = WorkflowArea | "claim";
const adminTabs = [
  { key: "registry", label: "Registry", href: "/admin/devices" },
  { key: "allocations", label: "Allocations", href: "/admin/allocations" },
  { key: "claim-requests", label: "Claim Requests", href: "/admin/claim-requests" },
  { key: "transfers", label: "Transfers", href: "/admin/transfers" },
  { key: "audit", label: "Audit", href: "/admin/device-audit" },
] as const;
const providerTabs = [
  { key: "inventory", label: "Inventory", href: "/provider/devices" },
  { key: "claim", label: "Verify & Claim", href: "/provider/devices/claim" },
  { key: "claim-requests", label: "Claim Requests", href: "/provider/claim-requests" },
  { key: "transfers", label: "Transfers", href: "/provider/transfers" },
  { key: "audit", label: "Audit", href: "/provider/device-audit" },
] as const;
export function deviceTabs(mode: Mode) {
  return mode === "admin" ? adminTabs : providerTabs;
}
