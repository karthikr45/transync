"use client";
import { identityApi } from "@/features/identity/api";
import { usePatientProfile } from "@/features/identity/hooks/use-patient-profile";

import { useState } from "react";

import { logout } from "@/lib/auth";
import { ApiError } from "@/lib/http/errors";

import { nameForCode } from "@/lib/countries";

export function usePatientProfileModel() {
  const { user, loading, error, setError, load } = usePatientProfile();
  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || "—";
  const countryName = user?.country ? nameForCode(user.country) : "";
  return { user, loading, error, setError, load, fullName, countryName };
}

export function useDeleteAccountButtonModel({
  email,
  deviceId,
}: {
  email: string;
  deviceId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const canSubmit = confirmText === "DELETE" && !!deviceId && !submitting;
  async function submit() {
    if (!deviceId) {
      setError("No device associated with your account yet.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await identityApi.deleteAccount({ email, deviceId });
      setSubmittedAt(res.AccountDeletionRequestDate);
      setTimeout(() => logout(), 2500);
    } catch (err) {
      setError((err as ApiError).message || "Could not submit deletion request.");
    } finally {
      setSubmitting(false);
    }
  }
  return {
    open,
    setOpen,
    confirmText,
    setConfirmText,
    submitting,
    error,
    setError,
    submittedAt,
    canSubmit,
    submit,
  };
}
