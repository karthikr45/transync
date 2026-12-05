"use client";

// UI standard: UI-STANDARDS.json (enforced by npm run ui:check).

import UiButton from "@/components/ui/Button";
import UiTable from "@/components/ui/Table";
import UiInput from "@/components/ui/Input";
import UiTextarea from "@/components/ui/Textarea";
import UiSelect from "@/components/ui/Select";
import { Dialog } from "@/components/ui/Dialog";
import PasswordInput from "@/components/PasswordInput";
import PhoneInputField from "@/components/PhoneInputField";

import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import {
  ArrowLeft,
  Plus,
  HardDrive,
  AlertTriangle,
  Pencil,
  Trash2,
  ChevronDown,
  Search,
} from "lucide-react";

import {
  FieldLabel,
  FieldErrorMsg,
  CountryField,
  StateField,
  TimeZoneField,
} from "@/features/register/fields";
import { selectCountry } from "@/features/register/model";

import {
  ROLE_LABEL,
  STATUS_LABEL,
  STATUS_BADGE,
  assigneeLabel,
  groupDevicesByAssignee,
  filterDevices,
  DEVICES_PAGE_SIZE,
  DEVICE_STATUS_LABEL,
  DEVICE_STATUS_BADGE,
} from "./model";
import { useHcpUsersModel } from "./hooks";

