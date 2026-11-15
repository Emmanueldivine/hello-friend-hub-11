import React, { useState } from "react";

const links = [
  ["dashboard", "Dashboard"],
  ["my-assignments", "My Assignments"],
  ["new-assignment", "New Assignment"],
  ["wallet", "Wallet"],
  ["messages", "Messages"],
  ["notifications", "Notifications"],
  ["courses", "Courses"],
  ["settings", "Settings"],
  ["support", "Help & Support"],
];

function Brand() {
  return (
    <span className="flex items-center gap-[10px]">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffd700] text-[#0a1931]">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c4 3 8 3 12 0v-5M22 9v6" />
        </svg>
      </span>
      <span className="text-[18px] font-extrabold text-white">Unieveryhelp<span className="text-[#ffd700]">.com</span></span>
    </span>
  );
}

export default function StudentShell({ children, user, page, onNavigate, onLogout }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => setDrawerOpen(false);

  const navigate = (key) => {
    onNavigate?.(key);
    closeDrawer();
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-[#0a1931]">
      <header className="fixed left-0 right-0 top-0 z-[100] h-16 bg-[#0a1931]/95 text-white backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <button type="button" onClick={() => navigate("dashboard")} aria-label="Go to dashboard">
            <Brand />
          </button>
          <div className="hidden items-center gap-3 lg:flex">
            <span className="text-[14px] font-semibold text-white/80">@{user?.username || "student"}</span>
            <button type="button" onClick={() => navigate("settings")} className="rounded-xl border border-white/30 px-5 py-2 text-[14px] font-semibold hover:border-[#ffd700] hover:text-[#ffd700]">
              Settings
            </button>
          </div>
          <button
            id="menu-toggle"
            type="button"
            className="lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((open) => !open)}
          >
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </nav>
        <div
          id="mobile-menu"
          className={`${drawerOpen ? "" : "hidden"} fixed left-0 right-0 top-16 bottom-0 z-40 max-h-[80vh] overflow-y-auto bg-[#0a1931] p-6 lg:hidden`}
        >
          <div className="flex flex-col gap-[18px] text-[16px] font-medium text-white/80">
            {links.map(([key, label]) => (
              <button key={key} type="button" onClick={() => navigate(key)} className={`text-left hover:text-[#ffd700] ${page === key ? "text-[#ffd700]" : ""}`}>
                {label}
              </button>
            ))}
            {onLogout && <button type="button" onClick={() => { onLogout(); closeDrawer(); }} className="mt-2 border-t border-white/15 pt-4 text-left text-white/70">Log out</button>}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-10 pt-24 md:px-6">
        <aside className="hidden w-64 flex-none rounded-2xl bg-[#0a1931] p-4 text-white lg:block">
          <div className="mb-5 px-3 pt-2 text-[12px] font-bold uppercase tracking-[.12em] text-white/40">Student portal</div>
          <nav className="space-y-1">
            {links.map(([key, label]) => (
              <button key={key} type="button" onClick={() => navigate(key)} className={`flex w-full items-center rounded-xl px-4 py-[14px] text-left text-[14px] ${page === key ? "bg-[#ffd700] font-extrabold text-[#0a1931]" : "font-semibold text-white/60 hover:bg-white/10 hover:text-white"}`}>
                {label}
              </button>
            ))}
          </nav>
          {onLogout && <button type="button" onClick={onLogout} className="mt-3 w-full rounded-xl px-4 py-[14px] text-left text-[14px] font-semibold text-white/60 hover:bg-white/10 hover:text-white">Log out</button>}
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
