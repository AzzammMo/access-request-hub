
import {
  FilePlus2,
  ClipboardList,
  Inbox,
  ShieldCheck,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Activity,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function Dashboard() {
  const { currentUser } = useAuth();

  const role = currentUser?.role;

  const modules = [
    {
      title: "Create Access Request",
      description: "Submit a new application access request.",
      path: "/requests/create",
      icon: FilePlus2,
      color: "blue",
      visible: role === "Requester",
    },
    {
      title: "My Requests",
      description: "Monitor and track your submitted requests.",
      path: "/requests",
      icon: ClipboardList,
      color: "violet",
      visible: role === "Requester",
    },
    {
      title: "Approval Inbox",
      description: "Review and process assigned access requests.",
      path: "/approvals",
      icon: Inbox,
      color: "emerald",
      visible: ["Manager", "SystemOwner"].includes(role),
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="space-y-8">

      {/* WELCOME */}

      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <span className="text-[11px] font-bold tracking-[1.5px] text-blue-600">
              WORKSPACE OVERVIEW
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Welcome back, {currentUser?.fullName}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your application access and approval workflows.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <ShieldCheck size={21} />
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Current role
            </p>

            <p className="mt-1 text-sm font-bold text-slate-800">
              {role}
            </p>
          </div>

        </div>

      </section>

      {/* SYSTEM STATUS */}

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#14274B] to-[#1D4380] p-6 text-white shadow-lg shadow-blue-900/10 md:p-8">

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">

          <div className="max-w-xl">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-blue-100">
              <Activity size={13} />
              ACCESS MANAGEMENT WORKSPACE
            </div>

            <h2 className="text-xl font-bold md:text-2xl">
              Your access, managed securely.
            </h2>

            <p className="mt-3 text-sm leading-6 text-blue-100/80">
              AccessHub provides a centralized platform for managing
              application access requests, approvals, and audit activities.
            </p>

          </div>

          <div className="flex h-24 w-24 shrink-0 items-center justify-center self-start rounded-2xl border border-white/15 bg-white/10 md:self-center">
            <ShieldCheck size={48} strokeWidth={1.4} />
          </div>

        </div>

        <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-16 h-48 w-48 rounded-full border border-white/10" />

      </section>

      {/* QUICK ACCESS */}

      <section>

        <div className="mb-5 flex items-center justify-between">

          <div>
            <h2 className="text-base font-bold text-slate-900">
              Quick Access
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Access the tools available for your role.
            </p>
          </div>

          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500">
            {modules.filter(item => item.visible).length} MODULES
          </span>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {modules.filter(item => item.visible).map(item => {
            const Icon = item.icon;

            return (
              <Link
                to={item.path}
                key={item.title}
                className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/50"
              >

                <div className="mb-5 flex items-center justify-between">

                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorStyles[item.color]}`}>
                    <Icon size={23} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-slate-300 transition group-hover:text-blue-600"
                  />

                </div>

                <h3 className="text-sm font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">
                  {item.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-blue-600">
                  Open module
                  <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                </div>

              </Link>
            );
          })}

        </div>

      </section>

      {/* WORKFLOW INFORMATION */}

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Clock3 size={20} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Approval Workflow
              </h3>
              <p className="text-xs text-slate-500">
                How access requests are processed.
              </p>
            </div>

          </div>

          <div className="space-y-4">

            {[
              { title: "Request Submission", desc: "Requester submits an access request." },
              { title: "Manager Approval", desc: "Manager reviews the business justification." },
              { title: "System Owner Approval", desc: "Additional approval for high-risk access." },
              { title: "Request Completion", desc: "Final decision is recorded in the audit trail." },
            ].map((step, index) => (
              <div className="flex gap-3" key={step.title}>

                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-blue-600">
                  {index + 1}
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    {step.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {step.desc}
                  </p>
                </div>

              </div>
            ))}

          </div>

        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Security & Governance
              </h3>
              <p className="text-xs text-slate-500">
                Built-in access management controls.
              </p>
            </div>

          </div>

          <div className="space-y-4">

            {[
              {
                title: "Role-based Authorization",
                desc: "Actions are restricted according to user roles.",
                icon: ShieldCheck,
              },
              {
                title: "Approval Accountability",
                desc: "Every decision is associated with its actor.",
                icon: CheckCircle2,
              },
              {
                title: "Audit Trail",
                desc: "Request transitions are recorded for review.",
                icon: ClipboardList,
              },
              {
                title: "Data Integrity",
                desc: "Request updates use version-based concurrency.",
                icon: XCircle,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div className="flex items-start gap-3" key={item.title}>

                  <Icon size={17} className="mt-0.5 shrink-0 text-emerald-600" />

                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {item.title}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      {item.desc}
                    </p>
                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* FOOTNOTE */}

      <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-4 py-3">

        <ShieldCheck size={16} className="shrink-0 text-blue-600" />

        <p className="text-[11px] leading-5 text-blue-800">
          Your workspace access and available actions are determined by your assigned role.
        </p>

      </div>

    </div>
  );
}
