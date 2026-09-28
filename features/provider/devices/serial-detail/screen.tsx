"use client";

// UI standard: UI-STANDARDS.json (enforced by npm run ui:check).

import UiSelect from "@/components/ui/Select";
import UiButton from "@/components/ui/Button";

import Link from "next/link";

import PageHeader from "@/components/PageHeader";
import MockBanner from "@/components/MockBanner";
import { patients } from "@/lib/mock-data";
import { ArrowLeft, Ban } from "lucide-react";
import { Row } from "./components";

import { useDeviceDetailModel } from "./hooks";
export default function DeviceDetail() {
  const { serial, d, assigned, confirmDeact, setConfirmDeact } = useDeviceDetailModel();
  return (
    <>
      <Link
        href="/provider/devices"
        className="text-sm text-slate-500 inline-flex items-center gap-1 mb-3 hover:text-slate-800"
      >
        <ArrowLeft className="w-4 h-4" /> Back to devices
      </Link>
      <PageHeader title={d.serial} subtitle={`${d.model} · firmware ${d.firmware}`} />
      <MockBanner />

      <div className="grid md:grid-cols-2 gap-5">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Device details</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Serial" value={d.serial} />
            <Row label="Model" value={d.model} />
            <Row label="Firmware" value={d.firmware} />
            <Row label="Registered on" value={d.registeredOn} />
            <Row label="Install date" value={d.installDate ?? "—"} />
            <Row label="Status" value={d.status} />
          </dl>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Assignment</h2>
          <div className="space-y-3">
            <div>
              <label className="label">Account</label>
              <UiSelect className="input">
                <option>Northside Homecare (this account)</option>
                <option>Northside — West Branch</option>
              </UiSelect>
            </div>
            <div>
              <label className="label">Patient</label>
              <UiSelect className="input" defaultValue={assigned?.id ?? ""}>
                <option value="">— Unassigned —</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </UiSelect>
            </div>
            <UiButton variant="primary" type="submit" className="btn-primary">
              Update
            </UiButton>
            <p className="text-xs text-slate-500">
              Reassigning records a Release Date for the previous link and a new Install Date — used
              for refurb / swap scenarios.
            </p>
          </div>
        </div>
      </div>

      <div className="card p-5 mt-5">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Device functions</h2>
        <UiButton
          variant="danger"
          type="submit"
          className="btn-danger"
          onClick={() => setConfirmDeact(true)}
        >
          <Ban className="w-4 h-4" /> Deactivate device
        </UiButton>
      </div>

      {confirmDeact && (
        <div
          className="fixed inset-0 bg-slate-900/40 flex items-center justify-center px-4 z-50"
          onClick={() => setConfirmDeact(false)}
        >
          <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-slate-900">Deactivate device</h2>
            <p className="text-sm text-red-700 mt-2 bg-red-50 rounded-lg p-3">
              All patient associations are lost when a device is deactivated. The record is retained
              for audit purposes.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <UiButton
                variant="secondary"
                type="submit"
                className="btn-secondary"
                onClick={() => setConfirmDeact(false)}
              >
                Cancel
              </UiButton>
              <UiButton
                variant="danger"
                type="submit"
                className="btn-danger"
                onClick={() => setConfirmDeact(false)}
              >
                Deactivate
              </UiButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
