import { z } from "zod";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? undefined);
export const permissionSchema = z.enum([
  "registry:write",
  "allocations:write",
  "claims:write",
  "claims:review",
  "transfers:write",
  "transfers:review",
  "assignments:write",
]);
export const contextSchema = z.object({
  contractVersion: z.literal(1),
  organizationId: z.string().nullable(),
  permissions: z.array(permissionSchema),
});
export const serialResultSchema = z.object({
  serial: z.string().min(1),
  outcome: z.enum([
    "eligible",
    "claimed",
    "already_added",
    "approval_required",
    "transfer_required",
    "invalid",
    "restricted",
    "registered",
    "already_registered",
    "allocated",
    "rejected",
  ]),
  message: z.string(),
});
export const claimCheckSchema = z.object({
  validationId: z.string().min(1),
  expiresAt: z.iso.datetime({ offset: true }),
  results: z.array(serialResultSchema).min(1),
});
export const mutationResultSchema = z.object({
  message: z.string().min(1),
  results: z.array(serialResultSchema).optional(),
});
export const choiceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  detail: optionalText,
});
const rowFields = z.object({
  id: z.string().min(1),
  serial: optionalText,
  serials: z.array(z.string()).optional(),
  model: optionalText,
  status: optionalText,
  organizationName: optionalText,
  sourceOrganizationName: optionalText,
  targetOrganizationName: optionalText,
  patientName: optionalText,
  reference: optionalText,
  reason: optionalText,
  reviewReason: optionalText,
  requestedAt: optionalText,
  updatedAt: optionalText,
  effectiveAt: optionalText,
  actorName: optionalText,
  action: optionalText,
  previousStatus: optionalText,
  newStatus: optionalText,
  allowedActions: z
    .array(
      z.enum(["approve", "reject", "release", "accept", "assign", "return", "restrict", "retire"]),
    )
    .optional(),
});

// Area-specific contracts prevent a valid audit row from masquerading as inventory.
export const registryRowSchema = rowFields
  .pick({
    id: true,
    serial: true,
    model: true,
    status: true,
    organizationName: true,
    updatedAt: true,
    allowedActions: true,
  })
  .extend({
    serial: z.string().min(1),
    model: z.string().min(1),
    status: z.enum([
      "available",
      "allocated",
      "claimed",
      "assigned",
      "returned",
      "restricted",
      "retired",
    ]),
    allowedActions: z.array(z.enum(["restrict", "retire"])).optional(),
  });
export const allocationRowSchema = rowFields
  .pick({
    id: true,
    serial: true,
    organizationName: true,
    reference: true,
    status: true,
    updatedAt: true,
  })
  .extend({
    serial: z.string().min(1),
    status: z.enum(["active", "released"]),
  });
export const inventoryRowSchema = rowFields
  .pick({
    id: true,
    serial: true,
    model: true,
    patientName: true,
    status: true,
    updatedAt: true,
    allowedActions: true,
  })
  .extend({
    serial: z.string().min(1),
    model: z.string().min(1),
    status: z.enum(["allocated", "claimed", "assigned", "returned", "restricted"]),
    allowedActions: z.array(z.enum(["assign", "return"])).optional(),
  });
export const claimRequestRowSchema = rowFields
  .pick({
    id: true,
    serials: true,
    organizationName: true,
    reference: true,
    reason: true,
    reviewReason: true,
    status: true,
    requestedAt: true,
    allowedActions: true,
  })
  .extend({
    serials: z.array(z.string().min(1)).min(1),
    status: z.enum(["pending", "approved", "rejected"]),
    allowedActions: z.array(z.enum(["approve", "reject"])).optional(),
  });
export const transferRowSchema = rowFields
  .pick({
    id: true,
    serial: true,
    sourceOrganizationName: true,
    targetOrganizationName: true,
    status: true,
    reason: true,
    reviewReason: true,
    requestedAt: true,
    allowedActions: true,
  })
  .extend({
    serial: z.string().min(1),
    status: z.enum([
      "pending_release",
      "pending_acceptance",
      "pending_review",
      "completed",
      "rejected",
    ]),
    allowedActions: z.array(z.enum(["approve", "reject", "release", "accept"])).optional(),
  });
export const auditRowSchema = rowFields
  .pick({
    id: true,
    serial: true,
    actorName: true,
    organizationName: true,
    action: true,
    previousStatus: true,
    newStatus: true,
    reason: true,
    effectiveAt: true,
  })
  .extend({
    action: z.string().min(1),
    effectiveAt: z.iso.datetime({ offset: true }),
  });
export const areaRowSchemas = {
  registry: registryRowSchema,
  allocations: allocationRowSchema,
  inventory: inventoryRowSchema,
  "claim-requests": claimRequestRowSchema,
  transfers: transferRowSchema,
  audit: auditRowSchema,
};
export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
  });
