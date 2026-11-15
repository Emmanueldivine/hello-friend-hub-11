import React, { useMemo, useState } from "react";

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;
const statusFor = (a) => {
  const s = String(a.status || "").toLowerCase();
  if (["completed", "ready", "delivered"].includes(s) || a.staffFile) return "completed";
  if (s.includes("review")) return "under-review";
  if (["in_progress", "in progress", "processing", "assigned"].includes(s)) return "in-progress";
  return "received";
};
const statusLabel = (s) => ({ received: "Received", "in-progress": "In Progress", "under-review": "Under Review", completed: "Completed" }[s] || s);

function AssignmentCard({ assignment, onOpen }) {
  const status = statusFor(assignment);
  return <button type="button" onClick={() => onOpen?.(assignment)} className="w-full rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5 text-left transition hover:border-[#0a1931]">
    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-[15px] font-bold text-[#0a1931]">{assignment.title || "Untitled assignment"}</p><p className="mt-1 text-[12px] text-[#64748b]">{assignment.courseCode || "Course not specified"} · {assignment.id || ""}</p></div><span className="rounded-full bg-[#fff8dc] px-3 py-1 text-[11px] font-bold text-[#0a1931]">{statusLabel(status)}</span></div>
    <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-3"><span className="text-[12px] text-[#64748b]">Amount paid</span><b className="text-[15px] text-[#0a1931]">{money(assignment.price)}</b></div>
  </button>;
}

export function AssignmentDetail({ assignment, onBack }) {
  if (!assignment) return <div className="rounded-2xl border border-dashed border-[#e2e8f0] bg-white p-10 text-center text-[#64748b]">Assignment not found. <button className="ml-1 font-bold text-[#0a1931] underline" onClick={onBack}>Back to assignments</button></div>;
  return <section><button onClick={onBack} className="mb-4 text-[13px] font-semibold text-[#64748b]">← My Assignments</button><p className="text-[13px] text-[#64748b]">{assignment.courseCode || ""} · {assignment.pages || 1} pages</p><h1 className="mt-1 text-[26px] font-extrabold text-[#0a1931]">{assignment.title || "Untitled assignment"}</h1><div className="mt-5 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6"><b className="text-[13px] text-[#0a1931]">Description</b><p className="mt-2 whitespace-pre-line text-[14px] leading-6 text-[#64748b]">{assignment.description || "No description provided."}</p>{assignment.file?.name && <p className="mt-4 rounded-xl bg-[#f8fafc] p-3 text-[13px]">Attached file: {assignment.file.name}</p>}<div className="mt-5 flex justify-between border-t border-[#e2e8f0] pt-4"><span className="text-[13px] text-[#64748b]">Amount paid</span><b className="text-[20px]">{money(assignment.price)}</b></div></div></section>;
}

export default function Assignments({ assignments = [], onOpen, onNewAssignment }) {
  const [filter, setFilter] = useState("all");
  const filtered = useMemo(() => assignments.filter((a) => filter === "all" || statusFor(a) === filter), [assignments, filter]);
  return <section><p className="text-[15px] text-[#64748b]">Track and manage your assignments</p><div className="mt-5 flex flex-wrap items-center gap-3"><select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter assignments by status" className="h-12 rounded-xl border-[1.5px] border-[#e2e8f0] bg-white px-4 text-[14px] font-semibold text-[#0a1931]"><option value="all">All assignments</option><option value="received">Received</option><option value="in-progress">In Progress</option><option value="under-review">Under Review</option><option value="completed">Completed</option></select><button onClick={onNewAssignment} className="rounded-xl bg-[#ffd700] px-6 py-3 text-[14px] font-bold text-[#0a1931]">＋ New Assignment</button></div>{filtered.length ? <div className="mt-6 grid gap-4 md:grid-cols-2">{filtered.map((a, i) => <AssignmentCard key={a.id || i} assignment={a} onOpen={onOpen} />)}</div> : <div className="mt-8 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-10 text-center"><b className="text-[18px] text-[#0a1931]">No assignments yet</b><p className="mt-2 text-[14px] text-[#64748b]">Click New Assignment to create your first order.</p></div>}</section>;
}
