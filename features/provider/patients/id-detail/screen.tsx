"use client";

// UI standard: UI-STANDARDS.json (enforced by npm run ui:check).

import UiButton from "@/components/ui/Button";
import UiSelect from "@/components/ui/Select";
import UiInput from "@/components/ui/Input";
import UiTextarea from "@/components/ui/Textarea";

import Link from "next/link";

import PageHeader from "@/components/PageHeader";
import MockBanner from "@/components/MockBanner";
import StatCard from "@/components/StatCard";
import UsageChart from "@/components/UsageChart";
import ComplianceBadge from "@/components/ComplianceBadge";
import ThirtyDayWindow from "@/components/ThirtyDayWindow";
import { noteTypes } from "@/lib/mock-data";
import {
  ArrowLeft,
  FileBarChart,
  Plus,
  X,
  Clock,
  CalendarCheck,
  ArrowRightLeft,
  Ban,
  Mail,
  BadgeCheck,
} from "lucide-react";
import { Row, Dialog, DialogActions } from "./components";

import { useProviderPatientDetailModel } from "./hooks";
export default function ProviderPatientDetail() {
  const {
    id,
    p,
    ex,
    pending,
    sessions,
    device,
    unassigned,
    patientAlerts,
    modal,
    setModal,
    showWindow,
    setShowWindow,
    noteText,
    setNoteText,
    noteType,
    setNoteType,
    followUp,
    setFollowUp,
    monitorQuery,
    setMonitorQuery,
    grantAccess,
    setGrantAccess,
    monitorResults,
    cm,
  } = useProviderPatientDetailModel();
  return (
    <>
      <Link
        href="/provider/patients"
        className="text-sm text-slate-500 inline-flex items-center gap-1 mb-3 hover:text-slate-800"
      >
        <ArrowLeft className="w-4 h-4" /> Back to patients
      </Link>
      <PageHeader
        title={p.name}
        subtitle={`Patient ID ${ex?.patientId} · DOB ${p.dob} · ${p.payer}`}
        actions={
          pending ? (
            <span className="badge badge-amber">Pending consent</span>
          ) : (
            <>
              <ComplianceBadge status={p.status} />
              <Link href={`/provider/patients/${p.id}/report`} className="btn-secondary">
                <FileBarChart className="w-4 h-4" /> Full report
              </Link>
              <UiButton
                variant="primary"
                type="submit"
                className="btn-primary"
                onClick={() => setShowWindow((v) => !v)}
              >
                <CalendarCheck className="w-4 h-4" /> 30-day window
              </UiButton>
            </>
          )
        }
      />
      <MockBanner />

      {pending && (
        <div className="card p-4 mb-5 flex items-start gap-3 bg-amber-50 border-amber-100">
          <Clock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <div className="text-sm text-amber-900 flex-1">
            <strong>Awaiting patient consent.</strong> Compliance data is hidden until {p.name}{" "}
            approves monitoring via the confirmation email.
          </div>
          <UiButton variant="secondary" type="submit" className="btn-secondary">
            <Mail className="w-4 h-4" /> Resend email
          </UiButton>
        </div>
      )}

      {!pending && showWindow && (
        <div className="mb-5">
          <ThirtyDayWindow sessions={sessions} />
        </div>
      )}

      {!pending && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="7d avg" value={`${p.usageLast7d}h`} />
            <StatCard label="30d avg" value={`${p.usageLast30d}h`} />
            <StatCard label="AHI" value={p.ahi.toFixed(1)} hint="events/hr" />
            <StatCard label="Compliance" value={`${p.complianceDays}/30`} hint="nights ≥ 4h" />
          </div>
          <div className="card p-5 mt-6">
            <h2 className="text-base font-semibold text-slate-900 mb-2">Usage trend (90 days)</h2>
            <UsageChart sessions={sessions} />
          </div>
        </>
      )}

      <div className="grid md:grid-cols-2 gap-5 mt-6">
        {/* Devices */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">Devices</h2>
            <UiButton
              variant="secondary"
              type="submit"
              className="btn-secondary"
              onClick={() => setModal("assign")}
            >
              <Plus className="w-4 h-4" /> Assign
            </UiButton>
          </div>
          {device ? (
            <dl className="space-y-2 text-sm">
              <Row label="Serial" value={device.serial} />
              <Row label="Model" value={device.model} />
              <Row label="Firmware" value={device.firmware} />
              <Row label="Install date" value={device.installDate ?? "—"} />
            </dl>
          ) : (
            <p className="text-sm text-slate-500">No device assigned.</p>
          )}
        </div>

        {/* Care monitors */}
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Care monitors</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Referring physician" value={cm(ex?.referringPhysicianId)?.name ?? "—"} />
            <Row
              label="Prescribing physician"
              value={cm(ex?.prescribingPhysicianId)?.name ?? "—"}
            />
            <Row label="Other monitor" value={cm(ex?.otherMonitorId)?.name ?? "—"} />
          </dl>
          <p className="text-xs text-slate-500 mt-3">
            Informational tags — these do not grant data access.
          </p>
        </div>

        {/* Authorized monitors */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">Authorized monitors</h2>
            <UiButton
              variant="secondary"
              type="submit"
              className="btn-secondary"
              onClick={() => setModal("monitor")}
            >
              <Plus className="w-4 h-4" /> Add
            </UiButton>
          </div>
          {ex?.authorizedMonitors.length ? (
            <ul className="space-y-2">
              {ex.authorizedMonitors.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between text-sm border-t border-slate-100 pt-2 first:border-0 first:pt-0"
                >
                  <div>
                    <div className="text-slate-800 font-medium flex items-center gap-2">
                      {m.name}
                      <span
                        className={`badge ${m.access === "read-write" ? "badge-amber" : "badge-slate"}`}
                      >
                        {m.access === "read-write" ? "Read-write" : "Read-only"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {m.institution} · granted {m.grantedOn}
                    </div>
                  </div>
                  <UiButton
                    variant="plain"
                    type="submit"
                    className="text-slate-400 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </UiButton>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              No authorized monitors. Grants read-only access to an external clinician or payer.
            </p>
          )}
        </div>

        {/* Patient functions */}
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Patient functions</h2>
          <div className="space-y-2">
            <UiButton
              variant="secondary"
              type="submit"
              className="btn-secondary w-full justify-start"
              onClick={() => setShowWindow(true)}
              disabled={pending}
            >
              <CalendarCheck className="w-4 h-4" /> View 30-day compliance window
            </UiButton>
            <Link
              href={`/provider/patients/${p.id}/transfer`}
              className="btn-secondary w-full justify-start"
            >
              <ArrowRightLeft className="w-4 h-4" /> Transfer patient
            </Link>
            <UiButton
              variant="danger"
              type="submit"
              className="btn-danger w-full justify-start"
              onClick={() => setModal("deactivate")}
            >
              <Ban className="w-4 h-4" /> Deactivate patient
            </UiButton>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="card p-5 mt-6">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Notes</h2>
        <div className="grid md:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="label">Note type</label>
            <UiSelect
              className="input"
              value={noteType}
              onChange={(e) => setNoteType(e.target.value as typeof noteType)}
            >
              {noteTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </UiSelect>
          </div>
          <div>
            <label className="label">Follow-up date (optional)</label>
            <UiInput
              className="input"
              type="date"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
            />
          </div>
        </div>
        <UiTextarea
          className="input min-h-[80px]"
          maxLength={500}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Add a note (500 char max, visible to your team only)..."
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-slate-400">{noteText.length}/500</span>
          <UiButton
            variant="primary"
            type="submit"
            className="btn-primary"
            onClick={() => {
              setNoteText("");
              setFollowUp("");
            }}
          >
            Save note
          </UiButton>
        </div>
        <ul className="mt-4 space-y-3">
          {(ex?.notes ?? []).map((n) => (
            <li key={n.id} className="border-t border-slate-100 pt-3">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span className="badge badge-slate">Clinical</span>
                {n.date} · {n.author}
              </div>
              <p className="text-sm text-slate-800 mt-0.5">{n.text}</p>
            </li>
          ))}
          {!ex?.notes.length && <li className="text-sm text-slate-500">No notes yet.</li>}
        </ul>
      </div>

      {!pending && patientAlerts.length > 0 && (
        <div className="card p-5 mt-6">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Active alerts</h2>
          <ul className="space-y-3">
            {patientAlerts.map((a) => (
              <li key={a.id} className="flex items-start gap-3">
                <div
                  className={`w-2 h-2 rounded-full mt-1.5 ${a.severity === "high" ? "bg-red-500" : "bg-amber-500"}`}
                />
                <div>
                  <div className="text-sm text-slate-800">{a.message}</div>
                  <div className="text-xs text-slate-500">{a.date}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {modal && (
        <Dialog onClose={() => setModal(null)}>
          {modal === "assign" && (
            <>
              <h2 className="text-lg font-semibold text-slate-900">Assign device</h2>
              <p className="text-sm text-slate-500 mt-1">
                Only unassigned registered devices are listed. Install date is recorded today.
              </p>
              <UiSelect className="input mt-4">
                {unassigned.length ? (
                  unassigned.map((d) => <option key={d.serial}>{d.serial}</option>)
                ) : (
                  <option>No unassigned devices</option>
                )}
              </UiSelect>
              <DialogActions onClose={() => setModal(null)} confirm="Add device" />
            </>
          )}
          {modal === "monitor" && (
            <>
              <h2 className="text-lg font-semibold text-slate-900">Add authorized monitor</h2>
              <p className="text-sm text-slate-500 mt-1">
                The monitor must already have a registered Authorized Monitor account. Search by
                Provider ID, name, or institution.
              </p>

              <div className="mt-4">
                <label className="label">Access level</label>
                <div className="grid grid-cols-2 gap-2">
                  <UiButton
                    variant="plain"
                    type="button"
                    onClick={() => setGrantAccess("read-only")}
                    className={`text-left rounded-lg border p-3 transition ${grantAccess === "read-only" ? "border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/30" : "border-slate-200 hover:bg-slate-50"}`}
                  >
                    <div className="text-sm font-medium text-slate-900">Read-only</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      View compliance & reports. For payers / monitoring services.
                    </div>
                  </UiButton>
                  <UiButton
                    variant="plain"
                    type="button"
                    onClick={() => setGrantAccess("read-write")}
                    className={`text-left rounded-lg border p-3 transition ${grantAccess === "read-write" ? "border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/30" : "border-slate-200 hover:bg-slate-50"}`}
                  >
                    <div className="text-sm font-medium text-slate-900">Read-write (clinical)</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Plus notes, prescription & setting-change requests. For clinicians.
                    </div>
                  </UiButton>
                </div>
              </div>

              <UiInput
                className="input mt-4"
                placeholder="Search the network: name, institution, ID/NPI, country…"
                value={monitorQuery}
                onChange={(e) => setMonitorQuery(e.target.value)}
                autoFocus
              />
              <div className="mt-3 space-y-2 max-h-64 overflow-auto">
                {monitorResults.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 flex items-center gap-1.5">
                        {m.name}
                        {m.verified ? (
                          <span className="badge badge-green inline-flex items-center gap-1">
                            <BadgeCheck className="w-3 h-3" /> Verified
                          </span>
                        ) : (
                          <span className="badge badge-amber">Unverified</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {m.institution} · {m.kind} · {m.country}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">{m.upi}</div>
                    </div>
                    <UiButton
                      variant="primary"
                      type="submit"
                      className="btn-primary !py-1 !px-3 text-xs shrink-0"
                      onClick={() => setModal(null)}
                    >
                      Grant
                    </UiButton>
                  </div>
                ))}
                {monitorQuery && monitorResults.length === 0 && (
                  <p className="text-sm text-slate-500 py-2">
                    No registered monitors match. They must register an Authorized Monitor account
                    first.
                  </p>
                )}
                {!monitorQuery && (
                  <p className="text-xs text-slate-400 py-2">
                    Search the global directory of approved Authorized Monitors across all
                    organizations and countries.
                  </p>
                )}
              </div>
              <div className="mt-4 flex justify-end">
                <UiButton
                  variant="secondary"
                  type="submit"
                  className="btn-secondary"
                  onClick={() => setModal(null)}
                >
                  Close
                </UiButton>
              </div>
            </>
          )}
          {modal === "deactivate" && (
            <>
              <h2 className="text-lg font-semibold text-slate-900">Deactivate patient</h2>
              <p className="text-sm text-red-700 mt-2 bg-red-50 rounded-lg p-3">
                All device associations are lost when a patient is deactivated. The record is
                retained and can be found by enabling &quot;Inactive patients&quot;.
              </p>
              <DialogActions onClose={() => setModal(null)} confirm="Deactivate" danger />
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