export default function UsersSettings() {
  const {
    canManage,
    users,
    devices,
    loading,
    error,
    message,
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
  } = useHcpUsersModel();

  const filteredDevices = filterDevices(devices, users, deviceQuery);
  const deviceGroups = groupDevicesByAssignee(filteredDevices, users);
  const devicePageCount = Math.max(1, Math.ceil(filteredDevices.length / DEVICES_PAGE_SIZE));
  const currentDevicePage = Math.min(devicePage, devicePageCount - 1);
  const devicePageRows = filteredDevices.slice(
    currentDevicePage * DEVICES_PAGE_SIZE,
    currentDevicePage * DEVICES_PAGE_SIZE + DEVICES_PAGE_SIZE,
  );

  return (
    <>
      <Link
        href="/provider/settings"
        className="text-sm text-slate-500 inline-flex items-center gap-1 mb-3 hover:text-slate-800"
      >
        <ArrowLeft className="w-4 h-4" /> Back to settings
      </Link>
      <PageHeader
        title="Users"
        subtitle="Institutions and clinicians created under your organization. They sign in with your API credentials and only see the devices assigned to them."
        actions={
          canManage ? (
            <div className="flex flex-wrap gap-2">
              <UiButton
                variant="secondary"
                type="button"
                className="btn-secondary"
                onClick={openAddDevices}
              >
                <HardDrive className="w-4 h-4" /> Add devices
              </UiButton>
              <UiButton
                variant="primary"
                type="button"
                className="btn-primary"
                onClick={openCreate}
              >
                <Plus className="w-4 h-4" /> Add user
              </UiButton>
            </div>
          ) : undefined
        }
      />

      {!canManage ? (
        <p className="card p-6 text-sm text-slate-600">
          Only your organization&apos;s own account can manage users and device assignment.
        </p>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="card p-3 mb-4 bg-red-50 border-red-100 text-red-800 text-xs flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {error}
            </div>
          )}
          {message && (
            <div
              role="status"
              className="card p-3 mb-4 border-green-200 bg-green-50 text-green-800 text-xs"
            >
              {message}
            </div>
          )}

          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <p className="text-xs text-slate-500">
              {devices.length} claimed device{devices.length === 1 ? "" : "s"} —{" "}
              {devices.length - devices.filter((d) => d.assignedTo.length === 0).length} assigned,{" "}
              {devices.filter((d) => d.assignedTo.length === 0).length} unassigned.
            </p>
            <div
              role="group"
              aria-label="Device view"
              className="flex gap-1 bg-slate-100 p-1 rounded-lg"
            >
              <UiButton
                type="button"
                variant="plain"
                aria-pressed={deviceView === "grouped"}
                onClick={() => setDeviceView("grouped")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  deviceView === "grouped"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Grouped
              </UiButton>
              <UiButton
                type="button"
                variant="plain"
                aria-pressed={deviceView === "flat"}
                onClick={() => setDeviceView("flat")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  deviceView === "flat"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                All devices
              </UiButton>
            </div>
          </div>

          {devices.length > 0 && (
            <div className="relative mb-3 max-w-xs">
              <label htmlFor="device-search" className="sr-only">
                Search claimed devices
              </label>
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <UiInput
                id="device-search"
                type="search"
                value={deviceQuery}
                onChange={(e) => setDeviceQuery(e.target.value)}
                placeholder="Search device ID, model or assignee…"
                className="input pl-9"
              />
            </div>
          )}

          {devices.length === 0 ? (
            <div className="card p-6 text-center text-slate-500 text-sm mb-4">
              No devices claimed yet. Use &ldquo;Add devices&rdquo; above.
            </div>
          ) : filteredDevices.length === 0 ? (
            <div className="card p-6 text-center text-slate-500 text-sm mb-4">
              No devices match &ldquo;{deviceQuery}&rdquo;.
            </div>
          ) : deviceView === "grouped" ? (
            <div className="space-y-2 mb-4">
              {deviceGroups.map((group) => {
                const expanded = expandedGroups.has(group.key);
                return (
                  <div key={group.key} className="card overflow-hidden">
                    <UiButton
                      type="button"
                      variant="plain"
                      aria-expanded={expanded}
                      onClick={() => toggleGroup(group.key)}
                      className="w-full flex items-center justify-between gap-3 px-5 py-3 text-left"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="font-semibold text-sm text-slate-900 truncate">
                          {group.key}
                        </span>
                        <span className="badge badge-slate shrink-0">
                          {group.devices.length} device{group.devices.length === 1 ? "" : "s"}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </UiButton>
                    {expanded && (
                      <div className="border-t border-slate-100 max-h-64 overflow-y-auto">
                        <UiTable className="w-full text-sm">
                          <caption className="sr-only">Devices held by {group.key}</caption>
                          <thead className="bg-slate-50 text-xs text-slate-500">
                            <tr>
                              <th scope="col" className="text-left font-medium px-5 py-2">
                                Device ID
                              </th>
                              <th scope="col" className="text-left font-medium px-5 py-2">
                                Model
                              </th>
                              <th scope="col" className="text-left font-medium px-5 py-2">
                                Patient
                              </th>
                              <th scope="col" className="text-left font-medium px-5 py-2">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.devices.map((d) => (
                              <tr key={d.deviceId} className="border-t border-slate-100">
                                <td className="px-5 py-2 text-slate-900 font-medium">
                                  {d.deviceId}
                                </td>
                                <td className="px-5 py-2 text-slate-600">
                                  {d.model || (
                                    <span className="text-slate-400 italic">
                                      Not yet registered
                                    </span>
                                  )}
                                </td>
                                <td className="px-5 py-2 text-slate-600">
                                  {d.endUserName || <span className="text-slate-400">—</span>}
                                </td>
                                <td className="px-5 py-2">
                                  <span className={`badge ${DEVICE_STATUS_BADGE[d.status]}`}>
                                    {DEVICE_STATUS_LABEL[d.status]}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </UiTable>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              <div className="card overflow-hidden mb-3">
                <UiTable className="w-full text-sm">
                  <caption className="sr-only">Claimed devices</caption>
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th scope="col" className="text-left font-medium px-5 py-2">
                        Device ID
                      </th>
                      <th scope="col" className="text-left font-medium px-5 py-2">
                        Model
                      </th>
                      <th scope="col" className="text-left font-medium px-5 py-2">
                        Patient
                      </th>
                      <th scope="col" className="text-left font-medium px-5 py-2">
                        Status
                      </th>
                      <th scope="col" className="text-left font-medium px-5 py-2">
                        Assigned to Institute
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {devicePageRows.map((d) => (
                      <tr key={d.deviceId} className="border-t border-slate-100">
                        <td className="px-5 py-2.5 text-slate-900 font-medium">{d.deviceId}</td>
                        <td className="px-5 py-2.5 text-slate-600">
                          {d.model || (
                            <span className="text-slate-400 italic">Not yet registered</span>
                          )}
                        </td>
                        <td className="px-5 py-2.5 text-slate-600">
                          {d.endUserName || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-5 py-2.5">
                          <span className={`badge ${DEVICE_STATUS_BADGE[d.status]}`}>
                            {DEVICE_STATUS_LABEL[d.status]}
                          </span>
                        </td>
                        <td className="px-5 py-2.5 text-slate-600">
                          {d.assignedTo.length === 0 ? (
                            <span className="text-slate-400">Unassigned</span>
                          ) : (
                            d.assignedTo.map((a) => assigneeLabel(users, a)).join(", ")
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </UiTable>
              </div>
              {devicePageCount > 1 && (
                <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
                  <span>
                    Showing {currentDevicePage * DEVICES_PAGE_SIZE + 1}–
                    {Math.min(
                      filteredDevices.length,
                      currentDevicePage * DEVICES_PAGE_SIZE + DEVICES_PAGE_SIZE,
                    )}{" "}
                    of {filteredDevices.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <UiButton
                      type="button"
                      variant="secondary"
                      className="btn-secondary disabled:opacity-50"
                      disabled={currentDevicePage === 0}
                      onClick={() => setDevicePage(currentDevicePage - 1)}
                    >
                      Previous
                    </UiButton>
                    <span className="font-semibold text-slate-700">
                      Page {currentDevicePage + 1} of {devicePageCount}
                    </span>
                    <UiButton
                      type="button"
                      variant="secondary"
                      className="btn-secondary disabled:opacity-50"
                      disabled={currentDevicePage >= devicePageCount - 1}
                      onClick={() => setDevicePage(currentDevicePage + 1)}
                    >
                      Next
                    </UiButton>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="card overflow-hidden">
            <UiTable className="w-full text-sm">
              <caption className="sr-only">Institutions and clinicians</caption>
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th scope="col" className="text-left font-medium px-5 py-2">
                    Name
                  </th>
                  <th scope="col" className="text-left font-medium px-5 py-2">
                    Institute
                  </th>
                  <th scope="col" className="text-left font-medium px-5 py-2">
                    Email
                  </th>
                  <th scope="col" className="text-left font-medium px-5 py-2">
                    Role
                  </th>
                  <th scope="col" className="text-left font-medium px-5 py-2">
                    Status
                  </th>
                  <th scope="col" className="text-right font-medium px-5 py-2">
                    Devices
                  </th>
                  <th scope="col" className="text-right font-medium px-5 py-2">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading && users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500 text-sm">
                      Loading…
                    </td>
                  </tr>
                )}
                {!loading && users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500 text-sm">
                      No institutions or clinicians yet. Add one to get started.
                    </td>
                  </tr>
                )}
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="px-5 py-3 text-slate-900 font-medium">{u.name}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {u.role === "institution" ? (
                        (u.institutionName ?? u.companyName) || (
                          <span className="text-slate-400">—</span>
                        )
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className="badge badge-slate">{ROLE_LABEL[u.role]}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`badge ${STATUS_BADGE[u.status]}`}>
                        {STATUS_LABEL[u.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <UiButton
                        variant="plain"
                        type="button"
                        className="text-brand-600 hover:underline text-sm"
                        onClick={() => openAssign(u)}
                      >
                        {u.assignedDeviceIds.length} · Manage
                      </UiButton>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <UiButton
                          variant="secondary"
                          type="button"
                          className="btn-secondary"
                          onClick={() => openEdit(u)}
                          aria-label={`Edit ${u.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </UiButton>
                        <UiButton
                          variant="secondary"
                          type="button"
                          className="btn-secondary"
                          onClick={() => openDelete(u)}
                          aria-label={`Remove ${u.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </UiButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </UiTable>
          </div>
        </>
      )}

      {(dialog?.kind === "create" || dialog?.kind === "edit") && (
        <Dialog labelledBy="hcp-user-dialog-title" onClose={closeDialog} busy={busy}>
          <form
            className="p-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (dialog.kind === "create") submitCreate();
              else submitEdit(dialog.user);
            }}
          >
            <h2 id="hcp-user-dialog-title" className="text-lg font-semibold text-slate-900 mb-4">
              {dialog.kind === "create" ? "Add user" : `Edit ${dialog.user.name}`}
            </h2>

            {dialogError && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg p-3 mb-3">
                {dialogError}
              </p>
            )}

            <div className="space-y-3">
              <div>
                <FieldLabel label="Role" required />
                <UiSelect
                  className="input"
                  value={form.role}
                  disabled={dialog.kind === "edit"}
                  onChange={(e) => update("role", e.target.value as typeof form.role)}
                >
                  <option value="institution">Institution</option>
                  <option value="clinician">Clinician</option>
                </UiSelect>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel label="First name" required />
                  <UiInput
                    className="input"
                    value={form.firstName}
                    onChange={(e) => update("firstName", e.target.value)}
                    required
                  />
                  <FieldErrorMsg err={fieldErrors?.firstName} />
                </div>
                <div>
                  <FieldLabel label="Last name" required />
                  <UiInput
                    className="input"
                    value={form.lastName}
                    onChange={(e) => update("lastName", e.target.value)}
                    required
                  />
                  <FieldErrorMsg err={fieldErrors?.lastName} />
                </div>
              </div>

              <div>
                <FieldLabel label="Email" required />
                <UiInput
                  className="input"
                  type="email"
                  value={form.email}
                  disabled={dialog.kind === "edit"}
                  onChange={(e) => update("email", e.target.value)}
                  required
                />
                <FieldErrorMsg err={fieldErrors?.email} />
              </div>

              {dialog.kind === "create" && form.role === "institution" && (
                <div>
                  <FieldLabel label="Confirm email" required />
                  <UiInput
                    className="input"
                    type="email"
                    value={form.confirmEmail}
                    onChange={(e) => update("confirmEmail", e.target.value)}
                    required
                  />
                  <FieldErrorMsg err={fieldErrors?.confirmEmail} />
                </div>
              )}

              {form.role === "institution" ? (
                <>
                  <div>
                    <FieldLabel label="Username" required={dialog.kind === "create"} />
                    <UiInput
                      className="input"
                      value={form.userName}
                      disabled={dialog.kind === "edit"}
                      onChange={(e) => update("userName", e.target.value)}
                    />
                    <FieldErrorMsg err={fieldErrors?.userName} />
                  </div>
                  <div>
                    <FieldLabel label="Title" />
                    <UiInput
                      className="input"
                      value={form.title}
                      onChange={(e) => update("title", e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel label="Phone" required />
                    <PhoneInputField value={form.phone} onChange={(v) => update("phone", v)} />
                    <FieldErrorMsg err={fieldErrors?.phone} />
                  </div>
                  <CountryField
                    code={form.countryCode}
                    onCodeChange={(code) => selectCountry(update, code)}
                    err={fieldErrors?.country}
                  />
                  <StateField
                    countryCode={form.countryCode}
                    value={form.stateProvince}
                    onChange={(v) => update("stateProvince", v)}
                    err={fieldErrors?.stateProvince}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="City" required />
                      <UiInput
                        className="input"
                        value={form.city}
                        onChange={(e) => update("city", e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <FieldLabel label="Postal code" required />
                      <UiInput
                        className="input"
                        value={form.postalCode}
                        onChange={(e) => update("postalCode", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel label="Address" required />
                    <UiInput
                      className="input"
                      value={form.address1}
                      onChange={(e) => update("address1", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <FieldLabel label="Address line 2" />
                    <UiInput
                      className="input"
                      value={form.address2}
                      onChange={(e) => update("address2", e.target.value)}
                    />
                  </div>
                  <TimeZoneField
                    value={form.timeZone}
                    onChange={(v) => update("timeZone", v)}
                    err={fieldErrors?.timeZone}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="Company name" required />
                      <UiInput
                        className="input"
                        value={form.companyName}
                        onChange={(e) => update("companyName", e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <FieldLabel label="Account number" required />
                      <UiInput
                        className="input"
                        value={form.accountNumber}
                        onChange={(e) => update("accountNumber", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="Unique identifier" />
                      <UiInput
                        className="input"
                        value={form.uniqueIdentifier}
                        onChange={(e) => update("uniqueIdentifier", e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Institution name" />
                      <UiInput
                        className="input"
                        value={form.institutionName}
                        onChange={(e) => update("institutionName", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="Password" required={dialog.kind === "create"} />
                      <PasswordInput
                        value={form.password}
                        onChange={(e) => update("password", e.target.value)}
                        placeholder={
                          dialog.kind === "edit" ? "Leave blank to keep current" : undefined
                        }
                      />
                      <FieldErrorMsg err={fieldErrors?.password} />
                    </div>
                    <div>
                      <FieldLabel label="Confirm password" required={dialog.kind === "create"} />
                      <PasswordInput
                        value={form.confirmPassword}
                        onChange={(e) => update("confirmPassword", e.target.value)}
                      />
                      <FieldErrorMsg err={fieldErrors?.confirmPassword} />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <FieldLabel label="License ID" required />
                    <UiInput
                      className="input"
                      value={form.licenseId}
                      onChange={(e) => update("licenseId", e.target.value)}
                      required
                    />
                    <FieldErrorMsg err={fieldErrors?.licenseId} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="Job title" />
                      <UiInput
                        className="input"
                        value={form.jobTitle}
                        onChange={(e) => update("jobTitle", e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Location" />
                      <UiInput
                        className="input"
                        value={form.location}
                        onChange={(e) => update("location", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="Language" />
                      <UiInput
                        className="input"
                        value={form.language}
                        onChange={(e) => update("language", e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Phone" />
                      <PhoneInputField value={form.phone} onChange={(v) => update("phone", v)} />
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    Leave the password blank to invite the clinician — they cannot sign in until a
                    password is set.
                  </p>
                  <div>
                    <FieldLabel label="Password" />
                    <PasswordInput
                      value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                    />
                    <FieldErrorMsg err={fieldErrors?.password} />
                  </div>
                </>
              )}
            </div>

            {dialog.kind === "create" && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <FieldLabel label="Devices" />
                <p className="text-xs text-slate-500 mb-2">
                  Assign claimed devices now, or skip and use &ldquo;Manage&rdquo; on their row
                  later.
                </p>
                {devices.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No devices claimed yet. Use &ldquo;Add devices&rdquo; first.
                  </p>
                ) : (
                  <ul className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-lg">
                    {devices.map((d) => (
                      <li key={d.deviceId} className="flex items-start gap-3 px-3 py-2">
                        <UiInput
                          type="checkbox"
                          id={`create-device-${d.deviceId}`}
                          checked={selectedDeviceIds.has(d.deviceId)}
                          onChange={() => toggleDevice(d.deviceId)}
                          className="mt-1"
                        />
                        <label
                          htmlFor={`create-device-${d.deviceId}`}
                          className="flex-1 text-sm cursor-pointer"
                        >
                          <div className="font-medium text-slate-900">{d.deviceId}</div>
                          <div className="text-xs text-slate-500">
                            {d.model || "Not yet registered"}
                            {d.assignedTo.length
                              ? ` · also held by ${d.assignedTo.length} other${d.assignedTo.length === 1 ? "" : "s"}`
                              : ""}
                          </div>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <UiButton
                variant="secondary"
                type="button"
                className="btn-secondary"
                onClick={closeDialog}
                disabled={busy}
              >
                Cancel
              </UiButton>
              <UiButton
                variant="primary"
                type="submit"
                className="btn-primary disabled:opacity-50"
                disabled={busy}
              >
                {busy ? "Saving…" : dialog.kind === "create" ? "Add user" : "Save changes"}
              </UiButton>
            </div>
          </form>
        </Dialog>
      )}

      {dialog?.kind === "delete" && (
        <Dialog labelledBy="hcp-user-delete-title" onClose={closeDialog} busy={busy}>
          <div className="p-6">
            <h2 id="hcp-user-delete-title" className="text-lg font-semibold text-slate-900">
              Remove {dialog.user.name}
            </h2>
            <p className="text-sm text-red-700 mt-2 bg-red-50 rounded-lg p-3">
              {dialog.user.name} will no longer be able to sign in or access any devices. This
              can&apos;t be undone from here.
            </p>
            {dialogError && (
              <p role="alert" className="text-sm text-red-700 mt-2">
                {dialogError}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <UiButton
                variant="secondary"
                type="button"
                className="btn-secondary"
                onClick={closeDialog}
                disabled={busy}
              >
                Cancel
              </UiButton>
              <UiButton
                variant="danger"
                type="button"
                className="btn-danger disabled:opacity-50"
                onClick={() => submitDelete(dialog.user)}
                disabled={busy}
              >
                {busy ? "Removing…" : "Remove"}
              </UiButton>
            </div>
          </div>
        </Dialog>
      )}

      {dialog?.kind === "assign" && (
        <Dialog labelledBy="hcp-assign-title" onClose={closeDialog} busy={busy}>
          <div className="p-6">
            <h2 id="hcp-assign-title" className="text-lg font-semibold text-slate-900">
              Devices for {dialog.user.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Only devices your organization has claimed can be assigned.
            </p>
            {dialogError && (
              <div role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg p-3 mt-3">
                <p>{dialogError}</p>
                {conflicts && conflicts.length > 0 && (
                  <ul className="mt-2 ml-4 list-disc space-y-0.5">
                    {conflicts.map((c) => (
                      <li key={c.deviceId}>
                        {c.deviceId} — held by{" "}
                        {c.assignedTo.map((a) => assigneeLabel(users, a)).join(", ") ||
                          "another user"}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {devices.length === 0 ? (
              <p className="text-sm text-slate-500 mt-4">
                No devices claimed yet. Use &ldquo;Add devices&rdquo; first.
              </p>
            ) : (
              <ul className="mt-4 max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-lg">
                {devices.map((d) => {
                  const checked = selectedDeviceIds.has(d.deviceId);
                  const others = d.assignedTo.filter((a) => a.id !== dialog.user.id);
                  return (
                    <li key={d.deviceId} className="flex items-start gap-3 px-3 py-2">
                      <UiInput
                        type="checkbox"
                        id={`device-${d.deviceId}`}
                        checked={checked}
                        onChange={() => toggleDevice(d.deviceId)}
                        className="mt-1"
                      />
                      <label
                        htmlFor={`device-${d.deviceId}`}
                        className="flex-1 text-sm cursor-pointer"
                      >
                        <div className="font-medium text-slate-900">{d.deviceId}</div>
                        <div className="text-xs text-slate-500">
                          {d.model || "Not yet registered"}
                          {others.length
                            ? ` · also held by ${others.length} other${others.length === 1 ? "" : "s"}`
                            : ""}
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <UiButton
                variant="secondary"
                type="button"
                className="btn-secondary"
                onClick={closeDialog}
                disabled={busy}
              >
                Cancel
              </UiButton>
              <UiButton
                variant="primary"
                type="button"
                className="btn-primary disabled:opacity-50"
                onClick={() => submitAssign(dialog.user, Boolean(conflicts?.length))}
                disabled={busy}
              >
                {busy ? "Saving…" : conflicts?.length ? "Share anyway" : "Save assignment"}
              </UiButton>
            </div>
          </div>
        </Dialog>
      )}

      {dialog?.kind === "add-devices" && (
        <Dialog labelledBy="hcp-add-devices-title" onClose={closeDialog} busy={busy}>
          <form
            className="p-6"
            onSubmit={(e) => {
              e.preventDefault();
              submitAddDevices();
            }}
          >
            <h2 id="hcp-add-devices-title" className="text-lg font-semibold text-slate-900">
              Add devices
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Claim device IDs for your organization. You can assign them to institutions and
              clinicians afterwards.
            </p>
            {dialogError && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg p-3 mt-3">
                {dialogError}
              </p>
            )}
            <div className="mt-3">
              <FieldLabel label="Device IDs" required />
              <UiTextarea
                className="input min-h-[120px] font-mono text-sm"
                value={deviceIdsInput}
                onChange={(e) => setDeviceIdsInput(e.target.value)}
                placeholder={"TD-000123\nTD-000124, TD-000125"}
                required
              />
              <p className="text-xs text-slate-400 mt-1">
                One per line, or separated by commas or spaces.
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <UiButton
                variant="secondary"
                type="button"
                className="btn-secondary"
                onClick={closeDialog}
                disabled={busy}
              >
                Cancel
              </UiButton>
              <UiButton
                variant="primary"
                type="submit"
                className="btn-primary disabled:opacity-50"
                disabled={busy}
              >
                {busy ? "Adding…" : "Add devices"}
              </UiButton>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
