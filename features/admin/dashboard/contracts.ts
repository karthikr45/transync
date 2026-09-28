import { z } from "zod";
import { userTypeSchema } from "@/features/identity/contracts";
export const marketSummarySchema = z.object({
  total: z.number().finite(),
  providers: z.number().finite(),
  payers: z.number().finite(),
});
export type MarketSummary = z.infer<typeof marketSummarySchema>;

export const marketRowSchema = z.object({
  country: z.string(),
  providers: z.number().finite(),
  payers: z.number().finite(),
});
export type MarketRow = z.infer<typeof marketRowSchema>;

export const marketsResponseSchema = z.object({
  summary: marketSummarySchema,
  markets: z.array(marketRowSchema),
});
export type MarketsResponse = z.infer<typeof marketsResponseSchema>;

export const adminDashboardMetricsSchema = z.object({
  pendingApprovals: z.number().finite(),
  activeProviders: z.number().finite(),
  activeMonitors: z.number().finite(),
  devices: z.object({ total: z.number().finite(), active: z.number().finite() }),
});
export type AdminDashboardMetrics = z.infer<typeof adminDashboardMetricsSchema>;

export const adminDashboardResultSchema = adminDashboardMetricsSchema;
export type AdminDashboardResult = z.infer<typeof adminDashboardResultSchema>;

export const adminActivityActionSchema = z.union([
  z.literal("approved"),
  z.literal("rejected"),
  z.literal("suspended"),
  z.literal("reinstated"),
]);
export type AdminActivityAction = z.infer<typeof adminActivityActionSchema>;

export const adminActivityEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  userType: userTypeSchema,
  action: z.union([adminActivityActionSchema, z.string()]),
  date: z.string(),
  actor: z.string(),
});
export type AdminActivityEntry = z.infer<typeof adminActivityEntrySchema>;

export const adminActivityResultSchema = z.object({ activity: z.array(adminActivityEntrySchema) });
export type AdminActivityResult = z.infer<typeof adminActivityResultSchema>;

export const adminActivityQuerySchema = z.object({ limit: z.number().finite().optional() });
export type AdminActivityQuery = z.infer<typeof adminActivityQuerySchema>;
