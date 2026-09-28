import { z } from "zod";

export const complianceWindowSchema = z.union([
  z.literal("24h"),
  z.literal("7d"),
  z.literal("30d"),
  z.literal("90d"),
]);
export type ComplianceWindow = z.infer<typeof complianceWindowSchema>;

export const providerReportRowSchema = z.object({
  patientId: z.string(),
  name: z.string(),
  deviceId: z.string(),
  totalDays: z.number().finite(),
  therapyHours: z.number().finite(),
  sessionsOver4h: z.number().finite(),
  ahi: z.number().finite(),
  pctCompliant: z.number().finite(),
  compliant: z.boolean(),
});
export type ProviderReportRow = z.infer<typeof providerReportRowSchema>;

export const providerReportsResultSchema = z.object({
  window: complianceWindowSchema,
  total: z.number().finite(),
  limit: z.number().finite(),
  offset: z.number().finite(),
  pageSummary: z.object({
    compliant: z.number().finite(),
    total: z.number().finite(),
    pct: z.number().finite(),
  }),
  rows: z.array(providerReportRowSchema),
});
export type ProviderReportsResult = z.infer<typeof providerReportsResultSchema>;

export const providerReportsQuerySchema = z.object({
  window: complianceWindowSchema.optional(),
  limit: z.number().finite().optional(),
  offset: z.number().finite().optional(),
});
export type ProviderReportsQuery = z.infer<typeof providerReportsQuerySchema>;
