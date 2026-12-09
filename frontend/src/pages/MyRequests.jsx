
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Search,
  RefreshCw,
  Eye,
  Plus,
  Clock3,
  CheckCircle2,
  XCircle,
  FileText,
  ArrowUpRight,
  Filter,
  CalendarDays,
} from "lucide-react";

import { requestApi } from "../services/api";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [environmentFilter, setEnvironmentFilter] = useState("All");

  const loadRequests = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await requestApi.getMyRequests();
      setRequests(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to retrieve your access requests."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const summary = useMemo(() => ({
    total: requests.length,
    pending: requests.filter(r => r.status === "Pending").length,
    approved: requests.filter(r => r.status === "Approved").length,
    rejected: requests.filter(r => r.status === "Rejected").length,
  }), [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const keyword = search.toLowerCase();

      const matchesSearch = [
        request.applicationName,
        request.justification,
        `AR-${request.id}`,
      ].some(value =>
        String(value || "").toLowerCase().includes(keyword)
      );

      const matchesStatus =
        statusFilter === "All" ||
        request.status === statusFilter;

      const matchesEnvironment =
        environmentFilter === "All" ||
        request.environment === environmentFilter;

      return matchesSearch && matchesStatus && matchesEnvironment;
    });
  }, [requests, search, statusFilter, environmentFilter]);

  const summaryCards = [
    {
      title: "Total Requests",
      value: summary.total,
      icon: ClipboardList,
      iconStyle: "bg-blue-50 text-blue-600",
      valueStyle: "text-slate-900",
    },
    {
      title: "Pending",
      value: summary.pending,
      icon: Clock3,
      iconStyle: "bg-amber-50 text-amber-600",
      valueStyle: "text-amber-600",
    },
    {
      title: "Approved",
      value: summary.approved,
      icon: CheckCircle2,
      iconStyle: "bg-emerald-50 text-emerald-600",
      valueStyle: "text-emerald-600",
    },
    {
      title: "Rejected",
      value: summary.rejected,
      icon: XCircle,
      iconStyle: "bg-rose-50 text-rose-600",
      valueStyle: "text-rose-600",
    },
  ];

  return (
    <div className="space-y-7">

      {/* HEADER */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <span className="text-[10px] font-bold tracking-[1.5px] text-blue-600">
              REQUEST MANAGEMENT
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Requests
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor and track the status of your submitted access requests.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadRequests(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/requests/create"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={16} />
            New Request
          </Link>
        </div>

      </section>

      {/* SUMMARY CARDS */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  {card.title}
                </p>

                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconStyle}`}>
                  <Icon size={19} />
                </div>
              </div>

              <h2 className={`mt-3 text-3xl font-bold ${card.valueStyle}`}>
                {card.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* ERROR */}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* TABLE CONTAINER */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

          <div>
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Request History
              </h2>
            </div>

            <p className="mt-1 text-[11px] text-slate-400">
              Showing {filteredRequests.length} of {requests.length} requests
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search requests..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-400 sm:w-56"
              />
            </div>

            <div className="relative">
              <Filter
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-7 text-xs outline-none focus:border-blue-400 sm:w-36"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <select
              value={environmentFilter}
              onChange={(e) => setEnvironmentFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            >
              <option value="All">All Environments</option>
              <option value="Production">Production</option>
              <option value="NonProduction">Non-Production</option>
            </select>

          </div>

        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] border-collapse text-left">

            <thead className="bg-slate-50">
              <tr>
                {[
                  "REQUEST ID",
                  "APPLICATION",
                  "ENVIRONMENT",
                  "ACCESS LEVEL",
                  "APPROVAL STAGE",
                  "STATUS",
                  "SUBMITTED",
                  "ACTION",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-5 py-4 text-[9px] font-bold tracking-wider text-slate-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <RefreshCw size={22} className="mx-auto animate-spin text-blue-600" />
                    <p className="mt-3 text-xs text-slate-500">
                      Loading request history...
                    </p>
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <ClipboardList size={30} className="mx-auto text-slate-300" />

                    <p className="mt-4 text-sm font-semibold text-slate-700">
                      No requests found
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Try changing your filters or submit a new access request.
                    </p>

                    {requests.length === 0 && (
                      <Link
                        to="/requests/create"
                        className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        <Plus size={15} />
                        Create your first request
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <span className="text-xs font-bold text-blue-600">
                        AR-{String(request.id).padStart(4, "0")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600">
                          {request.applicationName?.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-xs font-semibold text-slate-800">
                          {request.applicationName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-600">
                      {request.environment === "NonProduction"
                        ? "Non-Production"
                        : request.environment}
                    </td>

                    <td className="px-5 py-4 text-xs font-medium text-slate-600">
                      {request.accessLevel}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-blue-50 px-2.5 py-1.5 text-[10px] font-semibold text-blue-700">
                        {request.currentApprovalStage || "Completed"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1.5 text-[10px] font-bold ring-1 ring-inset ${
                        statusStyles[request.status] ||
                        "bg-slate-100 text-slate-600 ring-slate-200"
                      }`}>
                        {request.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={14} className="text-slate-400" />
                        {formatDate(request.createdAtUtc)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        to={`/requests/${request.id}`}
                        title="View request details"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={15} />
                      </Link>
                    </td>
                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

        {/* FOOTER */}

        {!loading && filteredRequests.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-[10px] text-slate-400">
              Displaying {filteredRequests.length} request records
            </p>

            <p className="text-[10px] font-medium text-slate-500">
              AccessHub Request Management
            </p>
          </div>
        )}

      </section>

    </div>
  );
}
