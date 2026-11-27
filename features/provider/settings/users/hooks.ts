"use client";
import { hcpUsersApi } from "@/features/provider/settings/users/api";

import { useCallback, useEffect, useState } from "react";

import { ApiError } from "@/lib/http/errors";
import { getCurrentUser } from "@/lib/auth";

import type { HcpUser, HcpDevice } from "@/features/provider/settings/users/contracts";
import {
  blank,
  formFromUser,
  createDtoFromForm,
  updateDtoFromForm,
  parseDeviceIds,
  type Form,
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
  const [busy, setBusy] = useState(false);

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

  async function submitCreate() {
    setBusy(true);
    setDialogError(null);
    setFieldErrors(undefined);
    try {
      await hcpUsersApi.create(createDtoFromForm(form));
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

  async function submitAssign(user: HcpUser) {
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
      if (toAssign.length) await hcpUsersApi.assignDevices(user.id, { deviceIds: toAssign });
      if (toUnassign.length) await hcpUsersApi.unassignDevices(user.id, { deviceIds: toUnassign });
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
    busy,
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
