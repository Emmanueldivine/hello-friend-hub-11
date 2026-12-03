import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";
import { Link } from "./Nav";
import AppShell from "./AppShell";
import AssignmentCard, { DownloadModal } from "./AssignmentCard";
import { items, phaseOf, downloadWork } from "../lib/helpers";

const statusOf = (a) => {
  const p = phaseOf(a).phase;
  return p === 4 ? "completed" : p === 3 ? "under-review" : p === 2 ? "in-progress" : "received";
};

/**
 * My Assignments list.
 * Props: onLogout, toast (provided by the root app). Navigation via <Link>/useNavigate().
 */
export default function MyAssignments({ onLogout, toast }) {
  const [, setTick] = useState(0);
  const [activeFilter, setActiveFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [downloadId, setDownloadId] = useState(null);
  const filterSelect = useRef(null);

  const all = items();
  const filtered = activeFilter === "all" ? all : all.filter((a) => statusOf(a) === activeFilter);

  /* live phase updates every 30s */
  const hasActive = all.some((a) => {
    const p = phaseOf(a).phase;
    return p === 1 || p === 2 || p === 3;
  });
  useEffect(() => {
    if (!hasActive) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, [hasActive]);

  useEffect(() => {
    if (filterOpen) filterSelect.current?.focus();
  }, [filterOpen]);

  const header = (
    <>
      <p className="text-[15px] text-[#64748b]">Track and manage your assignments</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          className="rounded-xl border-[1.5px] border-[#e2e8f0] bg-white px-6 py-3 text-[14px] font-semibold text-[#0a1931]"
        >
          Filters
        </button>
        <select
          ref={filterSelect}
          aria-label="Filter assignments by status"
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setFilterOpen(false);
          }}
          className={`${filterOpen ? "" : "hidden "}h-[48px] rounded-xl border-[1.5px] border-[#e2e8f0] bg-white px-4 text-[14px] font-semibold text-[#0a1931]`}
        >
          <option value="all">All assignments</option>
          <option value="received">Received</option>
          <option value="in-progress">In Progress</option>
          <option value="under-review">Under Review</option>
          <option value="completed">Completed</option>
        </select>
        <Link
          to="/my-assignments/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#ffd700] px-6 py-3 text-[14px] font-bold text-[#0a1931]"
        >
          <Icon name="plus" className="w-4 h-4" />
          New Assignment
        </Link>
      </div>
    </>
  );

  return (
    <AppShell currentPath="/my-assignments" onLogout={onLogout} toast={toast} title="My Assignments" back="/dashboard">
      {header}
      {filtered.length === 0 ? (
        <div className="mt-8 flex min-h-[400px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f1f5f9] text-[#94a3b8]">
            <Icon name="file" className="w-9 h-9" />
          </div>
          <div className="mt-8 text-[20px] font-bold text-[#0a1931]">No assignments yet</div>
          <p className="mt-3 text-[15px] text-[#64748b]">
            Click <b className="text-[#0a1931]">New Assignment</b> to create your first order
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((a) => (
            <AssignmentCard key={a.id} a={a} onDownload={setDownloadId} />
          ))}
        </div>
      )}
      {downloadId && (
        <DownloadModal
          onCancel={() => setDownloadId(null)}
          onConfirm={() => {
            downloadWork(downloadId);
            setDownloadId(null);
            toast("Download started — save it safely");
          }}
        />
      )}
    </AppShell>
  );
}
