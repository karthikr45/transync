import { z } from "zod";

export const adminPatientsQuerySchema = z.object({
  page: z.number().finite().optional(),
  limit: z.number().finite().optional(),
});
export type AdminPatientsQuery = z.infer<typeof adminPatientsQuerySchema>;

export const apiJsonSchema = z.json();
export type ApiJson = z.infer<typeof apiJsonSchema>;

export const adminPatientsResultSchema = apiJsonSchema;
export type AdminPatientsResult = z.infer<typeof adminPatientsResultSchema>;
