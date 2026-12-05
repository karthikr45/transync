"use client";
import { hcpUsersApi } from "@/features/provider/settings/users/api";

import { useCallback, useEffect, useState } from "react";

import { ApiError } from "@/lib/http/errors";
import { getCurrentUser } from "@/lib/auth";

import {
  deviceAssignmentConflictsResultSchema,
  type HcpUser,
  type HcpDevice,
  type DeviceAssignmentConflict,
} from "@/features/provider/settings/users/contracts";
import {
  blank,
  formFromUser,
  createDtoFromForm,
  updateDtoFromForm,
  parseDeviceIds,
  type Form,
  type DeviceView,
} from "./model";

type Dialog =
  | { kind: "create" }
  | { kind: "edit"; user: HcpUser }
  | { kind: "delete"; user: HcpUser }
  | { kind: "assign"; user: HcpUser }
  | { kind: "add-devices" };

export function useHcpUsersModel() {
  // Only the organisation's own "user" account may call these endpoints — institutions
  // and clinicians get 403. Skip the calls entirely for them rather than surface an error.
  const canManage = getCurrentUser()?.role === "user";

  const [users, setUsers] = useState<HcpUser[]>([]);
  const [devices, setDevices] = useState<HcpDevice[]>([]);
  const [loading, setLoading] = useState(canManage);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [form, setForm] = useState<Form>(blank);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]> | undefined>();
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<Set<string>>(new Set());
  const [deviceIdsInput, setDeviceIdsInput] = useState("");
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<DeviceAssignmentConflict[] | null>(null);
  const [busy, setBusy] = useState(false);

  const [deviceView, setDeviceView] = useState<DeviceView>("grouped");
  const [deviceQuery, setDeviceQueryState] = useState("");
  const [devicePage, setDevicePage] = useState(0);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  function setDeviceQuery(query: string) {
    setDeviceQueryState(query);
    setDevicePage(0);
  }

  function toggleGroup(key: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const load = useCallback(async () => {
    if (!canManage) return;
    setLoading(true);
    setError(null);
    try {
      const [usersResult, devicesResult] = await Promise.all([
        hcpUsersApi.list(),
        hcpUsersApi.listDevices(),
      ]);
      setUsers(usersResult.users);
      setDevices(devicesResult.devices);
      setError(
        usersResult.skipped
          ? `${usersResult.skipped} user${usersResult.skipped === 1 ? "" : "s"} could not be shown — ` +
              `still on a role from before the institution/clinician update (e.g. hcp_admin or ` +
              `clinical_user). They need to be migrated on the backend before they'll appear here.`
          : null,
      );
    } catch (e) {
      setError((e as ApiError).message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function openCreate() {
    setForm(blank);
    setFieldErrors(undefined);
    setDialogError(null);
    setSelectedDeviceIds(new Set());
    setDialog({ kind: "create" });
  }

  function openEdit(user: HcpUser) {
    setForm(formFromUser(user));
    setFieldErrors(undefined);
    setDialogError(null);
    setDialog({ kind: "edit", user });
  }

  function openDelete(user: HcpUser) {
    setDialogError(null);
    setDialog({ kind: "delete", user });
  }

  function openAssign(user: HcpUser) {
    setSelectedDeviceIds(new Set(user.assignedDeviceIds));
    setDialogError(null);
    setConflicts(null);
    setDialog({ kind: "assign", user });
  }

  function openAddDevices() {
    setDeviceIdsInput("");
    setDialogError(null);
    setDialog({ kind: "add-devices" });
  }

  function closeDialog() {
    if (busy) return;
    setDialog(null);
  }

  function toggleDevice(deviceId: string) {
    setSelectedDeviceIds((prev) => {
      const next = new Set(prev);
      if (next.has(deviceId)) next.delete(deviceId);
      else next.add(deviceId);
      return next;
    });
  }

  /**
   * Devices can't be assigned in the create call itself (the backend ignores
   * assignedDeviceIds there), so a device picked in the create dialog is applied
   * as a second, best-effort call right after. The user record is never rolled
   * back if that second call fails (e.g. the device is shared and needs
   * confirming) — we just say so and point at "Manage" to finish it there.
   */
  async function submitCreate() {
    setBusy(true);
    setDialogError(null);
    setFieldErrors(undefined);
    try {
      const created = await hcpUsersApi.create(createDtoFromForm(form));
      if (selectedDeviceIds.size) {
        try {
          await hcpUsersApi.assignDevices(created.id, { deviceIds: [...selectedDeviceIds] });
        } catch (e) {
          setDialog(null);
          await load();
          setMessage(
            `${created.name} was created, but the selected devices could not be assigned ` +
              `automatically (${(e as ApiError).message}). Use "Manage" on their row to finish.`,
          );
          return;
        }
      }
      setDialog(null);
      await load();
    } catch (e) {
      const err = e as ApiError;
      setDialogError(err.message || "Could not create user.");
      setFieldErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  async function submitEdit(user: HcpUser) {
    setBusy(true);
    setDialogError(null);
    setFieldErrors(undefined);
    try {
      await hcpUsersApi.update(user.id, updateDtoFromForm(form, user));
      setDialog(null);
      await load();
    } catch (e) {
      const err = e as ApiError;
      setDialogError(err.message || "Could not update user.");
      setFieldErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  async function submitDelete(user: HcpUser) {
    setBusy(true);
    setDialogError(null);
    try {
      await hcpUsersApi.remove(user.id);
      setDialog(null);
      await load();
    } catch (e) {
      setDialogError((e as ApiError).message || "Could not remove user.");
    } finally {
      setBusy(false);
    }
  }

  /**
   * A device another user already holds is refused (409 DEVICE_ALREADY_ASSIGNED)
   * unless the organisation confirms sharing it. On that response we stop short of
   * `load()`/closing the dialog and show who else holds it; `allowShared` is only
   * ever true on the resend once the user has seen that and clicked "Share anyway".
   */
  async function submitAssign(user: HcpUser, allowShared = false) {
    const before = new Set(user.assignedDeviceIds);
    const toAssign = [...selectedDeviceIds].filter((id) => !before.has(id));
    const toUnassign = [...before].filter((id) => !selectedDeviceIds.has(id));
    if (!toAssign.length && !toUnassign.length) {
      setDialog(null);
      return;
    }
    setBusy(true);
    setDialogError(null);
    try {
      if (toAssign.length) {
        try {
          await hcpUsersApi.assignDevices(user.id, { deviceIds: toAssign, allowShared });
        } catch (e) {
          const err = e as ApiError;
          if (err.errorCode === "DEVICE_ALREADY_ASSIGNED") {
            const parsed = deviceAssignmentConflictsResultSchema.safeParse(err.result);
            setConflicts(parsed.success ? parsed.data.conflicts : []);
            setDialogError(err.message);
            return;
          }
          throw err;
        }
      }
      if (toUnassign.length) await hcpUsersApi.unassignDevices(user.id, { deviceIds: toUnassign });
      setConflicts(null);
      setDialog(null);
      await load();
    } catch (e) {
      setDialogError((e as ApiError).message || "Could not update device assignment.");
    } finally {
      setBusy(false);
    }
  }

  async function submitAddDevices() {
    setBusy(true);
    setDialogError(null);
    try {
      const { deviceIds } = parseDeviceIds(deviceIdsInput);
      const result = await hcpUsersApi.uploadDeviceIds({ deviceIds });
      setDialog(null);
      setMessage(
        `Added ${result.inserted} device${result.inserted === 1 ? "" : "s"}` +
          (result.skipped ? ` (${result.skipped} already claimed)` : "") +
          (result.invalid ? ` — ${result.invalid} invalid` : "") +
          ".",
      );
      await load();
    } catch (e) {
      setDialogError(e instanceof Error ? e.message : "Could not add devices.");
    } finally {
      setBusy(false);
    }
  }

  return {
    canManage,
    users,
    devices,
    loading,
    error,
    message,
    setMessage,
    load,
    dialog,
    form,
    update,
    fieldErrors,
    selectedDeviceIds,
    toggleDevice,
    deviceIdsInput,
    setDeviceIdsInput,
    dialogError,
    conflicts,
    busy,
    deviceView,
    setDeviceView,
    deviceQuery,
    setDeviceQuery,
    devicePage,
    setDevicePage,
    expandedGroups,
    toggleGroup,
    openCreate,
    openEdit,
    openDelete,
    openAssign,
    openAddDevices,
    closeDialog,
    submitCreate,
    submitEdit,
    submitDelete,
    submitAssign,
    submitAddDevices,
  };
}
