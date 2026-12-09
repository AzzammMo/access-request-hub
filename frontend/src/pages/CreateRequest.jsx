
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  FilePlus2,
  Building2,
  Server,
  LockKeyhole,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Info,
  Loader2,
} from "lucide-react";

import { requestApi } from "../services/api";

const applications = [
  {
    id: 1,
    name: "CRM",
    description: "Customer Relationship Management",
    initials: "CR",
  },
  {
    id: 2,
    name: "Finance Portal",
    description: "Financial Operations Platform",
    initials: "FP",
  },
];

const environments = [
  {
    value: "NonProduction",
    label: "Non-Production",
    description: "Development, testing, and staging environments.",
  },
  {
    value: "Production",
    label: "Production",
    description: "Live production environment.",
  },
];

const accessLevels = [
  {
    value: "Read",
    label: "Read Only",
    description: "View application data without making changes.",
  },
  {
    value: "Write",
    label: "Read & Write",
    description: "View and modify permitted application data.",
  },
  {
    value: "Admin",
    label: "Administrator",
    description: "Administrative access to application functions.",
  },
];

export default function CreateRequest() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    applicationId: "",
    environment: "NonProduction",
    accessLevel: "Read",
    justification: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!form.applicationId) {
      setError("Please select an application.");
      return;
    }

    if (!form.justification.trim()) {
      setError("Business justification is required.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        clientRequestId: crypto.randomUUID(),
        applicationId: Number(form.applicationId),
        environment: form.environment,
        accessLevel: form.accessLevel,
        justification: form.justification.trim(),
      };

      const response = await requestApi.create(payload);

      const createdRequest = response.data.data;

      navigate(`/requests/${createdRequest.id}`, {
        state: {
          created: true,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit access request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedApplication = applications.find(
    (app) => String(app.id) === String(form.applicationId)
  );

  return (
    <div className="mx-auto max-w-5xl space-y-7">

      {/* HEADER */}

      <section>
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={15} />
          Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="text-[10px] font-bold tracking-[1.5px] text-blue-600">
                ACCESS MANAGEMENT
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Create Access Request
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Request access to enterprise applications for your operational needs.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <ShieldCheck size={19} className="text-emerald-600" />
            <div>
              <p className="text-[10px] font-bold text-emerald-700">
                SECURE SUBMISSION
              </p>
              <p className="text-[10px] text-emerald-600">
                Approval workflow enabled
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">

        {/* FORM */}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* APPLICATION */}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Building2 size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Application Information
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Select the application you need access to.
                </p>
              </div>
            </div>

            <div className="p-6">

              <label className="mb-3 block text-xs font-semibold text-slate-700">
                Target Application <span className="text-rose-500">*</span>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {applications.map((app) => {
                  const selected =
                    String(form.applicationId) === String(app.id);

                  return (
                    <button
                      type="button"
                      key={app.id}
                      onClick={() => updateField("applicationId", String(app.id))}
                      className={`relative rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100"
                          : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">

                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold ${
                          selected
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {app.initials}
                        </div>

                        {selected && (
                          <CheckCircle2 size={19} className="text-blue-600" />
                        )}

                      </div>

                      <h3 className="mt-4 text-sm font-bold text-slate-800">
                        {app.name}
                      </h3>

                      <p className="mt-1 text-[10px] leading-5 text-slate-500">
                        {app.description}
                      </p>
                    </button>
                  );
                })}

              </div>

              <p className="mt-3 text-[10px] text-slate-400">
                Select one application for each access request.
              </p>

            </div>
          </section>

          {/* ACCESS CONFIGURATION */}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Server size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Access Configuration
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Define the required environment and access privileges.
                </p>
              </div>
            </div>

            <div className="space-y-6 p-6">

              <div>
                <label className="mb-3 block text-xs font-semibold text-slate-700">
                  Environment <span className="text-rose-500">*</span>
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {environments.map((environment) => {
                    const selected =
                      form.environment === environment.value;

                    return (
                      <button
                        type="button"
                        key={environment.value}
                        onClick={() => updateField("environment", environment.value)}
                        className={`rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100"
                            : "border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800">
                            {environment.label}
                          </span>

                          {selected && (
                            <CheckCircle2 size={17} className="text-blue-600" />
                          )}
                        </div>

                        <p className="mt-2 text-[10px] leading-5 text-slate-500">
                          {environment.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs font-semibold text-slate-700">
                  Access Level <span className="text-rose-500">*</span>
                </label>

                <div className="space-y-3">
                  {accessLevels.map((level) => {
                    const selected = form.accessLevel === level.value;

                    return (
                      <button
                        type="button"
                        key={level.value}
                        onClick={() => updateField("accessLevel", level.value)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100"
                            : "border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}>
                          <LockKeyhole size={16} />
                        </div>

                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-800">
                            {level.label}
                          </p>
                          <p className="mt-1 text-[10px] leading-5 text-slate-500">
                            {level.description}
                          </p>
                        </div>

                        {selected && (
                          <CheckCircle2 size={18} className="shrink-0 text-blue-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          </section>

          {/* JUSTIFICATION */}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <ClipboardCheck size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Business Justification
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Explain why this access is required.
                </p>
              </div>
            </div>

            <div className="p-6">

              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Reason for Access <span className="text-rose-500">*</span>
              </label>

              <textarea
                value={form.justification}
                onChange={(e) => updateField("justification", e.target.value)}
                required
                maxLength={2000}
                rows={5}
                placeholder="Describe your operational responsibilities, business requirements, and why the requested access is necessary..."
                className="w-full resize-y rounded-lg border border-slate-200 p-4 text-xs leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />

              <div className="mt-2 flex justify-between">
                <p className="text-[10px] text-slate-400">
                  Provide a clear and relevant business justification.
                </p>
                <p className="text-[10px] text-slate-400">
                  {form.justification.length}/2000
                </p>
              </div>

            </div>
          </section>

          {/* ERROR */}

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs leading-5 text-rose-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* ACTIONS */}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <FilePlus2 size={16} />
                  Submit Access Request
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>

        </form>

        {/* SIDEBAR INFORMATION */}

        <aside className="space-y-5">

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center gap-2">
              <Info size={17} className="text-blue-600" />
              <h3 className="text-xs font-bold text-slate-800">
                Request Summary
              </h3>
            </div>

            <div className="mt-5 space-y-4">

              <div>
                <p className="text-[10px] text-slate-400">Application</p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {selectedApplication?.name || "Not selected"}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400">Environment</p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {environments.find(e => e.value === form.environment)?.label}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400">Access Level</p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {accessLevels.find(a => a.value === form.accessLevel)?.label}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-[10px] leading-5 text-slate-500">
                  Your request will be routed through the assigned approval workflow.
                </p>
              </div>

            </div>
          </div>

          <div className="rounded-xl bg-[#14274B] p-5 text-white">

            <ShieldCheck size={25} className="text-blue-300" />

            <h3 className="mt-4 text-sm font-bold">
              Security First
            </h3>

            <p className="mt-2 text-[11px] leading-6 text-blue-100/80">
              All access requests are subject to authorization checks and approval policies.
            </p>

          </div>

        </aside>

      </div>
    </div>
  );
}
