
import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  Inbox,
  ShieldCheck,
  ChevronDown,
  Menu,
  Bell,
  Search,
  PanelLeftClose,
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "./context/useAuth";

import Dashboard from "./pages/Dashboard";
import CreateRequest from "./pages/CreateRequest";
import MyRequests from "./pages/MyRequests";
import ApprovalInbox from "./pages/ApprovalInbox";
import RequestDetail from "./pages/RequestDetail";


/* =====================================================
   APPLICATION LAYOUT
===================================================== */

function AppLayout() {
  const { users, currentUser, switchUser } = useAuth();

  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const role = currentUser?.role;

  /* =====================================================
     SIDEBAR NAVIGATION CONFIGURATION
  ===================================================== */

  const menu = [
    {
      label: "Overview",
      items: [
        {
          label: "Dashboard",
          path: "/",
          icon: LayoutDashboard,
          visible: true,
        },
      ],
    },
    {
      label: "Access Management",
      items: [
        {
          label: "Create Request",
          path: "/requests/create",
          icon: FilePlus2,
          visible: role === "Requester",
        },
        {
          label: "My Requests",
          path: "/requests",
          icon: ClipboardList,
          visible: role === "Requester",
        },
        {
          label: "Approval Inbox",
          path: "/approvals",
          icon: Inbox,
          visible: ["Manager", "SystemOwner"].includes(role),
        },
      ],
    },
  ];

  /* =====================================================
     USER INFORMATION
  ===================================================== */

  const initials = currentUser?.fullName
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  /* =====================================================
     ACTIVE NAVIGATION LOGIC
  ===================================================== */

  const isRequestDetail =
    /^\/requests\/[^/]+$/.test(location.pathname) &&
    location.pathname !== "/requests/create";

  const isDetailMenuActive =
    isRequestDetail &&
    (
      role === "Requester"
        ? "/requests"
        : [ "Manager", "SystemOwner" ].includes(role)
          ? "/approvals"
          : null
    );

  const getMenuActiveState = (item, isActive) => {
    if (isActive) return true;

    return isDetailMenuActive === item.path;
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-40
          flex flex-col
          bg-[#101B31] text-white
          transition-all duration-300 ease-in-out
          ${
            sidebarOpen
              ? "w-[260px]"
              : "w-[78px]"
          }
        `}
      >

        {/* BRAND */}

        <div
          className={`
            flex h-[76px] shrink-0 items-center
            gap-3 border-b border-white/10
            ${sidebarOpen ? "px-6" : "justify-center px-3"}
          `}
        >

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-900/30">
            <ShieldCheck size={23} />
          </div>

          {sidebarOpen && (
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight">
                AccessHub
              </h1>

              <p className="text-[10px] font-medium tracking-[1.5px] text-slate-400">
                ENTERPRISE ACCESS
              </p>
            </div>
          )}

        </div>


        {/* NAVIGATION */}

        <nav className="flex-1 space-y-8 overflow-y-auto overflow-x-hidden px-3 py-7">

          {menu.map((group) => {

            const visibleItems = group.items.filter(
              (item) => item.visible
            );

            if (!visibleItems.length) return null;

            return (
              <div key={group.label}>

                {/* SECTION LABEL */}

                {sidebarOpen && (
                  <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.6px] text-slate-500">
                    {group.label}
                  </p>
                )}


                {/* MENU ITEMS */}

                <div className="space-y-1.5">

                  {visibleItems.map((item) => {

                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end
                        title={!sidebarOpen ? item.label : undefined}
                        aria-current={
                          getMenuActiveState(
                            item,
                            location.pathname === item.path
                          )
                            ? "page"
                            : undefined
                        }
                        className={({ isActive }) => {

                          const active = getMenuActiveState(
                            item,
                            isActive
                          );

                          return [
                            "flex items-center gap-3",
                            "rounded-xl px-3 py-3",
                            "text-[13px] font-semibold",
                            "transition-colors duration-200",
                            "focus-visible:outline-none",
                            "focus-visible:ring-2",
                            "focus-visible:ring-blue-400",
                            sidebarOpen
                              ? ""
                              : "justify-center",
                            active
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                              : "bg-transparent text-slate-400 hover:bg-white/10 hover:text-white",
                          ].join(" ");
                        }}
                      >

                        <Icon
                          size={19}
                          strokeWidth={2}
                          className="shrink-0"
                        />

                        {sidebarOpen && (
                          <span className="truncate">
                            {item.label}
                          </span>
                        )}

                      </NavLink>
                    );
                  })}

                </div>

              </div>
            );
          })}

        </nav>


        {/* SIDEBAR FOOTER */}

        <div className="shrink-0 border-t border-white/10 p-4">

          <div
            className={`
              flex items-center gap-3
              rounded-xl bg-white/5 p-3
              ${sidebarOpen ? "" : "justify-center"}
            `}
            title={!sidebarOpen ? "Secure Workspace" : undefined}
          >

            <ShieldCheck
              size={20}
              className="shrink-0 text-emerald-400"
            />

            {sidebarOpen && (
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white">
                  Secure Workspace
                </p>

                <p className="text-[10px] text-slate-400">
                  Access Management
                </p>
              </div>
            )}

          </div>

        </div>

      </aside>


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div
        className={`
          min-h-screen transition-all duration-300 ease-in-out
          ${
            sidebarOpen
              ? "ml-[260px]"
              : "ml-[78px]"
          }
        `}
      >

        {/* =================================================
            TOPBAR
        ================================================= */}

        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">

          {/* LEFT SECTION */}

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">

            {/* SIDEBAR TOGGLE */}

            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label={
                sidebarOpen
                  ? "Collapse sidebar"
                  : "Expand sidebar"
              }
              title={
                sidebarOpen
                  ? "Collapse sidebar"
                  : "Expand sidebar"
              }
            >

              {sidebarOpen ? (
                <PanelLeftClose size={20} />
              ) : (
                <Menu size={20} />
              )}

            </button>


            {/* PAGE BRANDING */}

            <div className="hidden min-w-0 sm:block">

              <h2 className="text-sm font-semibold text-slate-800">
                Access Management
              </h2>

              <p className="truncate text-[11px] text-slate-400">
                Enterprise Access Request Platform
              </p>

            </div>

          </div>


          {/* RIGHT SECTION */}

          <div className="flex items-center gap-2 sm:gap-4">

            {/* SEARCH DISPLAY */}

            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 lg:flex">

              <Search
                size={15}
                className="text-slate-400"
              />

              <span className="text-xs text-slate-400">
                Access management
              </span>

            </div>


            {/* NOTIFICATIONS */}

            <button
              type="button"
              className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              aria-label="Notifications"
              title="Notifications"
            >

              <Bell size={19} />

            </button>


            <div className="hidden h-8 w-px bg-slate-200 sm:block" />


            {/* USER SWITCHER */}

            <div className="flex items-center gap-2 sm:gap-3">

              {/* USER NAME */}

              <div className="hidden text-right sm:block">

                <p className="text-xs font-semibold text-slate-800">
                  {currentUser?.fullName}
                </p>

                <p className="text-[10px] text-slate-400">
                  {role}
                </p>

              </div>


              {/* USER AVATAR */}

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">

                {initials}

              </div>


              {/* DEMO USER SELECTOR */}

              <div className="relative">

                <select
                  value={currentUser?.email || ""}
                  onChange={(e) => switchUser(e.target.value)}
                  className="max-w-[115px] appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-2 pr-7 text-[10px] font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 sm:max-w-[145px] sm:pl-3 sm:text-[11px]"
                  aria-label="Switch demo user"
                >

                  {users.map((user) => (
                    <option
                      key={user.id}
                      value={user.email}
                    >
                      {user.fullName} — {user.role}
                    </option>
                  ))}

                </select>

                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                />

              </div>

            </div>

          </div>

        </header>


        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <main className="mx-auto min-h-[calc(100vh-145px)] w-full max-w-[1600px] p-5 md:p-8 lg:p-10">

          <Routes>

            {/* DASHBOARD */}

            <Route
              path="/"
              element={<Dashboard />}
            />


            {/* CREATE REQUEST */}

            <Route
              path="/requests/create"
              element={<CreateRequest />}
            />


            {/* MY REQUESTS */}

            <Route
              path="/requests"
              element={<MyRequests />}
            />


            {/* REQUEST DETAIL */}

            <Route
              path="/requests/:id"
              element={<RequestDetail />}
            />


            {/* APPROVAL INBOX */}

            <Route
              path="/approvals"
              element={<ApprovalInbox />}
            />


            {/* FALLBACK */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </main>


        {/* =================================================
            FOOTER
        ================================================= */}

        <footer className="border-t border-slate-200 bg-white px-5 py-4 sm:px-8">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <p className="text-[10px] text-slate-400 sm:text-[11px]">
              © 2026 AccessHub. Enterprise Access Management.
            </p>

            <p className="flex items-center gap-2 text-[10px] text-slate-400 sm:text-[11px]">

              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              Development Environment

            </p>

          </div>

        </footer>

      </div>

    </div>
  );
}


/* =====================================================
   APPLICATION ENTRY COMPONENT
===================================================== */

export default function App() {

  const {
    loading,
    currentUser,
    authError,
  } = useAuth();


  /* AUTHENTICATION LOADING */

  if (loading) {

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="text-sm font-medium text-slate-600">
            Loading AccessHub...
          </p>

        </div>

      </div>
    );

  }


  /* AUTHENTICATION ERROR */

  if (!currentUser) {

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

          <ShieldCheck
            size={36}
            className="mb-5 text-blue-600"
          />

          <h2 className="text-xl font-bold text-slate-900">
            Authentication Error
          </h2>

          <p className="mt-3 text-sm text-red-600">
            {authError || "Unable to initialize demo user."}
          </p>

          <button
            type="button"
            className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            onClick={() => window.location.reload()}
          >
            Retry Connection
          </button>

        </div>

      </div>
    );

  }


  /* AUTHENTICATED APPLICATION */

  return <AppLayout />;

}
