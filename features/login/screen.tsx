"use client";

// UI standard: UI-STANDARDS.json (enforced by npm run ui:check).

import UiButton from "@/components/ui/Button";
import UiInput from "@/components/ui/Input";

import Link from "next/link";

import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  AlertTriangle,
  User,
  Building2,
  ShieldCheck,
  Activity,
  Lock,
  CheckCircle2,
} from "lucide-react";
import Logo from "@/components/Logo";
import PasswordInput from "@/components/PasswordInput";
import PublicGuard from "@/components/PublicGuard";

import { t } from "@/lib/i18n";

import { useLoginInnerModel } from "./hooks";

// Matches the portal landing page's brand typography. Scoped to this page
// only — next/font self-hosts it, so there's no external request or CSP risk.
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function LoginPage() {
  return (
    <Suspense>
      <PublicGuard>
        <LoginInner />
      </PublicGuard>
    </Suspense>
  );
}

function LoginInner() {
  const {
    kind,
    email,
    setEmail,
    password,
    setPassword,
    submitting,
    error,
    handleSubmit,
    switchKind,
  } = useLoginInnerModel();
  return (
    <div className={`min-h-screen flex ${sans.className}`}>
      {/* Brand panel — hidden on small screens, where only the form matters. */}
      <div className="hidden lg:flex lg:w-[42%] relative overflow-hidden bg-gradient-to-br from-[#00828D] via-[#0E3048] to-[#0A141F] text-white flex-col justify-between p-12">
        {/* Dot-grid accents, top-left and bottom-right — decorative only. */}
        <div
          className="absolute w-40 h-32 top-10 left-10 pointer-events-none opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.5) 1.4px, transparent 1.4px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div
          className="absolute w-40 h-32 bottom-10 right-10 pointer-events-none opacity-40"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.5) 1.4px, transparent 1.4px)",
            backgroundSize: "14px 14px",
          }}
        />

        <div
          className="absolute w-[30rem] h-[30rem] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)" }}
        />
        <div
          className="absolute w-80 h-80 rounded-full -top-16 -left-16 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,135,148,0.4), transparent 70%)" }}
        />
        <div
          className="absolute w-72 h-72 rounded-full -bottom-20 -right-10 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,0,0,0.25), transparent 70%)" }}
        />

        <Link
          href="/"
          className="relative inline-flex items-center animate-fade-slide-up"
          aria-label="Transcend home"
        >
          <Logo className="h-8 w-auto brightness-0 invert" />
        </Link>

        <div className="relative animate-fade-slide-up" style={{ animationDelay: "80ms" }}>
          <h2 className="text-[32px] leading-tight font-bold max-w-sm">
            Compliance data, secured and ready whenever you need it.
          </h2>
          <p className="mt-4 text-sm text-white/70 max-w-sm">
            One portal for patients, home-care providers and authorized monitors.
          </p>
          <div className="mt-10 flex flex-col gap-4">
            <div className="flex items-center gap-3 text-sm font-semibold text-white/90">
              <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </span>
              HIPAA-minded data handling
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-white/90">
              <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" aria-hidden="true" />
              </span>
              Real-time compliance reporting
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-white/90">
              <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" aria-hidden="true" />
              </span>
              Secure 24/7 portal access
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/50">© 2026 Transcend. Patient and provider portal.</p>
      </div>

      {/* Form panel */}
      <div className="flex-1 relative flex items-center justify-center px-4 py-12 bg-[#F7F9FB] overflow-hidden">
        <div
          className="absolute w-96 h-96 rounded-full top-1/4 -right-20 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,135,148,0.10), transparent 70%)" }}
        />
        <div
          className="absolute w-72 h-72 rounded-full bottom-0 left-0 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(20,37,54,0.06), transparent 70%)" }}
        />

        <div className="relative w-full max-w-md animate-fade-slide-up" style={{ animationDelay: "120ms" }}>
          <Link
            href="/"
            className="flex items-center justify-center mb-6 lg:hidden"
            aria-label="Transcend home"
          >
            <Logo className="h-9 w-auto" />
          </Link>
          <div
            className="bg-white rounded-2xl border border-slate-200/80 p-7"
            style={{ boxShadow: "0 24px 60px -12px rgba(0,37,54,0.16)" }}
          >
            <h1 className="text-xl font-bold text-[#142536]">{t("login.title")}</h1>
            <p className="text-sm text-slate-500 mt-1">{t("login.subtitle")}</p>

            <div role="radiogroup" aria-label="Account kind" className="mt-5 flex flex-col gap-2">
              <UiButton
                variant="plain"
                type="button"
                role="radio"
                aria-checked={kind === "patient"}
                onClick={() => switchKind("patient")}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors duration-200 flex items-center gap-3 ${kind === "patient" ? "border-[#142536] bg-[#F2F4F8]" : "border-slate-200 hover:bg-slate-50"}`}
              >
                <span
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200 ${kind === "patient" ? "bg-[#142536] text-white" : "bg-slate-100 text-slate-500"}`}
                >
                  <User className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[#142536]">{t("login.patient")}</div>
                  <div className="text-xs text-slate-500">{t("login.patientHint")}</div>
                </div>
                {kind === "patient" && (
                  <CheckCircle2 className="w-5 h-5 text-[#142536] shrink-0" aria-hidden="true" />
                )}
              </UiButton>
              <UiButton
                variant="plain"
                type="button"
                role="radio"
                aria-checked={kind === "staff"}
                onClick={() => switchKind("staff")}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors duration-200 flex items-center gap-3 ${kind === "staff" ? "border-[#142536] bg-[#F2F4F8]" : "border-slate-200 hover:bg-slate-50"}`}
              >
                <span
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200 ${kind === "staff" ? "bg-[#142536] text-white" : "bg-slate-100 text-slate-500"}`}
                >
                  <Building2 className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[#142536]">{t("login.staff")}</div>
                  <div className="text-xs text-slate-500">{t("login.staffHint")}</div>
                </div>
                {kind === "staff" && (
                  <CheckCircle2 className="w-5 h-5 text-[#142536] shrink-0" aria-hidden="true" />
                )}
              </UiButton>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-5 space-y-4"
              aria-describedby={error ? "login-error" : undefined}
            >
              <div>
                <label htmlFor="login-email" className="label">
                  {t("login.email")}
                </label>
                <UiInput
                  id="login-email"
                  className="input transition focus:!ring-[#2563EB] focus:!border-[#2563EB]"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="login-password" className="label">
                  {t("login.password")}
                </label>
                <PasswordInput
                  id="login-password"
                  className="transition focus:!ring-[#2563EB] focus:!border-[#2563EB]"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div
                  id="login-error"
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-800 flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {error}
                </div>
              )}

              <div className="flex justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-600">
                  <UiInput type="checkbox" className="rounded" /> {t("login.rememberMe")}
                </label>
                <Link href="#" className="text-[#2563EB] font-semibold">
                  {t("login.forgotPassword")}
                </Link>
              </div>
              <UiButton
                variant="primary"
                type="submit"
                disabled={submitting}
                className="btn-primary w-full !bg-gradient-to-r !from-[#2563EB] !to-[#3B82F6] disabled:opacity-50 hover:shadow-lg hover:shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                {submitting ? t("login.signingIn") : t("common.logOn")}
              </UiButton>
            </form>

            <div className="mt-5 text-sm text-center text-slate-600">
              {t("login.newToTranscend")}{" "}
              <Link href="/register" className="text-[#2563EB] font-bold">
                {t("common.register")}
              </Link>
            </div>
          </div>
          <div className="text-center text-xs text-slate-500 mt-4">{t("login.terms")}</div>
        </div>
      </div>
    </div>
  );
}
