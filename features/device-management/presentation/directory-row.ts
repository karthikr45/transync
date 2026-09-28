import type { WorkflowRecord } from "../domain/types";
// A table view is intentionally sparse; it is never used to validate API data.
type Keys<T> = T extends unknown ? keyof T : never;
type Value<T, K extends PropertyKey> = T extends unknown
  ? K extends keyof T
    ? T[K]
    : never
  : never;
export type DirectoryRow = { id: string } & {
  [K in Exclude<Keys<WorkflowRecord>, "id">]?: Value<WorkflowRecord, K>;
};
