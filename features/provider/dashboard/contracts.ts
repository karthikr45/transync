import { z } from "zod";

export const complianceStatusSchema = z.union([
  z.literal("compliant"),
  z.literal("at_risk"),
  z.literal("non_compliant"),
]);
export type ComplianceStatus = z.infer<typeof complianceStatusSchema>;

export const providerAlertTypeSchema = z.union([
  z.literal("low_usage"),
  z.literal("mask_leak"),
  z.literal("no_sync"),
  z.literal("ahi"),
]);
export type ProviderAlertType = z.infer<typeof providerAlertTypeSchema>;

export const providerAlertSeveritySchema = z.union([z.literal("high"), z.literal("medium")]);
export type ProviderAlertSeverity = z.infer<typeof providerAlertSeveritySchema>;

export const providerDashboardMetricsSchema = z.object({
  totalPatients: z.number().finite(),
  compliant: z.number().finite(),
  compliantPct: z.number().finite(),
  atRiskOrNonCompliant: z.number().finite(),
  unassignedDevices: z.number().finite(),
  awaitingConsent: z.number().finite(),
});
export type ProviderDashboardMetrics = z.infer<typeof providerDashboardMetricsSchema>;

export const patientNeedingAttentionSchema = z.object({
  name: z.string(),
  usage7d: z.number().finite(),
  status: complianceStatusSchema,
});
export type PatientNeedingAttention = z.infer<typeof patientNeedingAttentionSchema>;

export const providerAlertSchema = z.object({
  patientName: z.string(),
  type: providerAlertTypeSchema,
  severity: providerAlertSeveritySchema,
  message: z.string(),
  date: z.string(),
});
export type ProviderAlert = z.infer<typeof providerAlertSchema>;

export const providerDashboardResultSchema = z.object({
  metrics: providerDashboardMetricsSchema,
  patientsNeedingAttention: z.array(patientNeedingAttentionSchema),
  recentAlerts: z.array(providerAlertSchema),
});
export type ProviderDashboardResult = z.infer<typeof providerDashboardResultSchema>;
