
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  UserRound,
  Building2,
  Server,
  LockKeyhole,
  Clock3,
  CheckCircle2,
  XCircle,
  CircleDot,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  GitBranch,
  History,
  Fingerprint,
} from "lucide-react";

import { requestApi } from "../services/api";
import { useAuth } from "../context/useAuth";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function DetailItem({ label, value }) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-[11px] text-slate-500">
        {label}
      </span>

      <span className="text-xs font-semibold text-slate-800 sm:text-right">
        {value || "—"}
      </span>
    </div>
  );
}

function TimelineIcon({ action }) {
  const normalized = String(action || "").toLowerCase();

  if (normalized.includes("reject")) {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-600 ring-4 ring-white">
        <XCircle size={17} />
      </div>
    );
  }

  if (normalized.includes("approv")) {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-4 ring-white">
        <CheckCircle2 size={17} />
      </div>
    );
  }

  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-600 ring-4 ring-white">
      <CircleDot size={17} />
    </div>
  );
}

export default function RequestDetail() {
  const { id } = useParams();
  const location = useLocation();

  const { currentUser } = useAuth();

  const [request, setRequest] = useState(null);
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);
  const [auditError, setAuditError] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      setError("");
      setAuditError("");

      try {
        const response = await requestApi.getById(id);

        if (!active) return;

        const requestData = response.data.data;
        setRequest(requestData);

        try {
          const auditResponse = await requestApi.getAudit(id);

          if (active) {
            setAudit(auditResponse.data.data || []);
          }
        } catch (auditErr) {
          if (active) {
            setAuditError(
              auditErr.response?.data?.message ||
              "Unable to retrieve audit history."
            );
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to retrieve request details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();

    return () => {
      active = false;
    };
  }, [id]);

  const isRequester = currentUser?.role === "Requester";

  const backPath = isRequester ? "/requests" : "/approvals";

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white">
        <RefreshCw size={26} className="animate-spin text-blue-600" />
        <p className="mt-4 text-xs text-slate-500">
          Loading request details...
        </p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-10 text-center">
        <AlertCircle size={30} className="mx-auto text-rose-500" />

        <h2 className="mt-4 text-base font-bold text-slate-900">
          Unable to load request
        </h2>

        <p className="mt-2 text-xs text-slate-500">
          {error || "Request not found."}
        </p>

        <Link
          to={backPath}
          className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-600"
        >
          <ArrowLeft size={15} />
          Back
        </Link>
      </div>
    );
  }

  const stages = [
    {
      name: "Request Submitted",
      completed: true,
    },
    {
      name: "Manager Approval",
      completed:
        request.status === "Approved" ||
        request.status === "Rejected" ||
        request.currentApprovalStage === "SystemOwner",
      rejected:
        request.status === "Rejected" &&
        request.currentApprovalStage === "Manager",
    },
    {
      name: "System Owner Approval",
      completed: request.status === "Approved",
      rejected:
        request.status === "Rejected" &&
        request.currentApprovalStage === "SystemOwner",
    },
  ];

  const isRejected = request.status === "Rejected";

  return (
    <div className="space-y-7">

      {/* HEADER */}

      <section>

        <Link
          to={backPath}
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={15} />
          Back to {isRequester ? "My Requests" : "Approval Inbox"}
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="text-[10px] font-bold tracking-[1.5px] text-blue-600">
                REQUEST DETAILS
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              AR-{String(request.id).padStart(4, "0")}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review request information, approval status, and audit history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-4 py-2 text-[11px] font-bold ring-1 ring-inset ${
              statusStyles[request.status] ||
              "bg-slate-100 text-slate-600 ring-slate-200"
            }`}>
              {request.status}
            </span>

            <span className="rounded-full bg-blue-50 px-4 py-2 text-[11px] font-semibold text-blue-700">
              {request.currentApprovalStage || "Completed"}
            </span>
          </div>

        </div>
      </section>

      {/* SUCCESS MESSAGE */}

      {location.state?.created && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-700">
          <CheckCircle2 size={18} />
          Access request submitted successfully. Your request is now in the approval workflow.
        </div>
      )}

      {/* STATUS BANNER */}

      <section className={`rounded-xl border p-5 ${
        request.status === "Approved"
          ? "border-emerald-200 bg-emerald-50"
          : request.status === "Rejected"
          ? "border-rose-200 bg-rose-50"
          : "border-amber-200 bg-amber-50"
      }`}>

        <div className="flex items-start gap-4">

          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            request.status === "Approved"
              ? "bg-emerald-100 text-emerald-700"
              : request.status === "Rejected"
              ? "bg-rose-100 text-rose-700"
              : "bg-amber-100 text-amber-700"
          }`}>
            {request.status === "Approved" ? (
              <CheckCircle2 size={22} />
            ) : request.status === "Rejected" ? (
              <XCircle size={22} />
            ) : (
              <Clock3 size={22} />
            )}
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {request.status === "Approved"
                ? "Access Request Approved"
                : request.status === "Rejected"
                ? "Access Request Rejected"
                : "Awaiting Approval"}
            </h2>

            <p className="mt-1 text-xs leading-6 text-slate-600">
              {request.status === "Approved"
                ? "The requested access has successfully passed the approval workflow."
                : request.status === "Rejected"
                ? "This request has been rejected. Review the audit timeline for the recorded decision."
                : `Your request is currently at the ${request.currentApprovalStage || "approval"} stage.`}
            </p>
          </div>

        </div>

      </section>

      {/* MAIN GRID */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">

        {/* REQUEST INFORMATION */}

        <div className="space-y-6">

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <FileText size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Request Information
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  General request details and ownership.
                </p>
              </div>
            </div>

            <div className="p-6">

              <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">

                <DetailItem
                  label="Request ID"
                  value={`AR-${String(request.id).padStart(4, "0")}`}
                />

                <DetailItem
                  label="Request Version"
                  value={`v${request.version}`}
                />

                <DetailItem
                  label="Requester"
                  value={request.requesterName}
                />

                <DetailItem
                  label="Application"
                  value={request.applicationName}
                />

                <DetailItem
                  label="Assigned Approver"
                  value={request.assignedApproverName}
                />

                <DetailItem
                  label="Policy Version"
                  value={request.policyVersion}
                />

                <DetailItem
                  label="Created At"
                  value={formatDate(request.createdAtUtc)}
                />

                <DetailItem
                  label="Last Updated"
                  value={formatDate(request.updatedAtUtc)}
                />

              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-5">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-800">
                    Business Justification
                  </h3>
                </div>

                <p className="mt-3 text-xs leading-7 text-slate-600">
                  {request.justification}
                </p>
              </div>

            </div>
          </section>

          {/* ACCESS CONFIGURATION */}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <LockKeyhole size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Access Configuration
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Requested application permissions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <Building2 size={19} className="text-blue-600" />
                <p className="mt-4 text-[10px] text-slate-400">
                  APPLICATION
                </p>
                <p className="mt-1 text-xs font-bold text-slate-800">
                  {request.applicationName}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <Server size={19} className="text-violet-600" />
                <p className="mt-4 text-[10px] text-slate-400">
                  ENVIRONMENT
                </p>
                <p className="mt-1 text-xs font-bold text-slate-800">
                  {request.environment === "NonProduction"
                    ? "Non-Production"
                    : request.environment}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <ShieldCheck size={19} className="text-emerald-600" />
                <p className="mt-4 text-[10px] text-slate-400">
                  ACCESS LEVEL
                </p>
                <p className="mt-1 text-xs font-bold text-slate-800">
                  {request.accessLevel}
                </p>
              </div>

            </div>

          </section>

        </div>

        {/* WORKFLOW SIDEBAR */}

        <aside className="space-y-6">

          {/* APPROVAL PROGRESS */}

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <GitBranch size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Approval Progress
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Request lifecycle
                </p>
              </div>
            </div>

            <div className="mt-7 space-y-6">

              {stages.map((stage, index) => (
                <div key={stage.name} className="relative flex gap-4">

                  {index !== stages.length - 1 && (
                    <div className={`absolute left-[15px] top-9 h-[calc(100%+12px)] w-px ${
                      stage.completed ? "bg-emerald-300" : "bg-slate-200"
                    }`} />
                  )}

                  <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    stage.rejected
                      ? "bg-rose-100 text-rose-600"
                      : stage.completed
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                  }`}>
                    {stage.rejected ? (
                      <XCircle size={16} />
                    ) : stage.completed ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <span className="text-xs font-bold">{index + 1}</span>
                    )}
                  </div>

                  <div className="pt-1">
                    <p className="text-xs font-bold text-slate-800">
                      {stage.name}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {stage.rejected
                        ? "Request rejected at this stage."
                        : stage.completed
                        ? "Stage completed."
                        : !isRejected && request.status === "Pending" &&
                          (
                            (index === 1 && request.currentApprovalStage === "Manager") ||
                            (index === 2 && request.currentApprovalStage === "SystemOwner")
                          )
                        ? "Currently awaiting approval."
                        : "Not yet completed."}
                    </p>
                  </div>

                </div>
              ))}

              {isRejected && (
                <div className="rounded-lg border border-rose-100 bg-rose-50 p-3">
                  <p className="text-[10px] font-semibold text-rose-700">
                    Workflow terminated
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-rose-600">
                    The rejection decision has ended the approval process.
                  </p>
                </div>
              )}

            </div>

          </section>

          {/* AUDIT TIMELINE */}

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <History size={20} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Audit Timeline
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Recorded request activities
                </p>
              </div>
            </div>

            {auditError && (
              <div className="mt-5 rounded-lg bg-amber-50 p-3 text-[10px] leading-5 text-amber-700">
                {auditError}
              </div>
            )}

            {!auditError && audit.length === 0 ? (
              <div className="py-10 text-center">
                <History size={25} className="mx-auto text-slate-300" />
                <p className="mt-3 text-xs text-slate-500">
                  No audit events available.
                </p>
              </div>
            ) : (
              <div className="mt-7 space-y-6">
                {audit.map((event, index) => (
                  <div key={event.id} className="relative flex gap-3">

                    {index !== audit.length - 1 && (
                      <div className="absolute left-[17px] top-10 h-[calc(100%+8px)] w-px bg-slate-200" />
                    )}

                    <TimelineIcon action={event.action} />

                    <div className="min-w-0 flex-1 pb-1">
                      <p className="text-xs font-bold text-slate-800">
                        {event.action}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        Performed by {event.actorName || "System"}
                      </p>

                      {(event.fromStatus || event.toStatus) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px]">
                          {event.fromStatus && (
                            <span className="rounded bg-slate-100 px-2 py-1 text-slate-600">
                              {event.fromStatus}
                            </span>
                          )}

                          {event.fromStatus && event.toStatus && (
                            <span className="text-slate-400">→</span>
                          )}

                          {event.toStatus && (
                            <span className="rounded bg-blue-50 px-2 py-1 text-blue-700">
                              {event.toStatus}
                            </span>
                          )}
                        </div>
                      )}

                      {event.reason && (
                        <div className="mt-2 rounded-lg bg-rose-50 p-3 text-[10px] leading-5 text-rose-700">
                          <strong>Reason:</strong> {event.reason}
                        </div>
                      )}

                      <p className="mt-2 text-[10px] text-slate-400">
                        {formatDate(event.createdAtUtc)}
                      </p>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </section>

          {/* REFERENCE */}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-600">
              <Fingerprint size={17} />
              <span className="text-[11px] font-bold">
                Request Integrity
              </span>
            </div>

            <p className="mt-3 text-[10px] leading-5 text-slate-500">
              This request is associated with a unique client request identifier and a version-controlled workflow.
            </p>

            <p className="mt-3 break-all font-mono text-[9px] text-slate-400">
              {request.clientRequestId}
            </p>

          </div>

        </aside>

      </div>

    </div>
  );
}
