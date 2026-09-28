"use client";
import { publicMetadataApi } from "@/features/metadata/api";
import { identityApi } from "@/features/identity/api";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ApiError } from "@/lib/http/errors";
import { setSession } from "@/lib/auth";
import { passwordPolicy, validatePassword } from "@/lib/validators";
import { listCountries, statesForCode, nameForCode } from "@/lib/countries";
import { getTimeZoneName } from "@/lib/timezone";
import { normaliseOptions } from "@/lib/options";

import type { MetadataResponse } from "@/features/metadata/contracts";
import {
  validateStep1,
  validateStep2,
  validateStep3,
  buildPatientRegistration,
  Step,
  Form,
  blank,
  FALLBACK_OCCUPATIONS,
  FALLBACK_CPAP_USER,
  FALLBACK_USAGE,
  FALLBACK_PURCHASE,
  friendlyError,
} from "./model";

export function usePatientRegisterInnerModel() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<Form>(blank);
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]> | undefined>();
  const [meta, setMeta] = useState<MetadataResponse | null>(null);
  const [touched, setTouched] = useState<Record<keyof Form, boolean>>(
    {} as Record<keyof Form, boolean>,
  );
  const upd = <K extends keyof Form>(k: K, v: Form[K]) => setForm((p) => ({ ...p, [k]: v }));
  const touch = (k: keyof Form) => setTouched((t) => ({ ...t, [k]: true }));
  const countries = useMemo(() => listCountries(), []);
  const stateOptions = useMemo(() => statesForCode(form.countryCode), [form.countryCode]);
  const pw = passwordPolicy(form.password);
  const pwOk = validatePassword(form.password);
  const passwordsMatch = form.password.length > 0 && form.password === form.confirmPassword;
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const m = await publicMetadataApi.getMetadata();
        if (!cancelled) setMeta(m ?? {});
      } catch {
        if (!cancelled) setMeta({});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const { occupationOptions, cpapOptions, usageOptions, purchaseOptions } = useMemo(() => {
    function options(key: keyof MetadataResponse, fallback: string[]) {
      const list = normaliseOptions(meta?.[key]);
      return list.length ? list : fallback;
    }
    return {
      occupationOptions: options("occupation", FALLBACK_OCCUPATIONS),
      cpapOptions: options("userExpList", FALLBACK_CPAP_USER),
      usageOptions: options("devicePurposeList", FALLBACK_USAGE),
      purchaseOptions: options("devicePurchaseList", FALLBACK_PURCHASE),
    };
  }, [meta]);
  useEffect(() => {
    setForm((p) => ({
      ...p,
      occupation: p.occupation || occupationOptions[0] || "",
      cpapUser: p.cpapUser || cpapOptions[0] || "",
      transcendUsage: p.transcendUsage || usageOptions[0] || "",
      devicePurchased: p.devicePurchased || purchaseOptions[0] || "",
    }));
  }, [occupationOptions, cpapOptions, usageOptions, purchaseOptions]);
  function err(msg: string) {
    setError(msg);
    setInfo(null);
  }
  function inf(msg: string) {
    setInfo(msg);
    setError(null);
  }
  function clearMsgs() {
    setError(null);
    setInfo(null);
    setFieldErrors(undefined);
  }
  async function goNext() {
    clearMsgs();
    if (step === 1) {
      const v = validateStep1(form, !!stateOptions?.length);
      if (v) return err(v);
      setStep(2);
      return;
    }
    if (step === 2) {
      const v = validateStep2(form);
      if (v) return err(v);
      setStep(3);
      return;
    }
    if (step === 3) {
      const v = validateStep3(form);
      if (v) return err(v);
      setSubmitting(true);
      try {
        const name = `${form.firstName} ${form.lastName}`.trim();
        await identityApi.signUpOtp({ email: form.email.trim(), name });
        inf("Verification code sent. Check your inbox.");
        setStep(4);
      } catch (e) {
        err(friendlyError((e as ApiError).message || "Could not send the verification code."));
      } finally {
        setSubmitting(false);
      }
      return;
    }
    if (step === 4) {
      const otpClean = otp.trim();
      const otpNum = Number(otpClean);
      if (!otpClean || !Number.isFinite(otpNum))
        return err("Enter the numeric code from the email.");
      setSubmitting(true);
      try {
        const ok = await identityApi.validateOtp({ email: form.email.trim(), otp: otpNum });
        if (!ok) throw new ApiError("Code did not match.", 400);
        await createAccount();
      } catch (e) {
        const apiErr = e as ApiError;
        err(friendlyError(apiErr.message || "Invalid or expired code."));
        setFieldErrors(apiErr.fieldErrors);
      } finally {
        setSubmitting(false);
      }
    }
  }
  async function resendOtp() {
    clearMsgs();
    setSubmitting(true);
    try {
      const name = `${form.firstName} ${form.lastName}`.trim();
      await identityApi.signUpOtp({ email: form.email.trim(), name });
      inf("New code sent.");
    } catch (e) {
      err(friendlyError((e as ApiError).message || "Could not resend."));
    } finally {
      setSubmitting(false);
    }
  }
  async function createAccount() {
    const dto = buildPatientRegistration(form, nameForCode(form.countryCode), getTimeZoneName());
    const eu = await identityApi.createUser(dto);
    setSession(eu.token, eu.refreshToken, eu, "end-user");
    setStep(5);
    setTimeout(() => {
      if (typeof window !== "undefined") window.location.assign("/patient/dashboard");
      else router.push("/patient/dashboard");
    }, 800);
  }
  return {
    step,
    setStep,
    form,
    otp,
    setOtp,
    submitting,
    error,
    info,
    fieldErrors,
    touched,
    upd,
    touch,
    countries,
    stateOptions,
    pw,
    pwOk,
    passwordsMatch,
    occupationOptions,
    cpapOptions,
    usageOptions,
    purchaseOptions,
    clearMsgs,
    goNext,
    resendOtp,
  };
}
