import { z } from "zod";
import { userTypeSchema } from "@/features/identity/contracts";
export const clientStatusSchema = z.union([
  z.literal("pending"),
  z.literal("approved"),
  z.literal("rejected"),
  z.literal("suspended"),
]);
export type ClientStatus = z.infer<typeof clientStatusSchema>;

export const adminClientRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  contactEmail: z.string(),
  userType: userTypeSchema,
  country: z.string(),
  joinedAt: z.string(),
  status: clientStatusSchema,
});
export type AdminClientRow = z.infer<typeof adminClientRowSchema>;

export const adminClientsResultSchema = z.object({
  total: z.number().finite(),
  limit: z.number().finite(),
  offset: z.number().finite(),
  clients: z.array(adminClientRowSchema),
});
export type AdminClientsResult = z.infer<typeof adminClientsResultSchema>;

export const adminClientsQuerySchema = z.object({
  userType: userTypeSchema.optional(),
  status: clientStatusSchema.optional(),
  search: z.string().optional(),
  limit: z.number().finite().optional(),
  offset: z.number().finite().optional(),
});
export type AdminClientsQuery = z.infer<typeof adminClientsQuerySchema>;

export const adminSuspendDtoSchema = z.object({ reason: z.string().optional() });
export type AdminSuspendDto = z.infer<typeof adminSuspendDtoSchema>;

export const adminSuspendResultSchema = z.object({
  _id: z.string(),
  status: z.union([clientStatusSchema, z.string()]),
  suspendedBy: z.string().optional(),
  suspendedAt: z.string().optional(),
  suspendedReason: z.string().optional(),
});
export type AdminSuspendResult = z.infer<typeof adminSuspendResultSchema>;

export const adminReinstateResultSchema = z.object({
  _id: z.string(),
  status: z.union([clientStatusSchema, z.string()]),
});
export type AdminReinstateResult = z.infer<typeof adminReinstateResultSchema>;
