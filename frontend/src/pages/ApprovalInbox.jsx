
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Inbox,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Clock3,
  Eye,
  ShieldCheck,
  FileText,
  AlertCircle,
  X,
  ArrowRight,
} from "lucide-react";

import { approvalApi } from "../services/api";

const statusStyle = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function ApprovalInbox() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("All");

  const [rejectingRequest, setRejectingRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const loadInbox = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await approvalApi.getInbox();
      setRequests(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to retrieve approval requests."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  const handleApprove = async (request) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve request AR-${String(request.id).padStart(4, "0")}?`
    );

    if (!confirmed) return;

    setProcessingId(request.id);
    setError("");
    setSuccess("");

    try {
      const response = await approvalApi.approve(request.id, {
        version: request.version,
      });

      setSuccess(
        response.data?.message || "Request approved successfully."
      );

      await loadInbox(true);
    } catch (err) {
      setError(
        err.response?.status === 409
          ? "This request has changed. Refresh the inbox and try again."
          : err.response?.data?.message || "Approval failed."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectingRequest || !rejectionReason.trim()) {
      setError("A rejection reason is required.");
      return;
    }

    const request = rejectingRequest;

    setProcessingId(request.id);
    setError("");
    setSuccess("");

    try {
      const response = await approvalApi.reject(request.id, {
        version: request.version,
        reason: rejectionReason.trim(),
      });

      setSuccess(
        response.data?.message || "Request rejected successfully."
      );

      setRejectingRequest(null);
      setRejectionReason("");

      await loadInbox(true);
    } catch (err) {
      setError(
        err.response?.status === 409
          ? "This request has changed. Refresh the inbox and try again."
          : err.response?.data?.message || "Rejection failed."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests = requests.filter((request) => {
    const keyword = search.toLowerCase();

    const matchesSearch = [
      request.requesterName,
      request.applicationName,
      `AR-${request.id}`,
    ].some((value) =>
      String(value || "").toLowerCase().includes(keyword)
    );

    const matchesStage =
      filterStage === "All" ||
      request.currentApprovalStage === filterStage;

    return matchesSearch && matchesStage;
  });

  const pendingCount = requests.length;

  const stageOptions = [
    "All",
    ...new Set(requests.map((r) => r.currentApprovalStage).filter(Boolean)),
  ];

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <span className="text-[10px] font-bold tracking-[1.5px] text-blue-600">
              WORKFLOW MANAGEMENT
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Approval Inbox
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review, evaluate, and process assigned access requests.
          </p>
        </div>

        <button
          onClick={() => loadInbox(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Inbox
        </button>
      </section>

      {/* SUMMARY */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Pending Approvals
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {pendingCount}
              </h2>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={22} />
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            Requests currently assigned to you.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Manager / Owner Workflow
              </p>
              <h2 className="mt-2 text-lg font-bold text-slate-900">
                Two-stage approval
              </h2>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShieldCheck size={22} />
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            Approval actions follow the assigned workflow stage.
          </p>
        </div>
      </section>

      {/* NOTIFICATIONS */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* SEARCH AND FILTER */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Assigned Requests
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              {filteredRequests.length} requests found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search requester or application..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-blue-400 sm:w-64"
              />
            </div>

            <select
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            >
              {stageOptions.map((stage) => (
                <option key={stage} value={stage}>
                  {stage === "All" ? "All stages" : stage}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* REQUEST CARDS */}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-20 text-center">
          <RefreshCw size={24} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading approval inbox...
          </p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox size={27} />
          </div>
          <h3 className="mt-4 text-sm font-bold text-slate-800">
            No approval requests found
          </h3>
          <p className="mt-2 text-xs text-slate-500">
            There are no requests matching your current filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <article
              key={request.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileText size={21} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-blue-600">
                      AR-{String(request.id).padStart(4, "0")}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">
                      {request.applicationName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Submitted by {request.requesterName}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${statusStyle[request.status] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
                    {request.status}
                  </span>

                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-semibold text-blue-700">
                    {request.currentApprovalStage} Approval
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5 px-5 py-5 md:grid-cols-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Environment
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    {request.environment}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Access Level
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    {request.accessLevel}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Assigned Approver
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    {request.assignedApproverName || "Current user"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Request Version
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    v{request.version}
                  </p>
                </div>
              </div>

              <div className="mx-5 rounded-lg bg-slate-50 p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Business Justification
                </p>
                <p className="text-xs leading-6 text-slate-600">
                  {request.justification}
                </p>
              </div>

              <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to={`/requests/${request.id}`}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  <Eye size={15} />
                  View request details
                  <ArrowRight size={14} />
                </Link>

                <div className="flex gap-2">
                  <button
                    disabled={processingId === request.id}
                    onClick={() => {
                      setRejectingRequest(request);
                      setRejectionReason("");
                      setError("");
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle size={15} />
                    Reject
                  </button>

                  <button
                    disabled={processingId === request.id}
                    onClick={() => handleApprove(request)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {processingId === request.id ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    Approve
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* REJECTION MODAL */}

      {rejectingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <XCircle size={22} />
              </div>

              <button
                onClick={() => setRejectingRequest(null)}
                disabled={processingId === rejectingRequest.id}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Reject Access Request
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              You are rejecting request AR-
              {String(rejectingRequest.id).padStart(4, "0")}.
              Please provide a clear business reason for this decision.
            </p>

            <label className="mt-5 block text-xs font-semibold text-slate-700">
              Rejection Reason <span className="text-rose-500">*</span>
            </label>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Explain why this access request cannot be approved..."
              className="mt-2 w-full resize-none rounded-lg border border-slate-200 p-3 text-xs leading-6 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />

            <p className="mt-1 text-right text-[10px] text-slate-400">
              {rejectionReason.length}/1000
            </p>

            {error && (
              <p className="mt-2 text-xs text-rose-600">{error}</p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                disabled={processingId === rejectingRequest.id}
                onClick={() => setRejectingRequest(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                disabled={!rejectionReason.trim() || processingId === rejectingRequest.id}
                onClick={handleReject}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={15} />
                {processingId === rejectingRequest.id ? "Processing..." : "Confirm Rejection"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
