import type { ComplianceStatus } from "@/features/provider/dashboard/contracts";
export const STATUS_UI: Record<ComplianceStatus, "compliant" | "at-risk" | "non-compliant"> = {
  compliant: "compliant",
  at_risk: "at-risk",
  non_compliant: "non-compliant",
};
