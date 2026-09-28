import type { z } from "zod";
import type {
  permissionSchema,
  contextSchema,
  choiceSchema,
  serialResultSchema,
  claimCheckSchema,
  mutationResultSchema,
  registryRowSchema,
  allocationRowSchema,
  inventoryRowSchema,
  claimRequestRowSchema,
  transferRowSchema,
  auditRowSchema,
} from "./schemas";

export type WorkflowArea =
  "registry" | "allocations" | "inventory" | "claim-requests" | "transfers" | "audit";
export type Permission = z.infer<typeof permissionSchema>;
export type WorkflowContext = z.infer<typeof contextSchema>;
export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
export type Choice = z.infer<typeof choiceSchema>;
/** Validated domain records retain their area-specific required fields. */
export type RegistryRecord = z.infer<typeof registryRowSchema>;
export type AllocationRecord = z.infer<typeof allocationRowSchema>;
export type InventoryRecord = z.infer<typeof inventoryRowSchema>;
export type ClaimRequestRecord = z.infer<typeof claimRequestRowSchema>;
export type TransferRecord = z.infer<typeof transferRowSchema>;
export type AuditRecord = z.infer<typeof auditRowSchema>;
export type WorkflowRecord =
  | RegistryRecord
  | AllocationRecord
  | InventoryRecord
  | ClaimRequestRecord
  | TransferRecord
  | AuditRecord;
export type SerialResult = z.infer<typeof serialResultSchema>;
export type ClaimOutcome = SerialResult["outcome"];
export type ClaimCheck = z.infer<typeof claimCheckSchema>;
export type MutationResult = z.infer<typeof mutationResultSchema>;
