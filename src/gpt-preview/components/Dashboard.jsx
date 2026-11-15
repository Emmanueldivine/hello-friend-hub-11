import React from "react";

const money = (value) => "₦" + Number(value || 0).toLocaleString("en-NG");

export default function Dashboard({ assignments = [], walletBalance = 0, onNavigate }) {
  const recent = assignments.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[14px] font-semibold text-[#64748b]">Student dashboard</p>
        <h1 className="mt-1 text-[26px] font-extrabold text-[#0a1931]">Welcome back</h1>
        <p className="mt-2 text-[14px] text-[#64748b]">Manage your assignments and academic support.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="wallet-card rounded-2xl bg-[#0a1931] p-6 text-white shadow-sm">
          <p className="text-[13px] font-medium text-white/70">Wallet balance</p>
          <p className="mt-3 text-3xl font-extrabold">{money(walletBalance)}</p>
          <button type="button" onClick={() => onNavigate?.("wallet")} className="mt-5 rounded-xl bg-[#ffd700] px-5 py-3 text-[13px] font-bold text-[#0a1931]">
            View wallet
          </button>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eef2f7]">
          <p className="text-[13px] font-medium text-[#64748b]">Total assignments</p>
          <p className="mt-3 text-3xl font-extrabold text-[#0a1931]">{assignments.length}</p>
          <button type="button" onClick={() => onNavigate?.("my-assignments")} className="mt-5 rounded-xl border border-[#e2e8f0] px-5 py-3 text-[13px] font-bold text-[#0a1931]">
            View assignments
          </button>
        </section>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#eef2f7] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0a1931]">Recent assignments</h2>
            <p className="mt-1 text-[13px] text-[#64748b]">Your latest submitted work</p>
          </div>
          <button type="button" onClick={() => onNavigate?.("new-assignment")} className="btn">New Assignment</button>
        </div>
        {recent.length === 0 ? (
          <p className="mt-6 rounded-xl bg-[#f8fafc] p-5 text-[14px] text-[#64748b]">No assignments to display yet.</p>
        ) : (
          <div className="mt-5 divide-y divide-[#eef2f7]">
            {recent.map((assignment) => (
              <div key={assignment.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-bold text-[#0a1931]">{assignment.title}</p>
                  <p className="mt-1 text-[12px] text-[#64748b]">{assignment.courseCode || "Course not specified"}</p>
                </div>
                <span className="rounded-full bg-[#fff8dc] px-3 py-1 text-[11px] font-bold text-[#0a1931]">{assignment.status || "Received"}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
